import * as THREE from 'three'
import { KUNING, datar } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import { balon, buatBanyak } from '../bentuk-molekul/benda.ts'
import { kawat } from '../induksi-magnet/benda.ts'
import { tulis } from '../kendali.tsx'
import { buatKejar, papan } from '../metabolisme/adegan.ts'
import { taruh } from '../metabolisme/benda.ts'
import { rangkaAdegan } from '../rangka.ts'
import { cetak, naik } from '../sintesis-protein/benda.ts'
import { buatJam } from '../termodinamika/benda.ts'
import { GELAP, KERTAS, MINUS, PLUS, TEMBAGA, UNGU, acak, balok, bolaTanda, buatAwan, buatBaterai, buatGarisMedan, buatKepala, buatKilat, buatLidah, buatMobil, buatMuatan, buatPanah, buatPenangkal, buatPohon, buatRumah, buatTanah, buatTitik, putarGaris, sembunyi } from './benda.ts'
import { BAHAN, SUSUN, coulomb, garisMedan, kapasitas, medanSusun, pangkalGaris, type Bahan, type Susun } from './hitung.ts'

const { clamp, lerp } = THREE.MathUtils

// ================================================================ 1. Muatan
const N_PINDAH = 8
/** Balon bermuatan: titik minusnya tinggal di permukaan balon. */
export function buatBalonMuatan() {
  const g = balon('#ffb03b')
  g.scale.setScalar(1.12)
  const di = Array.from({ length: N_PINDAH }, (_, i) => v3(((i % 3) - 1) * 0.44 + (i > 5 ? 0.22 : 0), 0.95 + Math.floor(i / 3) * 0.42, 0.74 - Math.abs((i % 3) - 1) * 0.12))
  return { grup: g, di }
}
function adeganMuatan(): Adegan {
  const grup = new THREE.Group()
  const [gosok, induksi] = [new THREE.Group(), new THREE.Group()]
  grup.add(gosok, induksi)

  // ---------- Balon dan rambut
  const kepala = buatKepala(1.05)
  kepala.grup.position.set(-1.9, 0.1, 0)
  const b = buatBalonMuatan()
  const dinding = papan(0.84, 5.4, 3.68, 0.1, '#f0dfc4', 0, 0.1)
  const [min, plus] = [buatTitik(-1, N_PINDAH, 0.115), buatTitik(1, N_PINDAH, 0.115)]
  const [dMin, dPlus] = [buatTitik(-1, 6, 0.11), buatTitik(1, 6, 0.11)]
  gosok.add(kepala.grup, b.grup, dinding, min, plus, dMin, dPlus)
  const asal = Array.from({ length: N_PINDAH }, (_, i) => v3(-2.65 + (i % 4) * 0.5, 0.92 + (i > 3 ? 0.28 : 0) - Math.abs((i % 4) - 1.5) * 0.12, 0.98 - (i > 3 ? 0.25 : 0)))
  const p = v3(0, 0)
  const letakGosok = (t: number, waktu: number): Label[] => {
    const [pisah, tempel] = [naik(t, 1.1, 2), naik(t, 2.1, 2.9)]
    const usap = t > 0.05 && t < 1.15 ? Math.sin((waktu || t * 3) * 6) * 0.42 * naik(t, 0.05, 0.4) * (1 - pisah) : 0
    const dekat = naik(t, 0, 0.3)
    // Balon datang ke atas kepala, menggosok, menjauh, lalu menempel di dinding.
    b.grup.position.set(lerp(lerp(lerp(0.9, -0.55, dekat), 0.85, pisah), 2.42, tempel) + usap, lerp(lerp(lerp(-1.2, 1.02, dekat), -0.95, pisah), -1.2, tempel), lerp(lerp(0, 0.2, dekat), 0, pisah))
    b.grup.rotation.z = lerp(lerp(0.12, 1.22 + usap * 0.2, dekat), 0, pisah)
    kepala.rambut(naik(t, 1.2, 1.95), waktu)
    b.grup.updateMatrixWorld(true)
    let pindah = 0
    for (let i = 0; i < N_PINDAH; i++) {
      const u = naik(t, 0.3 + i * 0.075, 0.55 + i * 0.075)
      if (u > 0.5) pindah++
      p.copy(b.di[i]).applyMatrix4(b.grup.matrix)
      p.lerpVectors(asal[i], p, u)
      p.y += Math.sin(u * Math.PI) * 0.25
      taruh(min, i, p)
      // Yang ditinggalkan elektron adalah muatan positif di rambut.
      taruh(plus, i, p.copy(asal[i]).add(v3(0, 0, -0.05)), u > 0.5 ? 1 : 0)
    }
    // Muatan dinding hanya bergeser: yang positif di permukaan, yang negatif sedikit ke dalam.
    for (let i = 0; i < 6; i++) {
      const y = 1.3 - i * 0.44
      taruh(dPlus, i, p.set(lerp(3.62, 3.44, tempel), y, 0.2))
      taruh(dMin, i, p.set(lerp(3.62, 3.9, tempel), y - 0.2, 0.2))
    }
    const label: Label[] = []
    if (t < 0.2) label.push({ teks: 'Balon netral', di: v3(0.95, 0.4, 0.7), ke: [70, -40] }, { teks: 'Rambut netral', di: v3(-2.2, 1.1, 0.7), ke: [-10, -60] })
    else if (t < 1.2) label.push({ teks: 'Elektron berpindah', di: v3(-1.2, 1.7, 0.8), ke: [120, 10] })
    else if (t < 2.2) label.push({ teks: 'Rambut positif', di: v3(-2.5, 1.7, 0.2), ke: [-6, -50] }, { teks: 'Balon negatif', di: b.grup.position.clone().add(v3(0.7, 1.3, 0.5)), ke: [40, -70] })
    else label.push({ teks: 'Dinding terpolarisasi', di: v3(3.45, 1.3, 0.2), ke: [-70, -56] }, { teks: 'Balon menempel', di: v3(2.2, -1, 0.5), ke: [-70, 40] })
    return label
  }

  // ---------- Bola logam dan batang
  const N = 16
  const bolaLogam = gambar([[bola(1.25), '#cdd5e4'], [new THREE.SphereGeometry(0.2, 14, 10).scale(1, 0.6, 0.4).translate(-0.5, 0.72, 0.86), '#ffffff'], [cakram(0.12, 1.9).translate(0, -2.1, 0), '#8a6bd1'], [cakram(0.85, 0.2).translate(0, -3.05, 0), GELAP]])
  const batang = gambar([[cakram(0.26, 2.6).rotateZ(Math.PI / 2).translate(-1.3, 0, 0), '#ffd873'], ...[0, 1, 2, 3, 4].flatMap((i) => bolaTanda(-1, 0.13).map(([g, w]): Bagian => [g.translate(-0.3 - i * 0.48, 0, 0.26), w]))])
  const kabel = gambar([kawat([v3(1.2, -0.2), v3(1.9, -0.5), v3(2.4, -1.5), v3(2.5, -2.7)], 0.05)])
  const tanah = gambar([[balok(1.9, 0.5, 1.3, 2.5, -3, 0, 0.1), '#c99a6b'], [balok(1.92, 0.14, 1.32, 2.5, -2.72, 0, 0.05), '#9bd08a']])
  const [iPlus, iMin] = [buatTitik(1, N, 0.14), buatTitik(-1, N, 0.14)]
  induksi.add(bolaLogam, batang, kabel, tanah, iPlus, iMin)
  induksi.position.set(0, 0.55, 0)
  const di = (sudut: number, tinggi: number, r = 1.27) => p.set(Math.cos(sudut) * Math.cos(tinggi) * r, Math.sin(tinggi) * r, Math.sin(sudut) * Math.cos(tinggi) * r)
  // Tersebar rata di sisi yang menghadap kamera.
  const rata = Array.from({ length: N }, (_, i) => ({ a: Math.PI * (0.12 + 0.76 * (((i * 5) % N) / (N - 1))), h: 1.05 * (1 - (2 * (i + 0.5)) / N) }))
  const [x0, x1] = [v3(0, 0), v3(0, 0)]
  const jalan = new THREE.CatmullRomCurve3([v3(1.25, -0.2, 0.05), v3(1.9, -0.5, 0.05), v3(2.4, -1.5, 0.05), v3(2.5, -2.75, 0.3)])
  const letakInduksi = (t: number, waktu: number): Label[] => {
    const dekat = naik(t, 0.1, 0.9) * (1 - naik(t, 2.35, 2.9))
    batang.position.set(lerp(-2.7, -1.62, dekat), 0.05 + (waktu ? Math.sin(waktu * 1.8) * 0.02 : 0), 0.1)
    const sambung = t > 1.1 && t < 2.2
    kabel.visible = sambung
    const kumpul = dekat
    for (let i = 0; i < N; i++) {
      const s = rata[i]
      taruh(iPlus, i, di(s.a, s.h))
      // Elektron: rata saat netral, terdorong ke kanan saat batangnya dekat, dan separuhnya lari ke tanah.
      x0.copy(di(s.a + 0.22, s.h - 0.12, 1.32))
      const kananA = lerp(0.18, 1.15, (i % 4) / 3)
      x1.copy(di(kananA, 0.95 - (Math.floor(i / 4) * 1.9) / 3, 1.33))
      const pergi = i % 2 === 0
      const u = pergi ? naik(t, 1.15 + (i / N) * 0.5, 1.45 + (i / N) * 0.5) : 0
      p.lerpVectors(x0, x1, kumpul)
      if (u > 0) {
        if (u < 0.15) p.lerp(jalan.getPoint(0), u / 0.15)
        else jalan.getPoint((u - 0.15) / 0.85, p)
        if (u > 0.98) p.set(1.85 + ((i / 2) % 4) * 0.42, -2.98 - (i > 7 ? 0.26 : 0) + 0.12, 0.66)
      }
      taruh(iMin, i, p)
    }
    const g = induksi.position
    const label: Label[] = []
    if (t < 0.4) label.push({ teks: 'Bola logam netral', di: v3(0.4, 1.2, 0.5).add(g), ke: [60, -40] }, { teks: 'Batang negatif', di: v3(-3.3, 0.3, 0.3).add(g), ke: [30, -60] })
    else if (t < 1.4) label.push({ teks: 'Elektron terdorong', di: v3(1.2, 0.6, 0.5).add(g), ke: [50, -60] })
    else if (t < 2.3) label.push({ teks: 'Elektron lari ke tanah', di: v3(2.35, -1.3, 0.1).add(g), ke: [30, -76] })
    else label.push({ teks: 'Bola positif', di: v3(0.5, 1.15, 0.5).add(g), ke: [60, -44] }, { teks: 'Elektron tertinggal di tanah', di: v3(2.4, -2.8, 0.6).add(g), ke: [-30, -80] })
    return label
  }

  let lihat = 'gosok'
  return rangkaAdegan([8.6, 6.7, 0], [0.04, -0.06], grup, 3, (t, waktu) => {
    gosok.visible = lihat === 'gosok'
    induksi.visible = !gosok.visible
    return gosok.visible ? letakGosok(t, waktu) : letakInduksi(t, waktu)
  }, (a) => {
    if (a.lihat !== undefined && a.lihat !== lihat) {
      lihat = String(a.lihat)
      return true
    }
  })
}

