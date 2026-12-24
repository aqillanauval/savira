/** Aturan main yang sama untuk semua permainan jelajah. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. */
import type { Isyarat } from '../../engine/tangan.ts'

export type Temuan = { id: string; nama: string; isi: string }
export type Tanya = { soal: string; jawab: string; alasan: string }
export type Kontrol = 'mouse' | 'sentuh' | 'tangan'
export type Pesan = { nada: 'temuan' | 'benar' | 'keliru' | 'info'; judul?: string; teks: string }

/** Satu latihan sebelum misi. Selain gerakan tangan, ada latihan untuk mouse dan sentuhan. */
export type IdLatih = Isyarat | 'toleh' | 'maju' | 'dekat' | 'tahan' | 'seret'
export type Latih = {
  id: IdLatih
  nama: string
  guna: string
  cara: string
  /** Yang diperagakan di panggung latihan. Tanpa ini, sama dengan `id`. */
  peraga?: string
  /** Diisi bila gerakannya belum cukup ditahan: apa yang dilakukan setelah gerakannya terbaca. */
  lalu?: string
  /** Arah gerakan tangan contohnya: ke kiri dan kanan, naik turun, atau melingkar. */
  ayun?: 'geser' | 'naik' | 'putar'
}

type Umum = {
  id: string
  nama: string
  fase: string
  misi: string
  /** Kata Vira saat ruangnya selesai. */
  tutup: string
  lanjut: string
  /** Warna latar dan kabutnya, nama token di design/tokens.css. */
  latar: `--latar-${string}`
  /** Arti tiap gerakan tangan di ruang ini, sesuai urutan latihannya. */
  guna: Partial<Record<Isyarat, string>>
  /** Perubahan pada latihan gerakan tertentu. */
  coba?: Partial<Record<Isyarat, Partial<Latih>>>
}
/** Ruang yang dijelajahi dengan terbang. `pertama`: cara menoleh dan maju ikut dilatih. */
export type RuangCari = Umum & { temuan: Temuan[]; tanya: Tanya[]; pertama?: true }
export type Langkah = {
  id: string
  teks: string
  fase: string
  /** Harus dilakukan berapa kali. */
  kali: number
  /**
   * `tahan`: gerakannya cukup ditahan. `seret`: bendanya diambil lalu dipindahkan.
   * `gerak`: bendanya digenggam lalu digerakkan, dan ruangnya yang mengukur. `jawab`: memilih gerakan yang tepat.
   */
  jenis: 'tahan' | 'seret' | 'gerak' | 'jawab'
  isyarat: Isyarat
  /** Lama menahan dalam detik, kalau berbeda dari biasanya. */
  lama?: number
  /** Untuk `seret`: benda yang diambil dan tujuannya. */
  dari?: string
  ke?: string
  /** Cara melakukannya, kalau berbeda dari kalimat umumnya. */
  cara?: { tangan: string; lain: string }
  /** Tugas pada ulangan tertentu. `sudah` mulai dari 0. */
  tugas?: (sudah: number) => string
  /** Untuk `jawab`: tindakan tiap gerakan. */
  jawab?: { isyarat: Isyarat; aksi: string; teks: string }[]
  /** Hanya untuk langkah yang berupa soal. Null berarti tindakannya tidak dikenal. */
  nilai?: (aksi: string, sudah: number) => { benar: boolean; judul?: string; teks: string } | null
  /** Kata Vira saat ulangannya belum selesai. */
  sisa?: (n: number) => string
  /** Kata Vira setelah langkahnya selesai. */
  hasil?: { judul: string; teks: string }
  /** Tindakan lain yang dijelaskan tanpa mengubah kemajuan. */
  lain?: Record<string, Pesan>
}
/** Huruf awal dikecilkan untuk di tengah kalimat. Singkatan seperti DNA dan RNA dibiarkan. */
export const awalKecil = (s: string) => (/^[A-Z]\S*[A-Z]/.test(s) ? s : s[0].toLowerCase() + s.slice(1))
export type Pilihan = { soal: string; jawab: string; alasan: string; pilihan: { teks: string; keliru?: string }[] }
/** Ruang yang dikerjakan dari depan, langkah demi langkah. */
export type RuangIsi = Umum & {
  langkah: Langkah[]
  akhir: Pilihan
  /** Yang ditahan dengan mouse atau jari, misalnya "selnya". */
  benda: string
  /** Latihan untuk mouse dan sentuhan. */
  cobaAlat: Partial<Record<'tahan' | 'seret', { guna: string; cara: string; nama?: string; peraga?: string }>>
  /** Gerakan yang ditahan di luar gilirannya tetap ditanggapi, lewat `lain` di langkahnya. */
  selingan?: { isyarat: Isyarat; aksi: string }
}
export type RuangMain = RuangCari | RuangIsi

