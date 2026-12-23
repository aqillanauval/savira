import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bacaUkuran, pangkatPada } from './skala.ts'

test('ukuran tiap model terbaca dengan satuan yang benar', () => {
  assert.deepEqual([0, 1, 2].map((d) => bacaUkuran(pangkatPada(d))), ['5 cm', '20 µm', '0,3 nm'])
})

test('ukuran selalu mengecil saat menyelam', () => {
  const p = Array.from({ length: 41 }, (_, i) => pangkatPada(i / 20))
  assert.ok(p.every((v, i) => i === 0 || v < p[i - 1]))
  assert.equal(bacaUkuran(-3), '1 mm')
})
