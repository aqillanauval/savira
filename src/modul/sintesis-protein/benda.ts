import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING, MERAH } from '../../scenes/benda.ts'
import { Tali, ujung } from '../../scenes/tali.ts'
import { TINTA, bola, cakram, gambar, pipa, rakit, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import { tulisan } from '../bentuk-molekul/benda.ts'
import { BASA } from '../pembelahan-sel/adegan.ts'
import { ASAM } from './hitung.ts'

const { clamp, smoothstep } = THREE.MathUtils

export type Basa = keyof typeof WARNA_BASA
/** Warna basa sama dengan modul pembelahan sel. Urasil punya warna sendiri supaya mudah dibedakan dari timin. */
export const WARNA_BASA = { ...BASA, U: '#ff9fc0' } as const
export const WARNA_DNA = MERAH
export const WARNA_RNA = '#45bcc8'
export const WARNA_TRNA = '#ffab76'
export const WARNA_RIBOSOM = '#b9a7f0'
const TUA = '#8f7be0'
const ABU = '#c9d3e6'

/** Jarak antarbasa dan jari-jari pilinan. */
export const H = 0.46
export const P = 0.62
const TINGGI: Record<Basa, number> = { A: 0.7, G: 0.7, T: 0.46, U: 0.46, C: 0.46 }
const DEPAN = 0.16

// ---------------------------------------------------------------- Huruf yang tercetak di permukaan benda
const bidang = new THREE.PlaneGeometry(1, 1)
const cetakan = new Map<string, { bahan: THREE.MeshBasicMaterial; lebar: number }>()
function bahanCetak(teks: string, warna: string) {
  const kunci = teks + warna
  const ada = cetakan.get(kunci)
  if (ada) return ada
  const c = document.createElement('canvas')
  const x = c.getContext('2d')!
  const huruf = '800 96px "Plus Jakarta Sans Variable", system-ui, sans-serif'
  x.font = huruf
  c.width = Math.ceil(x.measureText(teks).width) + 16
  c.height = 116
  x.font = huruf
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = warna
  x.fillText(teks, c.width / 2, c.height / 2 + 6)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  const baru = { bahan: new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), lebar: c.width / c.height }
  cetakan.set(kunci, baru)
  return baru
}
export function cetak(teks: string, tinggi: number, warna = TINTA) {
  const { bahan, lebar } = bahanCetak(teks, warna)
  const m = new THREE.Mesh(bidang, bahan)
  m.scale.set(tinggi * lebar, tinggi, 1)
  m.renderOrder = 1
  return m
}
/** Mengganti tulisan sebuah cetakan tanpa membuat benda baru. */
function gantiCetak(m: THREE.Mesh, teks: string, tinggi: number, warna = TINTA) {
  const { bahan, lebar } = bahanCetak(teks, warna)
  m.material = bahan
  m.scale.set(tinggi * lebar, tinggi, 1)
}

// ---------------------------------------------------------------- Basa
const geoBasa = new Map<string, THREE.BufferGeometry>()
/** Balok basa yang pangkalnya di titik nol. `arah` 1 mengarah ke atas, -1 ke bawah. Banyaknya tonjolan sama dengan banyaknya ikatan hidrogen. */
function bentukBasa(b: Basa, arah: 1 | -1) {
  const kunci = b + arah
  const ada = geoBasa.get(kunci)
  if (ada) return ada
  const t = TINGGI[b]
  const g = rakit([
    [new RoundedBoxGeometry(0.38, t, 0.28, 3, 0.07).translate(0, (arah * t) / 2, 0), WARNA_BASA[b]],
    ...(b === 'G' || b === 'C' ? [-0.12, 0, 0.12] : [-0.08, 0.08]).map((x): Bagian => [new THREE.CapsuleGeometry(0.035, 0.05, 3, 8).translate(x, arah * (t + 0.01), 0), '#fffcf4']),
  ])
  geoBasa.set(kunci, g)
  return g
}
export type BendaBasa = ReturnType<typeof buatBasa>
export function buatBasa(b: Basa, arah: 1 | -1 = 1) {
  const m = gambar(bentukBasa(b, arah))
  const h = cetak(b, 0.31)
  m.add(h)
  const ganti = (x: Basa) => {
    m.geometry = (m.children[0] as THREE.Mesh).geometry = bentukBasa(x, arah)
    gantiCetak(h, x, 0.31)
    h.position.set(0, (arah * TINGGI[x]) / 2, DEPAN)
  }
  ganti(b)
  return { m, h, ganti }
}