export type MisiProps = { ruang: RuangMain; main: Main; onBantu: (aksi: string) => void }

export type Main = {
  temuan: string[]
  langkah: number
  /** Dijawab benar pada percobaan pertama. */
  tepat: number
  keliru: boolean
  pesan: Pesan | null
}
/** Satu soal di langkah yang dijawab dengan gerakan atau dengan benda yang dipilih. */
export type Soal = { tugas: string; aksi: string; judul: string; benar: string; keliru: string }
/** Langkah menjawab dari daftar soal. `aksi`: semua jawaban yang dikenal di langkah itu. */
export const jawabSoal = (soal: readonly Soal[], aksi: readonly string[]) => ({
  kali: soal.length,
  jenis: 'jawab' as const,
  tugas: (n: number) => soal[n].tugas,
  nilai(jawab: string, sudah: number) {
    if (!aksi.includes(jawab)) return null
    const x = soal[sudah]
    return jawab === x.aksi ? { benar: true, judul: x.judul, teks: x.benar } : { benar: false, teks: x.keliru }
  },
})

export const awalMain = (): Main => ({ temuan: [], langkah: 0, tepat: 0, keliru: false, pesan: null })

const banyak = (r: RuangIsi) => r.langkah.reduce((n, l) => n + l.kali, 0)
/** Banyaknya tantangan yang dihitung ketepatannya. Gerakan yang diminta tidak dihitung, karena bukan soal. */
export const tantangan = (ruang: RuangMain[]) => ruang.reduce((n, r) => n + ('tanya' in r ? r.tanya.length : 1 + r.langkah.reduce((k, l) => k + (l.nilai ? l.kali : 0), 0)), 0)

/** Langkah yang sedang dikerjakan di ruang kerja, dan sudah berapa kali. Setelah langkah terakhir, `ke` sama dengan banyaknya langkah. */
export function langkahKini(r: RuangIsi, m: Main) {
  let sisa = m.langkah
  let ke = 0
  while (ke < r.langkah.length && sisa >= r.langkah[ke].kali) sisa -= r.langkah[ke++].kali
  return { ke, sudah: ke < r.langkah.length ? sisa : 0, langkah: r.langkah[ke] as Langkah | undefined }
}
/** Langkah kini untuk ruang jenis apa pun. */
export const langkahMain = (r: RuangMain | undefined, m: Main | null) => (r && m && 'langkah' in r ? langkahKini(r, m).langkah : undefined)

export const tahap = (r: RuangMain, m: Main): 'cari' | 'tanya' | 'kerja' | 'pilih' | 'selesai' => {
  if ('tanya' in r) return m.temuan.length < r.temuan.length ? 'cari' : m.langkah < r.tanya.length ? 'tanya' : 'selesai'
  const n = banyak(r)
  return m.langkah < n ? 'kerja' : m.langkah === n ? 'pilih' : 'selesai'
}
export const faseKini = (r: RuangMain, m: Main) => langkahMain(r, m)?.fase || r.fase
/** Benar bila tindakan berikutnya adalah menjawab soal, jadi ketepatannya dihitung. */
export const dinilai = (r: RuangMain, m: Main) => ['tanya', 'pilih'].includes(tahap(r, m)) || !!langkahMain(r, m)?.nilai
/** Gerakan yang cukup ditahan untuk menyelesaikan langkah ini. */
export const isyaratTahan = (r: RuangMain, m: Main): Isyarat | null => {
  const l = langkahMain(r, m)
  return l?.jenis === 'tahan' ? l.isyarat : null
}

