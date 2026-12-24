/** Benda kebun, bengkel, dan dapur Nenek, dipakai di lebih dari satu ruang. */
import * as THREE from 'three'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { KAYU } from '../../elektrokimia/jelajah/benda.ts'
import { buatPohon } from '../../medan-listrik/benda.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { BATANG, GELAP, JINGGA, KERTAS, KUNING, MERAH, acak, balok, buatMolekul, ke3, tongkat } from '../benda.ts'
import { susun } from '../struktur.ts'

export { KAYU, buatCincin, buatKelapa } from '../../elektrokimia/jelajah/benda.ts'
const TAU = Math.PI * 2
export const KARBON = '#565c6e'
const [DAUN, DAUN_TUA, BATANG_POHON] = ['#6cc48a', '#4fa56c', '#a9714b']
/** Bola ringan untuk bunga dan buah yang jumlahnya banyak. */
const butir = (r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz).translate(x, y, z)

// ---------------------------------------------------------------- Molekul yang belum lengkap
/** Bola kuning di ujung tangan yang masih kosong. */
export const tangan = (dari: THREE.Vector3, ke: THREE.Vector3): Bagian[] => [[tongkat(dari, ke, 0.085), BATANG], [butir(0.12, ke.x, ke.y, ke.z), KUNING]]
/** Potongan molekul dengan satu tangan kosong. Atom `dari` ada di titik nol, dan tangan yang dulu memegang atom `ke` menghadap `arah`: 1 ke kanan, -1 ke kiri. */
export function buatPotongan(notasi: string, buang: (i: number) => boolean, dari: number, ke: number, arah: 1 | -1) {
  const s = susun(notasi)
  const nol = ke3(s.p[dari])
  const q = new THREE.Quaternion().setFromUnitVectors(ke3(s.p[ke]).sub(nol).normalize(), v3(arah, 0))
  const p = s.p.map((x) => ke3(x).sub(nol).applyQuaternion(q))
  const grup = new THREE.Group()
  const lengan = gambar(tangan(v3(0, 0), v3(arah * 0.82, 0)))
  grup.add(buatMolekul({ ...s, p: p.map((x) => x.toArray()) }, { hanya: (i) => !buang(i) }).grup, lengan)
  const milik = p.filter((_, i) => !buang(i))
  return { grup, lengan, p, kiri: Math.min(...milik.map((x) => x.x)), kanan: Math.max(...milik.map((x) => x.x)) }
}
/** Satu karbon dengan empat tangan kosong. */
export function buatKarbon(r = 0.49) {
  const grup = new THREE.Group()
  const arah = [[1, 0.35, 0.3], [-1, 0.35, 0.3], [0, 0.6, -0.8], [0, -1, 0.2]].map(([x, y, z]) => v3(x, y, z).normalize())
  grup.add(gambar([[new THREE.SphereGeometry(r, 24, 16), KARBON], ...arah.flatMap((a) => tangan(v3(0, 0), a.clone().multiplyScalar(r * 2)))]))
  return grup
}
/** Rantai karbon sebagai untaian manik. Yang panjang dilipat tiap sepuluh karbon. */
export function buatManik(n: number) {
  const PER = 10
  const baris = Math.ceil(n / PER)
  const p = Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / PER)
    const k = r % 2 ? PER - 1 - (i % PER) : i % PER
    return v3((k - (Math.min(n, PER) - 1) / 2) * 0.27, ((baris - 1) / 2 - r) * 0.44 + (k % 2 ? 0.06 : -0.06))
  })
  return gambar([...p.map((x): Bagian => [new THREE.SphereGeometry(0.15, 14, 10).translate(x.x, x.y, 0), KARBON]), ...p.slice(1).map((x, i): Bagian => [tongkat(p[i], x, 0.06), BATANG])])
}

