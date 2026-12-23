/** Uji yang berlaku untuk semua permainan jelajah. Dipanggil dari aturan.test.ts tiap modul. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, cara, dinilai, latihan, tahap, tantangan, tindak, tugas, type Kontrol, type Main, type RuangMain } from './aturan.ts'

const KONTROL: Kontrol[] = ['mouse', 'sentuh', 'tangan']
/** Jawaban untuk langkah yang berupa soal. Null untuk langkah biasa. */
type Kunci = (r: RuangMain, langkah: string) => string[] | null
/** Semua tindakan yang menyelesaikan sebuah ruang tanpa keliru. */
export const jawaban = (r: RuangMain, kunci: Kunci): string[] =>
  'tanya' in r ? [...r.temuan.map((t) => t.id), ...r.tanya.map((t) => t.jawab)] : [...r.langkah.flatMap((l) => kunci(r, l.id) ?? Array<string>(l.kali).fill(l.id)), r.akhir.jawab]

export function periksaPermainan(RUANG: RuangMain[], kunci: Kunci) {
  test('setiap ruang bisa diselesaikan, dan semua jawabannya terhitung tepat', () => {
    let tepat = 0
    let n = 0
    for (const r of RUANG) {
      const m = jawaban(r, kunci).reduce((s, a) => {
        if (dinilai(r, s)) n++
        return tindak(r, s, a)
      }, awalMain())
      assert.equal(tahap(r, m), 'selesai', r.id)
      assert.equal(tindak(r, m, jawaban(r, kunci)[0]), m, 'ruang yang selesai tidak berubah lagi')
      tepat += m.tepat
    }
    assert.deepEqual([tepat, n], [tantangan(RUANG), tantangan(RUANG)])
  })

  test('jawaban tiap tantangan adalah bagian yang sudah dikenalkan di ruang itu', () => {
    for (const r of RUANG) if ('tanya' in r) for (const t of r.tanya) assert.ok(r.temuan.some((f) => f.id === t.jawab), t.jawab)
  })

  test('tiap pilihan yang keliru punya penjelasan, dan tepat satu yang benar', () => {
    for (const r of RUANG) if ('akhir' in r) assert.deepEqual(r.akhir.pilihan.filter((p) => !p.keliru).map((p) => p.teks), [r.akhir.jawab])
  })

  test('semua gerakan yang diminta sebuah ruang dilatih dulu di ruang itu', () => {
    const semua = new Set<string>()
    for (const r of RUANG) {
      const dilatih = latihan(r, 'tangan').map((l) => l.id)
      dilatih.forEach((g) => semua.add(g))
      assert.equal(dilatih.at(-1), 'jempol')
      if ('langkah' in r) for (const l of r.langkah) for (const g of [l.isyarat, ...(l.jawab ?? []).map((j) => j.isyarat)]) assert.ok(dilatih.includes(g), `${r.id}: ${g}`)
      for (const k of KONTROL) assert.ok(latihan(r, k).length > 0)
    }
    assert.equal(semua.size, 6)
    assert.equal(latihan(RUANG[0], 'tangan').length, 6, 'ruang pertama melatih semuanya')
  })

  test('gerakan berganti di tiap langkah, supaya yang masih ditahan tidak menyelesaikan langkah berikutnya', () => {
    for (const r of RUANG) if ('langkah' in r) r.langkah.slice(1).forEach((l, i) => assert.notEqual(l.isyarat, r.langkah[i].isyarat, `${r.id}: ${l.id}`))
  })

  test('kata Vira paling banyak dua kalimat, tanpa tanda pisah panjang', () => {
    const teks: string[] = RUANG.flatMap((r) => KONTROL.flatMap((k) => latihan(r, k).flatMap((l) => [l.cara, l.lalu ?? ''])))
    const lihat = (r: RuangMain, m: Main) => {
      teks.push(tugas(r, m), m.pesan?.teks ?? '')
      if (tahap(r, m) !== 'selesai') for (const k of KONTROL) teks.push(cara(r, m, k))
    }
    for (const r of RUANG) {
      teks.push(r.misi, r.tutup)
      if ('tanya' in r) {
        const sudah = { ...awalMain(), temuan: r.temuan.map((t) => t.id) }
        r.tanya.forEach((_, i) => r.temuan.forEach((t) => lihat(r, tindak(r, { ...sudah, langkah: i }, t.id))))
      }
      let m = awalMain()
      lihat(r, m)
      for (const a of jawaban(r, kunci)) {
        // Tiap jawaban yang keliru juga dijelaskan.
        if ('akhir' in r) for (const x of [...r.akhir.pilihan.map((p) => p.teks), ...r.langkah.flatMap((l) => [...(l.jawab ?? []).map((j) => j.aksi), ...Object.keys(l.lain ?? {})])]) lihat(r, tindak(r, m, x))
        m = tindak(r, m, a)
        lihat(r, m)
      }
    }
    for (const t of teks) {
      assert.ok((t.match(/[.?!](\s|$)/g) ?? []).length <= 2, t)
      assert.doesNotMatch(t, /[–—]|undefined|\p{Extended_Pictographic}/u, t)
      assert.doesNotMatch(t, /\bsalah\b(?! satu| paham)/i, t)
    }
  })
}
