import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, faseKini, isyaratTahan, kemudi, langkahKini, tindak, type Main, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { CETAKAN, PASANGAN, RUANG } from './aturan.ts'

const ruang = (id: string) => RUANG.find((r) => r.id === id)!
const jalankan = (r: RuangMain, aksi: string[], m: Main = awalMain()) => aksi.reduce((s, a) => tindak(r, s, a), m)

periksaPermainan(RUANG, (_, id) => (id === 'pasang' ? CETAKAN.map((b) => PASANGAN[b]) : null))

test('memeriksa bagian yang sama dua kali tidak menambah temuan', () => {
  assert.deepEqual(jalankan(ruang('sel'), ['inti', 'inti']).temuan, ['inti'])
})

test('jawaban keliru dijelaskan, lalu yang benar tidak dihitung tepat', () => {
  const r = ruang('dna')
  assert.equal(tindak(r, awalMain(), 'T').langkah, 0, 'basa belum bisa dipasang sebelum pilinannya terbuka')
  const salah = tindak(r, tindak(r, awalMain(), 'buka'), 'G')
  assert.equal(salah.langkah, 1)
  assert.equal(salah.pesan?.judul, 'Belum tepat')
  assert.match(salah.pesan!.teks, /A hanya cocok dengan T/)
  const m = tindak(r, salah, 'T')
  assert.deepEqual([m.langkah, m.tepat, m.keliru], [2, 0, false])
})

test('kromatid tidak bisa dipisahkan sebelum keempat kromosomnya sejajar, dan siswa tahu alasannya', () => {
  const r = ruang('belah')
  const m = jalankan(r, ['padat', 'lepas', 'jejer', 'jejer', 'jejer', 'pisah', 'jepit'])
  assert.equal(m.langkah, 5)
  assert.equal(m.pesan?.judul, 'Sel masih menunggu')
  assert.equal(jalankan(r, ['padat', 'lepas', 'jejer', 'luar']).langkah, 3)
})

test('fase pembelahan berjalan urut', () => {
  const r = ruang('belah')
  if (!('langkah' in r)) return assert.fail()
  assert.deepEqual(r.langkah.map((l) => l.fase), ['Profase', 'Akhir profase', 'Metafase', 'Anafase', 'Telofase', 'Sitokinesis'])
  assert.equal(isyaratTahan(r, awalMain()), 'kepal')
  assert.equal(isyaratTahan(r, { ...awalMain(), langkah: 3 }), null)
  assert.deepEqual([langkahKini(r, { ...awalMain(), langkah: 4 }).sudah, faseKini(r, { ...awalMain(), langkah: 4 })], [2, 'Metafase'])
})

test('cetakan memuat keempat basa', () => {
  assert.equal(new Set(CETAKAN).size, 4)
})

test('kemudi: tengah lurus, tepi berputar pelan sambil hampir berhenti', () => {
  assert.deepEqual(kemudi(0.05, 0), { x: 0, y: 0, maju: 1 })
  assert.ok(kemudi(1, 0).x > 0.95 && kemudi(1, 0).maju < 0.25)
  assert.ok(kemudi(0.4, 0).x < 0.3)
  assert.equal(kemudi(-0.6, 0).x, -kemudi(0.6, 0).x)
})
