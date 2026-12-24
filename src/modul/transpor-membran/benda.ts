import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { KUNING, MERAH } from '../../scenes/benda.ts'
import { bola, cat, gambar, pipa, rakit, selaput, tepi, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak, tulisan } from '../bentuk-molekul/benda.ts'
import { PECAH } from './hitung.ts'

const { clamp, lerp, smoothstep } = THREE.MathUtils

export const KEPALA = '#ffab76'
export const EKOR = '#ffeac2'
export const KANAL = '#45bcc8'
export const PEMBAWA = '#f48fb6'
export const POMPA = '#4fb48c'
export const NATRIUM = '#2f6fe4'
export const KALIUM = '#9a4fd0'
export const GULA = '#b4e06a'
const FOSFAT = '#ff8a3d'
const gelap = (w: string, k = 0.72) => `#${new THREE.Color(w).multiplyScalar(k).getHexString()}`

// ---------------------------------------------------------------- Fosfolipid
/** Panjang satu fosfolipid 1 satuan: ujung ekornya di titik nol, kepalanya di dekat y = 0,86. Ekor kanannya bengkok. */
const KEPALANYA = (): Bagian[] => [[new THREE.SphereGeometry(0.2, 16, 12).translate(0, 0.86, 0), KEPALA]]
const EKORNYA = (warna: string, r: number): Bagian[] => [
  [pipa([v3(-0.07, 0.74), v3(-0.1, 0.5), v3(-0.07, 0.28), v3(-0.09, 0.05)], r, 8, 6), warna],
  [pipa([v3(0.07, 0.74), v3(0.09, 0.5), v3(0.13, 0.32), v3(0.24, 0.1)], r, 8, 6), warna],
]
const tiru = new THREE.Object3D()
tiru.rotation.order = 'ZYX'
/** `n` fosfolipid sekaligus. `putar`: kemiringannya, 0 berarti kepalanya di atas. `kecil`: ekornya tanpa garis tinta, supaya tidak menjadi gumpalan hitam. */
export function buatLipid(n: number, kecil = false) {
  const mesh = buatBanyak(kecil ? KEPALANYA() : [...KEPALANYA(), ...EKORNYA(EKOR, 0.045)], n)
  if (kecil) {
    const ekor = new THREE.InstancedMesh(rakit(EKORNYA('#e2ab62', 0.055)), cat, n)
    ekor.instanceMatrix = mesh.instanceMatrix
    ekor.frustumCulled = false
    mesh.add(ekor)
  }
  return {
    mesh,
    taruh(i: number, x: number, y: number, z: number, putar: number, besar = 1) {
      tiru.position.set(x, y, z)
      tiru.rotation.set(0, (i * 2.399) % 6.283, putar)
      tiru.scale.setScalar(Math.max(besar, 1e-4))
      tiru.updateMatrix()
      mesh.setMatrixAt(i, tiru.matrix)
    },
    segarkan: () => void (mesh.instanceMatrix.needsUpdate = true),
  }
}
/** Titik-titik fosfolipid di satu lembar membran, disusun berselang-seling. */
export const petak = (nx: number, nz: number, jarak: number) =>
  Array.from({ length: nx * nz }, (_, i) => {
    const [a, k] = [i % nx, Math.floor(i / nx)]
    return [(a - (nx - 1) / 2 + (k % 2 ? 0.25 : -0.25)) * jarak, (k - (nz - 1) / 2) * jarak * 0.88] as const
  })
/** Membran datar. `lubang`: tempat protein, tidak diisi fosfolipid. */
export function buatMembran(nx: number, nz: number, lubang: readonly (readonly [x: number, r: number])[] = [], jarak = 0.44, kecil = false) {
  const titik = petak(nx, nz, jarak).filter(([x, z]) => lubang.every(([a, r]) => Math.hypot(x - a, z) > r))
  const l = buatLipid(titik.length * 2, kecil)
  /** `sibak(x, z)`: seberapa jauh fosfolipid di titik itu tergeser ke samping. */
  const ombak = (waktu: number, sibak?: (x: number, z: number) => number) => {
    titik.forEach(([x, z], i) => {
      const y = 0.035 * Math.sin(x * 1.3 + waktu * 1.1) + 0.02 * Math.sin(z * 2 - waktu)
      const s = sibak?.(x, z) ?? 0
      l.taruh(i * 2, x + s, y, z, 0.05 * Math.sin(waktu * 1.7 + i))
      l.taruh(i * 2 + 1, x + s, y, z, Math.PI + 0.05 * Math.sin(waktu * 1.5 + i * 2))
    })
    l.segarkan()
  }
  ombak(0)
  return { mesh: l.mesh, ombak }
}

