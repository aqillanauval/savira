import * as THREE from 'three'
import { BIRU, KUNING, MERAH, datar } from '../../scenes/benda.ts'
import { Tali } from '../../scenes/tali.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak } from '../bentuk-molekul/benda.ts'
import { BESI, GELAP, KERTAS, TEMBAGA, acak, balok, buatPohon } from '../medan-listrik/benda.ts'

export const LISTRIK = MERAH
export const MAGNET = BIRU
export const ARAH = KUNING
export const PASIR = '#f3d9a4'
export const LAUT = '#5bb8e0'
export const KUNING_SUAR = '#ffd84a'
export { BESI, GELAP, KERTAS, TEMBAGA, acak, balok }

// ---------------------------------------------------------------- Gelombang dengan panah medan
const [m4, q0, s0, p0, d0] = [new THREE.Matrix4(), new THREE.Quaternion(), v3(1, 1, 1), v3(0, 0), v3(0, 0)]
const Y = v3(0, 1)
/** Panah sebanyak `n` dari sumbunya, panjangnya boleh negatif (berbalik arah). */
function buatDeretPanah(warna: string, n: number, r: number) {
  const grup = new THREE.Group()
  const batang = buatBanyak([[new THREE.CylinderGeometry(r, r, 1, 8).translate(0, 0.5, 0), warna]], n)
  const ujung = buatBanyak([[new THREE.ConeGeometry(r * 2.8, r * 5.4, 10).translate(0, r * 2.7, 0), warna]], n)
  grup.add(batang, ujung)
  return {
    grup,
    taruh(i: number, di: THREE.Vector3, arah: THREE.Vector3, panjang: number) {
      const a = Math.abs(panjang)
      d0.copy(arah).multiplyScalar(panjang < 0 ? -1 : 1)
      if (d0.y < -0.9999) d0.x += 0.001
      q0.setFromUnitVectors(Y, d0.normalize())
      const kepala = Math.min(r * 5.4, a * 0.6)
      const k = a < 0.02 ? 0.0001 : 1
      batang.setMatrixAt(i, m4.compose(di, q0, s0.set(k, Math.max(0.0001, a - kepala), k)))
      ujung.setMatrixAt(i, m4.compose(p0.copy(di).addScaledVector(d0, Math.max(0, a - kepala)), q0, s0.setScalar((kepala / (r * 5.4)) * k + 0.0001)))
    },
    usai() {
      batang.instanceMatrix.needsUpdate = ujung.instanceMatrix.needsUpdate = true
    },
  }
}
export type Ruas = { dari: number; ke: number; y?: number; z?: number }
/**
 * Gelombang yang merambat ke +x. Medan listriknya merah dan medan magnetnya biru, selalu tegak lurus dan sefase.
 * `nilai(x)` memberi simpangannya, `sudut` memutar arah getarnya mengelilingi arah rambat (0 berarti tegak).
 */
export function buatGelombang(n: number, r = 0.035, ruas = 150, tali = 0.055) {
  const grup = new THREE.Group()
  const warna = [new THREE.Color(LISTRIK), new THREE.Color(MAGNET)]
  const medan = [0, 1].map((k) => {
    const g = new THREE.Group()
    const garis = new Tali(ruas, 7)
    const panah = buatDeretPanah(k ? MAGNET : LISTRIK, n, r)
    g.add(garis.mesh, panah.grup)
    grup.add(g)
    return { g, garis, panah }
  })
  const [arah, di] = [v3(0, 1), v3(0, 0)]
  return {
    grup,
    atur({ dari, ke, y = 0, z = 0 }: Ruas, nilai: (x: number) => number, lihat: { E?: boolean; B?: boolean } = { E: true, B: true }, sudut = 0, magnet = 1) {
      medan.forEach(({ g, garis, panah }, k) => {
        g.visible = !!(k ? lihat.B : lihat.E)
        if (!g.visible) return
        if (k) arah.set(0, -Math.sin(sudut), Math.cos(sudut))
        else arah.set(0, Math.cos(sudut), Math.sin(sudut))
        const kali = k ? magnet : 1
        garis.bentuk(
          (u, h) => {
            const x = dari + (ke - dari) * u
            h.set(x, y, z).addScaledVector(arah, nilai(x) * kali)
          },
          () => tali,
          () => warna[k],
        )
        for (let i = 0; i < n; i++) {
          const x = dari + ((ke - dari) * (i + 0.5)) / n
          panah.taruh(i, di.set(x, y, z), arah, nilai(x) * kali)
        }
        panah.usai()
      })
    },
  }
}
/** Tali berbentuk gelombang dengan satu warna, untuk sinyal, sinar, dan pulsa. */
export function buatSinar(warna: string, r = 0.05, ruas = 120) {
  const tali = new Tali(ruas, 7)
  const w = new THREE.Color(warna)
  return {
    mesh: tali.mesh,
    warna: w,
    /** `y(u)`: simpangan di bagian `u` antara kedua ujungnya. `tebal(u)` di bawah 0,02 menyembunyikannya. */
    atur(a: THREE.Vector3, b: THREE.Vector3, simpang: (u: number) => number, tebal: (u: number) => number = () => 1) {
      tali.mesh.visible = true
      tali.bentuk((u, h) => {
        h.lerpVectors(a, b, u)
        h.y += simpang(u)
      }, (u) => Math.max(0.0008, tebal(u) * r), () => w)
    },
  }
}
/** Selubung lonceng: pulsa selebar `lebar` yang berpusat di `x`. */
export const lonceng = (x: number, lebar: number) => Math.exp(-((x / lebar) ** 2))

