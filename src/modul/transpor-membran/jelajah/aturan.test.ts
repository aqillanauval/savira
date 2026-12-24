import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { nasib } from '../hitung.ts'
import { ARAH, JALUR, KERJA, LARUTAN, RUANG, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { jalur: JALUR, tebak: LARUTAN, aktif: KERJA, arah: ARAH }
periksaPermainan(RUANG, (_: RuangMain, id) => SOAL[id]?.map((x) => x.aksi) ?? null)

test('nasib sel di tiap larutan sesuai dengan hitungan volumenya', () => {
  const kata: Record<string, string> = { pecah: 'bengkak', bengkak: 'bengkak', tetap: 'tetap', kerut: 'kerut' }
  for (const x of LARUTAN) assert.equal(kata[nasib('darah', x.garam)], x.aksi, x.nama)
  // Kalimatnya menyebut pecah hanya untuk larutan yang memang memecahkan selnya.
  for (const x of LARUTAN) assert.equal(/sampai pecah/.test(x.judul), nasib('darah', x.garam) === 'pecah', x.nama)
})

test('jawabannya tidak berselang-seling, dan setiap pilihan pernah menjadi jawaban', () => {
  for (const [id, soal] of Object.entries(SOAL)) {
    const langkah = RUANG.flatMap((r) => ('langkah' in r ? r.langkah : [])).find((l) => l.id === id)!
    assert.deepEqual(new Set(soal.map((x) => x.aksi)), new Set(langkah.jawab!.map((j) => j.aksi)), id)
    if (langkah.jawab!.length === 2) assert.ok(soal.some((x, i) => i > 0 && x.aksi === soal[i - 1].aksi), id)
  }
})

test('jawaban yang keliru dijelaskan dan tidak memajukan langkahnya', () => {
  const m = tindak(ruangIsi('darah'), awalMain(), 'bengkak')
  assert.deepEqual([m.langkah, m.pesan?.judul], [0, 'Belum tepat'])
  assert.equal(tindak(ruangIsi('darah'), m, 'langsung'), m, 'tindakan dari ruang lain diabaikan')
})

test('jumlah tantangan', () => assert.equal(tantangan(RUANG), 24))
