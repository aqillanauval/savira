import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, langkahKini, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { periksaPermainan } from '../../jelajah/periksa.test.ts'
import { LAJU_KARAT, LOGAM, eSel, hasilWadah, massa, pasangan, tetap } from '../hitung.ts'
import { MODUL } from '../isi.ts'
import { BAGIAN_SEL, HASIL, ISI_BAK, JENIS, LAJU, LAPIS, NASIB, PASANG_BAK, PASANG_PELINDUNG, PASANG_SEL, PELINDUNG, PINDAH, RUANG, SERI, TANGGA, TEMPAT, ruangIsi } from './aturan.ts'

const SOAL: Record<string, readonly { aksi: string }[]> = { nasib: NASIB, tempat: TEMPAT, jenis: JENIS, hasil: HASIL, laju: LAJU }
const SERET: Record<string, { daftar: readonly { aksi: string }[]; rak: readonly { aksi: string }[]; ruang: string }> = {
  rakit: { daftar: PASANG_SEL, rak: BAGIAN_SEL, ruang: 'sel' },
  gantung: { daftar: PASANG_BAK, rak: ISI_BAK, ruang: 'sepuh' },
  korban: { daftar: PASANG_PELINDUNG, rak: PELINDUNG, ruang: 'karat' },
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

test('nasib tiap zat sesuai perubahan muatannya', () => {
  const muatan = (s: string) => {
    const m = s.match(/([²³]?)([⁺⁻])$/)
    return m ? ({ '': 1, '²': 2, '³': 3 }[m[1]] ?? 0) * (m[2] === '⁺' ? 1 : -1) : 0
  }
  for (const x of NASIB) {
    const d = muatan(x.ke) - muatan(x.dari)
    assert.equal(x.aksi, d > 0 ? 'oksidasi' : d < 0 ? 'reduksi' : 'tetap', x.tugas)
  }
  // Elektron yang dipindahkan: satu atom seng untuk satu Cu²⁺, lalu satu lagi untuk dua Ag⁺.
  for (const p of PINDAH) assert.equal(p.n, LOGAM[p.ion].n)
  const l = ruangIsi('redoks').langkah.find((x) => x.id === 'elektron')!
  assert.equal(l.kali, LOGAM.Zn.n * PINDAH.length)
  for (let n = 0; n < l.kali; n++) assert.ok(l.tugas!(n).length > 10 && (n === 0 || l.sisa!(l.kali - n).length > 10))
})

test('voltase di tangga dan di wadah baterai', () => {
  for (const t of TANGGA) {
    assert.equal(eSel(t.logam, 'Zn'), t.V)
    assert.equal(pasangan('Zn', t.logam).anode, 'Zn')
  }
  const l = ruangIsi('sel').langkah.find((x) => x.id === 'tangga')!
  assert.deepEqual([0, 1].map((n) => l.tugas!(n).includes(tetap(TANGGA[n].V))), [true, true])
  assert.equal(SERI.sel * SERI.banyak, 6)
})

test('arus di bak pelapis mengendapkan 4 gram, dan hasil elektrolisisnya sesuai hitungan', () => {
  assert.ok(Math.abs(massa(LAPIS.logam, LAPIS.sasaran, LAPIS.jam * 3600) - LAPIS.gram) < 0.05)
  assert.ok(Math.abs(massa('Ag', 1, 7200) - 8) < 0.1)
  for (const x of HASIL) {
    const r = hasilWadah(x.wadah)[x.kutub]
    assert.equal(x.aksi, r.asal === 'elektrode' ? 'larut' : /^(H₂|O₂|Cl₂)$/.test(r.zat) ? 'gas' : 'logam', x.tugas)
  }
})

test('logam korban potensialnya di bawah besi, dan laju karat sesuai urutannya', () => {
  for (const p of PELINDUNG) assert.equal(LOGAM[p.logam].E < LOGAM.Fe.E, p.aksi === PASANG_PELINDUNG[0].aksi)
  for (const x of LAJU) {
    if (x.tabung === 'bilas') continue
    const v = LAJU_KARAT[x.tabung]
    assert.equal(x.aksi, v === 0 ? 'tidak' : v > LAJU_KARAT.air ? 'cepat' : 'lambat', x.tugas)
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
