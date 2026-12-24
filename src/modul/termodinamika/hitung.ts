/** Hitungan di balik modul termodinamika. Fungsi murni, jadi bisa diuji tanpa WebGL. Tekanan dalam kPa dan volume dalam liter, jadi hasil kalinya langsung joule. */
export const R = 8.31
export const BOLTZMANN = 1.38e-23
export const kelvin = (c: number) => c + 273

/** Tekanan gas ideal dalam kPa. `n` dalam mol, `T` dalam kelvin, `V` dalam liter. */
export const tekanan = (n: number, T: number, V: number) => (n * R * T) / V
/** Massa molar dalam kg/mol. */
export const GAS = { helium: { nama: 'Helium', M: 0.004 }, nitrogen: { nama: 'Nitrogen', M: 0.028 }, co2: { nama: 'Karbon dioksida', M: 0.044 } } as const
export type Gas = keyof typeof GAS
export const vrms = (T: number, M: number) => Math.sqrt((3 * R * T) / M)
/** Energi kinetik rata-rata satu partikel, dalam joule. */
export const energiKinetik = (T: number) => 1.5 * BOLTZMANN * T
/** Sebaran laju Maxwell-Boltzmann, belum dinormalkan. `x`: laju dibagi laju efektifnya. */
export const sebaran = (x: number) => x * x * Math.exp(-1.5 * x * x)

export const hukumPertama = (Q: number, W: number) => Q - W

// ---------------------------------------------------------------- Empat proses, semuanya dari keadaan awal yang sama
/** Gas monoatomik. */
export const GAMMA = 5 / 3
export const AWAL = { P: 100, V: 2, T: 300 } as const
const nR = (AWAL.P * AWAL.V) / AWAL.T
export type Proses = 'isobar' | 'isokhor' | 'isoterm' | 'adiabat'
export type Gerak = { P: number; V: number; T: number; Q: number; W: number; dU: number }
/** Keadaan gas setelah proses `p` berjalan sejauh `u` (0 sampai 1). Volumenya, atau tekanannya di isokhor, menjadi dua kali lipat. */
export function proses(p: Proses, u: number): Gerak {
  const kali = 1 + u
  const V = p === 'isokhor' ? AWAL.V : AWAL.V * kali
  const T = p === 'isoterm' ? AWAL.T : p === 'adiabat' ? AWAL.T * kali ** (1 - GAMMA) : AWAL.T * kali
  const P = (nR * T) / V
  const dU = 1.5 * nR * (T - AWAL.T)
  const W = p === 'isokhor' ? 0 : p === 'isobar' ? AWAL.P * (V - AWAL.V) : p === 'isoterm' ? nR * T * Math.log(kali) : -dU
  return { P, V, T, W, dU, Q: dU + W }
}

/** Suhu setelah gas dimampatkan cepat, tanpa sempat melepas kalor. Untuk udara, `gamma` 1,4. */
export const mampat = (T: number, rasio: number, gamma = 1.4) => T * rasio ** (gamma - 1)

// ---------------------------------------------------------------- Mesin dan pendingin
export const efisiensi = (Qh: number, Qc: number) => 1 - Qc / Qh
export const carnot = (Tc: number, Th: number) => 1 - Tc / Th
export const otto = (r: number) => 1 - r ** -0.4
export type Titik = { P: number; V: number; T: number }
const titik = (k: number, T: number, V: number): Titik => ({ P: (k * T) / V, V, T })
/** Perbandingan volume di mesin contoh. Mesin sungguhan sekitar 9 sampai 10. */
export const RASIO = 4
const [T2, T3] = [mampat(300, RASIO), 1200]
const V3 = 2 * 2 ** 1.5
/** Empat sudut siklusnya. Sesudah sudut keempat, gasnya kembali ke sudut pertama. */
export const SIKLUS = {
  otto: { sudut: [titik(4 / 3, 300, 4), titik(4 / 3, T2, 1), titik(4 / 3, T3, 1), titik(4 / 3, T3 / RASIO ** 0.4, 4)], gamma: 1.4, lengkung: ['adiabat', 'isokhor', 'adiabat', 'isokhor'] },
  carnot: { sudut: [titik(1 / 3, 600, 1), titik(1 / 3, 600, 2), titik(1 / 3, 300, V3), titik(1 / 3, 300, V3 / 2)], gamma: GAMMA, lengkung: ['isoterm', 'adiabat', 'isoterm', 'adiabat'] },
} as const
export type Mesin = keyof typeof SIKLUS
/** Keadaan gas di siklusnya. `t` dari 0 sampai 4, satu satuan untuk tiap proses. */
export function siklus(m: Mesin, t: number): Titik {
  const { sudut, gamma, lengkung } = SIKLUS[m]
  const i = Math.floor(((t % 4) + 4) % 4)
  const u = (((t % 4) + 4) % 4) - i
  const [a, b] = [sudut[i], sudut[(i + 1) % 4]]
  const k = (a.P * a.V) / a.T
  if (lengkung[i] === 'isokhor') return titik(k, a.T + (b.T - a.T) * u, a.V)
  const V = a.V + (b.V - a.V) * u
  return titik(k, lengkung[i] === 'isoterm' ? a.T : a.T * (a.V / V) ** (gamma - 1), V)
}
/** Dari 1.000 J kalor yang masuk: yang menjadi usaha dan yang dibuang. */
export const bagiKalor = (e: number, masuk = 1000) => ({ masuk, usaha: masuk * e, buang: masuk * (1 - e) })

export const copKulkas = (Qc: number, W: number) => Qc / W

// ---------------------------------------------------------------- Entropi
/** Perubahan entropi total saat kalor `Q` pindah dari benda bersuhu `Th` ke benda bersuhu `Tc`. */
export const entropi = (Q: number, Th: number, Tc: number) => Q / Tc - Q / Th
/** Banyaknya susunan dengan `k` koin angka dari `n` koin. */
export const susunan = (n: number, k: number) => Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1)
export const suhuCampuran = (m1: number, t1: number, m2: number, t2: number) => (m1 * t1 + m2 * t2) / (m1 + m2)
