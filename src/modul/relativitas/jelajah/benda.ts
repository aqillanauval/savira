/** Benda kota yang dipakai di lebih dari satu ruang. */
import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { BESI, GELAP, KERTAS, PERON, balok, buatJamJarum } from '../benda.ts'

const TAU = Math.PI * 2
const BATU = ['#f7e3bf', '#e2bc8c', '#c99f6e'] as const

/** Menara jam setinggi `h`, dengan lonceng di puncaknya. `atur(menit)`: letak jarumnya. */
export function buatMenaraJam(h = 8.4) {
  const grup = new THREE.Group()
  const atap = new THREE.ConeGeometry(2.35, 2.3, 4).rotateY(Math.PI / 4)
  const yj = h - 1.75
  grup.add(
    gambar([
      [balok(3.5, 0.8, 3.5, 0, 0.4, 0, 0.12), BATU[2]],
      [balok(2.7, h, 2.7, 0, h / 2, 0, 0.1), BATU[0]],
      ...[-1, 1].flatMap((x) => [-1, 1].map((z): Bagian => [balok(0.42, h, 0.42, x * 1.28, h / 2, z * 1.28, 0.08), BATU[1]])),
      ...[h - 3.35, h].map((y): Bagian => [balok(3.3, 0.34, 3.3, 0, y, 0, 0.1), BATU[1]]),
      // Rumah lonceng yang terbuka.
      ...[-1, 1].flatMap((x) => [-1, 1].map((z): Bagian => [balok(0.32, 1.7, 0.32, x * 1.15, h + 0.95, z * 1.15, 0.06), BATU[1]])),
      [balok(3, 0.26, 3, 0, h + 1.85, 0, 0.08), BATU[1]],
      [atap.translate(0, h + 3.05, 0), PERON],
      [bola(0.2, 0, h + 4.25, 0), KUNING],
      [balok(1, 1.6, 0.2, 0, 1.6, 1.32, 0.08), '#8a5a3c'],
      [new THREE.CylinderGeometry(0.5, 0.5, 0.2, 24, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).translate(0, 2.4, 1.32), '#8a5a3c'],
      [bola(0.08, 0.3, 1.6, 1.46), KUNING],
      ...[0.42].map((k): Bagian => [balok(0.6, 0.86, 0.12, 0, h * k + 0.3, 1.34, 0.1), '#7ab8d9']),
    ]),
  )
  const jam = buatJamJarum(1.16, PERON)
  jam.grup.position.set(0, yj, 1.36)
  const lonceng = new THREE.Group()
  lonceng.position.set(0, h + 1.72, 0)
  lonceng.add(gambar([[new THREE.LatheGeometry([[0.02, 0], [0.3, -0.06], [0.42, -0.5], [0.5, -0.86], [0.7, -1.06], [0.62, -1.1], [0.02, -1.02]].map(([x, y]) => new THREE.Vector2(x, y)), 28), KUNING], [bola(0.14, 0, -1.14, 0), GELAP]]))
  grup.add(jam.grup, lonceng)
  return { grup, atur: jam.atur, muka: v3(0, yj, 1.7), dentang: (a: number) => void (lonceng.rotation.z = a) }
}

/** Sepeda dengan pengayuhnya, menghadap ke +x. Rodanya menyentuh y = 0. */
export function buatSepeda(warna: string, pengayuh = true) {
  const grup = new THREE.Group()
  const r = 0.44
  const X = 0.64
  const roda = [-X, X].map((x) => {
    const m = gambar([[new THREE.TorusGeometry(r - 0.05, 0.05, 10, 36), GELAP], ...[0, 1, 2].map((i): Bagian => [balok(r * 1.8, 0.03, 0.03, 0, 0, 0, 0.01).rotateZ((i / 3) * Math.PI), '#c9d6ea']), [cakram(0.07, 0.14).rotateX(Math.PI / 2), BESI]])
    m.position.set(x, r, 0)
    grup.add(m)
    return m
  })
  const [pedal, sadel, setang] = [v3(-0.04, r - 0.02), v3(-0.28, 1.06), v3(0.46, 1.18)]
  const besi = (a: THREE.Vector3, b: THREE.Vector3): Bagian => [pipa([a, a.clone().lerp(b, 0.5), b], 0.045, 8, 8), warna]
  grup.add(
    gambar([
      besi(v3(-X, r), pedal), besi(pedal, sadel), besi(v3(-X, r), sadel), besi(v3(-0.24, 0.94), v3(0.44, 0.98)), besi(pedal, v3(0.44, 0.98)), besi(v3(X, r), setang),
      [balok(0.34, 0.09, 0.2, sadel.x, sadel.y + 0.02, 0, 0.04), TINTA],
      [pipa([v3(0.56, 1.24, -0.26), v3(0.46, 1.2, 0), v3(0.56, 1.24, 0.26)], 0.04, 12, 8), GELAP],
      ...(pengayuh
        ? ([
            [new THREE.CapsuleGeometry(0.17, 0.34, 8, 16).rotateZ(-0.42).translate(-0.14, 1.46, 0), '#4fb48c'],
            [bola(0.22, 0.12, 1.96, 0), '#f4c39a'],
            [bola(0.24, 0.08, 2.04, 0, 1.02, 0.72, 1), MERAH],
            [bola(0.028, 0.32, 1.98, 0.09), TINTA],
            [bola(0.028, 0.32, 1.98, -0.09), TINTA],
            ...[-1, 1].flatMap((s): Bagian[] => [
              [pipa([v3(0.02, 1.66, s * 0.16), v3(0.3, 1.42, s * 0.24), v3(0.52, 1.26, s * 0.22)], 0.055, 12, 8), '#4fb48c'],
              [pipa([v3(-0.22, 1.2, s * 0.1), v3(0.16, 0.94 - s * 0.06, s * 0.13), v3(-0.02 + s * 0.12, 0.44 + s * 0.12, s * 0.15)], 0.075, 14, 8), '#4a5578'],
            ]),
          ] as Bagian[])
        : []),
    ]),
  )
  return { grup, putar: (jarak: number) => roda.forEach((m) => (m.rotation.z = -jarak / r)) }
}

