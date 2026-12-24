/** Hitungan di balik modul relativitas khusus. Fungsi murni, jadi bisa diuji tanpa WebGL. `b` selalu laju dibagi laju cahaya. */
export const C = 299792458
export const EV = 1.602176634e-19

// ---------------------------------------------------------------- Faktor Lorentz
export const gamma = (b: number) => 1 / Math.sqrt(1 - b * b)
/** Laju yang menghasilkan faktor Lorentz `g`. */
export const lajuDari = (g: number) => Math.sqrt(1 - 1 / (g * g))
/** Selang waktu menurut pengamat yang melihat jamnya bergerak. `t0`: selang di jam itu sendiri. */
export const pemuaian = (t0: number, b: number) => t0 * gamma(b)
/** Panjang benda menurut pengamat yang melihatnya bergerak. `L0`: panjang diamnya. */
export const penyusutan = (L0: number, b: number) => L0 / gamma(b)
/** Laju benda `u` di dalam kereta berlaju `v`, dilihat dari peron. Ketiganya dibagi c. */
export const jumlah = (u: number, v: number) => (u + v) / (1 + u * v)

// ---------------------------------------------------------------- Keserentakan
/** Lampu di tengah gerbong menyala. Saat cahayanya sampai di kedua pintu menurut peron, dalam satuan waktu tiba menurut penumpang. */
export const tiba = (b: number) => ({ belakang: 1 / (gamma(b) * (1 + b)), depan: 1 / (gamma(b) * (1 - b)) })

// ---------------------------------------------------------------- Momentum dan energi
/** Momentum dibagi mc. */
export const momentum = (b: number) => b * gamma(b)
/** Energi kinetik dibagi mc². */
export const kinetik = (b: number) => gamma(b) - 1
export const kinetikLama = (b: number) => (b * b) / 2
/** Energi diam dalam joule untuk massa dalam kilogram. */
export const energiDiam = (m: number) => m * C * C
export const MASSA = { elektron: 9.1093837e-31, proton: 1.67262192e-27 } as const
/** Massa atom dalam satuan massa atom, dan energi tiap satuannya dalam MeV. */
export const U = { hidrogen: 1.007825, helium: 4.002602, MeV: 931.494 } as const
export const LEBUR = 4 * U.hidrogen - U.helium

// ---------------------------------------------------------------- Muon
/** Umur rata-rata muon yang diam, dalam sekon. */
export const UMUR_MUON = 2.197e-6
/** Bagian muon yang masih ada setelah menempuh `h` meter. `biasa`: kalau waktunya tidak memuai. */
export const sisaMuon = (h: number, b: number, biasa = false) => Math.exp(-h / (b * C * UMUR_MUON * (biasa ? 1 : gamma(b))))

// ---------------------------------------------------------------- Kota Cahaya Lambat
/** Laju cahaya di kota permainan, dalam km/jam. */
export const C_KOTA = 30
