import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BAHAN, E_DASAR, banyakElektron, coulomb, energiKapasitor, fluksBidang, fluksTertutup, garisMedan, jarakPetir, kapasitas, lajuElektron, medan, pangkalGaris, paralel, potensial, seimbang, seri, simpangan, tembus, type Muatan, medanSusun } from './hitung.ts'

const dekat = (a: number, b: number, beda = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * beda + 1e-12, `${a} bukan ${b}`)
const DIPOL: Muatan[] = [{ q: 1, x: -1.6, y: 0 }, { q: -1, x: 1.6, y: 0 }]
const SEJENIS: Muatan[] = [{ q: 1, x: -1.6, y: 0 }, { q: 1, x: 1.6, y: 0 }]

test('gaya Coulomb: sama dengan contoh atom hidrogen di OpenStax', () => {
  dekat(coulomb(E_DASAR, -E_DASAR, 0.53e-10), -8.19e-8)
  dekat(coulomb(2e-6, 2e-6, 0.2) / coulomb(2e-6, 2e-6, 0.4), 4, 1e-9)
  dekat(coulomb(2e-6, 3e-6, 0.3), 0.6)
  dekat(coulomb(4e-6, 5e-6, 0.3), 2)
  dekat(banyakElektron(-8e-9), 5e10)
})

test('muatan ketiga seimbang tepat di titik yang dihitung', () => {
  for (const [a, b] of [[1, 1], [1, 4], [9, 4]]) {
    const x = seimbang(a, b, 30)
    dekat(a / x ** 2, b / (30 - x) ** 2, 1e-9)
  }
  dekat(seimbang(1, 4, 30), 10, 1e-9)
})

test('medan: nol di tengah muatan sejenis, searah di tengah dipol', () => {
  const [ex, ey] = medan(SEJENIS, 0, 0)
  assert.ok(Math.hypot(ex, ey) < 1e-12)
  assert.ok(medan(DIPOL, 0, 0)[0] > 0)
  dekat(medan([{ q: 4e-9, x: 0, y: 0 }], 0.2, 0, 9e9)[0], 900)
  // Medan adalah kemiringan potensial, dengan arah turun.
  const h = 1e-5
  for (const [x, y] of [[0.3, 0.8], [-2.4, 1.1]]) {
    dekat(medan(DIPOL, x, y)[0], -(potensial(DIPOL, x + h, y) - potensial(DIPOL, x - h, y)) / (2 * h), 1e-4)
    dekat(medan(DIPOL, x, y)[1], -(potensial(DIPOL, x, y + h) - potensial(DIPOL, x, y - h)) / (2 * h), 1e-4)
  }
})

test('garis medan: keluar dari positif, berakhir di negatif atau di tepi', () => {
  const batas = { x: 5, y: 4 }
  const pangkal = pangkalGaris(DIPOL, 12)
  assert.equal(pangkal.length, 24)
  assert.equal(pangkalGaris([{ q: 2, x: 0, y: 0 }], 8).length, 16)
  let sampai = 0
  for (const p of pangkal.filter((g) => g.arah === 1)) {
    const g = garisMedan(DIPOL, p.dari, 1, batas)
    const [x, y] = g.at(-1)!
    const tiba = Math.hypot(x - 1.6, y) < 0.25
    assert.ok(tiba || Math.abs(x) > batas.x || Math.abs(y) > batas.y, `${x}, ${y}`)
    if (tiba) sampai++
  }
  assert.ok(sampai >= 6)
  // Di antara dua muatan sejenis tidak ada garis yang menyeberang garis tengah.
  for (const p of pangkalGaris(SEJENIS, 12).filter((g) => g.dari[0] < 0)) assert.ok(garisMedan(SEJENIS, p.dari, 1, batas).every(([x]) => x < 0.01))
})

test('fluks: hanya muatan di dalam yang dihitung', () => {
  dekat(fluksTertutup(1e-9), 113)
  dekat(fluksBidang(200, 0.5, 0), 100, 1e-9)
  dekat(fluksBidang(200, 0.5, 60), 50, 1e-9)
  assert.ok(Math.abs(fluksBidang(200, 0.5, 90)) < 1e-9)
})

test('potensial: elektron 100 volt dan tetes tinta', () => {
  dekat(lajuElektron(100), 5.93e6)
  assert.ok(simpangan(2e-3, 1e6, 0.016, 0.02, 20) > 0)
  dekat(simpangan(2e-3, 2e6, 0.016, 0.02, 20) / simpangan(2e-3, 1e6, 0.016, 0.02, 20), 2, 1e-9)
})

test('kapasitor: angka di materi dan sifat susunannya', () => {
  dekat(energiKapasitor(8e-6, 10e3), 400)
  dekat(kapasitas(0.01, 0.001) / kapasitas(0.01, 0.002), 2, 1e-9)
  dekat(kapasitas(0.02, 0.001), 177e-12)
  dekat(kapasitas(0.02, 0.001, BAHAN.kaca.kappa) / kapasitas(0.02, 0.001), 5.6, 1e-9)
  dekat(paralel(6, 3), 9)
  dekat(seri(6, 3), 2, 1e-9)
  dekat(tembus('udara', 0.002), 6000, 1e-9)
})

test('jarak petir: kira-kira 3 detik tiap kilometer', () => {
  dekat(jarakPetir(3), 1, 0.05)
  dekat(jarakPetir(9), 3.1)
})

test('medan di model: arah, titik nol, dan keping', () => {
  const [ex, ey] = medanSusun('satu', 8, 0)
  assert.ok(Math.abs(ex - (8.99e9 * 2e-9) / 0.0064) < 1 && Math.abs(ey) < 1e-6)
  assert.ok(Math.hypot(...medanSusun('sejenis', 0, 0)) < 1e-6)
  assert.ok(medanSusun('dipol', 0, 0)[0] > 0)
  assert.deepEqual(medanSusun('keping', 0, 0), [1000, 0])
  assert.deepEqual(medanSusun('keping', 12, 0), [0, 0])
})
