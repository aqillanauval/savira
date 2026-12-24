import assert from 'node:assert/strict'
import { test } from 'node:test'
import { C, EV, LEBUR, MASSA, U, energiDiam, gamma, jumlah, kinetik, kinetikLama, lajuDari, momentum, pemuaian, penyusutan, sisaMuon, tiba } from './hitung.ts'
import { MODUL } from './isi.ts'

const dekat = (a: number, b: number, toleransi = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * toleransi, `${a} bukan sekitar ${b}`)

test('faktor Lorentz dan kebalikannya', () => {
  for (const [b, g] of [[0, 1], [0.1, 1.005], [0.5, 1.155], [0.6, 1.25], [0.8, 1.667], [0.87, 2.03], [0.95, 3.2], [0.99, 7.09], [0.995, 10]]) {
    dekat(gamma(b), g)
    if (b) dekat(lajuDari(gamma(b)), b, 1e-9)
  }
  dekat(gamma(350 / 3.6 / C) - 1, 5.3e-14, 0.01)
})

test('waktu dan panjang', () => {
  dekat(pemuaian(30, 0.8), 50)
  dekat(pemuaian(8, 0.6), 10)
  dekat(pemuaian(2.2e-6, 0.95), 7.05e-6)
  dekat(penyusutan(100, 0.6), 80)
  dekat(penyusutan(100, 0.8), 60)
  dekat(penyusutan(100, 0.99), 14.1)
  // Jam di pesawat 900 km/jam, tertinggal tiap jam hanya karena lajunya.
  dekat((gamma(900 / 3.6 / C) - 1) * 3600, 1.25e-9)
})

test('kecepatan gabungan selalu di bawah c, kecuali cahaya', () => {
  dekat(jumlah(0.5, 0.5), 0.8)
  dekat(jumlah(0.1, 0.1), 0.198)
  dekat(jumlah(0.9, 0.9), 0.994)
  dekat(jumlah(0.75, 0.5), 0.909)
  dekat(jumlah(-0.75, 0.5), -0.4)
  dekat(jumlah(0.6, 0.6), 0.88)
  dekat(jumlah(0.5, 0.6), 0.846)
  for (let v = 0; v < 1; v += 0.05) {
    dekat(jumlah(1, v), 1, 1e-12)
    for (let u = 0; u < 1; u += 0.05) assert.ok(jumlah(u, v) < 1)
  }
})

test('selisih kedua pintu sama dengan γvL/c²', () => {
  for (const b of [0.3, 0.6, 0.8]) {
    const { belakang, depan } = tiba(b)
    assert.ok(belakang < depan)
    // Waktu dalam satuan L/2c, jadi selisihnya 2γb.
    dekat(depan - belakang, 2 * gamma(b) * b, 1e-9)
  }
  dekat((1.25 * 0.6 * 300) / 3e8, 7.5e-7)
  dekat((97 * 200) / 9e16, 2.2e-13, 0.03)
})

test('energi, momentum, dan massa', () => {
  dekat(energiDiam(1e-3), 9e13)
  dekat(energiDiam(MASSA.elektron) / EV, 0.511e6)
  dekat(energiDiam(1e-3) / 3.6e6 / 200, 125000)
  dekat(kinetik(0.5), 0.155)
  dekat(kinetik(0.9), 1.29)
  dekat(kinetik(0.99), 6.09)
  dekat(kinetik(0.01), kinetikLama(0.01), 1e-3)
  for (const b of [0.2, 0.7, 0.95]) dekat(gamma(b) ** 2, momentum(b) ** 2 + 1, 1e-9)
  dekat(LEBUR, 0.028698, 1e-4)
  dekat(LEBUR * U.MeV, 26.7)
  dekat(LEBUR / (4 * U.hidrogen), 0.0071)
  dekat(200 / (235 * U.MeV), 0.0009, 0.05)
  dekat(3.83e26 / C ** 2, 4.26e9)
})

test('muon: tanpa relativitas hampir tidak ada yang sampai', () => {
  dekat(sisaMuon(15000, 0.995), 0.1, 0.05)
  assert.ok(sisaMuon(15000, 0.995, true) < 1e-9)
  dekat(0.995 * C * 2.2e-6, 657)
})

test('tiap pengaturan di teks dikenal oleh adegannya', () => {
  const KUNCI: Record<string, Record<string, unknown[] | [number, number]>> = {
    kerangka: { lihat: ['peron', 'kereta'], v: [0, 20], bola: [-10, 10] },
    postulat: { kirim: ['bola', 'cahaya'], lihat: ['peron', 'kereta'], v: [0, 0.6] },
    serentak: { t: [0, 3], lihat: ['peron', 'kereta'], v: [0, 0.6] },
    waktu: { lihat: ['peron', 'kereta'], v: [0, 0.99] },
    panjang: { lihat: ['peron', 'kereta'], v: [0, 0.99] },
    kecepatan: { v: [0, 0.9], u: [0, 1] },
    energi: { lihat: ['laju', 'fusi', 'fisi'], v: [0, 0.99], t: [0, 3] },
  }
  for (const b of MODUL.bagian) {
    const atur = [b.coba.awal, ...b.jelas.flatMap((x) => (x.jenis === 'fase' ? x.butir.map((y) => y.atur) : 'atur' in x && x.atur ? [x.atur] : []))]
    for (const a of atur) {
      assert.deepEqual(Object.keys(a).sort(), Object.keys(KUNCI[b.id]).sort(), b.id)
      for (const [k, v] of Object.entries(a)) {
        const boleh = KUNCI[b.id][k]
        assert.ok(typeof v === 'number' ? v >= Number(boleh[0]) && v <= Number(boleh[1]) : (boleh as unknown[]).includes(v), `${b.id}.${k} = ${v}`)
      }
    }
  }
})