const benar = (m: Main, pesan: Pesan): Main => ({ ...m, langkah: m.langkah + 1, tepat: m.tepat + (m.keliru ? 0 : 1), keliru: false, pesan })
const belum = (m: Main, teks: string): Main => ({ ...m, keliru: true, pesan: { nada: 'keliru', judul: 'Belum tepat', teks } })

/** Satu tindakan siswa: menunjuk sebuah bagian, menjawab, atau menyelesaikan satu gerakan. */
export function tindak(r: RuangMain, m: Main, aksi: string): Main {
  const t = tahap(r, m)
  if (t === 'selesai') return m
  if ('tanya' in r) {
    const x = r.temuan.find((f) => f.id === aksi)
    if (!x) return m
    if (t === 'cari') return { ...m, temuan: m.temuan.includes(aksi) ? m.temuan : [...m.temuan, aksi], pesan: { nada: 'temuan', judul: x.nama, teks: x.isi } }
    const s = r.tanya[m.langkah]
    return aksi === s.jawab ? benar(m, { nada: 'benar', judul: `Benar, ${awalKecil(x.nama)}`, teks: s.alasan }) : belum(m, `Itu ${awalKecil(x.nama)}. ${x.isi.split('. ')[0].replace(/\.$/, '')}.`)
  }
  if (t === 'pilih') {
    const p = r.akhir.pilihan.find((x) => x.teks === aksi)
    if (!p) return m
    return p.keliru ? belum(m, p.keliru) : benar(m, { nada: 'benar', judul: 'Benar', teks: r.akhir.alasan })
  }
  const { langkah, sudah } = langkahKini(r, m)
  const l = langkah!
  if (l.nilai) {
    const h = l.nilai(aksi, sudah)
    if (!h) return m
    return h.benar ? benar(m, { nada: 'benar', judul: h.judul, teks: h.teks }) : belum(m, h.teks)
  }
  if (l.lain && aksi in l.lain) return { ...m, pesan: l.lain[aksi] }
  if (aksi !== l.id) return m
  const n = l.kali - sudah - 1
  return { ...m, langkah: m.langkah + 1, pesan: n && l.sisa ? { nada: 'info', teks: l.sisa(n) } : { nada: 'benar', teks: '', ...l.hasil } }
}

/** Tugas yang sedang berjalan, satu kalimat. */
export function tugas(r: RuangMain, m: Main): string {
  const t = tahap(r, m)
  if (t === 'selesai') return `${r.nama} selesai`
  if ('tanya' in r) return t === 'cari' ? `Temukan ${r.temuan.length - m.temuan.length} bagian lagi` : r.tanya[m.langkah].soal
  const { langkah, sudah } = langkahKini(r, m)
  return langkah ? (langkah.tugas?.(sudah) ?? langkah.teks) : r.akhir.soal
}

export const GERAK: Record<Isyarat, { nama: string; cara: string }> = {
  tunjuk: { nama: 'Tunjuk', cara: 'Angkat telunjukmu, lipat jari yang lain.' },
  telapak: { nama: 'Buka telapak', cara: 'Hadapkan telapak ke kamera dengan jari lurus.' },
  cubit: { nama: 'Cubit', cara: 'Pertemukan ujung ibu jari dan telunjukmu.' },
  dua: { nama: 'Dua jari', cara: 'Angkat telunjuk dan jari tengah, lipat yang lain.' },
  kepal: { nama: 'Kepal', cara: 'Lipat semua jari seperti menggenggam.' },
  jempol: { nama: 'Jempol', cara: 'Kepalkan tangan, lalu angkat ibu jari.' },
}

