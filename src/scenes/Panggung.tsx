import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { MotionValue } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { Magnet } from './Magnet.tsx'
import { Molekul } from './Molekul.tsx'
import { Sel } from './Sel.tsx'

type Tiga = [number, number, number]
/** Tiga kedalaman. `fokus` adalah titik yang ditembus kamera menuju model berikutnya:
 *  bola lampu, lalu sitoplasma. `letak` dalam pecahan lebar dan tinggi layar.
 *  `teks`: batas bawah teks (px) pada layar tegak; modelnya mengisi ruang di bawahnya. */
const BAB: { awal: [number, number]; fokus: Tiga; letak: [number, number]; teks: number; label: { teks: string; di: Tiga }[] }[] = [
  {
    awal: [0.3, -0.5],
    fokus: [0.2, 1.48, 0],
    letak: [0.2, -0.05],
    teks: 420,
    label: [
      { teks: 'Lampu', di: [0.46, 1.5, 0] },
      { teks: 'Kumparan', di: [-0.75, -1.3, 0.1] },
    ],
  },
  {
    awal: [0.12, -0.42],
    fokus: [0.85, 0.7, 0.8],
    letak: [-0.22, -0.02],
    teks: 270,
    label: [
      { teks: 'Kromosom', di: [0.1, 1.2, 0.2] },
      { teks: 'Serat gelendong', di: [0.95, -0.42, 0.2] },
    ],
  },
  {
    awal: [0.18, -0.75],
    fokus: [0, 0, 0],
    letak: [0.19, 0],
    teks: 270,
    label: [
      { teks: 'Pasangan elektron bebas', di: [0, 1.17, 1.42] },
      { teks: '104,5°', di: [0, -0.84, 0] },
    ],
  },
]
const ZUM = 3.7 // satu tingkat kedalaman memperbesar e^3,7 atau sekitar 40 kali
const halus = (t: number) => t * t * (3 - 2 * t)

/** Bintik yang melewati kamera selama menyelam. Satu panggilan gambar. */
function Bintik({ dalam }: { dalam: RefObject<number> }) {
  const [geo, mat] = useMemo(() => {
    const n = 240
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996
      const r = 1.6 + 6.5 * Math.sqrt(((i * 37) % n) / n)
      pos.set([Math.cos(a) * r, Math.sin(a) * r * 0.75, ((i * 61) % n) / n], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return [
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uDalam: { value: 0 }, uTinggi: { value: 900 } },
        vertexShader: `
          uniform float uDalam; uniform float uTinggi; varying float vA; varying float vH;
          void main() {
            float z = fract(position.z + uDalam * 1.6);
            vA = smoothstep(0., .3, z) * (1. - smoothstep(.86, 1., z));
            vH = fract(position.z * 7.);
            vec4 mv = viewMatrix * vec4(position.xy, mix(-14., 6.8, z), 1.);
            gl_PointSize = min(uTinggi * (.018 + .02 * vH) / -mv.z, 26.);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          varying float vA; varying float vH;
          void main() {
            float d = length(gl_PointCoord - .5);
            vec3 c = mix(vec3(.42, .77, 1.), vec3(1., .78, .52), step(.72, vH));
            gl_FragColor = vec4(c, smoothstep(.5, .08, d) * vA * .75);
          }`,
      }),
    ]
  }, [])
  useEffect(
    () => () => {
      geo.dispose()
      mat.dispose()
    },
    [geo, mat],
  )
  useFrame(({ gl }) => {
    mat.uniforms.uDalam.value = dalam.current
    mat.uniforms.uTinggi.value = gl.domElement.height
  })
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