// ---------------------------------------------------------------- Penanda ukuran dan percikan
/** Garis ukur mendatar dengan dua ujung tegak. */
export function buatUkur() {
  const grup = new THREE.Group()
  const batang = gambar([[balok(1, 0.07, 0.07, 0, 0, 0, 0.02), KERTAS]])
  const [a, b] = [gambar([[balok(0.08, 0.36, 0.08, 0, 0, 0, 0.02), KERTAS]]), gambar([[balok(0.08, 0.36, 0.08, 0, 0, 0, 0.02), KERTAS]])]
  grup.add(batang, a, b)
  return {
    grup,
    atur(x: number, panjang: number, y: number, z = 0) {
      grup.position.set(x, y, z)
      batang.scale.x = panjang
      batang.position.x = panjang / 2
      b.position.x = panjang
    },
  }
}
/** Bintang percikan: bunga api di celah cincin, atau elektron yang terlepas. */
export const bentukPercik = (r: number, warna = KUNING): Bagian[] => {
  const s = new THREE.Shape(Array.from({ length: 16 }, (_, i) => {
    const [a, p] = [(i / 16) * Math.PI * 2, i % 2 ? r * 0.45 : r * (i % 4 ? 0.8 : 1)]
    return new THREE.Vector2(Math.cos(a) * p, Math.sin(a) * p)
  }))
  return [[new THREE.ExtrudeGeometry(s, { depth: r * 0.16, bevelEnabled: false }), warna]]
}
export const buatPercik = (r: number, warna = KUNING) => gambar(bentukPercik(r, warna))

// ---------------------------------------------------------------- Benda seukuran tiap gelombang
export const buatCangkir = (warna = '#ff9a7a') =>
  gambar([
    [new THREE.LatheGeometry([[0, -0.6], [0.44, -0.6], [0.56, -0.5], [0.72, 0.6], [0.64, 0.62], [0.5, -0.38], [0, -0.42]].map(([x, y]) => new THREE.Vector2(x, y)), 34), warna],
    [new THREE.TorusGeometry(0.3, 0.075, 10, 26, Math.PI * 1.25).rotateZ(-Math.PI * 0.62).translate(0.78, 0.06, 0), warna],
    [cakram(0.61, 0.05).translate(0, 0.36, 0), '#8a5a3c'],
  ])
export const buatBakteri = (warna = '#7fc98f') =>
  gambar([
    [new THREE.CapsuleGeometry(0.46, 1.1, 10, 22).rotateZ(Math.PI / 2), warna],
    ...Array.from({ length: 9 }, (_, i): Bagian => [bola(0.07, (i - 4) * 0.19, Math.sin(i * 2.3) * 0.2, 0.42), '#4a9a66']),
    ...[0.16, -0.05, -0.24].map((y, i): Bagian => [pipa(Array.from({ length: 9 }, (_, k) => v3(-0.94 - k * 0.12, y + Math.sin(k * 1.2 + i) * 0.1, (i - 1) * 0.12)), 0.03, 30, 7), '#4a9a66']),
  ])
/** Titik-titik yang tersebar rata di permukaan bola. */
const sebarBola = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n
    const r = Math.sqrt(1 - y * y)
    return v3(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r)
  })
export const buatVirus = (warna = '#b59af0', duri = '#f0785f') =>
  gambar([
    [bola(0.6), warna],
    ...sebarBola(26).flatMap((n): Bagian[] => {
      const q = new THREE.Quaternion().setFromUnitVectors(Y, n)
      return [
        [new THREE.CylinderGeometry(0.035, 0.035, 0.26, 7).translate(0, 0.7, 0).applyQuaternion(q), duri],
        [new THREE.SphereGeometry(0.09, 10, 8).translate(0, 0.86, 0).applyQuaternion(q), duri],
      ]
    }),
  ])