// ================================================================ 2. Hukum Coulomb
/** Panjang panah gaya: akar gayanya, supaya yang kecil masih kelihatan dan yang besar masih muat. */
export const panjangGaya = (F: number) => (F ? 0.3 + 0.52 * Math.sqrt(Math.abs(F)) : 0)
function adeganCoulomb(): Adegan {
  const S = 0.083
  const grup = new THREE.Group()
  const rel = gambar([
    [balok(6.5, 0.5, 0.7, 0, -1.86, 0, 0.06), '#ffe08a'],
    ...Array.from({ length: 13 }, (_, i): Bagian => [balok(0.05, i % 2 ? 0.12 : 0.2, 0.04, (i - 6) * 5 * S, i % 2 ? -1.68 : -1.72, 0.35, 0.01), TINTA]),
  ])
  for (let i = 0; i < 7; i++) {
    const n = cetak(String(i * 10), 0.17)
    n.position.set((i - 3) * 10 * S, -1.98, 0.37)
    rel.add(n)
  }
  const tiang = [0, 1].map(() => gambar([[cakram(0.07, 1.4).translate(0, -0.95, 0), '#dfe5f0'], [balok(0.5, 0.16, 0.6, 0, -1.55, 0, 0.05), '#8a6bd1']]))
  const muatan = [buatMuatan(1), buatMuatan(1)]
  const panah = [buatPanah(KUNING, 0.09), buatPanah(KUNING, 0.09)]
  const ukur = gambar([[balok(1, 0.05, 0.05), GELAP]])
  grup.add(rel, ...tiang, ...muatan.map((m) => m.grup), ...panah.map((p) => p.grup), ukur)
  const kejar = { r: buatKejar(7), a: buatKejar(7), b: buatKejar(7) }
  let tuju = { q1: 2, q2: 2, r: 40 }
  const arah = v3(1, 0)
  return rangkaAdegan([9.2, 5, 0], [0.16, -0.1], grup, 1, (_, waktu) => {
    const r = kejar.r.ke(tuju.r, waktu)
    const q = [kejar.a.ke(Math.abs(tuju.q1), waktu), kejar.b.ke(Math.abs(tuju.q2), waktu)]
    const jari = q.map((x) => 0.24 + 0.034 * x)
    const F = coulomb(tuju.q1 * 1e-6, tuju.q2 * 1e-6, r / 100)
    const tolak = F > 0
    const label: Label[] = []
    ;[-1, 1].forEach((sisi, i) => {
      const x = (sisi * r * S) / 2
      muatan[i].grup.position.set(x, 0, 0)
      muatan[i].grup.scale.setScalar(jari[i])
      muatan[i].atur(i ? tuju.q2 : tuju.q1)
      tiang[i].position.x = x
      const panjang = panjangGaya(F)
      // Kalau menarik dan jaraknya sempit, panahnya dinaikkan supaya tidak bertabrakan.
      const sempit = !tolak && panjang * 2 > r * S - 1.1
      panah[i].atur(tolak ? v3(x + sisi * (jari[i] + 0.06), 0, 0.1) : v3(x + (sempit ? 0 : -sisi * (jari[i] + 0.06)), sempit ? 0.66 + i * 0.36 : 0, 0.1), arah.set(tolak ? sisi : -sisi, 0, 0), panjang)
      const teks = `${(i ? tuju.q2 : tuju.q1) > 0 ? '+' : ''}${tulis(i ? tuju.q2 : tuju.q1, 0)} µC`
      label.push({ teks, di: v3(x, -jari[i], 0.1), ke: [sisi * 26, 58] })
    })
    ukur.position.set(0, 1.5, 0)
    ukur.scale.x = Math.max(0.01, r * S)
    label.push({ teks: `${tulis(r, 0)} cm`, di: v3(0, 1.52, 0), ke: [0, -30] })
    if (F) label.push(tolak ? { teks: `${tulis(Math.abs(F), 2)} N`, di: panah[1].grup.position.clone().add(v3(panjangGaya(F) * 0.6, 0.1, 0)), ke: [24, -64] } : { teks: `${tulis(Math.abs(F), 2)} N`, di: panah[1].grup.position.clone().add(v3(-0.1, 0, 0)), ke: [86, 4] })
    return label
  }, (a, langsung) => {
    tuju = { q1: Number(a.q1), q2: Number(a.q2), r: Number(a.r) }
    if (langsung) {
      kejar.r.langsung(tuju.r)
      kejar.a.langsung(Math.abs(tuju.q1))
      kejar.b.langsung(Math.abs(tuju.q2))
    }
  })
}

