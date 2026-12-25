import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { MotionValue } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { buatMagnet, buatMolekul, buatSel, type Benda } from './benda.ts'
import { TINTA, aturTepi, lampu, v3 } from './tinta.ts'
import { buatVira, type NamaPose, type Vira } from './vira.ts'

type Tiga = [number, number, number]
/** Tiga kedalaman. `fokus` adalah titik yang ditembus kamera menuju model berikutnya:
 *  bola lampu, lalu sitoplasma. `letak` dalam pecahan lebar dan tinggi layar.
 *  `teks`: batas bawah teks (px) pada layar tegak; modelnya mengisi ruang di bawahnya. */
const BAB: { awal: [number, number]; fokus: Tiga; letak: [number, number]; besar: number; teks: number; pose: NamaPose; label: { teks: string; di: Tiga }[] }[] = [
  {
    awal: [0.3, -0.5],
    fokus: [0.2, 1.49, 0],
    letak: [0.07, -0.03],
    besar: 1,
    teks: 455,
    pose: 'tunjuk',
    label: [
      { teks: 'Lampu', di: [0.5, 1.5, 0] },
      { teks: 'Kumparan', di: [-0.75, -1.3, 0.1] },
    ],
  },
  {
    awal: [0.12, -0.42],
    fokus: [0.85, 0.7, 0.8],
    letak: [0.09, 0],
    besar: 0.8,
    teks: 270,
    pose: 'kagum',
    label: [
      { teks: 'Kromosom', di: [0.1, 1.2, 0.2] },
      { teks: 'Serat gelendong', di: [0.95, -0.42, 0.2] },
    ],
  },
  {
    awal: [0.18, -0.75],
    fokus: [0, 0, 0],
    letak: [0.06, 0.02],
    besar: 0.92,
    teks: 270,
    pose: 'labu',
    label: [
      { teks: 'Pasangan elektron bebas', di: [0, 1.17, 1.42] },
      { teks: '104,5°', di: [0, -0.84, 0] },
    ],
  },
]
const ZUM = 3.7 // satu tingkat kedalaman memperbesar e^3,7 atau sekitar 40 kali
const TEGAK_VIRA = 4.35 // tinggi Vira dalam satuan modelnya
const { damp, clamp, lerp } = THREE.MathUtils
const halus = (t: number) => t * t * (3 - 2 * t)

