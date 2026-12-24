import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ASAM, BASA_RNA, GLOBIN, INSULIN, TITIK_SABIT, UJUNG_INSULIN, akibat, asam, keRna, kodon, kodonUntuk, lamaRangkai, mutasikan, panjangMrna, pasangan, potong, terjemah } from './hitung.ts'

test('tabel kodon lengkap: 64 kodon, 61 untuk 20 asam amino, dan 3 kodon henti', () => {
  const semua = BASA_RNA.flatMap((x) => BASA_RNA.flatMap((y) => BASA_RNA.map((z) => x + y + z)))
  assert.equal(new Set(semua).size, 64)
  assert.deepEqual(kodonUntuk('*'), ['UAA', 'UAG', 'UGA'])
  assert.deepEqual([kodonUntuk('M'), kodonUntuk('W')], [['AUG'], ['UGG']])
  assert.equal(new Set(semua.map(asam)).size, 21)
  assert.equal(Object.keys(ASAM).reduce((n, a) => n + kodonUntuk(a).length, 0), 61)
  assert.deepEqual(['L', 'S', 'R'].map((a) => kodonUntuk(a).length), [6, 6, 6])
  assert.deepEqual(['UUU', 'AAA', 'GGG', 'CCC', 'GAG', 'GUG', 'AUA', 'CAU'].map(asam).join(''), 'FKGPEVIH')
})

test('untai cetakan dan untai pengode menghasilkan mRNA yang sama', () => {
  const cetakan = [...GLOBIN].map((b) => ({ A: 'T', T: 'A', G: 'C', C: 'G' })[b]).join('')
  assert.equal(pasangan(cetakan), keRna(GLOBIN))
  assert.equal(pasangan('AUG'), 'UAC')
})

test('urutan gen sungguhan terbaca menjadi protein yang tercatat', () => {
  assert.equal(terjemah(keRna(INSULIN)), 'MALWMRLL')
  assert.equal(terjemah(keRna(UJUNG_INSULIN)), 'NYCN')
  assert.equal(terjemah(keRna(GLOBIN)), 'MVHLTPEEKSAVTALWGKVN')
  assert.equal(panjangMrna(110), 333)
})

test('bingkai baca yang bergeser mengubah semuanya', () => {
  assert.deepEqual(kodon('AUGGCCCUGU'), ['AUG', 'GCC', 'CUG'])
  assert.deepEqual(kodon('AUGGCCCUGU', 1), ['UGG', 'CCC', 'UGU'])
})

test('contoh mutasi pada kodon ketujuh beta-globin', () => {
  assert.equal(GLOBIN[TITIK_SABIT], 'A')
  for (const m of ['normal', 'senyap', 'ganti', 'henti', 'geser'] as const) assert.equal(akibat(GLOBIN, mutasikan(m)), m)
  assert.equal(terjemah(keRna(mutasikan('ganti'))).slice(0, 8), 'MVHLTPVE')
  assert.equal(terjemah(keRna(mutasikan('henti'))), 'MVHLTP')
  // Setelah satu basa hilang, kodon ke-19 berubah menjadi UGA.
  assert.equal(terjemah(keRna(mutasikan('geser'))), 'MVHLTPGRSLPLLPCGAR')
  assert.equal(akibat(GLOBIN, GLOBIN.slice(0, 18) + GLOBIN.slice(21)), 'utuh')
})

test('memotong intron dan menghitung lama perangkaian', () => {
  assert.equal(potong('AUGGCCGUAAGUCUAG', 6, 12), 'AUGGCCCUAG')
  assert.equal(lamaRangkai(200), 10)
})
