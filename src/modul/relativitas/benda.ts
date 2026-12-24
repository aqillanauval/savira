import * as THREE from 'three'
import { BIRU, KUNING, MERAH } from '../../scenes/benda.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../scenes/tinta.ts'
import { Tali } from '../../scenes/tali.ts'
import { buatBanyak } from '../bentuk-molekul/benda.ts'
import { bolaTanda } from '../medan-listrik/benda.ts'
import { cetak } from '../sintesis-protein/benda.ts'
import { BESI } from '../induksi-magnet/benda.ts'
import { GELAP, KERTAS, balok } from '../termodinamika/benda.ts'

export { BESI, GELAP, KERTAS, balok }
export const CAHAYA = '#ffc21a'
/** Warna tetap kedua pengamat: biru untuk peron, merah untuk kereta. */
export const PERON = BIRU
export const KERETA = MERAH
export const KACA = '#bfe6ff'
const { clamp } = THREE.MathUtils
const TAU = Math.PI * 2

// ---------------------------------------------------------------- Orang
type Gaya = { celana?: string; rambut?: string; angkat?: boolean; topi?: string }
/** Orang utuh yang menghadap ke depan. Telapaknya di y = 0 dan tingginya sekitar 1,5. */
export function bentukWarga(baju: string, { celana = '#4a5578', rambut = '#4a3a3a', angkat = false, topi }: Gaya = {}): Bagian[] {
  const [KULIT, r] = ['#f4c39a', 0.23]
  const lengan = (s: number, naik: boolean): Bagian[] => {
    const tangan = naik ? v3(s * 0.4, 1.22, 0.1) : v3(s * 0.31, 0.56, 0.06)
    return [[pipa([v3(s * 0.17, 0.92), v3(s * 0.31, naik ? 0.9 : 0.78, 0.03), tangan], 0.065, 12, 8), baju], [bola(0.078, tangan.x, tangan.y, tangan.z), KULIT]]
  }
  return [
    ...[-1, 1].flatMap((s): Bagian[] => [[new THREE.CapsuleGeometry(0.085, 0.34, 6, 12).translate(s * 0.1, 0.3, 0), celana], [bola(0.1, s * 0.1, 0.07, 0.05, 0.9, 0.7, 1.35), TINTA]]),
    [new THREE.CapsuleGeometry(0.2, 0.3, 8, 18).scale(1, 1, 0.76).translate(0, 0.75, 0), baju],
    ...lengan(-1, false),
    ...lengan(1, angkat),
    [bola(r, 0, 1.24, 0), KULIT],
    [bola(r * 1.05, 0, 1.24 + r * 0.24, -r * 0.18, 1, 0.84, 0.98), rambut],
    ...[-1, 1].map((s): Bagian => [bola(r * 0.12, s * r * 0.36, 1.23, r * 0.92), TINTA]),
    [pipa([v3(-r * 0.3, 1.24 - r * 0.32, r * 0.9), v3(0, 1.24 - r * 0.46, r * 0.88), v3(r * 0.3, 1.24 - r * 0.32, r * 0.9)], r * 0.045, 12, 6), TINTA],
    ...(topi ? ([[cakram(r * 0.95, 0.16).translate(0, 1.24 + r * 0.92, 0), topi], [cakram(r * 1.05, 0.05).scale(1, 1, 1.25).translate(0, 1.24 + r * 0.62, r * 0.35), TINTA]] as Bagian[]) : []),
  ]
}
export const buatWarga = (baju: string, gaya?: Gaya) => gambar(bentukWarga(baju, gaya))