// ================================================================ 3. Medan
/** Satuan ruang tiap sentimeter. */
const CM = 0.2
/** Garis medan untuk susunan di model, dalam satuan ruang. `depan`: garis di bidang gambar saja, atau yang di depan dan belakangnya. */
export function garisSusun(susun: Susun, depan: boolean) {
  if (susun === 'keping') return (depan ? [0] : [-0.6, 0.6]).flatMap((z) => [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((y) => [v3(-1.52, y, z), v3(-0.5, y, z), v3(0.5, y, z), v3(1.52, y, z)]))
  const m = SUSUN[susun].map((x) => ({ q: x.q / 2, x: x.x * CM, y: x.y * CM }))
  const batas = { x: 3.7, y: 2.75 }
  const JARI = 0.37
  const awal = pangkalGaris(m, susun === 'satu' ? 16 : 14, JARI).filter((g) => susun !== 'dipol' || g.arah > 0)
  const bidang = awal.map((g) => garisMedan(m, g.dari, g.arah, batas, 0.05, JARI))
  // Pada dipol, garis yang datang dari jauh ke muatan negatif ikut digambar.
  if (susun === 'dipol')
    for (const g of pangkalGaris(m, 14, JARI).filter((x) => x.arah < 0)) {
      const balik = garisMedan(m, g.dari, -1, batas, 0.05, JARI)
      const [x, y] = balik.at(-1)!
      if (Math.abs(x) > batas.x || Math.abs(y) > batas.y) bidang.push(balik.reverse())
    }
  return putarGaris(bidang, depan ? [0] : susun === 'satu' ? [Math.PI / 3, -Math.PI / 3] : [Math.PI / 2.6, -Math.PI / 2.6])
}
export const kepingPlat = (jenis: 1 | -1, tinggi = 3.4, dalam = 1.9, n = 5) =>
  gambar([[balok(0.14, tinggi, dalam, 0, 0, 0, 0.04), jenis > 0 ? PLUS : MINUS], ...Array.from({ length: n }, (_, i) => bolaTanda(jenis, 0.13, '#ffffff').map(([g, w], k): Bagian => [g.translate(0, ((i - (n - 1) / 2) * tinggi) / n, dalam / 2), k ? (jenis > 0 ? '#c2331f' : '#1668b8') : w])).flat()])
function adeganMedan(): Adegan {
  const grup = new THREE.Group()
  const jam = buatJam()
  const isi = (['satu', 'dipol', 'sejenis', 'keping'] as const).map((s) => {
    const g = new THREE.Group()
    const garis = [buatGarisMedan(garisSusun(s, true)), buatGarisMedan(garisSusun(s, false), '#a9a0ef', 0.018)]
    g.add(...garis.map((x) => x.grup))
    if (s === 'keping') {
      const [a, b] = [kepingPlat(1), kepingPlat(-1)]
      a.position.x = -1.62
      b.position.x = 1.62
      g.add(a, b)
    } else
      for (const m of SUSUN[s]) {
        const b = buatMuatan(0.34)
        b.atur(m.q)
        b.grup.position.set(m.x * CM, m.y * CM, 0)
        g.add(b.grup)
      }
    grup.add(g)
    return { s, g, garis }
  })
  const uji = gambar([...bolaTanda(1, 0.2, KUNING).map(([g, w], i): Bagian => [g, i ? TINTA : w])])
  const panah = buatPanah('#2fa36b', 0.07)
  grup.add(uji, panah.grup)
  const [x, y] = [buatKejar(9), buatKejar(9)]
  let tuju = { susun: 'satu' as Susun, x: 8, y: 5 }
  let geser = 0
  const arah = v3(0, 0)
  return rangkaAdegan([7.8, 6, 0], [0.12, -0.16], grup, 1, (_, waktu) => {
    geser += jam(waktu) * 0.75
    for (const o of isi) {
      o.g.visible = o.s === tuju.susun
      if (o.g.visible) o.garis.forEach((x) => x.jalan(geser))
    }
    const [a, b] = [x.ke(tuju.x, waktu), y.ke(tuju.y, waktu)]
    uji.position.set(a * CM, b * CM, 0.7)
    const [ex, ey] = medanSusun(tuju.susun, a, b)
    const E = Math.hypot(ex, ey)
    const panjang = E < 12 ? 0 : clamp(0.42 + 0.55 * Math.log10(E / 250), 0.4, 1.7)
    panah.atur(uji.position, arah.set(ex, ey, 0), panjang ? panjang + 0.2 : 0)
    return [
      { teks: E < 12 ? 'Medan nol di sini' : `${tulis(E, 0)} N/C`, di: uji.position.clone().add(v3(0, 0.1, 0.1)), ke: E < 12 ? [0, -54] : [(ey / E) * 74, (ex / E) * 52] },
      ...(tuju.susun === 'keping' ? [{ teks: 'Keping positif', di: v3(-1.62, 1.8, 0.4), ke: [-20, -40] as [number, number] }, { teks: 'Keping negatif', di: v3(1.62, 1.8, 0.4), ke: [20, -40] as [number, number] }] : []),
    ]
  }, (a, langsung) => {
    const ganti = a.susun !== undefined && a.susun !== tuju.susun
    tuju = { susun: a.susun as Susun, x: Number(a.x), y: Number(a.y) }
    if (langsung) {
      x.langsung(tuju.x)
      y.langsung(tuju.y)
    }
    return ganti || undefined
  })
}

// ================================================================ 4. Gauss
/** Arah yang tersebar rata di bola. */
const arahRata = (n: number) => {
  const putar = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 0.3, 0.22))
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n
    const r = Math.sqrt(1 - y * y)
    return v3(r * Math.cos(i * 2.39996), y, r * Math.sin(i * 2.39996)).applyQuaternion(putar)
  })
}
/** Titik tempat sebuah garis dari `asal` menembus bola berjari-jari `R` di pusat. */
export function tembusBola(asal: THREE.Vector3, arah: THREE.Vector3, R: number) {
  const b = asal.dot(arah)
  const c = asal.lengthSq() - R * R
  const d = b * b - c
  if (d <= 0) return []
  return [-b - Math.sqrt(d), -b + Math.sqrt(d)].filter((t) => t > 0)
}
const PER_NC = 14
function adeganGauss(): Adegan {
  const grup = new THREE.Group()
  const jam = buatJam()
  const MAKS = 3 * PER_NC
  const kelopak = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), selaput('#8a7fe8', 0.93, 0.16))
  kelopak.renderOrder = 3
  const muatan = buatMuatan(0.34)
  const garis = [1, 2, 3].map((n) => buatGarisMedan(arahRata(n * PER_NC).map((d) => [d.clone().multiplyScalar(0.36), d.clone().multiplyScalar(2.8), d.clone().multiplyScalar(5.6)]), '#5b6bb5', 0.022, 1.3))
  const garisMasuk = [1, 2, 3].map((n) => buatGarisMedan(arahRata(n * PER_NC).map((d) => [d.clone().multiplyScalar(5.6), d.clone().multiplyScalar(2.8), d.clone().multiplyScalar(0.36)]), '#5b6bb5', 0.022, 1.3))
  const [keluar, masuk] = [buatBanyak([[new THREE.SphereGeometry(0.105, 12, 9), '#ff7b2e']], MAKS), buatBanyak([[new THREE.SphereGeometry(0.105, 12, 9), '#2f7fe0']], MAKS)]
  const sumber = new THREE.Group()
  sumber.add(muatan.grup, ...garis.map((g) => g.grup), ...garisMasuk.map((g) => g.grup))
  grup.add(sumber, kelopak, keluar, masuk)
  const [R, X] = [buatKejar(7), buatKejar(6)]
  let tuju = { q: 1, R: 1.4, luar: false }
  let geser = 0
  const p = v3(0, 0)
  return rangkaAdegan([7.4, 6.4, 0], [0.16, -0.24], grup, 1, (_, waktu) => {
    geser += jam(waktu) * 0.7
    const r = R.ke(tuju.R, waktu)
    const x = X.ke(tuju.luar ? 1 : 0, waktu)
    const pusat = x * 0.45
    kelopak.position.x = pusat
    kelopak.scale.setScalar(r)
    sumber.position.x = lerp(0, 0.45 - r - 0.5, x)
    muatan.atur(tuju.q)
    const n = Math.abs(tuju.q)
    garis.forEach((g, i) => (g.grup.visible = tuju.q > 0 && i === n - 1))
    garisMasuk.forEach((g, i) => (g.grup.visible = tuju.q < 0 && i === n - 1))
    if (n) (tuju.q > 0 ? garis : garisMasuk)[n - 1].jalan(geser)
    let [a, b] = [0, 0]
    const asal = v3(sumber.position.x - pusat, 0)
    if (n)
      for (const d of arahRata(n * PER_NC)) {
        const t = tembusBola(asal, d, r)
        t.forEach((s, k) => {
          p.copy(d).multiplyScalar(s).add(sumber.position)
          // Tembusan terakhir selalu menuju ke luar, dilihat dari muatannya.
          const pergi = (k === t.length - 1) === tuju.q > 0
          taruh(pergi ? keluar : masuk, pergi ? a++ : b++, p)
        })
      }
    for (let i = a; i < MAKS; i++) sembunyi(keluar, i)
    for (let i = b; i < MAKS; i++) sembunyi(masuk, i)
    return [
      { teks: `Keluar ${a}, masuk ${b}`, di: v3(pusat + r * 0.5, r * 0.84, 0.2), ke: [26, -40] },
      { teks: 'Permukaan khayal', di: v3(pusat + r * 0.5, -r * 0.84, 0.2), ke: [16, 40] },
    ]
  }, (a, langsung) => {
    tuju = { q: Number(a.q), R: Number(a.R), luar: a.letak === 'luar' }
    if (langsung) {
      R.langsung(tuju.R)
      X.langsung(tuju.luar ? 1 : 0)
    }
  })
}

