/** Data senyawa dan reaksinya. Titik didih dalam °C pada tekanan 1 atm, dari NIST WebBook dan CRC Handbook. */
import { awalan, bawah, lurus, namaHidrokarbon, rantaiInduk, rumus, susun, type P3 } from './struktur.ts'

export type Deret = 'alkana' | 'alkena' | 'alkuna'
export const ORDE: Record<Deret, 1 | 2 | 3> = { alkana: 1, alkena: 2, alkuna: 3 }
export const HOMOLOG: Record<Deret, { umum: string; rantai: string; didih: readonly number[] }> = {
  alkana: { umum: 'CₙH₂ₙ₊₂', rantai: 'tunggal semua', didih: [-161.5, -88.6, -42.1, -0.5, 36.1, 68.7, 98.4, 125.7] },
  alkena: { umum: 'CₙH₂ₙ', rantai: 'satu rangkap dua', didih: [NaN, -103.7, -47.6, -6.3, 30, 63, 94, 121] },
  alkuna: { umum: 'CₙH₂ₙ₋₂', rantai: 'satu rangkap tiga', didih: [NaN, -84, -23.2, 8.1, 40.2, 71.3, 99.7, 126] },
}
export const MAKS_C = 8
export const minC = (d: Deret) => (d === 'alkana' ? 1 : 2)
const AKHIRAN: Record<Deret, string> = { alkana: 'ana', alkena: 'ena', alkuna: 'una' }
/** Nama deret lurus dengan ikatan rangkap di ujung, misalnya 1-butena. */
export const namaDeret = (d: Deret, n: number) => (d !== 'alkana' && n > 3 ? '1-' : '') + awalan(n) + AKHIRAN[d]
export const jumlahH = (d: Deret, n: number) => 2 * n + 2 - 2 * (ORDE[d] - 1)
export const rumusDeret = (d: Deret, n: number) => `C${n > 1 ? bawah(n) : ''}H${bawah(jumlahH(d, n))}`
export const notasiDeret = (d: Deret, n: number) => lurus(n, ORDE[d])
/** Suhu kamar yang dipakai di seluruh modul ini. */
export const KAMAR = 25
export const wujud = (didih: number) => (didih < KAMAR ? 'gas' : 'cair')

/** Banyaknya isomer rangka alkana, untuk n = 1 sampai 10. */
export const ISOMER_ALKANA = [1, 1, 1, 2, 3, 5, 9, 18, 35, 75] as const

// ---------------------------------------------------------------- Kerangka karbon
export type Bentuk = 'lurus' | 'cabang' | 'cincin'
export const minBentuk = (b: Bentuk, orde: number) => (b === 'cincin' ? 3 : b === 'cabang' ? (orde === 3 ? 5 : 4) : orde > 1 ? 2 : 1)
/** Cincin tujuh dan delapan karbon ada, tetapi bentuknya tidak dibahas di sini. */
export const maksBentuk = (b: Bentuk) => (b === 'cincin' ? 6 : MAKS_C)
/** Notasi kerangka `n` karbon dengan bentuk dan ikatan pertama yang dipilih. */
export function kerangka(b: Bentuk, n: number, orde: number) {
  const sisa = (k: number) => 'C'.repeat(Math.max(0, n - k))
  if (b === 'cincin') return `C1${sisa(2)}C1`
  if (b === 'cabang') return orde === 3 ? `C#CC(C)C${sisa(5)}` : `C${orde === 2 ? '=' : ''}C(C)C${sisa(4)}`
  return lurus(n, orde as 1)
}

// ---------------------------------------------------------------- Tata nama
export const DINAMAI = { siku: 'CC(CC)CC', dua: 'CC(C)CC(CC)CC', rangkap: 'CC(C)CC=C' } as const
export type Dinamai = keyof typeof DINAMAI
/** Nama yang didapat kalau penomorannya dimulai dari ujung yang jauh. Nomor cabang dan ikatan rangkapnya harus berbeda. */
export function namaTerbalik(notasi: string) {
  const { jalur, orde, rangkap } = rantaiInduk(notasi)
  return namaHidrokarbon(notasi).replace(/\d+/g, (x) => String(jalur.length + 1 - Number(x) - (orde > 1 && Number(x) === rangkap ? 1 : 0)))
}

