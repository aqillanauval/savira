/** Kerangka ruang kerja permainan ini: langkah, soal, jeda, dan panggungnya. Tiap ruang tinggal mengisi bendanya. */
import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { v3 } from '../../../scenes/tinta.ts'
import type { Atur } from '../../jenis.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatPanggung, buatPutar, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Kerja, Ruang, Titik } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { buatAdegan } from '../adegan.ts'
import { ruangIsi } from './aturan.ts'

const { clamp, damp } = THREE.MathUtils

/** Benda yang bisa dipegang. Tanpa `bantu`, tombol bantuan dan spasi menggerakkannya sendiri lewat `jalan`. */
export type Pegang = Pick<Kerja, 'bidik' | 'tekan' | 'gerak' | 'lepas'> & { maju: () => number; bantu?: (aksi?: string) => void }
export type Keadaan = {
  /** Langkah yang sedang dikerjakan, atau `usai`. */
  langkah: string
  sudah: number
  /** Ruangnya baru dibuka, jadi semua benda langsung ditaruh di tempatnya. */
  mulai: boolean
  /** Benda digerakkan oleh tombol bantuan atau spasi. */
  jalan: boolean
  /** Geseran ke samping sesaat setelah jawaban yang belum tepat. */
  goyang: number
  /** Soal yang diperlihatkan, dan sejauh mana peragaannya sudah berjalan. */
  soal: number
  u: number
  /** Panggung yang sedang dilihat kamera. */
  panggung: number
  lewat: (id: string) => boolean
  siap: (id: string) => boolean
  tampak: (x: number) => boolean
  /** Kemajuan langkah `id` yang ditahan, dihaluskan. Tetap 1 setelah selesai. */
  tahan: (id: string, nyata: number) => number
}
type Isi = {
  grup: THREE.Group
  pegang: Record<string, Pegang>
  /** Dipanggil saat langkahnya berganti. */
  masuk?: () => void
  detak: (nyata: number, waktu: number) => Label[]
  sibuk?: () => boolean
}
/** `di`: panggung tiap langkah. `jeda`: waktu untuk melihat hasil sebuah langkah sebelum pindah. */
export function buatKerja(alat: Alat, id: string, o: { kotak: Record<number, Kotak>; di: Record<string, number>; jeda: Record<string, number> }, bangun: (k: Keadaan) => Isi): Ruang {
  const urut = ruangIsi(id).langkah
  const iSoal = urut.findIndex((l) => l.jenis === 'jawab')
  const nSoal = urut[iSoal].kali
  const panggung = buatPanggung(alat, o.kotak, o.di[urut[0].id])
  const tahan: Record<string, number> = {}
  let [tunggu, goyang, dorong, hitung, ke, alir] = [0, 0, 0, 0, 0, 0]
  let oto = false
  let jawab: { u: number; ke: number } | null = null
  /** Benda yang sedang digenggam, supaya tetap dilepas kalau langkahnya selesai lebih dulu. */
  let genggam: { b: Pegang; p: Titik } | null = null
  const k: Keadaan = {
    langkah: '', sudah: 0, mulai: true, jalan: false, goyang: 0, soal: 0, u: 0, panggung: panggung.kini,
    lewat: (x) => ke > urut.findIndex((l) => l.id === x),
    siap: (x) => k.langkah === x && !jawab && !tunggu && !panggung.pindah(),
    tampak: panggung.tampak,
    tahan(x, nyata) {
      const tuju = k.lewat(x) ? 1 : k.langkah === x ? alir : 0
      const v = alat.still || k.mulai ? tuju : damp(tahan[x] ?? 0, tuju, 9, nyata)
      return (tahan[x] = tuju === 1 && v > 0.995 ? 1 : v)
    },
  }
  const isi = bangun(k)
  const kini = () => (k.siap(k.langkah) ? isi.pegang[k.langkah] : undefined)
  const ruang: Ruang = {
    grup: isi.grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const x = langkahKini(ruangIsi(id), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      ke = x.ke
      k.sudah = x.sudah
      const baru = ke > iSoal ? nSoal : ke === iSoal ? x.sudah : 0
      if (baru > hitung && !k.mulai) jawab = { u: 0, ke: hitung }
      hitung = baru
      const langkah = x.langkah?.id ?? 'usai'
      if (langkah === k.langkah) return
      if (!k.mulai) tunggu = o.jeda[k.langkah] ?? 0
      genggam?.b.lepas(genggam.p, false)
      genggam = null
      k.langkah = langkah
      ;[alir, oto] = [0, false]
      panggung.ke(o.di[langkah] ?? o.di[urut.at(-1)!.id])
      isi.masuk?.()
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.8) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      k.panggung = panggung.kini
      k.jalan = oto || dorong > 0
      k.goyang = goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0
      k.soal = jawab ? jawab.ke : Math.min(hitung, nSoal - 1)
      k.u = jawab ? lunak(clamp(jawab.u * 1.9 - 0.15, 0, 1)) : hitung >= nSoal ? 1 : 0
      const label = isi.detak(nyata, alat.still ? 0 : waktu)
      ruang.label = panggung.bergeser() ? [] : label
      k.mulai = false
    },
    kerja: {
      kotak: panggung.kotak,
      bidik: () => kini()?.bidik() ?? null,
      tekan(p) {
        const b = kini()
        if (!b) return
        oto = false
        genggam = { b, p }
        b.tekan(p)
      },
      gerak(p) {
        if (!genggam) return
        genggam.p = p
        genggam.b.gerak(p)
      },
      lepas(p, ketuk) {
        genggam?.b.lepas(p, ketuk)
        genggam = null
      },
      alirkan: (u) => void (alir = u),
      bantu(aksi) {
        const b = kini()
        if (b?.bantu) b.bantu(aksi)
        else oto = !!b
      },
      maju: () => isi.pegang[k.langkah]?.maju() ?? 0,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah() || !!isi.sibuk?.(),
    },
  }
  return ruang
}