// ---------------------------------------------------------------- Rel dan pemandangan yang bergulir
/** Isi yang diulang tiap `jarak`, jadi bisa digulir tanpa ujung. */
export function buatGulir(bagian: () => THREE.Object3D, jarak: number, n: number) {
  const grup = new THREE.Group()
  for (let i = 0; i < n; i++) {
    const b = bagian()
    b.position.x += (i - (n - 1) / 2) * jarak
    grup.add(b)
  }
  return { grup, atur: (s: number) => void (grup.position.x = -(((s % jarak) + jarak) % jarak) + (s < 0 ? jarak : 0)) }
}
const BANTAL = 0.62
/** Dua batang rel dengan bantalan yang bisa bergulir. Permukaan relnya di y = 0. `susut`: 1/γ untuk rel yang bergerak. */
export function buatRel(lebar: number, z = 0.62, n = Math.ceil(lebar / BANTAL) + 2) {
  const grup = new THREE.Group()
  const bantal = buatBanyak([[balok(0.24, 0.12, z * 2 + 0.7, 0, -0.17, 0, 0.03), '#b98252']], n)
  const m4 = new THREE.Matrix4()
  for (let i = 0; i < n; i++) bantal.setMatrixAt(i, m4.makeTranslation((i - (n - 1) / 2) * BANTAL, 0, 0))
  grup.add(gambar([-1, 1].map((s): Bagian => [balok(lebar, 0.1, 0.1, 0, -0.05, s * z, 0.03), BESI])), bantal)
  return {
    grup,
    gulir(s: number, susut = 1) {
      const p = BANTAL * susut
      bantal.scale.x = susut
      bantal.position.x = -(((s % p) + p) % p)
    },
  }
}

