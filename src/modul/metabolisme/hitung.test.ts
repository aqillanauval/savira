import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ENZIM, KARBON, aktivitas, butuhGlukosa, calvin, efisiensi, fotosintesis, jumlah, lajuEnzim, oksigenBersih, panen, pengaruhSuhu, serapan, serapanDaun, type Enzim } from './hitung.ts'

test('panen ATP: angka baru 30 sampai 32, angka buku lama 36 sampai 38', () => {
  assert.deepEqual([jumlah('atp'), jumlah('nadh'), jumlah('fadh'), jumlah('co2')], [4, 10, 2, 6])
  assert.deepEqual([panen(2.5, 1.5), panen(2.5, 1.5, 1.5), panen(3, 2), panen(3, 2, 2)], [32, 30, 38, 36])
  assert.equal(Math.round(efisiensi(32) * 100), 34)
  assert.deepEqual([butuhGlukosa(64, 'aerob'), butuhGlukosa(64, 'fermentasi')], [2, 32])
})

test('karbon tidak hilang dan tidak muncul di tiap tahap', () => {
  const k = KARBON
  assert.equal(k.glukosa, 2 * k.piruvat)
  assert.equal(k.piruvat, k.asetil + k.co2)
  assert.equal(k.asetil + k.oksaloasetat, k.sitrat)
  assert.equal(k.sitrat, k.oksaloasetat + 2 * k.co2)
  assert.equal(k.piruvat, k.laktat)
  assert.equal(k.piruvat, k.etanol + k.co2)
  assert.equal(3 * k.rubp + 3 * k.co2, 6 * k.pga)
  assert.equal(5 * k.g3p, 3 * k.rubp)
})

test('enzim: puncak suhu di 37 °C, pH sesuai tempat kerjanya, dan rusak kalau dimasak', () => {
  const puncak = Array.from({ length: 81 }, (_, c) => c).reduce((a, b) => (pengaruhSuhu(b) > pengaruhSuhu(a) ? b : a))
  assert.equal(puncak, 37)
  for (const e of Object.keys(ENZIM) as Enzim[]) assert.ok(Math.abs(aktivitas(e, 37, ENZIM[e].ph) - 100) < 1)
  assert.ok(aktivitas('amilase', 37, 2) < 1)
  assert.ok(aktivitas('amilase', 80, 6.8) < 0.1)
  assert.ok(aktivitas('amilase', 5, 6.8) > 5)
})

test('pesaing kalah oleh substrat yang banyak, penghambat alosterik tidak', () => {
  assert.ok(lajuEnzim(200, 'saing') > 0.9 * lajuEnzim(200))
  assert.ok(lajuEnzim(200, 'alosterik') < 0.45 * lajuEnzim(200))
  assert.ok(lajuEnzim(5, 'saing') < 0.5 * lajuEnzim(5))
})

test('daun menyerap biru dan merah, dan paling sedikit menyerap hijau', () => {
  assert.ok(serapan('a', 430) > 0.9 && serapan('b', 460) > 0.9)
  for (const nm of [430, 460, 664]) assert.ok(serapanDaun(nm) > 3 * serapanDaun(550), String(nm))
})

test('fotosintesis dibatasi faktor yang paling kurang', () => {
  assert.equal(fotosintesis(20, 0.04, 30).batas, 'cahaya')
  assert.equal(fotosintesis(100, 0.04, 30).batas, 'co2')
  assert.equal(fotosintesis(100, 0.1, 8).batas, 'suhu')
  assert.equal(fotosintesis(100, 0.04, 30).laju, fotosintesis(60, 0.04, 30).laju)
  assert.equal(oksigenBersih(8), 0)
  assert.ok(oksigenBersih(0) < 0 && oksigenBersih(40) > 0)
})

test('siklus Calvin: tiga CO2 untuk satu G3P, enam untuk satu glukosa', () => {
  assert.deepEqual(calvin(3), { atp: 9, nadph: 6, g3p: 1, glukosa: 0.5 })
  assert.deepEqual(calvin(6), { atp: 18, nadph: 12, g3p: 2, glukosa: 1 })
})
