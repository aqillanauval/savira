import * as THREE from 'three'
import { MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, gambar, panah, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak, pegas } from '../../jelajah/seret.ts'
import { buatBaris, potongan, xHuruf } from '../adegan.ts'
import { H, WARNA_RNA, buatAsam, buatBasa, buatSabit, buatSelMerah, cetak, type Basa } from '../benda.ts'
import { asam, type Mutasi } from '../hitung.ts'
import { KASUS, PERBAIKAN, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const [Y_ATAS, Y_BAWAH] = [1.25, -2.1]
/** Huruf tengah kodon GAG, tempat mutasi sel sabit terjadi. */
const LUBANG = 4
/** Huruf yang berubah di tiap jenis mutasi. */
const TITIK: Record<Mutasi, number> = { normal: 4, senyap: 5, ganti: 4, henti: 3, geser: 4 }
const NAMA: Record<Mutasi, string> = { normal: 'Glu lagi', senyap: 'Mutasi senyap', ganti: 'Ganti makna', henti: 'Mutasi henti', geser: 'Geser bingkai' }

/** Pesan normal di atas, pesan yang berubah di bawah. Hasil bacanya baru dibuka setelah siswa menjawab. */
function buatBanding() {
  const grup = new THREE.Group()
  const [atas, bawah] = [buatBaris(Y_ATAS), buatBaris(Y_BAWAH)]
  const tunjuk = panah(0.62, MERAH, 0.075)
  tunjuk.rotation.z = Math.PI / 2
  const tanya = Array.from({ length: 5 }, (_, k) => {
    const c = cetak('?', 0.72, '#8f86a8')
    c.position.set(xHuruf(k * 3 + 1), Y_BAWAH + 1.6, 0.05)
    return c
  })
  // Asam amino percobaan, untuk huruf yang ditaruh siswa di kodon yang kosong.
  const uji = Object.fromEntries(PERBAIKAN.map((b) => [b, { asam: buatAsam(asam(`G${b}G`), 0.4), huruf: buatBasa(b, 1).m }]))
  for (const { asam: a, huruf } of Object.values(uji)) {
    a.position.set(xHuruf(LUBANG), Y_BAWAH + 1.6, 0.05)
    huruf.position.set(xHuruf(LUBANG), Y_BAWAH, 0)
    grup.add(a, huruf)
  }
  grup.add(atas.g, bawah.g, tunjuk, ...tanya)
  let jenis = 'normal'
  return {
    grup,
    /** `u`: sejauh mana hasil bacanya dibuka. `isi`: huruf di kodon yang kosong, `''` kalau kosong, `null` kalau tidak ada lubang. */
    detak(m: Mutasi, u: number, isi: string | null, waktu: number) {
      const asal = isi === null ? m : 'normal'
      if (asal !== jenis) bawah.susun(potongan((jenis = asal) as Mutasi))
      const rapat = lunak(clamp(u / 0.35, 0, 1))
      atas.rna.bentuk((i, p) => (p.set(xHuruf(i), 0, 0), 0))
      bawah.rna.bentuk((i, p) => (p.set(xHuruf(i) + (m === 'geser' && isi === null && i >= LUBANG ? (1 - rapat) * H * 1.15 : 0), 0, 0), 0))
      bawah.rna.basa[LUBANG].m.visible = isi === null
      const buka = (k: number) => clamp((u - 0.3 - k * 0.1) / 0.16, 0, 1)
      const urut = bawah.isi()
      urut.forEach((o, k) => {
        const s = buka(k)
        o.visible = s > 0.02 && !(isi !== null && k === 1)
        o.scale.setScalar(Math.max(0.01, pegas(s)))
      })
      bawah.henti.visible = urut.length < 5 && buka(urut.length) > 0.02
      bawah.henti.scale.setScalar(Math.max(0.01, pegas(buka(urut.length))))
      bawah.tali.visible = urut.length > 1 && u > 0.9 && isi !== ''
      // Kartu dan tanda tanyanya tetap lima sampai siswa menjawab, supaya panjang proteinnya tidak ketahuan.
      bawah.alas.forEach((a, k) => (a.visible = k <= urut.length || buka(k) < 0.02))
      tanya.forEach((c, k) => {
        c.visible = isi === null ? buka(k) < 0.02 : k === 1 && isi === ''
        c.position.y = Y_BAWAH + 1.6 + Math.sin(waktu * 2 + k * 0.7) * 0.05
      })
      for (const [b, x] of Object.entries(uji)) x.asam.visible = x.huruf.visible = b === isi
      const titik = TITIK[m]
      tunjuk.visible = m !== 'normal' && isi === null
      tunjuk.position.set(xHuruf(titik) - (m === 'geser' ? H * 0.5 * rapat : 0), Y_BAWAH - 0.85 + Math.sin(waktu * 3) * 0.05, 0.1)
      if (m !== 'normal' && m !== 'geser' && isi === null) bawah.rna.basa[titik].m.scale.setScalar(1 + 0.12 * (1 - rapat) * (0.5 + 0.5 * Math.sin(waktu * 4)))
    },
  }
}

const [Y_RAK, Z_RAK] = [-4.35, 0.6]
function buatRak(alat: Alat, huruf: readonly Basa[], pasang: (i: number) => void) {
  const keping = huruf.map((b, i) => {
    const m = buatBasa(b, 1).m
    m.scale.setScalar(1.25)
    m.position.y = -0.38
    const g = bungkus(m)
    g.add(gambar([[bola(0.17, 0, -0.42, 0), WARNA_RNA]]))
    return { m: g, rumah: v3((i - (huruf.length - 1) / 2) * 1.25, Y_RAK, Z_RAK) }
  })
  return { keping, seret: buatSeret(alat, keping, 0.45, () => [{ id: 0, di: v3(xHuruf(LUBANG), Y_BAWAH + 0.38, Z_RAK) }], pasang) }
}

/** Pembuluh darah yang menyempit di tengah, tempat sel sabit tersangkut. */
function buatPembuluh() {
  const grup = new THREE.Group()
  const lebar = (x: number) => 2.15 - 1.05 * Math.exp(-((x / 1.5) ** 2))
  grup.add(gambar([1, -1].map((s): Bagian => [pipa(Array.from({ length: 53 }, (_, i) => v3(-13 + i * 0.5, s * (lebar(-13 + i * 0.5) + 0.25), -0.5)), 0.27, 240, 10), '#ffb3a8'])))
  const N = 9
  const sel = Array.from({ length: N }, (_, i) => {
    const [sabit, bulat] = [buatSabit(), buatSelMerah()]
    grup.add(sabit, bulat)
    // Yang paling depan sudah terjepit di bagian sempit. Yang lain mengantre di belakangnya.
    return { sabit, bulat, x: [-0.15, -1.15, -1.75, -2.55, -2.9, -3.75, -4.1, -4.9, -5.3][i], jalur: [0.1, -0.75, 0.8, -0.35, 0.75, -0.8, 0.35, -0.5, 0.6][i], laju: 0.85 + ((i * 0.37) % 1) * 0.45, putar: i * 1.3 }
  })
  let jalan = 0
  return {
    grup,
    ulang: () => void (jalan = 0),
    /** Letak sel yang paling dekat dengan `x`, untuk labelnya. */
    dekat: (x: number) => sel.map((c) => c.sabit.position).reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)),
    /** `u`: bagian sel yang sudah bulat lagi. */
    detak(u: number, nyata: number, waktu: number) {
      jalan += nyata * 1.7 * u ** 1.5
      sel.forEach((c, i) => {
        const jadi = lunak(clamp(u * 1.5 - (i / N) * 0.5, 0, 1))
        const x = ((((c.x + 6 + jalan * c.laju) % 12) + 12) % 12) - 6
        const longgar = Math.max(0.12, lebar(x) - 0.72)
        const y = c.jalur * longgar + Math.sin(waktu * 0.9 + i) * 0.05
        const gemetar = (1 - u) * Math.sin(waktu * 7 + i * 2) * 0.02
        const [s1, s2] = [0.72 * (1 - clamp(jadi / 0.6, 0, 1)) + 0.01, pegas(clamp((jadi - 0.4) / 0.6, 0, 1)) + 0.01]
        c.sabit.visible = s1 > 0.02
        c.bulat.visible = jadi > 0.4
        c.sabit.position.set(x + gemetar, y, (i % 3) * 0.3 - 0.3)
        c.bulat.position.copy(c.sabit.position)
        c.sabit.scale.set(s1, s1, 0.5)
        c.sabit.rotation.z = c.putar + jalan * 0.3
        // Sel yang bulat bisa memipih saat lewat di bagian sempit.
        const pipih = clamp((lebar(x) - 1.1) / 1.05, 0, 1)
        c.bulat.scale.set(lerp(0.82, 0.68, pipih) * s2, lerp(0.5, 0.68, pipih) * s2, 0.68 * s2)
        c.bulat.rotation.set(0.35 * pipih, -0.4 * pipih, Math.sin(waktu * 0.6 + i) * 0.2 * pipih)
      })
    },
  }
}

