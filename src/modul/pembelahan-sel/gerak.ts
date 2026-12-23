/**
 * Letak kromosom, membran, dan spindel di setiap saat. Hanya angka, jadi bisa diuji tanpa WebGL.
 * Sel contohnya 2n = 4: sepasang kromosom panjang dan sepasang pendek, satu dari ibu dan satu dari ayah.
 *
 * Mitosis, t: 0 G1, 1 S, 2 G2, 3 profase, 4 metafase, 5 anafase, 6 telofase, 7 sitokinesis.
 * Meiosis, t: 0 interfase, 1-4 profase I sampai telofase I, 5-8 profase II sampai telofase II.
 */
export type Proses = 'mitosis' | 'meiosis' | 'gagal'
export type Keadaan = { proses: Proses; t: number; sel: 'hewan' | 'tumbuhan'; balik: readonly [boolean, boolean] }
type V = readonly [number, number, number]

export type Kromatid = {
  /** 0 panjang, 1 pendek. */
  pasang: 0 | 1
  /** 0 dari ibu, 1 dari ayah. */
  dari: 0 | 1
  /** 1 adalah kromatid yang menghadap homolognya saat berpasangan. */
  saudara: 0 | 1
  /** Letak sentromer. */
  pusat: V
  /** Arah lengan panjang. */
  arah: V
  /** Lengan yang tertinggal saat sentromernya ditarik. */
  tarik: V
  /** Lengan yang membuka menjauhi saudaranya. */
  mekar: V
  /** Lengan yang mendekat ke homolog di titik pindah silang. */
  temu: V
  besar: number
  /** 0 kromatin longgar, 1 kromosom padat. */
  padat: number
  /** Seberapa jauh salinannya sudah jadi. */
  ada: number
  /** Seberapa jauh ujungnya sudah bertukar warna. */
  tukar: number
}
type Kunci = Pick<Kromatid, 'pusat' | 'arah' | 'tarik' | 'mekar' | 'temu' | 'besar'>

export const SETENGAH = [0.5, 0.31] as const
/** Letak titik pindah silang di sepanjang kromatid, 0 sampai 1. */
export const SILANG = [0.72, 0.74] as const
const NOL: V = [0, 0, 0]

export const lunak = (x: number) => {
  const u = Math.min(1, Math.max(0, x))
  return u * u * (3 - 2 * u)
}
const antara = (a: number, b: number, e: number) => a + (b - a) * e
const antaraV = (a: V, b: V, e: number): V => [antara(a[0], b[0], e), antara(a[1], b[1], e), antara(a[2], b[2], e)]
/** Nilai di antara titik-titik kunci yang berjarak satu satuan waktu. */
const kurva = (nilai: readonly number[], t: number) => {
  const i = Math.min(nilai.length - 2, Math.max(0, Math.floor(t)))
  return antara(nilai[i], nilai[i + 1], lunak(t - i))
}

// ---------- Letak kromosom ----------
// Urutan kromosom: panjang ibu, panjang ayah, pendek ibu, pendek ayah.
const RUMAH: V[] = [[-0.45, 0.35, 0.2], [0.4, 0.3, -0.2], [0.35, -0.45, 0.25], [-0.35, -0.4, -0.2]]
const BARIS = [{ y: 1.17, z: 0.12, a: 0.3 }, { y: -0.42, z: 0.3, a: 0.45 }, { y: -1.23, z: -0.05, a: -0.25 }, { y: 0.36, z: -0.28, a: -0.4 }]
const SEBAR = [{ p: [-0.62, 0.6, 0.15], a: 0.5 }, { p: [0.55, 0.62, -0.2], a: -0.75 }, { p: [0.6, -0.55, 0.2], a: 0.9 }, { p: [-0.5, -0.6, -0.1], a: -0.35 }] as const
const JEJER = [-0.5, 0.17, 0.5, -0.17]

function mitosis(i: number, t: number, akhir: number): Kunci {
  const k = i >> 1
  const s = i & 1 ? 1 : -1
  const { y, z, a } = BARIS[k]
  const tetap = { tarik: NOL, mekar: NOL, temu: NOL, besar: 1 }
  const arah: V = [0, Math.cos(a), Math.sin(a)]
  if (t <= 2) return { ...tetap, pusat: RUMAH[k], arah }
  if (t === 3) {
    const { p, a: b } = SEBAR[k]
    const sisi: V = [Math.cos(b), Math.sin(b), 0]
    return { ...tetap, pusat: [p[0] + s * 0.095 * sisi[0], p[1] + s * 0.095 * sisi[1], p[2]], arah: [-sisi[1], sisi[0], 0], mekar: [s * 0.12 * sisi[0], s * 0.12 * sisi[1], 0] }
  }
  if (t === 4) return { ...tetap, pusat: [s * 0.1, y, z], arah, mekar: [s * 0.13, 0, 0] }
  if (t === 5) return { ...tetap, pusat: [s * 1.02, y * 0.84, z], arah, tarik: [-s * 0.46, 0, 0] }
  if (t === 6) return { ...tetap, pusat: [s * antara(1.5, akhir, 0.5), y * 0.58, z], arah, tarik: [-s * 0.3, 0, 0], besar: 0.8 }
  return { ...tetap, pusat: [s * akhir + JEJER[k], 0, 0], arah: [0, 1, 0], tarik: [-s * 0.08, 0, 0], besar: 0.86 }
}