export const buatInti = (r = 0.24, n = 14) =>
  gambar(sebarBola(n).flatMap((d, i): Bagian[] => [[bola(r, d.x * r * 1.75, d.y * r * 1.75, d.z * r * 1.75), i % 2 ? MERAH : '#c3cbe0']]).concat([[bola(r * 1.2), '#c3cbe0']]))
/** Atom dengan elektron yang mengitari inti. `putar(waktu)` menggerakkannya. */
export function buatAtom(r = 0.95) {
  const grup = new THREE.Group()
  const inti = buatInti(0.09)
  grup.add(inti)
  const lintas = [0, 1, 2].map((i) => {
    const g = new THREE.Group()
    g.rotation.set(1.25, 0, (i * Math.PI) / 3, 'ZYX')
    const e = gambar([[bola(0.11), BIRU]])
    g.add(gambar([[new THREE.TorusGeometry(r, 0.022, 7, 60), '#8f9ac0']]), e)
    grup.add(g)
    return e
  })
  const putar = (waktu: number) => lintas.forEach((e, i) => e.position.set(Math.cos(waktu * 2.2 + i * 2.1) * r, Math.sin(waktu * 2.2 + i * 2.1) * r, 0))
  putar(0)
  return { grup, putar }
}

// ---------------------------------------------------------------- Radio, antena, dan radar
/** Menara antena berkaki dua, puncaknya di y = `tinggi`. */
export function buatMenara(tinggi = 3, warna = '#e8604f') {
  const lebar = tinggi * 0.17
  const tingkat = 5
  const x = (u: number) => lebar * (1 - u * 0.86)
  const batang = (a: THREE.Vector3, b: THREE.Vector3, r: number, w: string): Bagian => {
    const d = b.clone().sub(a)
    return [new THREE.CylinderGeometry(r, r, d.length(), 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), w]
  }
  return gambar([
    ...[-1, 1].map((s): Bagian => batang(v3(s * x(0), 0), v3(s * x(1), tinggi * 0.86), 0.055, warna)),
    ...Array.from({ length: tingkat }, (_, i): Bagian[] => {
      const [a, b] = [i / tingkat, (i + 1) / tingkat]
      const [ya, yb] = [a * tinggi * 0.86, b * tinggi * 0.86]
      return [batang(v3(-x(b), yb), v3(x(b), yb), 0.035, KERTAS), batang(v3(-x(a), ya), v3(x(b), yb), 0.03, warna)]
    }).flat(),
    [cakram(0.04, tinggi * 0.16).translate(0, tinggi * 0.93, 0), BESI],
    [bola(0.1, 0, tinggi, 0), KUNING],
  ])
}
/** Radio meja. `jarum(u)` menggeser penunjuk frekuensinya dari 0 sampai 1. */
export function buatRadio(s = 1, badan = '#f28b6b') {
  const grup = new THREE.Group()
  const jarum = gambar([[balok(0.05, 0.34, 0.06, 0, 0, 0, 0.02), '#ea4335']])
  jarum.position.set(0, 0.27, 0.36)
  const suara = gambar([[cakram(0.34, 0.1).rotateX(Math.PI / 2), GELAP], [cakram(0.12, 0.14).rotateX(Math.PI / 2), '#aab3cc']])
  suara.position.set(-0.52, -0.16, 0.32)
  grup.add(
    gambar([
      [balok(2, 1.15, 0.62, 0, 0, 0, 0.16), badan],
      [balok(1.72, 0.4, 0.06, 0, 0.27, 0.31, 0.05), KERTAS],
      ...Array.from({ length: 9 }, (_, i): Bagian => [balok(0.03, i % 2 ? 0.1 : 0.17, 0.03, (i - 4) * 0.19, 0.17, 0.345, 0.01), TINTA]),
      [cakram(0.17, 0.12).rotateX(Math.PI / 2).translate(0.32, -0.2, 0.34), KERTAS],
      [cakram(0.17, 0.12).rotateX(Math.PI / 2).translate(0.74, -0.2, 0.34), KUNING],
      [cakram(0.028, 1.5).rotateZ(-0.35).translate(0.98, 1.2, -0.1), BESI],
      [bola(0.07, 1.24, 1.9, -0.1), BESI],
    ]),
    jarum,
    suara,
  )
  grup.scale.setScalar(s)
  return { grup, suara, jarum: (u: number) => void (jarum.position.x = (u - 0.5) * 1.5), ujung: v3(1.24 * s, 1.9 * s, -0.1 * s) }
}
export const buatMikrofon = () =>
  gambar([[bola(0.3, 0, 0.62, 0, 1, 1.12, 1), GELAP], [cakram(0.31, 0.09).translate(0, 0.5, 0), KUNING], [cakram(0.1, 0.62, 0.15).translate(0, 0.1, 0), '#aab3cc'], [cakram(0.4, 0.12).translate(0, -0.26, 0), GELAP]])
