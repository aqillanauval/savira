import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ALKOHOL, AROMA, ASAM, FRAKSI, GUGUS, HOMOLOG, ISOMER, ISOMER_ALKANA, MAKS_C, POSISI, REAKSI, TURUNAN, atomGugus, gugusDari, jarak, jumlahH, kerangka, maksBentuk, minBentuk, minC, namaDeret, notasiDeret, notasiEster, pasangAtom, persamaan, rumusDeret, type Bentuk, type Deret, type Gugus, type Reaksi } from './hitung.ts'
import { cermin, denah, hitungAtom, kedudukan, mr, namaHidrokarbon, pusatKiral, rantaiInduk, rumus, rumusMampat, susun, type P3 } from './struktur.ts'

const SEMUA = [
  ...(Object.keys(HOMOLOG) as Deret[]).flatMap((d) => Array.from({ length: MAKS_C - minC(d) + 1 }, (_, i) => notasiDeret(d, i + minC(d)))),
  ...(Object.keys(GUGUS) as Gugus[]).flatMap((g) => GUGUS[g].isi.flatMap((x) => (x ? [x[1]] : []))),
  ...Object.values(ISOMER).flatMap((x) => [x.a[1], x.b[1]]),
  ...Object.values(TURUNAN).map((x) => x[1]),
  ...Object.values(POSISI).map((x) => x[2]),
  ...AROMA.map((x) => notasiEster(x.asam, x.alkohol)),
  ...(['lurus', 'cabang', 'cincin'] as Bentuk[]).flatMap((b) => [1, 2, 3].flatMap((o) => (b === 'cincin' && o > 1 ? [] : Array.from({ length: maksBentuk(b) - minBentuk(b, o) + 1 }, (_, i) => kerangka(b, i + minBentuk(b, o), o))))),
  'CCC(C)CC', 'CC(C)CC(CC)CC', 'CC(C)CC=C',
]
const sudut = (a: P3, b: P3, c: P3) => {
  const [u, v] = [a, c].map((x) => x.map((n, i) => n - b[i]))
  return (Math.acos(u.reduce((n, x, i) => n + x * v[i], 0) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI
}

test('tiap atom punya banyak ikatan yang tepat, dan bentuknya masuk akal', () => {
  const tangan: Record<string, number> = { H: 1, C: 4, N: 3, O: 2, Cl: 1, Br: 1 }
  for (const n of SEMUA) {
    const s = susun(n)
    const ikat = s.u.map((_, i) => s.ikat.filter((x) => x.a === i || x.b === i))
    s.u.forEach((u, i) => assert.equal(ikat[i].reduce((k, x) => k + x.orde, 0), tangan[u], `${n}: ${u}${i}`))
    // Atom yang tidak berikatan tidak bertumpuk, dan ikatannya tidak molor.
    const pasangan = new Set(s.ikat.map((x) => [x.a, x.b].sort((a, b) => a - b).join()))
    for (let i = 0; i < s.u.length; i++)
      for (let j = i + 1; j < s.u.length; j++) {
        const d = jarak(s.p[i], s.p[j])
        if (pasangan.has(`${i},${j}`)) assert.ok(d > 0.9 && d < 2.3, `${n}: ikatan ${i}-${j} ${d}`)
        else assert.ok(d > 1.3, `${n}: ${s.u[i]}${i} dan ${s.u[j]}${j} terlalu dekat, ${d.toFixed(2)}`)
      }
    // Sudut ikatan karbon: sekitar 109,5, 120, atau 180 derajat. Cincin kecil dikecualikan.
    if (s.cincin.some((c) => c.length < 5)) continue
    s.u.forEach((u, i) => {
      if (u !== 'C' || ikat[i].length < 2) return
      const harap = [0, 0, 180, 120, 109.5][ikat[i].length]
      const t = ikat[i].map((x) => s.p[x.a === i ? x.b : x.a])
      for (let a = 0; a < t.length; a++) for (let b = a + 1; b < t.length; b++) assert.ok(harap === 180 ? sudut(t[a], s.p[i], t[b]) > 179 || Number.isNaN(sudut(t[a], s.p[i], t[b])) : Math.abs(sudut(t[a], s.p[i], t[b]) - harap) < 4, `${n}: sudut di C${i}`)
    })
  }
})

test('denah rumus garis berjarak satu dan tidak bertumpuk', () => {
  for (const n of SEMUA) {
    const [p, s] = [denah(n), susun(n)]
    for (const x of s.ikat) if (x.a < s.utama && x.b < s.utama) assert.ok(Math.abs(Math.hypot(p[x.a][0] - p[x.b][0], p[x.a][1] - p[x.b][1]) - 1) < 1e-6, n)
    for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) > 0.6, `${n}: ${i} dan ${j}`)
  }
})

test('rumus dan nama deret homolog', () => {
  for (const d of Object.keys(HOMOLOG) as Deret[])
    for (let n = minC(d); n <= MAKS_C; n++) {
      const notasi = notasiDeret(d, n)
      assert.equal(rumus(notasi), rumusDeret(d, n))
      assert.equal(hitungAtom(susun(notasi), 'H'), jumlahH(d, n))
      assert.equal(namaHidrokarbon(notasi), namaDeret(d, n))
      if (n > minC(d)) assert.ok(HOMOLOG[d].didih[n - 1] > HOMOLOG[d].didih[n - 2], `${d} ${n}`)
    }
  assert.equal(mr('C'), 16)
})

