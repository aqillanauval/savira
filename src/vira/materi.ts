// Mencari bagian materi yang menjawab sebuah pertanyaan. Dipakai server untuk memberi Vira bahan,
// dan peramban untuk tetap menjawab saat AI tidak tersambung. Kunci soal tidak pernah ikut.
import type { Bagian, Blok, Modul } from '../modul/jenis.ts'
import { SEMUA } from '../modul/semua.ts'

export type Cuplikan = { modul: string; bagian: string | null; judul: string; isi: string; alamat: string; /** Kata lain yang mungkin dipakai siswa. */ kunci: string }

/** Rumus gaya modul (`{a/b}`, `_x`, `^2`) menjadi teks biasa. */
const rumusPolos = (s: string) =>
  s
    .replace(/\{([^{}/]+)\/([^{}]+)\}/g, '$1/$2')
    .replace(/[_^]\(([^)]+)\)/g, '$1')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/[_^]/g, '')
/** Teks modul menjadi Markdown biasa: tanda tebal tetap, tautan istilah dan rumusnya dibuka. */
export const polos = (s: string) => s.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1').replace(/\$([^$]+)\$/g, (_, r) => rumusPolos(r))

function isiBlok(x: Blok): { judul: string; isi: string; kunci?: string }[] {
  switch (x.jenis) {
    case 'teks':
      return x.judul ? [{ judul: x.judul, isi: x.isi.join('\n\n') }] : []
    case 'fase':
      return x.butir.map((b) => ({ judul: b.nama, isi: [b.isi, ...(b.poin ?? []).map((p) => `- ${p}`)].join('\n'), kunci: x.judul }))
    case 'daftar':
      return [{ judul: x.judul, isi: [x.pengantar, ...x.butir.map(([n, i]) => `- **${n}**: ${i}`)].filter(Boolean).join('\n') }]
    case 'tabel':
      return [{ judul: x.judul, isi: [x.kepala, x.kepala.map(() => '---'), ...x.baris].map((r) => `| ${r.join(' | ')} |`).join('\n') }]
    case 'rumus':
      return [{ judul: x.judul, isi: [x.pengantar, x.baca, ...x.arti.map(([s, a]) => `- **${rumusPolos(s)}**: ${a}`)].filter(Boolean).join('\n') }]
    case 'contoh':
      return [{ judul: x.judul, isi: [x.soal, ...x.langkah.map((l, i) => `${i + 1}. ${l}`), x.jawab].join('\n') }]
    case 'awas':
      return [{ judul: 'Yang sering keliru', isi: `Sering keliru: ${x.salah}\n\nYang tepat: ${x.benar}`, kunci: x.salah }]
    default:
      return []
  }
}

const cuplikBagian = (m: Modul, b: Bagian): Cuplikan[] => {
  const di = { modul: m.id, bagian: b.id, alamat: `/${m.id}.html#${b.id}` }
  return [{ ...di, judul: b.judul, isi: polos(`${b.inti}\n\n${b.hasil}`), kunci: b.tanya }, ...b.jelas.flatMap(isiBlok).map((x) => ({ ...di, judul: polos(x.judul), isi: polos(x.isi), kunci: x.kunci ?? '' }))]
}
const cuplikModul = (m: Modul): Cuplikan[] => [
  ...m.bagian.flatMap((b) => cuplikBagian(m, b)),
  ...Object.entries(m.glosarium).map(([istilah, arti]) => ({ modul: m.id, bagian: null, judul: istilah, isi: polos(arti), alamat: `/${m.id}.html#rangkuman`, kunci: 'arti istilah' })),
]

