/** Hitungan di balik modul medan listrik. Fungsi murni, jadi bisa diuji tanpa WebGL. Satuannya SI kecuali disebut lain. */
export const K = 8.99e9
export const E_DASAR = 1.602e-19
export const EPS0 = 8.85e-12
export const M_ELEKTRON = 9.11e-31

// ---------------------------------------------------------------- Muatan dan gaya
/** Gaya Coulomb dalam newton. Positif berarti tolak-menolak, negatif tarik-menarik. */
export const coulomb = (q1: number, q2: number, r: number) => (K * q1 * q2) / (r * r)
/** Banyaknya elektron yang berpindah untuk muatan sebesar `q` coulomb. */
export const banyakElektron = (q: number) => Math.abs(q) / E_DASAR
/** Letak muatan ketiga di antara dua muatan sejenis supaya gaya totalnya nol, dihitung dari muatan pertama. */
export const seimbang = (q1: number, q2: number, jarak: number) => jarak / (1 + Math.sqrt(q2 / q1))

// ---------------------------------------------------------------- Medan dan potensial beberapa muatan titik, di satu bidang
export type Muatan = { q: number; x: number; y: number }
/** Kuat medan di titik (x, y), dengan tetapan `k`. */
export function medan(muatan: readonly Muatan[], x: number, y: number, k = 1): [number, number] {
  let [ex, ey] = [0, 0]
  for (const m of muatan) {
    const [dx, dy] = [x - m.x, y - m.y]
    const r2 = Math.max(dx * dx + dy * dy, 1e-9)
    const e = (k * m.q) / (r2 * Math.sqrt(r2))
    ex += e * dx
    ey += e * dy
  }
  return [ex, ey]
}
export const potensial = (muatan: readonly Muatan[], x: number, y: number, k = 1) => muatan.reduce((v, m) => v + (k * m.q) / Math.max(Math.hypot(x - m.x, y - m.y), 1e-6), 0)

type Batas = { x: number; y: number }
/**
 * Satu garis medan dari titik awal. `arah` 1 mengikuti medannya, -1 melawannya.
 * Berhenti saat masuk ke sebuah muatan (`jari`) atau keluar dari `batas`.
 */
export function garisMedan(muatan: readonly Muatan[], awal: readonly [number, number], arah: 1 | -1, batas: Batas, langkah = 0.05, jari = 0.2, maks = 900): [number, number][] {
  const titik: [number, number][] = [[awal[0], awal[1]]]
  let [x, y] = awal
  const satuan = (a: number, b: number): [number, number] => {
    const [ex, ey] = medan(muatan, a, b)
    const n = Math.hypot(ex, ey) || 1
    return [(ex / n) * arah, (ey / n) * arah]
  }
  for (let i = 0; i < maks; i++) {
    // Titik tengah: cukup teliti untuk garis yang halus.
    const [ax, ay] = satuan(x, y)
    const [bx, by] = satuan(x + (ax * langkah) / 2, y + (ay * langkah) / 2)
    x += bx * langkah
    y += by * langkah
    titik.push([x, y])
    if (Math.abs(x) > batas.x || Math.abs(y) > batas.y) break
    if (muatan.some((m) => Math.sign(m.q) === -arah && Math.hypot(x - m.x, y - m.y) < jari)) break
  }
  return titik
}
/** Titik awal garis medan di sekeliling tiap muatan. Banyaknya sebanding dengan besar muatannya. */
export function pangkalGaris(muatan: readonly Muatan[], perSatuan: number, jari = 0.2) {
  return muatan.flatMap((m) => {
    const n = Math.round(Math.abs(m.q) * perSatuan)
    return Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.5) / n) * Math.PI * 2
      return { dari: [m.x + Math.cos(a) * jari, m.y + Math.sin(a) * jari] as [number, number], arah: (m.q > 0 ? 1 : -1) as 1 | -1 }
    })
  })
}

