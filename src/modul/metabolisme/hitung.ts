/** Hitungan sederhana di balik modul metabolisme. Fungsi murni, jadi bisa diuji tanpa WebGL. */

/** Hasil tiap tahap respirasi untuk satu glukosa. ATP-nya yang langsung jadi, belum termasuk rantai elektron. */
export const TAHAP = [
  { nama: 'Glikolisis', tempat: 'Sitosol', atp: 2, nadh: 2, fadh: 0, co2: 0 },
  { nama: 'Oksidasi piruvat', tempat: 'Matriks', atp: 0, nadh: 2, fadh: 0, co2: 2 },
  { nama: 'Siklus Krebs', tempat: 'Matriks', atp: 2, nadh: 6, fadh: 2, co2: 4 },
] as const
export const jumlah = (k: 'atp' | 'nadh' | 'fadh' | 'co2', sampai: number = TAHAP.length) => TAHAP.slice(0, sampai).reduce((n, x) => n + x[k], 0)
/** ATP dari satu glukosa. `sitosol`: nilai NADH dari glikolisis, yang harus dioper dulu ke dalam mitokondria. */
export const panen = (perNadh: number, perFadh: number, sitosol = perNadh) => jumlah('atp') + TAHAP[0].nadh * sitosol + (jumlah('nadh') - TAHAP[0].nadh) * perNadh + jumlah('fadh') * perFadh
/** Energi satu mol glukosa dan satu mol ATP pada keadaan baku, dalam kJ. */
export const [ENERGI_GLUKOSA, ENERGI_ATP] = [2880, 30.5]
export const efisiensi = (atp: number) => (atp * ENERGI_ATP) / ENERGI_GLUKOSA
/** Glukosa yang dibutuhkan untuk sejumlah ATP. */
export const butuhGlukosa = (atp: number, cara: 'aerob' | 'fermentasi') => atp / (cara === 'aerob' ? panen(2.5, 1.5) : TAHAP[0].atp)

export const ENZIM = {
  amilase: { nama: 'Amilase', tempat: 'mulut', ph: 6.8, lebar: 1.3 },
  pepsin: { nama: 'Pepsin', tempat: 'lambung', ph: 2, lebar: 1 },
  tripsin: { nama: 'Tripsin', tempat: 'usus halus', ph: 8, lebar: 1.2 },
} as const
export type Enzim = keyof typeof ENZIM
/** Pengaruh suhu: berlipat dua tiap naik 10 °C, lalu jatuh karena bentuknya rusak. Puncaknya 1, di 37 °C. */
export const pengaruhSuhu = (c: number) => 2 ** ((c - 37) / 10) / (1 + Math.exp((c - 40.77) / 2.2)) / 0.8475
/** Kerja enzim dalam persen dari kerja terbaiknya. */
export const aktivitas = (e: Enzim, suhu: number, ph: number) => 100 * pengaruhSuhu(suhu) * Math.exp(-(((ph - ENZIM[e].ph) / ENZIM[e].lebar) ** 2))

export type Hambat = 'tanpa' | 'saing' | 'alosterik'
/** Laju enzim pada kadar substrat `s`. Pesaing bisa dikalahkan substrat, yang alosterik tidak. */
export const lajuEnzim = (s: number, hambat: Hambat = 'tanpa') => ((hambat === 'alosterik' ? 40 : 100) * s) / (5 * (hambat === 'saing' ? 4 : 1) + s)

const PUNCAK = { a: [[430, 18, 1], [664, 13, 0.78]], b: [[460, 17, 1], [647, 13, 0.36]], karotenoid: [[450, 26, 0.8], [482, 16, 0.6]] } as const
export type Pigmen = keyof typeof PUNCAK
/** Seberapa kuat pigmen menyerap cahaya `nm`, 0 sampai 1. Skema, dengan puncak di letak yang sebenarnya. */
export const serapan = (p: Pigmen, nm: number) => Math.min(1, PUNCAK[p].reduce((n, [di, lebar, tinggi]) => n + tinggi * Math.exp(-(((nm - di) / lebar) ** 2) / 2), 0))
export const serapanDaun = (nm: number) => Math.min(1, 0.08 + serapan('a', nm) * 0.75 + serapan('b', nm) * 0.55 + serapan('karotenoid', nm) * 0.45)

export type Pembatas = 'cahaya' | 'co2' | 'suhu'
/** Laju fotosintesis dalam persen. Yang menentukan hanya faktor yang paling kurang. `cahaya` dalam persen, `co2` dalam persen udara. */
export function fotosintesis(cahaya: number, co2: number, suhu: number): { laju: number; batas: Pembatas } {
  const isi: [Pembatas, number][] = [['cahaya', cahaya * 1.25], ['co2', co2 * 1250], ['suhu', 110 * Math.exp(-(((suhu - 30) / 13) ** 2))]]
  const [batas, laju] = isi.reduce((a, b) => (b[1] < a[1] ? b : a))
  return { laju: Math.min(100, laju), batas }
}
/** Oksigen bersih yang keluar dari daun. Negatif berarti daun mengambil oksigen. */
export const RESPIRASI_DAUN = 10
export const oksigenBersih = (cahaya: number) => fotosintesis(cahaya, 0.08, 30).laju - RESPIRASI_DAUN

/** Kebutuhan dan hasil siklus Calvin untuk sejumlah CO2. */
export const calvin = (co2: number) => ({ atp: 3 * co2, nadph: 2 * co2, g3p: co2 / 3, glukosa: co2 / 6 })
/** Banyaknya atom karbon di tiap molekul yang disebut di modul ini. */
export const KARBON = { glukosa: 6, piruvat: 3, asetil: 2, oksaloasetat: 4, sitrat: 6, laktat: 3, etanol: 2, co2: 1, rubp: 5, pga: 3, g3p: 3 } as const
