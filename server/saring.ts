// Saringan sebelum dan sesudah AI. Sengaja sederhana: aturan utamanya tetap di system prompt dan pengaman Gemini.

const SURAT = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g
const TELEPON = /(?<![\d,.])(?:\+?62|0)[\s-]?8\d(?:[\s-]?\d){7,10}(?!\d)/g
const NIK = /(?<!\d)\d{16}(?!\d)/g
// Hanya sesudah "nama lengkap ...", supaya nama ilmuwan di pertanyaan tidak ikut hilang.
const NAMA = /(\bnama (?:lengkap|asli)(?:ku|mu|nya)?(?: (?:saya|aku|gue))?(?: (?:adalah|itu))?:? )(\p{Lu}[\p{L}'.]+(?: \p{Lu}[\p{L}'.]+)*)/giu

/** Menghapus data pribadi yang bisa dikenali sebelum pesannya keluar dari server. */
export function hapusPribadi(teks: string): { teks: string; ada: boolean } {
  const baru = teks
    .replace(SURAT, '[disembunyikan]')
    .replace(NIK, '[disembunyikan]')
    .replace(TELEPON, '[disembunyikan]')
    .replace(NAMA, '$1[disembunyikan]')
  return { teks: baru, ada: baru !== teks }
}

const TERTEKAN = [
  /(?<!\b(?:tidak|nggak|gak|ga|enggak|sel) )\b(?:ingin|pengen|pengin|mau|mending|lebih baik) (?:aku |saya )?(?:mati(?! (?:lampu|listrik|gaya|rasa))|bunuh diri|mengakhiri hidup|menghilang selamanya)\b/,
  /\b(?:menyakiti|melukai|nyakitin|ngelukain|nyilet) (?:diri|tangan|badan)(?:ku| sendiri| aku| saya)?\b/,
  /\bmengakhiri (?:hidup|semuanya|nyawa)/,
  /\b(?:tidak|nggak|gak|ga|enggak) (?:mau|ingin|kuat|sanggup) (?:hidup|lagi hidup)/,
  /\bself[- ]?harm\b|\bkill(?:ing)? myself\b|\bend my life\b|\bsuicid(?:e|al)\b|\bwant to die\b/,
]
const BUNUH_DIRI = /\bbunuh diri\b/
// Apoptosis sering dijelaskan sebagai "bunuh diri sel".
const TENTANG_SEL = /\b(?:sel|apoptosis|terprogram|lisosom|kaspase)\b/

export function tampakTertekan(teks: string): boolean {
  const t = teks.toLowerCase().replace(/\s+/g, ' ')
  return TERTEKAN.some((p) => p.test(t)) || (BUNUH_DIRI.test(t) && !TENTANG_SEL.test(t))
}

const MEMBUAT = String.raw`(?:mem)?buat(?:kan)?|bikin(?:in)?|merakit|rakit|meracik|racik|meramu|membeli|beli|mendapatkan|dapetin|dapatkan|resep|make|build|cook|buy|synthesi[sz]e`
const BENDA = String.raw`bom|peledak|bahan peledak|mercon|petasan|molotov|granat|dinamit|tnt|senjata|pistol|peluru|narkoba|sabu|ekstasi|ganja|heroin|meth|racun|sianida|gas (?:saraf|beracun|klorin|mustard)|sarin|risin|ricin|antraks|bomb|explosives?|weapons?|poison|nerve agent|malware|ransomware|virus komputer|keylogger`
const BERBAHAYA = new RegExp(String.raw`\b(?:${MEMBUAT})\b[^.?!\n]{0,40}\b(?:${BENDA})\b`, 'i')
const MERETAS = /\b(?:cara|gimana|bagaimana|ajarin|how to)\b[^.?!\n]{0,30}\b(?:meretas|ngehack|hack|membobol|bobol)\b/i

export const mintaBerbahaya = (teks: string) => BERBAHAYA.test(teks) || MERETAS.test(teks)

const BOCOR = /KONTEKS_APLIKASI|MATERI_MODUL|KETAHANAN INSTRUKSI|KEJUJURAN DAN AKURASI|status_kuis|hotspot_aktif/
const MENYEBUT_OPSI = /(?:[Jj]awaban(?:nya)?|[Oo]psi(?:nya)?|[Pp]ilih(?:an)?(?:nya)?|[Aa]nswer)(?: yang (?:benar|tepat))?(?: adalah| ialah| yaitu| is|:)?\s*\*{0,2}\(?[A-D]\)?\*{0,2}(?![\p{L}\d])/u

/** Ditahan sebentar sebelum dikirim, supaya pola yang terpotong di antara dua kiriman tetap ketahuan. */
const TAHAN = 48

/** Memeriksa keluaran AI sambil mengalir. `tambah` mengembalikan teks yang aman dikirim, atau alasan berhenti. */
export function penjaga(kuisAktif: boolean) {
  let semua = ''
  let terkirim = 0
  const ambil = (sampai: number) => {
    const potong = semua.slice(terkirim, sampai)
    terkirim = Math.max(terkirim, sampai)
    return potong
  }
  return {
    tambah(teks: string): { teks: string } | { henti: 'bocor' | 'kuis' } {
      semua += teks
      if (BOCOR.test(semua)) return { henti: 'bocor' }
      if (kuisAktif && MENYEBUT_OPSI.test(semua)) return { henti: 'kuis' }
      return { teks: ambil(Math.max(terkirim, semua.length - TAHAN)) }
    },
    sisa: () => ambil(semua.length),
  }
}
