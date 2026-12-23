import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ARAH_H, gglRelatif } from './fisika.ts'
import { bola, cakram, cat, gambar, pipa, rakit, selaput, tepi, v3, type Bagian } from './tinta.ts'

/** `hidup` 0 sampai 1: seberapa jauh benda sedang dimainkan (kursor di atasnya, atau disentuh). */
export type Benda = { grup: THREE.Group; detak: (dt: number, waktu: number, hidup: number) => void }

const TEMBAGA = '#ef9a4a'
export const MERAH = '#f66554'
export const BIRU = '#33a4f8'
export const KUNING = '#fec633'
export const datar = (warna: string, opacity = 1) => new THREE.MeshBasicMaterial({ color: warna, transparent: opacity < 1, opacity, depthWrite: opacity === 1 })

// ---------- Magnet di dalam kumparan ----------
const KUTUB = 0.72 // jarak kutub dari pusat magnet
export const AYUN = 1.15
const LILITAN = 9

/** Garis medan dari kutub utara (kiri) ke selatan (kanan), dihitung dari model dua kutub. */
export function garisMedan() {
  const u = v3(-KUTUB, 0)
  const s = v3(KUTUB, 0)
  const medan = (p: THREE.Vector3) => {
    const a = p.clone().sub(u)
    const b = p.clone().sub(s)
    return a.multiplyScalar(1 / a.length() ** 3).sub(b.multiplyScalar(1 / b.length() ** 3))
  }
  const bagian: THREE.BufferGeometry[] = []
  for (const sudut of [1.44, 1.74, 2.14]) {
    const titik = [u.clone().add(v3(-Math.cos(sudut), Math.sin(sudut)).multiplyScalar(0.2))]
    for (let i = 0; i < 900 && titik[titik.length - 1].distanceTo(s) > 0.2; i++) {
      const p = titik[titik.length - 1]
      titik.push(p.clone().add(medan(p).normalize().multiplyScalar(0.03)))
    }
    const kurva = new THREE.CatmullRomCurve3(titik.filter((_, i) => i % 8 === 0))
    const tabung = new THREE.TubeGeometry(kurva, 60, 0.011, 5)
    const panah = new THREE.ConeGeometry(0.055, 0.16, 10).rotateZ(-Math.PI / 2)
    const tengah = kurva.getPointAt(0.5)
    panah.translate(tengah.x, tengah.y, 0)
    for (let k = 0; k < 6; k++) bagian.push(...[tabung, panah].map((g) => g.clone().rotateX((k / 6) * Math.PI * 2)))
  }
  return mergeGeometries(bagian)
}

export function huruf(teks: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'
  x.font = '800 104px "Plus Jakarta Sans Variable", system-ui, sans-serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(teks, 64, 70)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshBasicMaterial({ map: t, transparent: true })
}

/** Magnet batang: kutub utara merah di kiri, kutub selatan biru di kanan. */
export function batangMagnet() {
  const magnet = new THREE.Group()
  const batang = (s: number) => new RoundedBoxGeometry(0.93, 0.52, 0.52, 3, 0.07).translate(s * 0.46, 0, 0)
  magnet.add(gambar([[batang(-1), MERAH], [batang(1), BIRU]]))
  for (const [s, teks] of [[-1, 'U'], [1, 'S']] as const)
    for (const balik of [0, Math.PI]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), huruf(teks))
      p.position.set(s * 0.55, 0, balik ? -0.265 : 0.265)
      p.rotation.y = balik
      magnet.add(p)
    }
  return magnet
}