// ================================================================ 5. Potensial
type Lereng = 'plus' | 'minus' | 'dipol' | 'keping'
/** Tinggi permukaan potensial, antara -1,7 dan 1,7. */
export function tinggiPotensial(s: Lereng, x: number, z: number) {
  if (s === 'keping') return clamp(-x / 2.5, -1, 1) * 1.15
  const g = (a: number) => 0.92 / (Math.hypot(x - a, z) + 0.5)
  if (s === 'plus') return g(0) * 1.05 - 0.35
  if (s === 'minus') return 0.35 - g(0) * 1.05
  return g(-1.35) - g(1.35)
}
const bahanBukit = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `
      varying float vT; varying vec3 vP;
      void main() { vT = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      varying float vT; varying vec3 vP;
      void main() {
        vec3 tinggi = vec3(.98, .47, .33); vec3 tengah = vec3(1., .93, .74); vec3 rendah = vec3(.33, .66, .95);
        vec3 c = vT > 0. ? mix(tengah, tinggi, smoothstep(0., 1., vT)) : mix(tengah, rendah, smoothstep(0., 1., -vT));
        vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
        float terang = abs(dot(n, normalize(vec3(-.45, .75, .5))));
        c *= mix(.8, 1.04, smoothstep(.35, .8, terang));
        // Garis ekuipotensial tiap 0,25 satuan tinggi.
        float g = vT / .25; float tebal = fwidth(g) * 1.15;
        float garis = 1. - smoothstep(tebal * .55, tebal * 1.25, abs(fract(g - .5) - .5));
        gl_FragColor = vec4(mix(c, vec3(.2, .16, .3), garis * .72), 1.);
        #include <colorspace_fragment>
      }`,
  })
