import * as THREE from 'three'
import { MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { BESI } from '../../induksi-magnet/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatLatihan, buatPanggung, buatPutar, bungkus, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatAdegan } from '../adegan.ts'
import { GELAP, JINGGA, balok, buatEnergi, warnaSuhu } from '../benda.ts'
import { carnot } from '../hitung.ts'
import { KLAIM, PUTARAN, SUHU, letakSiklus, ruangIsi } from './aturan.ts'

const { clamp, damp } = THREE.MathUtils
const ribuan = (n: number) => Math.round(n).toLocaleString('id-ID')
/** Poros roda di model mesin pelajaran. */
const POROS = v3(-2.15, -2.05, 0.4)
/** Angka di tiap klaim, dalam ratusan joule, dan bentuk soalnya: masuk, usaha, dibuang. */
const ANGKA = [[8, 2, 6], [8, 8, 0], [8, 5, 5], [10, 4.5, 5.5], [0, 5, 0]] as const

// ================================================================ Bagan aliran energi
const [YP, YD] = [2.75, -2.75]
const [SLOT_P, SLOT_D] = [v3(-0.4, YP, 0.7), v3(-0.4, YD, 0.7)]
const RAK = SUHU.map((_, i) => v3(-3.65, 2.55 - i * 1.7, 0.7))
/** Balok bertuliskan suhu, warnanya mengikuti suhunya. */
function buatSuhu(T: number) {
  const g = new THREE.Group()
  const teks = cetak(`${T} K`, 0.42, T > 700 ? '#ffffff' : undefined)
  teks.position.z = 0.43
  g.add(gambar([[balok(2.1, 1.05, 0.8, 0, 0, 0, 0.16), `#${warnaSuhu(T).getHexString()}`]]), teks)
  return g
}
function buatBagan() {
  const grup = new THREE.Group()
  const gigi = Array.from({ length: 10 }, (_, i): Bagian => [balok(0.42, 0.36, 0.5, 1.22, 0, 0, 0.08).rotateZ((i / 10) * Math.PI * 2), '#8a7fd6'])
  const roda = gambar([...gigi, [cakram(1.14, 0.46).rotateX(Math.PI / 2), '#8a7fd6'], [cakram(0.72, 0.5).rotateX(Math.PI / 2).translate(0, 0, 0.04), '#a79eea'], [cakram(0.26, 0.6).rotateX(Math.PI / 2).translate(0, 0, 0.06), GELAP], [cakram(0.16, 0.6).rotateX(Math.PI / 2).translate(0.5, 0, 0.08), MERAH]])
  roda.position.set(-0.4, 0, 0.2)
  const slot = (y: number, w: string): Bagian[] => [[balok(2.5, 0.16, 0.9, -0.4, y - 0.64, 0, 0.06), w], [balok(0.16, 1.3, 0.9, -1.63, y, 0, 0.06), w], [balok(0.16, 1.3, 0.9, 0.83, y, 0, 0.06), w]]
  grup.add(
    gambar([
      [pipa([v3(-0.4, YP - 0.6), v3(-0.4, 0.2)], 0.3, 12, 12), JINGGA], [pipa([v3(-0.4, -0.2), v3(-0.4, YD + 0.6)], 0.3, 12, 12), '#7cc4ff'], [pipa([v3(0, 0), v3(1.5, 0)], 0.3, 12, 12), '#ffd873'],
      ...slot(YP, '#c94f43'), ...slot(YD, '#2f6fb8'), [balok(3.7, 0.12, 0.7, 3.05, YP - 0.82, 0, 0.05), BESI], [balok(3.7, 0.12, 0.7, 3.05, -0.82, 0, 0.05), BESI], [balok(3.7, 0.12, 0.7, 3.05, YD - 0.82, 0, 0.05), BESI],
    ]),
    roda,
  )
  // Tiga baris: yang masuk, yang menjadi usaha, dan yang dibuang.
  const baris = [[YP, JINGGA], [0, '#fec633'], [YD, '#7cc4ff']].map(([y, w]) =>
    Array.from({ length: 10 }, (_, i) => {
      const b = buatEnergi(w as string, 0.62)
      b.position.set(1.62 + (i % 5) * 0.7, (y as number) - 0.43 + Math.floor(i / 5) * 0.68, 0.1)
      grup.add(b)
      return b
    }),
  )
  const silang = gambar([[balok(2.6, 0.44, 0.3).rotateZ(0.78), '#ea4335'], [balok(2.6, 0.44, 0.3).rotateZ(-0.78), '#ea4335']])
  const centang = gambar([[balok(1, 0.42, 0.3).rotateZ(-0.78).translate(-0.62, -0.28, 0), '#2fbf8f'], [balok(2.1, 0.42, 0.3).rotateZ(0.9).translate(0.35, 0.18, 0), '#2fbf8f']])
  for (const m of [silang, centang]) m.position.set(-0.4, 0, 1)
  grup.add(silang, centang)
  const kini = [0, 0, 0]
  return {
    grup,
    /** `isi` dalam ratusan joule. `cap`: 1 mungkin, -1 mustahil, 0 belum dinilai, sebesar `u`. */
    detak(isi: readonly number[], putar: number, cap: number, u: number, nyata: number, langsung = false) {
      isi.forEach((n, k) => {
        kini[k] = langsung ? n : damp(kini[k], n, 6, nyata)
        baris[k].forEach((b, i) => {
          const s = clamp(kini[k] - i, 0, 1)
          b.scale.setScalar(Math.max(0.001, s))
        })
      })
      roda.rotation.z = -putar
      silang.visible = cap < 0 && u > 0.02
      centang.visible = cap > 0 && u > 0.02
      for (const m of [silang, centang]) m.scale.setScalar(Math.max(0.001, u))
    },
    label: (x: number, [q, w, b]: readonly number[]): Label[] => [
      { teks: `Masuk ${ribuan(q * 100)} J`, di: v3(x + 3.05, YP + 1.02, 0.3), ke: [0, 0], jenis: 'judul' },
      { teks: `Usaha ${ribuan(w * 100)} J`, di: v3(x + 3.05, 1.02, 0.3), ke: [0, 0], jenis: 'judul' },
      { teks: `Dibuang ${ribuan(b * 100)} J`, di: v3(x + 3.05, YD + 1.02, 0.3), ke: [0, 0], jenis: 'judul' },
    ],
  }
}
/** Pembagian terbaik dari 1.000 J untuk dua suhu, dalam ratusan joule. */
const terbaik = (Th: number, Tc: number) => {
  const e = carnot(Tc, Th)
  return [10, 10 * e, 10 * (1 - e)]
}

const [MESIN, BAGAN] = [0, 24]
const KOTAK: Record<number, Kotak> = { [MESIN]: [9, 6.9, 0, 0.15], [BAGAN]: [9.9, 8.3, BAGAN + 0.1, 0.05] }

export function ruangRoda(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [mesin, bagan] = [buatAdegan('mesin'), buatBagan()]
  bagan.grup.position.x = BAGAN
  const geser = (p: THREE.Vector3) => p.clone().setX(p.x + BAGAN)
  const keping = SUHU.map((s, i) => ({ m: bungkus(buatSuhu(s.T)), rumah: geser(RAK[i]) }))
  const duduk = [buatSuhu(900), buatSuhu(280)]
  duduk[0].position.copy(geser(SLOT_P))
  duduk[1].position.copy(geser(SLOT_D))
  const umum = [buatSuhu(600), buatSuhu(300)]
  umum[0].position.copy(duduk[0].position)
  umum[1].position.copy(duduk[1].position)
  let n = 0
  const seret = buatSeret(alat, keping, 1, () => [{ id: 0, di: geser(n ? SLOT_D : SLOT_P) }], (k) => {
    const lama = n
    alat.tindak(SUHU[k].aksi)
    // Yang belum tepat kembali ke raknya. Yang tepat tinggal di tempatnya.
    if (n === lama) seret.kembali(k)
  })
  grup.add(mesin.grup, bagan.grup, ...keping.map((k) => k.m), ...duduk, ...umum)
  const engkol = buatPutar(alat, () => POROS)
  const panggung = buatPanggung(alat, KOTAK, MESIN)
  let [putar, putarTuju, gulir, tunggu, goyang, dorong, hitung] = [0, 0, 0, 0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  const memutar = () => langkah === 'putar' && !tunggu && !panggung.pindah()
  const memilih = () => langkah === 'pasang' && !tunggu && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('roda'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 2 ? KLAIM.length : ke === 2 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      n = ke > 1 ? 2 : ke === 1 ? sudah : 0
      if (l?.id === langkah) return
      if (!mulai) tunggu = { putar: 1.6, pasang: 2.4 }[langkah] ?? 0
      langkah = l?.id ?? ''
      if (ke > 0) putarTuju = PUTARAN
      if (mulai) putar = putarTuju
      panggung.ke(ke > 0 ? BAGAN : MESIN)
      engkol.lepas()
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.4) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)

      if (memutar() && (oto || dorong > 0) && !engkol.dipegang()) putarTuju = Math.min(PUTARAN, putarTuju + nyata * 0.42)
      putar = alat.still ? putarTuju : damp(putar, putarTuju, 12, nyata)
      if (putarTuju >= PUTARAN && PUTARAN - putar < 0.01) {
        putar = PUTARAN
        if (langkah === 'putar') alat.tindak('putar')
      }
      mesin.grup.visible = panggung.tampak(MESIN)
      if (mesin.grup.visible) taruhAdegan(alat, mesin, { m: 'carnot', t: putar >= PUTARAN ? 4 : letakSiklus(putar % 1) }, nyata, waktu)

      const lihat = panggung.tampak(BAGAN)
      bagan.grup.visible = lihat
      const memasang = langkah === 'pasang' || (langkah === 'klaim' && tunggu > 0 && !hitung && !jawab)
      if (memasang && !panggung.pindah()) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = lihat && memasang && !seret.isi[i].habis))
      duduk[0].visible = lihat && memasang && n > 0
      duduk[1].visible = lihat && memasang && n > 1
      const ke = jawab ? jawab.ke : Math.min(hitung, KLAIM.length - 1)
      const abadi = ANGKA[ke][0] === 0
      umum[0].visible = umum[1].visible = lihat && !memasang && !abadi
      const isi = memasang ? (n > 1 ? terbaik(900, 280) : n ? [10, 0, 0] : [0, 0, 0]) : ANGKA[ke]
      const cap = jawab ? (KLAIM[jawab.ke].aksi === 'mungkin' ? 1 : -1) : 0
      const u = jawab ? lunak(clamp(jawab.u * 4, 0, 1)) * (1 - lunak(clamp(jawab.u * 6 - 5, 0, 1))) : 0
      // Mesin yang mungkin berputar lancar. Yang mustahil tersendat.
      gulir += nyata * (memasang ? (n > 1 ? 5 : 0) : cap > 0 ? 5 : cap < 0 ? Math.sin(waktu * 30) * 1.5 : 0) * (alat.still ? 0 : 1)
      if (lihat) {
        bagan.detak(isi, gulir, cap, u, nyata, alat.still)
        bagan.grup.position.x = BAGAN + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.06 : 0)
      }

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === MESIN) label.push(...mesin.label)
      else {
        if (!memasang || n > 1) label.push(...bagan.label(BAGAN, isi))
        else if (n) label.push(bagan.label(BAGAN, isi)[0])
        if (memilih() && n < 2) label.push(seret.pegang ? { teks: 'Lepaskan di sini', di: geser(n ? SLOT_D : SLOT_P), ke: [0, n ? 60 : -60] } : { teks: n ? 'Tempat dingin' : 'Tempat panas', di: geser(n ? SLOT_D : SLOT_P), ke: [0, 0] })
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu) return null
        // Memilih suhunya adalah tugas siswa, jadi yang ditandai tempatnya.
        if (memilih()) return seret.pegang ? seret.bidik() : { di: geser(n ? SLOT_D : SLOT_P), r: 1.1, kena: false }
        return memutar() ? { di: POROS, r: 1.45, kena: engkol.dipegang() } : null
      },
      tekan(p) {
        if (memilih()) seret.tekan(p)
        else if (memutar()) ((oto = false), engkol.tekan(p))
      },
      gerak(p) {
        seret.gerak(p)
        const d = engkol.gerak(p)
        if (d > 0 && memutar()) putarTuju = Math.min(PUTARAN, putarTuju + d)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        engkol.lepas()
      },
      alirkan() {},
      bantu(aksi) {
        if (memilih()) {
          const i = SUHU.findIndex((s) => s.aksi === aksi)
          seret.bantu(i < 0 ? SUHU.findIndex((s) => s.aksi === (n ? 'kabut' : 'bara')) : i)
        } else oto = memutar()
      },
      maju: () => putarTuju / PUTARAN,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
