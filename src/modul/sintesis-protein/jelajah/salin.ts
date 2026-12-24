import * as THREE from 'three'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, gambar, panah, v3 } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak, pegas } from '../../jelajah/seret.ts'
import { PROMOTOR } from '../adegan.ts'
import { H, WARNA_RNA, buatBasa, buatDna, buatPolimerase, buatRna, type Basa } from '../benda.ts'
import { INSULIN, keRna } from '../hitung.ts'
import { BASA_RAK, BEDA, CETAKAN, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const GEN = INSULIN.slice(0, 15)
const M = PROMOTOR.length
/** Letak mesinnya: menempel di promotor, menyusun basa ke-n, dan di ujung gen. */
const kepalaDi = (n: number) => M + 1 + Math.min(n, GEN.length - 1)

/** Gen di atas meja: DNA, papan promotornya, RNA yang sedang disusun, dan mesin penyalinnya. */
function buatMeja() {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  const dna = buatDna(PROMOTOR + GEN + 'AAC')
  const rna = buatRna(keRna(GEN), -1)
  const pol = buatPolimerase()
  const papan = gambar([[new THREE.CapsuleGeometry(0.13, H * 5.6, 5, 12).rotateZ(Math.PI / 2), KUNING]])
  papan.position.set((dna.x(2) + dna.x(7)) / 2, 1.2, 0)
  isi.add(dna.grup, rna.grup, papan)
  grup.add(isi, pol.grup)
  const lurus = v3(0, 0)
  return {
    grup,
    isi,
    pol: pol.grup,
    dna,
    rna,
    papan,
    /** Letak mesinnya di ruang untuk kepala baca `k`. */
    letakPol: (k: number, p: THREE.Vector3) => p.set(isi.position.x + dna.x(k - 1.6), 0, 0),
    /** Tempat basa RNA ke-n. */
    letakBasa: (n: number, p: THREE.Vector3) => p.set(isi.position.x + dna.x(M + n), 0.07, 0.05),
    /** `k`: kepala bacanya. `buka`: seberapa terbuka. `panjang`: banyaknya basa RNA. `pergi`: 1 kalau semuanya sudah lepas. */
    detak(k: number, buka: number, panjang: number, pergi: number, waktu: number) {
      const b = buka * (1 - pergi)
      dna.bentuk(
        (i) => {
          const d = i - k + 1.6
          return Math.sign(d) * Math.max(0, Math.abs(d) - lerp(1.2, 3.1, b)) * 0.52
        },
        (i) => 0.62 * b * Math.exp(-(((i - k + 1.6) / 2.7) ** 4)),
      )
      rna.bentuk((j, p) => {
        const d = k - (M + j) - 0.5
        const e = Math.max(0, d - 4)
        p.set(dna.x(k - 0.5 - Math.min(d, 4)) - 0.37 * e, 0.07 + 1.75 * (1 - Math.exp(-0.42 * e)) + Math.sin(e * 0.8 + waktu * 1.2) * 0.06 * Math.min(1, e), 0.05 + Math.min(1, e * 0.9) * 0.95)
        p.lerp(lurus.set(dna.x(M + 1 + j) - 0.6, 1.75 + Math.sin(j * 0.8 + waktu) * 0.1, 0.6), pergi)
        return (1 - pergi) * Math.min(1, e) * -0.5
      }, panjang)
    },
  }
}
type Meja = ReturnType<typeof buatMeja>

/** Basa RNA lepas, dengan sepotong tulang punggung di pangkalnya. */
function basaLepas(b: Basa) {
  const x = buatBasa(b, -1)
  x.m.scale.setScalar(1.3)
  x.m.position.y = 0.32
  const g = bungkus(x.m)
  g.add(gambar([[bola(0.19, 0, 0.36, 0), b === 'T' ? '#d9483a' : WARNA_RNA]]))
  return g
}
const Z_RAK = 1.3
const rumahBasa = (i: number, n: number) => v3((i - (n - 1) / 2) * 1.12, -2.35, Z_RAK)
function buatRak(alat: Alat, basa: readonly Basa[], tempat: () => THREE.Vector3, pasang: (i: number) => void) {
  const keping = basa.map((b, i) => ({ m: basaLepas(b), rumah: rumahBasa(i, basa.length) }))
  return { keping, seret: buatSeret(alat, keping, 0.42, () => [{ id: 0, di: tempat() }], pasang) }
}
const tempelRak = (di: THREE.Vector3) => di.setZ(Z_RAK)

/** DNA dan RNA berdiri berdampingan, untuk soal perbandingannya. */
function buatBanding(alat: Alat) {
  const grup = new THREE.Group()
  const dna = buatDna('ATGGCCCTG', 0.13)
  const rna = buatRna(keRna('ATGGCCCTG'), 1, WARNA_RNA, 0.13)
  const kiri = bungkus(rna.grup)
  const kanan = bungkus(dna.grup)
  rna.grup.rotation.z = dna.grup.rotation.z = Math.PI / 2
  // Hurufnya tetap tegak walau untainya berdiri.
  for (const b of [...rna.basa, ...dna.atas, ...dna.bawah]) b.h.rotation.z = -Math.PI / 2
  kiri.position.x = -2
  kanan.position.x = 2
  grup.add(kiri, kanan)
  return {
    grup,
    /** `siapa`: yang sedang menjawab, `u`: 0 sampai 1. */
    detak(siapa: string, u: number, goyang: number, waktu: number) {
      const w = alat.still ? 0 : waktu
      dna.bentuk((i) => (i - 4) * 0.55 + w * 0.7, () => 0)
      rna.bentuk((i, p) => {
        p.set((i - 4) * H, Math.sin(i * 0.8 + w * 1.4) * 0.16 - 0.1, 0)
        return Math.cos(i * 0.8 + w * 1.4) * 0.2
      })
      const pantul = Math.sin(Math.min(1, u * 1.6) * Math.PI)
      for (const [g, nama] of [[kiri, 'RNA'], [kanan, 'DNA']] as const) {
        const kini = siapa === nama ? pantul : 0
        g.scale.setScalar(1.12 + kini * 0.22)
        g.position.y = kini * 0.35
        g.rotation.z = alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.06
      }
    },
  }
}

// ================================================================ 2. Meja salin
const [MEJA, DEKAT, TARIK, BANDING] = [0, 0.01, 0.02, 22]
const KOTAK: Record<number, Kotak> = { [MEJA]: [8, 6.4, 0.2, 0.75], [DEKAT]: [6.6, 6, DEKAT, -0.55], [TARIK]: [8.6, 6.2, TARIK, 0.45], [BANDING]: [7.4, 6.6, BANDING, 0.1] }
const DARAT = M - 3.9
const RUMAH_POL = v3(2.3, 2.1, 0.3)

export function ruangSalin(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const meja: Meja = buatMeja()
  const banding = buatBanding(alat)
  banding.grup.position.x = BANDING
  const arah = panah(1.2, KUNING, 0.09)
  const [slot, promotor, tujuPol] = [v3(0, 0), v3(0, 0), v3(0, 0)]
  let [n, buka, bukaTuju, k, panjang, pergi, maju, tunggu, goyang, dorong, hitung] = [0, 0, 0, DARAT, 0, 0, 0, 0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto, ditolak] = [true, false, -1]
  let pegang: number | null = null
  const { keping, seret } = buatRak(alat, BASA_RAK, () => tempelRak(meja.letakBasa(n, slot)), (i) => {
    const lama = n
    ditolak = i
    alat.tindak(BASA_RAK[i])
    // Persediaan basanya tidak habis. Yang tidak cocok kembali ke rumahnya sendiri.
    seret.kembali(i, n !== lama)
  })
  const daratan = buatSeret(alat, [{ m: meja.pol, rumah: RUMAH_POL }], 1.1, () => [{ id: 0, di: meja.letakPol(DARAT, promotor).setZ(0.3) }], () => {
    meja.pol.visible = true
    alat.tindak('mendarat')
  })
  grup.add(meja.grup, banding.grup, arah, ...keping.map((x) => x.m))
  const panggung = buatPanggung(alat, KOTAK, MEJA)
  const menarik = () => langkah === 'tarik' && !tunggu && maju < 1
  /** Jarak yang harus ditempuh mesinnya sampai ujung gen. */
  const JARAK = meja.dna.x(kepalaDi(99)) - meja.dna.x(kepalaDi(CETAKAN.length))
  /** Meja digeser supaya bagian yang dikerjakan berada di tengah. */
  const geserMeja = () => (langkah === 'mendarat' ? -meja.papan.position.x - 2 : langkah === 'buka' ? -meja.dna.x(kepalaDi(0) - 1.6) : langkah === 'pasang' ? -meja.dna.x(M + n) : -(meja.dna.x(kepalaDi(CETAKAN.length) - 1.6) + meja.dna.x(kepalaDi(99) - 1.6)) / 2)

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('salin'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 4 ? BEDA.length : ke === 4 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      n = ke > 2 ? CETAKAN.length : ke === 2 ? sudah : 0
      if (l?.id === langkah) return
      if (!mulai) tunggu = { mendarat: 0.4, buka: 0.5, pasang: 0.7, tarik: 2.4 }[langkah] ?? 0
      langkah = l?.id ?? ''
      panggung.ke(ke > 3 ? BANDING : ke > 2 ? TARIK : ke > 1 ? DEKAT : MEJA)
      if (ke > 1) bukaTuju = 1
      if (ke > 3) maju = 1
      pegang = null
      oto = false
      if (mulai) {
        meja.isi.position.x = geserMeja()
        ;[buka, k, panjang, pergi] = [bukaTuju, ke ? kepalaDi(ke > 3 ? 99 : n) : DARAT, ke > 3 ? GEN.length : n, ke > 3 ? 1 : 0]
      }
      mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 1.7) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))

      if (menarik() && (oto || dorong > 0)) maju = Math.min(1, maju + nyata * 0.34)
      const sudahLepas = langkah === 'beda' || !langkah
      buka = kejar(buka, bukaTuju, 7)
      const panjangTuju = langkah === 'tarik' || sudahLepas ? lerp(CETAKAN.length, GEN.length, maju) : n
      panjang = kejar(panjang, panjangTuju, langkah === 'tarik' ? 7 : 12)
      k = kejar(k, langkah === 'mendarat' ? DARAT : kepalaDi(langkah === 'pasang' ? n : panjangTuju), 6)
      pergi = kejar(pergi, sudahLepas ? 1 : 0, 2.6)
      if (langkah === 'tarik' && !tunggu && maju >= 1 && panjang > GEN.length - 0.4) alat.tindak('tarik')
      if (!(tunggu > 0 && langkah === 'pasang')) meja.isi.position.x = kejar(meja.isi.position.x, geserMeja(), 5)

      meja.grup.visible = panggung.tampak(MEJA)
      if (langkah === 'mendarat') daratan.detak(nyata, waktu)
      else {
        meja.letakPol(k, tujuPol)
        meja.pol.position.set(tujuPol.x + pergi * 1.2, pergi * 3.1, kejar(meja.pol.position.z, 0, 8))
        meja.pol.scale.setScalar(1 - pergi * 0.45)
        meja.pol.visible = pergi < 0.98
      }
      if (meja.grup.visible) meja.detak(k, buka, panjang, pergi, waktu)
      meja.papan.position.y = 1.2 + (langkah === 'mendarat' && !alat.still ? Math.sin(waktu * 3) * 0.06 : 0)

      const memasang = langkah === 'pasang' && !tunggu
      if (memasang) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => {
        m.visible = memasang && !seret.isi[i].habis
        if (goyang && i === ditolak && !alat.still) m.position.x += Math.sin(goyang * 26) * goyang * 0.05
      })
      arah.visible = menarik() && pegang === null && !oto
      arah.position.set(meja.pol.position.x + 2.1 + (alat.still ? 0 : Math.sin(waktu * 4) * 0.12), 1.5, 1.2)

      banding.grup.visible = panggung.tampak(BANDING)
      if (banding.grup.visible) banding.detak(jawab ? BEDA[jawab.ke].aksi : '', jawab ? jawab.u : 0, langkah === 'beda' ? goyang : 0, waktu)

      const label: Label[] = []
      const di = (x: number, y: number, z = 0.3) => v3(x + meja.isi.position.x, y, z)
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === BANDING) label.push({ teks: 'RNA, satu untai', di: v3(BANDING - 2, -2.85), ke: [0, 0], jenis: 'judul' }, { teks: 'DNA, dua untai', di: v3(BANDING + 2, -2.85), ke: [0, 0], jenis: 'judul' })
      else if (langkah === 'mendarat') label.push({ teks: 'Promotor', di: di(meja.papan.position.x, 1.3), ke: [-70, -58] }, { teks: 'RNA polimerase', di: meja.pol.position.clone().add(v3(-1.1, 0.7, 0.4)), ke: [-62, -34] })
      else if (langkah === 'buka') label.push({ teks: 'Untai pengode', di: di(meja.dna.x(k + 2.4), 0.62 + buka * 0.3), ke: [60, -70] }, { teks: 'Untai cetakan', di: di(meja.dna.x(k + 2), -0.62 - buka * 0.4), ke: [60, 76] })
      else if (langkah === 'pasang') {
        label.push({ teks: 'Untai cetakan', di: di(meja.dna.x(M + n + 2), -1.2), ke: [64, 34] })
        if (seret.pegang) label.push({ teks: 'Lepaskan di sini', di: meja.letakBasa(n, slot).clone(), ke: [0, -130] })
        else if (n) label.push({ teks: 'RNA', di: di(meja.dna.x(M) - 0.15, 0.1), ke: [-46, -70] })
      } else if (pergi > 0.4) label.push({ teks: 'RNA lepas', di: di(meja.dna.x(M + 4), 1.8, 0.7), ke: [-10, -52] }, { teks: 'DNA menutup lagi', di: di(meja.dna.x(M + 9), -0.62), ke: [30, 70] })
      else label.push({ teks: 'RNA', di: di(meja.rna.basa[0].m.position.x, meja.rna.basa[0].m.position.y, 1), ke: [-20, -44] }, { teks: 'Ujung gen', di: di(meja.dna.x(M + GEN.length - 0.5), -0.62), ke: [20, 74] })
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (tunggu || jawab) return null
        if (langkah === 'mendarat') return daratan.bidik()
        // Lingkarannya menandai tempat kosongnya, bukan basanya. Memilih basa adalah tugas siswa.
        if (langkah === 'pasang') return seret.pegang ? seret.bidik() : { di: meja.letakBasa(n, slot), r: 0.42, kena: false }
        return menarik() ? { di: meja.pol.position, r: 1.25, kena: pegang !== null } : null
      },
      tekan(p) {
        if (tunggu) return
        if (langkah === 'mendarat') daratan.tekan(p)
        else if (langkah === 'pasang') seret.tekan(p)
        else if (menarik()) ((oto = false), (pegang = alat.keBidang(p).x - maju * JARAK))
      },
      gerak(p) {
        daratan.gerak(p)
        seret.gerak(p)
        // Mesinnya tidak pernah mundur, jadi basa yang sudah tersusun tidak hilang.
        if (pegang !== null && menarik()) maju = clamp((alat.keBidang(p).x - pegang) / JARAK, maju, 1)
      },
      lepas(p, ketuk) {
        if (langkah === 'mendarat') daratan.lepas(p, ketuk)
        seret.lepas(p, ketuk)
        pegang = null
      },
      alirkan: (u) => void (langkah === 'buka' && (bukaTuju = u)),
      bantu(aksi) {
        if (tunggu) return
        if (langkah === 'mendarat') daratan.bantu()
        else if (langkah === 'pasang') seret.bantu(Math.max(0, (BASA_RAK as readonly string[]).indexOf(aksi)))
        else oto = menarik()
      },
      maju: () => maju,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.5, 3.4]
