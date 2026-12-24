/** Benda pantai dan robotnya, dipakai di lebih dari satu ruang. */
import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { GELAP, KARAT, KERTAS, balok, buatEndapan, buatPolos } from '../benda.ts'

const TAU = Math.PI * 2
export const KAYU = '#d9a066'
export const PASIR = '#f4e0b6'
export const CAT_ROBOT = '#3fb59a'
/** Cat lama yang sudah pudar, sebelum robotnya dicat ulang. */
export const CAT_PUDAR = '#86a9b0'
export const BESI_KAKI = '#9aa3b8'

/** Cincin bertanda untuk tempat yang masih kosong. */
export const buatCincin = (r: number) => gambar([[new THREE.TorusGeometry(r, 0.05, 8, 44), KUNING]])

/** Kepala robot. Lehernya di y = 0, tingginya 2,1. `mata(u)`: 0 padam, 1 menyala. */
export function buatKepala() {
  const grup = new THREE.Group()
  const [kiri, kanan, antena] = [bola(0.21, -0.43, 0.74, 0.72, 1, 1.15, 0.5), bola(0.21, 0.43, 0.74, 0.72, 1, 1.15, 0.5), bola(0.2, 0, 1.92, 0)].map((g) => buatPolos([g], GELAP))
  const kulit = buatPolos([balok(2.1, 1.35, 1.4, 0, 0.72, 0, 0.32)], CAT_ROBOT)
  grup.add(
    kulit.mesh,
    gambar([
      [balok(1.72, 0.92, 0.12, 0, 0.72, 0.68, 0.2), '#2d3a55'],
      [cakram(0.06, 0.5).translate(0, 1.58, 0), GELAP],
      ...[-1, 1].map((s): Bagian => [cakram(0.24, 0.2).rotateZ(Math.PI / 2).translate(s * 1.12, 0.72, 0), MERAH]),
      [pipa([v3(-0.2, 0.42, 0.76), v3(0, 0.36, 0.77), v3(0.2, 0.42, 0.76)], 0.035, 12, 6), KERTAS],
    ]),
    kiri.mesh, kanan.mesh, antena.mesh,
  )
  return {
    grup,
    kulit,
    mata(u: number) {
      for (const m of [kiri, kanan]) m.campur('#55617f', '#9ff0ff', u)
      antena.campur('#7d869c', KUNING, u)
    },
  }
}

/** Robot penjaga yang berdiri di y = 0, tingginya sekitar 6,2. */
export function buatRobot() {
  const grup = new THREE.Group()
  const kepala = buatKepala()
  kepala.grup.position.y = 4.08
  const badan = buatPolos([balok(2.5, 2.05, 1.5, 0, 2.95, 0, 0.32)], CAT_ROBOT)
  const pelat = buatPolos([balok(1.92, 0.36, 0.9, 0, 1.76, 0, 0.1), ...[-1, 1].flatMap((s) => [cakram(0.25, 1.15).translate(s * 0.62, 0.95, 0), bola(0.34, s * 0.62, 1.5, 0), balok(1.02, 0.42, 1.36, s * 0.62, 0.21, 0.16, 0.14)])], BESI_KAKI)
  const noda = [-1, 1].map((s) => {
    const k = buatEndapan(52, 0.62, 1.5, 0.62, KARAT, 0.13)
    k.mesh.position.set(s * 0.62, 0.75, 0.05)
    return k
  })
  const isi = [0, 1, 2, 3].map((i) => {
    const m = buatPolos([balok(0.2, 0.44, 0.08, -0.39 + i * 0.26, 2.98, 0.82, 0.03)], GELAP)
    grup.add(m.mesh)
    return m
  })
  const lengan = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(s * 1.44, 3.62, 0)
    g.add(gambar([[bola(0.33), MERAH], [cakram(0.17, 1.3).translate(0, -0.72, 0), GELAP], [bola(0.27, 0, -1.4, 0), KERTAS], ...[-1, 1].map((d): Bagian => [balok(0.12, 0.42, 0.22, d * 0.17, -1.7, 0, 0.05), KERTAS])]))
    grup.add(g)
    return g
  })
  grup.add(
    kepala.grup, badan.mesh, pelat.mesh, ...noda.map((n) => n.mesh),
    gambar([[cakram(0.3, 0.3).translate(0, 4.02, 0), GELAP], [balok(1.4, 0.78, 0.1, 0, 2.98, 0.76, 0.1), KERTAS], [balok(0.12, 0.24, 0.1, 0.8, 2.98, 0.76, 0.03), KERTAS]]),
  )
  const robot = {
    grup,
    kepala: kepala.grup,
    lengan,
    badan,
    kulit: kepala.kulit,
    mata: kepala.mata,
    /** Banyaknya garis daya di dada yang menyala, 0 sampai 4. */
    daya: (n: number) => isi.forEach((m, i) => m.campur('#c3cadb', '#4fc36b', THREE.MathUtils.clamp(n - i, 0, 1))),
    karat(u: number) {
      pelat.campur(BESI_KAKI, '#a5755a', u * 0.75)
      for (const k of noda) {
        k.mesh.visible = u > 0.01
        k.atur(u)
      }
    },
  }
  robot.mata(0)
  robot.daya(0)
  robot.karat(0)
  return robot
}