/** Lereng di antara dua keping digambar sedikit lebih kecil supaya kepingnya ikut muat. */
const PERKECIL = 0.8
function bukit(s: Lereng) {
  const [L, N] = [2.95, 110]
  const g = new THREE.PlaneGeometry(L * 2, L * 1.5, N, 80).rotateX(-Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, tinggiPotensial(s, p.getX(i), p.getZ(i)))
  return new THREE.Mesh(g, bahanBukit())
}
/** Tempat muatan uji di permukaan. `u`: 0 di potensial tinggi, 1 di potensial rendah. */
export function jalurLereng(s: Lereng, u: number, hasil = v3(0, 0)) {
  if (s === 'keping') hasil.set(lerp(-2.3, 2.3, u), 0, 0.5)
  else if (s === 'dipol') hasil.set(lerp(-1.05, 1.05, u), 0, 0.5 * Math.sin(u * Math.PI) + 0.12)
  else {
    const r = s === 'plus' ? lerp(0.42, 2.35, u) : lerp(2.35, 0.42, u)
    hasil.set(r * 0.86, 0, r * 0.5)
  }
  hasil.y = tinggiPotensial(s, hasil.x, hasil.z)
  return s === 'keping' ? hasil.multiplyScalar(PERKECIL) : hasil
}
function adeganPotensial(): Adegan {
  const grup = new THREE.Group()
  const AWAL: [number, number] = [0.62, -0.42]
  // Tanda plus dan minusnya menghadap kamera, bukan tegak lurus lereng.
  const hadap = new THREE.Quaternion().setFromEuler(new THREE.Euler(AWAL[0], AWAL[1], 0)).invert()
  const isi = (['plus', 'minus', 'dipol', 'keping'] as const).map((s) => {
    const g = new THREE.Group()
    g.add(bukit(s))
    const pasang = (q: 1 | -1, x: number) => {
      const m = buatMuatan(0.3)
      m.atur(q)
      m.grup.position.set(x, tinggiPotensial(s, x, 0) + (q > 0 ? 0.24 : 0.12), 0)
      m.grup.quaternion.copy(hadap)
      g.add(m.grup)
    }
    if (s === 'plus') pasang(1, 0)
    if (s === 'minus') pasang(-1, 0)
    if (s === 'dipol') {
      pasang(1, -1.35)
      pasang(-1, 1.35)
    }
    if (s === 'keping') {
      const [a, b] = [kepingPlat(1, 1.1, 4.5, 2), kepingPlat(-1, 1.1, 4.5, 2)]
      a.position.set(-3.02, 1.15, 0)
      b.position.set(3.02, -1.15, 0)
      g.add(a, b)
      g.scale.setScalar(PERKECIL)
    }
    grup.add(g)
    return { s, g }
  })
  const uji = [gambar(bolaTanda(1, 0.21, KUNING).map(([g, w], i): Bagian => [g, i ? TINTA : w])), gambar(bolaTanda(-1, 0.21, KUNING).map(([g, w], i): Bagian => [g, i ? TINTA : w]))]
  const jejak = buatBanyak([[new THREE.SphereGeometry(0.06, 10, 8), '#ffffff']], 14)
  grup.add(...uji, jejak)
  grup.position.y = -0.1
  uji.forEach((m) => m.quaternion.copy(hadap))
  let [susun, positif]: [Lereng, boolean] = ['plus', true]
  const p = v3(0, 0)
  return rangkaAdegan([6.9, 5.8, 0.1], AWAL, grup, 2, (t, _waktu) => {
    for (const o of isi) o.g.visible = o.s === susun
    // Gerakannya makin cepat, seperti benda yang jatuh.
    const lari = (t / 2) ** 1.7
    const u = positif ? lari : 1 - lari
    jalurLereng(susun, u, p)
    uji.forEach((m, i) => {
      m.visible = (i === 0) === positif
      m.position.set(p.x, p.y + 0.2, p.z)
    })
    for (let i = 0; i < 14; i++) {
      const k = (i / 14) * lari
      const q = jalurLereng(susun, positif ? k : 1 - k)
      taruh(jejak, i, q.setY(q.y + 0.07), lari > 0.02 && k < lari - 0.04 ? 1 : 0)
    }
    const di = v3(p.x, p.y + 0.35, p.z).add(grup.position)
    const label: Label[] = [{ teks: positif ? 'Uji positif' : 'Uji negatif', di, ke: [10, -62] }]
    if (t < 0.6 || t > 1.7) {
      const [atas, bawah] = [jalurLereng(susun, 0.02), jalurLereng(susun, 0.98)]
      const [a, b] = positif === t < 1 ? [bawah, 'Potensial rendah'] : [atas, 'Potensial tinggi']
      label.push({ teks: b, di: a.add(grup.position), ke: [a.x < 0 ? -40 : 34, 54] })
    }
    return label
  }, (a) => {
    const ganti = (a.susun !== undefined && a.susun !== susun) || (a.uji !== undefined && (a.uji === 'plus') !== positif)
    if (a.susun !== undefined) susun = a.susun as Lereng
    if (a.uji !== undefined) positif = a.uji === 'plus'
    return ganti || undefined
  })
}