// ---------------------------------------------------------------- DNA
const PASANG = { A: 'T', T: 'A', G: 'C', C: 'G' } as const
export const lawanDna = (b: string) => PASANG[b as keyof typeof PASANG]
/**
 * DNA dua untai di sepanjang sumbu x. Untai pengode di atas, untai cetakan di bawah.
 * `pilin(i)`: sudut putar pasangan ke-i. `buka(i)`: jarak kedua untainya dari sumbu.
 */
export function buatDna(pengode: string, tebal = 0.12) {
  const n = pengode.length
  const grup = new THREE.Group()
  const atas = [...pengode].map((b) => buatBasa(b as Basa, -1))
  const bawah = [...pengode].map((b) => buatBasa(lawanDna(b), 1))
  const tali = [new Tali(n * 6, 8), new Tali(n * 6, 8)]
  const warna = [new THREE.Color(WARNA_DNA), new THREE.Color('#d9483a')]
  grup.add(...tali.map((t) => t.mesh), ...atas.map((b) => b.m), ...bawah.map((b) => b.m))
  const x = (i: number) => (i - (n - 1) / 2) * H
  function bentuk(pilin: (i: number) => number, buka: (i: number) => number) {
    for (let i = 0; i < n; i++) {
      const a = pilin(i)
      const s = buka(i)
      atas[i].m.position.set(x(i), s + Math.cos(a) * P, Math.sin(a) * P)
      bawah[i].m.position.set(x(i), -s - Math.cos(a) * P, -Math.sin(a) * P)
      atas[i].m.rotation.x = bawah[i].m.rotation.x = a
      atas[i].h.visible = bawah[i].h.visible = Math.cos(a) > 0.8
    }
    tali.forEach((t, k) => {
      const s = k ? -1 : 1
      t.bentuk(
        (u, p) => {
          const i = u * (n - 0.2) - 0.4
          const a = pilin(i)
          p.set(x(i), s * (buka(i) + Math.cos(a) * P), s * Math.sin(a) * P)
        },
        (u) => tebal * (0.2 + 0.8 * ujung(u, 0.015)),
        () => warna[k],
      )
    })
  }
  return { grup, atas, bawah, bentuk, x }
}

// ---------------------------------------------------------------- RNA
/** RNA satu untai yang bentuknya bebas. `letak(i, p)` mengisi titik basa ke-i dan mengembalikan kemiringannya. */
export function buatRna(urutan: string, arah: 1 | -1 = 1, warna = WARNA_RNA, tebal = 0.12) {
  const n = urutan.length
  const grup = new THREE.Group()
  const basa = [...urutan].map((b) => buatBasa(b as Basa, arah))
  const tali = new Tali(n * 5, 8)
  const w = new THREE.Color(warna)
  grup.add(tali.mesh, ...basa.map((b) => b.m))
  /** `ke`: banyaknya basa yang sudah ada, boleh pecahan. */
  function bentuk(letak: (i: number, p: THREE.Vector3) => number, ke = n, dari = 0) {
    basa.forEach((b, i) => {
      const ada = clamp(ke - i, 0, 1) * clamp(i + 1 - dari, 0, 1)
      b.m.visible = ada > 0.05
      if (!b.m.visible) return
      b.m.rotation.z = letak(i, b.m.position)
      b.m.scale.setScalar(ada)
    })
    tali.mesh.visible = ke - dari > 0.3
    if (tali.mesh.visible) tali.bentuk((u, p) => void letak(dari - 0.4 + u * (ke - dari - 0.2), p), (u) => tebal * (0.2 + 0.8 * ujung(u, 0.02)), () => w)
  }
  return { grup, basa, bentuk, warna: w }
}