// ---------------------------------------------------------------- Gauss
/** Fluks total lewat permukaan tertutup yang berisi muatan `q`. */
export const fluksTertutup = (q: number) => q / EPS0
/** Fluks medan serba sama lewat bidang datar. `derajat`: sudut antara medan dan garis tegak lurus bidangnya. */
export const fluksBidang = (E: number, A: number, derajat: number) => E * A * Math.cos((derajat * Math.PI) / 180)

// ---------------------------------------------------------------- Potensial dan energi
/** Laju elektron yang dipercepat dari diam oleh beda potensial `V`. */
export const lajuElektron = (V: number) => Math.sqrt((2 * E_DASAR * V) / M_ELEKTRON)
/** Simpangan tetes tinta di kertas. Panjang keping `L`, jarak keping ke kertas `D`, semuanya meter. */
export const simpangan = (qPerM: number, E: number, L: number, D: number, v: number) => (qPerM * E * L * (L / 2 + D)) / (v * v)

// ---------------------------------------------------------------- Kapasitor
/** `kappa`: tetapan dielektrik. `kuat`: medan terbesar yang sanggup ditahan, dalam V/m. */
export const BAHAN = {
  udara: { nama: 'Udara', kappa: 1, kuat: 3e6 },
  kertas: { nama: 'Kertas', kappa: 3.7, kuat: 16e6 },
  kaca: { nama: 'Kaca', kappa: 5.6, kuat: 14e6 },
  teflon: { nama: 'Teflon', kappa: 2.1, kuat: 60e6 },
} as const
export type Bahan = keyof typeof BAHAN
/** Kapasitas keping sejajar dalam farad. `A` dalam m², `d` dalam meter. */
export const kapasitas = (A: number, d: number, kappa = 1) => (kappa * EPS0 * A) / d
export const energiKapasitor = (C: number, V: number) => 0.5 * C * V * V
export const paralel = (...C: number[]) => C.reduce((a, b) => a + b, 0)
export const seri = (...C: number[]) => 1 / C.reduce((a, b) => a + 1 / b, 0)
/** Tegangan terbesar sebelum bahannya tembus. */
export const tembus = (bahan: Bahan, d: number) => BAHAN[bahan].kuat * d

// ---------------------------------------------------------------- Petir
export const LAJU_BUNYI = 343
/** Jarak petir dalam kilometer dari jeda antara kilat dan guntur. */
export const jarakPetir = (detik: number) => (LAJU_BUNYI * detik) / 1000

// ---------------------------------------------------------------- Susunan muatan di model
export type Susun = 'satu' | 'dipol' | 'sejenis' | 'keping'
/** Letaknya dalam sentimeter, besarnya dalam nC. Kedua keping berdiri di x = ±8 cm. */
export const SUSUN: Record<Exclude<Susun, 'keping'>, Muatan[]> = {
  satu: [{ q: 2, x: 0, y: 0 }],
  dipol: [{ q: 2, x: -8, y: 0 }, { q: -2, x: 8, y: 0 }],
  sejenis: [{ q: 2, x: -8, y: 0 }, { q: 2, x: 8, y: 0 }],
}
export const MEDAN_KEPING = 1000
/** Kuat medan (N/C) di titik (x, y) sentimeter. Medan di luar keping dianggap nol. */
export function medanSusun(susun: Susun, x: number, y: number): [number, number] {
  if (susun === 'keping') return Math.abs(x) < 8 && Math.abs(y) < 9 ? [MEDAN_KEPING, 0] : [0, 0]
  const cm = SUSUN[susun].map((m) => ({ q: m.q * 1e-9, x: m.x / 100, y: m.y / 100 }))
  const e = medan(cm, x / 100, y / 100, K)
  // Di dalam sebuah muatan, angkanya tidak bermakna.
  return cm.some((m) => Math.hypot(x / 100 - m.x, y / 100 - m.y) < 0.004) ? [0, 0] : e
}
