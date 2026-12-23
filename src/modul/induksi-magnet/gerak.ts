/** Hitungan fisika di balik model dan permainan induksi magnet. Fungsi murni, jadi bisa diuji tanpa WebGL. */

const RAD = Math.PI / 180

/** Fluks dalam weber. `sudut` dalam derajat, antara medan dan garis normal bidangnya. */
export const fluks = (B: number, A: number, sudut: number) => {
  const f = B * A * Math.cos(sudut * RAD)
  return Math.abs(f) < 1e-12 ? 0 : f
}

/** Benar bila garis gaya mendatar di (y, z) menembus cincin berjari-jari `r` yang garis normalnya diputar `sudut` derajat. */
export const menembus = (y: number, z: number, r: number, sudut: number) => {
  const c = Math.cos(sudut * RAD)
  return Math.abs(c) > 1e-3 && y * y + (z / c) ** 2 < r * r
}

// ---------- Magnet batang dan kumparan ----------
/** Lebar daerah tempat fluksnya berubah, dalam satuan adegan. */
const LEBAR = 1.3
/** Fluks terbesar satu lilitan saat magnetnya tepat di tengah, dalam weber. */
export const FLUKS_MAKS = 0.004
/** Letak magnet sebelum didorong, dari tengah kumparan. */
export const JAUH = 3.2
/** Dorongan cepat empat kali dorongan pelan, dalam satuan adegan per detik. */
export const LAJU = { pelan: 1.2, cepat: 4.8 }

/** Bagian fluks yang masuk kumparan saat pusat magnet sejauh `x`: 1 di tengah, hampir 0 di kejauhan. */
export const fluksRelatif = (x: number) => (1 + (x / LEBAR) ** 2) ** -1.5
const lereng = (x: number) => ((-3 * x) / LEBAR ** 2) * (1 + (x / LEBAR) ** 2) ** -2.5
/**
 * GGL dalam volt untuk magnet di `x` dengan laju `v`. Kumparannya bersumbu x dan magnetnya datang dari kanan.
 * Positif: arus induksinya membuat ujung kanan kumparan menjadi kutub utara. `kutub`: 1 bila utara yang menghadap kumparan.
 */
export const ggl = (x: number, v: number, lilitan: number, kutub: 1 | -1 = 1) => kutub * lilitan * FLUKS_MAKS * lereng(x) * v || 0
/** GGL terbesar selama magnet lewat dengan laju tetap. Terjadi saat jaraknya setengah `LEBAR`. */
export const gglPuncak = (v: number, lilitan: number) => Math.abs(ggl(LEBAR / 2, v, lilitan))
/** Seberapa terang lampunya, 0 sampai 1. Penuh di sekitar 5 volt. */
export const terang = (volt: number) => Math.min(1, Math.abs(volt) / 5) ** 0.7

/** Hukum Lenz: kutub yang muncul di sisi kumparan yang menghadap magnet, dan gaya pada magnetnya. */
export function lenz(kutub: 'U' | 'S', gerak: 'dekat' | 'jauh') {
  const menolak = gerak === 'dekat'
  const lawan = kutub === 'U' ? 'S' : 'U'
  const muncul = menolak ? kutub : lawan
  return {
    kutub: muncul as 'U' | 'S',
    gaya: menolak ? ('tolak' as const) : ('tarik' as const),
    /** Dilihat dari sisi magnet. Kutub utara berarti arusnya berlawanan arah jarum jam. */
    arus: muncul === 'U' ? ('berlawanan' as const) : ('searah' as const),
  }
}

// ---------- Generator ----------
/** GGL relatif saat kumparan sudah berputar `putaran` kali sejak fluksnya terbesar. Cincin belah membuatnya searah. */
export const gglGenerator = (putaran: number, cincin: 'geser' | 'belah' = 'geser') => {
  const s = Math.sin(putaran * 2 * Math.PI)
  return cincin === 'belah' ? Math.abs(s) : s
}
/** GGL maksimum dalam volt; `rpm` putaran per menit. */
export const gglMaks = (N: number, B: number, A: number, rpm: number) => N * B * A * ((rpm / 60) * 2 * Math.PI)

// ---------- Transformator dan saluran kirim ----------
export const teganganSekunder = (Vp: number, Np: number, Ns: number) => (Vp * Ns) / Np
/** Daya yang hilang di kabel. Daya dalam watt, tegangan dalam volt, hambatan dalam ohm. */
export function saluran(daya: number, tegangan: number, hambatan: number) {
  const arus = daya / tegangan
  const hilang = Math.min(daya, arus * arus * hambatan)
  return { arus, hilang, sampai: daya - hilang }
}

/** Magnet jatuh di pipa logam: letaknya setelah `t` detik. `hambat` = laju gaya hambat dibagi massa. */
export const jatuh = (t: number, hambat: number, g = 9.8) => (hambat ? (g / hambat) * (t - (1 - Math.exp(-hambat * t)) / hambat) : (g * t * t) / 2)