// ---------------------------------------------------------------- Asam amino
/** Warna menurut sifatnya terhadap air. Hanya petunjuk tambahan, karena namanya selalu tertulis. */
export function warnaAsam(a: string) {
  if ('DE'.includes(a)) return '#ff8f7d'
  if ('KRH'.includes(a)) return '#7cc4ff'
  if ('STNQYC'.includes(a)) return '#a5dcb9'
  return KUNING
}
const geoAsam = new Map<string, THREE.BufferGeometry>()
/** Bola bertuliskan singkatan tiga huruf. */
export function buatAsam(a: string, r = 0.3) {
  const w = warnaAsam(a)
  const g = new THREE.Group()
  const geo = geoAsam.get(w) ?? rakit([[bola(1), w]])
  geoAsam.set(w, geo)
  const m = gambar(geo)
  m.scale.setScalar(r)
  g.add(m, tulisan(ASAM[a][0], TINTA, r * 1.18))
  return g
}
/** Rantai asam amino. `letak(i, p)` mengisi titik asam amino ke-i. */
export function buatRantai(asam: string, r = 0.3) {
  const grup = new THREE.Group()
  const butir = [...asam].map((a) => buatAsam(a, r))
  const tali = new Tali(Math.max(24, asam.length * 7), 7)
  const w = new THREE.Color('#fffcf4')
  grup.add(tali.mesh, ...butir)
  function bentuk(letak: (i: number, p: THREE.Vector3) => void, ke = asam.length) {
    butir.forEach((b, i) => {
      const ada = clamp(ke - i, 0, 1)
      b.visible = ada > 0.05
      if (!b.visible) return
      letak(i, b.position)
      b.scale.setScalar(ada)
    })
    tali.mesh.visible = ke > 1.05
    if (tali.mesh.visible) tali.bentuk((u, p) => letak(u * (ke - 1), p), () => 0.075, () => w)
  }
  return { grup, butir, bentuk }
}

// ---------------------------------------------------------------- tRNA
/** Batang tRNA berbentuk daun semanggi. Ujung antikodonnya di y = 0, tempat asam aminonya di `PUNCAK`. */
export const PUNCAK = 2.62
const semanggi = () =>
  pipa(
    [v3(0.13, 2.2), v3(0.13, 1.72), v3(0.3, 1.6), v3(0.56, 1.72), v3(0.66, 1.5), v3(0.5, 1.32), v3(0.26, 1.4), v3(0.13, 1.28), v3(0.13, 0.95), v3(0.3, 0.76), v3(0, 0.72), v3(-0.3, 0.76), v3(-0.13, 0.95), v3(-0.13, 1.28), v3(-0.26, 1.4), v3(-0.5, 1.32), v3(-0.66, 1.5), v3(-0.56, 1.72), v3(-0.3, 1.6), v3(-0.13, 1.72), v3(-0.13, 2.02)],
    0.085,
    120,
    8,
  )
export type Trna = ReturnType<typeof buatTrna>
/** `antikodon` ditulis sejajar dengan kodonnya, dari kiri ke kanan. */
export function buatTrna(antikodon: string, asam: string) {
  const grup = new THREE.Group()
  const batang = gambar([[semanggi(), WARNA_TRNA], ...[1.12, 1.85].flatMap((y): Bagian[] => [[cakram(0.035, 0.26).rotateZ(Math.PI / 2).translate(0, y, 0), '#fffcf4']])])
  const basa = [...antikodon].map((b, i) => {
    const x = buatBasa(b as Basa, -1)
    x.m.position.set((i - 1) * H, 0.72, 0)
    return x
  })
  const muatan = buatAsam(asam, 0.31)
  muatan.position.y = PUNCAK - 0.12
  grup.add(batang, ...basa.map((b) => b.m), muatan)
  return { grup, muatan, basa }
}

