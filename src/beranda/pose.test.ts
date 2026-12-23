import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AWAL, TUJUAN, peragaan } from './pose.ts'

test('benda hanya bergerak selama dicubit', () => {
  for (let i = 0; i <= 200; i++) {
    const p = peragaan(i / 200)
    const diam = p.benda.x === AWAL.x || p.benda.x === TUJUAN.x
    assert.ok(p.pegang || diam, `t=${i / 200} benda bergerak tanpa dipegang`)
  }
})

test('peragaan mulai terbuka dan berakhir terlepas di tujuan', () => {
  assert.equal(peragaan(0).pegang, false)
  assert.equal(peragaan(0.6).pegang, true)
  const akhir = peragaan(1)
  assert.ok(akhir.selesai)
  assert.deepEqual(akhir.benda, { x: TUJUAN.x, y: TUJUAN.y - 34 * Math.sin(Math.PI) })
})
