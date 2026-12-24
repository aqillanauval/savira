import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DERET, F, LAJU_KARAT, LOGAM, arusUntuk, eSel, elektrolisis, elektronSetara, energiBebas, karat, massa, mendesak, molElektron, muatan, pasangan, type Logam, type Tabung } from './hitung.ts'
import { MODUL } from './isi.ts'

const dekat = (a: number, b: number, toleransi = 0.005) => assert.ok(Math.abs(a - b) <= Math.abs(b) * toleransi, `${a} bukan sekitar ${b}`)

test('potensial sel dan arah reaksinya', () => {
  for (const [a, b, E] of [['Zn', 'Cu', 1.1], ['Zn', 'Ag', 1.56], ['Mg', 'Cu', 2.71], ['Al', 'Ni', 1.4], ['Pb', 'Ag', 0.93], ['Mg', 'Ag', 3.17], ['Zn', 'H', 0.76], ['H', 'Cu', 0.34], ['Cu', 'Ag', 0.46]] as [Logam, Logam, number][]) {
    for (const p of [pasangan(a, b), pasangan(b, a)]) assert.deepEqual(p, { anode: a, katode: b, E })
    assert.equal(eSel(a, b), -E)
    assert.ok(mendesak(a, b) && !mendesak(b, a))
  }
  // Deretnya memang urut, jadi letaknya di tabel bisa dipakai sebagai deret Volta.
  DERET.forEach((m, i) => i && assert.ok(LOGAM[m].E > LOGAM[DERET[i - 1]].E, m))
  assert.equal(pasangan('Fe', 'Fe').E, 0)
})

test('elektron yang disamakan dan energi bebas', () => {
  assert.equal(elektronSetara('Al', 'Cu'), 6)
  assert.equal(elektronSetara('Zn', 'Ag'), 2)
  assert.equal(elektronSetara('Zn', 'Cu'), 2)
  dekat(energiBebas(2, 1.1), -212.3)
})

test('hasil elektrolisis', () => {
  const hasil = (...x: Parameters<typeof elektrolisis>) => {
    const h = elektrolisis(...x)
    return [h.katode.zat, h.anode.zat]
  }
  assert.deepEqual(hasil('Na⁺', 'Cl⁻', { leleh: true }), ['Na', 'Cl₂'])
  assert.deepEqual(hasil('Na⁺', 'Cl⁻'), ['H₂', 'Cl₂'])
  assert.deepEqual(hasil('K⁺', 'I⁻'), ['H₂', 'I₂'])
  assert.deepEqual(hasil('Na⁺', 'SO₄²⁻'), ['H₂', 'O₂'])
  assert.deepEqual(hasil('Cu²⁺', 'SO₄²⁻'), ['Cu', 'O₂'])
  assert.deepEqual(hasil('Cu²⁺', 'SO₄²⁻', { anode: 'Cu' }), ['Cu', 'Cu²⁺'])
  assert.deepEqual(hasil('Ag⁺', 'NO₃⁻', { anode: 'Pt' }), ['Ag', 'O₂'])
  assert.deepEqual(hasil('Al³⁺', 'O²⁻', { leleh: true }), ['Al', 'O₂'])
})

test('hukum Faraday, dengan angka yang dipakai di materi', () => {
  assert.equal(muatan(2, 1800), 3600)
  dekat(massa('Ag', 2, 1800), 4.03)
  dekat(molElektron(5, 1930), 0.1)
  dekat(massa('Cu', 1, 0.2 * F), 6.35)
  dekat(massa('Ni', 10, 965), 2.94)
  dekat(5.4 / 108 / (2 / F), 2412.5)
  // Contoh dari buku rujukan: 10,23 A selama 1 jam memberi 41,19 gram perak.
  dekat(massa('Ag', 10.23, 3600), 41.19)
  dekat(massa('Al', 25, 900), 2.1)
  for (const m of DERET) dekat(massa(m, arusUntuk(m, 3, 1200), 1200), 3, 1e-9)
})

test('urutan karat di keenam tabung', () => {
  const urut = (Object.keys(LAJU_KARAT) as Tabung[]).sort((a, b) => karat(b, 10) - karat(a, 10)).slice(0, 3)
  assert.deepEqual(urut, ['tembaga', 'garam', 'air'])
  for (const t of ['kering', 'minyak', 'seng'] as const) assert.equal(karat(t, 15), 0)
})

test('tabel potensial di materi sama dengan angka di hitungan', () => {
  const tabel = MODUL.bagian.find((b) => b.id === 'potensial')!.jelas.find((x) => x.jenis === 'tabel')!
  assert.ok(tabel.jenis === 'tabel')
  assert.deepEqual(
    tabel.baris.map((b) => Number(b[1].replace('−', '-').replace('+', '').replace(',', '.'))),
    DERET.map((m) => LOGAM[m].E),
  )
})

test('tugas percobaan bisa dipenuhi, dan tidak ada yang bergantung pada satu angka saja', () => {
  const tugas = (id: string) => MODUL.bagian.find((b) => b.id === id)!.coba.tugas
  const semua = DERET.flatMap((a) => DERET.map((b) => ({ a, b })))
  assert.ok(tugas('potensial')[0].cek({ a: 'Ag', b: 'Zn' }) && tugas('potensial')[1].cek({ a: 'Mg', b: 'Ag' }))
  // Dari logam yang ditawarkan di model, hanya magnesium dan perak yang melewati 3,1 V.
  const model = semua.filter(({ a, b }) => ![a, b].includes('Au') && tugas('potensial')[1].cek({ a, b }))
  assert.equal(model.length, 2)
  for (const [i, a] of [{ logam: 'Cu', I: 1, t: 60 }, { logam: 'Ag', I: 2, t: 30 }, { logam: 'Cu', I: 2, t: 25 }].entries()) assert.ok(tugas('faraday')[i].cek(a), String(i))
})
