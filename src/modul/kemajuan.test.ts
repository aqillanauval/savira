import assert from 'node:assert/strict'
import { test } from 'node:test'
import { acak, baca, catatJawaban, lanjutkan, tingkat, type Catatan, type Kemajuan } from './kemajuan.ts'

const HARI = 864e5

test('lampu naik sesuai konsep: Kenal, Paham setelah 2 soal berbeda, Kuat setelah 3 hari', () => {
  let c: Catatan = { coba: true }
  assert.equal(tingkat(undefined), 0)
  assert.equal(tingkat(c), 1)
  c = catatJawaban(c, 'a', true, 0)
  c = catatJawaban(c, 'a', true, 1)
  c = catatJawaban(c, 'b', false, 2)
  assert.equal(tingkat(c), 1, 'soal yang sama dan jawaban dengan petunjuk tidak dihitung')
  c = catatJawaban(c, 'b', true, HARI)
  assert.equal(tingkat(c), 2)
  assert.equal(tingkat(catatJawaban(c, 'c', true, 3 * HARI)), 2, 'baru dua hari')
  c = catatJawaban(c, 'c', true, 4 * HARI)
  assert.equal(tingkat(c), 3)
  assert.equal(tingkat(catatJawaban(c, 'd', false, 90 * HARI)), 3, 'tingkat tidak pernah turun')
})

test('data rusak atau penyimpanan yang tidak ada berarti mulai dari awal', () => {
  const lama = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const pasang = (isi: string | null) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => isi } })
  for (const isi of [null, '', 'bukan json', 'null', '7', '{"bagian":null}']) {
    pasang(isi)
    assert.deepEqual(baca('x'), { bagian: {} }, String(isi))
  }
  pasang('{"bagian":{"a":{"coba":true}}}')
  assert.equal(tingkat(baca('x').bagian.a), 1)
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => assert.fail('diblokir') })
  assert.deepEqual(baca('x'), { bagian: {} })
  if (lama) Object.defineProperty(globalThis, 'localStorage', lama)
})

test('tombol lanjutkan menuju bagian pertama yang lampunya belum menyala', () => {
  const m = (id: string, k: Kemajuan) => ({ id, judul: id.toUpperCase(), bagian: [{ id: 'a', judul: 'A' }, { id: 'b', judul: 'B' }], k })
  const paham: Catatan = { paham: 1 }
  assert.equal(lanjutkan([m('x', { bagian: {} })]), null, 'belum ada yang dimulai')
  assert.deepEqual(lanjutkan([m('x', { bagian: { a: { tebak: 1 } } }), m('y', { bagian: { a: paham } })]), { judul: 'B', alamat: '/y.html#b' }, 'yang paling dekat ke selesai')
  assert.deepEqual(lanjutkan([m('x', { bagian: { a: paham, b: paham } })]), { judul: 'Uji akhir X', alamat: '/x.html#uji' })
  assert.equal(lanjutkan([m('x', { bagian: { a: paham, b: paham }, uji: { benar: 7, dari: 10 } })]), null, 'semuanya beres')
})

test('potongan kalimat selalu teracak, tanpa ada yang hilang', () => {
  for (let n = 2; n < 8; n++)
    for (let benih = 0; benih < 60; benih++) {
      const asal = Array.from({ length: n }, (_, i) => i)
      const a = acak(asal, benih)
      assert.notDeepEqual(a, asal)
      assert.deepEqual([...a].sort(), asal)
    }
})