// ---------------------------------------------------------------- Mesin
/** RNA polimerase: badan padat di belakang DNA, dan selubung bening di depannya. */
export function buatPolimerase() {
  const grup = new THREE.Group()
  const badan = gambar([
    [bola(1, 0, 0.42, -0.95, 1.62, 1.12, 0.5), '#8ed1ab'],
    [bola(1, 0.1, -0.72, -0.95, 1.42, 0.92, 0.5), '#7cc4a0'],
    [bola(0.5, -1.15, 1.05, -0.9, 1, 1, 0.8), '#a5dcb9'],
  ])
  const kaca = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 26).scale(1.72, 1.62, 1.05), selaput('#8ed1ab', 0.8, 0.16))
  kaca.renderOrder = 3
  grup.add(badan, kaca)
  return { grup, badan, kaca }
}
/** Ribosom dengan tiga tempat duduk berjarak tiga basa. Kodonnya di y = 0. */
export const KODON = H * 3
export function buatRibosom() {
  const grup = new THREE.Group()
  const besar = new THREE.Group()
  besar.add(
    gambar([
      [bola(1, 0, 1.95, -1.05, 2.45, 1.85, 0.55), WARNA_RIBOSOM],
      [bola(0.72, -1.5, 3.05, -1.1, 1, 1, 0.65), WARNA_RIBOSOM],
      [bola(0.72, 1.45, 3.1, -1.1, 1, 1, 0.65), WARNA_RIBOSOM],
      [bola(0.6, 0, 3.6, -1.1, 1, 1, 0.65), WARNA_RIBOSOM],
    ]),
  )
  const huruf = ['E', 'P', 'A'].map((h, i) => {
    const kursi = gambar([[new RoundedBoxGeometry(KODON - 0.16, 2.3, 0.1, 3, 0.05).translate((i - 1) * KODON, 1.72, -0.5), i === 1 ? '#d9ccff' : '#cbbcf7']])
    const c = cetak(h, 0.42, '#4c3a9e')
    c.position.set((i - 1) * KODON + 0.42, 2.62, -0.43)
    besar.add(kursi, c)
    return c
  })
  const kecil = gambar([[bola(1, 0, -0.66, -1, 2.5, 0.66, 0.55), TUA], [bola(0.5, -1.7, -0.5, -0.95, 1.2, 0.9, 0.6), TUA]])
  grup.add(besar, kecil)
  return { grup, besar, kecil, huruf }
}
/** Ribosom kecil untuk latar, polisom, dan pemandangan sel. */
export const buatRibosomMini = (r = 0.3) => gambar([[bola(r, 0, r * 0.62, 0, 1.15, 0.95, 0.9), WARNA_RIBOSOM], [bola(r, 0, -r * 0.42, 0, 1.1, 0.55, 0.85), TUA]])

/** Protein yang masuk ke situs A saat ribosom bertemu kodon henti. Bentuknya menyerupai tRNA. */
export function buatPelepas() {
  return gambar([[bola(1, 0, 1.45, 0, 0.55, 0.72, 0.42), '#ff8f7d'], [bola(1, 0, 0.62, 0, 0.62, 0.34, 0.32), '#f66554'], [bola(0.3, 0.2, 2.2, 0), '#ff8f7d']])
}

// ---------------------------------------------------------------- Protein dan inti
/** Insulin yang sudah melipat: dua rantai dan tiga ikatan belerang. Bentuknya disederhanakan. */
export function buatInsulin(besar = 1) {
  const g = new THREE.Group()
  const b = Array.from({ length: 16 }, (_, i) => v3(Math.cos(i * 0.75) * 0.44 - 0.02 * i, i * 0.1 - 0.72, Math.sin(i * 0.75) * 0.4))
  const a = Array.from({ length: 11 }, (_, i) => v3(0.62 + Math.cos(i * 0.9 + 2) * 0.27, i * 0.115 - 0.6, 0.1 + Math.sin(i * 0.9 + 2) * 0.27))
  g.add(
    gambar([
      [pipa(b, 0.13, 90, 8), BIRU],
      [pipa(a, 0.12, 70, 8), '#7cc25c'],
      ...[-0.42, 0.02, 0.4].map((y): Bagian => [cakram(0.065, 0.34).rotateZ(Math.PI / 2).translate(0.36, y, 0.26), KUNING]),
    ]),
  )
  g.scale.setScalar(besar)
  return g
}
/** Kapsid pori inti: delapan butir melingkar. Lubangnya menghadap sumbu x. */
export const buatPori = (r = 0.62) =>
  gambar(
    Array.from({ length: 8 }, (_, i): Bagian => {
      const a = (i / 8) * Math.PI * 2 + 0.2
      return [bola(r * 0.42, 0, Math.cos(a) * r, Math.sin(a) * r, 0.8), TUA]
    }),
  )
