/** Kode genetik dan hitungan di balik modul sintesis protein. Fungsi murni, jadi bisa diuji tanpa WebGL. */

export type BasaRna = 'U' | 'C' | 'A' | 'G'
/** Urutan baku di tabel kodon. */
export const BASA_RNA: readonly BasaRna[] = ['U', 'C', 'A', 'G']
/** Satu huruf untuk tiap kodon, dari UUU, UUC, sampai GGG. Bintang berarti kodon henti. */
const TABEL = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'

/** Singkatan tiga huruf dan nama tiap asam amino. */
export const ASAM: Record<string, [singkat: string, nama: string]> = {
  A: ['Ala', 'alanin'],
  R: ['Arg', 'arginin'],
  N: ['Asn', 'asparagin'],
  D: ['Asp', 'asam aspartat'],
  C: ['Cys', 'sistein'],
  Q: ['Gln', 'glutamin'],
  E: ['Glu', 'asam glutamat'],
  G: ['Gly', 'glisin'],
  H: ['His', 'histidin'],
  I: ['Ile', 'isoleusin'],
  L: ['Leu', 'leusin'],
  K: ['Lys', 'lisin'],
  M: ['Met', 'metionin'],
  F: ['Phe', 'fenilalanin'],
  P: ['Pro', 'prolin'],
  S: ['Ser', 'serin'],
  T: ['Thr', 'treonin'],
  W: ['Trp', 'triptofan'],
  Y: ['Tyr', 'tirosin'],
  V: ['Val', 'valin'],
}
export const HENTI = '*'

/** Asam amino untuk satu kodon mRNA, sebagai satu huruf. `*` untuk kodon henti. */
export const asam = (kodon: string) => TABEL[[...kodon].reduce((n, b) => n * 4 + BASA_RNA.indexOf(b as BasaRna), 0)]
export const singkat = (a: string) => (a === HENTI ? 'henti' : ASAM[a][0])
export const namaAsam = (a: string) => (a === HENTI ? 'kodon henti' : ASAM[a][1])
/** Semua kodon untuk satu asam amino. */
export const kodonUntuk = (a: string) => BASA_RNA.flatMap((x) => BASA_RNA.flatMap((y) => BASA_RNA.map((z) => x + y + z))).filter((k) => asam(k) === a)

const RNA: Record<string, BasaRna> = { A: 'U', T: 'A', U: 'A', G: 'C', C: 'G' }
/** Pasangan RNA untuk tiap basa. Dipakai menyalin untai cetakan, dan mencari antikodon sebuah kodon. */
export const pasangan = (basa: string) => [...basa].map((b) => RNA[b]).join('')
/** Untai pengode DNA menjadi mRNA: isinya sama, hanya T diganti U. */
export const keRna = (pengode: string) => pengode.replaceAll('T', 'U')

/** Memotong mRNA tiga-tiga mulai dari `bingkai`. Sisa yang kurang dari tiga tidak ikut. */
export const kodon = (rna: string, bingkai = 0) => rna.slice(bingkai).match(/.{3}/g) ?? []
/** Menerjemahkan dari `bingkai` sampai kodon henti pertama. Tanda hentinya tidak ikut. */
export const terjemah = (rna: string, bingkai = 0) => kodon(rna, bingkai).map(asam).join('').split(HENTI)[0]

/** Awal urutan pengode gen insulin manusia (INS, NM_000207) dan ujungnya. */
export const INSULIN = 'ATGGCCCTGTGGATGCGCCTCCTG'
export const UJUNG_INSULIN = 'AACTACTGCAACTAG'
/** Pesan pendek: awal dan ujung pesan insulin, dari kodon mulai sampai kodon henti. */
export const PESAN = 'AUGGCCCUGUGGAACUAG'
/** Awal urutan pengode gen beta-globin manusia (HBB, NM_000518). */
export const GLOBIN = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAAC'
/** Letak basa tengah pada kodon ketujuh, yang berubah pada anemia sel sabit. */
export const TITIK_SABIT = 19

export type Mutasi = 'normal' | 'senyap' | 'ganti' | 'henti' | 'geser'
/** Contoh perubahan pada kodon ketujuh gen beta-globin, GAG. */
export const mutasikan = (m: Mutasi, gen = GLOBIN) => {
  const [awal, akhir] = [gen.slice(0, 18), gen.slice(21)]
  return awal + { normal: 'GAG', senyap: 'GAA', ganti: 'GTG', henti: 'TAG', geser: 'GG' }[m] + akhir
}
/** Akibat sebuah perubahan urutan terhadap proteinnya. `utuh`: panjangnya berubah kelipatan tiga, jadi bingkai bacanya tetap. */
export function akibat(asli: string, baru: string): Mutasi | 'utuh' {
  if (asli === baru) return 'normal'
  if (asli.length !== baru.length) return (baru.length - asli.length) % 3 ? 'geser' : 'utuh'
  const [a, b] = [terjemah(keRna(asli)), terjemah(keRna(baru))]
  return a === b ? 'senyap' : b.length < a.length ? 'henti' : 'ganti'
}

/** Membuang potongan dari huruf ke-`dari` sampai sebelum huruf ke-`ke`. */
export const potong = (pra: string, dari: number, ke: number) => pra.slice(0, dari) + pra.slice(ke)

/** Panjang urutan pengode untuk protein berisi `asamAmino`, termasuk kodon hentinya. */
export const panjangMrna = (asamAmino: number) => 3 * (asamAmino + 1)
/** Lama satu ribosom merangkai protein, dalam detik. Lajunya bawaan bakteri E. coli: 20 asam amino tiap detik. */
export const lamaRangkai = (asamAmino: number, laju = 20) => asamAmino / laju