/** Model pelajaran, diputar seperti di halamannya. Keadaannya hanya dikirim saat berubah, supaya gelombangnya terus berjalan. */
export function buatModel(alat: Alat, id: string, x: number, y = 0) {
  const a = buatAdegan(id)
  a.grup.rotation.set(a.awal[0], a.awal[1], 0)
  let lama = ''
  return {
    grup: a.grup,
    /** `tepat`: langsung ke keadaan itu, untuk peragaan yang diatur langkah demi langkah. */
    detak(atur: Atur, nyata: number, waktu: number, geser = 0, tepat = false) {
      const kunci = JSON.stringify(atur)
      if (kunci !== lama) a.atur(atur, tepat || alat.still || !lama)
      lama = kunci
      a.detak(alat.still ? 0 : nyata, waktu, 1, { x: 0, y: 0 })
      a.grup.position.set(x + geser, y, 0)
    },
    label(): Label[] {
      a.grup.updateMatrixWorld()
      return a.label.map((l) => ({ ...l, di: l.di.clone().applyMatrix4(a.grup.matrixWorld) }))
    },
  }
}

/** Nilai yang disetel siswa sampai di dekat sasarannya, lalu dibiarkan sebentar. Di dekat sasaran bendanya ikut merapat, jadi tangan tidak perlu seteliti mistar. */
export function buatSetel(alat: Alat, o: { awal: number; dari: number; sampai: number; sasaran: number; dekat: number; laju: number; ulang?: number; selesai: () => void }) {
  let [kini, tuju, diam, pegang] = [o.awal, o.awal, 0, false]
  const LAMA = 0.9
  /** Benda yang berputar punya sasaran yang berulang tiap `ulang`, jadi yang kelewatan cukup terus memutar. */
  const sasaran = () => (o.ulang ? o.sasaran + Math.round((tuju - o.sasaran) / o.ulang) * o.ulang : o.sasaran)
  const s = {
    get kini() {
      return kini
    },
    get dipegang() {
      return pegang
    },
    pas: () => Math.abs(tuju - sasaran()) <= o.dekat,
    pegang: (x: boolean) => void (pegang = x),
    ke: (v: number) => void (tuju = clamp(v, o.dari, o.sampai)),
    geser: (d: number) => s.ke(tuju + d),
    langsung: (v: number) => void ([kini, tuju, diam] = [v, v, 0]),
    detak(nyata: number, aktif: boolean, jalan: boolean) {
      if (aktif && jalan && !pegang) tuju += clamp(sasaran() - tuju, -o.laju * nyata, o.laju * nyata)
      const ke = s.pas() ? sasaran() : tuju
      kini = alat.still ? ke : damp(kini, ke, 14, nyata)
      if (!aktif) return
      diam = s.pas() ? diam + nyata : Math.max(0, diam - nyata * 2)
      if (diam < LAMA) return
      diam = 0
      tuju = sasaran()
      o.selesai()
    },
    maju: () => clamp(1 - Math.abs(tuju - sasaran()) / Math.abs(o.awal - o.sasaran), 0, 1) * 0.5 + clamp(diam / LAMA, 0, 1) * 0.5,
  }
  return s
}
type Setel = ReturnType<typeof buatSetel>
/** Yang dihitung geseran tangannya, bukan letaknya, jadi benda tidak meleset kalau digenggam saat kameranya masih bergeser. */
export function buatGeser(nilai: (p: Titik) => number, geser: (d: number) => void) {
  let lalu: Titik | null = null
  return {
    dipegang: () => lalu !== null,
    tekan: (p: Titik) => void (lalu = { x: p.x, y: p.y }),
    gerak(p: Titik) {
      if (!lalu) return
      geser(nilai(p) - nilai(lalu))
      lalu = { x: p.x, y: p.y }
    },
    lepas: () => void (lalu = null),
  }
}
/** Memegang benda yang letaknya ditentukan oleh `s`. `nilai`: nilai di bawah kursor. */
export function pegangSetel(s: Setel, nilai: (p: Titik) => number, di: () => THREE.Vector3, r: number): Pegang {
  const g = buatGeser(nilai, s.geser)
  return {
    bidik: () => ({ di: di(), r, kena: s.dipegang }),
    tekan(p) {
      g.tekan(p)
      s.pegang(true)
    },
    gerak: g.gerak,
    lepas() {
      g.lepas()
      s.pegang(false)
    },
    maju: s.maju,
  }
}