// ---------------------------------------------------------------- Kereta
const RR = 0.27
const roda = (): Bagian[] => [
  [cakram(RR, 0.16).rotateX(Math.PI / 2), GELAP],
  [cakram(RR * 0.62, 0.2).rotateX(Math.PI / 2), '#dfe5f0'],
  ...[0, 1].map((i): Bagian => [balok(RR * 1.7, 0.07, 0.24, 0, 0, 0, 0.02).rotateZ((i * Math.PI) / 2), GELAP]),
]
/** Empat pasang roda di bawah kereta sepanjang `L`. `putar(jarak)` menggelindingkannya. */
function buatRodaKereta(x: readonly number[], z = 0.62) {
  const grup = new THREE.Group()
  const semua = x.map((d) => {
    const m = gambar([...roda().map(([g, w]): Bagian => [g.translate(0, 0, z), w]), ...roda().map(([g, w]): Bagian => [g.translate(0, 0, -z), w])])
    m.position.set(d, RR, 0)
    grup.add(m)
    return m
  })
  return { grup, putar: (jarak: number) => semua.forEach((m) => (m.rotation.z = -jarak / RR)) }
}
export const LANTAI = 0.74
export const ATAP = 2.62
/** Gerbong yang sisi depannya terbuka. Rodanya menyentuh y = 0, lantainya di `LANTAI`. */
export function buatGerbong(L: number, warna = KERETA, dinding = true) {
  const grup = new THREE.Group()
  const n = Math.max(2, Math.round(L / 1.25))
  const w = (L - 0.5) / n
  grup.add(
    gambar([
      [balok(L, 0.2, 1.7, 0, LANTAI - 0.1, 0, 0.05), '#f0d9b0'],
      [balok(L + 0.06, 0.3, 1.74, 0, LANTAI - 0.32, 0, 0.1), warna],
      [balok(L * 0.7, 0.16, 0.9, 0, LANTAI - 0.5, 0, 0.04), GELAP],
      ...(dinding
        ? ([
            [balok(L, ATAP - LANTAI, 0.1, 0, (ATAP + LANTAI) / 2, -0.82, 0.03), '#fff3d9'],
            ...Array.from({ length: n }, (_, i): Bagian => [balok(w - 0.24, 0.78, 0.06, (i - (n - 1) / 2) * w, LANTAI + 1.18, -0.76, 0.05), KACA]),
            [balok(L, 0.12, 0.06, 0, LANTAI + 0.56, -0.76, 0.02), warna],
            [balok(L + 0.3, 0.2, 1.95, 0, ATAP + 0.1, 0, 0.09), warna],
          ] as Bagian[])
        : []),
    ]),
  )
  const r = buatRodaKereta([-L / 2 + 0.62, L / 2 - 0.62])
  grup.add(r.grup)
  return { grup, putar: r.putar }
}
/** Kereta kota tertutup sepanjang `L`: dua gerbong dan satu kepala yang miring ke kanan. */
export function buatKeretaKota(L: number, warna = KERETA) {
  const grup = new THREE.Group()
  const [celah, h, d] = [0.12, 1.55, 1.5]
  const k = (L - celah * 2) / 3
  const y0 = 0.42
  const badan = (x: number, i: number): Bagian[] => [
    [balok(k, h, d, x, y0 + h / 2, 0, 0.14), warna],
    [balok(k - 0.02, 0.24, d + 0.03, x, y0 + 0.3, 0, 0.05), KERTAS],
    [balok(k - 0.14, 0.14, d - 0.24, x, y0 + h + 0.04, 0, 0.05), GELAP],
    ...Array.from({ length: 3 }, (_, j): Bagian => [balok(k * 0.22, 0.5, 0.06, x + (j - 1) * k * 0.3, y0 + h * 0.62, d / 2, 0.06), KACA]),
    ...(i % 2 ? [] : ([[bola(0.13, x, y0 + h * 0.56, d / 2 + 0.03, 1, 1, 0.3), '#f4c39a'], [bola(0.135, x, y0 + h * 0.61, d / 2 + 0.015, 1, 0.8, 0.3), '#4a3a3a']] as Bagian[])),
  ]
  const s = new THREE.Shape([new THREE.Vector2(-k / 2, 0), new THREE.Vector2(k / 2 - 0.08, 0), new THREE.Vector2(k / 2, 0.16), new THREE.Vector2(k / 2 - 0.05, 0.5), new THREE.Vector2(k / 2 - 0.72, h - 0.14), new THREE.Vector2(k / 2 - 0.95, h), new THREE.Vector2(-k / 2, h)])
  const kaca = new THREE.Shape([new THREE.Vector2(k / 2 - 0.16, 0.62), new THREE.Vector2(k / 2 - 0.68, h - 0.2), new THREE.Vector2(k / 2 - 0.98, h - 0.2), new THREE.Vector2(k / 2 - 0.98, 0.62)])
  const X = k + celah
  grup.add(
    gambar([
      ...badan(-X, 0),
      ...badan(0, 1),
      [new THREE.ExtrudeGeometry(s, { depth: d - 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }).translate(X, y0, -d / 2 + 0.05), warna],
      [new THREE.ExtrudeGeometry(kaca, { depth: 0.05, bevelEnabled: false }).translate(X, y0, d / 2), KACA],
      [balok(k * 0.96, 0.24, d + 0.03, X - 0.03, y0 + 0.3, 0, 0.05), KERTAS],
      [balok(k * 0.24, 0.5, 0.06, X - k * 0.3, y0 + h * 0.62, d / 2, 0.06), KACA],
      [balok(k * 0.5, 0.14, d - 0.24, X - k * 0.2, y0 + h + 0.04, 0, 0.05), GELAP],
      [bola(0.12, X + k / 2 + 0.02, y0 + 0.36, 0.42), KUNING],
      [bola(0.12, X + k / 2 + 0.02, y0 + 0.36, -0.42), KUNING],
      ...[-0.5, 0.5].map((i): Bagian => [balok(celah + 0.12, h - 0.5, d - 0.3, i * X, y0 + h / 2, 0, 0.03), GELAP]),
    ]),
  )
  const r = buatRodaKereta([-X - k * 0.28, -X + k * 0.28, -k * 0.28, k * 0.28, X - k * 0.28, X + k * 0.2], 0.55)
  grup.add(r.grup)
  return { grup, putar: r.putar, tinggi: y0 + h + 0.12 }
}
/** Peron sepanjang `L` dengan mistar di tepinya. Permukaannya di y = 0. */
export function buatPeron(L: number, dalam = 1.1, mistar = 0) {
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [balok(L, 0.5, dalam, 0, -0.25, 0, 0.06), '#e6dccb'],
      [balok(L, 0.07, 0.18, 0, 0.01, -dalam / 2 + 0.16, 0.02), KUNING],
      ...(mistar ? Array.from({ length: mistar + 1 }, (_, i): Bagian => [balok(0.05, i % 5 ? 0.14 : 0.26, 0.05, (i / mistar - 0.5) * (L - 0.06), -0.02 - (i % 5 ? 0.07 : 0.13), dalam / 2 + 0.01, 0.015), TINTA]) : []),
    ]),
  )
  return grup
}
/** Tiang lampu jalan setinggi `h`. */
export const buatTiang = (h = 2, warna = PERON) =>
  gambar([[cakram(0.055, h).translate(0, h / 2, 0), GELAP], [cakram(0.14, 0.1).translate(0, 0.05, 0), GELAP], [bola(0.19, 0, h + 0.12, 0), KUNING], [cakram(0.24, 0.08, 0.1).translate(0, h + 0.32, 0), warna]])
