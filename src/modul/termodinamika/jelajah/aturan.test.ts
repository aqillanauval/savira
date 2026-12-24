import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { SIKLUS, carnot, efisiensi, hukumPertama, mampat, proses, siklus } from '../hitung.ts'
import { MODUL } from '../isi.ts'
import { ARAH, DINGIN, DORONG, KETEL, KIRIM, KLAIM, KOREK, PINTU_KALOR, PROSES, RUANG, SUHU, TEKANAN, TUJUAN, letakSiklus, ruangIsi, tekananKetel } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { pintu: PINTU_KALOR, tekanan: TEKANAN, proses: PROSES, klaim: KLAIM, arah: ARAH }
const SERET: Record<string, string[]> = { kirim: KIRIM.map((k) => k.ke), pasang: ['bara', 'kabut'] }
periksaPermainan(RUANG, (_: RuangMain, id) => SOAL[id]?.map((x) => x.aksi) ?? SERET[id] ?? null)

const langkah = (ruang: string, id: string) => ruangIsi(ruang).langkah.find((l) => l.id === id)!
/** Keadaan di awal langkah itu, sesudah `sudah` ulangan. */
const diLangkah = (ruang: string, id: string, sudah = 0) => {
  const r = ruangIsi(ruang)
  const m = { ...awalMain(), langkah: r.langkah.slice(0, r.langkah.findIndex((l) => l.id === id)).reduce((a, l) => a + l.kali, 0) + sudah }
  assert.equal(langkahKini(r, m).langkah?.id, id)
  return { r, m }
}
const persen = (x: number) => `${Math.round(x * 100)}%`

test('korek api piston menyala hanya kalau udaranya dimampatkan sampai habis', () => {
  assert.ok(mampat(KOREK.awal, KOREK.rasio) > KOREK.nyala)
  assert.ok(mampat(KOREK.awal, KOREK.rasio / 2) < KOREK.nyala)
})

test('tekanan ketel dua kali lipat di 600 K, dan katup pengamannya di atas rentang yang dicari', () => {
  assert.deepEqual([tekananKetel(300), tekananKetel(600)], [100, 200])
  assert.equal((KETEL.dari + KETEL.sampai) / 2, 600)
  assert.ok(KETEL.sampai < KETEL.lepas && KETEL.lepas < KETEL.maks)
})

test('tujuan tiap 100 J cocok dengan hukum pertama', () => {
  for (const k of KIRIM) {
    const h = proses(k.proses, 1)
    // Energi yang dikirim: kalornya, atau energi dalam yang berkurang kalau kalornya nol.
    assert.equal(k.ke === 'usaha', h.W !== 0, k.tugas)
    if (k.proses !== 'adiabat') assert.ok(Math.abs(h.Q - (k.ke === 'dalam' ? h.dU : h.W)) < 1e-9, k.tugas)
    else assert.ok(h.Q === 0 && h.dU < 0)
  }
  const { r, m } = diLangkah('silinder', 'kirim')
  for (const t of TUJUAN) assert.equal(tindak(r, m, t.aksi).langkah > m.langkah, t.aksi === KIRIM[0].ke)
  assert.equal(ruangIsi('silinder').akhir.jawab, `Naik ${hukumPertama(500, 200)} J`)
})

test('usaha di grafik sama dengan luasnya', () => {
  const W = DORONG.P * (DORONG.ke - DORONG.dari)
  assert.equal(langkah('silinder', 'dorong').hasil!.judul, `Usahanya ${W} J`)
  assert.equal(proses('isobar', 1).W, W)
})

test('pilihan suhu yang diminta memang yang paling efisien, dan semua angkanya benar', () => {
  const T = Object.fromEntries(SUHU.map((s) => [s.aksi, s.T])) as Record<(typeof SUHU)[number]['aksi'], number>
  assert.equal(Math.max(...SUHU.map((s) => s.T)), T.bara)
  assert.equal(Math.min(...SUHU.map((s) => s.T)), T.kabut)
  const kata = (n: number, aksi: string) => {
    const { r, m } = diLangkah('roda', 'pasang', n)
    const p = tindak(r, m, aksi).pesan!
    return `${p.judul} ${p.teks}`
  }
  assert.match(kata(1, 'kabut'), new RegExp(persen(carnot(T.kabut, T.bara))))
  assert.match(kata(0, 'uap'), new RegExp(persen(carnot(T.kabut, T.uap))))
  assert.match(kata(1, 'kolam'), new RegExp(persen(carnot(T.kolam, T.bara))))
  assert.match(kata(1, 'uap'), new RegExp(persen(carnot(T.uap, T.bara))))
  assert.match(kata(1, 'bara'), /sudah terpasang/)
  assert.equal(ruangIsi('roda').akhir.jawab, persen(efisiensi(1000, 750)))
})

test('engkolnya mengikuti putaran tangan: volumenya sesuai sudut roda, dan urutan siklusnya selalu maju', () => {
  const [a, , c] = SIKLUS.carnot.sudut.map((s) => s.V)
  let lama = -1
  for (let i = 0; i <= 100; i++) {
    const t = letakSiklus(i / 100)
    assert.ok(t >= lama - 1e-9 && t >= 0 && t <= 4 + 1e-9, `${i}: ${t}`)
    lama = t
    const V = a + ((1 - Math.cos((i / 50) * Math.PI)) / 2) * (c - a)
    assert.ok(Math.abs(siklus('carnot', Math.min(t, 3.99999)).V - V) < 1e-3, String(i))
  }
})

test('klaim mesin yang memakai angka dinilai dengan kedua hukum', () => {
  for (const k of KLAIM) {
    const x = /Menerima (\d+) J, memberi usaha (\d+) J, dan membuang (\d+) J/.exec(k.tugas)
    if (x) assert.equal(k.aksi === 'mungkin', +x[1] === +x[2] + +x[3], k.tugas)
  }
  assert.ok(0.45 < carnot(300, 600))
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
  assert.equal(tantangan(RUANG), 38)
  assert.ok(DINGIN.akhir < 0)
})
