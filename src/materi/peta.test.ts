import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PETA, cocok, jumlah } from './peta.ts'

const semua = { subjek: null, kelas: null, cari: '' }

test('peta memuat 44 topik sumber dan 10 tambahan, tanpa simbol ganda', () => {
  assert.equal(PETA.filter((p) => !p.tambahan).length, 44)
  assert.equal(PETA.filter((p) => p.tambahan).length, 10)
  assert.equal(new Set(PETA.map((p) => p.simbol)).size, PETA.length)
  assert.deepEqual([jumlah('biologi'), jumlah('fisika'), jumlah('kimia')], [15, 25, 14])
})

test('modul pertama satu per mata pelajaran', () => {
  assert.deepEqual(PETA.filter((p) => p.langkah === 1).map((p) => p.subjek).sort(), ['biologi', 'fisika', 'kimia'])
})

test('saringan mapel, kelas, dan pencarian bisa digabung', () => {
  assert.equal(PETA.filter((p) => cocok(p, semua)).length, PETA.length)
  assert.deepEqual(PETA.filter((p) => cocok(p, { subjek: 'fisika', kelas: 'X', cari: '' })).map((p) => p.simbol), ['Pg', 'Ei'])
  // Kata di judul lengkap, dan nama yang disimpan dengan tanda hubung lunak.
  assert.deepEqual(PETA.filter((p) => cocok(p, { ...semua, cari: 'Mitosis' })).map((p) => p.simbol), ['Pm'])
  assert.deepEqual(PETA.filter((p) => cocok(p, { ...semua, cari: ' termodinamika ' })).map((p) => p.simbol), ['Td'])
  assert.equal(PETA.filter((p) => cocok(p, { ...semua, cari: 'zzz' })).length, 0)
})
