/** Hitungan di balik modul elektrokimia. Fungsi murni, jadi bisa diuji tanpa WebGL. */

/** Tetapan Faraday yang dibulatkan, seperti di soal SMA. Nilai tepatnya 96.485,33 C/mol. */
export const F = 96500

// ---------------------------------------------------------------- Potensial elektrode
/** `E`: potensial reduksi standar dalam volt, dibulatkan dua angka. `n`: elektron yang dilepas tiap atom. `Ar`: massa atom relatif. */
export const LOGAM = {
  Mg: { nama: 'Magnesium', ion: 'Mg²⁺', n: 2, E: -2.37, Ar: 24.3 },
  Al: { nama: 'Aluminium', ion: 'Al³⁺', n: 3, E: -1.66, Ar: 27 },
  Zn: { nama: 'Seng', ion: 'Zn²⁺', n: 2, E: -0.76, Ar: 65.4 },
  Fe: { nama: 'Besi', ion: 'Fe²⁺', n: 2, E: -0.45, Ar: 55.8 },
  Ni: { nama: 'Nikel', ion: 'Ni²⁺', n: 2, E: -0.26, Ar: 58.7 },
  Sn: { nama: 'Timah', ion: 'Sn²⁺', n: 2, E: -0.14, Ar: 118.7 },
  Pb: { nama: 'Timbal', ion: 'Pb²⁺', n: 2, E: -0.13, Ar: 207.2 },
  H: { nama: 'Hidrogen', ion: 'H⁺', n: 1, E: 0, Ar: 1 },
  Cu: { nama: 'Tembaga', ion: 'Cu²⁺', n: 2, E: 0.34, Ar: 63.5 },
  Ag: { nama: 'Perak', ion: 'Ag⁺', n: 1, E: 0.8, Ar: 107.9 },
  Au: { nama: 'Emas', ion: 'Au³⁺', n: 3, E: 1.5, Ar: 197 },
} as const
export type Logam = keyof typeof LOGAM
/** Dari yang paling mudah melepas elektron ke yang paling sulit. */
export const DERET = Object.keys(LOGAM) as Logam[]

const bulat = (x: number) => Math.round(x * 100) / 100
/** Potensial sel standar dalam volt. */
export const eSel = (katode: Logam, anode: Logam) => bulat(LOGAM[katode].E - LOGAM[anode].E)
/** Dua logam yang dipasangkan: yang potensialnya lebih kecil menjadi anode. */
export const pasangan = (a: Logam, b: Logam) => (LOGAM[a].E <= LOGAM[b].E ? { anode: a, katode: b, E: eSel(b, a) } : { anode: b, katode: a, E: eSel(a, b) })
/** Logam `m` mendesak ion logam lain dari larutannya hanya kalau ia lebih mudah melepas elektron. */
export const mendesak = (m: Logam, ion: Logam) => LOGAM[m].E < LOGAM[ion].E
/** Elektron yang berpindah di persamaan yang sudah setara. */
export const elektronSetara = (a: Logam, b: Logam) => {
  const [x, y] = [LOGAM[a].n, LOGAM[b].n]
  const fpb = (p: number, q: number): number => (q ? fpb(q, p % q) : p)
  return (x * y) / fpb(x, y)
}
/** Energi bebas standar dalam kilojoule. Negatif berarti reaksinya berjalan sendiri. */
export const energiBebas = (n: number, E: number) => (-n * F * E) / 1000