const [PADAM, NYALA] = ['#fffdf0', '#ffc93d'].map((w) => new THREE.Color(w))
/** Bola lampu dengan sinar kartun. `terang` dari 0 sampai 1. */
export function buatBohlam() {
  const grup = new THREE.Group()
  const kaca = datar('#ffffff')
  const bolaLampu = new THREE.SphereGeometry(0.25, 32, 24).translate(0, 0.31, 0)
  const sinar = new THREE.Mesh(
    mergeGeometries(Array.from({ length: 9 }, (_, i) => new THREE.CapsuleGeometry(0.035, 0.16, 4, 8).translate(0, 0.5, 0).rotateZ(((i - 4) / 4) * 2.1))),
    datar('#f5a800'),
  )
  sinar.position.y = 0.31
  grup.add(gambar([[cakram(0.15, 0.24), '#bcc6dc'], [cakram(0.165, 0.05).translate(0, -0.04, 0), '#bcc6dc']]), new THREE.Mesh(bolaLampu, kaca), new THREE.Mesh(bolaLampu, tepi), sinar)
  const nyalakan = (terang: number) => {
    kaca.color.lerpColors(PADAM, NYALA, Math.min(1, terang))
    sinar.scale.setScalar(0.6 + terang * 0.55)
    sinar.visible = terang > 0.12
  }
  nyalakan(0)
  return { grup, nyalakan }
}

export function buatMagnet() {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  isi.scale.setScalar(0.98)
  isi.position.set(0.2, -0.4, 0)
  grup.add(isi)

  const heliks = Array.from({ length: LILITAN * 24 + 1 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2
    return v3(-0.8 + (1.6 * i) / (LILITAN * 24), Math.cos(a) * 0.92, Math.sin(a) * 0.92)
  })
  isi.add(
    gambar([
      [pipa(heliks, 0.062, LILITAN * 48), TEMBAGA],
      ...[-1, 1].map((s): Bagian => [pipa([[0.8, 0.92], [0.78, 1.3], [0.3, 1.58], [0.08, 1.62]].map(([x, y]) => v3(s * x, y)), 0.045, 30, 8), TEMBAGA]),
      [bola(0.08, -0.8, 0.92), TEMBAGA],
      [bola(0.08, 0.8, 0.92), TEMBAGA],
    ]),
  )

  const bohlam = buatBohlam()
  bohlam.grup.position.y = 1.62
  isi.add(bohlam.grup)

  const magnet = batangMagnet()
  magnet.add(new THREE.Mesh(garisMedan(), datar('#1967d6', 0.6)))
  isi.add(magnet)

  let fase = -Math.PI / 2
  let tangan: number | null = null
  let lepas = 0
  let terang = 0
  return {
    grup,
    magnet,
    get terang() {
      return terang
    },
    /** Posisi yang diminta tangan di sepanjang kumparan, atau null saat dilepas. */
    pegang(x: number | null) {
      if (x === null && tangan !== null) {
        fase = Math.asin(THREE.MathUtils.clamp(magnet.position.x / AYUN, -1, 1))
        lepas = 0
      }
      tangan = x === null ? null : THREE.MathUtils.clamp(x, -1.9, 1.9)
    },
    detak(dt: number, _waktu: number, hidup: number) {
      const lama = magnet.position.x
      if (tangan === null) {
        lepas = Math.min(1, lepas + dt)
        fase += Math.min(dt, 0.05) * (1.15 + hidup * 1.6)
        magnet.position.x = THREE.MathUtils.damp(lama, AYUN * Math.sin(fase), 4 + lepas * 40, dt)
      } else magnet.position.x = THREE.MathUtils.damp(lama, tangan, 22, dt)
      // Lampu mengikuti ggl: terang bila magnetnya bergerak cepat, padam bila diam.
      const laju = dt > 0 ? THREE.MathUtils.clamp((magnet.position.x - lama) / dt / 3.2, -1, 1) : 0
      terang = THREE.MathUtils.damp(terang, Math.min(1, Math.abs(gglRelatif(magnet.position.x, laju)) * 1.7), 14, dt)
      bohlam.nyalakan(terang)
    },
  }
}

