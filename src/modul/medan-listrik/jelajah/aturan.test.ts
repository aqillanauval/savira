import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { BAHAN, kapasitas, tembus } from '../hitung.ts'
import { MODUL } from '../isi.ts'
import { AMAN, ARAH, BOLA, KAPASITOR, MUATAN, NERACA, PENYEKAT, RUANG, TAHAN, TANDA, UBAH_GAYA, UBAH_KAPASITOR, gayaNeraca, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { tanda: TANDA, ubah: UBAH_GAYA, arah: ARAH, kapasitas: UBAH_KAPASITOR, aman: AMAN }
const SERET: Record<string, string[]> = { pasang: ['plus4', 'minus2'], muatan: ['plus', 'minus'], sekat: ['kaca', 'teflon'] }
periksaPermainan(RUANG, (_: RuangMain, id) => SOAL[id]?.map((x) => x.aksi) ?? SERET[id] ?? null)

const langkah = (ruang: string, id: string) => ruangIsi(ruang).langkah.find((l) => l.id === id)!
/** Keadaan di awal langkah itu, sesudah `sudah` ulangan. */
const diLangkah = (ruang: string, id: string, sudah = 0) => {
  const r = ruangIsi(ruang)
  const m = { ...awalMain(), langkah: r.langkah.slice(0, r.langkah.findIndex((l) => l.id === id)).reduce((a, l) => a + l.kali, 0) + sudah }
  assert.equal(langkahKini(r, m).langkah?.id, id)
  return { r, m }
}
const angka = (x: number, n = 1) => x.toFixed(n).replace('.', ',')

test('bola yang diminta memang yang gayanya paling besar, lalu yang ditarik', () => {
  const F = (aksi: string) => gayaNeraca(NERACA.jauh, NERACA.q, BOLA.find((b) => b.aksi === aksi)!.q)
  assert.ok(BOLA.every((b) => F(b.aksi) <= F('plus4')))
  assert.deepEqual(BOLA.filter((b) => F(b.aksi) < 0).map((b) => b.aksi), ['minus2'])
  assert.ok(Math.abs(F('plus4') / F('plus1') - 4) < 1e-9)
  // Setiap bola di rak ditanggapi di kedua putaran.
  for (const n of [0, 1])
    for (const b of BOLA) {
      const { r, m } = diLangkah('neraca', 'pasang', n)
      assert.ok(tindak(r, m, b.aksi).pesan, b.aksi)
    }
})

test('neraca: setengah jarak memberi empat kali gaya, dan angkanya sama dengan yang dikatakan Vira', () => {
  assert.ok(Math.abs(gayaNeraca(NERACA.dekat) / gayaNeraca(NERACA.jauh) - 4) < 1e-9)
  assert.equal(angka(gayaNeraca(NERACA.dekat)), '0,9')
  assert.equal(angka(gayaNeraca(NERACA.jauh), 2), '0,22')
  assert.match(langkah('neraca', 'jarak').hasil!.judul, /20 cm, 0,9 N/)
  assert.ok(NERACA.dari < NERACA.dekat && NERACA.dekat < NERACA.sampai && NERACA.rapat < NERACA.dari)
})

test('ramalan perubahan gaya dihitung dari keadaan sebelum dan sesudahnya', () => {
  const KALI: Record<string, number> = { dua: 2, empat: 4, seperempat: 0.25, tetap: 1 }
  const F = ([a, b, r]: readonly number[]) => gayaNeraca(r, a, b)
  for (const u of UBAH_GAYA) assert.ok(Math.abs(F(u.ke) / F(u.dari) - KALI[u.aksi]) < 1e-9, u.tugas)
})

test('arah dorongan cocok dengan tanda muatannya', () => {
  const q: Record<string, number> = { proton: 1, elektron: -1, debu: -1, neutron: 0, tengah: 0 }
  for (const a of ARAH) assert.equal(a.aksi, q[a.isi] > 0 ? 'searah' : q[a.isi] < 0 ? 'lawan' : 'diam')
  for (const n of [0, 1])
    for (const x of MUATAN) {
      const { r, m } = diLangkah('peta', 'muatan', n)
      assert.ok(tindak(r, m, x.aksi).pesan, x.aksi)
    }
})

test('kapasitor: merapatkan, menyekat, dan menahan tegangan', () => {
  const C = (d: number, k = 1) => kapasitas(KAPASITOR.A / 1e4, d / 1000, k)
  assert.ok(Math.abs(C(KAPASITOR.dekat) / C(KAPASITOR.jauh) - 2) < 1e-9)
  const kappa = PENYEKAT.map((p) => BAHAN[p.aksi].kappa)
  assert.equal(Math.max(...kappa), BAHAN.kaca.kappa)
  assert.deepEqual(PENYEKAT.filter((p) => tembus(p.aksi, TAHAN.tebal / 1000) >= TAHAN.V).map((p) => p.aksi), ['teflon'])
  const kata = (n: number, aksi: string) => {
    const { r, m } = diLangkah('kapasitor', 'sekat', n)
    const p = tindak(r, m, aksi).pesan!
    return `${p.judul} ${p.teks}`
  }
  for (const p of PENYEKAT) {
    assert.match(kata(0, p.aksi), new RegExp(`${angka(BAHAN[p.aksi].kappa)} kali`), p.aksi)
    const batas = tembus(p.aksi, TAHAN.tebal / 1000)
    assert.match(kata(1, p.aksi), new RegExp(`${batas / 1000}\\.000 V`), p.aksi)
  }
  for (const u of UBAH_KAPASITOR) {
    const [a, b] = [u.dari, u.ke].map((x) => kapasitas(x.A, x.d, BAHAN[x.k].kappa))
    assert.equal(u.aksi, b > a * 1.001 ? 'naik' : b < a * 0.999 ? 'turun' : 'tetap', u.tugas)
  }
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
  assert.equal(tantangan(RUANG), 39)
})
