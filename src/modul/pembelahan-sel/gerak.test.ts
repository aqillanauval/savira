import assert from 'node:assert/strict'
import { test } from 'node:test'
import { alel, gamet, hitung, kromatid, leher2, sel, terbagi, type Keadaan, type Proses } from './gerak.ts'

const saat = (proses: Proses, t: number, ubah: Partial<Keadaan> = {}): Keadaan => ({ proses, t, sel: 'hewan', balik: [false, false], ...ubah })

/** Menghitung sel dan kromosom langsung dari letaknya di model, bukan dari tabel penghitung. */
function lihat(o: Keadaan) {
  const ruang = sel(o).flatMap((s): (readonly number[])[] => {
    if (!terbagi(s)) return [s.pusat]
    return [-1, 1].map((a) => (s.sumbu ? [s.pusat[0], a * s.c] : [a * s.c, s.pusat[1]]))
  })
  const isi = ruang.map(() => 0)
  const semua = kromatid(o)
  for (let k = 0; k < 4; k++) {
    const [a, b] = [semua[k * 2], semua[k * 2 + 1]]
    const menempel = Math.hypot(...a.pusat.map((v, j) => v - b.pusat[j])) < 0.3
    for (const c of menempel ? [a] : [a, b]) {
      const jarak = ruang.map((r) => Math.hypot(c.pusat[0] - r[0], c.pusat[1] - r[1]))
      isi[jarak.indexOf(Math.min(...jarak))]++
    }
  }
  return { sel: ruang.length, isi: isi.sort((a, b) => b - a) }
}

test('penghitung di bawah model sama dengan yang terlihat di model', () => {
  for (const [proses, akhir] of [['mitosis', 7], ['meiosis', 8], ['gagal', 8]] as const)
    for (let t = proses === 'mitosis' ? 3 : 1; t <= akhir; t++) {
      const h = hitung(proses, t)
      const mata = lihat(saat(proses, t))
      assert.equal(mata.sel, h.sel, `${proses} t=${t}: jumlah sel`)
      const harap = h.kromosom.length === h.sel ? h.kromosom : Array(h.sel).fill(h.kromosom[0])
      assert.deepEqual(mata.isi, harap, `${proses} t=${t}: kromosom per sel`)
    }
})

test('membran putus pada saat yang sama dengan penghitungnya', () => {
  for (const [proses, akhir, batas] of [['mitosis', 7, 6.7], ['meiosis', 4, 3.8], ['meiosis', 8, 7.8]] as const) {
    let putus = akhir
    while (terbagi(sel(saat(proses, putus))[0])) putus -= 0.01
    assert.ok(Math.abs(putus - batas) < 0.08, `${proses}: putus di ${putus.toFixed(2)}, penghitung di ${batas}`)
  }
  assert.ok(leher2(sel(saat('mitosis', 4))[0]) > 4)
})

test('kromatid saudara baru berpisah di anafase mitosis dan anafase II', () => {
  const jarak = (o: Keadaan) => Math.hypot(...kromatid(o)[0].pusat.map((v, j) => v - kromatid(o)[1].pusat[j]))
  assert.ok(jarak(saat('mitosis', 4)) < 0.3 && jarak(saat('mitosis', 5)) > 1)
  assert.ok(jarak(saat('meiosis', 3)) < 0.3 && jarak(saat('meiosis', 7)) > 1)
})

test('homolog berjejer berpasangan hanya di metafase I', () => {
  const y = (o: Keadaan, k: number) => kromatid(o)[k * 2].pusat[1]
  assert.equal(y(saat('meiosis', 2), 0), y(saat('meiosis', 2), 1))
  assert.notEqual(y(saat('mitosis', 4), 0), y(saat('mitosis', 4), 1))
})

test('arah pasangan mengubah isi sel kelamin', () => {
  assert.deepEqual(gamet([false, false]), [[0, 0], [1, 1]])
  assert.deepEqual(gamet([true, true]), [[1, 1], [0, 0]])
  assert.deepEqual(gamet([false, true]), [[0, 1], [1, 0]])
})

test('gabungan alel baru hanya muncul bila titik tukarnya di antara kedua gen', () => {
  assert.deepEqual(alel(true, 0.5), ['AB', 'Ab', 'aB', 'ab'])
  assert.deepEqual(alel(true, 0.85), ['AB', 'AB', 'ab', 'ab'])
  assert.deepEqual(alel(false, 0.5), ['AB', 'AB', 'ab', 'ab'])
})

test('tidak ada angka rusak di sepanjang waktu', () => {
  for (const proses of ['mitosis', 'meiosis', 'gagal'] as const)
    for (let t = 0; t <= 8; t += 0.05) for (const c of kromatid(saat(proses, t))) for (const v of [...c.pusat, ...c.arah, c.padat, c.besar]) assert.ok(Number.isFinite(v))
})
