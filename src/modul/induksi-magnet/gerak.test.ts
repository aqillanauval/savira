import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FLUKS_MAKS, JAUH, LAJU, fluks, fluksRelatif, ggl, gglGenerator, gglMaks, gglPuncak, jatuh, lenz, menembus, saluran, teganganSekunder, terang } from './gerak.ts'

const dekat = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} bukan ${b}`)

test('fluks: terbesar saat tegak lurus, nol saat sejajar, minus saat terbalik', () => {
  dekat(fluks(0.4, 0.02, 0), 0.008)
  assert.equal(fluks(0.4, 0.02, 90), 0)
  dekat(fluks(0.4, 0.02, 60), 0.004)
  assert.ok(fluks(0.4, 0.02, 150) < 0)
})

test('banyaknya garis yang menembus cincin sebanding dengan kosinus sudutnya', () => {
  const hitung = (sudut: number) => {
    let n = 0
    for (let y = -1; y <= 1; y += 0.02) for (let z = -1; z <= 1; z += 0.02) if (menembus(y, z, 1, sudut)) n++
    return n
  }
  dekat(hitung(60) / hitung(0), 0.5, 0.01)
  assert.equal(hitung(90), 0)
})

test('ggl adalah laju perubahan fluks kali lilitan, dan nol saat magnet diam', () => {
  const [x, v, h] = [1.1, -2, 1e-5]
  const dPhi = ((fluksRelatif(x + v * h) - fluksRelatif(x - v * h)) / (2 * h)) * FLUKS_MAKS
  dekat(ggl(x, v, 200), 200 * dPhi, 1e-6)
  assert.equal(ggl(0.6, 0, 400), 0)
  assert.equal(ggl(0, 5, 400), 0)
})

test('empat kali lebih cepat atau empat kali lebih banyak lilitan memberi ggl empat kali lipat', () => {
  dekat(gglPuncak(LAJU.cepat, 100) / gglPuncak(LAJU.pelan, 100), 4)
  dekat(gglPuncak(LAJU.pelan, 400) / gglPuncak(LAJU.pelan, 100), 4)
  let maks = 0
  for (let x = 0; x <= JAUH; x += 0.001) maks = Math.max(maks, Math.abs(ggl(x, 1, 1)))
  dekat(maks, gglPuncak(1, 1), 1e-7)
  assert.ok(terang(gglPuncak(LAJU.pelan, 100)) < 0.2 && terang(gglPuncak(LAJU.cepat, 400)) > 0.95)
})

test('hukum Lenz: kumparan menolak yang mendekat, menarik yang menjauh, dan tandanya sama dengan ggl', () => {
  for (const k of ['U', 'S'] as const)
    for (const g of ['dekat', 'jauh'] as const) {
      const l = lenz(k, g)
      assert.equal(l.kutub === k, l.gaya === 'tolak')
      const volt = ggl(1, g === 'dekat' ? -1 : 1, 1, k === 'U' ? 1 : -1)
      assert.equal(volt > 0, l.kutub === 'U', `${k} ${g}`)
    }
})

test('generator: nol saat fluks terbesar, puncak seperempat putaran kemudian, dan cincin belah tidak pernah minus', () => {
  dekat(gglGenerator(0), 0)
  dekat(gglGenerator(0.25), 1)
  dekat(gglGenerator(0.75), -1)
  dekat(gglGenerator(0.75, 'belah'), 1)
  // Contoh di OpenStax College Physics 2e bab 23.5: 200 lilitan, r = 5 cm, 1,25 T, 1000 rpm, sekitar 206 V.
  dekat(gglMaks(200, 1.25, Math.PI * 0.05 ** 2, 1000), 206, 1)
})

test('transformator dan rugi kabel', () => {
  assert.equal(teganganSekunder(12, 200, 400), 24)
  const [rendah, tinggi] = [saluran(20e6, 20e3, 2), saluran(20e6, 200e3, 2)]
  dekat(rendah.hilang / tinggi.hilang, 100, 1e-6)
  assert.equal(rendah.arus, 1000)
  assert.equal(saluran(20e6, 1e3, 2).sampai, 0)
})

test('magnet di pipa logam mencapai laju tetap', () => {
  dekat(jatuh(0.4, 0), 0.784)
  dekat((jatuh(3, 40) - jatuh(2.9, 40)) / 0.1, 9.8 / 40, 1e-6)
})