function kilauBulat() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.22, 'rgba(255,255,255,0.6)')
  g.addColorStop(0.55, 'rgba(255,255,255,0.14)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}
const WARNA_KILAU = ['#ffc67a', '#6cc4f8'].map((w) => new THREE.Color(w))

type Props = { dalam: MotionValue<number>; arah: { x: MotionValue<number>; y: MotionValue<number> }; still: boolean; label: RefObject<(HTMLElement | null)[]>; onSiap: () => void }

/** Memperbesar tiap model secara eksponensial di sekitar titik fokusnya, seperti "powers of ten". */
function Penyelaman({ dalam, arah, still, label, onSiap }: Props) {
  const grup = useRef<(THREE.Group | null)[]>([])
  const kilau = useRef<THREE.Sprite>(null!)
  const cahaya = useRef<THREE.PointLight>(null!)
  const kini = useRef(dalam.get())
  const putar = useRef(BAB.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })))
  const pegang = useRef(false)
  const lambat = useRef({ n: 0, ms: 0 })
  const tersusun = useRef(0)
  const terunggah = useRef(new Set<THREE.Group>())
  const [muat, setMuat] = useState(1)
  const { gl, scene, camera, invalidate } = useThree()
  const peta = useMemo(kilauBulat, [])
  useEffect(() => () => peta.dispose(), [peta])

  // Model dimuat satu per satu dan shadernya disusun di latar belakang, supaya halaman tidak membeku.
  useEffect(() => {
    let hidup = true
    gl.compileAsync(scene, camera).finally(() => {
      if (!hidup) return
      tersusun.current = muat
      if (muat === 1) onSiap()
      if (muat < BAB.length) setTimeout(() => hidup && setMuat(muat + 1), 300)
      invalidate()
    })
    return () => {
      hidup = false
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [muat])

  useEffect(() => (still ? dalam.on('change', () => invalidate()) : undefined), [still, dalam, invalidate])

  useEffect(() => {
    const el = gl.domElement
    const s = () => putar.current[Math.round(kini.current)]
    const turun = (e: PointerEvent) => {
      pegang.current = true
      el.setPointerCapture(e.pointerId)
    }
    const geser = (e: PointerEvent) => {
      if (!pegang.current) return
      const p = s()
      p.vy = e.movementX * 0.006
      p.vx = e.movementY * 0.004
      p.y += p.vy
      p.x = THREE.MathUtils.clamp(p.x + p.vx, -0.8, 0.8)
      invalidate()
    }
    const naik = () => (pegang.current = false)
    el.addEventListener('pointerdown', turun)
    el.addEventListener('pointermove', geser)
    el.addEventListener('pointerup', naik)
    el.addEventListener('pointercancel', naik)
    return () => {
      el.removeEventListener('pointerdown', turun)
      el.removeEventListener('pointermove', geser)
      el.removeEventListener('pointerup', naik)
      el.removeEventListener('pointercancel', naik)
    }
  }, [gl, invalidate])

  const v = useMemo(() => ({ fokus: new THREE.Vector3(), tuju: new THREE.Vector3(), titik: new THREE.Vector3(), rot: new THREE.Euler() }), [])
  useFrame(({ camera, viewport, size, clock, setDpr }, mentah) => {
    const dt = Math.min(mentah, 0.05)
    const { damp, clamp } = THREE.MathUtils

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

    const p = (kini.current = still ? dalam.get() : damp(kini.current, dalam.get(), 16, dt))
    const i = Math.min(Math.floor(p), BAB.length - 2)
    const t = p - i
    const tegak = size.height > size.width
    const ruang = (j: number) => (size.height - BAB[j].teks - 40) / size.height
    const ukuran = (j: number) => Math.min(1.05, tegak ? Math.min(viewport.width / 5, (ruang(j) * viewport.height) / 3.9) : viewport.width / 8.6)
    const dasar = THREE.MathUtils.lerp(ukuran(i), ukuran(i + 1), halus(t))
    const pusat = (j: number, ke: THREE.Vector3) => {
      if (tegak) return ke.set(0, (ruang(j) / 2 + 40 / size.height - 0.5) * viewport.height, 0)
      return ke.set(BAB[j].letak[0] * viewport.width, BAB[j].letak[1] * viewport.height, 0)
    }

    const kx = still ? 0 : arah.x.get()
    const ky = still ? 0 : arah.y.get()
    camera.position.x = damp(camera.position.x, kx * 0.9, 4, dt)
    camera.position.y = damp(camera.position.y, -0.1 - ky * 0.6, 4, dt)
    camera.lookAt(0, -0.1, 0)

    const ayun = still ? 0 : clock.elapsedTime
    for (let j = 0; j < BAB.length; j++) {
      const g = grup.current[j]
      const s = putar.current[j]
      if (!pegang.current) {
        s.vy *= 0.94
        s.vx *= 0.9
        s.y += s.vy
        s.x = clamp(s.x + s.vx, -0.8, 0.8)
        // Model yang ditinggalkan kembali ke sudut pandang terbaiknya.
        if (Math.abs(p - j) > 0.4) s.x = s.y = 0
        if (still && Math.abs(s.vy) > 0.0002) invalidate()
      }
      if (g) g.rotation.set(BAB[j].awal[0] + s.x, BAB[j].awal[1] + s.y + Math.sin(ayun * 0.35 + j) * 0.22 + (p - j) * 0.9, 0)
    }

    const luar = grup.current[i]
    if (!luar) return
    const besar = Math.exp(ZUM * t)
    // Titik fokus diam di layar sambil digeser ke tempat model berikutnya.
    v.fokus.fromArray(BAB[i].fokus).applyEuler(luar.rotation).multiplyScalar(dasar)
    pusat(i, v.tuju).add(v.fokus).lerp(pusat(i + 1, v.titik), halus(t))
    for (let j = 0; j < BAB.length; j++) {
      const g = grup.current[j]
      if (!g) continue
      if (j === i) {
        g.visible = t < 0.62
        g.scale.setScalar(dasar * besar)
        g.position.copy(v.tuju).addScaledVector(v.fokus, -besar)
      } else {
        g.visible = j === i + 1 && t > 0.3
        g.scale.setScalar(dasar * Math.exp(ZUM * (t - 1)))
        g.position.copy(v.tuju)
        // Setelah shadernya tersusun, digambar sekali seukuran debu supaya datanya sudah di GPU sebelum dibutuhkan di tengah gulir.
        if (!g.visible && t === 0 && j < tersusun.current && !terunggah.current.has(g)) {
          g.visible = true
          g.scale.setScalar(1e-4)
          terunggah.current.add(g)
        }
      }
    }

    const terang = Math.sin(Math.PI * clamp((t - 0.12) / 0.68, 0, 1)) ** 1.4
    kilau.current.visible = terang > 0.01
    kilau.current.position.copy(v.tuju)
    kilau.current.scale.setScalar(1 + 19 * halus(clamp((t - 0.12) / 0.45, 0, 1)))
    kilau.current.material.opacity = terang
    kilau.current.material.color.copy(WARNA_KILAU[i])
    if (i === 0) cahaya.current.position.copy(v.tuju)
    else cahaya.current.intensity = 0

    let n = 0
    for (let j = 0; j < BAB.length; j++) {
      const g = grup.current[j]
      for (const b of BAB[j].label) {
        const el = label.current[n++]
        if (!el) continue
        const tampak = !!g && Math.abs(p - j) < 0.05
        el.classList.toggle('siap', tampak)
        if (!tampak) continue
        v.titik.fromArray(b.di).multiplyScalar(g.scale.x).applyEuler(g.rotation).add(g.position).project(camera)
        const x = ((v.titik.x + 1) / 2) * size.width
        el.style.transform = `translate(${x}px, ${((1 - v.titik.y) / 2) * size.height}px)`
        el.classList.toggle('bawah', x > size.width - b.teks.length * 8 - (tegak ? 40 : 150))
      }
    }
  })

  return (
    <>
      <pointLight ref={cahaya} color="#ffc67a" intensity={0} distance={5} />
      <group ref={(g) => void (grup.current[0] = g)}>
        <Magnet still={still} cahaya={cahaya} />
      </group>
      {muat > 1 && (
        <group ref={(g) => void (grup.current[1] = g)} visible={false}>
          <Sel still={still} />
        </group>
      )}
      {muat > 2 && (
        <group ref={(g) => void (grup.current[2] = g)} visible={false}>
          <Molekul />
        </group>
      )}
      {!still && <Bintik dalam={kini} />}
      <sprite ref={kilau} visible={false} renderOrder={9}>
        <spriteMaterial map={peta} transparent depthTest={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </>
  )
}

export default function Panggung({ dalam, arah, still }: Omit<Props, 'label' | 'onSiap'>) {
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
      aria-label="Tiga model 3D yang bisa diputar: magnet di dalam kumparan yang menyalakan lampu, sel pada tahap metafase, dan molekul air"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, -0.1, 7.3], fov: 42 }}
        frameloop={!tampak || !siap ? 'never' : still ? 'demand' : 'always'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <hemisphereLight args={['#dff1ff', '#2a3f7a', 1.1]} />
        <directionalLight position={[-3, 4, 5]} intensity={1.6} color="#dff1ff" />
        <directionalLight position={[4, 2.5, -3]} intensity={7} color="#ffcf9e" />
        <pointLight position={[-3, -2, -2]} intensity={14} color="#2f86ee" />
        <Penyelaman dalam={dalam} arah={arah} still={still} label={label} onSiap={() => setSiap(true)} />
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
