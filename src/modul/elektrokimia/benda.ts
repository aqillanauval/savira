import * as THREE from 'three'
import { KUNING, MERAH } from '../../scenes/benda.ts'
import { TINTA, bola, cakram, cat, gambar, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak } from '../bentuk-molekul/benda.ts'
import { TEMBAGA, kawat } from '../induksi-magnet/benda.ts'
import { acak } from '../medan-listrik/benda.ts'
import { taruh } from '../metabolisme/benda.ts'
import { naik } from '../sintesis-protein/benda.ts'
import { GELAP, KERTAS, balok } from '../termodinamika/benda.ts'
import type { Logam } from './hitung.ts'

const { clamp, lerp } = THREE.MathUtils
export { GELAP, KERTAS, TEMBAGA, acak, balok, kawat }

export const WARNA_LOGAM: Record<Logam, string> = { Mg: '#d9dde8', Al: '#c4cfe2', Zn: '#a9b3c9', Fe: '#8b93a6', Ni: '#d3cba9', Sn: '#c9c6d0', Pb: '#737b90', H: '#9fb4cf', Cu: TEMBAGA, Ag: '#eef2fa', Au: '#f6c445' }
/** Warna larutan ion logamnya. Hanya tembaga, nikel, dan besi yang jelas berwarna. */
export const WARNA_LARUTAN: Record<Logam, string> = { Mg: '#d3eaf6', Al: '#d3eaf6', Zn: '#d3eaf6', Fe: '#c4e6b8', Ni: '#86d3a0', Sn: '#d3eaf6', Pb: '#d3eaf6', H: '#d3eaf6', Cu: '#3d9df0', Ag: '#d3eaf6', Au: '#f3e3a0' }
export const WARNA_ION: Record<Logam, string> = { Mg: '#b6a6ea', Al: '#a3b6ea', Zn: '#8f9fe0', Fe: '#7fbf7a', Ni: '#4fb87a', Sn: '#b9a7d8', Pb: '#8d86b8', H: '#ff8f7d', Cu: '#1f74d8', Ag: '#b9c6de', Au: '#d9a520' }
export const ANION = '#ff9fb8'
export const KALIUM = '#9a4fd0'
export const KARBON = '#4a5066'
export const KARAT = '#b0592c'
export const KLORIN = '#cfe05a'

// ---------------------------------------------------------------- Partikel
const tanda = (jenis: 1 | -1, r: number, warna: string): Bagian[] => {
  const b = (tegak: boolean): Bagian => [balok(tegak ? r * 0.3 : r * 1.05, tegak ? r * 1.05 : r * 0.3, r * 0.3, 0, 0, r * 0.93, r * 0.08), warna]
  return jenis > 0 ? [b(false), b(true)] : [b(false)]
}
/** `n` elektron kuning bertanda minus. */
export const buatElektron = (n: number, r = 0.15) => buatBanyak([[new THREE.SphereGeometry(r, 16, 11), KUNING], ...tanda(-1, r, TINTA)], n)
/** `n` ion yang sama. */
export const buatIon = (warna: string, jenis: 1 | -1, n: number, r = 0.22) => buatBanyak([[new THREE.SphereGeometry(r, 18, 12), warna], ...tanda(jenis, r, '#ffffff')], n)
/** `n` atom netral. */
export const buatAtom = (warna: string, n: number, r = 0.22) => buatBanyak([[new THREE.SphereGeometry(r, 18, 12), warna]], n)

/** Benda yang berjalan beriringan di sepanjang jalur. `jalan(dt, laju)`: laju negatif berarti mundur. */
export function buatAliran(titik: THREE.Vector3[], mesh: THREE.InstancedMesh) {
  const n = mesh.count
  const RUAS = 260
  const kurva = new THREE.CatmullRomCurve3(titik)
  const letak = kurva.getSpacedPoints(RUAS)
  const panjang = kurva.getLength()
  const p = v3(0, 0)
  let geser = 0
  const di = (u: number, hasil = p) => {
    const f = clamp(u, 0, 1) * RUAS
    const j = Math.min(RUAS - 1, Math.floor(f))
    return hasil.lerpVectors(letak[j], letak[j + 1], f - j)
  }
  return {
    mesh,
    di,
    jalan(dt: number, laju: number, tampak = 1) {
      mesh.visible = tampak > 0.02
      if (!mesh.visible) return
      geser = (((geser + (dt * laju) / panjang) % 1) + 1) % 1
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n + geser) % 1
        // Mengecil di kedua ujung, jadi tidak ada yang muncul atau hilang tiba-tiba.
        taruh(mesh, i, di(u), tampak * clamp(Math.min(u, 1 - u) * 16, 0, 1))
      }
    },
  }
}