// ---------------------------------------------------------------- Tanaman, akarnya di y = 0
/** Pohon cengkih dengan kuncup merah, tingginya sekitar 5,6. */
export const buatCengkih = () =>
  gambar([
    [cakram(0.3, 1.8, 0.2).translate(0, 0.9, 0), BATANG_POHON],
    ...[[1.75, 2.2], [1.45, 3.4], [0.95, 4.5]].map(([r, y], i): Bagian => [bola(r, 0, y, 0, 1, 0.86, 1), i % 2 ? DAUN_TUA : '#5fb87c']),
    ...Array.from({ length: 34 }, (_, i): Bagian[] => {
      const a = i * 2.39996
      const y = 1.5 + (i / 34) * 3.5
      const r = 1.72 * (1 - ((y - 2.2) / 3.6) ** 2 * 0.62) * 0.96
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r]
      return [[new THREE.CapsuleGeometry(0.07, 0.26, 3, 7).translate(x, y, z), '#d9536b'], [butir(0.12, x, y + 0.2, z), '#ff9fb0']]
    }).flat(),
  ])
/** Sulur vanili di tiang rambatnya, dengan polong dan bunga. Tingginya 4,8. */
export function buatVanili() {
  const sulur = Array.from({ length: 26 }, (_, i) => v3(Math.cos(i * 0.72) * 0.34, 0.1 + i * 0.18, Math.sin(i * 0.72) * 0.34))
  const bunga = (x: number, y: number, z: number): Bagian[] => [...Array.from({ length: 5 }, (_, k): Bagian => [butir(0.25, 0, 0.25, 0, 0.42, 1, 0.3).rotateZ((k * TAU) / 5).translate(x, y, z), '#fff0b0']), [new THREE.ConeGeometry(0.13, 0.3, 10).rotateX(Math.PI / 2).translate(x, y, z + 0.12), '#f2c84b']]
  return gambar([
    [cakram(0.2, 4.8).translate(0, 2.4, 0), KAYU],
    [pipa(sulur, 0.09, 90, 7), DAUN_TUA],
    ...Array.from({ length: 13 }, (_, i): Bagian => [butir(0.42, 0.5, 0, 0, 1, 0.24, 0.5).rotateZ(0.25).rotateY(i * 2.1).translate(0, 0.6 + i * 0.32, 0), i % 2 ? DAUN : '#5fb87c']),
    ...[[-0.5, 2.5], [-0.34, 2.4], [-0.18, 2.55], [0.52, 3.6], [0.66, 3.5], [0.38, 3.45]].map(([x, y]): Bagian => [new THREE.CapsuleGeometry(0.065, 1, 4, 8).rotateZ(x * 0.16).translate(x, y - 0.5, 0.48), '#8a9a3c']),
    ...bunga(0.5, 2.2, 0.55),
    ...bunga(-0.45, 3.75, 0.5),
    ...bunga(0.1, 4.6, 0.45),
  ])
}
/** Rumpun serai: daun panjang yang melengkung dari pangkal putih. */
export const buatSerai = () =>
  gambar(Array.from({ length: 46 }, (_, i): Bagian[] => {
    const a = i * 2.39996
    const [j, t, l] = [0.12 + Math.sqrt(i / 46) * 0.62, 2.2 + acak(i) * 1.1, 0.7 + acak(i + 9) * 1.1]
    const [c, s] = [Math.cos(a), Math.sin(a)]
    return [
      [pipa([v3(c * j, 0.5, s * j), v3(c * (j + l * 0.25), t * 0.72, s * (j + l * 0.25)), v3(c * (j + l * 0.75), t, s * (j + l * 0.75)), v3(c * (j + l * 1.25), t * 0.84, s * (j + l * 1.25))], 0.05, 12, 5), i % 3 ? '#8fcf6a' : '#6fb85a'],
      [cakram(0.1, 0.7, 0.07).translate(c * j, 0.35, s * j), i % 2 ? '#fff4e2' : '#f3cfd0'],
    ]
  }).flat())