// ---------------------------------------------------------------- Protein
/** Kanal dari lima batang yang sisi depannya terbuka, jadi lorongnya terlihat. `buka` 0 sampai 1. */
export function buatKanal(warna = KANAL) {
  const grup = new THREE.Group()
  const batang = [150, 210, 270, 330, 30].map((d) => {
    const a = (d * Math.PI) / 180
    const arah = new THREE.Group()
    arah.rotation.y = -a
    const m = gambar([[new THREE.CapsuleGeometry(0.25, 1.85, 6, 16), d === 270 ? gelap(warna) : warna]])
    m.position.x = 0.52
    arah.add(m)
    grup.add(arah)
    return m
  })
  const buka = (u: number) => batang.forEach((m) => (m.rotation.z = lerp(0.3, -0.03, u)))
  buka(1)
  return { grup, buka }
}

/** Protein yang berganti bentuk. `balik(1)`: terbuka ke bawah, `balik(-1)`: terbuka ke atas. */
export function buatPembawa(warna = PEMBAWA) {
  const grup = new THREE.Group()
  const daun = [-1, 1].map((s) => {
    const m = gambar([[bola(1, 0, 0, 0, 0.46, 1.32, 0.6), warna]])
    m.position.x = s * 0.62
    grup.add(m)
    return m
  })
  grup.add(gambar([[bola(1, 0, 0, -0.42, 0.62, 1.02, 0.26), gelap(warna)]]))
  const balik = (u: number) => daun.forEach((m, i) => (m.rotation.z = (i ? 1 : -1) * u * 0.3))
  balik(1)
  return { grup, daun, balik, /** Tinggi kantongnya. */ kantong: (u: number) => -0.3 * u }
}
/** Pompa natrium-kalium: pembawa dengan tempat menempel fosfat di sisi dalam. */
export function buatPompa(warna = POMPA) {
  const p = buatPembawa(warna)
  p.daun[0].add(gambar([[bola(0.5, -0.22, -1.42, 0.02, 1, 0.9, 0.9), warna]]))
  const fosfat = buatFosfat()
  fosfat.position.set(-0.3, -1.52, 0.5)
  p.daun[0].add(fosfat)
  return { ...p, fosfat }
}

// ---------------------------------------------------------------- Molekul
const bulat = (warna: string, teks: string, r: number) => {
  const g = new THREE.Group()
  g.add(gambar([[bola(r), warna]]), tulisan(teks, '#ffffff', r))
  return g
}
export const natrium = (r = 0.24) => bulat(NATRIUM, 'Na⁺', r)
export const kalium = (r = 0.28) => bulat(KALIUM, 'K⁺', r)
export const buatFosfat = (r = 0.2) => bulat(FOSFAT, 'P', r)
export const glukosa = (r = 1) => {
  const m = gambar([[new THREE.TorusGeometry(0.25, 0.115, 12, 6), KUNING], [bola(0.11, 0.33, 0.3), KUNING], [bola(0.09, -0.4, -0.02), '#fff6d6']])
  m.scale.setScalar(r)
  return m
}
export const oksigen = (r = 1) => {
  const m = gambar([[bola(0.2, -0.15), MERAH], [bola(0.2, 0.15), MERAH]])
  m.scale.setScalar(r)
  return m
}
export const karbonDioksida = (r = 1) => {
  const m = gambar([[bola(0.19, -0.3), MERAH], [bola(0.21), '#565c6e'], [bola(0.19, 0.3), MERAH]])
  m.scale.setScalar(r)
  return m
}
export const air = (r = 1) => {
  const m = gambar([[bola(0.2), MERAH], [bola(0.135, 0.17, -0.14), '#ffffff'], [bola(0.135, -0.17, -0.14), '#ffffff']])
  m.scale.setScalar(r)
  return m
}
/** ATP: adenosin dan tiga fosfat. `lepaskan(u)`: fosfat terakhirnya menghilang karena sudah menempel ke pompa. */
export function buatAtp() {
  const grup = new THREE.Group()
  grup.add(gambar([[new RoundedBoxGeometry(0.62, 0.42, 0.3, 4, 0.14).translate(0.62, 0, 0), '#fff0b8']]), tulisanDi('A', 0.62))
  const fosfat = [0.17, -0.17, -0.51].map((x) => {
    const f = buatFosfat(0.18)
    f.position.x = x
    grup.add(f)
    return f
  })
  return { grup, akhir: fosfat[2] }
}
function tulisanDi(teks: string, x: number) {
  const t = tulisan(teks, '#1f1c1d', 0.24)
  t.position.x = x
  return t
}
/** Kolesterol: empat cincin yang menempel dan satu ekor. Terselip di antara fosfolipid. */
export const kolesterol = () =>
  gambar([
    [bola(0.1, 0, 0.78), MERAH],
    ...[0.6, 0.42, 0.24].map((y, i): Bagian => [bola(0.13, i % 2 ? 0.06 : -0.06, y, 0, 1, 0.9, 0.7), '#ffd24a']),
    [pipa([v3(0, 0.16), v3(0.05, 0.02), v3(-0.02, -0.12)], 0.045, 8, 6), '#ffd24a'],
  ])