// ---------------------------------------------------------------- Gugus fungsi
export type Gugus = 'alkohol' | 'eter' | 'aldehida' | 'keton' | 'asam' | 'ester' | 'amina' | 'haloalkana'
/** `isi`: senyawa untuk 1 sampai 4 karbon. `ikat`: molekulnya bisa saling berikatan hidrogen. */
export const GUGUS: Record<Gugus, { nama: string; rumus: string; gugus: string; umum: string; ikat: boolean; isi: readonly (readonly [nama: string, notasi: string, didih: number] | null)[] }> = {
  alkohol: { nama: 'Alkohol', rumus: 'R-OH', gugus: '-OH', umum: 'CₙH₂ₙ₊₂O', ikat: true, isi: [['metanol', 'CO', 64.7], ['etanol', 'CCO', 78.2], ['1-propanol', 'CCCO', 97.2], ['1-butanol', 'CCCCO', 117.7]] },
  eter: { nama: 'Eter', rumus: 'R-O-R′', gugus: '-O-', umum: 'CₙH₂ₙ₊₂O', ikat: false, isi: [null, ['metoksimetana', 'COC', -24.8], ['metoksietana', 'COCC', 7.4], ['etoksietana', 'CCOCC', 34.6]] },
  aldehida: { nama: 'Aldehida', rumus: 'R-CHO', gugus: '-CHO', umum: 'CₙH₂ₙO', ikat: false, isi: [['metanal', 'C=O', -19], ['etanal', 'CC=O', 20.2], ['propanal', 'CCC=O', 48], ['butanal', 'CCCC=O', 74.8]] },
  keton: { nama: 'Keton', rumus: 'R-CO-R′', gugus: '-CO-', umum: 'CₙH₂ₙO', ikat: false, isi: [null, null, ['propanon', 'CC(=O)C', 56.1], ['butanon', 'CC(=O)CC', 79.6]] },
  asam: { nama: 'Asam karboksilat', rumus: 'R-COOH', gugus: '-COOH', umum: 'CₙH₂ₙO₂', ikat: true, isi: [['asam metanoat', 'C(=O)O', 100.8], ['asam etanoat', 'CC(=O)O', 118], ['asam propanoat', 'CCC(=O)O', 141.2], ['asam butanoat', 'CCCC(=O)O', 163.8]] },
  ester: { nama: 'Ester', rumus: 'R-COO-R′', gugus: '-COO-', umum: 'CₙH₂ₙO₂', ikat: false, isi: [null, ['metil metanoat', 'C(=O)OC', 31.9], ['metil etanoat', 'CC(=O)OC', 56.9], ['etil etanoat', 'CC(=O)OCC', 77.1]] },
  amina: { nama: 'Amina', rumus: 'R-NH₂', gugus: '-NH₂', umum: 'CₙH₂ₙ₊₃N', ikat: true, isi: [['metanamina', 'CN', -6.3], ['etanamina', 'CCN', 17], ['propanamina', 'CCCN', 48.9], ['butanamina', 'CCCCN', 77.9]] },
  haloalkana: { nama: 'Haloalkana', rumus: 'R-X', gugus: '-Cl', umum: 'CₙH₂ₙ₊₁Cl', ikat: false, isi: [['klorometana', 'CCl', -24], ['kloroetana', 'CCCl', 12.3], ['1-kloropropana', 'CCCCl', 46.7], ['1-klorobutana', 'CCCCCl', 78]] },
}
export const minGugus = (g: Gugus) => GUGUS[g].isi.findIndex(Boolean) + 1
export const senyawa = (g: Gugus, n: number) => GUGUS[g].isi[Math.max(minGugus(g), Math.min(4, n)) - 1]!
/** Gugus fungsi pada sebuah notasi satu gugus. */
export function gugusDari(notasi: string): Gugus | null {
  const s = susun(notasi)
  const ada = (i: number, u: string, orde: number) => s.tetangga[i].some((x) => s.u[x.ke] === u && x.orde === orde)
  for (let i = 0; i < s.utama; i++) {
    if (s.u[i] === 'Cl' || s.u[i] === 'Br') return 'haloalkana'
    if (s.u[i] === 'N') return 'amina'
    if (s.u[i] === 'C' && ada(i, 'O', 2)) {
      const o = s.tetangga[i].find((x) => s.u[x.ke] === 'O' && x.orde === 1)
      return o ? (s.h[o.ke].length ? 'asam' : 'ester') : s.h[i].length ? 'aldehida' : 'keton'
    }
  }
  const o = s.u.slice(0, s.utama).indexOf('O')
  return o < 0 ? null : s.h[o].length ? 'alkohol' : 'eter'
}
/** Atom yang termasuk gugus fungsinya: semua selain C dan H, H yang menempel padanya, dan C yang memegang O rangkap. */
export function atomGugus(notasi: string): number[] {
  const s = susun(notasi)
  return Array.from({ length: s.utama }, (_, i) => i).flatMap((i) => {
    if (s.u[i] !== 'C') return [i, ...s.h[i]]
    return s.tetangga[i].some((x) => s.u[x.ke] === 'O' && x.orde === 2) ? [i, ...s.h[i]] : []
  })
}
/** Kelarutan alkohol lurus di dalam air, gram per liter pada suhu sekitar 20 °C. Tiga yang pertama bercampur dengan perbandingan berapa pun. */
export const LARUT_ALKOHOL = [Infinity, Infinity, Infinity, 73, 22, 5.9] as const