export type Kotak3 = { x: [number, number]; y: [number, number]; z: [number, number] }
/** Gelembung yang naik terus di dalam kotak. `atur(banyak)`: 0 sampai 1. */
export function buatGelembung(n: number, k: Kotak3, r = 0.09, warna = '#ffffff') {
  const mesh = buatBanyak([[new THREE.SphereGeometry(r, 12, 9), warna]], n)
  const p = v3(0, 0)
  return {
    mesh,
    atur(banyak: number, waktu: number) {
      mesh.visible = banyak > 0.02
      if (!mesh.visible) return
      for (let i = 0; i < n; i++) {
        const u = (acak(i) + waktu * (0.28 + acak(i + 40) * 0.22)) % 1
        p.set(lerp(k.x[0], k.x[1], acak(i + 80)) + Math.sin(waktu * 3 + i) * 0.03, lerp(k.y[0], k.y[1], u), lerp(k.z[0], k.z[1], acak(i + 120)))
        taruh(mesh, i, p, i < banyak * n ? (0.55 + 0.6 * u) * clamp((1 - u) * 12, 0, 1) : 0)
      }
    },
  }
}

/** Butir-butir yang tumbuh di permukaan sebuah kotak: endapan logam, atau karat. `atur(u)`: 0 kosong, 1 penuh. */
export function buatEndapan(n: number, w: number, h: number, d: number, warna: string, r = 0.13) {
  const mesh = buatBanyak([[new THREE.SphereGeometry(r, 12, 9), warna]], n)
  const titik = Array.from({ length: n }, (_, i) => {
    const y = (acak(i * 3 + 1) - 0.5) * h
    const s = acak(i * 3 + 2)
    // Tiga dari lima butir di muka depan, sisanya di kedua sisi.
    return s < 0.6 ? v3((s / 0.6 - 0.5) * w, y, d / 2) : v3((s < 0.8 ? -1 : 1) * (w / 2), y, (acak(i * 3 + 3) - 0.5) * d)
  })
  return { mesh, atur: (u: number, besar = 1) => titik.forEach((p, i) => taruh(mesh, i, p, besar * naik(u, (i / n) * 0.8, (i / n) * 0.8 + 0.2) * (0.7 + 0.6 * acak(i)))) }
}

// ---------------------------------------------------------------- Benda berwarna yang bisa berubah
/** Benda satu warna yang warnanya bisa diganti kapan saja. */
export function buatPolos(geo: THREE.BufferGeometry[], warna: string) {
  const mesh = gambar(geo.map((g): Bagian => [g, '#ffffff']))
  const bahan = cat.clone()
  bahan.color.set(warna)
  mesh.material = bahan
  return { mesh, warnai: (w: THREE.ColorRepresentation) => void bahan.color.set(w), campur: (a: string, b: string, u: number) => void bahan.color.set(a).lerp(CAMPUR.set(b), u) }
}
const CAMPUR = new THREE.Color()