// ---------- Kromosom dan sel ----------
export function kromatid(setengah: number, sisi: 1 | -1) {
  const kurva = new THREE.CatmullRomCurve3([-1, -0.6, -0.2, 0, 0.2, 0.6, 1].map((t) => v3(sisi * (0.07 + 0.2 * Math.abs(t) ** 1.6), t * setengah, 0.05 * Math.sin(t * 4))))
  const geo = new THREE.TubeGeometry(kurva, 90, 0.095, 12)
  const p = geo.attributes.position
  const n = geo.attributes.normal
  // Alur heliks tipis dan ujung membulat supaya terbaca sebagai kromatin yang memadat.
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / 13) / 90
    const keliling = ((i % 13) / 12) * Math.PI * 2
    const ujung = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(t * 2 - 1) - 0.86) ** 2 / 0.0196)))
    const dorong = 0.012 * Math.sin(t * setengah * 170 + keliling) - 0.095 * (1 - ujung)
    p.setXYZ(i, p.getX(i) + n.getX(i) * dorong, p.getY(i) + n.getY(i) * dorong, p.getZ(i) + n.getZ(i) * dorong)
  }
  geo.computeVertexNormals()
  return geo
}

/** Sepasang kromosom. Saat dimainkan, kromatid saudaranya terpisah. */
export function buatKromosom(): Benda {
  const grup = new THREE.Group()
  const pasang = [[-0.62, MERAH, 0.92], [0.62, BIRU, 0.92]] as const
  const kromosom = pasang.map(([x, warna, besar]) => {
    const k = new THREE.Group()
    k.position.x = x
    const belah = ([-1, 1] as const).map((s) => {
      const m = gambar([[kromatid(besar / 1.7, s), warna], [bola(0.075, s * 0.09, 0, 0.06), KUNING]])
      m.scale.setScalar(1.7)
      k.add(m)
      return m
    })
    grup.add(k)
    return { k, belah }
  })
  let buka = 0
  return {
    grup,
    detak(dt, waktu, hidup) {
      buka = THREE.MathUtils.damp(buka, hidup, 7, dt)
      kromosom.forEach(({ k, belah }, i) => {
        k.rotation.set(Math.sin(waktu * 0.9 + i * 2) * 0.12, Math.sin(waktu * 0.7 + i) * 0.45, (i ? -1 : 1) * 0.12)
        k.position.y = Math.sin(waktu * 1.2 + i * 1.7) * 0.05
        belah.forEach((m, j) => (m.position.x = (j ? 1 : -1) * buka * 0.17))
      })
    },
  }
}

// Metafase mitosis, 2n = 4: kromosom berjejer satu-satu di ekuator dan tiap
// kromatid saudara terhubung ke kutubnya sendiri. Merah dari ibu, biru dari ayah.
const POLE = 1.7
const KROMOSOM = [
  { warna: MERAH, setengah: 0.44, y: 0.98, z: 0.12, miring: 0.35 },
  { warna: BIRU, setengah: 0.28, y: 0.34, z: -0.42, miring: -0.5 },
  { warna: BIRU, setengah: 0.44, y: -0.3, z: 0.42, miring: 0.9 },
  { warna: MERAH, setengah: 0.28, y: -0.98, z: -0.05, miring: -0.25 },
]

