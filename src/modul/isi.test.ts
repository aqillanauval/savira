import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PETA } from '../materi/peta.ts'
import type { Soal } from './jenis.ts'
import { DAFTAR } from './daftar.ts'
import { SEMUA } from './semua.ts'
import { POIN } from '../akun/aturan.ts'

/** Semua teks di dalam data, beserta jalurnya. */
function* teks(x: unknown, jalur = ''): Generator<[string, string]> {
  if (typeof x === 'string') yield [jalur, x]
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) yield* teks(v, `${jalur}.${k}`)
}

test('ringkasan di halaman depan sama dengan modul aslinya', () => {
  assert.deepEqual(
    DAFTAR,
    SEMUA.map(({ id, simbol, judul, subjek, bagian, uji, jelajah: j }) => ({
      id,
      simbol,
      judul,
      subjek,
      bagian: bagian.map((b) => ({ id: b.id, judul: b.judul })),
      poin: bagian.flatMap((b) => b.soal).length * POIN.soal + uji.length * POIN.uji + j!.ruang * POIN.ruang,
      permainan: { judul: j!.judul, alamat: j!.alamat, gambar: j!.gambar, ruang: j!.ruang },
    })),
  )
})

for (const m of SEMUA) {
  const soal: Soal[] = [...m.bagian.flatMap((b) => b.soal), ...m.uji]

  test(`${m.id}: cocok dengan peta dan belum mengaku diperiksa`, () => {
    assert.equal(PETA.find((p) => p.simbol === m.simbol)?.subjek, m.subjek)
    assert.equal(m.reviewStatus, 'needs-review')
    assert.equal(new Set(m.bagian.map((b) => b.id)).size, m.bagian.length)
    for (const s of m.uji) assert.ok(m.bagian.some((b) => b.id === s.bagian), s.bagian)
    for (const b of m.bagian) assert.ok(m.uji.some((s) => s.bagian === b.id), `${b.id} tidak diuji`)
  })

  test(`${m.id}: tiap soal punya satu kunci, opsi yang berbeda, dan alasan di tiap opsi`, () => {
    for (const s of soal) {
      assert.equal(s.opsi.length, 4, s.tanya)
      assert.ok(s.opsi[s.benar], s.tanya)
      assert.equal(new Set(s.opsi.map((o) => o.teks)).size, 4, s.tanya)
      for (const o of s.opsi) assert.ok(o.alasan.length > 15, `${s.tanya}: ${o.teks}`)
      assert.ok(s.petunjuk.length > 10, s.tanya)
    }
    // Kunci tidak boleh menumpuk di satu huruf.
    for (const n of [0, 1, 2, 3]) assert.ok(soal.filter((s) => s.benar === n).length >= 3, `huruf ${'ABCD'[n]} terlalu jarang`)
  })

  test(`${m.id}: setiap istilah yang ditandai ada di glosarium`, () => {
    for (const [jalur, isi] of teks(m))
      for (const [, a, b] of isi.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) assert.ok(m.glosarium[b ?? a], `${jalur}: ${b ?? a}`)
  })

  test(`${m.id}: potongan kalimat tidak kembar dan percobaan belum selesai sejak awal`, () => {
    for (const b of m.bagian) {
      const potong = [...b.simpul.urutan, ...(b.simpul.pengecoh ?? [])]
      assert.equal(new Set(potong).size, potong.length, b.id)
      for (const t of b.coba.tugas) assert.equal(t.cek(b.coba.awal), false, `${b.id}: ${t.teks}`)
      for (const j of b.jelas) if (j.jenis === 'tabel') for (const r of j.baris) assert.equal(r.length, j.kepala.length, j.judul)
    }
  })

  test(`${m.id}: tulisannya mengikuti aturan DESIGN.md`, () => {
    for (const [jalur, isi] of teks(m)) {
      assert.doesNotMatch(isi, /\p{Extended_Pictographic}/u, `emoji di ${jalur}`)
      assert.doesNotMatch(isi, /[—–]/, `tanda pisah di ${jalur}`)
      assert.doesNotMatch(isi, /\bsalah\b(?! satu| paham)/i, `kata "salah" di ${jalur}: ${isi}`)
    }
  })
}