/** Papan nama di atas dua kaki. */
export function buatPapanNama(teks: string, tinggi = 0.34, warna = PERON) {
  const grup = new THREE.Group()
  const t = cetak(teks, tinggi, '#ffffff')
  const w = t.scale.x + 0.36
  t.position.set(0, 1.12, 0.07)
  grup.add(gambar([[balok(w, tinggi + 0.24, 0.1, 0, 1.12, 0, 0.06), warna], ...[-1, 1].map((s): Bagian => [cakram(0.04, 1).translate(s * (w / 2 - 0.2), 0.5, 0), GELAP])]), t)
  return grup
}

// ---------------------------------------------------------------- Cahaya
/** Lingkaran cahaya yang melebar di bidang layar. `batas`: rentang tinggi yang digambar. */
export function buatLingkar(warna = CAHAYA, ruas = 96) {
  const tali = new Tali(ruas, 7)
  const w = new THREE.Color(warna)
  return {
    mesh: tali.mesh,
    atur(x: number, y: number, r: number, tebal: number, batas: readonly [number, number] = [-9, 9], z = 0) {
      tali.mesh.visible = r > 0.02 && tebal > 0.003
      if (!tali.mesh.visible) return
      tali.bentuk(
        (u, h) => void h.set(x + Math.cos(u * TAU) * r, y + Math.sin(u * TAU) * r, z),
        (u) => {
          const d = y + Math.sin(u * TAU) * r
          return Math.max(0.0008, tebal * clamp((d - batas[0]) * 3, 0, 1) * clamp((batas[1] - d) * 3, 0, 1))
        },
        () => w,
      )
    },
  }
}
/** Lampu bohlam kecil yang menyala saat `u` mendekati 1. */
export function buatLampu(r = 0.2) {
  const grup = new THREE.Group()
  const kaca = gambar([[bola(r), '#fff3b8']])
  const sinar = gambar(Array.from({ length: 8 }, (_, i): Bagian => [balok(r * 0.9, r * 0.24, r * 0.24, r * 2, 0, 0, 0.02).rotateZ((i / 8) * TAU), CAHAYA]))
  grup.add(kaca, sinar)
  return {
    grup,
    nyala(u: number) {
      sinar.visible = u > 0.02
      sinar.scale.setScalar(0.6 + 0.5 * u)
      kaca.scale.setScalar(1 + 0.18 * u)
    },
  }
}