// ---------------------------------------------------------------- Elektrolisis
export type Kation = 'Na⁺' | 'K⁺' | 'Mg²⁺' | 'Al³⁺' | 'H⁺' | 'Cu²⁺' | 'Ag⁺' | 'Ni²⁺' | 'Zn²⁺'
export type Anion = 'Cl⁻' | 'Br⁻' | 'I⁻' | 'OH⁻' | 'SO₄²⁻' | 'NO₃⁻' | 'O²⁻'
export type Batang = 'C' | 'Pt' | 'Cu' | 'Ag' | 'Ni'
/** `zat`: yang terbentuk. `asal`: yang bereaksi di elektrode itu. */
export type Ruas = { zat: string; asal: 'ion' | 'air' | 'elektrode'; reaksi: string }
/** Ion yang di dalam air selalu kalah dari airnya sendiri. */
const KALAH_KATODE: readonly Kation[] = ['Na⁺', 'K⁺', 'Mg²⁺', 'Al³⁺']
const KALAH_ANODE: readonly Anion[] = ['SO₄²⁻', 'NO₃⁻']
const DI_KATODE: Record<Kation, Ruas> = {
  'Na⁺': { zat: 'Na', asal: 'ion', reaksi: 'Na⁺ + e⁻ → Na' },
  'K⁺': { zat: 'K', asal: 'ion', reaksi: 'K⁺ + e⁻ → K' },
  'Mg²⁺': { zat: 'Mg', asal: 'ion', reaksi: 'Mg²⁺ + 2e⁻ → Mg' },
  'Al³⁺': { zat: 'Al', asal: 'ion', reaksi: 'Al³⁺ + 3e⁻ → Al' },
  'H⁺': { zat: 'H₂', asal: 'ion', reaksi: '2H⁺ + 2e⁻ → H₂' },
  'Cu²⁺': { zat: 'Cu', asal: 'ion', reaksi: 'Cu²⁺ + 2e⁻ → Cu' },
  'Ag⁺': { zat: 'Ag', asal: 'ion', reaksi: 'Ag⁺ + e⁻ → Ag' },
  'Ni²⁺': { zat: 'Ni', asal: 'ion', reaksi: 'Ni²⁺ + 2e⁻ → Ni' },
  'Zn²⁺': { zat: 'Zn', asal: 'ion', reaksi: 'Zn²⁺ + 2e⁻ → Zn' },
}
const AIR_KATODE: Ruas = { zat: 'H₂', asal: 'air', reaksi: '2H₂O + 2e⁻ → H₂ + 2OH⁻' }
const AIR_ANODE: Ruas = { zat: 'O₂', asal: 'air', reaksi: '2H₂O → O₂ + 4H⁺ + 4e⁻' }
const DI_ANODE: Record<Exclude<Anion, 'SO₄²⁻' | 'NO₃⁻'>, Ruas> = {
  'Cl⁻': { zat: 'Cl₂', asal: 'ion', reaksi: '2Cl⁻ → Cl₂ + 2e⁻' },
  'Br⁻': { zat: 'Br₂', asal: 'ion', reaksi: '2Br⁻ → Br₂ + 2e⁻' },
  'I⁻': { zat: 'I₂', asal: 'ion', reaksi: '2I⁻ → I₂ + 2e⁻' },
  'OH⁻': { zat: 'O₂', asal: 'ion', reaksi: '4OH⁻ → O₂ + 2H₂O + 4e⁻' },
  'O²⁻': { zat: 'O₂', asal: 'ion', reaksi: '2O²⁻ → O₂ + 4e⁻' },
}
const LARUT: Partial<Record<Batang, Ruas>> = {
  Cu: { zat: 'Cu²⁺', asal: 'elektrode', reaksi: 'Cu → Cu²⁺ + 2e⁻' },
  Ag: { zat: 'Ag⁺', asal: 'elektrode', reaksi: 'Ag → Ag⁺ + e⁻' },
  Ni: { zat: 'Ni²⁺', asal: 'elektrode', reaksi: 'Ni → Ni²⁺ + 2e⁻' },
}
/** Hasil elektrolisis menurut aturan yang dipakai di SMA: larutan cukup pekat, dan anodenya hanya larut kalau bukan karbon atau platina. */
export function elektrolisis(kation: Kation, anion: Anion, { leleh = false, anode = 'C' }: { leleh?: boolean; anode?: Batang } = {}): { katode: Ruas; anode: Ruas } {
  return {
    katode: !leleh && KALAH_KATODE.includes(kation) ? AIR_KATODE : DI_KATODE[kation],
    anode: LARUT[anode] ?? (KALAH_ANODE.includes(anion) ? AIR_ANODE : DI_ANODE[anion as keyof typeof DI_ANODE]),
  }
}

/** Enam wadah yang bisa dipilih di model 3D. */
export const WADAH = {
  leleh: { kation: 'Na⁺', anion: 'Cl⁻', leleh: true, anode: 'C' },
  garam: { kation: 'Na⁺', anion: 'Cl⁻', leleh: false, anode: 'C' },
  iodida: { kation: 'K⁺', anion: 'I⁻', leleh: false, anode: 'C' },
  sulfat: { kation: 'Na⁺', anion: 'SO₄²⁻', leleh: false, anode: 'C' },
  tembaga: { kation: 'Cu²⁺', anion: 'SO₄²⁻', leleh: false, anode: 'C' },
  murni: { kation: 'Cu²⁺', anion: 'SO₄²⁻', leleh: false, anode: 'Cu' },
} as const satisfies Record<string, { kation: Kation; anion: Anion; leleh: boolean; anode: Batang }>
export type Wadah = keyof typeof WADAH
export const hasilWadah = (w: Wadah) => elektrolisis(WADAH[w].kation, WADAH[w].anion, WADAH[w])

// ---------------------------------------------------------------- Hukum Faraday
/** Muatan dalam coulomb. `I` dalam ampere, `t` dalam sekon. */
export const muatan = (I: number, t: number) => I * t
export const molElektron = (I: number, t: number) => muatan(I, t) / F
/** Massa zat yang mengendap dalam gram. */
export const massa = (m: Logam, I: number, t: number) => (LOGAM[m].Ar / LOGAM[m].n) * molElektron(I, t)
/** Arus yang dibutuhkan untuk mengendapkan `g` gram dalam `t` sekon. */
export const arusUntuk = (m: Logam, g: number, t: number) => (g * F * LOGAM[m].n) / (LOGAM[m].Ar * t)

// ---------------------------------------------------------------- Korosi
export type Tabung = 'kering' | 'minyak' | 'air' | 'garam' | 'seng' | 'tembaga'
/** Seberapa cepat paku berkarat, dibandingkan dengan paku di air biasa. Angka gambar, bukan hasil ukur: urutannya yang dipakai. */
export const LAJU_KARAT: Record<Tabung, number> = { kering: 0, minyak: 0, air: 1, garam: 1.9, seng: 0, tembaga: 2.4 }
/** Bagian permukaan yang sudah berkarat setelah `hari`, dari 0 sampai 1. */
export const karat = (t: Tabung, hari: number) => 1 - Math.exp((-LAJU_KARAT[t] * hari) / 6)

// ---------------------------------------------------------------- Tulisan angka
/** Angka dengan koma dan jumlah desimal yang tetap, misalnya 1,10. */
export const tetap = (x: number, n = 2) => x.toFixed(n).replace('.', ',').replace(/^-(?=.*[1-9])/, '−').replace(/^-/, '')
export const volt = (E: number) => `${tetap(E)} V`
