import assert from 'node:assert/strict'
import { test } from 'node:test'
import { NORMAL, PECAH, kadar, kentang, lajuDifusi, lajuPembawa, nasib, pompa, potensialZat, seberang, volume } from './hitung.ts'

test('sel menggembung di larutan encer, tetap di 0,9%, dan mengerut di larutan pekat', () => {
  assert.equal(volume(NORMAL), 1)
  assert.ok(volume(0.5) > 1 && volume(3) < 1)
  assert.ok(Math.abs(volume(0.45) - PECAH) < 1e-9)
  assert.deepEqual([0.3, 0.6, 0.9, 2.7].map((c) => nasib('darah', c)), ['pecah', 'bengkak', 'tetap', 'kerut'])
  assert.deepEqual([0.3, 0.9, 2.7].map((c) => nasib('tumbuhan', c)), ['turgid', 'flasid', 'plasmolisis'])
  assert.deepEqual([0, 1, 2].map((t) => Math.round(kadar(t) * 10) / 10), [0.3, 0.9, 2.7])
})

test('difusi menuju rata dan tidak pernah melewatinya', () => {
  let lalu = -1
  for (const t of [0, 0.5, 1, 2, 3, 50]) {
    assert.ok(seberang(t) > lalu && seberang(t) <= 0.5)
    lalu = seberang(t)
  }
  assert.ok(seberang(3) > 0.48)
  assert.ok(seberang(1, 2) > seberang(1, 1))
  assert.equal(lajuDifusi(2, 1, 1), 2)
  assert.equal(lajuDifusi(1, 1, 2), 0.5)
})

test('pembawa jenuh, sedangkan pompa memakai satu ATP untuk tiga natrium dan dua kalium', () => {
  assert.equal(lajuPembawa(5), 50)
  assert.ok(lajuPembawa(40) - lajuPembawa(35) < 2)
  assert.deepEqual(pompa(100), { atp: 100, natrium: 300, kalium: 200, muatan: 100 })
})

test('angka di contoh soal: larutan gula 0,1 M pada 27 °C dan titik seimbang kentang', () => {
  assert.equal(potensialZat(0.1).toFixed(1), '-2.5')
  assert.ok(Math.abs(kentang(0.3)) < 0.5)
  assert.ok(kentang(0) > 15 && kentang(1) < -15)
})
