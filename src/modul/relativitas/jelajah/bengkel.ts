import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatLatihan, bungkus, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { tulis } from '../../kendali.tsx'
import { buatPohon } from '../../medan-listrik/benda.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { C4, P4, buatLajur } from '../adegan.ts'
import { BESI, CAHAYA, GELAP, KERETA, KERTAS, PERON, balok, buatGulir, buatJamJarum, buatKeretaKota, buatRel, buatWarga } from '../benda.ts'
import { gamma } from '../hitung.ts'
import { DETAK, KOMPONEN, LAMA, MENIT, PASANG_JAM, SETENGAH } from './aturan.ts'
import { DEKAT_TUAS, buatTuas, dariTuas, keTuas } from './benda.ts'
import { kmj } from './gerbong.ts'
import { buatKerja, buatRak, buatSetel, latihAyun, latihSeret, pegangSetel } from './kerangka.ts'

const { clamp } = THREE.MathUtils

// ================================================================ Meja rakit
/** Tinggi cermin bawah dan puncak jamnya, serta tempat sensornya. */
const [Y0, Y1] = [-1.15, 2.35]
const SLOT = [v3(0, Y1, 0.3), v3(1.42, Y0 + 0.12, 0.3)]
const cermin = (arah: 1 | -1): Bagian[] => [[cakram(0.82, 0.12).translate(0, arah * 0.06, 0), '#e4f1fb'], [cakram(0.92, 0.2).translate(0, arah * 0.2, 0), KERETA]]
const BENTUK: Record<string, () => Bagian[]> = {
  cermin: () => cermin(1),
  sensor: () => [
    [balok(0.8, 0.66, 0.5, 0.1, 0, 0, 0.12), '#5d6888'],
    [bola(0.26, -0.3, 0, 0.02, 0.8, 1, 1), '#8fd0ff'],
    [cakram(0.03, 0.4).translate(0.34, 0.5, 0), GELAP],
    [bola(0.1, 0.34, 0.72, 0), KERETA],
  ],
  bandul: () => [
    [pipa([v3(-0.42, -0.5), v3(-0.36, 0.1), v3(0, 0.62), v3(0.36, 0.1), v3(0.42, -0.5)], 0.06, 24, 8), BESI],
    [cakram(0.03, 0.72).translate(0, 0.2, 0.06), GELAP],
    [bola(0.2, 0, -0.18, 0.06), CAHAYA],
  ],
}
const buatKomponen = (a: string) => gambar(BENTUK[a]())
const RAK = KOMPONEN.map((_, i) => v3(-2.75 + i * 2.75, -3.05, 0.6))
const NAMA_RAK: Label[] = KOMPONEN.map((b, i) => ({ teks: b.pendek, di: RAK[i].clone().setY(-3.95), ke: [0, 14], jenis: 'judul' }))
function buatMeja() {
  const grup = new THREE.Group()
  const kilat = gambar([[bola(0.2), CAHAYA], ...[0, 1, 2, 3].map((i): Bagian => [balok(0.62, 0.07, 0.07, 0, 0, 0, 0.02).rotateZ((i / 4) * Math.PI), CAHAYA])])
  const ada = SLOT.map((s) =>
    KOMPONEN.map((x) => {
      const m = buatKomponen(x.aksi)
      m.position.copy(s)
      grup.add(m)
      return m
    }),
  )
  const kosong = SLOT.map((s, i) => {
    const m = gambar([[new THREE.TorusGeometry(i ? 0.52 : 0.8, 0.045, 8, 44), CAHAYA]])
    m.position.copy(s)
    grup.add(m)
    return m
  })
  const angka = buatJamJarum(0.62, KERETA)
  angka.grup.position.set(3.25, 0.9, 0)
  grup.add(
    papan(9.4, 6.1, 0, 0.7, '#ffe9cf', -1.4),
    gambar([
      ...cermin(-1).map(([g, w]): Bagian => [g.translate(0, Y0, 0), w]),
      ...[-1, 1].map((s): Bagian => [cakram(0.06, Y1 - Y0 + 0.9).translate(s * 0.98, (Y0 + Y1) / 2, -0.35), GELAP]),
      [balok(2.3, 0.18, 0.4, 0, Y1 + 0.5, -0.35, 0.06), GELAP],
      [balok(2.6, 0.42, 1.3, 0, Y0 - 0.55, 0, 0.1), '#8a6bd1'],
      [balok(9.2, 0.26, 2, 0, Y0 - 0.88, 0, 0.1), '#d9a066'],
      [balok(8.8, 0.26, 1.4, 0, -3.85, 0.3, 0.1), '#d9a066'],
    ]),
    kilat, angka.grup,
  )
  let [fasa, detak] = [0.12, 0]
  return {
    grup,
    /** Komponen di tempat atas dan di tepi bawah, atau null. */
    detak(atas: string | null, tepi: string | null, nyata: number, diam: boolean): Label[] {
      const dt = diam ? 0 : nyata
      fasa += dt / 1.5
      if (fasa >= 1) {
        fasa %= 1
        if (atas === 'cermin' && tepi === 'sensor') detak++
      }
      const isi = [atas, tepi]
      ada.forEach((s, i) => s.forEach((m, j) => {
        m.visible = KOMPONEN[j].aksi === isi[i]
        m.rotation.z = m.visible && isi[i] === 'bandul' && !diam ? Math.sin(fasa * Math.PI * 2) * 0.12 : 0
      }))
      kosong.forEach((m, i) => (m.visible = !isi[i] && (i === 0 || atas === 'cermin')))
      // Tanpa cermin di atas, kilatnya terus pergi. Sensor menyerapnya di sana.
      const pantul = atas === 'cermin'
      const naik = pantul ? 1 - Math.abs(1 - 2 * fasa) : fasa * 1.55
      const y = Y0 + 0.24 + naik * (Y1 - Y0 - 0.44)
      kilat.position.set(0, y, 0.45)
      kilat.visible = pantul || (atas === 'sensor' ? naik < 1 : true)
      kilat.scale.setScalar(pantul || atas === 'sensor' ? 1 : clamp((1.55 - naik) * 3, 0.01, 1))
      const kena = pantul && tepi === 'sensor' && (fasa < 0.14 || fasa > 0.96)
      ada[1][1].scale.setScalar(kena ? 1.12 : 1)
      angka.grup.visible = pantul && tepi === 'sensor'
      angka.atur(detak * 5)
      return angka.grup.visible ? [{ teks: `${detak} detak`, di: v3(3.25, 1.85, 0), ke: [0, 0], jenis: 'judul' }] : []
    },
  }
}

