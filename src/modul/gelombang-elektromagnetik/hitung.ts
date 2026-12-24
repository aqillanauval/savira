/** Hitungan di balik modul gelombang elektromagnetik. Fungsi murni, jadi bisa diuji tanpa WebGL. Satuannya SI kecuali disebut lain. */
export const C = 299792458
export const EPS0 = 8.854e-12
export const MU0 = 4e-7 * Math.PI
export const H = 6.626e-34
export const EV = 1.602e-19

// ---------------------------------------------------------------- Laju, panjang gelombang, dan frekuensi
export const lambda = (f: number, n = 1) => C / n / f
export const frekuensi = (lam: number) => C / lam
export const BAHAN = {
  hampa: { nama: 'Udara', n: 1 },
  air: { nama: 'Air', n: 1.33 },
  kaca: { nama: 'Kaca', n: 1.5 },
} as const
export type Bahan = keyof typeof BAHAN

// ---------------------------------------------------------------- Medan, intensitas, dan foton
/** Medan magnet puncak dalam tesla untuk medan listrik puncak `E` dalam V/m. */
export const medanMagnet = (E: number) => E / C
/** Intensitas rata-rata dalam W/m² untuk medan listrik puncak `E`. */
export const intensitas = (E: number) => (C * EPS0 * E * E) / 2
export const medanListrik = (I: number) => Math.sqrt((2 * I) / (C * EPS0))
/** Intensitas pada jarak `r` dari sumber yang memancar sama kuat ke segala arah. */
export const sebar = (P: number, r: number) => P / (4 * Math.PI * r * r)
/** Energi satu foton dalam elektronvolt. */
export const foton = (lam: number) => (H * C) / lam / EV
/** Energi foton yang kira-kira cukup untuk mengion, dalam elektronvolt. Batas pastinya berbeda untuk tiap zat. */
export const BATAS_ION = 10

// ---------------------------------------------------------------- Polarisasi
const rad = (derajat: number) => (derajat * Math.PI) / 180
/** Bagian intensitas yang lolos dari filter kedua, dengan sudut dalam derajat (hukum Malus). */
export const malus = (sudut: number) => Math.cos(rad(sudut)) ** 2
/** Bagian yang lolos dari dua filter bersilangan kalau di antaranya diselipkan filter bersudut `sudut`. */
export const lewatTiga = (sudut: number) => malus(sudut) * malus(90 - sudut)
/** Sudut datang saat cahaya pantulnya terpolarisasi penuh. */
export const brewster = (n: number) => (Math.atan(n) * 180) / Math.PI

// ---------------------------------------------------------------- Radio dan radar
/** Panjang antena tegak seperempat panjang gelombang. */
export const antena = (f: number) => lambda(f) / 4
export const resonansi = (L: number, kap: number) => 1 / (2 * Math.PI * Math.sqrt(L * kap))
export const kapasitorUntuk = (f: number, L: number) => 1 / ((2 * Math.PI * f) ** 2 * L)
/** Jarak benda kalau gemanya kembali setelah `t` sekon. Gelombangnya menempuh jarak itu dua kali. */
export const jarakGema = (t: number) => (C * t) / 2
export const waktuGema = (d: number) => (2 * d) / C

// ---------------------------------------------------------------- Spektrum
export type Jenis = 'radio' | 'mikro' | 'inframerah' | 'tampak' | 'ultraviolet' | 'sinarx' | 'gamma'
export type Pita = {
  id: Jenis
  nama: string
  /** Batas panjang gelombangnya dalam meter: terpanjang lalu terpendek. Di kenyataan batasnya saling tumpang tindih. */
  dari: number
  sampai: number
  /** Panjang gelombang contoh yang digambar, dan benda yang seukuran dengannya. */
  contoh: number
  seukur: string
  warna: string
  /** Yang terjadi di tubuh, untuk adegan dan keterangannya. */
  tubuh: string
}
/** Urut dari panjang gelombang terpanjang. */
export const SPEKTRUM: readonly Pita[] = [
  { id: 'radio', nama: 'Gelombang radio', dari: 1e5, sampai: 1, contoh: 3, seukur: 'mobil kecil', warna: '#e2643f', tubuh: 'Sebagian besar lewat begitu saja.' },
  { id: 'mikro', nama: 'Gelombang mikro', dari: 1, sampai: 1e-3, contoh: 0.12, seukur: 'cangkir', warna: '#f2a03d', tubuh: 'Molekul air di dalam daging ikut bergoyang dan memanas.' },
  { id: 'inframerah', nama: 'Inframerah', dari: 1e-3, sampai: 7e-7, contoh: 1e-5, seukur: 'sel darah', warna: '#d63a63', tubuh: 'Diserap di permukaan kulit dan terasa hangat.' },
  { id: 'tampak', nama: 'Cahaya tampak', dari: 7e-7, sampai: 4e-7, contoh: 5.5e-7, seukur: 'bakteri', warna: '#2fa866', tubuh: 'Dipantulkan dan diserap kulit. Yang terpantul bisa kita lihat.' },
  { id: 'ultraviolet', nama: 'Ultraviolet', dari: 4e-7, sampai: 1e-8, contoh: 1e-7, seukur: 'virus', warna: '#8a5be0', tubuh: 'Berhenti di kulit, tetapi bisa merusak DNA sel kulit.' },
  { id: 'sinarx', nama: 'Sinar-X', dari: 1e-8, sampai: 1e-11, contoh: 1e-10, seukur: 'atom', warna: '#3d8fe0', tubuh: 'Menembus daging, tetapi banyak yang tertahan di tulang.' },
  { id: 'gamma', nama: 'Sinar gamma', dari: 1e-11, sampai: 1e-15, contoh: 1e-12, seukur: 'bagian dalam atom', warna: '#1f9c95', tubuh: 'Menembus tulang juga, dan mengion sepanjang jalannya.' },
]
export const pita = (id: Jenis) => SPEKTRUM.find((p) => p.id === id)!
export const jenisDari = (lam: number) => SPEKTRUM.find((p) => lam > p.sampai) ?? SPEKTRUM[SPEKTRUM.length - 1]
/** Sanggup melepas elektron dari atom. Ultraviolet hanya sebagian, jadi tidak dijawab di sini. */
export const mengion = (id: Jenis) => id === 'sinarx' || id === 'gamma'
