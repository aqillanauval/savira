import type { Kelas } from '../materi/peta.ts'
import { DAFTAR } from '../modul/daftar.ts'

/** Aturan akun dan poin. Dipakai formulir di peramban dan diperiksa ulang di server, jadi keduanya tidak pernah berbeda. */

/** Teman-teman Vira yang bisa menjadi wajah akun. */
export const RUPA = ['langit', 'daun', 'bara', 'lebah', 'anggur', 'salju', 'arang', 'delima'] as const
export type Rupa = (typeof RUPA)[number]
export const NAMA_RUPA: Record<Rupa, string> = { langit: 'Langit', daun: 'Daun', bara: 'Bara', lebah: 'Lebah', anggur: 'Anggur', salju: 'Salju', arang: 'Arang', delima: 'Delima' }
export const KELAS = ['X', 'XI', 'XII'] as const satisfies readonly Kelas[]

export type Akun = { nama: string; kelas: Kelas; rupa: Rupa; /** Terlihat di papan peringkat. */ tampil: boolean; sejak: string }
/** Modul yang sedang atau sudah dicoba tanpa akun. `sisa` dalam milidetik, 0 berarti habis. */
export type Tamu = { modul: string; sisa: number }

/** Sekali coba tanpa akun: satu modul beserta permainannya, selama ini sejak dibuka. */
export const LAMA_COBA = 3 * 36e5

// ---------------------------------------------------------------- Nama dan kata sandi
export const PANJANG_NAMA = [3, 20] as const
export const PANJANG_SANDI = [8, 128] as const
const KASAR = ['anjing', 'bangsat', 'kontol', 'ngentot', 'jancok', 'goblok', 'tolol', 'pelacur', 'jembut', 'fuck', 'bitch', 'bokep']
const UMUM = ['12345678', '123456789', '1234567890', '11111111', '00000000', '87654321', '12341234', '11223344', 'password', 'password1', 'passw0rd', 'qwertyui', 'qwerty123', 'qwertyuiop', 'asdfghjk', '1q2w3e4r', 'abcd1234', 'abc12345', 'iloveyou', 'indonesia', 'bismillah', 'bismillah123', 'alhamdulillah', 'katasandi', 'sayangku', 'sayang123', 'rahasia123', 'doraemon', 'sekolah123', 'admin123', 'savira123', 'sunshine', 'football', 'princess', 'jakarta123', 'garuda123']

/** Kalimat untuk siswa, atau null kalau sudah beres. */
export function periksaNama(nama: string): string | null {
  if (nama.length < PANJANG_NAMA[0]) return `Minimal ${PANJANG_NAMA[0]} karakter.`
  if (nama.length > PANJANG_NAMA[1]) return `Maksimal ${PANJANG_NAMA[1]} karakter.`
  if (!/^[a-z0-9_.]+$/i.test(nama)) return 'Pakai huruf, angka, titik, atau garis bawah saja, tanpa spasi.'
  if (!/^[a-z]/i.test(nama)) return 'Awali dengan huruf.'
  const polos = nama.toLowerCase().replace(/[_.]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a')
  if (KASAR.some((k) => polos.includes(k))) return 'Nama ini tidak bisa dipakai. Pilih yang lain.'
  return null
}
export function periksaSandi(sandi: string, nama = ''): string | null {
  if (sandi.length < PANJANG_SANDI[0]) return `Minimal ${PANJANG_SANDI[0]} karakter.`
  if (sandi.length > PANJANG_SANDI[1]) return `Maksimal ${PANJANG_SANDI[1]} karakter.`
  const kecil = sandi.toLowerCase()
  if (UMUM.includes(kecil) || new Set(kecil).size < 4) return 'Terlalu mudah ditebak. Coba gabungkan tiga kata yang tidak berhubungan.'
  if (nama && kecil.includes(nama.toLowerCase())) return 'Jangan memakai nama penggunamu di kata sandi.'
  return null
}

// ---------------------------------------------------------------- Poin
/** Hanya jawaban pertama tanpa petunjuk yang bernilai penuh. Benar sesudahnya tetap dihargai, sekali saja. */
export const POIN = { soal: 10, uji: 15, ruang: 20, nanti: 5 }

export const PANGKAT = [
  { nama: 'Pengamat', dari: 0 },
  { nama: 'Penanya', dari: 100 },
  { nama: 'Perakit', dari: 350 },
  { nama: 'Penguji', dari: 900 },
  { nama: 'Peneliti', dari: 1800 },
  { nama: 'Penemu', dari: 3200 },
  { nama: 'Profesor muda', dari: 5000 },
]
/** Pangkat sekarang, dan pangkat berikutnya kalau masih ada. */
export function pangkat(poin: number) {
  const ke = PANGKAT.findLastIndex((p) => poin >= p.dari)
  return { ke, kini: PANGKAT[ke], berikut: PANGKAT[ke + 1] as (typeof PANGKAT)[number] | undefined }
}

const HARI = 864e5
const WIB = 7 * 36e5
/** Tanggal di Indonesia bagian barat, misalnya 2026-12-25. */
export const tanggal = (ms: number) => new Date(ms + WIB).toISOString().slice(0, 10)
/** Senin pukul 00.00 WIB. Papan mingguan dimulai lagi dari sini. */
export function awalMinggu(ms: number) {
  const hari = Math.floor((ms + WIB) / HARI)
  return (hari - ((hari + 3) % 7)) * HARI - WIB
}
/** Hari berturut-turut yang ada poinnya. Hari ini belum belajar tidak memutus yang kemarin. */
export function beruntun(hari: Record<string, number>, kini: number) {
  let t = hari[tanggal(kini)] ? kini : kini - HARI
  let n = 0
  while (hari[tanggal(t)]) {
    n++
    t -= HARI
  }
  return n
}

export const MAPEL = ['biologi', 'fisika', 'kimia'] as const
export type Mapel = (typeof MAPEL)[number]
export const NAMA_MAPEL: Record<Mapel, string> = { biologi: 'Biologi', fisika: 'Fisika', kimia: 'Kimia' }
export const angka = (n: number) => n.toLocaleString('id-ID')
export const modulMapel = (m: Mapel) => DAFTAR.filter((d) => d.subjek === m).map((d) => d.id)

/** Jawaban /api/belajar. */
export type Ringkasan = { total: number; minggu: number; mapel: Record<Mapel, number>; hari: Record<string, number>; modul: Record<string, number> }
/** Satu baris papan peringkat. */
export type Pemain = { peringkat: number; nama: string; kelas: Kelas; rupa: Rupa; poin: number; total: number; mapel: Record<Mapel, number>; aku: boolean }
export type Papan = { daftar: Pemain[]; /** Barisku, walaupun di luar 50 besar. */ aku: Pemain | null; banyak: number }