/** Rak berisi beberapa benda dan satu tempat kosong. Benda yang dipasang diperlihatkan dulu akibatnya, juga kalau belum tepat, lalu kembali ke raknya. */
export function buatRak(alat: Alat, daftar: { aksi: string; m: THREE.Object3D; rumah: THREE.Vector3 }[], r: number, di: () => THREE.Vector3, kunci: () => string) {
  const LAMA = 2.6
  let coba: { k: number; sisa: number; ke: number; benar: boolean } | null = null
  let n = 0
  const seret = buatSeret(alat, daftar, r, () => (coba ? [] : [{ id: 0, di: di() }]), (k) => {
    const ke = n
    coba = { k, sisa: LAMA, ke, benar: false }
    coba.benar = alat.tindak(daftar[k].aksi).pesan?.nada === 'benar'
  })
  const pegang: Pegang = {
    // Memilih bendanya adalah tugas siswa, jadi yang ditandai tempatnya.
    bidik: () => (coba ? null : seret.pegang ? seret.bidik() : { di: di(), r: r * 1.3, kena: false }),
    tekan: (p) => !coba && seret.tekan(p),
    gerak: seret.gerak,
    lepas: seret.lepas,
    maju: () => 0,
    bantu(aksi) {
      if (coba) return
      const i = daftar.findIndex((x) => x.aksi === aksi)
      seret.bantu(i < 0 ? daftar.findIndex((x) => x.aksi === kunci()) : i)
    },
  }
  return {
    pegang,
    get coba() {
      // `u`: sejauh mana akibatnya sudah diperlihatkan.
      return coba && { aksi: daftar[coba.k].aksi, ke: coba.ke, benar: coba.benar, u: clamp((LAMA - coba.sisa) / 0.8, 0, 1) }
    },
    /** `sudah`: soal ke berapa sekarang. `buka`: raknya sedang dipakai. */
    detak(nyata: number, waktu: number, sudah: number, buka: boolean) {
      n = sudah
      if (coba && (coba.sisa -= nyata) <= 0) {
        seret.kembali(coba.k, true)
        coba = null
      }
      if (buka || coba) seret.detak(nyata, waktu)
      daftar.forEach(({ m }, i) => (m.visible = (buka || !!coba) && !seret.isi[i].habis))
    },
    label: (siap: boolean, teks: string, ke: [number, number]): Label[] => (siap && !coba ? [{ teks: seret.pegang ? 'Lepaskan di sini' : teks, di: di().clone(), ke }] : []),
  }
}

