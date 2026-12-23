import assert from 'node:assert/strict'
import { test } from 'node:test'
import { POSE } from '../../../engine/contoh.ts'
import { CETAKAN, GUNA, PASANGAN, RUANG, TANTANGAN, awalMain, cara, dinilai, faseKini, isyaratTahan, kemudi, langkahKini, latihan, tahap, tindak, tugas, type Kontrol, type Main, type RuangMain } from './aturan.ts'

const ruang = (id: string) => RUANG.find((r) => r.id === id)!
const jalankan = (r: RuangMain, aksi: string[], m: Main = awalMain()) => aksi.reduce((s, a) => tindak(r, s, a), m)
const KONTROL: Kontrol[] = ['mouse', 'sentuh', 'tangan']
const jawaban = (r: RuangMain): string[] =>
  'tanya' in r ? [...r.temuan.map((t) => t.id), ...r.tanya.map((t) => t.jawab)] : [...r.langkah.flatMap((l) => (l.id === 'pasang' ? CETAKAN.map((b) => PASANGAN[b]) : Array<string>(l.kali).fill(l.id))), r.akhir.jawab]

test('setiap ruang bisa diselesaikan, dan semua jawabannya terhitung tepat', () => {
  let tepat = 0
  for (const r of RUANG) {
    const m = jalankan(r, jawaban(r))
    assert.equal(tahap(r, m), 'selesai', r.id)
    assert.equal(tindak(r, m, jawaban(r)[0]), m, 'ruang yang selesai tidak berubah lagi')
    tepat += m.tepat
  }
  assert.equal(tepat, TANTANGAN)
})

test('jawaban tiap tantangan adalah bagian yang sudah dikenalkan di ruang itu', () => {
  for (const r of RUANG) if ('tanya' in r) for (const t of r.tanya) assert.ok(r.temuan.some((f) => f.id === t.jawab), t.jawab)
})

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

test('fase pembelahan berjalan urut, dengan gerakan yang berganti di tiap langkah', () => {
  const r = ruang('belah')
  if (!('langkah' in r)) return assert.fail()
  assert.deepEqual(r.langkah.map((l) => l.fase), ['Profase', 'Akhir profase', 'Metafase', 'Anafase', 'Telofase', 'Sitokinesis'])
  r.langkah.slice(1).forEach((l, i) => assert.notEqual(l.isyarat, r.langkah[i].isyarat, 'gerakan yang masih ditahan tidak boleh langsung menyelesaikan langkah berikutnya'))
  assert.equal(isyaratTahan(r, awalMain()), 'kepal')
  assert.equal(isyaratTahan(r, { ...awalMain(), langkah: 3 }), null)
  assert.deepEqual([langkahKini(r, { ...awalMain(), langkah: 4 }).sudah, faseKini(r, { ...awalMain(), langkah: 4 })], [2, 'Metafase'])
})

test('tiap pilihan yang keliru punya penjelasan, dan tepat satu yang benar', () => {
  for (const r of RUANG) if ('akhir' in r) assert.deepEqual(r.akhir.pilihan.filter((p) => !p.keliru).map((p) => p.teks), [r.akhir.jawab])
})

test('semua gerakan yang diminta sebuah ruang dilatih dulu di ruang itu', () => {
  for (const r of RUANG) {
    const dilatih = latihan(r, 'tangan').map((l) => l.id)
    assert.deepEqual(dilatih, Object.keys(GUNA[r.id]))
    if ('langkah' in r) for (const l of r.langkah) assert.ok(dilatih.includes(l.isyarat), `${r.id}: ${l.isyarat}`)
    for (const k of KONTROL) assert.ok(latihan(r, k).length > 0)
  }
  assert.deepEqual(latihan(RUANG[0], 'tangan').map((l) => l.id).sort(), Object.keys(POSE).sort(), 'ruang pertama melatih semuanya')
})

test('yang dinilai hanya soal, dan jumlahnya sama dengan yang ditulis di penutup', () => {
  let n = 0
  for (const r of RUANG)
    jawaban(r).reduce((m, a) => {
      if (dinilai(r, m)) n++
      return tindak(r, m, a)
    }, awalMain())
  assert.equal(n, TANTANGAN)
})

test('cetakan memuat keempat basa', () => {
  assert.equal(new Set(CETAKAN).size, 4)
})

test('kata Vira paling banyak dua kalimat, tanpa tanda pisah panjang', () => {
  const teks: string[] = RUANG.flatMap((r) => KONTROL.flatMap((k) => latihan(r, k).map((l) => l.cara)))
  for (const r of RUANG) {
    let m = awalMain()
    teks.push(r.misi, r.tutup, tugas(r, m))
    if ('tanya' in r) {
      const sudah = { ...awalMain(), temuan: r.temuan.map((t) => t.id) }
      r.tanya.forEach((_, i) => r.temuan.forEach((t) => teks.push(tindak(r, { ...sudah, langkah: i }, t.id).pesan!.teks)))
    }
    if ('akhir' in r) teks.push(...r.akhir.pilihan.map((p) => p.keliru ?? ''))
    for (const a of ['luar', ...jawaban(r)]) {
      m = tindak(r, m, a)
      teks.push(tugas(r, m), m.pesan?.teks ?? '')
      for (const k of KONTROL) if (tahap(r, m) !== 'selesai') teks.push(cara(r, m, k))
    }
  }
  for (const t of teks) {
    assert.ok((t.match(/[.?!](\s|$)/g) ?? []).length <= 2, t)
    assert.doesNotMatch(t, /[–—]/, t)
  }
})

test('kemudi: tengah lurus, tepi berputar pelan sambil hampir berhenti', () => {
  assert.deepEqual(kemudi(0.05, 0), { x: 0, y: 0, maju: 1 })
  assert.ok(kemudi(1, 0).x > 0.95 && kemudi(1, 0).maju < 0.25)
  assert.ok(kemudi(0.4, 0).x < 0.3)
  assert.equal(kemudi(-0.6, 0).x, -kemudi(0.6, 0).x)
})
