import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DOMAIN, EN, KUAT, MOLEKUL, PENGIKAT, TETRAHEDRAL, arahDomain, banyakDomain, cariMolekul, jumlahTarikan, keKamera, pandang, pasanganBebas, sudut, sudutEmpat, sudutUtama, tenang, tolak, type Arah, type IdMolekul, type Molekul } from './susunan.ts'

const semua = Object.values(MOLEKUL) as Molekul[]
const VALENSI = { H: 1, B: 3, C: 4, N: 5, O: 6, F: 7, P: 5, S: 6, Cl: 7, Br: 7, Xe: 8 }
const dekat = (a: number, b: number, beda: number, pesan?: string) => assert.ok(Math.abs(a - b) <= beda, `${pesan ?? ''} ${a} seharusnya ${b}`)
/** Titik awal yang berantakan tetapi selalu sama. */
const acak = (n: number): Arah[] => Array.from({ length: n }, (_, i): Arah => {
  const v = [Math.sin(i * 12.9 + 1), Math.sin(i * 78.2 + 2), Math.sin(i * 37.7 + 3)]
  const l = Math.hypot(...v)
  return [v[0] / l, v[1] / l, v[2] / l]
})
const semuaSudut = (p: Arah[]) => p.flatMap((a, i) => p.slice(0, i).map((b) => Math.round(sudut(a, b) * 2) / 2)).sort((a, b) => a - b)

test('domain yang saling menolak selalu berakhir di susunan yang sama, dari awal yang berantakan', () => {
  const harap: Record<number, number[]> = { 2: [180], 3: [120, 120, 120], 4: Array(6).fill(109.5), 5: [...Array(6).fill(90), 120, 120, 120, 180], 6: [...Array(12).fill(90), 180, 180, 180] }
  for (const n of [2, 3, 4, 5, 6]) assert.deepEqual(semuaSudut(tenang(acak(n), Array(n).fill(1), 6000)), harap[n], `${n} domain`)
})

test('satu angka kekuatan menjelaskan sudut CH4, NH3, dan H2O', () => {
  for (const e of [0, 1, 2]) dekat(sudutEmpat(e, 1), TETRAHEDRAL, 0.05, `${e} pasangan bebas, sama kuat`)
  dekat(sudutEmpat(0, KUAT), 109.5, 0.1, 'CH4')
  dekat(sudutEmpat(1, KUAT), 107, 0.4, 'NH3')
  dekat(sudutEmpat(2, KUAT), 104.5, 0.3, 'H2O')
})

test('arah yang digambar cocok dengan sudut yang ditulis', () => {
  for (const x of semua) {
    const n = banyakDomain(x)
    for (const nyata of [true, false]) {
      const arah = arahDomain(n, x.bebas, nyata)
      assert.equal(arah.length, n, x.rumus)
      for (const a of arah) dekat(Math.hypot(...a), 1, 1e-6, x.rumus)
      // Domain yang ideal menempati susunan yang sama dengan hasil saling menolak.
      if (!nyata) assert.deepEqual(semuaSudut(arah), semuaSudut(tenang(acak(n), Array(n).fill(1), 6000)), x.rumus)
    }
    const arah = arahDomain(n, x.bebas)
    const utama = sudutUtama(x, keKamera([0.3, 0.5]))
    for (const s of utama) dekat(sudut(arah[s.i], arah[s.j]), Number(s.teks.slice(0, -1).replace(',', '.')), 0.6, x.rumus)
    assert.ok(utama.length, x.rumus)
  }
})

test('dari sudut pandang awal, tidak ada atom atau pasangan bebas yang hilang di balik atom pusat', () => {
  for (const id of Object.keys(MOLEKUL) as IdMolekul[]) {
    const kamera = keKamera(pandang(id))
    for (const a of arahDomain(banyakDomain(MOLEKUL[id]), MOLEKUL[id].bebas)) {
      const maju = a[0] * kamera[0] + a[1] * kamera[1] + a[2] * kamera[2]
      // Yang di belakang harus cukup jauh ke samping, kira-kira sejauh jari-jari atom pusatnya.
      assert.ok(maju > 0 || Math.sqrt(1 - maju ** 2) > 0.45, `${id}: ${a.map((v) => v.toFixed(2))}`)
    }
  }
})

test('banyaknya pasangan bebas sesuai dengan elektron valensinya', () => {
  for (const x of semua) {
    const dipakai = x.tepi.length * (x.rangkap ?? 1)
    assert.equal(pasanganBebas(VALENSI[x.pusat], dipakai), x.bebas, x.rumus)
    assert.ok(banyakDomain(x) in DOMAIN)
  }
  for (const [u, p] of Object.entries(PENGIKAT)) {
    assert.equal(p.valensi, VALENSI[u as 'C'])
    assert.equal(p.sela + pasanganBebas(p.valensi, p.sela), 4, `${u}: empat domain`)
  }
})

test('molekul polar persis yang jumlah tarikannya tidak nol', () => {
  for (const x of semua) {
    const total = Math.hypot(...jumlahTarikan(x))
    assert.equal(total > 0.05, x.polar, `${x.rumus}: ${total}`)
    if (x.dipol !== undefined) assert.equal(x.dipol > 0, x.polar, x.rumus)
  }
  assert.ok(EN.F > EN.O && EN.O > EN.N && EN.N > EN.C && EN.C > EN.H)
})

test('tiap gabungan domain dan pasangan bebas punya satu contoh', () => {
  const ada = [[2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [4, 2], [5, 0], [5, 1], [5, 2], [5, 3], [6, 0], [6, 1], [6, 2]]
  for (const [n, e] of ada) assert.ok(cariMolekul(n, e), `${n}-${e}`)
  assert.equal(new Set(ada.map(([n, e]) => cariMolekul(n, e))).size, ada.length)
  assert.equal(cariMolekul(6, 3), undefined)
})

test('yang sedang dipegang tidak ikut terdorong, yang lain menghindar', () => {
  const p = arahDomain(4, 0, false)
  const lama = p.map((a): Arah => [...a])
  p[0] = [0, 0.8, 0.6]
  for (let i = 0; i < 1500; i++) tolak(p, [1, 1, 1, 1], 0.05, 0)
  assert.deepEqual(p[0], [0, 0.8, 0.6])
  assert.ok(sudut(p[3], lama[3]) > 10, 'yang didekati harus pindah')
  dekat(Math.min(...semuaSudut(p)), 109.5, 0.5)
})
