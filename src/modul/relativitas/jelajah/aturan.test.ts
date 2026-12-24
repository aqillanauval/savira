import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { C_KOTA, gamma, jumlah, kinetik, kinetikLama, lajuDari, pemuaian, penyusutan, tiba } from '../hitung.ts'
import { MODUL } from '../isi.ts'
import { ANGKA, BENTUK, DETAK, KELILING, KOMPONEN, LAMA, LENTERA, MASSA, MENIT, METER, MUAT, PACU, PANJANG, PASANG_ANGKA, PASANG_BENTUK, PASANG_JAM, PINTU, RUANG, RUMUS, SETENGAH, UKUR, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { pintu: PINTU, lama: LAMA, panjang: PANJANG, massa: MASSA, ukur: UKUR }
const SERET: Record<string, { daftar: readonly { aksi: string }[]; rak: readonly { aksi: string }[]; ruang: string }> = {
  rakit: { daftar: PASANG_JAM, rak: KOMPONEN, ruang: 'bengkel' },
  bentuk: { daftar: PASANG_BENTUK, rak: BENTUK, ruang: 'terowongan' },
  gabung: { daftar: PASANG_ANGKA, rak: ANGKA, ruang: 'gardu' },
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

test('pintu yang terbuka duluan dihitung dari laju gerbongnya', () => {
  for (const p of PINTU) {
    const { belakang, depan } = tiba(p.lihat === 'peron' ? p.v : 0)
    assert.equal(p.aksi, Math.abs(belakang - depan) < 1e-9 ? 'serentak' : belakang < depan ? 'belakang' : 'depan', p.tugas)
    const laju = p.tugas.match(/(\d+)\u00a0km\/jam/)
    if (laju) assert.ok(Math.abs(Math.abs(p.v) * C_KOTA - Number(laju[1])) < 1e-9)
  }
})

test('waktu dan panjang di soal sesuai faktor Lorentznya', () => {
  const g = gamma(SETENGAH.sasaran)
  assert.ok(Math.abs(g - 2) < 0.01)
  assert.equal(DETAK % 2, 0)
  for (const x of LAMA) {
    // Jam yang disebut mencatat waktu proper, kecuali saat yang ditanyakan justru jam yang hadir di kedua tempat.
    const faktor = x.diam ? 1 : x.aksi === 'm5' ? 1 / g : g
    assert.ok(Math.abs(x.menit * faktor - MENIT[x.aksi]) < 0.1, x.tugas)
    assert.equal(x.aksi === 'm5', x.tugas.includes('halte'))
  }
  for (const x of PANJANG) {
    const bergerak = x.ukur !== x.lihat
    assert.ok(Math.abs(penyusutan(100, bergerak ? x.v : 0) - METER[x.aksi]) < 1e-9, x.tugas)
  }
  assert.ok(Math.abs(penyusutan(MUAT.kereta, MUAT.sasaran) - MUAT.terowongan) < 1e-9)
})

test('laju di gardu: energi berlipat, laju tetap di bawah c', () => {
  const [a, b] = PACU.map((p) => lajuDari(1 + p.energi) * C_KOTA)
  assert.deepEqual([Math.round(a), Math.round(b * 10) / 10], [26, 29.7])
  assert.ok(Math.abs(kinetik(a / C_KOTA) - 1) < 1e-9 && b - a < 4)
  for (const p of PASANG_ANGKA) assert.ok(Math.abs(jumlah(p.u, p.v) - ANGKA.find((x) => x.aksi === p.aksi)!.b) < 1e-9)
  for (const x of ANGKA) assert.equal(x.nama, `${x.b * C_KOTA}\u00a0km/jam`)
  assert.ok(Math.abs(kinetik(0.8) / kinetikLama(0.8) - 2.08) < 0.01)
})

test('lentera sampai karena pemuaian waktu, dan jam keliling tertinggal', () => {
  const jarak = (b: number) => (pemuaian(LENTERA.menit, b) * b * C_KOTA) / 60
  assert.ok(jarak(LENTERA.sasaran) >= LENTERA.km && jarak(0.93) < LENTERA.km)
  assert.ok((LENTERA.menit * LENTERA.sasaran * C_KOTA) / 60 < 1)
  assert.ok(Math.abs(KELILING.menara / gamma(KELILING.v) - KELILING.jam) < 1e-9)
  assert.equal(new Set(RUMUS.map((r) => r.keping)).size, RUMUS.length)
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