/** Pohon jeruk dengan buah di seluruh tajuknya. */
export function buatJeruk(s = 2.1) {
  const g = new THREE.Group()
  g.add(buatPohon(s), gambar(Array.from({ length: 17 }, (_, i): Bagian => {
    const [a, y] = [i * 2.39996, 1.15 + (i / 17) * 0.95]
    const r = 0.98 * Math.sqrt(Math.max(0.12, 1 - ((y - 1.5) / 0.85) ** 2))
    return [new THREE.SphereGeometry(0.13 * s, 14, 10).translate(Math.cos(a) * r * s * 0.92, y * s, Math.sin(a) * r * s * 0.86), JINGGA]
  })))
  return g
}
const bungaMelati = (x: number, y: number, z: number, s = 1): Bagian[] => [...Array.from({ length: 5 }, (_, k): Bagian => [butir(0.2 * s, 0, 0.2 * s, 0, 0.6, 1, 0.35).rotateZ((k * TAU) / 5).translate(x, y, z), '#ffffff']), [butir(0.09 * s, x, y, z + 0.06), KUNING]]
/** Semak melati, tingginya sekitar 2,4. */
export const buatMelati = () =>
  gambar([
    [bola(1.35, 0, 1.05, 0, 1.15, 0.85, 1), DAUN_TUA],
    [bola(0.9, -1.15, 0.8, 0.25), '#5fb87c'],
    [bola(0.95, 1.15, 0.85, 0.15), '#5fb87c'],
    ...Array.from({ length: 15 }, (_, i) => {
      const [x, u] = [-1.75 + (i % 5) * 0.88 + (Math.floor(i / 5) % 2) * 0.3, Math.floor(i / 5)]
      return bungaMelati(x, 0.55 + u * 0.62, 1.32 - Math.abs(x) * 0.12 - u * 0.24, 0.95)
    }).flat(),
  ])
export const buatBungaMelati = () => gambar(bungaMelati(0, 0, 0, 2.4))

// ---------------------------------------------------------------- Kedai
/** Es lilin bergagang, pangkal gagangnya di y = 0 dan tingginya 1,75. */
export const bentukEsLilin = (warna: string): Bagian[] => [
  [balok(0.13, 0.7, 0.07, 0, 0.35, 0, 0.03), KAYU],
  [new THREE.CapsuleGeometry(0.25, 0.75, 6, 16).translate(0, 1.12, 0), warna],
  [new THREE.CapsuleGeometry(0.04, 0.4, 3, 6).translate(-0.1, 1.2, 0.23), KERTAS],
]
export const RASA = ['#ffd84f', '#ff9fc0', '#8fd3a0', '#ffb067', '#a9cdf7']
/** Kedai es lilin dengan atap bergaris, lantainya di y = 0. Lebarnya 5. */
export function buatKedai(papan = 'Es Lilin Nenek') {
  const g = new THREE.Group()
  const L = 5
  g.add(gambar([
    [balok(L, 1.5, 1.5, 0, 0.75, 0, 0.1), '#7cc4e8'],
    [balok(L + 0.4, 0.18, 1.9, 0, 1.58, 0, 0.06), KAYU],
    ...[-1, 1].map((s): Bagian => [cakram(0.09, 4.1).translate(s * (L / 2 - 0.1), 2.05, 0.55), KERTAS]),
    [balok(L, 2.6, 0.14, 0, 2.6, -0.75, 0.04), '#fff3d9'],
    ...Array.from({ length: 8 }, (_, i): Bagian => [balok(0.7, 0.14, 2.5, -2.45 + i * 0.7, 0, 0, 0.05).rotateX(0.36).translate(0, 4.05, 0.35), i % 2 ? KERTAS : MERAH]),
    ...Array.from({ length: 8 }, (_, i): Bagian => [cakram(0.35, 0.12).scale(1, 1, 1.1).rotateX(Math.PI / 2).translate(-2.45 + i * 0.7, 3.62, 1.5), i % 2 ? KERTAS : MERAH]),
    [balok(3.9, 0.86, 0.12, 0, 0.82, 0.78, 0.08), KERTAS],
    ...RASA.slice(0, 4).flatMap((w, i) => bentukEsLilin(w).map(([geo, c]): Bagian => [geo.translate(-1.2 + i * 0.62, 1.7, 0.4), c])),
    [cakram(0.5, 0.62).translate(1.7, 1.98, 0.1), GELAP],
    [cakram(0.52, 0.1).translate(1.7, 2.3, 0.1), KERTAS],
  ]))
  const nama = cetak(papan, 0.56)
  nama.position.set(0, 0.82, 0.86)
  g.add(nama)
  return g
}