/** Kertas bertitik yang ikut membesar tanpa henti, dan lubang bundar menuju kedalaman berikutnya. */
const bahanKertas = () =>
  new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uWarna: { value: new THREE.Color() },
      uTitik: { value: new THREE.Color() },
      uCincin: { value: new THREE.Color() },
      uTinta: { value: new THREE.Color(TINTA) },
      uPusat: { value: new THREE.Vector2() },
      uJari: { value: 1e6 },
      uZum: { value: 0 },
      uRapat: { value: 1 },
    },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `
      uniform vec3 uWarna, uTitik, uCincin, uTinta; uniform vec2 uPusat; uniform float uJari, uZum, uRapat;
      float titik(vec2 p, float petak) { return 1. - smoothstep(1.1 * uRapat, 1.9 * uRapat, length((fract(p / petak + .5) - .5) * petak)); }
      void main() {
        vec2 p = gl_FragCoord.xy - uPusat;
        float a = atan(p.y, p.x);
        float d = length(p) - uJari * (1. + .012 * sin(a * 5. + 1.) + .008 * sin(a * 9.));
        if (d > 0.) discard;
        float f = fract(uZum);
        float petak = 18. * uRapat * exp2(f);
        vec3 c = mix(uWarna, uTitik, max(titik(p, petak) * (1. - f), titik(p, petak * .5) * f));
        float garis = 3.5 * uRapat;
        float cincin = uJari * .13;
        if (uJari < 1e5 && d > -cincin) c = d > -garis || d < -cincin + garis ? uTinta : uCincin;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  })

/** Potongan kertas yang melewati kamera selama menyelam. Satu panggilan gambar; hilang saat diam. */
function buatSerpih() {
  const n = 170
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996
    const r = 1.8 + 6.5 * Math.sqrt(((i * 37) % n) / n)
    pos.set([Math.cos(a) * r, Math.sin(a) * r * 0.75, ((i * 61) % n) / n], i * 3)
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: { uDalam: { value: 0 }, uTinggi: { value: 900 }, uLaju: { value: 0 } },
    vertexShader: `
      uniform float uDalam; uniform float uTinggi; varying float vA; varying float vH; varying float vR;
      void main() {
        float z = fract(position.z + uDalam * 1.6);
        vA = smoothstep(0., .3, z) * (1. - smoothstep(.86, 1., z));
        vH = fract(position.z * 7.);
        vec4 mv = viewMatrix * vec4(position.xy, mix(-14., 6.8, z), 1.);
        vR = min(uTinggi * (.03 + .03 * vH) / -mv.z, 60.);
        gl_PointSize = vR;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uLaju; varying float vA; varying float vH; varying float vR;
      void main() {
        float d = length(gl_PointCoord - .5) * vR;
        float r = vR * .5 - 1.;
        vec3 c = vH < .25 ? vec3(.965, .398, .329) : vH < .5 ? vec3(.996, .776, .2) : vH < .75 ? vec3(.2, .643, .973) : vec3(1., .988, .957);
        c = mix(c, vec3(.122, .11, .114), smoothstep(r - 3., r - 2., d));
        gl_FragColor = vec4(c, (1. - smoothstep(r - .8, r, d)) * vA * uLaju);
      }`,
  })
  const p = new THREE.Points(g, m)
  p.frustumCulled = false
  p.renderOrder = 8
  return p
}

/** Menunggu peramban senggang, paling lama satu detik. Safari lama belum punya `requestIdleCallback`. */
const senggang = () => new Promise<unknown>((r) => ('requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 1000 }) : setTimeout(r, 120)))

/** Magnetnya dibuat di giliran sendiri sebelum kanvas dinyalakan, supaya keduanya tidak menahan layar sekaligus. */
let magnetSiap: ReturnType<typeof buatMagnet> | undefined
export async function siapkanMagnet() {
  await senggang()
  magnetSiap = buatMagnet()
  await senggang()
}

type Props = {
  dalam: MotionValue<number>
  arah: { x: MotionValue<number>; y: MotionValue<number> }
  still: boolean
  gelap: boolean
  label: RefObject<(HTMLElement | null)[]>
  gelembung: RefObject<HTMLElement | null>
  sapa: RefObject<() => void>
  onSiap: () => void
}

/** Memperbesar tiap model secara eksponensial di sekitar titik fokusnya, seperti "powers of ten". */
function Penyelaman({ dalam, arah, still, gelap, label, gelembung, sapa, onSiap }: Props) {
  const { gl, scene, camera, invalidate } = useThree()
  const kini = useRef(dalam.get())
  const putar = useRef(BAB.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })))
  const pegang = useRef<'model' | 'magnet' | null>(null)
  const lambat = useRef({ n: 0, ms: 0 })
  const penunjuk = useRef<{ x: number; y: number } | null>(null)
  const layarVira = useRef({ x: 0, y: 0, r: 0 })
  const sumbu = useRef({ x: 0, y: 0, dx: 1, dy: 0 })
  const terunggah = useRef(new Set<THREE.Object3D>())
  const latarBab = useRef(BAB.map(() => new THREE.Color()))
  const adegan = useMemo(() => {
    const [kertas, lubang] = [0, 1].map((i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bahanKertas())
      m.frustumCulled = false
      m.renderOrder = -1
      m.visible = i === 0
      return m
    })
    const magnet = magnetSiap ?? buatMagnet()
    magnetSiap = undefined
    return { kertas, lubang, serpih: buatSerpih(), magnet, bab: [] as (Benda | undefined)[], vira: null as Vira | null, masuk: 0 }
  }, [])

  // Model dibuat satu per satu dan shadernya disusun di latar belakang, supaya halaman tidak membeku.
  useEffect(() => {
    let hidup = true
    const a = adegan
    lampu(scene)
    a.bab[0] = a.magnet
    scene.add(a.kertas, a.lubang, a.serpih, a.magnet.grup)
    const giliran = [
      () => {
        a.vira = buatVira('tunjuk')
        a.vira.grup.scale.setScalar(1e-4)
        return a.vira.grup
      },
      ...[buatSel, buatMolekul].map((buat, i) => () => {
        const b = buat()
        b.grup.visible = false
        a.bab[i + 1] = b
        return b.grup
      }),
    ]
    const susun = async () => {
      await gl.compileAsync(scene, camera)
      if (!hidup) return
      onSiap()
      for (const buat of giliran) {
        await senggang()
        if (!hidup) return
        const g = buat()
        await gl.compileAsync(g, camera, scene)
        if (!hidup) return
        scene.add(g)
        invalidate()
      }
      // Di HP model bagian bawah dibuat saat didekati: guliran jari tetap mulus, dan pembuka cepat bisa disentuh.
      if (window.matchMedia('(pointer: coarse)').matches) return
      const { siapkan } = await import('./studio.ts')
      if (hidup) await siapkan()
    }
    void susun()
    return () => {
      hidup = false
      scene.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
      scene.clear()
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const gaya = getComputedStyle(gl.domElement)
    const baca = (nama: string) => gaya.getPropertyValue(nama).trim()
    ;['--bg', '--latar-sel', '--latar-molekul'].forEach((nama, i) => latarBab.current[i].set(baca(nama)))
    for (const m of [adegan.kertas, adegan.lubang]) m.material.uniforms.uTitik.value.set(baca('--titik-3d'))
    invalidate()
  }, [gelap, gl, adegan, invalidate])

  useEffect(() => (still ? dalam.on('change', () => invalidate()) : undefined), [still, dalam, invalidate])

  useEffect(() => {
    sapa.current = () => {
      adegan.vira?.sapa()
      invalidate()
    }
  }, [sapa, adegan, invalidate])

  useEffect(() => {
    const el = gl.domElement
    const s = () => putar.current[Math.round(kini.current)]
    const letak = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const kenaVira = (p: { x: number; y: number }) => Math.hypot(p.x - layarVira.current.x, p.y - layarVira.current.y) < layarVira.current.r
    /** Jarak ke sumbu magnet, dalam satuan setengah panjang sumbunya. */
    const diMagnet = (p: { x: number; y: number }, lebar = 0.75) => {
      const m = sumbu.current
      const panjang = m.dx ** 2 + m.dy ** 2
      const maju = ((p.x - m.x) * m.dx + (p.y - m.y) * m.dy) / panjang
      return { maju, dekat: kini.current < 0.05 && Math.abs(maju) < 2.2 && Math.abs((p.x - m.x) * m.dy - (p.y - m.y) * m.dx) / panjang < lebar }
    }
    let selisih = 0
    const turun = (e: PointerEvent) => {
      const p = letak(e)
      if (kenaVira(p)) return sapa.current()
      // Jari lebih lebar dari kursor, dan di HP sebagian kumparan tertutup balon kata.
      const m = diMagnet(p, e.pointerType === 'mouse' ? 0.75 : 1.6)
      pegang.current = m.dekat ? 'magnet' : 'model'
      selisih = adegan.magnet.magnet.position.x - m.maju
      if (m.dekat) adegan.magnet.pegang(m.maju + selisih)
      el.setPointerCapture(e.pointerId)
    }
    const geser = (e: PointerEvent) => {
      const p = letak(e)
      if (!pegang.current) {
        if (e.pointerType === 'mouse') el.style.cursor = kenaVira(p) ? 'pointer' : ''
        return
      }
      if (pegang.current === 'magnet') adegan.magnet.pegang(diMagnet(p).maju + selisih)
      else {
        const q = s()
        q.vy = e.movementX * 0.006
        q.vx = e.movementY * 0.004
        q.y += q.vy
        q.x = clamp(q.x + q.vx, -0.8, 0.8)
      }
      invalidate()
    }
    const naik = () => {
      if (pegang.current === 'magnet') adegan.magnet.pegang(null)
      pegang.current = null
    }
    const lihat = (e: PointerEvent) => void (penunjuk.current = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null)
    el.addEventListener('pointerdown', turun)
    el.addEventListener('pointermove', geser)
    el.addEventListener('pointerup', naik)
    el.addEventListener('pointercancel', naik)
    window.addEventListener('pointermove', lihat, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', turun)
      el.removeEventListener('pointermove', geser)
      el.removeEventListener('pointerup', naik)
      el.removeEventListener('pointercancel', naik)
      window.removeEventListener('pointermove', lihat)
    }
  }, [gl, invalidate, adegan, sapa])

  // Di layar tegak model mengisi sisa ruang di bawah teks pembuka, setinggi apa pun teksnya.
  const bawahTeks = useRef(BAB[0].teks)
  useEffect(() => {
    const teks = document.querySelector<HTMLElement>('.hero-teks')
    if (!teks) return
    const amati = new ResizeObserver(() => {
      bawahTeks.current = teks.offsetTop + teks.offsetHeight
      invalidate()
    })
    amati.observe(teks)
    return () => amati.disconnect()
  }, [invalidate])

  const v = useMemo(() => ({ fokus: v3(0, 0), tuju: v3(0, 0), titik: v3(0, 0), ujung: v3(0, 0) }), [])
  useFrame(({ camera, viewport, size, clock, setDpr }, mentah) => {
    const dt = Math.min(mentah, 0.05)
    const { kertas, lubang, serpih, bab, vira } = adegan
    const waktu = still ? 0 : clock.elapsedTime

    // Laptop pelan: turunkan resolusi bila rata-rata 45 bingkai lebih lama dari 24 ms.
    const l = lambat.current
    if (!still && mentah < 0.25) {
      l.n++
      l.ms += mentah * 1000
      if (l.n === 45) {
        if (l.ms / 45 > 24 && gl.getPixelRatio() > 0.75) setDpr(Math.max(0.75, gl.getPixelRatio() - 0.25))
        l.n = l.ms = 0
      }
    }

    const lama = kini.current
    const p = (kini.current = still ? dalam.get() : damp(lama, dalam.get(), 16, dt))
    const laju = still || !dt ? 0 : (p - lama) / dt
    const i = Math.min(Math.floor(p), BAB.length - 2)
    const t = p - i
    const tegak = size.height > size.width
    const ruang = (j: number) => Math.max(0.2, (size.height - (j ? BAB[j].teks : bawahTeks.current) - 40) / size.height)
    const ukuran = (j: number) => BAB[j].besar * Math.min(1.05, tegak ? Math.min(viewport.width / 5, (ruang(j) * viewport.height) / 3.9) : viewport.width / 8.6)
    const dasar = lerp(ukuran(i), ukuran(i + 1), halus(t))
    const pusat = (j: number, ke: THREE.Vector3) => {
      // Magnet bergeser ke kanan bila lebarnya cukup, supaya tidak tertutup balon kata Vira.
      if (tegak) return ke.set(j ? 0 : clamp(size.width / size.height - 0.5, 0, 0.22) * viewport.width, (ruang(j) / 2 + 40 / size.height - 0.5) * viewport.height, 0)
      return ke.set(BAB[j].letak[0] * viewport.width, BAB[j].letak[1] * viewport.height, 0)
    }

    camera.position.x = damp(camera.position.x, still ? 0 : arah.x.get() * 0.9, 4, dt)
    camera.position.y = damp(camera.position.y, -0.1 - (still ? 0 : arah.y.get() * 0.6), 4, dt)
    camera.lookAt(0, -0.1, 0)
    camera.updateMatrixWorld()

    for (let j = 0; j < BAB.length; j++) {
      const s = putar.current[j]
      if (pegang.current !== 'model') {
        s.vy *= 0.94
        s.vx *= 0.9
        s.y += s.vy
        s.x = clamp(s.x + s.vx, -0.8, 0.8)
        // Model yang ditinggalkan kembali ke sudut pandang terbaiknya.
        if (Math.abs(p - j) > 0.4) s.x = s.y = 0
        if (still && Math.abs(s.vy) > 0.0002) invalidate()
      }
      const ayun = pegang.current === 'magnet' ? 0 : Math.sin(waktu * 0.35 + j) * 0.22
      bab[j]?.grup.rotation.set(BAB[j].awal[0] + s.x, BAB[j].awal[1] + s.y + ayun + (p - j) * 0.9, 0)
      if (Math.abs(p - j) < 1 && (!still || pegang.current)) bab[j]?.detak(dt, waktu, 0)
    }

    const luar = bab[i]?.grup
    if (!luar) return
    const besar = Math.exp(ZUM * t)
    // Titik fokus diam di layar sambil digeser ke tempat model berikutnya.
    v.fokus.fromArray(BAB[i].fokus).applyEuler(luar.rotation).multiplyScalar(dasar)
    pusat(i, v.tuju).add(v.fokus).lerp(pusat(i + 1, v.titik), halus(t))
    let unggah: THREE.Object3D | null = null
    for (let j = 0; j < BAB.length; j++) {
      const g = bab[j]?.grup
      if (!g) continue
      g.visible = false
      if (j === i) {
        g.scale.setScalar(dasar * besar)
        g.position.copy(v.tuju).addScaledVector(v.fokus, -besar)
      } else {
        g.scale.setScalar(dasar * Math.exp(ZUM * (t - 1)))
        g.position.copy(v.tuju)
        // Digambar sekali seukuran debu, supaya datanya sudah di GPU sebelum dibutuhkan di tengah gulir.
        if (t === 0 && !terunggah.current.has(g)) {
          terunggah.current.add(g)
          g.scale.setScalar(1e-4)
          unggah = g
        }
      }
    }

    // Lubang terbuka dari bola lampu (atau setetes sitoplasma) sampai memenuhi layar.
    const rapat = gl.getPixelRatio()
    const pxPerSatuan = (size.height / viewport.height) * rapat
    const buka = clamp((t - 0.1) / 0.62, 0, 1)
    const penuh = Math.hypot(size.width, size.height) * rapat * 1.2
    const jari = buka * buka * penuh + Math.min(buka * 8, 1) * 0.2 * dasar * Math.exp(ZUM * Math.min(t, 0.4)) * pxPerSatuan
    v.titik.copy(v.tuju).project(camera)
    const px = ((v.titik.x + 1) / 2) * size.width * rapat
    const py = ((v.titik.y + 1) / 2) * size.height * rapat
    ;[kertas, lubang].forEach((m, n) => {
      const u = m.material.uniforms
      u.uWarna.value.copy(latarBab.current[i + n])
      u.uCincin.value.set(i ? '#33a4f8' : '#fec633')
      u.uPusat.value.set(px, py)
      u.uZum.value = p * 2.5
      u.uRapat.value = rapat
      u.uJari.value = n && buka < 1 ? jari : 1e6
    })
    const us = serpih.material.uniforms
    us.uDalam.value = p
    us.uTinggi.value = size.height * rapat
    us.uLaju.value = damp(us.uLaju.value, clamp(Math.abs(laju) * 1.6, 0, 1), 9, dt)
    serpih.visible = false

    // Vira ikut menyelam: di kanan bawah pada layar lebar, di kiri bawah pada layar tegak.
    if (vira) {
      adegan.masuk = still ? 1 : Math.min(1, adegan.masuk + dt * 1.6)
      const m = adegan.masuk - 1
      const muncul = 1 + 2.7 * m ** 3 + 1.7 * m ** 2
      const tinggi = tegak ? clamp(size.height * 0.2, 118, 230) : clamp(size.height * 0.4, 200, 400)
      const x = tegak ? 20 + tinggi * 0.34 : size.width - 112 - tinggi * 0.4
      const y = size.height - tinggi * 0.5 - (tegak ? 52 : 34)
      const s = tinggi / size.height
      layarVira.current = { x, y, r: tinggi * 0.4 }
      const cepat = Math.abs(laju) > 0.35
      const pose = cepat ? 'sorak' : pegang.current === 'magnet' && adegan.magnet.terang > 0.45 ? 'sorak' : BAB[Math.round(p)].pose
      if (vira.pose !== pose) vira.pose = pose
      const r = gl.domElement.getBoundingClientRect()
      const c = penunjuk.current
      const lihat = pegang.current || !c ? { x: tegak ? 0.6 : -0.6, y: 0.25 } : { x: clamp((c.x - r.left - x) / (size.width * 0.45), -1, 1), y: clamp((y - tinggi * 0.2 - c.y + r.top) / (size.height * 0.5), -1, 1) }
      if (still) vira.diam()
      else vira.detak(dt, waktu, lihat, clamp(laju, -1.5, 1.5) * 0.5)
      const g = vira.grup
      g.scale.setScalar(Math.max(1e-4, muncul * s * (viewport.height / TEGAK_VIRA)))
      g.position.set((x / size.width - 0.5) * viewport.width, (0.5 - y / size.height) * viewport.height + 0.18 * g.scale.x, 0).add(v.titik.set(camera.position.x, camera.position.y + 0.1, 0).multiplyScalar(0.12))
      g.rotation.set(0, (tegak ? 0.3 : -0.3) + clamp(laju, -1, 1) * 0.25, 0)
      const el = gelembung.current
      if (el) {
        el.classList.toggle('siap', adegan.masuk === 1 && !cepat)
        el.style.transform = tegak ? `translate(${x + tinggi * 0.42}px, ${y + tinggi * 0.14}px) translateY(-50%)` : `translate(${x + tinggi * 0.34}px, ${y - tinggi * 0.6}px) translate(-100%, -100%)`
      }
    }

    // Tiga lapis gambar: kedalaman sekarang, kedalaman berikutnya di dalam lubang, lalu Vira di depan.
    aturTepi(clamp(size.height / 260, 2.2, 3.6), size.height, 42)
    const dalamnya = bab[i + 1]?.grup
    const gambar = (...isi: (THREE.Object3D | null | undefined)[]) => {
      for (const o of isi) if (o) o.visible = true
      gl.render(scene, camera)
      for (const o of isi) if (o) o.visible = false
    }
    gl.autoClear = false
    gl.clear()
    if (vira) vira.grup.visible = false
    kertas.visible = lubang.visible = false
    if (buka < 1) gambar(kertas, luar, unggah)
    if (buka > 0) {
      gl.clearDepth()
      gambar(lubang, dalamnya, serpih)
    }
    gl.clearDepth()
    if (vira) gambar(vira.grup)

    const m = sumbu.current
    if (p < 0.05) {
      const ke = (x: number, tujuan: THREE.Vector3) => tujuan.set(0.2 + x * 0.98, -0.4, 0).applyEuler(luar.rotation).multiplyScalar(luar.scale.x).add(luar.position).project(camera)
      ke(0, v.titik)
      ke(1, v.ujung)
      m.x = ((v.titik.x + 1) / 2) * size.width
      m.y = ((1 - v.titik.y) / 2) * size.height
      m.dx = ((v.ujung.x - v.titik.x) / 2) * size.width
      m.dy = ((v.titik.y - v.ujung.y) / 2) * size.height
    }
    let n = 0
    for (let j = 0; j < BAB.length; j++) {
      const g = bab[j]?.grup
      for (const b of BAB[j].label) {
        const el = label.current[n++]
        if (!el) continue
        const tampak = !!g && Math.abs(p - j) < 0.05
        el.classList.toggle('siap', tampak)
        if (!tampak) continue
        v.titik.fromArray(b.di).multiplyScalar(g.scale.x).applyEuler(g.rotation).add(g.position).project(camera)
        const x = ((v.titik.x + 1) / 2) * size.width
        const y = ((1 - v.titik.y) / 2) * size.height
        // Di layar tegak balon kata Vira menutupi bagian bawah model.
        if (tegak && y > layarVira.current.y - layarVira.current.r / 2 - 72) el.classList.remove('siap')
        el.style.transform = `translate(${x}px, ${y}px)`
        el.classList.toggle('bawah', x > size.width - b.teks.length * 8 - (tegak ? 40 : 150))
      }
    }
  }, 1)
  return null
}

export default function Panggung({ gelembung, sapa, ...p }: Omit<Props, 'label' | 'onSiap'>) {
  const box = useRef<HTMLDivElement>(null)
  const label = useRef<(HTMLElement | null)[]>([])
  const [tampak, setTampak] = useState(true)
  const [siap, setSiap] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setTampak(e.isIntersecting))
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div
      className={siap ? 'sel siap' : 'sel'}
      ref={box}
      role="img"
      aria-label="Vira si robot ilmuwan dan tiga model 3D yang bisa diputar: magnet di dalam kumparan yang menyalakan lampu, sel pada tahap metafase, dan molekul air"
    >
      <Canvas flat dpr={[1, 1.5]} camera={{ position: [0, -0.1, 7.3], fov: 42 }} frameloop={!tampak || !siap ? 'never' : p.still ? 'demand' : 'always'} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
        <Penyelaman {...p} label={label} gelembung={gelembung} sapa={sapa} onSiap={() => setSiap(true)} />
      </Canvas>
      {BAB.flatMap((b) => b.label).map((l, i) => (
        <span key={l.teks} className="sel-label" aria-hidden ref={(el) => void (label.current[i] = el)}>
          <i />
          <b>{l.teks}</b>
        </span>
      ))}
    </div>
  )
}