/** Urutan latihan sebelum misi di ruang itu. */
export function latihan(r: RuangMain, kontrol: Kontrol): Latih[] {
  if (kontrol === 'tangan') return (Object.entries(r.guna) as [Isyarat, string][]).map(([id, guna]) => ({ id, ...GERAK[id], guna, ...r.coba?.[id] }))
  const mouse = kontrol === 'mouse'
  const tekan = mouse ? 'Klik' : 'Ketuk'
  if ('langkah' in r) {
    const { tahan, seret } = r.cobaAlat
    return [...(tahan ? [{ id: 'tahan' as const, nama: `${mouse ? 'Klik' : 'Sentuh'} dan tahan`, ...tahan }] : []), ...(seret ? [{ id: 'seret' as const, nama: 'Seret', lalu: 'Seret.', ...seret }] : [])]
  }
  const dekat: Latih = { id: 'dekat', nama: `${tekan} tanda tanya`, guna: 'terbang ke sana', cara: 'Pilih salah satu tanda tanya, lalu tunggu sampai kamu tiba.' }
  if (!r.pertama) return [dekat]
  return [
    { id: 'toleh', nama: 'Geser layarnya', guna: 'melihat sekeliling', cara: mouse ? 'Klik di mana saja, tahan, lalu geser. Tombol panah juga bisa.' : 'Sentuh di mana saja, lalu geser jarimu.' },
    { id: 'maju', nama: 'Maju', guna: 'mendekat', cara: mouse ? 'Tahan tombol Maju, atau putar roda mouse.' : 'Tahan tombol Maju di layar.' },
    dekat,
  ]
}

/** Cara melakukannya dengan alat yang sedang dipakai. */
export function cara(r: RuangMain, m: Main, kontrol: Kontrol): string {
  const tangan = kontrol === 'tangan'
  const tekan = kontrol === 'mouse' ? 'Klik' : 'Ketuk'
  const t = tahap(r, m)
  if (t === 'pilih') return tangan ? 'Arahkan tanganmu ke jawabannya, lalu cubit.' : `${tekan} jawabannya.`
  if ('tanya' in r) {
    if (t === 'tanya') return tangan ? 'Tunjuk bagian yang kamu maksud, lalu cubit.' : `${tekan} bagian yang kamu maksud, lalu ${tekan.toLowerCase()} lagi untuk menjawab.`
    return tangan ? 'Tunjuk tanda tanya sampai kamu terbang ke sana, lalu cubit untuk memeriksanya.' : `${tekan} tanda tanya untuk terbang ke sana, lalu ${tekan.toLowerCase()} lagi untuk memeriksanya.`
  }
  const { langkah } = langkahKini(r, m)
  if (!langkah) return ''
  if (langkah.cara) {
    if (tangan) return langkah.cara.tangan + (langkah.jenis === 'jawab' ? ' Turunkan tanganmu dulu sebelum tiap jawaban.' : '')
    return langkah.cara.lain + (langkah.jenis === 'gerak' && kontrol === 'mouse' ? ' Bisa juga tahan spasi.' : '')
  }
  if (langkah.jenis === 'tahan') {
    if (!tangan) return `${kontrol === 'mouse' ? 'Klik' : 'Sentuh'} dan tahan ${r.benda} sampai garisnya penuh.`
    return { kepal: 'Kepalkan tanganmu, lalu tahan.', telapak: 'Buka telapakmu, lalu tahan.', dua: 'Angkat dua jari, lalu tahan.', cubit: 'Cubit, lalu tahan.', tunjuk: 'Angkat telunjukmu, lalu tahan.', jempol: '' }[langkah.isyarat]
  }
  const { dari, ke } = langkah
  return tangan ? `Cubit ${dari}, geser ke ${ke}, lalu buka jarimu.` : `Seret ${dari} ke ${ke}. ${tekan} saja juga bisa.`
}

/** Letak kursor (-1 sampai 1 dari tengah layar) menjadi putaran dan laju. Di tengah lurus, di tepi hampir berputar di tempat. */
export function kemudi(x: number, y: number) {
  const n = Math.min(1, Math.hypot(x, y))
  if (n < 0.1) return { x: 0, y: 0, maju: 1 }
  const kuat = ((n - 0.1) / 0.9) ** 1.3 / n
  return { x: x * kuat, y: y * kuat, maju: 1 - 0.8 * Math.max(0, (n - 0.35) / 0.65) }
}
