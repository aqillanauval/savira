import assert from 'node:assert/strict'
import { test } from 'node:test'
import { potongUjung, sebaris, urai } from './markdown.ts'

test('paragraf, daftar, dan judul', () => {
  assert.deepEqual(urai('Satu\nbaris.\n\n- **a** b\n- c\n\n3. d\n4. e\n\n## Judul'), [
    { p: ['Satu baris.'] },
    { butir: [[{ tebal: ['a'] }, ' b'], ['c']], urut: false, mulai: 1 },
    { butir: [['d'], ['e']], urut: true, mulai: 3 },
    { judul: ['Judul'] },
  ])
})
test('rumus dalam empat cara menulisnya', () => {
  assert.deepEqual(sebaris('Jadi $v = 2$ dan \\(a_1\\)'), ['Jadi ', { rumus: 'v = 2' }, ' dan ', { rumus: 'a_1' }])
  assert.deepEqual(urai('Maka:\n$$\n\\frac{a}{b}\n$$\nlalu'), [{ p: ['Maka:'] }, { rumus: '\\frac{a}{b}' }, { p: ['lalu'] }])
  assert.deepEqual(urai('\\[x^2\\]'), [{ rumus: 'x^2' }])
})
test('tabel', () => {
  assert.deepEqual(urai('| A | B |\n|---|:-:|\n| 1 | $x$ |'), [{ tabel: [[['A'], ['B']], [['1'], [{ rumus: 'x' }]]] }])
})
test('HTML tetap teks, dan tautan kehilangan alamatnya', () => {
  assert.deepEqual(urai('<img src=x onerror=alert(1)>'), [{ p: ['<img src=x onerror=alert(1)>'] }])
  assert.deepEqual(sebaris('Buka [ini](javascript:alert) ya'), ['Buka ', 'ini', ' ya'])
})
test('perkalian dengan bintang tidak menjadi huruf miring', () => {
  assert.deepEqual(sebaris('2 * 3 * 4 dan 5*6*7'), ['2 * 3 * 4 dan 5*6*7'])
  assert.deepEqual(sebaris('ini *miring* ya'), ['ini ', { miring: ['miring'] }, ' ya'])
})
test('jawaban yang belum selesai tidak memperlihatkan tandanya', () => {
  assert.equal(potongUjung('Jadi $v = \\fr'), 'Jadi ')
  assert.equal(potongUjung('Itu **kroma'), 'Itu **kroma**')
  assert.equal(potongUjung('Beres $x$ dan **y**'), 'Beres $x$ dan **y**')
})