/** Rambu bundar di atas tiang. */
export function buatRambu(teks: string, r = 0.7, h = 2.4) {
  const grup = new THREE.Group()
  const t = cetak(teks, r * 0.86)
  t.position.set(0, h, 0.16)
  grup.add(gambar([[cakram(0.07, h).translate(0, h / 2, 0), GELAP], [cakram(r, 0.12).rotateX(Math.PI / 2).translate(0, h, 0), MERAH], [cakram(r * 0.76, 0.1).rotateX(Math.PI / 2).translate(0, h, 0.05), KERTAS]]), t)
  return grup
}

/** Gerbang batu terowongan yang menghadap ke x, dengan bukaan selebar `lebar` dan setinggi `tinggi`. */
export const bentukGerbang = (x: number, lebar: number, tinggi: number, tebal = 0.5): Bagian[] => {
  const s = new THREE.Shape()
  const [w, t] = [lebar / 2, 0.42]
  s.moveTo(-w - t, 0)
  s.lineTo(-w - t, tinggi - w)
  s.absarc(0, tinggi - w, w + t, Math.PI, 0, true)
  s.lineTo(w + t, 0)
  s.lineTo(w, 0)
  s.lineTo(w, tinggi - w)
  s.absarc(0, tinggi - w, w, 0, Math.PI, false)
  s.lineTo(-w, 0)
  return [[new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: false, curveSegments: 20 }).rotateY(Math.PI / 2).translate(x - tebal / 2, 0, 0), BATU[2]]]
}

/** Engkol dengan gagang kuning di atas kotak. Porosnya di titik nol. */
export function buatEngkol(re = 0.7, warna = '#8a6bd1') {
  const grup = new THREE.Group()
  const lengan = gambar([[cakram(0.2, 0.5).rotateX(Math.PI / 2), GELAP], [balok(re + 0.1, 0.2, 0.16, re / 2, 0, 0.2, 0.06), BESI], [cakram(0.19, 0.62).rotateX(Math.PI / 2).translate(re, 0, 0.5), KUNING]])
  grup.add(gambar([[balok(1.5, 1.5, 0.7, 0, 0, -0.55, 0.16), warna], [cakram(0.55, 0.14).rotateX(Math.PI / 2).translate(0, 0, -0.16), KERTAS], [balok(1.8, 0.24, 1, 0, -0.86, -0.55, 0.08), GELAP]]), lengan)
  return { grup, putar: (n: number) => void (lengan.rotation.z = -n * TAU) }
}

/** Letak tuas laju, 0 sampai 1. Makin dekat ke laju cahaya makin rapat, jadi ujungnya tidak pernah tercapai. */
export const keTuas = (b: number) => Math.atanh(b) / 2.1
export const dariTuas = (t: number) => Math.tanh(t * 2.1)
/** Seberapa dekat tuas harus ke sasarannya. */
export const DEKAT_TUAS = 0.055

/** Tuas geser: rel dari `x0` sampai `x1` dengan satu kepala kuning. */
export function buatTuas(x0: number, x1: number, warna = PERON) {
  const grup = new THREE.Group()
  const kepala = gambar([[cakram(0.36, 0.3).rotateX(Math.PI / 2), KUNING], [cakram(0.17, 0.4).rotateX(Math.PI / 2), KERTAS]])
  grup.add(gambar([[balok(x1 - x0 + 0.7, 0.46, 0.26, (x0 + x1) / 2, 0, -0.12, 0.12), KERTAS], [balok(x1 - x0, 0.12, 0.08, (x0 + x1) / 2, 0, 0.04, 0.03), warna]]), kepala)
  return { grup, ke: (x: number) => void kepala.position.set(x, 0, 0.12), di: (x: number) => v3(x, 0, 0.2).applyMatrix4(grup.matrixWorld) }
}