// ================================================================ 6. Kapasitor
export const WARNA_BAHAN: Record<Bahan, string> = { udara: '#ffffff', kertas: '#f3dcae', kaca: '#a5e0ea', teflon: '#d9d4f7' }
/** Dua keping mendatar, muatan di permukaannya, dan bahan di antaranya. Semua ukurannya bisa berubah. */
export function buatKapasitor() {
  const grup = new THREE.Group()
  const [atas, bawah] = [gambar([[balok(1, 0.16, 1, 0, 0, 0, 0.05), '#e98c7b']]), gambar([[balok(1, 0.16, 1, 0, 0, 0, 0.05), '#7fb9ea']])]
  const MAKS = 100
  const [p, m] = [buatTitik(1, MAKS, 0.095), buatTitik(-1, MAKS, 0.095)]
  const isi = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), datar('#ffffff', 0.55))
  isi.renderOrder = 1
  const DIPOL = 24
  const butir = buatBanyak([[new THREE.CapsuleGeometry(0.075, 0.2, 5, 10).translate(0, 0, 0), KERTAS], [bola(0.085, 0, 0.115, 0), MINUS], [bola(0.085, 0, -0.115, 0), PLUS]], DIPOL)
  const panah = Array.from({ length: 5 }, () => buatPanah(UNGU, 0.035))
  grup.add(atas, bawah, p, m, isi, butir, ...panah.map((x) => x.grup))
  const [q, e, k, m4, di] = [new THREE.Quaternion(), new THREE.Euler(), v3(1, 1, 1), new THREE.Matrix4(), v3(0, 0)]
  const TURUN = v3(0, -1)
  return {
    grup,
    atas,
    bawah,
    /**
     * `w`: lebar keping, `d`: jaraknya, `n`: banyak muatan, `kuat`: 0 sampai 1 untuk medannya,
     * `masuk`: seberapa jauh bahannya sudah di dalam, 0 sampai 1.
     */
    atur(w: number, d: number, n: number, kuat: number, bahan: Bahan, masuk: number, waktu: number) {
      atas.position.y = d / 2 + 0.08
      bawah.position.y = -d / 2 - 0.08
      atas.scale.set(w, 1, w * 0.72)
      bawah.scale.copy(atas.scale)
      const kolom = Math.max(3, Math.ceil(Math.sqrt(MAKS * 1.4)))
      const banyak = clamp(Math.round(n), 0, MAKS)
      // Baris depan diisi lebih dulu supaya jumlahnya mudah dibandingkan.
      const perBaris = Math.min(kolom, Math.max(1, Math.ceil(banyak / Math.ceil(banyak / kolom))))
      for (let i = 0; i < MAKS; i++) {
        const [b, a] = [Math.floor(i / perBaris), i % perBaris]
        const tampak = i < banyak ? 1 : 0
        const x = perBaris === 1 ? 0 : (a / (perBaris - 1) - 0.5) * w * 0.88
        const z = w * 0.36 - 0.1 - b * 0.29
        const lompat = tampak && waktu ? Math.sin(waktu * 2 + i) * 0.008 : 0
        taruh(p, i, di.set(x, atas.position.y + 0.13 + lompat, z), tampak)
        taruh(m, i, di.set(x, bawah.position.y + 0.13 + lompat, z), tampak)
      }
      const ada = bahan !== 'udara' && masuk > 0.02
      isi.visible = butir.visible = ada
      if (ada) {
        ;(isi.material as THREE.MeshBasicMaterial).color.set(WARNA_BAHAN[bahan])
        const geser = (1 - masuk) * (w + 1)
        isi.scale.set(w * 0.96, d * 0.94, w * 0.7)
        isi.position.set(geser, 0, 0)
        const [kol, bar] = [8, d > 0.95 ? 3 : d > 0.6 ? 2 : 1]
        for (let i = 0; i < DIPOL; i++) {
          const [a, b] = [i % kol, Math.floor(i / kol)]
          const s = b < bar ? Math.min(1, (d / bar) * 1.9) : 0
          // Tanpa medan arahnya acak, di dalam medan semuanya berjajar.
          e.set(0, 0, (acak(i) - 0.5) * 5 * (1 - kuat * masuk) + (waktu ? 0.08 * Math.sin(waktu * 2 + i) : 0))
          butir.setMatrixAt(i, m4.compose(di.set(geser + ((a + 0.5) / kol - 0.5) * w * 0.9, bar === 1 ? 0 : (b / (bar - 1) - 0.5) * d * 0.6, w * 0.35 + 0.06), q.setFromEuler(e), k.setScalar(Math.max(s, 1e-4))))
        }
        butir.instanceMatrix.needsUpdate = true
      }
      panah.forEach((x, i) => x.atur(di.set(((i + 0.5) / 5 - 0.5) * w * 0.92, d / 2 - 0.02, w * 0.38 + 0.1), TURUN, !ada && kuat > 0.03 ? d - 0.04 : 0))
    },
  }
}
function adeganKapasitor(): Adegan {
  const grup = new THREE.Group()
  const kap = buatKapasitor()
  kap.grup.position.set(0.95, 0, 0)
  const baterai = buatBaterai(1.1)
  baterai.position.set(-3.05, -0.1, 0)
  // Kabelnya ruas-ruas lurus, jadi mudah mengikuti keping yang bergeser.
  const buatRuas = (n: number) => Array.from({ length: n }, () => {
    const r = gambar([[cakram(0.05, 1).translate(0, 0.5, 0), TEMBAGA]])
    grup.add(r)
    return r
  })
  const [kabelAtas, kabelBawah] = [buatRuas(3), buatRuas(5)]
  const bentang = (ruas: THREE.Mesh[], titik: [number, number][]) =>
    ruas.forEach((r, i) => {
      const [[ax, ay], [bx, by]] = [titik[i], titik[i + 1]]
      r.position.set(ax, ay, 0)
      r.scale.y = Math.max(0.001, Math.hypot(bx - ax, by - ay))
      r.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2
    })
  grup.add(kap.grup, baterai)
  const kejar = { A: buatKejar(6), d: buatKejar(6), V: buatKejar(6), m: buatKejar(4), kappa: buatKejar(4) }
  let tuju = { A: 200, d: 2, V: 200, k: 'udara' as Bahan }
  let lama: Bahan = 'udara'
  return rangkaAdegan([8.4, 6, 0], [0.42, -0.2], grup, 1, (_, waktu) => {
    const [A, d, V] = [kejar.A.ke(tuju.A, waktu), kejar.d.ke(tuju.d, waktu), kejar.V.ke(tuju.V, waktu)]
    const masuk = kejar.m.ke(tuju.k === 'udara' ? 0 : 1, waktu)
    const kappa = kejar.kappa.ke(BAHAN[tuju.k].kappa, waktu)
    if (tuju.k !== 'udara') lama = tuju.k
    const w = 0.21 * Math.sqrt(A)
    const jarak = 0.3 + d * 0.42
    const Q = kapasitas(A / 1e4, d / 1000, kappa) * V * 1e9
    kap.atur(w, jarak, Q / 4, clamp(V / 200, 0, 1), masuk > 0.02 ? lama : 'udara', masuk, waktu)
    const x = kap.grup.position.x
    bentang(kabelAtas, [[-3.27, 0.75], [-3.27, 2.15], [x, 2.15], [x, jarak / 2 + 0.12]])
    bentang(kabelBawah, [[-2.83, 0.75], [-2.83, 1.2], [-2.05, 1.2], [-2.05, -2.3], [x, -2.3], [x, -jarak / 2 - 0.12]])
    return [
      { teks: `${tulis(V, 0)} V`, di: v3(-3.05, -0.55, 0.4), ke: [-4, 62] },
      { teks: `Muatan ${tulis(Q, 1)} nC`, di: v3(x + w * 0.36, jarak / 2 + 0.2, -w * 0.2), ke: [-6, -58] },
      ...(masuk > 0.5 ? [{ teks: `${BAHAN[lama].nama} terpolarisasi`, di: v3(x + w * 0.3, 0, w * 0.36), ke: [-10, 92] as [number, number] }] : []),
    ]
  }, (a, langsung) => {
    tuju = { A: Number(a.A), d: Number(a.d), V: Number(a.V), k: a.k as Bahan }
    if (langsung) {
      kejar.A.langsung(tuju.A)
      kejar.d.langsung(tuju.d)
      kejar.V.langsung(tuju.V)
      kejar.m.langsung(tuju.k === 'udara' ? 0 : 1)
      kejar.kappa.langsung(BAHAN[tuju.k].kappa)
    }
  })
}

