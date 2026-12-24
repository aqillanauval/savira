import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { BAHAN, SPEKTRUM, antena, jarakGema, lambda, malus, mengion, sebar } from '../hitung.ts'
import { MODUL } from '../isi.ts'
import { ANTENA, BAHAN_OVEN, GEMA, HILANG, JARAK, JARAK_KM, LAMPU, LOLOS, MALUS, MENGION, MUNDUR, PASANG_ANTENA, PASANG_LAMPU, PASANG_OVEN, PASANG_PELINDUNG, PELINDUNG, PILIH, RUANG, TALA, UBAH_LAMBDA, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { lambda: UBAH_LAMBDA, jarak: JARAK, malus: MALUS, ion: MENGION, pilih: PILIH }
const SERET: Record<string, { daftar: readonly { aksi: string }[]; rak: readonly { aksi: string }[]; ruang: string }> = {
  antena: { daftar: PASANG_ANTENA, rak: ANTENA, ruang: 'radio' },
  oven: { daftar: PASANG_OVEN, rak: BAHAN_OVEN, ruang: 'radar' },
  warna: { daftar: PASANG_LAMPU, rak: LAMPU, ruang: 'dek' },
  pelindung: { daftar: PASANG_PELINDUNG, rak: PELINDUNG, ruang: 'klinik' },
}
periksaPermainan(RUANG, (_: RuangMain, id) => (SOAL[id] ?? SERET[id]?.daftar)?.map((x) => x.aksi) ?? null)

test('setiap benda di rak ditanggapi di tiap ulangan', () => {
  for (const [id, { daftar, rak, ruang }] of Object.entries(SERET))
    daftar.forEach((_, n) => {
      const r = ruangIsi(ruang)
      const m = { ...awalMain(), langkah: r.langkah.slice(0, r.langkah.findIndex((l) => l.id === id)).reduce((a, l) => a + l.kali, 0) + n }
      assert.equal(langkahKini(r, m).langkah?.id, id)
      for (const b of rak) assert.ok(tindak(r, m, b.aksi).pesan, `${id} ${n}: ${b.aksi}`)
    })
})

test('antena yang diminta seperempat panjang gelombangnya', () => {
  for (const p of PASANG_ANTENA) {
    const dekat = ANTENA.toSorted((a, b) => Math.abs(a.p - antena(p.f * 1e6)) - Math.abs(b.p - antena(p.f * 1e6)))[0]
    assert.equal(dekat.aksi, p.aksi)
    assert.ok(p.tugas.includes(`${Math.round(lambda(p.f * 1e6))}\u00a0m`))
  }
  assert.ok(TALA.dari < TALA.awal && TALA.awal < TALA.musik - TALA.dekat && TALA.musik + TALA.dekat < TALA.sasaran - TALA.dekat && TALA.sasaran < TALA.sampai)
})

test('ramalan panjang gelombang dihitung dari keadaan sebelum dan sesudahnya', () => {
  for (const u of UBAH_LAMBDA) {
    const [a, b] = [u.dari, u.ke].map((x) => lambda(x.f * 1e8, BAHAN[x.bahan].n))
    assert.equal(u.aksi, b > a * 1.001 ? 'panjang' : b < a * 0.999 ? 'pendek' : 'tetap', u.tugas)
  }
})

test('jarak radar cocok dengan waktunya, sekali jalan maupun pergi pulang', () => {
  for (const j of JARAK) {
    const km = (jarakGema(j.us * 1e-6) / 1000) * (j.sekali ? 2 : 1)
    assert.ok(Math.abs(km - JARAK_KM[j.aksi]) < 0.02, j.tugas)
    assert.ok(j.tugas.includes(`${j.us}\u00a0µs`))
  }
  assert.ok(Math.abs(jarakGema(GEMA.us * 1e-6) / 1000 - GEMA.km) < 0.01)
})

test('cahaya yang lolos mengikuti hukum Malus', () => {
  for (const m of MALUS) assert.ok(Math.abs(malus(m.sudut) - LOLOS[m.aksi]) < 1e-9, m.tugas)
})

test('yang mengion, urutan spektrum, dan dosis di jarak aman', () => {
  for (const m of MENGION) assert.equal(m.aksi, mengion(m.jenis) ? 'ya' : 'tidak')
  const urut = SPEKTRUM.map((p) => p.id)
  assert.deepEqual(HILANG.toSorted((a, b) => urut.indexOf(a) - urut.indexOf(b)), [...HILANG])
  assert.ok(Math.abs(sebar(1, MUNDUR.dekat) / sebar(1, MUNDUR.jauh) - 16) < 1e-9)
})

test('jawabannya tidak berselang-seling, dan setiap pilihan pernah menjadi jawaban', () => {
  for (const [id, soal] of Object.entries(SOAL)) {
    const l = RUANG.flatMap((r) => ('langkah' in r ? r.langkah : [])).find((x) => x.id === id)!
    assert.deepEqual(new Set(soal.map((x) => x.aksi)), new Set(l.jawab!.map((j) => j.aksi)), id)
    assert.ok(soal.some((x, i) => i > 0 && x.aksi === soal[i - 1].aksi), id)
  }
})

test('jumlah ruang dan tantangan', () => {
  assert.equal(RUANG.length, MODUL.jelajah!.ruang)
  assert.equal(tantangan(RUANG), 41)
})