export function buatSel(): Benda {
  const grup = new THREE.Group()
  const benang: THREE.BufferGeometry[] = []
  const isi: Bagian[] = []
  for (const c of KROMOSOM) {
    const taruh = (g: THREE.BufferGeometry): Bagian => [g.rotateX(c.miring).translate(0, c.y, c.z), c.warna]
    isi.push(taruh(kromatid(c.setengah, -1)), taruh(kromatid(c.setengah, 1)), taruh(new THREE.SphereGeometry(0.09, 18, 12).scale(1.35, 0.8, 0.8)))
    for (const sisi of [-1, 1]) {
      isi.push([bola(0.04, sisi * 0.16, c.y, c.z), KUNING])
      for (const o of [-0.025, 0.025]) {
        const kutub = v3(sisi * POLE, 0)
        const k = v3(sisi * 0.15, c.y, c.z + o)
        benang.push(pipa([kutub, kutub.clone().lerp(k, 0.5).add(v3(0, c.y * 0.12, c.z * 0.12)), k], 0.012, 28, 5))
      }
    }
  }
  for (const sisi of [-1, 1])
    isi.push([cakram(0.065, 0.22).rotateZ(Math.PI / 2).translate(sisi * POLE, 0, 0), KUNING], [cakram(0.065, 0.22).translate(sisi * (POLE + 0.05), 0.15, 0), '#f5a800'])
  const busur = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2
    return pipa([v3(-POLE, 0), v3(0, Math.cos(a) * 1.35, Math.sin(a) * 1.35), v3(POLE, 0)], 0.007, 28, 5)
  })
  // Sebaran deterministik (sudut emas) supaya tampilan sama di setiap muat.
  const butir = Array.from({ length: 110 }, (_, i): Bagian => {
    const u = 1 - (2 * (i + 0.5)) / 110
    const a = i * 2.39996
    const r = 1.45 + ((i * 7) % 10) * 0.045
    const s = Math.sqrt(1 - u * u)
    return [new THREE.IcosahedronGeometry(0.02 + (i % 4) * 0.007, 1).translate(Math.cos(a) * s * r * 1.08, u * r, Math.sin(a) * s * r), i % 5 ? '#4fb48c' : KUNING]
  })
  const ekuator = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.012, 6, 96).rotateY(Math.PI / 2), datar('#1967d6', 0.5))
  const membran = new THREE.Mesh(new THREE.SphereGeometry(2.05, 72, 48), selaput('#ffffff', 0.85, 0.08))
  membran.material.uniforms.uGoyang.value = 0.03
  membran.scale.x = 1.12
  membran.renderOrder = 2
  grup.add(gambar(isi), new THREE.Mesh(mergeGeometries(benang), datar('#1967d6')), new THREE.Mesh(mergeGeometries(busur), datar('#1967d6', 0.35)), new THREE.Mesh(rakit(butir), cat), ekuator, membran)
  return { grup, detak: (_dt, waktu) => void (membran.material.uniforms.uWaktu.value = waktu * 0.7) }
}

// ---------- Molekul air: model bola dan batang. Pasangan bebas ada di bidang tegak lurus H-O-H ----------
const IKATAN = 1.62
const SUDUT = (104.5 * Math.PI) / 180
export function buatMolekul(): Benda {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  isi.scale.setScalar(0.92)
  isi.position.y = 0.25
  grup.add(isi)
  const arah = (a: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(v3(0, 1), a)
  isi.add(gambar([[bola(0.86), MERAH]]), new THREE.Mesh(rakit([[bola(0.2, -0.34, 0.42, 0.62, 1.2, 0.8, 0.5), '#ffffff']]), cat))
  const hidrogen = ARAH_H.map((a) => {
    const g = new THREE.Group()
    g.add(gambar([[cakram(0.16, IKATAN).translate(0, IKATAN / 2, 0), '#c9d3e6'], [bola(0.54, 0, IKATAN), '#ffffff']]))
    g.quaternion.copy(arah(v3(...a)))
    isi.add(g)
    return g
  })
  const awan = [-1, 1].map((s) => {
    const g = new THREE.Group()
    const kabut = new THREE.Mesh(new THREE.SphereGeometry(0.72, 40, 28), selaput('#5cc4ff', 0.74, 0.35))
    kabut.scale.set(0.62, 1, 0.62)
    kabut.position.y = 1.12
    kabut.renderOrder = 2
    g.add(kabut, gambar([[bola(0.095, -0.16, 1.3), KUNING], [bola(0.095, 0.16, 1.3), KUNING]]))
    g.quaternion.copy(arah(v3(0, Math.cos(1), s * Math.sin(1))))
    isi.add(g)
    return g
  })
  const busur = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 8, 48, SUDUT).rotateZ(-Math.PI / 2 - SUDUT / 2), datar('#1f1c1d'))
  isi.add(busur)
  let getar = 0
  return {
    grup,
    detak(dt, waktu, hidup) {
      // Ikatan meregang bergantian; sudutnya tetap 104,5 derajat.
      getar = THREE.MathUtils.damp(getar, hidup, 6, dt)
      hidrogen.forEach((h, i) => (h.scale.y = 1 + Math.sin(waktu * 11 + i * Math.PI) * 0.05 * getar))
      awan.forEach((a, i) => a.scale.setScalar(1 + Math.sin(waktu * 2 + i * 2) * 0.025))
    },
  }
}