// ---------------------------------------------------------------- Jam
/** Jam cahaya: dua cermin berjarak `h`. Cermin bawahnya di y = 0. `atur(fasa)`: satu fasa adalah satu detak pulang pergi. */
export function buatJamCahaya(h: number, warna: string, r = 0.46) {
  const grup = new THREE.Group()
  const cermin = (y: number, s: number): Bagian[] => [[cakram(r, 0.1).translate(0, y - s * 0.05, 0), '#e4f1fb'], [cakram(r * 1.12, 0.14).translate(0, y - s * 0.17, 0), warna]]
  grup.add(gambar([...cermin(0, 1), ...cermin(h, -1), ...[-1, 1].map((s): Bagian => [cakram(0.035, h + 0.3).translate(s * r * 0.96, h / 2, -0.22), GELAP])]))
  const foton = gambar([[bola(0.13), CAHAYA]])
  foton.position.z = 0.1
  grup.add(foton)
  const y = (fasa: number) => 0.13 + (h - 0.26) * (1 - Math.abs(1 - 2 * (((fasa % 1) + 1) % 1)))
  return { grup, foton, y, atur: (fasa: number) => void (foton.position.y = y(fasa)) }
}
/** Jam berjarum. `atur(menit)`: letak jarum panjangnya, dan jarum pendeknya mengikuti. */
export function buatJamJarum(r: number, warna: string) {
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [cakram(r, r * 0.3).rotateX(Math.PI / 2), warna],
      [cakram(r * 0.84, r * 0.2).rotateX(Math.PI / 2).translate(0, 0, r * 0.09), KERTAS],
      ...Array.from({ length: 12 }, (_, i): Bagian => [balok(r * (i % 3 ? 0.05 : 0.09), r * (i % 3 ? 0.1 : 0.18), 0.03, 0, r * 0.68, r * 0.2, 0.008).rotateZ((-i / 12) * TAU), TINTA]),
    ]),
  )
  const jarum = (p: number, w: number, c: string, z: number) => {
    const m = gambar([[balok(w, p, 0.04, 0, p / 2 - r * 0.08, 0, 0.02), c]])
    m.position.z = z
    grup.add(m)
    return m
  }
  const [pendek, panjang] = [jarum(r * 0.5, r * 0.12, TINTA, r * 0.24), jarum(r * 0.72, r * 0.08, '#ea4335', r * 0.3)]
  const poros = gambar([[bola(r * 0.08), TINTA]])
  poros.position.z = r * 0.32
  grup.add(poros)
  return {
    grup,
    atur(menit: number) {
      panjang.rotation.z = (-menit / 60) * TAU
      pendek.rotation.z = (-menit / 720) * TAU
    },
  }
}
/** Spidometer yang ujungnya tepat di laju cahaya. `baca(b)`: laju dibagi c. */
export function buatSpido(r: number, warna = GELAP) {
  const grup = new THREE.Group()
  const sudut = (b: number) => ((210 - 240 * clamp(b, 0, 1)) * Math.PI) / 180
  grup.add(
    gambar([
      [cakram(r, r * 0.34).rotateX(Math.PI / 2), warna],
      [cakram(r * 0.86, r * 0.24).rotateX(Math.PI / 2).translate(0, 0, r * 0.1), KERTAS],
      ...Array.from({ length: 11 }, (_, i): Bagian => [balok(r * (i % 5 ? 0.12 : 0.22), r * 0.055, 0.03, r * 0.7, 0, 0, 0.01).rotateZ(sudut(i / 10)).translate(0, 0, r * 0.23), i === 10 ? '#ea4335' : TINTA]),
      [balok(r * 0.34, r * 0.14, 0.08, r * 0.72, 0, 0, 0.02).rotateZ(sudut(1) - 0.1).translate(0, 0, r * 0.25), '#ea4335'],
    ]),
  )
  const jarum = new THREE.Group()
  jarum.add(gambar([[new THREE.ConeGeometry(r * 0.08, r * 0.7, 10).rotateZ(-Math.PI / 2).translate(r * 0.3, 0, 0), '#ea4335'], [cakram(r * 0.12, 0.1).rotateX(Math.PI / 2), TINTA]]))
  jarum.position.z = r * 0.3
  const c = cetak('c', r * 0.44)
  c.position.set(Math.cos(sudut(1)) * r * 0.42, Math.sin(sudut(1)) * r * 0.62, r * 0.24)
  grup.add(jarum, c)
  return { grup, baca: (b: number) => void (jarum.rotation.z = sudut(b)) }
}

// ---------------------------------------------------------------- Inti dan partikel
export const buatElektron = (r = 0.2) => gambar(bolaTanda(-1, r))
export const buatProton = (r = 0.24) => gambar(bolaTanda(1, r))
export const buatNeutron = (r = 0.24) => gambar([[bola(r), '#c3cbe0']])
/** Letak `n` bola kecil yang berdesakan di dalam bola berjari-jari `R`. */
export const kerumun = (n: number, R: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n
    const a = i * 2.39996
    const s = Math.sqrt(1 - y * y)
    // Dua lapis: tiga perempat di luar, sisanya mengisi bagian dalam.
    return v3(Math.cos(a) * s, y, Math.sin(a) * s).multiplyScalar(i % 4 ? R : R * 0.45)
  })
/** Inti besar yang tiap nukleonnya bisa dipindah sendiri. */
export function buatNukleon(n: number, r: number) {
  const mesh = buatBanyak([[new THREE.SphereGeometry(r, 16, 12), '#ffffff']], n)
  const w = new THREE.Color()
  for (let i = 0; i < n; i++) mesh.setColorAt(i, w.set(i % 5 < 2 ? MERAH : '#c3cbe0'))
  return mesh
}