/** Rantai gula bercabang yang pangkalnya di titik nol. */
export const rantaiGula = () => {
  const butir: [number, number][] = [[0, 0.12], [0, 0.34], [-0.02, 0.56], [-0.17, 0.74], [-0.3, 0.92], [0.17, 0.74], [0.3, 0.9], [0.34, 1.12]]
  return gambar(butir.map(([x, y], i): Bagian => [bola(0.125, x, y), i % 3 === 1 ? '#ffffff' : GULA]))
}
/** Bakteri berbentuk batang dengan ekor cambuk. */
export function bakteri() {
  const g = new THREE.Group()
  g.add(
    gambar([
      [new THREE.CapsuleGeometry(0.42, 0.75, 8, 20).rotateZ(Math.PI / 2), '#7ccf5a'],
      ...[[-0.35, 0.2], [0.1, -0.14], [0.42, 0.16], [-0.1, 0.26]].map(([x, y]): Bagian => [bola(0.075, x, y, 0.37), '#4f9f3a']),
    ]),
  )
  const cambuk = new THREE.Group()
  cambuk.position.x = 0.76
  for (const [y, z] of [[0.12, 0.1], [-0.1, 0]]) cambuk.add(gambar([[pipa(Array.from({ length: 9 }, (_, i) => v3(i * 0.11, y + Math.sin(i * 1.5 + z * 9) * 0.08, z)), 0.028, 40, 6), '#4f9f3a']]))
  g.add(cambuk)
  return { grup: g, cambuk }
}

// ---------------------------------------------------------------- Sel
const bulatan = (rinci: number) => {
  const g = new THREE.IcosahedronGeometry(1, rinci)
  g.deleteAttribute('uv')
  g.deleteAttribute('normal')
  return mergeVertices(g, 1e-4)
}
const warnai = (g: THREE.BufferGeometry, warna: (x: number, y: number, z: number) => THREE.Color) => {
  const p = g.attributes.position
  const w = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) warna(p.getX(i), p.getY(i), p.getZ(i)).toArray(w, i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(w, 3))
}
/** Titik-titik yang tersebar rata di bola. */
const tersebar = (i: number, n: number) => {
  const u = 1 - (2 * (i + 0.5)) / n
  const s = Math.sqrt(1 - u * u)
  return v3(Math.cos(i * 2.39996) * s, u, Math.sin(i * 2.39996) * s)
}

const LEBAR_DARAH = 1.9
/**
 * Sel darah merah menurut volumenya: cekung di volume 1, bulat menjelang pecah, berduri saat mengerut.
 * Bentuk cekungnya memakai rumus Evans dan Fung. Dengan luas membran yang tetap, bola terbesarnya memang bervolume sekitar 1,6 kali.
 */