// ================================================================ 7. Petir
function adeganPetir(): Adegan {
  const grup = new THREE.Group()
  const TANAH = -2.55
  const S = 0.84
  const awan = buatAwan(0.86)
  awan.position.set(0, 2.6, -0.1)
  const tanah = buatTanah(8, 2.6, TANAH, 0.9)
  const [cPlus, cMin, tPlus] = [buatTitik(1, 9, 0.15), buatTitik(-1, 11, 0.15), buatTitik(1, 10, 0.14)]
  const [pohon, rumah, mobil] = [new THREE.Group(), new THREE.Group(), new THREE.Group()]
  pohon.add(buatPohon(0.95))
  // Rumahnya digambar dengan penangkal yang turun di sisi kanan.
  const badan = buatRumah(2, 1.05)
  const PUNCAK = v3(0, 1.88, 0)
  const jalur = [v3(0, 1.88, 0.02), v3(0.35, 1.72, 0.8), v3(1.12, 1.08, 0.82), v3(1.12, 0.5, 0.78), v3(1.3, 0.1, 0.8), v3(1.5, -0.12, 0.8)]
  const penangkal = buatPenangkal(jalur, PUNCAK, 0.7)
  rumah.add(badan, penangkal.grup)
  mobil.add(buatMobil())
  const sasaran = { pohon, rumah, mobil }
  for (const g of Object.values(sasaran)) {
    g.position.y = TANAH
    g.scale.setScalar(S)
  }
  grup.add(awan, tanah, cPlus, cMin, tPlus, pohon, rumah, mobil)
  const di = (x: number, y: number, z = 0) => v3(x * S, TANAH + y * S, z * S)
  const PUCUK = { pohon: di(0, 2.2), rumah: di(0, 2.6), mobil: di(-0.1, 1.7) }
  const ATAS = v3(0.1, 1.95, 0.35)
  // Satu lidah, sambutan, sambaran, dan jalan arus untuk tiap sasaran.
  const kilat = (Object.keys(PUCUK) as (keyof typeof PUCUK)[]).map((k) => {
    const temu = PUCUK[k].clone().add(v3(0.08, 0.62, 0.2))
    const lidah = buatLidah(ATAS, temu, 0.045)
    const sambut = buatKilat([PUCUK[k], PUCUK[k].clone().add(v3(-0.09, 0.22, 0.1)), PUCUK[k].clone().add(v3(0.1, 0.42, 0.15)), temu], 0.045, '#ff9d8a')
    const terang = buatKilat([...lidah.titik, PUCUK[k].clone().add(v3(0.1, 0.42, 0.15)), PUCUK[k].clone().add(v3(-0.09, 0.22, 0.1)), PUCUK[k]], 0.11, '#fff6c2')
    const lewat = {
      pohon: [di(0, 2.2, 0.5), di(0.1, 1.5, 0.72), di(-0.02, 0.9, 0.3), di(0.04, 0.4, 0.26), di(0, 0.05, 0.28), di(0.8, 0.03, 0.6), di(1.5, 0.03, 0.75)],
      rumah: [di(0, 2.58, 0.06), ...jalur.map((p) => di(p.x, p.y, p.z + 0.1))],
      mobil: [di(-0.1, 1.7, 0.6), di(0.7, 1.66, 0.64), di(1, 1, 0.7), di(1.4, 0.75, 0.68), di(1.3, 0.3, 0.72), di(1.24, 0.03, 0.74), di(1.9, 0.03, 0.85)],
    }[k]
    const arus = buatKilat(lewat, 0.06, '#fff6c2')
    grup.add(lidah.grup, sambut.mesh, terang.mesh, arus.mesh)
    return { k, lidah, sambut, terang, arus }
  })
  const silau = new THREE.Mesh(new THREE.CircleGeometry(1, 40), datar('#fff6c2', 0.35))
  silau.position.z = -0.6
  grup.add(silau)
  let kini: keyof typeof PUCUK = 'pohon'
  const p = v3(0, 0)
  return rangkaAdegan([7.6, 8.5, 0.75], [0.05, -0.12], grup, 3, (t, waktu) => {
    for (const k of Object.keys(sasaran) as (keyof typeof sasaran)[]) sasaran[k].visible = k === kini
    const goyang = waktu ? Math.sin(waktu * 1.3) * 0.03 : 0
    for (let i = 0; i < 9; i++) taruh(cPlus, i, p.set((i % 5) * 0.5 - 1 + (i > 4 ? 0.25 : 0), 3.85 - (i > 4 ? 0.38 : 0) + goyang, 0.85 - Math.abs((i % 5) - 2) * 0.1))
    for (let i = 0; i < 11; i++) {
      const habis = naik(t, 2.55, 2.95) * (i % 3 === 0 ? 0 : 1)
      taruh(cMin, i, p.set((i % 6) * 0.55 - 1.38 + (i > 5 ? 0.27 : 0), 2.62 - (i > 5 ? 0.4 : 0) - goyang, 1.15 - Math.abs((i % 6) - 2.5) * 0.08), 1 - habis)
    }
    const kumpul = naik(t, 0.2, 1.8)
    for (let i = 0; i < 10; i++) {
      const jauh = (i - 4.5) * 0.76
      taruh(tPlus, i, p.set(lerp(jauh, jauh * 0.82, kumpul), TANAH - 0.02, 1.36), (0.6 + 0.4 * kumpul) * (1 - naik(t, 2.7, 3) * (i % 2)))
    }
    for (const x of kilat) {
      const ini = x.k === kini
      const sambar = naik(t, 2.35, 2.75)
      x.lidah.grup.visible = ini && t > 0.15 && sambar < 0.5
      if (ini) x.lidah.tumbuh(naik(t, 0.15, 1) * 0.72 + naik(t, 1.1, 2.1) * 0.28)
      x.sambut.tumbuh(ini && sambar < 0.5 ? naik(t, 1.25, 2.1) : 0)
      x.terang.tumbuh(ini && sambar > 0.02 ? 1 : 0)
      const denyut = waktu ? 0.86 + 0.14 * Math.sin(waktu * 21) : 1
      x.terang.mesh.scale.set(1, 1, denyut)
      x.arus.tumbuh(ini ? naik(t, 2.5, 2.95) : 0)
      if (ini) {
        silau.visible = sambar > 0.02
        silau.position.set(PUCUK[kini].x, PUCUK[kini].y, -0.7)
        silau.scale.setScalar(0.4 + sambar * (1.1 + (waktu ? 0.06 * Math.sin(waktu * 17) : 0)))
      }
    }
    const label: Label[] = []
    if (t < 0.5) label.push({ teks: 'Puncak awan positif', di: v3(1, 3.8, 0.8), ke: [70, -14] }, { teks: 'Tengah awan negatif', di: v3(1.35, 2.5, 1.1), ke: [50, 66] }, { teks: 'Tanah terinduksi positif', di: v3(-2.4, TANAH, 1.3), ke: [0, -58] })
    else if (t < 1.5) label.push({ teks: 'Lidah petir', di: kilat[0].lidah.titik[5].clone(), ke: [70, -10] })
    else if (t < 2.4) label.push({ teks: 'Sambutan', di: PUCUK[kini].clone().add(v3(0, 0.35, 0.2)), ke: [80, 0] })
    else label.push({ teks: 'Sambaran balik', di: kilat[0].terang.mesh.position.clone().add(v3(0.2, 0.7, 0.3)), ke: [76, -26] }, { teks: { pohon: 'Arus lewat batang', rumah: 'Arus lewat kabel', mobil: 'Arus lewat bodi' }[kini], di: { pohon: v3(0.05, TANAH + 0.7, 0.3), rumah: di(1.12, 0.8, 0.85), mobil: di(1.1, 1, 0.7) }[kini], ke: [76, 6] })
    return label
  }, (a) => {
    if (a.sasaran !== undefined && a.sasaran !== kini) {
      kini = a.sasaran as keyof typeof PUCUK
      return true
    }
  })
}

const ADEGAN: Record<string, () => Adegan> = { muatan: adeganMuatan, coulomb: adeganCoulomb, medan: adeganMedan, gauss: adeganGauss, potensial: adeganPotensial, kapasitor: adeganKapasitor, petir: adeganPetir }
export const buatAdegan = (bagian: string): Adegan => ADEGAN[bagian]()