const PASANG_Y = [0.8, -0.85]
const PASANG_SEBAR = [{ p: [-0.45, 0.5, 0.1], a: 0.42 }, { p: [0.55, -0.55, -0.1], a: -0.55 }] as const
/** Pusat sel anak setelah meiosis I dan II. */
const ANAK_1 = 1.62
const ANAK_2 = 1.32

/** Sisi yang dituju tiap kromosom pada anafase I: -1 kiri, 1 kanan. */
export function sisiHomolog(k: number, o: Pick<Keadaan, 'proses' | 'balik'>) {
  const p = k >> 1
  if (o.proses === 'gagal' && p === 1) return -1
  return ((k & 1) === 1) !== o.balik[p] ? 1 : -1
}

function meiosis(i: number, t: number, o: Keadaan): Kunci {
  const k = i >> 1
  const p = k >> 1
  const dalam = i & 1
  const hadap = ((k & 1) === 1) !== o.balik[p] ? 1 : -1 // tempatnya saat berpasangan
  const sisi = sisiHomolog(k, o)
  const luar = dalam ? -hadap : hadap
  const tetap = { tarik: NOL, mekar: NOL, temu: NOL, besar: 1 }
  if (t === 0) return { ...tetap, pusat: RUMAH[k], arah: [0, 1, 0] }
  if (t === 1) {
    const { p: q, a } = PASANG_SEBAR[p]
    const x = hadap * 0.3 + luar * 0.1
    const ex: V = [Math.cos(a), Math.sin(a), 0]
    return { ...tetap, pusat: [q[0] + ex[0] * x, q[1] + ex[1] * x, q[2]], arah: [-ex[1], ex[0], 0], mekar: [ex[0] * luar * 0.08, ex[1] * luar * 0.08, 0], temu: dalam ? [-ex[0] * hadap * 0.15, -ex[1] * hadap * 0.15, 0] : NOL }
  }
  const y = PASANG_Y[p]
  if (t === 2) return { ...tetap, pusat: [hadap * 0.34 + luar * 0.1, y, 0], arah: [0, 1, 0], mekar: [luar * 0.1, 0, 0], temu: dalam ? [-hadap * 0.16, 0, 0] : NOL }

  const isi = [0, 1, 2, 3].filter((c) => sisiHomolog(c, o) === sisi)
  const n = isi.length
  const urut = isi.indexOf(k) - (n - 1) / 2
  const geser = sisi * (dalam ? -0.1 : 0.1)
  if (t === 3) {
    const turun = o.proses === 'gagal' && p === 1 ? (k & 1 ? -0.32 : 0.22) : 0
    return { ...tetap, pusat: [sisi * 1.08 + geser, y * 0.9 + turun, 0], arah: [0, 1, 0], tarik: [-sisi * 0.4, 0, 0] }
  }
  const jarak = n === 3 ? 0.62 : 0.72
  if (t === 4) return { ...tetap, pusat: [sisi * ANAK_1 + urut * jarak + geser, 0, 0], arah: [0, 1, 0], mekar: [geser, 0, 0], besar: 0.95 }
  const s = dalam ? 1 : -1
  if (t === 5) return { ...tetap, pusat: [sisi * ANAK_1 + urut * jarak - s * 0.07, urut * 0.35 + s * 0.07, 0], arah: [0.707, 0.707, 0], mekar: [-s * 0.07, s * 0.07, 0], besar: 0.95 }
  const lebar = n === 3 ? 0.78 : 0.94
  const maju = n === 3 ? urut * urut * 0.3 : 0
  if (t === 6) return { ...tetap, pusat: [sisi * ANAK_1 + urut * lebar, s * 0.1, maju], arah: [1, 0, 0], mekar: [0, s * 0.12, 0], besar: 0.95 }
  if (t === 7) return { ...tetap, pusat: [sisi * antara(ANAK_1, ANAK_2, 0.4) + urut * lebar, s * 0.78, maju], arah: [1, 0, 0], tarik: [0, -s * 0.34, 0], besar: 0.92 }
  return { ...tetap, pusat: [sisi * ANAK_2, s * ANAK_2 - urut * (n === 3 ? 0.4 : 0.44), 0], arah: [1, 0, 0], besar: 0.88 }
}