// ---------------------------------------------------------------- Isomer
export type JenisIsomer = 'rangka' | 'posisi' | 'gugus' | 'geometri' | 'optis'
export const ISOMER: Record<JenisIsomer, { nama: string; beda: string; a: [string, string]; b: [string, string] }> = {
  rangka: { nama: 'Isomer rangka', beda: 'kerangka karbonnya', a: ['butana', 'CCCC'], b: ['2-metilpropana', 'CC(C)C'] },
  posisi: { nama: 'Isomer posisi', beda: 'letak gugusnya', a: ['1-propanol', 'CCCO'], b: ['2-propanol', 'CC(O)C'] },
  gugus: { nama: 'Isomer gugus fungsi', beda: 'gugus fungsinya', a: ['etanol', 'CCO'], b: ['metoksimetana', 'COC'] },
  geometri: { nama: 'Isomer geometri', beda: 'sisi gugusnya', a: ['cis-2-butena', 'CC=C\\C'], b: ['trans-2-butena', 'CC=CC'] },
  optis: { nama: 'Isomer optis', beda: 'bayangan cerminnya', a: ['asam laktat', 'CC(O)C(=O)O'], b: ['bayangan cerminnya', 'CC(O)C(=O)O'] },
}

// ---------------------------------------------------------------- Reaksi
export type Reaksi = 'bakar' | 'substitusi' | 'adisi' | 'eliminasi' | 'oksidasi' | 'ester'
type Pihak = readonly [notasi: string, nama: string]
/**
 * `peta`: untuk tiap molekul hasil, atom utamanya berasal dari atom utama ke berapa di pereaksi, dihitung berurutan dari pereaksi pertama.
 * Atom H dipasangkan sendiri: yang menempel di atom yang sama didahulukan.
 */