export function buatSelDarah() {
  const grup = new THREE.Group()
  const geo = bulatan(15)
  const asal = Float32Array.from(geo.attributes.position.array)
  const n = geo.attributes.position.count
  // Cekungannya digambar lebih gelap, supaya tidak terbaca sebagai kilap di permukaan bola.
  const [merah, cekung] = [new THREE.Color('#f4604f'), new THREE.Color('#c23a30')]
  warnai(geo, (x, _y, z) => cekung.clone().lerp(merah, smoothstep(Math.hypot(x, z), 0.34, 0.62)))
  const duri = new Float32Array(n)
  const ujung = Array.from({ length: 34 }, (_, i) => tersebar(i, 34))
  for (let i = 0; i < n; i++) for (const d of ujung) duri[i] = Math.max(duri[i], Math.exp((asal[i * 3] * d.x + asal[i * 3 + 1] * d.y + asal[i * 3 + 2] * d.z - 1) * 70))
  const utuh = new THREE.Mesh(geo, cat)
  utuh.add(new THREE.Mesh(geo, tepi))
  utuh.traverse((o) => (o.frustumCulled = false))

  const jari = LEBAR_DARAH * 0.84
  const kulit = selaput('#ff9c8f', 0.8, 0.42)
  kulit.side = THREE.DoubleSide
  const sobek = new THREE.SphereGeometry(jari, 48, 30, 0, Math.PI * 2, 0.62, Math.PI - 0.62)
  const p = sobek.attributes.position
  for (let i = 0; i < 49; i++) p.setXYZ(i, p.getX(i) * (1 + 0.14 * Math.sin(i * 1.7)), p.getY(i) + 0.13 * Math.sin(i * 2.3), p.getZ(i) * (1 + 0.14 * Math.sin(i * 1.7)))
  const robek = new THREE.Mesh(sobek, kulit)
  robek.rotation.z = -0.7
  robek.renderOrder = 2
  const tumpah = buatBanyak([[new THREE.SphereGeometry(0.13, 14, 10), MERAH]], 30)
  robek.add(tumpah)
  grup.add(utuh, robek)
  let v = 1
  function atur(baru: number) {
    v = baru
    const pecah = v > PECAH
    utuh.visible = !pecah
    robek.visible = pecah
    if (pecah) return
    const bulatnya = clamp((v - 1) / (PECAH - 1), 0, 1)
    const kerut = clamp((1 - v) / 0.4, 0, 1)
    const kecil = Math.cbrt(Math.min(v, 1))
    const pos = geo.attributes.position
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [asal[i * 3], asal[i * 3 + 1], asal[i * 3 + 2]]
      const r2 = x * x + z * z
      const f = 0.1036 + 1.0013 * r2 - 0.5614 * r2 * r2
      const d = 1 + kerut * 0.24 * duri[i]
      const k = LEBAR_DARAH * kecil
      pos.setXYZ(i, lerp(x * k * d, x * jari, bulatnya), lerp((y * f + kerut * 0.16 * duri[i] * y) * k * lerp(1, 1.25, kerut), y * jari, bulatnya), lerp(z * k * d, z * jari, bulatnya))
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
  atur(1)
  return {
    grup,
    atur,
    detak(waktu: number) {
      if (!robek.visible) return
      kulit.uniforms.uWaktu.value = waktu
      for (let i = 0; i < 30; i++) {
        const u = (waktu * 0.16 + i / 30) % 1
        const a = i * 2.4
        const s = 0.12 + u * (0.35 + (i % 5) * 0.14)
        tiru.position.set(Math.cos(a) * s, lerp(-0.6, 3, u), Math.sin(a) * s)
        tiru.rotation.set(0, 0, 0)
        tiru.scale.setScalar(Math.sin(Math.min(1, u * 5) * 1.57) * (1 - u) ** 0.5 + 0.001)
        tiru.updateMatrix()
        tumpah.setMatrixAt(i, tiru.matrix)
      }
      tumpah.instanceMatrix.needsUpdate = true
    },
    /** Jari-jari luarnya di arah mendatar, untuk menempatkan molekul air di sekelilingnya. */
    jari: () => (v > 1 ? lerp(LEBAR_DARAH, jari, clamp((v - 1) / (PECAH - 1), 0, 1)) : LEBAR_DARAH * Math.cbrt(v)),
  }
}

const DINDING = [2.35, 1.55, 0.8] as const
/** Sel tumbuhan yang sisi depannya terbuka: dinding, membran, vakuola, dan kloroplas. */
export function buatSelTumbuhan() {
  const grup = new THREE.Group()
  const kotak = (s: THREE.Shape | THREE.Path, w: number, h: number, r: number) => {
    s.moveTo(-w + r, -h).lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h)
    return s
  }
  const bingkai = kotak(new THREE.Shape(), DINDING[0] + 0.27, DINDING[1] + 0.27, 0.62) as THREE.Shape
  bingkai.holes.push(kotak(new THREE.Path(), DINDING[0], DINDING[1], 0.45))
  const dinding = gambar([
    [new THREE.ExtrudeGeometry(bingkai, { depth: 1.25, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -0.75), '#7cc25c'],
    [new RoundedBoxGeometry(DINDING[0] * 2 + 0.1, DINDING[1] * 2 + 0.1, 0.12, 3, 0.05).translate(0, 0, -0.78), '#d8f0b4'],
  ])
  grup.add(dinding)
  const lembut = (warna: string, garis: number, isi: number, urut: number) => {
    const geo = bulatan(12)
    const m = new THREE.Mesh(geo, selaput(warna, garis, isi))
    m.renderOrder = urut
    m.frustumCulled = false
    grup.add(m)
    return { geo, asal: Float32Array.from(geo.attributes.position.array) }
  }
  const [vakuola, plasma] = [lembut('#5cb8ff', 0.82, 0.72, 2), lembut('#c4ec86', 0.86, 0.24, 3)]
  const KLORO = 13
  const kloroplas = buatBanyak([[new THREE.SphereGeometry(0.2, 16, 12).scale(1.25, 0.75, 0.7), '#3f9d5f']], KLORO)
  const inti = gambar([[bola(0.36), '#b88cf0'], [bola(0.13, 0.08, 0.05, 0.28), '#8a5ad0']])
  grup.add(kloroplas, inti)
  /** Bola yang ditekan menjadi balok bersudut tumpul. Makin besar `pangkat`, makin persegi. */
  const tekan = (x: typeof plasma, u: readonly [number, number, number], pangkat: number) => {
    const p = x.geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const [a, b, c] = [x.asal[i * 3], x.asal[i * 3 + 1], x.asal[i * 3 + 2]]
      const s = (Math.abs(a) ** pangkat + Math.abs(b) ** pangkat + Math.abs(c) ** pangkat) ** (-1 / pangkat)
      p.setXYZ(i, a * s * u[0], b * s * u[1], c * s * u[2])
    }
    p.needsUpdate = true
    x.geo.computeVertexNormals()
  }
  let besar = 1
  return {
    grup,
    atur(v: number) {
      const penuh = smoothstep(v, 0.6, 1)
      const tegang = clamp((v - 1) / 0.6, 0, 1)
      dinding.scale.set(1 + tegang * 0.03, 1 + tegang * 0.045, 1)
      besar = lerp(0.74, 1, penuh) + tegang * 0.03
      const pangkat = lerp(2.5, 6.5, penuh)
      tekan(plasma, [DINDING[0] * besar, DINDING[1] * besar, DINDING[2] * lerp(0.86, 1, penuh)], pangkat)
      const dalam = lerp(0.5, 0.74, penuh) + tegang * 0.05
      tekan(vakuola, [DINDING[0] * dalam * 0.98, DINDING[1] * dalam * 0.94, 0.42], pangkat * 0.7)
      const letak = (dalam + besar) / 2
      for (let i = 0; i < KLORO; i++) {
        const a = 0.35 + (i / KLORO) * Math.PI * 2 + (i > 6 ? 0.2 : 0)
        const [c, s] = [Math.cos(a), Math.sin(a)]
        const k = (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** -0.25
        tiru.position.set(c * k * DINDING[0] * letak, s * k * DINDING[1] * letak, 0.3)
        tiru.rotation.set(0, 0, Math.abs(c * k) > 0.98 ? Math.PI / 2 : 0)
        tiru.scale.setScalar(i === 6 ? 1e-4 : 1)
        tiru.updateMatrix()
        kloroplas.setMatrixAt(i, tiru.matrix)
      }
      kloroplas.instanceMatrix.needsUpdate = true
      inti.position.set(-DINDING[0] * letak * 0.96, -0.1, 0.32)
    },
    /** Ukuran membrannya, untuk label dan molekul air. */
    membran: () => [DINDING[0] * besar, DINDING[1] * besar] as const,
  }
}
export type SelTumbuhan = ReturnType<typeof buatSelTumbuhan>