const PADAT = { mitosis: [0, 0, 0, 0.94, 1, 1, 0.94, 0.86], meiosis: [0, 0.86, 1, 1, 0.95, 0.95, 1, 1, 0.88] }

export function kromatid(o: Keadaan): Kromatid[] {
  const mito = o.proses === 'mitosis'
  const akhir = mito ? 7 : 8
  const t = Math.min(akhir, Math.max(0, o.t))
  const n = Math.min(akhir - 1, Math.floor(t))
  const e = lunak(t - n)
  const kunci = (i: number, w: number) => (mito ? mitosis(i, w, o.sel === 'tumbuhan' ? 1.2 : 1.66) : meiosis(i, w, o))
  return Array.from({ length: 8 }, (_, i) => {
    const a = kunci(i, n)
    const b = kunci(i, n + 1)
    const arah = antaraV(a.arah, b.arah, e)
    const panjang = Math.hypot(...arah) || 1
    return {
      pasang: (i >> 2) as 0 | 1,
      dari: ((i >> 1) & 1) as 0 | 1,
      saudara: (i & 1) as 0 | 1,
      pusat: antaraV(a.pusat, b.pusat, e),
      arah: [arah[0] / panjang, arah[1] / panjang, arah[2] / panjang],
      tarik: antaraV(a.tarik, b.tarik, e),
      mekar: antaraV(a.mekar, b.mekar, e),
      temu: antaraV(a.temu, b.temu, e),
      besar: antara(a.besar, b.besar, e),
      padat: kurva(mito ? PADAT.mitosis : PADAT.meiosis, t),
      ada: mito && i & 1 ? lunak((t - 0.6) / 0.9) : 1,
      tukar: !mito && i & 1 ? lunak((t - 0.65) / 0.3) : 0,
    }
  })
}

/** Kromatid di antara dua keadaan, `e` dari 0 sampai 1. */
export function campurKromatid(a: Kromatid, b: Kromatid, e: number): Kromatid {
  const arah = antaraV(a.arah, b.arah, e)
  const panjang = Math.hypot(...arah) || 1
  return { ...b, pusat: antaraV(a.pusat, b.pusat, e), arah: [arah[0] / panjang, arah[1] / panjang, arah[2] / panjang], tarik: antaraV(a.tarik, b.tarik, e), mekar: antaraV(a.mekar, b.mekar, e), temu: antaraV(a.temu, b.temu, e), besar: antara(a.besar, b.besar, e), padat: antara(a.padat, b.padat, e) }
}

// ---------- Membran, inti, dan spindel ----------
/** Dua bola yang saling menjauh dari `pusat` sejauh `c` di sumbu x (0) atau y (1). `leher` menghaluskan lekuknya. */
export type Sel = { pusat: V; sumbu: 0 | 1; c: number; r: number; leher: number }
export function sel(o: Keadaan): Sel[] {
  const t = o.t
  if (o.proses === 'mitosis') return [{ pusat: NOL, sumbu: 0, c: kurva([0, 0, 0, 0, 0, 0.45, 1.15, 1.66], t), r: kurva([2.05, 2.05, 2.05, 2.05, 2.05, 1.95, 1.62, 1.5], t), leher: kurva([0, 0, 0, 0, 0, 1.4, 1, 0], t) }]
  if (t <= 4) return [{ pusat: NOL, sumbu: 0, c: kurva([0, 0, 0, 0.45, ANAK_1], t), r: kurva([2.05, 2.05, 2.05, 1.95, 1.5], t), leher: kurva([0, 0, 0, 1.4, 0], t) }]
  const x = kurva([ANAK_1, ANAK_1, ANAK_1, antara(ANAK_1, ANAK_2, 0.4), ANAK_2], t - 4)
  const c = kurva([0, 0, 0, 0.34, ANAK_2], t - 4)
  const r = kurva([1.5, 1.5, 1.5, 1.42, 1.16], t - 4)
  const leher = kurva([0, 0, 0, 0.8, 0], t - 4)
  return [-1, 1].map((s) => ({ pusat: [s * x, 0, 0], sumbu: 1, c, r, leher }))
}
/** Kuadrat jari-jari leher di bidang tengah. Negatif berarti selnya sudah terbagi. */
export const leher2 = (s: Sel) => s.r * s.r - s.c * s.c + s.leher / 4
export const terbagi = (s: Sel) => leher2(s) <= 0

