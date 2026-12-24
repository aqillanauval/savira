import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { KARBON, TAHAP, calvin, pengaruhSuhu } from '../hitung.ts'
import { MODUL } from '../isi.ts'
import { ATP_JADI, CAHAYA, ENZIM_MEJA, GANGGUAN, HAMBAT, HENTIAN, HUJAN, KEJADIAN, PENERIMA, PUTARAN, RUANG, SUBSTRAT, SUHU, TAHAP_FOTO, TANGKAP, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { cahaya: CAHAYA, beda: TAHAP_FOTO, hambat: HAMBAT, kejadian: KEJADIAN, ganggu: GANGGUAN }
const SERET: Record<string, string[]> = { antar: HENTIAN.map((h) => h.aksi), cocok: ENZIM_MEJA.map((e) => e.cocok), terima: ['o2'] }
periksaPermainan(RUANG, (_: RuangMain, id) => SOAL[id]?.map((x) => x.aksi) ?? SERET[id] ?? null)

/** Keadaan di awal langkah itu. */
const diLangkah = (ruang: string, id: string) => {
  const r = ruangIsi(ruang)
  const n = r.langkah.slice(0, r.langkah.findIndex((l) => l.id === id)).reduce((a, l) => a + l.kali, 0)
  const m = { ...awalMain(), langkah: n }
  assert.equal(langkahKini(r, m).langkah?.id, id)
  return { r, m }
}
const hasil = (ruang: string, id: string) => ruangIsi(ruang).langkah.find((l) => l.id === id)!.hasil!

test('foton hijau tidak pernah dihitung, dan yang berguna cukup dalam satu putaran hujan', () => {
  assert.ok(HUJAN.includes('hijau'))
  assert.ok(HUJAN.filter((w) => w !== 'hijau').length >= TANGKAP)
  for (const x of CAHAYA) assert.equal(x.aksi === 'pantul', x.warna === 'hijau', x.tugas)
})

test('elektron tidak boleh melompati atau mundur dari perhentiannya', () => {
  const { r, m } = diLangkah('tilakoid', 'antar')
  assert.match(tindak(r, m, 'nadp').pesan!.teks, /NADP⁺ masih terlalu jauh/)
  const maju = tindak(r, m, 'sitokrom')
  assert.equal(maju.langkah, m.langkah + 1)
  assert.match(tindak(r, maju, 'sitokrom').pesan!.teks, /sudah lewat/)
})

test('tiap enzim hanya menerima satu substrat, dan tiap substrat punya enzimnya', () => {
  assert.deepEqual(new Set(ENZIM_MEJA.map((e) => e.cocok)), new Set(SUBSTRAT.map((s) => s.aksi)))
  const { r, m } = diLangkah('cerna', 'cocok')
  for (const s of SUBSTRAT) assert.equal(tindak(r, m, s.aksi).langkah > m.langkah, s.aksi === ENZIM_MEJA[0].cocok, s.aksi)
})

test('suhu yang dicari memang yang paling cepat, dan awalnya di luar rentang itu', () => {
  assert.ok(SUHU.awal < SUHU.dari && SUHU.sampai < SUHU.rusak && SUHU.rusak < SUHU.maks)
  const di = pengaruhSuhu((SUHU.dari + SUHU.sampai) / 2)
  assert.ok(pengaruhSuhu(SUHU.dari) > 0.78 * di && pengaruhSuhu(SUHU.sampai) > 0.78 * di)
  for (const c of [SUHU.awal, 25, 46, SUHU.rusak]) assert.ok(pengaruhSuhu(c) < 0.6 * di, String(c))
})

test('angka yang disebut di siklus Calvin dan Krebs sesuai hitungannya', () => {
  const tiga = calvin(3)
  assert.deepEqual([tiga.g3p, tiga.nadph, tiga.atp], [1, 6, 6 + 3])
  assert.equal(3 * KARBON.rubp + 3, 6 * KARBON.pga)
  assert.match(hasil('stroma', 'fiksasi').teks, /18: 15 dari RuBP dan 3/)
  const krebs = TAHAP[2]
  assert.match(hasil('mitokondria', 'putar').teks, new RegExp(`${krebs.co2} CO₂, ${krebs.nadh} NADH, ${krebs.fadh} FADH₂, dan ${krebs.atp} ATP`))
  assert.equal(PUTARAN * KARBON.asetil, krebs.co2)
  assert.equal(ATP_JADI % 3, 0)
})

test('hanya oksigen yang menerima elektron di ujung rantai', () => assert.deepEqual(PENERIMA.filter((p) => !p.keliru).map((p) => p.aksi), ['o2']))

test('jawabannya tidak berselang-seling, dan setiap pilihan pernah menjadi jawaban', () => {
  for (const [id, soal] of Object.entries(SOAL)) {
    const langkah = RUANG.flatMap((r) => ('langkah' in r ? r.langkah : [])).find((l) => l.id === id)!
    assert.deepEqual(new Set(soal.map((x) => x.aksi)), new Set(langkah.jawab!.map((j) => j.aksi)), id)
    assert.ok(soal.some((x, i) => i > 0 && x.aksi === soal[i - 1].aksi), id)
  }
})

test('jumlah ruang dan tantangan', () => {
  assert.equal(RUANG.length, MODUL.jelajah!.ruang)
  assert.equal(tantangan(RUANG), 40)
})