// ================================================================ 6. Klinik gen
const [TEBAK, BAIKI, DARAH] = [0, 0.01, 24]
const KOTAK: Record<number, Kotak> = { [TEBAK]: [7.9, 6.8, 0, 0.05], [BAIKI]: [7.9, 8.5, BAIKI, -0.95], [DARAH]: [8.4, 6, DARAH, 0] }

export function ruangKlinik(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const banding = buatBanding()
  const darah = buatPembuluh()
  darah.grup.position.x = DARAH
  let langkah = ''
  let [hitung, tunggu, goyang, u, lancar, selesai] = [0, 0, 0, 0, 0, false]
  let jawab: { u: number; ke: number } | null = null
  /** Huruf yang baru saja ditaruh dan masih diperlihatkan akibatnya. */
  let coba: { i: number; sisa: number } | null = null
  let terisi = ''
  let mulai = true
  const { keping, seret } = buatRak(alat, PERBAIKAN, (i) => {
    coba = { i, sisa: 1.5 }
    alat.tindak(PERBAIKAN[i])
  })
  grup.add(banding.grup, darah.grup, ...keping.map((k) => k.m))
  const panggung = buatPanggung(alat, KOTAK, TEBAK)
  const memperbaiki = () => langkah === 'perbaiki' && !tunggu && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const k = langkahKini(ruangIsi('klinik'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = k.ke > 0 ? KASUS.length : k.sudah
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      u = 0
      if (k.langkah?.id === langkah) return
      if (!mulai) tunggu = { tebak: 0, perbaiki: 2.2, alirkan: 2 }[langkah] ?? 0
      langkah = k.langkah?.id ?? ''
      if (k.ke > 1) terisi = 'A'
      selesai = k.ke > 2
      if (mulai && selesai) lancar = 1
      panggung.ke(k.ke > 1 ? DARAH : k.ke > 0 ? BAIKI : TEBAK)
      mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang] = [tunggu - nyata, goyang - nyata * 2].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 3) >= 1) jawab = null
      if (coba && (coba.sisa -= nyata) <= 0) {
        if (!terisi) seret.kembali(coba.i)
        coba = null
      }
      panggung.detak(nyata, !jawab && !tunggu)
      const w = alat.still ? 0 : waktu

      const baiki = langkah !== 'tebak' && !jawab
      const nomor = jawab ? jawab.ke : Math.min(hitung, KASUS.length - 1)
      const kasus = KASUS[nomor].jenis
      const buka = jawab ? (alat.still ? 1 : Math.min(1, jawab.u * 1.6)) : 0
      banding.grup.visible = panggung.tampak(TEBAK)
      if (banding.grup.visible) {
        const huruf = terisi || (coba ? PERBAIKAN[coba.i] : '')
        banding.detak(baiki ? 'ganti' : kasus, baiki ? 1 : buka, baiki ? huruf : null, w)
        banding.grup.position.x = goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.08 : 0
      }
      const boleh = memperbaiki()
      if (boleh) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = boleh && !seret.isi[i].habis))

      darah.grup.visible = panggung.tampak(DARAH)
      lancar = alat.still ? (selesai ? 1 : u) : damp(lancar, selesai ? 1 : langkah === 'alirkan' ? u : 0, 5, nyata)
      if (darah.grup.visible) darah.detak(lancar, alat.still ? 0 : nyata, w)

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === DARAH) {
        label.push({ teks: lancar > 0.7 ? 'Sel bulat dan lentur' : 'Sel sabit tersangkut', di: darah.dekat(-1.2).clone().add(v3(DARAH, 0.2, 0.4)), ke: [10, -104] }, { teks: 'Bagian yang sempit', di: v3(DARAH, -1.35), ke: [40, 64] })
      } else {
        label.push({ teks: 'Normal', di: v3(xHuruf(1), Y_ATAS - 0.18), ke: [-8, 40] })
        if (baiki) {
          if (seret.pegang) label.push({ teks: 'Lepaskan di sini', di: v3(xHuruf(LUBANG), Y_BAWAH + 0.6, 0.3), ke: [110, -20] })
          else if (terisi) label.push({ teks: NAMA.normal, di: v3(xHuruf(LUBANG), Y_BAWAH + 1.9, 0.3), ke: [80, -30], jenis: 'gen' })
          else label.push({ teks: 'Kodon G_G', di: v3(xHuruf(LUBANG), Y_BAWAH - 0.15, 0.3), ke: [96, 34] })
        } else if (jawab && buka > 0.85) label.push({ teks: NAMA[kasus], di: v3(xHuruf(TITIK[kasus]) + 0.12, Y_BAWAH - 0.85), ke: [90, 6], jenis: 'gen' })
        else label.push({ teks: 'Yang berubah', di: v3(xHuruf(TITIK[kasus]) + 0.12, Y_BAWAH - 0.85), ke: [86, 6] })
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      // Lingkarannya menandai kodon yang kosong. Memilih hurufnya adalah tugas siswa.
      bidik: () => (memperbaiki() && !coba ? (seret.pegang ? seret.bidik() : { di: v3(xHuruf(LUBANG), Y_BAWAH + 0.38, 0.3), r: 0.45, kena: false }) : null),
      tekan: (p) => void (memperbaiki() && !coba && seret.tekan(p)),
      gerak: (p) => void seret.gerak(p),
      lepas: (p, ketuk) => seret.lepas(p, ketuk),
      alirkan: (baru) => void (u = baru),
      bantu: (aksi) => void (memperbaiki() && !coba && seret.bantu(Math.max(0, (PERBAIKAN as readonly string[]).indexOf(aksi)))),
      sibuk: () => !!jawab || !!coba || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const PERAGA: Record<string, Mutasi> = { kepal: 'senyap', tunjuk: 'ganti', dua: 'geser' }
export function latihanKlinik(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const banding = buatBanding()
  const darah = buatPembuluh()
  darah.grup.position.y = -0.95
  let terisi = ''
  const { keping, seret } = buatRak(alat, ['A'], () => {
    terisi = 'A'
    latihan.beres()
  })
  grup.add(banding.grup, darah.grup, keping[0].m)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [7.9, 8.5, 0, -0.95],
    ganti() {
      terisi = ''
      seret.ulang()
      darah.ulang()
    },
    detak(p, u, nyata, waktu) {
      const alir = p === 'telapak'
      darah.grup.visible = alir
      banding.grup.visible = !alir
      keping[0].m.visible = p === 'cubit' && !terisi
      if (alir) {
        darah.detak(u, nyata, waktu)
        return [{ teks: 'Bagian yang sempit', di: v3(0, -2.3), ke: [40, 64] }]
      }
      if (p === 'cubit') seret.detak(nyata, waktu)
      const m = PERAGA[p]
      banding.detak(m ?? 'ganti', m ? u : 1, m ? null : p === 'cubit' ? terisi : 'A', waktu)
      return [{ teks: 'Normal', di: v3(xHuruf(1), Y_ATAS - 0.18), ke: [-8, 40] }, ...(m ? [{ teks: u > 0.8 ? NAMA[m] : 'Yang berubah', di: v3(xHuruf(TITIK[m]) + 0.12, Y_BAWAH - 0.85), ke: [86, 6] as [number, number] }] : [])]
    },
    pegang: { cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() } },
  })
  return latihan.ruang
}