export type Inti = { pusat: V; r: number; ada: number }
export function inti(o: Keadaan): Inti[] {
  const mito = o.proses === 'mitosis'
  const awal: Inti = { pusat: NOL, r: 1.18, ada: 1 - (mito ? lunak((o.t - 2.5) / 0.8) : lunak((o.t - 0.5) / 0.7)) }
  if (mito) {
    const x = o.sel === 'tumbuhan' ? 1.2 : 1.66
    return [awal, ...[-1, 1].map((s): Inti => ({ pusat: [s * antara(1.5, x, lunak(o.t - 6)), 0, 0], r: 0.96, ada: lunak((o.t - 5.75) / 0.7) }))]
  }
  const ada = lunak((o.t - 7.5) / 0.5)
  return [awal, ...[-1, 1].flatMap((x) => [-1, 1].map((y): Inti => ({ pusat: [x * ANAK_2, y * ANAK_2, 0], r: 0.78, ada })))]
}

export type Spindel = { pusat: V; sumbu: 0 | 1; kutub: number; ada: number }
export function spindel(o: Keadaan): Spindel[] {
  const { t } = o
  if (o.proses === 'mitosis') return [{ pusat: NOL, sumbu: 0, kutub: kurva([1.5, 1.5, 1.5, 1.6, 1.76, 2.05, 2.4, 2.85], t), ada: Math.min(lunak((t - 2.6) / 0.9), 1 - lunak((t - 5.5) / 0.8)) }]
  if (t < 4.4) return [{ pusat: NOL, sumbu: 0, kutub: kurva([1.5, 1.55, 1.76, 2.05, 2.6], t), ada: Math.min(lunak((t - 0.9) / 0.8), 1 - lunak((t - 3.4) / 0.5)) }]
  const x = Math.abs(sel(o)[0].pusat[0])
  return [-1, 1].map((s) => ({ pusat: [s * x, 0, 0], sumbu: 1, kutub: kurva([1.1, 1.25, 1.6, 2], t - 5), ada: Math.min(lunak((t - 4.5) / 0.8), 1 - lunak((t - 7.3) / 0.5)) }))
}

// ---------- Penghitung di bawah model ----------
export type Hitungan = { sel: number; kromosom: number[]; kromatid: number; dna: string }
export function hitung(proses: Proses, t: number): Hitungan {
  if (proses === 'mitosis') {
    if (t < 1) return { sel: 1, kromosom: [4], kromatid: 1, dna: '2C' }
    if (t < 4.5) return { sel: 1, kromosom: [4], kromatid: 2, dna: '4C' }
    if (t < 6.7) return { sel: 1, kromosom: [8], kromatid: 1, dna: '4C' }
    return { sel: 2, kromosom: [4], kromatid: 1, dna: '2C' }
  }
  const gagal = proses === 'gagal'
  if (t < 3.8) return { sel: 1, kromosom: [4], kromatid: 2, dna: '4C' }
  if (t < 6.5) return { sel: 2, kromosom: gagal ? [3, 1] : [2], kromatid: 2, dna: gagal ? 'tidak rata' : '2C' }
  if (t < 7.8) return { sel: 2, kromosom: gagal ? [6, 2] : [4], kromatid: 1, dna: gagal ? 'tidak rata' : '2C' }
  return { sel: 4, kromosom: gagal ? [3, 3, 1, 1] : [2], kromatid: 1, dna: gagal ? 'tidak rata' : '1C' }
}

const BANDING = [[2.95, 4, 5, 7], [1, 2, 3, 4]]
/** Perbandingan 0 sampai 3 (awal, metafase, anafase, akhir) ke waktu mitosis (0) atau meiosis I (1). */
export const waktuBanding = (proses: number, b: number) => {
  const i = Math.min(2, Math.floor(b))
  return antara(BANDING[proses][i], BANDING[proses][i + 1], b - i)
}

/** Isi sel kelamin dari arah kedua pasangan: `[panjang, pendek]`, 0 dari ibu dan 1 dari ayah. */
export const gamet = (balik: readonly [boolean, boolean]) => [-1, 1].map((sisi) => [0, 1].map((p) => [0, 1].find((h) => sisiHomolog(p * 2 + h, { proses: 'meiosis', balik }) === sisi)!))

/** Alel pada keempat kromatid setelah ruasnya bertukar di `titik`. Gen A ada di 0,40 dan gen B di 0,76. */
export const GEN = { A: 0.4, B: 0.76 }
export const alel = (tukar: boolean, titik: number) => ['AB', tukar && titik < GEN.B ? 'Ab' : 'AB', tukar && titik < GEN.B ? 'aB' : 'ab', 'ab']
