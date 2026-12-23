import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buatOneEuro, cubitBerikut, keLayar, rasioCubit, type Titik } from './tangan.ts'

const tangan = (celah: number, skala = 1): Titik[] => {
  const t: Titik[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }))
  t[9] = { x: 0, y: 0.2 * skala }
  t[4] = { x: 0.1 * skala, y: 0.3 * skala }
  t[8] = { x: (0.1 + celah) * skala, y: 0.3 * skala }
  return t
}

test('rasio cubit tidak berubah saat tangan mendekat ke kamera', () => {
  assert.ok(Math.abs(rasioCubit(tangan(0.04)) - rasioCubit(tangan(0.04, 2.5))) < 1e-9)
})

test('rasio cubit memperhitungkan bentuk frame', () => {
  assert.ok(Math.abs(rasioCubit(tangan(0.06), 4 / 3) - 0.4) < 1e-9)
})

test('histeresis: getaran di antara dua ambang tidak melepas genggaman', () => {
  let aktif = false
  const hasil = [0.5, 0.35, 0.27, 0.35, 0.39, 0.33, 0.41, 0.35].map((r) => (aktif = cubitBerikut(aktif, r)))
  assert.deepEqual(hasil, [false, false, true, true, true, true, false, false])
})

test('area kendali: tengah tetap tengah, tepi dijepit, x dicerminkan', () => {
  assert.deepEqual(keLayar({ x: 0.5, y: 0.5 }, 1000, 500), { x: 500, y: 250 })
  assert.deepEqual(keLayar({ x: 0, y: 1 }, 1000, 500), { x: 1000, y: 500 })
})

test('One Euro meredam getar dan tetap mengejar gerakan besar', () => {
  const f = buatOneEuro(1.2, 0.02)
  const diam = Array.from({ length: 60 }, (_, i) => f(100 + (i % 2 ? 3 : -3), i * 33)).slice(30)
  assert.ok(Math.max(...diam) - Math.min(...diam) < 3, 'getar 6 px harus turun di bawah 3 px')
  let akhir = 0
  for (let i = 60; i < 75; i++) akhir = f(600, i * 33)
  assert.ok(akhir > 570, `harus sampai dekat target dalam 0,5 detik, dapat ${akhir}`)
})
