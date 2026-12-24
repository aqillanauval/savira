/** Hitungan sederhana di balik model transpor membran. Fungsi murni, jadi bisa diuji tanpa WebGL. */

/** Kadar garam cairan infus normal, dalam persen. Sama pekatnya dengan isi sel. */
export const NORMAL = 0.9
/** Bagian sel yang bukan air, jadi tidak ikut menyusut atau mengembang. */
const PADAT = 0.4
/** Sel darah merah yang volumenya melebihi ini pecah. Di model ini berarti kadar garam di bawah 0,45%. */
export const PECAH = 1.6

/** Volume sel dibandingkan dengan volume normalnya, setelah airnya seimbang dengan larutan berkadar garam `c` persen. */
export const volume = (c: number) => PADAT + ((1 - PADAT) * NORMAL) / Math.max(c, 0.05)
/** Penggeser 0 sampai 2 (hipotonik, isotonik, hipertonik) menjadi kadar garam 0,3% sampai 2,7%. */
export const kadar = (t: number) => NORMAL * 3 ** (t - 1)

export type JenisSel = 'darah' | 'tumbuhan'
export const NASIB: Record<string, string> = {
  pecah: 'Pecah (lisis)',
  bengkak: 'Menggembung',
  tetap: 'Tidak berubah',
  kerut: 'Mengerut (krenasi)',
  turgid: 'Tegang (turgid)',
  flasid: 'Lembek (flasid)',
  plasmolisis: 'Plasmolisis',
}
export function nasib(sel: JenisSel, c: number) {
  const v = volume(c)
  if (sel === 'tumbuhan') return v > 1.1 ? 'turgid' : v > 0.9 ? 'flasid' : 'plasmolisis'
  return v > PECAH ? 'pecah' : v > 1.1 ? 'bengkak' : v > 0.9 ? 'tetap' : 'kerut'
}

/** Bagian zat yang sudah berada di seberang setelah `t`. Selalu menuju separuh, tidak pernah lebih. */
export const seberang = (t: number, laju = 1) => (1 - Math.exp(-1.35 * laju * Math.max(0, t))) / 2

/** Laju difusi dibandingkan dengan keadaan awal: sebanding dengan beda konsentrasi dan luas, berbanding terbalik dengan tebal. */
export const lajuDifusi = (beda: number, luas: number, tebal: number) => (beda * luas) / tebal
/** Laju lewat protein pembawa, dalam persen dari laju tertingginya. `setengah`: konsentrasi saat separuh pembawanya sibuk. */
export const lajuPembawa = (c: number, setengah = 5) => (100 * c) / (setengah + c)

/** Hasil `n` putaran pompa natrium-kalium. */
export const pompa = (n: number) => ({ atp: n, natrium: 3 * n, kalium: 2 * n, muatan: n })
/** Potensial zat terlarut dalam bar, dari kemolaran pada suhu `celsius`. `i`: banyaknya partikel dari tiap satuan zat. */
export const potensialZat = (molar: number, i = 1, celsius = 27) => -i * molar * 0.0831 * (celsius + 273)

/** Perubahan massa potongan kentang, dalam persen, di larutan gula `m` molar. Contoh data dengan titik seimbang di 0,3 M. */
export const kentang = (m: number) => Math.round((-22 + 42 * Math.exp(-2.16 * m)) * 10) / 10

/** Banyaknya molekul di model difusi, dan yang sudah di kanan setelah `t`. */
export const BUTIR = 20
export const diKanan = (t: number, lewat: boolean, panas: boolean) => (lewat ? Math.round(BUTIR * seberang(t, panas ? 1.8 : 1)) : 0)
