import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { GLOBIN, HENTI, INSULIN, akibat, asam, kodon, mutasikan, pasangan, terjemah } from '../hitung.ts'
import { BASA_RAK, BEDA, CETAKAN, GILIRAN, KASUS, KODON_PESAN, PERBAIKAN, PILAH, RUANG, TANDA, TEMPAT, muatan, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { beda: BEDA, pilah: PILAH, tanda: TANDA, tempat: TEMPAT, tebak: KASUS }
const SERET: Record<string, string[]> = { pasang: [...pasangan(CETAKAN.join(''))], antar: GILIRAN.map((g) => muatan(g.kodon)), perbaiki: ['A'] }
periksaPermainan(RUANG, (_: RuangMain, id) => SOAL[id]?.map((x) => x.aksi) ?? SERET[id] ?? null)

/** Keadaan di awal langkah itu. */
const diLangkah = (ruang: string, id: string) => {
  const r = ruangIsi(ruang)
  const n = r.langkah.slice(0, r.langkah.findIndex((l) => l.id === id)).reduce((a, l) => a + l.kali, 0)
  const m = { ...awalMain(), langkah: n }
  assert.equal(langkahKini(r, m).langkah?.id, id)
  return { r, m }
}

test('basa yang dipasang adalah awal gen insulin yang sebenarnya, dan semuanya ada di rak', () => {
  const rna = pasangan(CETAKAN.join(''))
  assert.equal(rna, INSULIN.slice(0, CETAKAN.length).replaceAll('T', 'U'))
  for (const b of rna) assert.ok((BASA_RAK as readonly string[]).includes(b))
  assert.ok(!rna.includes('T'))
})

test('timin dan basa yang tidak cocok dijelaskan tanpa memajukan langkah', () => {
  const { r, m } = diLangkah('salin', 'pasang')
  for (const b of BASA_RAK) {
    const s = tindak(r, m, b)
    if (b === 'A') assert.equal(s.langkah, m.langkah + 1)
    else assert.deepEqual([s.langkah, s.pesan?.judul], [m.langkah, 'Belum tepat'], b)
  }
  assert.match(tindak(r, m, 'T').pesan!.teks, /Timin/)
})

test('giliran di ribosom mengikuti pesannya, dan rak selalu berisi tepat satu tRNA yang cocok', () => {
  assert.deepEqual(GILIRAN.map((g) => g.kodon), KODON_PESAN)
  for (const g of GILIRAN) {
    assert.equal(g.rak.filter((x) => muatan(x) === muatan(g.kodon)).length, 1, g.kodon)
    assert.ok(g.rak.every((x) => (KODON_PESAN as string[]).includes(x)))
  }
  const { r, m } = diLangkah('ribosom', 'antar')
  assert.match(tindak(r, m, 'Leu').pesan!.teks, /GAC cocok dengan CUG, bukan GCC/)
})

test('kodon henti dan lanjut sesuai tabel kodonnya', () => {
  for (const x of TANDA) assert.equal(asam(x.kodon) === HENTI, x.aksi === 'henti', x.kodon)
})

test('akibat tiap mutasi sesuai hitungannya', () => {
  const kata: Record<string, string> = { senyap: 'sama', ganti: 'ganti', henti: 'henti', geser: 'geser' }
  for (const x of KASUS) assert.equal(kata[akibat(GLOBIN, mutasikan(x.jenis))], x.aksi, x.jenis)
  // Kodon yang disebut di soalnya memang kodon di urutan itu.
  assert.equal(kodon(GLOBIN)[6], 'GAG')
  assert.equal(terjemah(mutasikan('ganti').replaceAll('T', 'U'))[6], 'V')
  assert.deepEqual(PERBAIKAN.filter((b) => asam(`G${b}G`) === 'E'), ['A'])
})

test('jawabannya tidak berselang-seling, dan setiap pilihan pernah menjadi jawaban', () => {
  for (const [id, soal] of Object.entries(SOAL)) {
    const langkah = RUANG.flatMap((r) => ('langkah' in r ? r.langkah : [])).find((l) => l.id === id)!
    assert.deepEqual(new Set(soal.map((x) => x.aksi)), new Set(langkah.jawab!.map((j) => j.aksi)), id)
    if (langkah.jawab!.length === 2) assert.ok(soal.some((x, i) => i > 0 && x.aksi === soal[i - 1].aksi), id)
  }
})

test('jumlah tantangan', () => assert.equal(tantangan(RUANG), 39))