/** Gelas kimia yang berdiri di y = 0. `permukaan`: tinggi cairannya. */
export function buatGelas(r: number, h: number, warna = WARNA_LARUTAN.Zn, penuh = 0.8) {
  const grup = new THREE.Group()
  // Dinding belakang pekat dan dinding depan tipis, jadi isi gelasnya tetap jelas.
  const [isi, depan, muka] = [0.62, 0.16, 0.62].map((opacity, i) => new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity, depthWrite: false, side: i ? THREE.FrontSide : THREE.BackSide }))
  const permukaan = h * penuh
  const [cairan, lapisDepan] = [isi, depan].map((m) => new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, permukaan - 0.08, 48, 1, true).translate(0, permukaan / 2 + 0.04, 0), m))
  const atas = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 48).rotateX(-Math.PI / 2).translate(0, permukaan, 0), muka)
  const kaca = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 56, 1, true).translate(0, h / 2, 0), selaput('#eef6ff', 0.9, 0.1))
  ;[cairan.renderOrder, atas.renderOrder, lapisDepan.renderOrder, kaca.renderOrder] = [1, 2, 3, 4]
  grup.add(gambar([[cakram(r + 0.03, 0.12).translate(0, 0.02, 0), '#cdd7ec'], [new THREE.TorusGeometry(r, 0.055, 10, 56).rotateX(Math.PI / 2).translate(0, h, 0), KERTAS]]), cairan, lapisDepan, atas, kaca)
  const c = new THREE.Color()
  return {
    grup,
    permukaan,
    /** Hanya cairannya, untuk gelas yang bisa kosong. */
    cairan: [cairan, lapisDepan, atas],
    /** Dari warna `a` ke warna `b`. */
    warnai(a: string, b = a, u = 0) {
      c.set(a).lerp(CAMPUR.set(b), u)
      isi.color.copy(c)
      depan.color.copy(c)
      muka.color.copy(c).lerp(CAMPUR.set('#ffffff'), 0.25)
    },
  }
}

/** Alat ukur dengan angka di layarnya. */
export function buatMeter(w = 1.9, h = 0.95, warna = '#6a7be0') {
  const grup = new THREE.Group()
  const c = document.createElement('canvas')
  ;[c.width, c.height] = [Math.round(w * 170), Math.round(h * 128)]
  const x = c.getContext('2d')!
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  const layar = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, h * 0.62), new THREE.MeshBasicMaterial({ map }))
  layar.position.set(0, h * 0.06, 0.215)
  grup.add(gambar([[balok(w, h, 0.4, 0, 0, 0, 0.12), warna], [balok(w * 0.9, h * 0.68, 0.06, 0, h * 0.06, 0.18, 0.05), GELAP], [cakram(0.055, 0.1).rotateX(Math.PI / 2).translate(-w * 0.32, -h * 0.39, 0.2), MERAH], [cakram(0.055, 0.1).rotateX(Math.PI / 2).translate(w * 0.32, -h * 0.39, 0.2), KERTAS]]), layar)
  let lama = ''
  return {
    grup,
    baca(teks: string) {
      if (teks === lama) return
      lama = teks
      x.fillStyle = '#e9f6dc'
      x.fillRect(0, 0, c.width, c.height)
      x.fillStyle = TINTA
      ;[x.textAlign, x.textBaseline] = ['center', 'middle']
      let besar = c.height * 0.72
      do x.font = `800 ${(besar *= 0.94)}px "Plus Jakarta Sans Variable", system-ui, sans-serif`
      while (x.measureText(teks).width > c.width * 0.9)
      x.fillText(teks, c.width / 2, c.height * 0.54)
      map.needsUpdate = true
    },
  }
}

/** Sumber arus dengan kutub minus di kiri dan plus di kanan. Puncak kutubnya di y = 0,62. */
export const buatSumber = (s = 1) =>
  gambar([
    [balok(1.9 * s, 0.86 * s, 0.7 * s, 0, 0, 0, 0.12), '#4b5573'],
    [balok(1.92 * s, 0.24 * s, 0.72 * s, 0, 0.24 * s, 0, 0.08), '#f2a03d'],
    [cakram(0.12 * s, 0.22 * s).translate(-0.6 * s, 0.52 * s, 0), KERTAS],
    [cakram(0.12 * s, 0.22 * s).translate(0.6 * s, 0.52 * s, 0), MERAH],
    [balok(0.34 * s, 0.09 * s, 0.05, -0.6 * s, -0.1 * s, 0.36 * s, 0.02), '#ffffff'],
    [balok(0.34 * s, 0.09 * s, 0.05, 0.6 * s, -0.1 * s, 0.36 * s, 0.02), '#ffffff'],
    [balok(0.09 * s, 0.34 * s, 0.05, 0.6 * s, -0.1 * s, 0.36 * s, 0.02), '#ffffff'],
  ])