/** Anak penyu sepanjang satu satuan, menghadap ke +z. `jalan(f)`: fase langkahnya. */
export function buatTukik() {
  const grup = new THREE.Group()
  const sirip = [[-0.3, 0.2, 1], [0.3, 0.2, -1], [-0.26, -0.3, -1], [0.26, -0.3, 1]].map(([x, z, s]) => {
    const g = new THREE.Group()
    g.position.set(x, 0.1, z)
    g.add(gambar([[bola(0.24, Math.sign(x) * 0.18, 0, 0, 1.1, 0.24, 0.52), '#6f9c6a']]))
    grup.add(g)
    return { g, s }
  })
  grup.add(gambar([[bola(0.4, 0, 0.17, 0, 0.88, 0.5, 1.08), '#4f7a5b'], [bola(0.3, 0, 0.25, 0, 0.8, 0.5, 1), '#7fb07a'], [bola(0.17, 0, 0.2, 0.5), '#8fbf85'], ...[-1, 1].map((s): Bagian => [bola(0.035, s * 0.08, 0.26, 0.63), TINTA])]))
  return { grup, jalan: (f: number) => sirip.forEach(({ g, s }) => (g.rotation.y = Math.sin(f) * 0.45 * s)) }
}

/** Sarang penyu: gundukan pasir berpagar, dengan telur di cekungannya. */
export const buatSarang = () =>
  gambar([
    [bola(1.5, 0, 0, 0, 1, 0.3, 1), PASIR],
    [bola(0.72, 0, 0.36, 0.1, 1, 0.2, 1), '#d9bd88'],
    ...[[-0.24, 0], [0.24, 0.02], [0, 0.26], [0, -0.2], [0.02, 0.05]].map(([x, z], i): Bagian => [bola(0.2, x, i === 4 ? 0.62 : 0.48, z + 0.1), KERTAS]),
    ...Array.from({ length: 9 }, (_, i): Bagian => [cakram(0.06, 1).translate(Math.cos((i / 9) * TAU) * 1.7, 0.46, Math.sin((i / 9) * TAU) * 1.7), KAYU]),
    [new THREE.TorusGeometry(1.7, 0.035, 6, 60).rotateX(Math.PI / 2).translate(0, 0.78, 0), MERAH],
  ])

/** Pohon kelapa setinggi `h`, condong ke +x. */
export const buatKelapa = (h = 5) => {
  const [x, y] = [h * 0.2, h]
  return gambar([
    [pipa([v3(0, 0), v3(h * 0.03, h * 0.4), v3(h * 0.1, h * 0.75), v3(x, y)], 0.2, 24, 10), '#b98a5a'],
    ...Array.from({ length: 8 }, (_, i): Bagian => {
      const daun = new THREE.ConeGeometry(0.3, 2.5, 8).rotateZ(-Math.PI / 2).scale(1, 0.22, 1).translate(1.2, 0, 0).rotateZ(i % 2 ? -0.5 : -0.18)
      return [daun.rotateY((i / 8) * TAU).translate(x, y, 0), i % 2 ? '#4fa45c' : '#6cc071']
    }),
    ...[0, 2.1, 4.2].map((a): Bagian => [bola(0.2, x + Math.cos(a) * 0.26, y - 0.18, Math.sin(a) * 0.26), '#8a5a3c']),
  ])
}

/** Roda gigi berjari-jari `r` yang menghadap ke depan. */
export const bentukGir = (r: number, gigi = 10) => [
  cakram(r, 0.34).rotateX(Math.PI / 2),
  ...Array.from({ length: gigi }, (_, i) => balok(0.3, 0.3, 0.34, r + 0.08, 0, 0, 0.05).rotateZ((i / gigi) * TAU)),
]
