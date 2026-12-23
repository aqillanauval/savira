import type { Subjek } from '../materi/peta.ts'

/** Pengaturan adegan 3D sebuah bagian, misalnya `{ t: 4 }` untuk metafase. */
export type Atur = Record<string, number | string | boolean>

export type Soal = {
  tanya: string
  petunjuk: string
  /** `alasan` tampil setelah jawaban dikunci: untuk yang keliru, jelaskan salah pahamnya. */
  opsi: { teks: string; alasan: string }[]
  benar: number
}

/** `**tebal**` dan `[[istilah]]` atau `[[teks|istilah]]` dikenali di semua isi. */
export type Blok =
  | { jenis: 'teks'; judul?: string; isi: string[]; atur?: Atur }
  | { jenis: 'fase'; judul: string; pengantar?: string; butir: { nama: string; isi: string; poin?: string[]; atur: Atur }[] }
  | { jenis: 'daftar'; judul: string; pengantar?: string; butir: [nama: string, isi: string][]; atur?: Atur }
  | { jenis: 'tabel'; judul: string; pengantar?: string; kepala: string[]; baris: string[][] }
  | { jenis: 'awas'; salah: string; benar: string }
  | { jenis: 'tahu'; isi: string }
  | { jenis: 'sisip'; judul: string; pengantar?: string; nama: string; atur?: Atur }

export type Susunan = { perintah: string; urutan: string[]; pengecoh?: string[]; benar: string }

export type Bagian = {
  id: string
  judul: string
  /** Pertanyaan pancingan dari kehidupan nyata. */
  tanya: string
  tebak: { tanya: string; opsi: { teks: string; tanggapan: string }[] }
  coba: { judul: string; ajakan: string; awal: Atur; tugas: { teks: string; cek: (a: Atur) => boolean }[] }
  hasil: string
  jelas: Blok[]
  simpul: Susunan
  soal: Soal[]
  /** Satu kalimat untuk halaman rangkuman. */
  inti: string
}

export type Modul = {
  id: string
  /** Simbol di peta.ts. */
  simbol: string
  judul: string
  subjek: Subjek
  ajakan: string
  /** Permainan 3D di halaman sendiri, kalau modulnya punya. */
  jelajah?: { judul: string; ajakan: string; tombol: string; alamat: string; gambar: string; ruang: number }
  bagian: Bagian[]
  uji: (Soal & { bagian: string })[]
  glosarium: Record<string, string>
  sumber: { nama: string; url: string }[]
  /** Hanya guru peninjau yang boleh mengubahnya menjadi 'reviewed'. */
  reviewStatus: 'needs-review' | 'reviewed'
}