/** Sakelar tuas di antara dua kaki berjarak 0,9. `tutup(u)`: 0 terbuka, 1 tertutup. */
export function buatSakelar() {
  const grup = new THREE.Group()
  const tuas = new THREE.Group()
  tuas.add(gambar([[balok(0.98, 0.09, 0.14, 0.45, 0, 0, 0.03), TEMBAGA], [cakram(0.08, 0.3).translate(0.62, 0.18, 0), MERAH]]))
  tuas.position.set(-0.45, 0.1, 0)
  grup.add(gambar([[balok(1.3, 0.12, 0.5, 0, -0.1, 0, 0.04), KERTAS], ...[-0.45, 0.45].map((x): Bagian => [cakram(0.09, 0.22).translate(x, 0.02, 0), GELAP])]), tuas)
  return { grup, tutup: (u: number) => void (tuas.rotation.z = (1 - u) * 0.75) }
}

/** Tabung U terbalik berisi garam, kakinya di x = ±`a`, puncaknya di y = `h`. */
export function buatJembatan(a: number, h: number, dalam: number, r = 0.2) {
  const titik = [v3(-a, -dalam), v3(-a, h * 0.4), v3(-a * 0.93, h * 0.82), v3(-a * 0.7, h), v3(0, h * 1.03), v3(a * 0.7, h), v3(a * 0.93, h * 0.82), v3(a, h * 0.4), v3(a, -dalam)]
  const kurva = new THREE.CatmullRomCurve3(titik)
  const isi = new THREE.Mesh(new THREE.TubeGeometry(kurva, 80, r * 0.96, 14), new THREE.MeshBasicMaterial({ color: '#a9dd9a', transparent: true, opacity: 0.85, depthWrite: false }))
  const kaca = new THREE.Mesh(new THREE.TubeGeometry(kurva, 80, r, 16), selaput('#efffe6', 0.8, 0.1))
  ;[isi.renderOrder, kaca.renderOrder] = [5, 6]
  const grup = new THREE.Group()
  const sumbat = gambar([-1, 1].map((s): Bagian => [cakram(r * 1.02, 0.12).translate(s * a, -dalam, 0), KERTAS]))
  grup.add(isi, kaca, sumbat)
  return { grup, titik }
}

/** Sendok yang tergantung, mangkuknya di bawah. Puncak gagangnya di y = 0. */
export const buatSendok = (warna: string) => buatPolos([bola(0.46, 0, -2.05, 0, 0.82, 1.2, 0.3), balok(0.2, 1.62, 0.13, 0, -0.8, 0, 0.05), bola(0.17, 0, -0.06, 0, 1.1, 0.8, 0.5)], warna)
/** Paku tegak sepanjang 1,9, kepalanya di atas dan pusatnya di titik nol. */
export const bentukPaku = () => [cakram(0.1, 1.55), cakram(0.22, 0.1).translate(0, 0.8, 0), new THREE.ConeGeometry(0.1, 0.34, 18).rotateX(Math.PI).translate(0, -0.93, 0)]

/** Tabung reaksi berjari-jari `r` dan setinggi `h`, dasarnya di y = 0. */
export function buatTabung(r: number, h: number, cairan?: { warna: string; tinggi: number }) {
  const grup = new THREE.Group()
  const bentuk = (jari: number, tinggi: number) => new THREE.LatheGeometry([...Array.from({ length: 9 }, (_, i) => new THREE.Vector2(Math.sin((i / 16) * Math.PI) * jari, jari - Math.cos((i / 16) * Math.PI) * jari)), new THREE.Vector2(jari, tinggi)], 32)
  if (cairan) {
    const m = new THREE.Mesh(bentuk(r * 0.94, cairan.tinggi), new THREE.MeshBasicMaterial({ color: cairan.warna, transparent: true, opacity: 0.5, depthWrite: false }))
    m.position.y = 0.03
    m.renderOrder = 3
    grup.add(m)
  }
  const kaca = new THREE.Mesh(bentuk(r, h), selaput('#eef6ff', 0.86, 0.12))
  kaca.renderOrder = 4
  grup.add(kaca, gambar([[new THREE.TorusGeometry(r, 0.045, 8, 36).rotateX(Math.PI / 2).translate(0, h, 0), KERTAS]]))
  return grup
}

/** Molekul dua atom yang sama, misalnya H₂ dan O₂. */
export const buatDua = (warna: string, r: number, n: number) => buatBanyak([[new THREE.SphereGeometry(r, 16, 11).translate(-r * 0.62, 0, 0), warna], [new THREE.SphereGeometry(r, 16, 11).translate(r * 0.62, 0, 0), warna]], n)