// ---------------------------------------------------------------- Bahan latihan
type PegangLatih = Pegang & { bantu: () => void }
/** Latihan menggeser: cukup digerakkan bolak-balik sejauh `jauh`. */
export function latihAyun(alat: Alat, sumbu: 'x' | 'y', luas: number, jauh: number, di: (kini: number) => THREE.Vector3, r: number, beres: () => void) {
  let tempuh = 0
  const a = buatAyunan(alat, sumbu, luas, (d) => {
    tempuh += d
    if (tempuh >= jauh) beres()
  })
  const pegang: PegangLatih = {
    bidik: () => ({ di: di(a.kini), r, kena: a.dipegang }),
    tekan: a.tekan,
    gerak: a.gerak,
    lepas: a.lepas,
    maju: () => clamp(tempuh / jauh, 0, 1),
    bantu() {
      tempuh = jauh
      beres()
    },
  }
  return {
    pegang,
    get kini() {
      return a.kini
    },
    ulang() {
      tempuh = 0
      a.lepas()
    },
  }
}
/** Latihan memutar searah jarum jam sampai `banyak` putaran. */
export function latihPutar(alat: Alat, poros: THREE.Vector3, r: number, banyak: number, beres: () => void) {
  let [tuju, kini] = [0, 0]
  const a = buatPutar(alat, () => poros)
  const pegang: PegangLatih = {
    bidik: () => ({ di: poros, r, kena: a.dipegang() }),
    tekan: a.tekan,
    gerak(p) {
      tuju += Math.max(0, a.gerak(p))
      if (tuju >= banyak) beres()
    },
    lepas: a.lepas,
    maju: () => clamp(tuju / banyak, 0, 1),
    bantu() {
      tuju = banyak
      beres()
    },
  }
  return {
    pegang,
    detak: (nyata: number) => (kini = alat.still ? tuju : damp(kini, tuju, 14, nyata)),
    ulang() {
      tuju = kini = 0
      a.lepas()
    },
  }
}
/** Latihan menyeret satu benda ke tempatnya. */
export function latihSeret(alat: Alat, m: THREE.Object3D, rumah: THREE.Vector3, r: number, di: THREE.Vector3, beres: () => void) {
  let terisi = false
  const seret = buatSeret(alat, [{ m, rumah }], r, () => [{ id: 0, di }], () => {
    terisi = true
    beres()
  })
  const pegang: PegangLatih = { bidik: seret.bidik, tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() }
  return {
    pegang,
    get terisi() {
      return terisi
    },
    detak(nyata: number, waktu: number, buka: boolean) {
      if (buka) seret.detak(nyata, waktu)
      m.visible = buka && !terisi
    },
    ulang() {
      terisi = false
      seret.ulang()
    },
  }
}
export const titik = (x: number, y: number, z = 0) => v3(x, y, z)
