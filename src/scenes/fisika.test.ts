import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ARAH_H, gglRelatif } from './fisika.ts'

test('GGL nol saat magnet diam atau tepat di tengah kumparan', () => {
  assert.equal(gglRelatif(0.6, 0), 0)
  assert.equal(gglRelatif(0, 1), 0)
})

test('GGL berganti arah saat magnet masuk dan keluar, dan tidak melebihi 1', () => {
  assert.ok(gglRelatif(-0.6, 1) < 0 && gglRelatif(0.6, 1) > 0)
  for (let x = -3; x <= 3; x += 0.05) assert.ok(Math.abs(gglRelatif(x, 1)) <= 1.0001)
})

test('sudut H-O-H 104,5 derajat', () => {
  const [a, b] = ARAH_H
  const sudut = (Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180) / Math.PI
  assert.ok(Math.abs(sudut - 104.5) < 1e-6)
})