export const REAKSI: Record<Reaksi, { nama: string; syarat: string; awal: readonly Pihak[]; akhir: readonly Pihak[]; peta: readonly (readonly number[])[] }> = {
  bakar: { nama: 'Pembakaran', syarat: 'nyala api', awal: [['C', 'metana'], ['O=O', 'oksigen'], ['O=O', 'oksigen']], akhir: [['O=C=O', 'karbon dioksida'], ['O', 'air'], ['O', 'air']], peta: [[1, 0, 3], [2], [4]] },
  substitusi: { nama: 'Substitusi', syarat: 'sinar ultraviolet', awal: [['C', 'metana'], ['ClCl', 'klorin']], akhir: [['CCl', 'klorometana'], ['Cl', 'hidrogen klorida']], peta: [[0, 1], [2]] },
  adisi: { nama: 'Adisi', syarat: 'suhu kamar', awal: [['C=C', 'etena'], ['BrBr', 'bromin']], akhir: [['C(Br)CBr', '1,2-dibromoetana']], peta: [[0, 2, 1, 3]] },
  eliminasi: { nama: 'Eliminasi', syarat: 'H₂SO₄ pekat, 170 °C', awal: [['CCO', 'etanol']], akhir: [['C=C', 'etena'], ['O', 'air']], peta: [[0, 1], [2]] },
  oksidasi: { nama: 'Oksidasi', syarat: 'K₂Cr₂O₇ dalam asam', awal: [['CCO', 'etanol'], ['O!', 'oksigen dari oksidator']], akhir: [['CC=O', 'etanal'], ['O', 'air']], peta: [[0, 1, 2], [3]] },
  ester: { nama: 'Esterifikasi', syarat: 'H₂SO₄ pekat, dipanaskan', awal: [['CC(=O)O', 'asam etanoat'], ['CCO', 'etanol']], akhir: [['CC(=O)OCC', 'etil etanoat'], ['O', 'air']], peta: [[0, 1, 2, 6, 5, 4], [3]] },
}
/** Semua atom pihak pereaksi atau hasil: [molekul ke berapa, atom ke berapa di molekul itu]. */
const urutan = (pihak: readonly Pihak[]) => {
  const utama: [number, number][] = []
  pihak.forEach(([n], m) => susun(n).u.slice(0, susun(n).utama).forEach((_, i) => utama.push([m, i])))
  return utama
}
export type Pasangan = { u: string; dari: [number, number]; ke: [number, number] }
/** Perjalanan tiap atom: dari molekul pereaksi mana ke molekul hasil mana. */
export function pasangAtom(r: Reaksi): Pasangan[] {
  const { awal, akhir, peta } = REAKSI[r]
  const A = urutan(awal)
  const S = (p: readonly Pihak[], m: number) => susun(p[m][0])
  const hasil: Pasangan[] = []
  const sisaH: [number, number][] = []
  const butuhH: [number, number][] = []
  peta.forEach((asal, m) =>
    asal.forEach((a, i) => {
      const [ma, ia] = A[a]
      hasil.push({ u: S(akhir, m).u[i], dari: [ma, ia], ke: [m, i] })
      const [hA, hB] = [S(awal, ma).h[ia], S(akhir, m).h[i]]
      const sama = Math.min(hA.length, hB.length)
      for (let k = 0; k < sama; k++) hasil.push({ u: 'H', dari: [ma, hA[k]], ke: [m, hB[k]] })
      hA.slice(sama).forEach((h) => sisaH.push([ma, h]))
      hB.slice(sama).forEach((h) => butuhH.push([m, h]))
    }),
  )
  butuhH.forEach((ke, k) => hasil.push({ u: 'H', dari: sisaH[k], ke }))
  return hasil
}
/** Persamaan reaksinya dalam rumus molekul, dengan molekul yang sama digabung. */
export function persamaan(r: Reaksi) {
  const sisi = (p: readonly Pihak[]) => {
    const n = new Map<string, number>()
    for (const [notasi] of p) {
      const f = notasi === 'O!' ? '[O]' : rumus(notasi)
      n.set(f, (n.get(f) ?? 0) + 1)
    }
    return [...n].map(([f, k]) => (k > 1 ? k : '') + f).join(' + ')
  }
  return `${sisi(REAKSI[r].awal)} → ${sisi(REAKSI[r].akhir)}`
}