/** Tudung 5′ dan butir ekor poli-A. */
export const buatTudung = (r = 0.3) => {
  const g = new THREE.Group()
  const m = gambar([[bola(r, 0, 0, 0, 1, 0.92, 1), '#8ed1ab'], [cakram(r * 1.35, r * 0.34).rotateZ(Math.PI / 2).translate(r * 0.62, 0, 0), '#5fb98a']])
  const g5 = tulisan('G', TINTA, r)
  g5.position.x -= r * 0.34
  g.add(m, g5)
  return g
}
/** Tanda berhenti: segi delapan merah. */
export function buatHenti(r = 0.42) {
  const g = new THREE.Group()
  const bentuk = new THREE.CylinderGeometry(r, r, 0.16, 8).rotateY(Math.PI / 8).rotateX(Math.PI / 2)
  const c = cetak('HENTI', r * 0.52, '#ffffff')
  c.position.z = 0.1
  g.add(gambar([[bentuk.toNonIndexed(), MERAH]]), c)
  return g
}
/** Ekson: balok berwarna dengan nama. */
export function buatEkson(teks: string, warna: string, panjang = 1.35) {
  const g = new THREE.Group()
  const c = cetak(teks, 0.34)
  c.position.z = 0.24
  g.add(gambar([[new RoundedBoxGeometry(panjang, 0.56, 0.42, 4, 0.16), warna]]), c)
  return g
}
export const WARNA_INTRON = ABU
/** Naik dari 0 ke 1 saat `t` berjalan dari `a` ke `b`. */
export const naik = (t: number, a: number, b: number) => smoothstep(t, a, b)

/** Sel darah merah: cakram yang cekung di tengah. */
export function buatSelMerah(tepi = '#f4604f', tengah = '#c23a30') {
  const titik = Array.from({ length: 25 }, (_, i) => {
    const r = Math.sin((i / 24) * Math.PI)
    const y = Math.sqrt(Math.max(0, 1 - r * r)) * (0.21 + 2 * r * r - 1.12 * r ** 4) * 0.55
    return new THREE.Vector2(r, i < 12 ? -y : y)
  })
  const geo = new THREE.LatheGeometry(titik, 40).rotateX(Math.PI / 2)
  geo.deleteAttribute('uv')
  const [a, b, c] = [new THREE.Color(tepi), new THREE.Color(tengah), new THREE.Color()]
  const p = geo.attributes.position
  const w = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) c.lerpColors(b, a, smoothstep(Math.hypot(p.getX(i), p.getY(i)), 0.3, 0.62)).toArray(w, i * 3)
  geo.setAttribute('color', new THREE.BufferAttribute(w, 3))
  return gambar(geo)
}

/** Sel sabit: bulan sabit tebal dengan serat hemoglobin di dalamnya. */
export function buatSabit() {
  const t = new Tali(40, 14)
  const [w, gelap] = [new THREE.Color('#e4503f'), new THREE.Color('#c23a30')]
  t.bentuk(
    (u, p) => {
      const a = (u - 0.5) * 3.1
      p.set(Math.sin(a) * 1.05, Math.cos(a) * 0.95 - 0.55, 0)
    },
    (u) => 0.03 + 0.4 * Math.sin(u * Math.PI) ** 0.8,
    (u) => (Math.abs(u - 0.5) < 0.12 ? gelap : w),
  )
  t.mesh.scale.z = 0.7
  return t.mesh
}