/** Piringan radar yang menghadap +x. Porosnya di titik nol. */
export const buatPiring = (r = 0.7, warna = KERTAS) =>
  gambar([
    [new THREE.LatheGeometry(Array.from({ length: 11 }, (_, i) => new THREE.Vector2((i / 10) * r, (i / 10) ** 2 * r * 0.42)).concat(Array.from({ length: 11 }, (_, i) => new THREE.Vector2(((10 - i) / 10) * r, ((10 - i) / 10) ** 2 * r * 0.42 - 0.07))), 32).rotateZ(-Math.PI / 2), warna],
    [cakram(r * 0.035, r * 0.66).rotateZ(Math.PI / 2).translate(r * 0.33, 0, 0), BESI],
    [bola(r * 0.12, r * 0.68, 0, 0), '#ea4335'],
    [cakram(r * 0.13, r * 0.9).translate(-r * 0.1, -r * 0.45, 0), GELAP],
  ])

// ---------------------------------------------------------------- Laut, kapal, pulau, mercusuar
/** Hamparan laut dengan buih yang bergeser pelan. Permukaannya di `y`. */
export function buatLaut(lebar: number, dalam: number, y: number, tebal = 0.9, n = 18) {
  const grup = new THREE.Group()
  const buih = buatBanyak([[pipa(Array.from({ length: 9 }, (_, i) => v3((i - 4) * 0.11, Math.abs(Math.sin((i / 8) * Math.PI * 2)) * 0.075)), 0.03, 26, 6), '#e9f7fd']], n)
  grup.add(gambar([[balok(lebar, tebal, dalam, 0, y - tebal / 2, 0, 0.1), LAUT]]), buih)
  const p = v3(0, 0)
  const detak = (waktu: number) => {
    for (let i = 0; i < n; i++) {
      const x = ((((acak(i) + waktu * 0.016) % 1) + 1) % 1) - 0.5
      p.set(x * (lebar - 1.4), y + 0.02 + Math.sin(waktu * 1.6 + i) * 0.015, (acak(i + 60) - 0.5) * (dalam - 0.5))
      buih.setMatrixAt(i, m4.compose(p, q0.identity(), s0.setScalar(Math.min(1, (0.5 - Math.abs(x)) * 8))))
    }
    buih.instanceMatrix.needsUpdate = true
  }
  detak(0)
  return { grup, detak }
}
/** Kapal dari samping, haluannya ke +x dan garis airnya di y = 0. */
export function buatKapal(lambung = '#e8604f', radar = true) {
  const grup = new THREE.Group()
  const sisi = new THREE.Shape([[-2.5, 0.85], [2.75, 1.05], [2.05, -0.5], [-2.15, -0.5]].map(([x, y]) => new THREE.Vector2(x, y)))
  const garis = new THREE.Shape([[-2.44, 0.62], [2.62, 0.78], [2.5, 0.52], [-2.36, 0.38]].map(([x, y]) => new THREE.Vector2(x, y)))
  const tebal = { bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }
  grup.add(
    gambar([
      [new THREE.ExtrudeGeometry(sisi, { depth: 1.2, ...tebal }).translate(0, 0, -0.6), lambung],
      [new THREE.ExtrudeGeometry(garis, { depth: 1.34, bevelEnabled: false }).translate(0, 0, -0.67), KERTAS],
      [balok(2.7, 0.75, 1, -0.5, 1.22, 0, 0.08), KERTAS],
      [balok(1.35, 0.62, 0.86, -0.05, 1.88, 0, 0.08), '#ffe2a6'],
      ...[-1.45, -0.95, -0.45, 0.05, 0.5].map((x): Bagian => [cakram(0.13, 0.06).rotateX(Math.PI / 2).translate(x, 1.24, 0.52), '#8fd0ff']),
      ...[-0.35, 0.02, 0.38].map((x): Bagian => [balok(0.27, 0.28, 0.06, x, 1.92, 0.44, 0.03), '#8fd0ff']),
      [cakram(0.27, 0.85).translate(-1.35, 1.9, 0), '#5b7bd6'],
      [cakram(0.285, 0.18).translate(-1.35, 2.18, 0), KERTAS],
      [cakram(0.055, 1.15).translate(0.2, 2.7, 0), BESI],
    ]),
  )
  const piring = new THREE.Group()
  piring.position.set(0.2, 3.3, 0)
  if (radar) piring.add(buatPiring(0.42))
  grup.add(piring)
  return { grup, piring }
}
/** Pulau kecil berpasir, permukaannya di sekitar y = 0,3. */
export function buatPulau(r = 2, pohon = 2) {
  const grup = new THREE.Group()
  grup.add(gambar([[bola(r, 0, -0.1, 0, 1, 0.2, 0.62), PASIR], [bola(r * 0.78, 0, 0.1, -0.05, 1, 0.24, 0.62), '#8fcf86']]))
  for (let i = 0; i < pohon; i++) {
    const t = buatPohon(0.5 + acak(i) * 0.15)
    t.position.set((i % 2 ? 1 : -1) * r * (0.42 + acak(i + 3) * 0.14), 0.28, -0.25)
    grup.add(t)
  }
  return grup
}
/** Mercusuar setinggi sekitar 3,6. `lampu`: letak lampunya. */
export function buatSuar() {
  const grup = new THREE.Group()
  const lapis = 5
  const r = (u: number) => 0.62 - u * 0.24
  grup.add(
    gambar([
      ...Array.from({ length: lapis }, (_, i): Bagian => [cakram(r(i / lapis), 0.5, r((i + 1) / lapis)).translate(0, 0.25 + i * 0.5, 0), i % 2 ? KERTAS : '#e8604f']),
      [cakram(0.58, 0.12).translate(0, 2.56, 0), GELAP],
      [cakram(0.3, 0.2).translate(0, 2.7, 0), KERTAS],
      [new THREE.ConeGeometry(0.44, 0.42, 20).translate(0, 3.44, 0), '#e8604f'],
      [bola(0.08, 0, 3.68, 0), KUNING],
      ...[0, 1, 2, 3, 4].map((i): Bagian => [cakram(0.025, 0.5).translate(Math.cos(i * 1.257 + 0.3) * 0.33, 3, Math.sin(i * 1.257 + 0.3) * 0.33), GELAP]),
      [balok(0.3, 0.52, 0.12, 0, 0.3, 0.58, 0.05), '#8a5a3c'],
      [balok(0.16, 0.22, 0.1, 0, 1.4, 0.46, 0.04), '#8fd0ff'],
    ]),
  )
  const kaca = datar('#dfe5f0')
  const lampu = new THREE.Mesh(bola(0.2), kaca)
  lampu.position.set(0, 3, 0)
  grup.add(lampu)
  return { grup, lampu: lampu.position, nyala: (u: number) => void kaca.color.set('#dfe5f0').lerp(d1.set(KUNING), u) }
}
const d1 = new THREE.Color()
/** Berkas cahaya tembus pandang dari titik nol ke +x. */
export function buatBerkas(panjang: number, r: number, warna = '#fff0a8', opacity = 0.5, r0 = 0.06) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r0, panjang, 28, 1, true).rotateZ(-Math.PI / 2).translate(panjang / 2, 0, 0), datar(warna, opacity))
  m.material.side = THREE.DoubleSide
  m.renderOrder = 2
  return m
}