test('nama hidrokarbon bercabang mengikuti aturan IUPAC', () => {
  const NAMA: Record<string, string> = {
    'CC(CC)CC': '3-metilpentana',
    'CC(C)CC(CC)CC': '4-etil-2-metilheksana',
    'CC(C)(C)C': '2,2-dimetilpropana',
    'CC(C)CC=C': '4-metil-1-pentena',
    'CC(C)C#C': '3-metil-1-butuna',
    'CC(C)=CC': '2-metil-2-butena',
    'CC(C)C(C)C': '2,3-dimetilbutana',
    'CC(C)CCC(C)(C)C': '2,2,5-trimetilheksana',
  }
  for (const [n, nama] of Object.entries(NAMA)) assert.equal(namaHidrokarbon(n), nama)
  assert.equal(rantaiInduk('CC(CC)CC').jalur.length, 5)
})

test('banyaknya isomer alkana cocok dengan pencacahan', () => {
  // Semua pohon karbon dibuat dengan menambah satu C, lalu disaring menurut namanya yang unik (sampai C6 semua cabangnya lurus).
  let kini = new Set(['C'])
  for (let n = 2; n <= 6; n++) {
    const baru = new Map<string, string>()
    for (const k of kini)
      for (let i = 0; i < k.length; i++) {
        if (k[i] !== 'C') continue
        const x = `${k.slice(0, i + 1)}(C)${k.slice(i + 1)}`
        try {
          baru.set(namaHidrokarbon(x), x)
        } catch {
          // Karbon yang sudah terikat pada empat karbon tidak bisa ditambah lagi.
        }
      }
    kini = new Set(baru.values())
    assert.equal(kini.size, ISOMER_ALKANA[n - 1], `C${n}: ${[...baru.keys()].join(', ')}`)
  }
})

test('gugus fungsi dikenali dari strukturnya', () => {
  for (const g of Object.keys(GUGUS) as Gugus[])
    GUGUS[g].isi.forEach((x, i) => {
      if (!x) return
      assert.equal(gugusDari(x[1]), g, x[0])
      assert.equal(hitungAtom(susun(x[1]), 'C'), i + 1, x[0])
      assert.ok(atomGugus(x[1]).length > 0)
    })
  assert.equal(gugusDari('CCC'), null)
  // Ikatan hidrogen menaikkan titik didih: alkohol selalu di atas eter dengan rumus yang sama.
  for (const n of [2, 3, 4]) assert.ok(GUGUS.alkohol.isi[n - 1]![2] - GUGUS.eter.isi[n - 1]![2] > 60)
  assert.equal(rumusMampat('CC(=O)OCC'), 'CH₃COOCH₂CH₃')
  assert.equal(rumusMampat('C(=O)O'), 'HCOOH')
})

test('pasangan isomer: rumusnya sama, susunannya berbeda', () => {
  for (const x of Object.values(ISOMER)) assert.equal(rumus(x.a[1]), rumus(x.b[1]))
  assert.deepEqual(pusatKiral(ISOMER.optis.a[1]), [1])
  assert.deepEqual(pusatKiral('CC(O)C'), [])
  const s = susun(ISOMER.optis.a[1])
  assert.ok(Math.abs(jarak(s.p[0], s.p[2]) - jarak(cermin(s).p[0], cermin(s).p[2])) < 1e-9)
  // cis: kedua ujungnya sesisi, jadi lebih dekat.
  const [c, t] = [susun('CC=C\\C'), susun('CC=CC')]
  assert.ok(jarak(c.p[0], c.p[3]) < jarak(t.p[0], t.p[3]) - 0.5)
})

test('reaksinya setara, dan tiap atom punya tujuan', () => {
  for (const r of Object.keys(REAKSI) as Reaksi[]) {
    const { awal, akhir } = REAKSI[r]
    const hitung = (p: readonly (readonly [string, string])[]) => p.flatMap(([n]) => susun(n).u).sort().join()
    assert.equal(hitung(awal), hitung(akhir), r)
    const p = pasangAtom(r)
    assert.equal(p.length, awal.flatMap(([n]) => susun(n).u).length, r)
    assert.equal(new Set(p.map((x) => x.dari.join())).size, p.length, r)
    assert.equal(new Set(p.map((x) => x.ke.join())).size, p.length, r)
    for (const x of p) {
      assert.equal(susun(awal[x.dari[0]][0]).u[x.dari[1]], x.u, r)
      assert.equal(susun(akhir[x.ke[0]][0]).u[x.ke[1]], x.u, r)
    }
  }
  assert.equal(persamaan('bakar'), 'CH₄ + 2O₂ → CO₂ + 2H₂O')
  // O di air hasil esterifikasi berasal dari asamnya, bukan dari alkohol.
  assert.deepEqual(pasangAtom('ester').find((x) => x.u === 'O' && x.ke[0] === 1)!.dari, [0, 3])
})

test('ester terbentuk dari asam dan alkoholnya dengan melepas air', () => {
  for (const { asam, alkohol } of AROMA) {
    const n = notasiEster(asam, alkohol)
    assert.equal(mr(n), mr(ASAM[asam][1]) + mr(ALKOHOL[alkohol][1]) - 18, n)
  }
  assert.equal(rumus(notasiEster('etanoat', 'isoamil')), 'C₇H₁₄O₂')
})

test('kedudukan karbon dan kerangka', () => {
  const s = susun('CC(C)(C)C')
  assert.deepEqual([kedudukan(s, 0), kedudukan(s, 1)], [1, 4])
  assert.equal(rumus(kerangka('cincin', 6, 1)), 'C₆H₁₂')
  assert.equal(rumus(kerangka('cabang', 5, 3)), 'C₅H₈')
  assert.equal(FRAKSI.length, 5)
})
