import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, tantangan, tindak, tugas, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { MOLEKUL, arahDomain, banyakDomain, jumlahTarikan, molekul, sudut, sudutEmpat, KUAT } from '../susunan.ts'
import { KUTUB, RUANG, TIRU, polar } from './aturan.ts'

const ruang = (id: string) => RUANG.find((r) => r.id === id) as RuangMain
const lurus = (id: string) => {
  const x = molekul(id)
  const [a, b] = arahDomain(banyakDomain(x), x.bebas)
  return sudut(a, b) > 179
}
const JAWAB = (_: RuangMain, id: string) =>
  ({ ruang: ['ruang'], jepit: ['tutup'], tiru: TIRU.map((x) => (lurus(x) ? 'lurus' : 'v')), kutub: KUTUB.map((x) => (polar(x) ? 'polar' : 'nonpolar')) })[id] ?? null
periksaPermainan(RUANG, JAWAB)

test('jawaban bentuk dan kepolaran sesuai dengan hitungan arahnya, tanpa pola selang-seling', () => {
  for (const id of KUTUB) if (id !== 'minyak') assert.equal(Math.hypot(...jumlahTarikan(MOLEKUL[id])) > 0.05, polar(id), id)
  for (const jawab of [TIRU.map(lurus), KUTUB.map(polar)]) {
    assert.equal(new Set(jawab).size, 2)
    assert.ok(jawab.some((x, i) => i > 0 && x === jawab[i - 1]))
  }
})

test('pasangan bebas menutup sudutnya, dan sebaliknya ditolak dengan alasannya', () => {
  assert.ok(sudutEmpat(1, KUAT) < sudutEmpat(0, KUAT) - 2)
  const siap = { ...awalMain(), langkah: 5 }
  const keliru = tindak(ruang('rakit'), siap, 'buka')
  assert.deepEqual([keliru.langkah, keliru.pesan?.judul], [5, 'Belum tepat'])
  assert.match(tindak(ruang('rakit'), siap, 'tutup').pesan!.judul!, /107°/)
})

test('tugas menyebut banyaknya domain dan pasangan bebas', () => {
  const kata = TIRU.map((_, i) => tugas(ruang('rakit'), { ...awalMain(), langkah: 7 + i }))
  assert.deepEqual(kata.map((k) => k.split('. ')[0]), ['CO₂: 2 domain, tanpa pasangan bebas', 'SO₂: 3 domain, 1 pasangan bebas', 'H₂O: 4 domain, 2 pasangan bebas', 'XeF₂: 5 domain, 3 pasangan bebas'])
})

test('jumlah tantangan', () => assert.equal(tantangan(RUANG), 18))