const UMUM = new Set('ada adalah agar akan kerja aku apa apakah atau bagaimana bagi bahwa banyak beri beda bisa boleh bukan buat cara coba contoh dalam dan dapat dari dengan di dia gimana hal hanya harus ini itu jadi jelaskan jika juga kalau kamu karena ke kenapa kita kok lagi lalu lebih maksud maksudnya masih mana mengapa namun nggak oleh pada paham saat saja sama sampai saya sebuah sedang sederhana seperti siapa sih sudah supaya tapi telah tentang terhadap terjadi tetapi tidak tolong tuh untuk vira yang berapa belum bingung arti istilah tahap proses fungsi what how why the is are and does explain'.split(' '))
/** Sebutan sehari-hari untuk istilah yang dipakai di materi. */
const SEBUTAN: Record<string, string> = { trafo: 'transformator', crossing: 'pindah', over: 'silang', bengkok: 'sudut', magnetik: 'magnet', dinamo: 'generator', kawin: 'gamet', kembar: 'homolog', deterjen: 'sabun' }
/** Kata penting, tanpa imbuhan yang paling umum. Siswa mengetik mc2 atau CO2, sedangkan materinya menulis mc² dan CO₂. */
export const kata = (s: string) =>
  [...s.normalize('NFKD').replaceAll('^', '').toLowerCase().matchAll(/[a-z0-9]+/g)]
    .map(([k]) => k)
    .filter((k) => k.length > 2 && !UMUM.has(k))
    .map((k) => k.replace(/(nya|kah|lah)$/, ''))
    .map((k) => SEBUTAN[k] ?? k)
    .map((k) => (k.length > 6 ? k.replace(/^(meng|mem|men|ber|ter|di)(?=.{4})/, '') : k))
    .filter((k) => k.length > 2 && !UMUM.has(k))
const cocok = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 5 && (a.startsWith(b) || b.startsWith(a)))

type Terindeks = { c: Cuplikan; judul: string[]; kunci: string[]; isi: string[] }
let indeks: Terindeks[] | null = null
const ambilIndeks = () => (indeks ??= SEMUA.flatMap(cuplikModul).map((c) => ({ c, judul: kata(c.judul), kunci: kata(c.kunci), isi: [...new Set(kata(c.isi))] })))

/** Cuplikan yang paling cocok, dari yang terbaik. Kosong bila materinya memang belum ada. */
export function cari(tanya: string, di: { modul?: string | null; bagian?: string | null } = {}, banyak = 3): Cuplikan[] {
  const q = [...new Set(kata(tanya))]
  if (!q.length) return []
  const semua = ambilIndeks()
  // Kata yang jarang muncul lebih menentukan daripada kata yang ada di mana-mana.
  const muncul = q.map((k) => semua.filter((d) => [...d.judul, ...d.isi].some((x) => cocok(x, k))).length)
  const bobot = muncul.map((n) => Math.log(1 + semua.length / (1 + n)))
  // "Hukum Archimedes" tidak boleh dijawab dengan hukum Faraday hanya karena sama-sama hukum.
  const asing = q.some((k, i) => !muncul[i] && k.length >= 5)
  return semua
    .map((d) => {
      let nilai = 0
      let kena = 0
      q.forEach((k, i) => {
        const n = d.judul.some((x) => cocok(x, k)) ? 3 : d.kunci.some((x) => cocok(x, k)) ? 2 : d.isi.some((x) => cocok(x, k)) ? 1 : 0
        nilai += n * bobot[i]
        if (n) kena++
      })
      // Judul yang seluruhnya disebut siswa lebih tepat daripada judul panjang yang kebetulan memuat satu katanya.
      const judulKena = d.judul.filter((x) => q.some((k) => cocok(x, k))).length
      nilai *= 0.5 + 0.5 * (kena / q.length) + 0.5 * (judulKena / Math.max(1, d.judul.length))
      if (di.modul === d.c.modul) nilai *= di.bagian && di.bagian === d.c.bagian ? 1.35 : 1.2
      return { c: d.c, nilai, cukup: kena >= 2 || (judulKena > 0 && !asing) }
    })
    .filter((x) => x.cukup && x.nilai > 3.2)
    .sort((a, b) => b.nilai - a.nilai)
    .slice(0, banyak)
    .map((x) => x.c)
}

/** Nama yang bisa ditunjuk siswa di sebuah bagian: judul blok dan nama tiap fase. */
export const titikDi = (b: Bagian) => b.jelas.flatMap(isiBlok).map((x) => polos(x.judul))

/** Bahan bacaan untuk Vira: seluruh penjelasan bagian yang sedang dibuka, atau cuplikan yang paling cocok. */
export function bahan(tanya: string, m: Modul | null, b: Bagian | null): string {
  const pilih = m && b ? cuplikBagian(m, b) : cari(tanya, { modul: m?.id })
  return pilih.map((c) => `## ${c.judul}\n${c.isi}`).join('\n\n')
}