// ---------------------------------------------------------------- Filter polarisasi
/** Filter bundar yang dilewati sumbu x. Garis-garisnya searah sumbunya; `putar(sudut)` memutarnya. */
export function buatFilter(r = 1.05, warna = '#8a7fe0') {
  const grup = new THREE.Group()
  const kaca = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateY(Math.PI / 2), datar(warna, 0.34))
  kaca.material.side = THREE.DoubleSide
  kaca.renderOrder = 1
  const n = 7
  grup.add(
    gambar([
      [new THREE.TorusGeometry(r, 0.085, 10, 44).rotateY(Math.PI / 2), warna],
      ...Array.from({ length: n }, (_, i): Bagian => {
        const z = ((i - (n - 1) / 2) / (n - 1)) * r * 1.7
        return [balok(0.035, 2 * Math.sqrt(r * r - z * z) - 0.06, 0.035, 0, 0, z, 0.01), GELAP]
      }),
      ...[-1, 1].map((s): Bagian => [new THREE.ConeGeometry(0.13, 0.26, 12).rotateX(s > 0 ? 0 : Math.PI).translate(0, s * (r + 0.2), 0), KUNING]),
    ]),
    kaca,
  )
  return { grup, putar: (sudut: number) => void (grup.rotation.x = sudut) }
}
