import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, buatPutar, bungkus, geserLabel, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { tulis } from '../../kendali.tsx'
import { taruh } from '../../metabolisme/benda.ts'
import { WARNA_BAHAN, buatAdegan, buatKapasitor } from '../adegan.ts'
import { BESI, GELAP, KERTAS, TEMBAGA, balok, buatKilat, buatTitik, patah } from '../benda.ts'
import { BAHAN, kapasitas, type Bahan } from '../hitung.ts'
import { KAPASITOR, PENYEKAT, TAHAN, UBAH_KAPASITOR, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Meja kapasitor: engkol, keping, dan penyekat
/** Pusat keping, lebarnya, poros engkol, dan jari-jari engkolnya. */
const [XK, YK, LEBAR, POROS, RE] = [1.25, 0.75, 3.1, v3(-3.05, 0.2, 0.55), 0.72]
/** Jarak keping di gambar untuk jarak `d` milimeter. */
const tebal = (d: number) => 0.36 + d * 0.42
const CELAH = v3(XK, YK, 0.9)
const RAK = PENYEKAT.map((_, i) => v3(-1.5 + i * 2.5, -3.05, 0.7))
/** Penyekat bertuliskan namanya. */
function buatPenyekat(k: Bahan) {
  return gambar([[balok(1.9, 0.46, 1.1, 0, 0, 0, 0.1), WARNA_BAHAN[k]], [balok(1.92, 0.12, 1.12, 0, -0.12, 0, 0.04), { kertas: '#d9b877', teflon: '#a9a0ef', kaca: '#5cbccd', udara: '#ffffff' }[k]]])
}
function buatMeja(alat: Alat) {
  const grup = new THREE.Group()
  const kap = buatKapasitor()
  kap.grup.position.set(XK, YK, 0)
  const engkol = new THREE.Group()
  engkol.position.copy(POROS)
  engkol.add(gambar([[cakram(0.2, 0.5).rotateX(Math.PI / 2), GELAP], [balok(RE + 0.1, 0.2, 0.16, RE / 2, 0, 0.2, 0.06), BESI], [cakram(0.19, 0.62).rotateX(Math.PI / 2).translate(RE, 0, 0.5), KUNING]]))
  // Kabelnya ruas lurus, karena ujungnya mengikuti keping atas yang bergeser.
  const ruas = (n: number) => Array.from({ length: n }, () => {
    const r = gambar([[cakram(0.06, 1).translate(0, 0.5, 0), TEMBAGA]])
    grup.add(r)
    return r
  })
  const [kAtas, kBawah] = [ruas(3), ruas(3)]
  const bentang = (r: THREE.Mesh[], t: [number, number][]) =>
    r.forEach((m, i) => {
      const [[ax, ay], [bx, by]] = [t[i], t[i + 1]]
      m.position.set(ax, ay, -0.2)
      m.scale.y = Math.max(0.001, Math.hypot(bx - ax, by - ay))
      m.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2
    })
  const N = 12
  const alir = buatTitik(-1, N, 0.13)
  const percik = [0, 1, 2].map((i) => buatKilat(patah(v3(XK - 0.7 + i * 0.7, YK + 0.32, 1.25), v3(XK - 0.5 + i * 0.5, YK - 0.32, 1.25), 4, 0.16, 80 + i * 13), 0.06, '#fff3a8'))
  grup.add(
    kap.grup, engkol, alir, ...percik.map((p) => p.mesh),
    gambar([
      // Badan generator dengan gulungan tembaganya.
      [balok(1.7, 1.7, 0.7, POROS.x, POROS.y, -0.05, 0.18), '#8a6bd1'], [cakram(0.6, 0.16).rotateX(Math.PI / 2).translate(POROS.x, POROS.y, 0.32), '#b9aef0'], [balok(2.1, 0.26, 1.2, POROS.x, POROS.y - 0.96, 0, 0.09), GELAP],
      ...[-0.45, 0.45].map((x): Bagian => [cakram(0.14, 0.24).translate(POROS.x + x, POROS.y + 0.95, -0.2), x < 0 ? MERAH : '#33a4f8']),
      [balok(10, 0.34, 2.6, 0.1, -1.68, 0, 0.12), '#d9a066'],
      ...[-1.35, 1.35].map((x): Bagian => [cakram(0.1, 1).translate(XK + x, -1.1, -0.6), KERTAS]),
    ]),
  )
  const p = v3(0, 0)
  let geser = 0
  return {
    grup,
    /** `V`: 0 sampai 1. `d` dalam mm. `laju`: kencangnya elektron di kabel. `tembus`: percikan yang menembus penyekat. */
    detak(V: number, d: number, bahan: Bahan, masuk: number, putar: number, laju: number, tembus: number, nyata: number, waktu: number) {
      const jarak = tebal(d)
      const kappa = lerp(1, BAHAN[bahan].kappa, masuk)
      kap.atur(LEBAR, jarak, (8 * V * KAPASITOR.jauh * kappa) / Math.max(d, 1.6), V, masuk > 0.02 ? bahan : 'udara', masuk, waktu)
      engkol.rotation.z = -putar * Math.PI * 2
      const [xa, xb, ya, yb] = [POROS.x - 0.45, POROS.x + 0.45, YK + jarak / 2 + 0.12, YK - jarak / 2 - 0.12]
      const ATAS: [number, number][] = [[XK, ya], [XK, 2.75], [xa, 2.75], [xa, POROS.y + 1]]
      const BAWAH: [number, number][] = [[xb, POROS.y + 1], [xb, 1.75], [-1, 1.75], [-1, yb]]
      bentang(kAtas, ATAS)
      bentang(kBawah, BAWAH)
      // Elektron ditarik dari keping atas, lewat generator, lalu didorong ke keping bawah.
      if (!alat.still) geser = (geser + nyata * laju * 0.35) % 1
      const lewat = [...ATAS, ...BAWAH, [XK - LEBAR / 2, yb] as [number, number]]
      const pj = lewat.slice(1).map((t, i) => (i === ATAS.length - 1 ? 0 : Math.hypot(t[0] - lewat[i][0], t[1] - lewat[i][1])))
      const total = pj.reduce((a, b) => a + b, 0)
      for (let i = 0; i < N; i++) {
        let sisa = ((i / N + geser) % 1) * total
        let k = 0
        while (k < pj.length - 1 && sisa > pj[k]) sisa -= pj[k++]
        const f = pj[k] ? sisa / pj[k] : 0
        p.set(lerp(lewat[k][0], lewat[k + 1][0], f), lerp(lewat[k][1], lewat[k + 1][1], f), 0)
        taruh(alir, i, p, laju > 0.04 ? Math.min(1, laju * 3) : 0)
      }
      percik.forEach((x, i) => {
        x.tumbuh(tembus > 0 ? 1 : 0)
        x.mesh.visible = tembus > 0 && (alat.still || Math.sin(tembus * 34 + i * 2) > -0.2)
      })
    },
    atas: (d: number) => v3(XK, YK + tebal(d) / 2 + 0.1, 0.9),
  }
}
const alasRak = () => gambar([[balok(8, 0.26, 1.6, 1, -3.55, 0.4, 0.1), '#b98250']])
const NAMA_RAK: Label[] = PENYEKAT.map((b, i) => ({ teks: b.nama, di: RAK[i].clone().setY(-3.42), ke: [0, 18], jenis: 'judul' }))
const volt = (V: number) => `${Math.round(V).toLocaleString('id-ID')} V`

// ================================================================ Boneka latihan dan alat kejut
function buatBoneka(alat: Alat) {
  const grup = new THREE.Group()
  const badan = new THREE.Group()
  badan.add(
    gambar([
      [balok(3.4, 0.95, 1.9, 0.35, 0, 0, 0.36), '#f4c39a'], [bola(0.74, -2.25, 0.16, 0), '#f4c39a'], [cakram(0.3, 0.6).rotateZ(Math.PI / 2).translate(-1.45, 0.02, 0), '#eab083'],
      ...[-1, 1].map((s): Bagian => [bola(0.075, -2.25 + s * 0.24, 0.42, 0.62), TINTA]), [pipa([v3(-2.42, 0.02, 0.73), v3(-2.25, -0.07, 0.77), v3(-2.08, 0.02, 0.73)], 0.04, 12, 6), TINTA],
      [balok(0.24, 0.98, 1.94, 1.98, 0, 0, 0.08), '#4fb48c'],
      // Dua bantalan elektroda: dada kanan atas dan sisi kiri bawah.
      [balok(0.74, 0.12, 0.62, -0.75, 0.52, 0.4, 0.05), '#ffffff'], [balok(0.74, 0.12, 0.62, 1.2, 0.52, 0.4, 0.05), '#ffffff'],
    ]),
  )
  badan.position.set(-0.2, -0.95, 0)
  const hati = new THREE.Shape()
  hati.moveTo(0, -0.62)
  hati.bezierCurveTo(-0.95, 0.05, -0.66, 0.72, -0.28, 0.66)
  hati.bezierCurveTo(-0.12, 0.64, -0.02, 0.52, 0, 0.38)
  hati.bezierCurveTo(0.02, 0.52, 0.12, 0.64, 0.28, 0.66)
  hati.bezierCurveTo(0.66, 0.72, 0.95, 0.05, 0, -0.62)
  const jantung = gambar([[new THREE.ExtrudeGeometry(hati, { depth: 0.24, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }).translate(0, 0, -0.12), MERAH]])
  jantung.position.set(0, 0.5, 0.5)
  const kotak = gambar([[balok(1.9, 1.4, 0.8, 0, 0, 0, 0.18), KUNING], [balok(1.5, 0.16, 0.3, 0, 0.86, 0, 0.07), GELAP], [balok(0.9, 0.12, 0.1, 0, 0.22, 0.44, 0.03), MERAH], [balok(0.9, 0.12, 0.1, 0, -0.06, 0.44, 0.03), '#33a4f8'], [cakram(0.05, 0.34).translate(0, 0.42, 0.44), TINTA], [cakram(0.05, 0.34).translate(0, -0.26, 0.44), TINTA]])
  kotak.position.set(3.3, -0.55, 0.3)
  // Muatan yang tersimpan di alatnya, sebagai lampu yang padam bersama-sama.
  const lampu = Array.from({ length: 5 }, (_, i) => {
    const m = gambar([[bola(0.1), '#2fbf8f']])
    m.position.set(2.7 + i * 0.3, -1.02, 0.72)
    grup.add(m)
    return m
  })
  const kabel = gambar([[pipa([v3(2.5, -0.5, 0.5), v3(1.8, 0.25, 0.6), v3(1.35, -0.1, 0.5), v3(1, -0.36, 0.42)], 0.05, 30, 7), '#f66554'], [pipa([v3(2.6, -0.1, 0.4), v3(1.2, 1.4, 0.1), v3(-0.6, 0.9, 0.2), v3(-0.95, -0.36, 0.42)], 0.05, 40, 7), '#33a4f8']])
  const kilat = [0, 1].map((i) => buatKilat(patah(v3(-0.95, -0.3 + i * 0.12, 0.62), v3(1, -0.3 + i * 0.12, 0.62), 7, 0.2, 50 + i * 21), 0.075, i ? '#ffffff' : '#fff3a8'))
  const NG = 64
  const layar = new THREE.Group()
  const garis = buatBanyak([[new THREE.SphereGeometry(0.062, 8, 6), '#4be0a3']], NG)
  layar.add(gambar([[balok(6.4, 1.9, 0.2, 0, 0, 0, 0.12), GELAP], [balok(6.1, 1.6, 0.06, 0, 0, 0.11, 0.04), '#1f2b45']]), garis)
  layar.position.set(0.1, 2.85, 0)
  grup.add(badan, jantung, kotak, kabel, ...kilat.map((k) => k.mesh), layar, gambar([[balok(6.4, 0.3, 2.6, -0.1, -1.62, 0, 0.12), '#8fd0ff'], ...[-2.6, 2.4].map((x): Bagian => [cakram(0.12, 1.2).translate(x, -2.3, 0), GELAP]), [balok(8.6, 0.24, 2.8, 0.4, -2.95, 0, 0.1), '#c9d6f3']]))
  const p = v3(0, 0)
  /** Satu denyut yang teratur: gelombang kecil, puncak tajam, lalu gelombang lebar. */
  const denyut = (x: number) => {
    const f = ((x % 1) + 1) % 1
    const g = (a: number, w: number) => Math.exp(-(((f - a) / w) ** 2))
    return 0.12 * g(0.2, 0.04) + 1 * g(0.36, 0.018) - 0.24 * g(0.41, 0.02) + 0.24 * g(0.62, 0.06)
  }
  return {
    grup,
    /** `u` 0 sampai 1: mengisi, melepas di sekitar 0,6, lalu iramanya kembali. */
    detak(u: number, waktu: number) {
      const lepas = u > 0.56 && u < 0.72
      const pulih = u >= 0.72
      for (const [i, k] of kilat.entries()) {
        k.tumbuh(lepas ? 1 : 0)
        k.mesh.visible = lepas && (alat.still || Math.sin(waktu * 60 + i * 2) > -0.3)
      }
      lampu.forEach((m, i) => (m.visible = pulih || lepas ? false : u * 1.9 > i / 5 - 0.001))
      const t = alat.still ? 0.35 : waktu
      const kuat = pulih ? 1 + 0.22 * Math.max(0, denyut(t * 1.1)) : 1 + 0.06 * Math.sin(t * 23) * Math.sin(t * 7)
      jantung.scale.set(kuat, kuat, 1)
      badan.position.y = -0.95 + (lepas && !alat.still ? 0.12 : 0)
      for (let i = 0; i < NG; i++) {
        const x = i / (NG - 1)
        const s = t * 0.55 - (1 - x) * 2.6
        const kacau = 0.32 * Math.sin(s * 23 + 1.4 * Math.sin(s * 9)) * (0.6 + 0.4 * Math.sin(s * 5.3))
        p.set(-2.85 + x * 5.7, pulih ? denyut(s) * 0.62 - 0.14 : kacau * 0.75, 0.2)
        taruh(garis, i, p)
      }
    },
    label: (x: number, u: number): Label[] => [
      { teks: u >= 0.72 ? 'Irama teratur' : 'Irama kacau', di: v3(x + 2.6, 3.7, 0.2), ke: [20, -30] },
      { teks: u > 0.56 ? 'Muatannya habis' : 'Kapasitor di dalam alat', di: v3(x + 3.3, -1.2, 0.7), ke: [-30, 74] },
    ],
  }
}

const [MEJA, UKS, RAMAL] = [0, 24, 48]
const KOTAK: Record<number, Kotak> = { [MEJA]: [9.7, 8.3, 0.1, -0.35], [UKS]: [9.3, 7.7, UKS + 0.3, 0.45], [RAMAL]: [8.4, 6.6, RAMAL, 0.15] }

export function ruangKapasitor(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [meja, uks, ramal, alas] = [buatMeja(alat), buatBoneka(alat), buatAdegan('kapasitor'), alasRak()]
  uks.grup.position.x = UKS
  ramal.grup.position.x = RAMAL
  const keping = PENYEKAT.map((p, i) => ({ m: bungkus(buatPenyekat(p.aksi)), rumah: RAK[i] }))
  grup.add(meja.grup, uks.grup, ramal.grup, alas, ...keping.map((k) => k.m))
  const engkol = buatPutar(alat, () => POROS)
  const panggung = buatPanggung(alat, KOTAK, MEJA)
  let [n, putar, putarTuju, d, dTuju, kejut, kejutTuju, laju] = [0, 0, 0, KAPASITOR.jauh as number, KAPASITOR.jauh as number, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let pegang: number | null = null
  /** Penyekat yang baru diselipkan. `tembus`: tidak sanggup menahan tegangannya. */
  let coba: { k: number; sisa: number; ke: number; tembus: boolean } | null = null
  let [mulai, oto] = [true, false]
  const seret = buatSeret(alat, keping, 0.8, () => (coba ? [] : [{ id: 0, di: CELAH }]), (k) => {
    const lama = n
    alat.tindak(PENYEKAT[k].aksi)
    coba = { k, sisa: 2.5, ke: Math.min(lama, 1), tembus: lama === 1 && n === lama }
  })
  const memutar = () => langkah === 'isi' && !tunggu
  const merapatkan = () => langkah === 'rapat' && !tunggu
  const memasang = () => langkah === 'sekat' && !coba && !tunggu

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('kapasitor'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 4 ? UBAH_KAPASITOR.length : ke === 4 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      n = ke > 2 ? 2 : ke === 2 ? sudah : 0
      if ((l?.id ?? 'usai') === langkah) return
      if (!mulai) tunggu = { isi: 1.2, rapat: 1.4, sekat: 2.4, kejut: 2.4 }[langkah] ?? 0
      langkah = l?.id ?? 'usai'
      if (ke > 0) putarTuju = KAPASITOR.putaran
      if (ke > 1) dTuju = KAPASITOR.dekat
      if (ke > 3) kejutTuju = 1
      if (mulai) [putar, d, kejut] = [putarTuju, dTuju, kejutTuju]
      panggung.ke(ke > 3 ? RAMAL : ke > 2 ? UKS : MEJA)
      engkol.lepas()
      ;[pegang, oto, mulai] = [null, false, false]
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.8) >= 1) jawab = null
      if (coba && (coba.sisa -= nyata) <= 0) {
        seret.kembali(coba.k, true)
        coba = null
      }
      panggung.detak(nyata, !jawab && !tunggu)
      const w = alat.still ? 0 : waktu

      if (memutar() && (oto || dorong > 0) && !engkol.dipegang()) putarTuju = Math.min(KAPASITOR.putaran, putarTuju + nyata * 0.62)
      const lama = putar
      putar = alat.still ? putarTuju : damp(putar, putarTuju, 14, nyata)
      if (putarTuju >= KAPASITOR.putaran && KAPASITOR.putaran - putar < 0.01) {
        putar = KAPASITOR.putaran
        if (langkah === 'isi') alat.tindak('isi')
      }
      if (merapatkan() && (oto || dorong > 0) && pegang === null) dTuju = Math.max(KAPASITOR.dekat, dTuju - nyata * 1.1)
      d = alat.still ? dTuju : damp(d, dTuju, 12, nyata)
      if (merapatkan() && d < KAPASITOR.dekat + 0.03) {
        dTuju = KAPASITOR.dekat
        alat.tindak('rapat')
      }
      const kencang = clamp((putar - lama) / Math.max(nyata, 1e-3) / 0.8, 0, 1.4)
      laju = damp(laju, Math.max(kencang, langkah === 'rapat' && pegang !== null && dTuju < d - 0.01 ? 0.9 : 0, coba && coba.sisa > 1.5 && coba.ke === 0 ? 1 : 0), 6, nyata)

      meja.grup.visible = panggung.tampak(MEJA)
      const memilih = langkah === 'sekat' || !!coba
      alas.visible = meja.grup.visible
      if (memilih) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = meja.grup.visible && !seret.isi[i].habis))
      // Di soal kedua, kepingnya jauh lebih rapat dan tegangannya jauh lebih tinggi.
      const tipis = coba ? coba.ke === 1 : langkah === 'sekat' && n === 1
      const V = putar / KAPASITOR.putaran
      if (meja.grup.visible) {
        const bahan: Bahan = coba ? PENYEKAT[coba.k].aksi : 'udara'
        const masuk = coba ? lunak(clamp((2.5 - coba.sisa) * 2.4 + 0.25, 0, 1)) : 0
        meja.detak(coba?.tembus && coba.sisa < 1.9 ? 0.15 : V, tipis ? TAHAN.tebal : d, bahan, masuk, putar, laju, coba?.tembus && coba.sisa < 2.1 && coba.sisa > 0.7 ? coba.sisa : 0, nyata, w)
        meja.grup.position.x = goyang && !alat.still && memilih ? Math.sin(goyang * 26) * goyang * 0.06 : 0
      }

      uks.grup.visible = panggung.tampak(UKS)
      kejut = alat.still ? kejutTuju : damp(kejut, kejutTuju, 8, nyata)
      if (uks.grup.visible) uks.detak(kejut > 0.985 ? 1 : kejut, w)

      ramal.grup.visible = panggung.tampak(RAMAL)
      let C = 0
      if (ramal.grup.visible) {
        const { dari, ke } = UBAH_KAPASITOR[jawab ? jawab.ke : Math.min(hitung, UBAH_KAPASITOR.length - 1)]
        const u = jawab ? lunak(clamp(jawab.u * 1.9 - 0.15, 0, 1)) : hitung >= UBAH_KAPASITOR.length ? 1 : 0
        const x = { A: lerp(dari.A, ke.A, u), d: lerp(dari.d, ke.d, u), V: lerp(dari.V, ke.V, u), k: u < 0.5 ? dari.k : ke.k }
        C = kapasitas(x.A / 1e4, x.d / 1000, BAHAN[x.k].kappa) * 1e12
        taruhAdegan(alat, ramal, x, nyata, waktu)
        ramal.grup.position.x = RAMAL + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      if (panggung.bergeser()) ruang.label = []
      else if (panggung.kini === UKS) ruang.label = uks.label(UKS, kejut)
      else if (panggung.kini === RAMAL) ruang.label = [...geserLabel(ramal.label, RAMAL), { teks: `Kapasitas ${tulis(C, 0)} pF`, di: v3(RAMAL + 0.95, -2.75, 0.3), ke: [0, 0], jenis: 'judul' }]
      else {
        ruang.label = [{ teks: volt(tipis ? TAHAN.V : V * KAPASITOR.V), di: v3(POROS.x - 0.3, POROS.y - 0.85, 0.5), ke: [-10, 44] }, { teks: tipis ? 'Celah 0,5 mm' : `${tulis(d, 1)} mm`, di: v3(XK + LEBAR / 2 + 0.05, YK, 0.9), ke: [40, -4] }]
        if (memilih) ruang.label.push(...NAMA_RAK)
        if (memasang()) ruang.label.push({ teks: seret.pegang ? 'Lepaskan di sini' : 'Selipkan di sini', di: CELAH.clone(), ke: [0, 70] })
        if (coba?.tembus && coba.sisa < 2) ruang.label.push({ teks: 'Tembus!', di: CELAH.clone(), ke: [0, 76] })
      }
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu || panggung.pindah()) return null
        // Memilih bahannya adalah tugas siswa, jadi yang ditandai celahnya.
        if (memasang()) return seret.pegang ? seret.bidik() : { di: CELAH, r: 1, kena: false }
        if (memutar()) return { di: POROS, r: 1.15, kena: engkol.dipegang() }
        return merapatkan() ? { di: meja.atas(d), r: 0.85, kena: pegang !== null } : null
      },
      tekan(p) {
        if (memasang()) seret.tekan(p)
        else if (memutar()) ((oto = false), engkol.tekan(p))
        else if (merapatkan()) ((oto = false), (pegang = alat.keBidang(p).y - meja.atas(d).y))
      },
      gerak(p) {
        seret.gerak(p)
        const x = engkol.gerak(p)
        if (x > 0 && memutar()) putarTuju = Math.min(KAPASITOR.putaran, putarTuju + x)
        if (pegang !== null && merapatkan()) dTuju = clamp(((alat.keBidang(p).y - pegang - 0.1 - YK) * 2 - 0.36) / 0.42, KAPASITOR.dekat, KAPASITOR.jauh)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        engkol.lepas()
        pegang = null
      },
      // Muatan yang sudah lepas tidak kembali sendiri.
      alirkan: (u) => void (langkah === 'kejut' && (kejutTuju = Math.max(kejutTuju > 0.55 ? kejutTuju : 0, u))),
      bantu(aksi) {
        if (memasang()) {
          const i = PENYEKAT.findIndex((p) => p.aksi === aksi)
          seret.bantu(i < 0 ? PENYEKAT.findIndex((p) => p.aksi === (n ? 'teflon' : 'kaca')) : i)
        } else oto = memutar() || merapatkan()
      },
      maju: () => (langkah === 'isi' ? putarTuju / KAPASITOR.putaran : (KAPASITOR.jauh - d) / (KAPASITOR.jauh - KAPASITOR.dekat)),
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || !!coba || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [SEPUTAR, LUAS, JAUH] = [0.8, 0.42, 1.5]
export function latihanKapasitor(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [meja, uks, ramal, alas] = [buatMeja(alat), buatBoneka(alat), buatAdegan('kapasitor'), alasRak()]
  let [putar, lihat, tempuh, masuk, kejut] = [0, 0, 0, 0, 0]
  let terisi = false
  const keping = bungkus(buatPenyekat('kertas'))
  const seret = buatSeret(alat, [{ m: keping, rumah: RAK[0] }], 0.8, () => [{ id: 0, di: CELAH }], () => {
    terisi = true
    latihan.beres()
  })
  const engkol = buatPutar(alat, () => POROS)
  const geser = buatAyunan(alat, 'y', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  const d = () => 3 + geser.kini / 0.21
  grup.add(meja.grup, uks.grup, ramal.grup, alas, keping)
  uks.grup.position.set(-0.25, -0.75, 0)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.7, 8.3, 0.1, -0.35],
    ganti() {
      ;[putar, lihat, tempuh, masuk, kejut, terisi] = [0, 0, 0, 0, 0, false]
      seret.ulang()
      engkol.lepas()
      geser.lepas()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      meja.grup.visible = p === 'kepal' || p === 'telapak' || p === 'cubit'
      alas.visible = p === 'cubit'
      keping.visible = p === 'cubit' && !terisi
      uks.grup.visible = p === 'dua'
      ramal.grup.visible = p === 'tunjuk'
      if (p === 'dua') {
        kejut = Math.max(kejut > 0.55 ? kejut : 0, u)
        uks.detak(kejut, w)
        return uks.label(-0.25, kejut).map((l) => ({ ...l, di: l.di.setY(l.di.y - 0.75) }))
      }
      if (p === 'tunjuk') {
        // Keping yang makin luas menaikkan kapasitasnya.
        taruhAdegan(alat, ramal, { A: 200 + 200 * u, d: 2, V: 200, k: 'udara' }, nyata, waktu)
        return ramal.label
      }
      if (!meja.grup.visible) return []
      const lama = lihat
      lihat = alat.still ? putar : damp(lihat, putar, 14, nyata)
      if (p === 'cubit') seret.detak(nyata, waktu)
      masuk = damp(masuk, terisi ? 1 : 0, 6, nyata)
      const V = p === 'kepal' ? lihat / KAPASITOR.putaran : 1
      meja.detak(V, p === 'telapak' ? d() : p === 'cubit' ? 2 : 4, 'kertas', masuk, lihat, clamp((lihat - lama) / Math.max(nyata, 1e-3), 0, 1.2), 0, nyata, w)
      if (p === 'kepal') return [{ teks: volt(V * KAPASITOR.V), di: v3(POROS.x - 0.3, POROS.y - 0.85, 0.5), ke: [-10, 44] }]
      if (p === 'telapak') return [{ teks: `${tulis(d(), 1)} mm`, di: v3(XK + LEBAR / 2 + 0.05, YK, 0.9), ke: [40, -4] }]
      return terisi ? [] : [{ teks: 'Celah keping', di: CELAH.clone(), ke: [0, 70] }]
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: POROS, r: 1.15, kena: engkol.dipegang() }),
        tekan: engkol.tekan,
        gerak(p) {
          putar += Math.max(0, engkol.gerak(p))
          if (putar >= SEPUTAR) latihan.beres()
        },
        lepas: engkol.lepas,
        maju: () => clamp(putar / SEPUTAR, 0, 1),
        bantu() {
          putar = SEPUTAR
          latihan.beres()
        },
      },
      telapak: {
        bidik: () => ({ di: meja.atas(d()), r: 0.85, kena: geser.dipegang }),
        tekan: geser.tekan,
        gerak: geser.gerak,
        lepas: geser.lepas,
        maju: () => clamp(tempuh / JAUH, 0, 1),
        bantu() {
          tempuh = JAUH
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