// ================================================================ Dua lajur: jam di kereta dan jam di peron
/** Rentang tuas lajunya di layar. Ujung kanannya laju cahaya. */
const [XT, YT, ZT] = [3.1, -3.9, 0.5]
const xLaju = (b: number) => -XT + keTuas(b) * XT * 2
function buatUji() {
  const grup = new THREE.Group()
  const [atas, bawah, tuas] = [buatLajur(KERETA, true), buatLajur(PERON, false), buatTuas(-XT, XT, KERETA)]
  atas.grup.position.y = 1.62
  bawah.grup.position.y = -1.62
  tuas.grup.position.set(0, YT, ZT)
  grup.add(atas.grup, bawah.grup, tuas.grup, gambar([[balok(0.24, 0.9, 0.4, XT + 0.28, YT, ZT - 0.05, 0.05), KERETA]]))
  let [n, geser] = [2.3, 2.3 * P4 * C4 * 0.4]
  return {
    grup,
    /** `hitung`: detak jam peron yang ditentukan dari luar, atau null supaya jamnya berjalan sendiri. */
    detak(b: number, hitung: number | null, nyata: number, diam: boolean): Label[] {
      if (hitung === null) {
        if (!diam) {
          n += nyata / P4
          geser += b * C4 * nyata
        }
      } else [n, geser] = [hitung, hitung * P4 * b * C4]
      const g = gamma(b)
      atas.atur(n / g, b, geser)
      bawah.atur(n, 0, 0)
      tuas.ke(xLaju(b))
      const label: Label[] = [
        { teks: 'Jam di kereta', di: v3(-3.1, 2.78, 0), ke: [0, 0], jenis: 'judul' },
        { teks: 'Jam di peron', di: v3(-3.1, -0.46, 0), ke: [0, 0], jenis: 'judul' },
        { teks: `Kereta ${kmj(b)}`, di: v3(xLaju(b), YT - 0.3, ZT + 0.2), ke: [0, 30] },
      ]
      if (hitung === null) label.push({ teks: `Faktor γ ${tulis(g, 2)}`, di: v3(1.2, 2.78, 0), ke: [0, 0], jenis: 'judul' })
      else label.push({ teks: `${Math.floor(n / g + 0.02)} detak`, di: v3(1.35, 2.78, 0), ke: [0, 0], jenis: 'judul' }, { teks: `${Math.floor(n + 0.02)} detak`, di: v3(1.35, -0.46, 0), ke: [0, 0], jenis: 'judul' })
      return label
    },
  }
}

