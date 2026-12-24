import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { ASAM, ALKOHOL, FRAKSI, HOMOLOG, ORDE, aroma, gugusDari, jumlahH, namaEster, notasiDeret, rumusDeret, wujud } from '../hitung.ts'
import { MODUL } from '../isi.ts'
import { hitungAtom, namaHidrokarbon, pusatKiral, rumus, susun } from '../struktur.ts'
import { BANDING, BOTOL, DERET, GOLONGAN, HARUM, HASIL_GUGUS, KARVON, PASANG_GUGUS, PILAH, PINDAH, RAK_GUGUS, REAKSI_APA, RESEP, RUANG, TUANG, WUJUD, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { deret: DERET, wujud: WUJUD, banding: BANDING, golongan: GOLONGAN, reaksi: REAKSI_APA }
const SERET: Record<string, { daftar: readonly { aksi: string }[]; rak: readonly string[]; ruang: string }> = {
  pilah: { daftar: PILAH, rak: FRAKSI.map((f) => f.id), ruang: 'menara' },
  pasang: { daftar: PASANG_GUGUS, rak: RAK_GUGUS.map((x) => x.aksi), ruang: 'gugus' },
  tuang: { daftar: TUANG, rak: BOTOL.map((x) => x.aksi), ruang: 'dapur' },
}
periksaPermainan(RUANG, (_: RuangMain, id) => (SOAL[id] ?? SERET[id]?.daftar)?.map((x) => x.aksi) ?? null)

test('setiap pilihan di rak dan menara ditanggapi di tiap ulangan', () => {
  for (const [id, { daftar, rak, ruang }] of Object.entries(SERET))
    daftar.forEach((x, n) => {
      const r = ruangIsi(ruang)
      const m = { ...awalMain(), langkah: r.langkah.slice(0, r.langkah.findIndex((l) => l.id === id)).reduce((a, l) => a + l.kali, 0) + n }
      assert.equal(langkahKini(r, m).langkah?.id, id)
      for (const b of rak) assert.equal(tindak(r, m, b).pesan?.nada, b === x.aksi ? 'benar' : 'keliru', `${id} ${n}: ${b}`)
    })
})

test('rumus di tiap soal deret cocok dengan molekul yang digambar', () => {
  for (const x of DERET) {
    assert.equal(x.aksi, x.deret)
    assert.ok(x.tugas.startsWith(rumusDeret(x.deret, x.n)), x.tugas)
    assert.equal(rumus(notasiDeret(x.deret, x.n)), rumusDeret(x.deret, x.n))
    assert.equal(jumlahH(x.deret, x.n), 2 * x.n + 2 - 2 * (ORDE[x.deret] - 1))
  }
})

test('lantai menara dan wujud mengikuti titik didih', () => {
  // Batas atas tiap fraksi, dari lantai teratas ke dasar.
  const batas = [30, 175, 275, 400, Infinity]
  for (const x of PILAH) {
    assert.equal(FRAKSI[batas.findIndex((b) => x.didih < b)].id, x.aksi, x.tugas)
    if (x.C <= 8) assert.equal(HOMOLOG.alkana.didih[x.C - 1], x.didih)
  }
  for (const x of WUJUD) if (x.C <= 8) assert.equal(wujud(HOMOLOG.alkana.didih[x.C - 1]), x.aksi, x.tugas)
})

/** Tanpa penyambung yang mencegah nama senyawa terpotong di tanda hubungnya. */
const polos = (t: string) => t.replaceAll('\u2060', '').toLowerCase()

test('isomer punya rumus yang sama, dan molekul yang sama punya nama yang sama', () => {
  for (const x of BANDING) {
    assert.equal(rumus(x.a) === rumus(x.b), x.aksi !== 'bukan', x.tugas)
    if (x.aksi === 'sama') assert.equal(namaHidrokarbon(x.a), namaHidrokarbon(x.b))
  }
  for (const x of PINDAH) {
    assert.equal(rumus(x.notasi), 'C₅H₁₂')
    assert.equal(namaHidrokarbon(x.notasi), polos(x.nama))
  }
  assert.ok(PINDAH.every((x, i) => i === 0 || x.didih < PINDAH[i - 1].didih))
  assert.equal(pusatKiral(KARVON).length, 1)
})

test('gugus fungsi tiap benda dan tiap tanaman', () => {
  for (const x of GOLONGAN) assert.equal(gugusDari(x.notasi), x.aksi, x.tugas)
  assert.deepEqual([rumus(HARUM.jeruk), rumus(HARUM.vanili), rumus(HARUM.cengkih), rumus(HARUM.serai)], ['C₁₀H₁₆', 'C₈H₈O₃', 'C₁₀H₁₂O₂', 'C₁₀H₁₈O'])
  // Hanya limonena yang hidrokarbon, dan hanya melati yang ester.
  for (const [k, n] of Object.entries(HARUM)) {
    assert.equal(hitungAtom(susun(n), 'O') === 0, k === 'jeruk', k)
    assert.equal(gugusDari(n) === 'ester', k === 'melati', k)
  }
  assert.equal(gugusDari(HARUM.vanili), 'aldehida')
  assert.equal(hitungAtom(susun(HARUM.kelapa), 'C'), 12)
})

test('hasil memasang gugus punya gugus yang benar', () => {
  for (const x of PASANG_GUGUS)
    for (const [k, g] of [['oh', 'alkohol'], ['cooh', 'asam'], ['cho', 'aldehida']] as const) {
      const [nama, notasi] = HASIL_GUGUS[x.pangkal][k]
      assert.equal(gugusDari(notasi), g, nama)
    }
})

test('resepnya memang berbau pisang, dan bahannya ada di rak', () => {
  assert.equal(aroma(RESEP.asam, RESEP.alkohol), 'pisang')
  assert.equal(aroma('butanoat', 'etanol'), 'nanas')
  assert.deepEqual(TUANG.map((x) => x.aksi), [RESEP.asam, RESEP.alkohol])
  assert.ok(polos(TUANG[0].tugas).includes(namaEster(RESEP.asam, RESEP.alkohol)))
  for (const b of BOTOL) assert.equal(polos(b.nama), (b.aksi in ASAM ? ASAM[b.aksi as 'etanoat'] : ALKOHOL[b.aksi as 'etanol'])[0])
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