export function latihanRoda(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [mesin, bagan] = [buatAdegan('mesin'), buatBagan()]
  const SEPUTAR = 0.8
  let [putar, lihat, gulir, terisi] = [0, 0, 0, false]
  const bara = bungkus(buatSuhu(900))
  const [panas, dingin] = [buatSuhu(900), buatSuhu(300)]
  panas.position.copy(SLOT_P)
  dingin.position.copy(SLOT_D)
  const seret = buatSeret(alat, [{ m: bara, rumah: RAK[1] }], 1, () => [{ id: 0, di: SLOT_P }], () => {
    terisi = true
    latihan.beres()
  })
  const engkol = buatPutar(alat, () => POROS)
  grup.add(mesin.grup, bagan.grup, bara, panas, dingin)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.9, 8.3, 0, 0.05],
    ganti() {
      ;[putar, lihat, terisi] = [0, 0, false]
      seret.ulang()
      engkol.lepas()
    },
    detak(p, u, nyata, waktu) {
      const memutar = p === 'kepal'
      mesin.grup.visible = memutar
      bagan.grup.visible = dingin.visible = !memutar
      bara.visible = p === 'cubit' && !seret.isi[0].habis
      panas.visible = !memutar && (p !== 'cubit' || terisi)
      if (memutar) {
        lihat = alat.still ? putar : damp(lihat, putar, 12, nyata)
        taruhAdegan(alat, mesin, { m: 'carnot', t: letakSiklus(Math.min(lihat, 0.99)) }, nyata, waktu)
        return []
      }
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        bagan.detak(terisi ? terbaik(900, 300) : [0, 0, 0], 0, 0, 0, nyata)
        return terisi ? [] : [{ teks: 'Tempat panas', di: SLOT_P.clone(), ke: [0, 0] }]
      }
      const bisa = p === 'dua'
      if (!alat.still) gulir += nyata * (bisa ? 5 * u : Math.sin(waktu * 30) * u)
      bagan.detak(bisa ? [10, 4, 6] : [10, 10, 0], gulir, bisa ? 1 : -1, lunak(u), nyata)
      return bagan.label(0, bisa ? [10, 4, 6] : [10, 10, 0])
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: POROS, r: 1.45, kena: engkol.dipegang() }),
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
    },
  })
  return latihan.ruang
}