// ---------------------------------------------------------------- Ester dan aromanya
export const ASAM = { etanoat: ['asam etanoat', 'CC(=O)O'], butanoat: ['asam butanoat', 'CCCC(=O)O'], salisilat: ['asam salisilat', 'c1(O)ccccc1C(=O)O'] } as const
export const ALKOHOL = { metanol: ['metanol', 'CO', 'metil'], etanol: ['etanol', 'CCO', 'etil'], isoamil: ['3-metil-1-butanol', 'C(CC(C)C)O', '3-metilbutil'], oktanol: ['1-oktanol', 'CCCCCCCCO', 'oktil'] } as const
export type Asam = keyof typeof ASAM
export type Alkohol = keyof typeof ALKOHOL
/** Ester yang aromanya tercatat di sumber. Pasangan lain bisa terbentuk juga, tetapi tidak dibahas. */
export const AROMA: readonly { asam: Asam; alkohol: Alkohol; aroma: string }[] = [
  { asam: 'etanoat', alkohol: 'isoamil', aroma: 'pisang' },
  { asam: 'etanoat', alkohol: 'oktanol', aroma: 'jeruk' },
  { asam: 'butanoat', alkohol: 'metanol', aroma: 'apel' },
  { asam: 'butanoat', alkohol: 'etanol', aroma: 'nanas' },
  { asam: 'salisilat', alkohol: 'metanol', aroma: 'gandapura' },
]
export const aroma = (a: Asam, k: Alkohol) => AROMA.find((x) => x.asam === a && x.alkohol === k)?.aroma
export const namaEster = (a: Asam, k: Alkohol) => `${ALKOHOL[k][2]} ${a}`
/** Notasi esternya: gugus –OH asam diganti –O–R′ dari alkohol. */
export const notasiEster = (a: Asam, k: Alkohol) => {
  const r = ALKOHOL[k][1]
  return ASAM[a][1] + (k === 'isoamil' ? 'CCC(C)C' : r.slice(0, -1))
}

// ---------------------------------------------------------------- Benzena
export const TURUNAN = {
  benzena: ['Benzena', 'c1ccccc1', 'Bahan dasar industri plastik dan serat. Uapnya bisa memicu kanker.'],
  toluena: ['Toluena', 'Cc1ccccc1', 'Pelarut cat dan lem. Nama lainnya metilbenzena.'],
  fenol: ['Fenol', 'Oc1ccccc1', 'Antiseptik pertama di ruang bedah, pada abad ke-19. Bersifat asam lemah.'],
  anilina: ['Anilina', 'Nc1ccccc1', 'Bahan awal banyak zat pewarna.'],
  benzoat: ['Asam benzoat', 'OC(=O)c1ccccc1', 'Garamnya, natrium benzoat, mengawetkan saus dan minuman.'],
  stirena: ['Stirena', 'C=Cc1ccccc1', 'Disambung-sambung menjadi polistirena, bahan styrofoam.'],
} as const
export type Turunan = keyof typeof TURUNAN
export const POSISI = {
  orto: ['orto', '1,2', 'Clc1c(Cl)cccc1'],
  meta: ['meta', '1,3', 'Clc1cc(Cl)ccc1'],
  para: ['para', '1,4', 'Clc1ccc(Cl)cc1'],
} as const
export type Posisi = keyof typeof POSISI

// ---------------------------------------------------------------- Minyak bumi
/** Fraksi minyak bumi dari puncak menara ke dasarnya: banyaknya atom C dan rentang titik didih, dibulatkan. */
export const FRAKSI = [
  { id: 'gas', nama: 'Gas', C: '1 sampai 4', didih: 'di bawah 30 °C', guna: 'LPG untuk memasak' },
  { id: 'bensin', nama: 'Bensin', C: '5 sampai 11', didih: '30 sampai 200 °C', guna: 'bahan bakar motor' },
  { id: 'kerosin', nama: 'Kerosin', C: '11 sampai 14', didih: '175 sampai 300 °C', guna: 'avtur dan minyak tanah' },
  { id: 'solar', nama: 'Solar', C: '14 sampai 25', didih: '275 sampai 400 °C', guna: 'bahan bakar truk dan bus' },
  { id: 'residu', nama: 'Residu', C: 'lebih dari 25', didih: 'di atas 400 °C', guna: 'pelumas, lilin, dan aspal' },
] as const

/** Jarak dua atom, dalam ångström. */
export const jarak = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
export const tulisSuhu = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x).toFixed(Number.isInteger(x) ? 0 : 1).replace('.', ',')}\u00a0°C`