export function latihanSalin(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const meja = buatMeja()
  const banding = buatBanding(alat)
  const slot = v3(0, 0)
  let [terisi, tempuh] = [0, 0]
  const { keping, seret } = buatRak(alat, ['A'], () => tempelRak(meja.letakBasa(0, slot)), () => {
    terisi = 1
    latihan.beres()
  })
  const kenop = buatAyunan(alat, 'x', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  grup.add(meja.grup, banding.grup, keping[0].m)
  const tengah = kepalaDi(0)
  meja.isi.position.x = -meja.dna.x(tengah - 1.6)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [7.4, 6.6, 0, -0.55],
    ganti() {
      ;[terisi, tempuh] = [0, 0]
      seret.ulang()
      kenop.lepas()
    },
    detak(p, u, nyata, waktu) {
      const dua = p === 'tunjuk'
      banding.grup.visible = dua
      meja.grup.visible = !dua
      keping[0].m.visible = p === 'cubit' && !seret.isi[0].habis
      if (dua) {
        banding.detak('RNA', u * 0.6, 0, waktu)
        return [{ teks: 'RNA, satu untai', di: v3(-2, -2.85), ke: [0, 0], jenis: 'judul' }, { teks: 'DNA, dua untai', di: v3(2, -2.85), ke: [0, 0], jenis: 'judul' }]
      }
      const k = tengah + (p === 'kepal' ? kenop.kini / H : 0)
      const buka = p === 'dua' ? lunak(u) : 1
      if (p === 'cubit') seret.detak(nyata, waktu)
      meja.detak(k, buka, terisi, 0, waktu)
      meja.letakPol(k, meja.pol.position)
      if (p === 'jempol') meja.pol.scale.setScalar(1 + 0.1 * pegas(u))
      return p === 'dua' ? [{ teks: 'Untai pengode', di: v3(1.5, 0.62 + buka * 0.3), ke: [50, -60] }, { teks: 'Untai cetakan', di: v3(1.4, -0.62 - buka * 0.4), ke: [50, 66] }] : [{ teks: 'RNA polimerase', di: meja.pol.position.clone().add(v3(-1, 1, 0.4)), ke: [-40, -46] }]
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: meja.pol.position, r: 1.25, kena: kenop.dipegang }),
        tekan: kenop.tekan,
        gerak: kenop.gerak,
        lepas: kenop.lepas,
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
