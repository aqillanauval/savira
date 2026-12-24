import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AWAL, GAS, SIKLUS, bagiKalor, carnot, copKulkas, efisiensi, energiKinetik, entropi, hukumPertama, kelvin, mampat, otto, proses, siklus, suhuCampuran, susunan, tekanan, vrms, type Mesin, type Proses } from './hitung.ts'

const dekat = (a: number, b: number, beda = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * beda + 1e-9, `${a} bukan ${b}`)
const SEMUA: Proses[] = ['isobar', 'isokhor', 'isoterm', 'adiabat']

test('gas ideal: suhu harus dalam kelvin', () => {
  dekat(tekanan(1, 273, 22.4), 101.3)
  dekat(tekanan(1, kelvin(327), 10) / tekanan(1, kelvin(27), 10), 2, 1e-9)
  dekat(tekanan(1, 300, 5) / tekanan(1, 300, 10), 2, 1e-9)
})

test('teori kinetik: sama dengan contoh di OpenStax', () => {
  dekat(vrms(293, GAS.nitrogen.M), 511)
  dekat(energiKinetik(293), 6.07e-21)
  dekat(vrms(1200, GAS.helium.M) / vrms(300, GAS.helium.M), 2, 1e-9)
})

test('hukum pertama berlaku di tiap proses, sepanjang jalan', () => {
  assert.equal(hukumPertama(500, 200), 300)
  for (const p of SEMUA)
    for (const u of [0, 0.3, 1]) {
      const g = proses(p, u)
      dekat(g.dU, g.Q - g.W)
      dekat((g.P * g.V) / g.T, (AWAL.P * AWAL.V) / AWAL.T)
      // Usaha sama dengan luas di bawah grafiknya.
      const luas = Array.from({ length: 400 }, (_, i) => [proses(p, (u * i) / 400), proses(p, (u * (i + 1)) / 400)]).reduce((n, [a, b]) => n + ((a.P + b.P) / 2) * (b.V - a.V), 0)
      assert.ok(Math.abs(luas - g.W) < 0.5, p)
    }
  const [bar, khor, term, adi] = SEMUA.map((p) => proses(p, 1))
  assert.deepEqual([bar.Q, bar.W, bar.dU, bar.T].map(Math.round), [500, 200, 300, 600])
  assert.deepEqual([khor.Q, khor.W, khor.dU, khor.P].map(Math.round), [300, 0, 300, 200])
  assert.deepEqual([term.Q, term.W, term.dU, term.P].map(Math.round), [139, 139, 0, 50])
  assert.deepEqual([adi.Q, adi.W, adi.dU, adi.T].map(Math.round), [0, 111, -111, 189])
})

test('udara yang dimampatkan cepat menjadi seperenamnya cukup panas untuk kawul', () => {
  dekat(mampat(293, 6), 600)
  assert.ok(mampat(293, 6) - 273 > 260)
})

test('siklusnya tertutup, dan luasnya sama dengan efisiensi hitungannya', () => {
  for (const m of ['otto', 'carnot'] as Mesin[]) {
    dekat(siklus(m, 4).P, siklus(m, 0).P)
    for (const i of [1, 2, 3]) dekat(siklus(m, i - 1e-9).P, SIKLUS[m].sudut[i].P)
  }
  const s = SIKLUS.otto.sudut
  dekat(efisiensi(s[2].T - s[1].T, s[3].T - s[0].T), otto(4))
  assert.equal(Math.round(otto(4) * 100), 43)
  assert.equal(carnot(300, 600), 0.5)
  dekat(carnot(300, 573), 0.476)
  assert.deepEqual(bagiKalor(0.25), { masuk: 1000, usaha: 250, buang: 750 })
  assert.equal(copKulkas(300, 100), 3)
})

test('entropi total naik kalau kalor pindah dari panas ke dingin, dan turun kalau dibalik', () => {
  dekat(entropi(4000, 600, 250), 9.33)
  assert.ok(entropi(4000, 250, 600) < 0)
  assert.equal(entropi(1000, 300, 300), 0)
  assert.deepEqual([0, 1, 2, 3, 4].map((k) => susunan(4, k)), [1, 4, 6, 4, 1])
  dekat(susunan(100, 50), 1.0089e29)
  assert.equal(suhuCampuran(1, 80, 1, 20), 50)
})