// ================================================================ Dua jam jarum
function buatDuaJam() {
  const grup = new THREE.Group()
  const jam = [KERETA, PERON].map((w, i) => {
    const x = i ? 2.4 : -2.4
    const j = buatJamJarum(1.25, w)
    j.grup.position.set(x + 0.55, 1.35, 0)
    const o = buatWarga(i ? PERON : '#4fb48c')
    o.position.set(x - 1.3, 0.12, 0.1)
    grup.add(j.grup, o, gambar([[balok(4.5, 3.5, 0.16, x, 1.42, -0.5, 0.14), KERTAS], [balok(4.5, 0.2, 0.7, x, 0.02, 0, 0.06), w]]))
    return j
  })
  const YR = -2.7
  const kereta = buatKeretaKota(4.6)
  kereta.grup.position.y = YR
  const rel = buatRel(26)
  rel.grup.position.y = YR
  const dunia = buatGulir(() => {
    const p = buatPohon(0.7)
    p.position.set(0, YR - 0.1, -2)
    return p
  }, 2.9, 9)
  grup.add(kereta.grup, rel.grup, dunia.grup, gambar([[balok(26, 0.7, 3.8, 0, YR - 0.52, -0.9, 0.06), '#9bd08a']]))
  let jauh = 0
  return {
    grup,
    /** `kini`: menit di jam kereta dan jam peron. `teks`: tulisan di bawahnya. */
    detak(kini: [number, number], teks: [string, string], jalan: boolean, nyata: number, diam: boolean): Label[] {
      if (jalan && !diam) jauh += nyata * 3.4
      kereta.putar(jauh)
      rel.gulir(jauh)
      dunia.atur(jauh)
      jam.forEach((j, i) => j.atur(kini[i]))
      return [
        { teks: `Jam kereta: ${teks[0]}`, di: v3(-2.4, -0.42, 0.3), ke: [0, 0], jenis: 'judul' },
        { teks: `Jam peron: ${teks[1]}`, di: v3(2.4, -0.42, 0.3), ke: [0, 0], jenis: 'judul' },
        { teks: jalan ? `Kereta ${kmj(SETENGAH.sasaran)}` : 'Kereta berhenti', di: v3(0.4, YR + 0.5, 0.8), ke: [0, 36] },
      ]
    },
  }
}
const menit = (m: number) => `${tulis(m, 0)}\u00a0menit`

// ================================================================ Panggung
const [MEJA, UJI, JAM] = [0, 24, 48]
const KOTAK_MEJA: Kotak = [9.2, 8.4, 0, -0.35]
const KOTAK_UJI: Kotak = [9.7, 9, 0, -0.98]
const KOTAK: Record<number, Kotak> = { [MEJA]: KOTAK_MEJA, [UJI]: [KOTAK_UJI[0], KOTAK_UJI[1], UJI, KOTAK_UJI[3]], [JAM]: [9.4, 6.7, JAM, 0.05] }

