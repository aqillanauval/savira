import * as THREE from 'three'
import { BIRU } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, v3 } from '../../../scenes/tinta.ts'
import { buatLatihan, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { buatJamJarum } from '../../relativitas/benda.ts'
import { cetak, naik } from '../../sintesis-protein/benda.ts'
import { ANION, GELAP, KARAT, KERTAS, WARNA_ION, WARNA_LARUTAN, WARNA_LOGAM, acak, balok, buatElektron, buatEndapan, buatGelas, buatIon, buatPolos } from '../benda.ts'
import { NASIB } from './aturan.ts'
import { KAYU, buatCincin } from './benda.ts'
import { buatKerja, buatSetel, latihAyun, latihSeret, pegangSetel, type Pegang } from './kerangka.ts'

const { clamp, lerp } = THREE.MathUtils
const h0 = v3(0, 0)

// ================================================================ Gelas dan lempeng seng
/** Tinggi lempengnya saat masih di atas, dan saat tercelup. */
const [ATAS, BAWAH] = [2.75, 0.35]
const N = 12
function buatCelup() {
  const grup = new THREE.Group()
  const gelas = buatGelas(2.05, 3.5, WARNA_LARUTAN.Cu, 0.82)
  gelas.grup.position.y = -3.3
  const lempeng = new THREE.Group()
  const logam = buatPolos([balok(1.35, 3.1, 0.34, 0, -0.6, 0, 0.05)], WARNA_LOGAM.Zn)
  const lapis = buatEndapan(110, 1.35, 1.9, 0.34, WARNA_LOGAM.Cu, 0.11)
  lapis.mesh.position.y = -1.15
  lempeng.add(logam.mesh, lapis.mesh, gambar([[cakram(0.15, 2.9).rotateZ(Math.PI / 2).translate(0, 1.12, 0), KAYU], [balok(0.5, 0.36, 0.5, 0, 1.06, 0, 0.08), GELAP]]))
  const [cu, zn] = [buatIon(WARNA_ION.Cu, 1, N, 0.21), buatIon(WARNA_ION.Zn, 1, N, 0.21)]
  const sisa = buatIon(ANION, -1, 6, 0.18)
  const jam = buatJamJarum(0.78, BIRU)
  jam.grup.position.set(3.35, 1.75, 0)
  grup.add(gelas.grup, lempeng, cu, zn, sisa, jam.grup, gambar([[balok(9.4, 0.28, 2.6, 0, -3.5, 0, 0.1), KAYU]]))
  const asal = Array.from({ length: N }, (_, i) => v3((i % 2 ? 1 : -1) * (0.98 + acak(i) * 0.6), -2.9 + (i / N) * 2.3, 0.35 + acak(i + 30) * 0.75))
  return {
    grup,
    /** `y`: tinggi lempengnya. `u`: sejauh mana reaksinya sudah berjalan. */
    detak(y: number, u: number, waktu: number): Label[] {
      lempeng.position.y = y
      lapis.mesh.visible = u > 0.01
      lapis.atur(u)
      logam.mesh.scale.x = 1 - 0.18 * u
      gelas.warnai(WARNA_LARUTAN.Cu, WARNA_LARUTAN.Zn, u * 0.94)
      asal.forEach((a, i) => {
        const pakai = naik(u, (i / N) * 0.75, (i / N) * 0.75 + 0.22)
        const s = Math.sign(a.x)
        h0.copy(a)
        h0.y += Math.sin(waktu * 1.4 + i) * 0.08
        h0.lerp(v3(s * 0.62, a.y, 0.25), lunak(clamp(pakai * 1.6, 0, 1)))
        taruh(cu, i, h0, 1 - naik(pakai, 0.7, 1))
        h0.set(lerp(s * 0.5, a.x + s * 0.06, naik(pakai, 0.5, 1)), a.y - 0.24 + Math.sin(waktu * 1.2 + i * 2) * 0.08, a.z + 0.1)
        taruh(zn, i, h0, naik(pakai, 0.5, 0.8))
      })
      for (let i = 0; i < 6; i++) taruh(sisa, i, h0.set((i % 2 ? 1 : -1) * (0.9 + acak(i + 9) * 0.7), -2.7 + i * 0.36 + Math.sin(waktu + i * 2) * 0.09, -0.75))
      jam.atur(u * 180)
      const label: Label[] = [{ teks: 'Lempeng seng', di: v3(-0.6, y + 0.45, 0.2), ke: [-92, -6] }]
      if (u < 0.5) label.push({ teks: 'Ion Cu²⁺', di: v3(-1.45, -1.6, 0.8), ke: [-62, 20] })
      else label.push({ teks: 'Tembaga', di: v3(-0.55, y - 1.4, 0.3), ke: [-104, -6] }, { teks: 'Ion Zn²⁺', di: v3(1.4, -2.1, 0.9), ke: [66, 22] })
      return label
    },
  }
}

// ================================================================ Menghitung elektron
const ZN = v3(-2.55, 1.05, 0)
type Penerima = { warna: string; tanda: 1 | -1; nama: string[]; butuh: number; di: THREE.Vector3; r: number }
/** Babak pertama satu Cu²⁺, babak kedua dua Ag⁺. Ion penontonnya selalu ada di belakang. */
const BABAK: Penerima[][] = [
  [{ warna: WARNA_ION.Cu, tanda: 1, nama: ['Cu²⁺', 'Cu⁺', 'Cu'], butuh: 2, di: v3(2.2, 1.4, 0), r: 0.92 }, { warna: ANION, tanda: -1, nama: ['SO₄²⁻'], butuh: 0, di: v3(2.7, -1.2, 0), r: 0.72 }],
  [{ warna: '#93a5c9', tanda: 1, nama: ['Ag⁺', 'Ag'], butuh: 1, di: v3(1.15, 2.05, 0), r: 0.8 }, { warna: '#93a5c9', tanda: 1, nama: ['Ag⁺', 'Ag'], butuh: 1, di: v3(3.05, 0.75, 0), r: 0.8 }, { warna: ANION, tanda: -1, nama: ['NO₃⁻'], butuh: 0, di: v3(1.5, -1.35, 0), r: 0.72 }],
]
const LOGAMNYA = ['#e09a5a', '#eef2fa']
/** Bolanya pipih ke depan, supaya tulisannya tidak bergeser oleh perspektif. */
const PIPIH = 0.4
const RUMAH = [v3(-3.3, 2.25, 0.7), v3(-1.75, 2.25, 0.7)]
const buatElektronBesar = () => gambar([[bola(0.36), '#fec633'], [balok(0.38, 0.11, 0.1, 0, 0, 0.35, 0.03), '#1f1c1d']])
function buatHitung() {
  const grup = new THREE.Group()
  const zn = buatPolos([bola(1.05, 0, 0, 0, 1, 1, PIPIH)], WARNA_LOGAM.Zn)
  zn.mesh.position.copy(ZN)
  const tulisZn = ['Zn', 'Zn⁺', 'Zn²⁺'].map((t) => {
    const m = cetak(t, 0.72)
    m.position.copy(ZN).setZ(1.05 * PIPIH + 0.04)
    grup.add(m)
    return m
  })
  const ion = BABAK.map((b, n) => b.map((x) => {
    const p = buatPolos([bola(x.r, 0, 0, 0, 1, 1, PIPIH)], x.warna)
    p.mesh.position.copy(x.di)
    const nama = x.nama.map((t) => {
      const m = cetak(t, x.r * 0.72)
      m.position.copy(x.di).setZ(x.r * PIPIH + 0.04)
      grup.add(m)
      return m
    })
    grup.add(p.mesh)
    return { ...x, p, nama, jadi: LOGAMNYA[n] }
  }))
  const cincin = buatCincin(1.12)
  grup.add(papan(9.6, 6.9, 0, 0.45, '#f7fbf0', -1.5), zn.mesh, cincin)
  return {
    grup,
    ion,
    /** `babak`: ion yang sedang dilayani. `isi`: elektron yang sudah diterima tiap ion. */
    detak(babak: number, isi: number[], waktu: number): Label[] {
      const beri = isi.reduce((a, b) => a + b, 0)
      zn.campur(WARNA_LOGAM.Zn, WARNA_ION.Zn, beri / 2)
      zn.mesh.scale.setScalar(1 - beri * 0.09)
      tulisZn.forEach((m, i) => (m.visible = i === beri))
      cincin.visible = false
      ion.forEach((b, n) => b.forEach((x, i) => {
        const ada = n === babak
        x.p.mesh.visible = ada
        const k = ada ? isi[i] : 0
        x.nama.forEach((m, j) => (m.visible = ada && j === k))
        if (!ada) return
        if (x.butuh) x.p.campur(x.warna, x.jadi, k / x.butuh)
        const y = x.di.y + Math.sin(waktu * 1.5 + i * 2) * 0.05
        x.p.mesh.position.y = y
        for (const m of x.nama) m.position.y = y
        if (!cincin.visible && x.butuh > k) {
          cincin.visible = true
          cincin.position.set(x.di.x, y, 0.2)
          cincin.scale.setScalar(x.r)
        }
      }))
      return [
        { teks: beri === 2 ? 'Teroksidasi' : 'Atom seng', di: ZN.clone().setY(ZN.y - 0.95), ke: [0, 34] },
        { teks: babak ? 'Ion perak' : 'Ion tembaga', di: BABAK[babak][0].di.clone().setY(BABAK[babak][0].di.y + BABAK[babak][0].r), ke: [0, -24] },
        { teks: 'Ion penonton', di: BABAK[babak].at(-1)!.di.clone().setY(BABAK[babak].at(-1)!.di.y - 0.7), ke: [0, 26] },
      ]
    },
  }
}

// ================================================================ Nasib tiap zat
/** Muatan sebelum dan sesudahnya, dibaca dari rumusnya. */
const muatan = (s: string) => ({ '²⁺': 2, '⁺': 1, '⁻': -1 })[s.match(/²?[⁺⁻]$/)?.[0] ?? ''] ?? 0
const WARNA_ZAT: Record<string, string> = { Zn: WARNA_LOGAM.Zn, 'Zn²⁺': WARNA_ION.Zn, 'Cu²⁺': WARNA_ION.Cu, Cu: '#e09a5a', 'Ag⁺': '#93a5c9', Ag: '#eef2fa', 'NO₃⁻': ANION, Fe: WARNA_LOGAM.Fe, 'Fe²⁺': KARAT }
const xMuatan = (q: number) => q * 1.55 - 0.78
function buatNasib() {
  const grup = new THREE.Group()
  const zat = buatPolos([bola(1.3, 0, 0, 0, 1, 1, PIPIH)], KERTAS)
  zat.mesh.position.set(0, 1.35, 0)
  const nama = NASIB.map((s) => [s.dari, s.ke].map((t) => {
    const m = cetak(t, 0.92)
    m.position.set(0, 1.35, 1.3 * PIPIH + 0.06)
    grup.add(m)
    return m
  }))
  const e = buatElektron(2, 0.32)
  const jarum = gambar([[new THREE.ConeGeometry(0.24, 0.5, 20).rotateX(Math.PI).translate(0, 0.42, 0), '#f66554']])
  for (const q of [-1, 0, 1, 2]) {
    const t = cetak(q > 0 ? `+${q}` : q ? '−1' : '0', 0.44)
    t.position.set(xMuatan(q), -2.55, 0.3)
    grup.add(t)
  }
  grup.add(papan(9.4, 8, 0, 0, '#f7fbf0', -1.6), zat.mesh, e, jarum, gambar([[balok(6.4, 0.12, 0.16, 0, -1.95, 0, 0.04), GELAP], ...[-1, 0, 1, 2].map((q): [THREE.BufferGeometry, string] => [balok(0.1, 0.36, 0.2, xMuatan(q), -1.95, 0, 0.03), GELAP])]))
  return {
    grup,
    detak(i: number, u: number, waktu: number): Label[] {
      const { dari, ke } = NASIB[i]
      const [a, b] = [muatan(dari), muatan(ke)]
      const pindah = b - a
      zat.campur(WARNA_ZAT[dari], WARNA_ZAT[ke], u)
      zat.mesh.scale.setScalar(1 + 0.03 * Math.sin(waktu * 2) - 0.02 * pindah * u)
      nama.forEach((n, j) => n.forEach((m, k) => (m.visible = j === i && k === (u > 0.5 ? 1 : 0))))
      jarum.position.set(xMuatan(lerp(a, b, u)), -1.75, 0.2)
      // Oksidasi: elektronnya keluar. Reduksi: elektronnya masuk.
      for (let j = 0; j < 2; j++) {
        const s = pindah > 0 ? u : 1 - u
        const ada = j < Math.abs(pindah) ? naik(u, 0, 0.08) * (pindah > 0 ? 1 - naik(u, 0.86, 1) : 1 - naik(u, 0.8, 0.95)) : 0
        taruh(e, j, h0.set((j ? 1 : -1) * lerp(0.7, 3.4, s), 1.6 + lerp(0, j ? 0.9 : 0.6, s), 1.4), ada)
      }
      const label: Label[] = [{ teks: 'Muatan', di: v3(-3.2, -1.95, 0.1), ke: [-8, -28] }]
      if (u > 0.55) label.push({ teks: pindah > 0 ? 'Elektron pergi' : pindah < 0 ? 'Elektron masuk' : 'Tidak ada elektron yang pindah', di: v3(0, 3.35, 0), ke: [0, 0], jenis: 'judul' })
      return label
    },
  }
}

// ================================================================ Panggung
const [CELUP, HITUNG, TANYA] = [0, 24, 48]
const KOTAK: Record<number, Kotak> = { [CELUP]: [9.3, 8.4, 0, 0.25], [HITUNG]: [9, 6.2, HITUNG, 0.5], [TANYA]: [8.9, 7.1, TANYA, 0.15] }

export function ruangRedoks(alat: Alat): Ruang {
  return buatKerja(alat, 'redoks', { kotak: KOTAK, di: { celup: CELUP, tunggu: CELUP, elektron: HITUNG, nasib: TANYA }, jeda: { celup: 1.6, tunggu: 2.4, elektron: 2.6 } }, (k) => {
    const grup = new THREE.Group()
    const [celup, hitung, nasib] = [buatCelup(), buatHitung(), buatNasib()]
    hitung.grup.position.x = HITUNG
    nasib.grup.position.x = TANYA
    const keping = RUMAH.map((r) => ({ m: buatElektronBesar(), rumah: r.clone().setX(r.x + HITUNG) }))
    grup.add(celup.grup, hitung.grup, nasib.grup, ...keping.map((x) => x.m))
    const turun = buatSetel(alat, { awal: ATAS, dari: BAWAH, sampai: ATAS, sasaran: BAWAH, dekat: 0.2, laju: 1.7, selesai: () => alat.tindak('celup') })

    // Babaknya berganti sedikit terlambat, supaya ion yang baru netral sempat terlihat.
    let [babak, ganti] = [0, 0]
    let isi = [0, 0, 0]
    const urut = () => hitung.ion[babak].map((x, id) => ({ id, x, penuh: x.butuh <= isi[id] })).sort((a, b) => +a.penuh - +b.penuh)
    const seret = buatSeret(alat, keping, 0.55, () => (ganti ? [] : urut().map(({ id, x }) => ({ id, di: x.di.clone().setX(x.di.x + HITUNG).setZ(0.7) }))), (e, id) => {
      const x = hitung.ion[babak][id]
      if (x.butuh > isi[id]) {
        isi[id]++
        if (isi[0] + isi[1] === 2 && !babak) ganti = 1.9
        alat.tindak('elektron')
        return
      }
      alat.tindak(x.butuh ? 'penuh' : 'penonton')
      seret.kembali(e)
    })
    const pindah: Pegang = {
      bidik: seret.bidik,
      tekan: (p) => void (!ganti && seret.tekan(p)),
      gerak: seret.gerak,
      lepas: seret.lepas,
      maju: () => 0,
      bantu: () => void (!ganti && seret.bantu()),
    }
    return {
      grup,
      pegang: { celup: pegangSetel(turun, (p) => alat.keBidang(p).y, () => v3(0, turun.kini + 1.1, 0.3), 0.7), elektron: pindah },
      masuk() {
        if (!k.mulai) return
        if (k.lewat('celup')) turun.langsung(BAWAH)
        if (k.lewat('elektron')) [babak, isi] = [1, [1, 1, 0]]
        else if (k.langkah === 'elektron') {
          babak = k.sudah > 1 ? 1 : 0
          isi = babak ? [k.sudah - 2, 0, 0] : [k.sudah, 0, 0]
          if (k.sudah % 2) Object.assign(seret.isi[0], { habis: true })
        }
      },
      sibuk: () => ganti > 0,
      detak(nyata, waktu) {
        turun.detak(nyata, k.siap('celup'), k.jalan)
        const u = k.tahan('tunggu', nyata)
        celup.grup.visible = k.tampak(CELUP)
        const lc = celup.grup.visible ? celup.detak(turun.kini, u, waktu) : []

        if (ganti && (ganti -= nyata) <= 0) {
          ;[ganti, babak, isi] = [0, 1, [0, 0, 0]]
          seret.ulang()
        }
        const buka = k.langkah === 'elektron'
        hitung.grup.visible = k.tampak(HITUNG)
        if (buka) seret.detak(nyata, waktu)
        keping.forEach(({ m }, i) => (m.visible = buka && !seret.isi[i].habis))
        const lh = hitung.grup.visible ? hitung.detak(babak, isi, waktu) : []

        nasib.grup.visible = k.tampak(TANYA)
        nasib.grup.position.x = TANYA + k.goyang
        const ln = nasib.grup.visible ? nasib.detak(k.soal, k.u, waktu) : []
        return k.panggung === CELUP ? lc : geserLabel(k.panggung === HITUNG ? lh : ln, k.panggung)
      },
    }
  })
}

export function latihanRedoks(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [celup, hitung, nasib] = [buatCelup(), buatHitung(), buatNasib()]
  const e = buatElektronBesar()
  grup.add(celup.grup, hitung.grup, nasib.grup, e)
  const seret = latihSeret(alat, e, RUMAH[0], 0.55, BABAK[0][0].di.clone().setZ(0.7), () => latihan.beres())
  const ayun = latihAyun(alat, 'y', 1.1, 4.2, (y) => v3(0, y + 2.65, 0.3), 0.7, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.3, 8.4, 0, 0.25],
    ganti() {
      seret.ulang()
      ayun.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      celup.grup.visible = p === 'kepal' || p === 'telapak'
      hitung.grup.visible = p === 'cubit'
      nasib.grup.visible = p === 'tunjuk' || p === 'dua'
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'kepal') return celup.detak(ayun.kini + 1.55, 0, w)
      if (p === 'telapak') return celup.detak(BAWAH, u, w)
      if (p === 'cubit') return hitung.detak(0, [seret.terisi ? 1 : 0, 0], w)
      return nasib.grup.visible ? nasib.detak(p === 'dua' ? 1 : 0, u, w) : []
    },
    pegang: { cubit: seret.pegang, kepal: ayun.pegang },
  })
  return latihan.ruang
}