export function ruangBengkel(alat: Alat): Ruang {
  return buatKerja(alat, 'bengkel', { kotak: KOTAK, di: { rakit: MEJA, laju: UJI, jalan: UJI, lama: JAM }, jeda: { rakit: 3, laju: 2.4, jalan: 2.4 } }, (k) => {
    const grup = new THREE.Group()
    const [meja, uji, dua] = [buatMeja(), buatUji(), buatDuaJam()]
    uji.grup.position.x = UJI
    dua.grup.position.x = JAM
    const keping = KOMPONEN.map((x, i) => ({ aksi: x.aksi, m: bungkus(buatKomponen(x.aksi)), rumah: RAK[i].clone() }))
    grup.add(meja.grup, uji.grup, dua.grup, ...keping.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.8, () => SLOT[Math.min(k.sudah, 1)].clone().setZ(0.6), () => PASANG_JAM[Math.min(k.sudah, 1)].aksi)
    const laju = buatSetel(alat, { awal: keTuas(SETENGAH.awal), dari: 0.02, sampai: 0.95, sasaran: keTuas(SETENGAH.sasaran), dekat: DEKAT_TUAS, laju: 0.28, selesai: () => alat.tindak('laju') })
    return {
      grup,
      pegang: { rakit: rak.pegang, laju: pegangSetel(laju, (p) => alat.keBidang(p, ZT).x / (XT * 2), () => v3(UJI + -XT + laju.kini * XT * 2, YT, ZT + 0.2), 0.6) },
      masuk() {
        if (k.mulai && k.lewat('laju')) laju.langsung(keTuas(SETENGAH.sasaran))
      },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        const buka = k.langkah === 'rakit'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        meja.grup.visible = k.tampak(MEJA)
        meja.grup.position.x = MEJA + k.goyang
        const n = coba ? coba.ke : k.lewat('rakit') ? 2 : k.sudah
        const isi = [n > 0 ? 'cermin' : coba ? coba.aksi : null, n > 1 ? 'sensor' : n === 1 && coba ? coba.aksi : null]
        const lm = meja.grup.visible ? meja.detak(isi[0], isi[1], nyata, alat.still) : []

        laju.detak(nyata, k.siap('laju'), k.jalan)
        const u = k.tahan('jalan', nyata)
        uji.grup.visible = k.tampak(UJI)
        const lu = uji.grup.visible ? uji.detak(dariTuas(laju.kini), k.siap('jalan') || k.lewat('jalan') ? u * DETAK : null, nyata, alat.still) : []

        dua.grup.visible = k.tampak(JAM)
        dua.grup.position.x = JAM + k.goyang
        const s = LAMA[k.soal]
        const hasil = MENIT[s.aksi]
        const lain = k.u ? menit(hasil * k.u) : '?'
        const [kini, teks]: [[number, number], [string, string]] = s.jam === 'kereta' ? [[s.menit, hasil * k.u], [menit(s.menit), lain]] : [[hasil * k.u, s.menit], [lain, menit(s.menit)]]
        const ld = dua.grup.visible ? dua.detak(kini, teks, !s.diam, nyata, alat.still) : []

        if (k.panggung === MEJA) return [...lm, ...(buka || coba ? NAMA_RAK : []), ...rak.label(k.siap('rakit'), 'Pasang di sini', k.sudah ? [66, -40] : [0, -54])]
        return geserLabel(k.panggung === UJI ? lu : ld, k.panggung)
      },
    }
  })
}

export function latihanBengkel(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [meja, uji, dua] = [buatMeja(), buatUji(), buatDuaJam()]
  const keping = bungkus(buatKomponen('cermin'))
  grup.add(meja.grup, uji.grup, dua.grup, keping)
  const seret = latihSeret(alat, keping, v3(0, -3.05, 0.6), 0.8, SLOT[0].clone().setZ(0.6), () => latihan.beres())
  const LUAS = 2.3
  const ayun = latihAyun(alat, 'x', LUAS, 6, (x) => v3(x, YT, ZT + 0.2), 0.6, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.7, 9.2, 0, -0.9],
    ganti() {
      seret.ulang()
      ayun.ulang()
    },
    detak(p, u, nyata, waktu) {
      meja.grup.visible = p === 'cubit'
      uji.grup.visible = p === 'tunjuk' || p === 'telapak'
      dua.grup.visible = p === 'dua'
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'cubit') return meja.detak(seret.terisi ? 'cermin' : null, null, nyata, alat.still)
      if (p === 'dua') return dua.detak([5 * u, 10 * u], [menit(5 * u), menit(10 * u)], true, nyata, alat.still)
      if (!uji.grup.visible) return []
      return p === 'tunjuk' ? uji.detak(dariTuas(clamp((ayun.kini + XT) / (XT * 2), 0, 0.95)), null, nyata, alat.still) : uji.detak(SETENGAH.sasaran, u * DETAK, nyata, alat.still)
    },
    pegang: { cubit: seret.pegang, tunjuk: ayun.pegang },
  })
  return latihan.ruang
}
