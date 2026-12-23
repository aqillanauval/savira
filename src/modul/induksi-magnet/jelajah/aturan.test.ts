import assert from 'node:assert/strict'
import { test } from 'node:test'
import { awalMain, tantangan, tindak, type RuangMain } from '../../jelajah/aturan.ts'
import { jawaban, periksaPermainan } from '../../jelajah/periksa.test.ts'
import { lenz, saluran, teganganSekunder } from '../gerak.ts'
import { BABAK, KIRIM, NAIK, RUANG, TURUN } from './aturan.ts'

const ruang = (id: string) => RUANG.find((r) => r.id === id) as RuangMain

const JAWAB = (_: RuangMain, id: string) => (id === 'lawan' ? BABAK.map((b) => lenz(b.kutub, b.gerak).gaya) : null)
periksaPermainan(RUANG, JAWAB)

test('kumparan melawan setiap magnet, dan membantu selalu ditolak dengan alasannya', () => {
  let m = awalMain()
  for (const { kutub, gerak } of BABAK) {
    const benar = lenz(kutub, gerak).gaya
    const keliru = tindak(ruang('lenz'), m, benar === 'tolak' ? 'tarik' : 'tolak')
    assert.equal(keliru.langkah, m.langkah)
    assert.equal(keliru.pesan?.judul, 'Belum tepat')
    m = tindak(ruang('lenz'), m, benar)
    assert.match(m.pesan!.judul!, /^Benar/)
  }
  assert.deepEqual([m.langkah, m.tepat], [4, 4])
  // Keempat gabungan kutub dan gerak muncul, tanpa pola selang-seling yang bisa ditebak.
  assert.equal(new Set(BABAK.map((b) => b.kutub + b.gerak)).size, 4)
  assert.equal(BABAK[1].gerak, BABAK[2].gerak)
})

test('angka di jalur ke kota sesuai dengan hitungannya', () => {
  const kirim = JSON.stringify(ruang('kota'), (_k, v) => (typeof v === 'function' ? undefined : v))
  const megawatt = (v: number) => saluran(KIRIM.daya, v, KIRIM.hambatan).hilang / 1e6
  assert.match(kirim, new RegExp(`hanya ${megawatt(NAIK[3]).toFixed(2).replace('.', ',')} megawatt`))
  assert.match(kirim, new RegExp(`yang hilang ${megawatt(NAIK[0])} megawatt`))
  assert.equal(teganganSekunder(NAIK[0], 1, 15), NAIK[3])
  assert.equal(TURUN[0], NAIK[3])
})

test('jumlah tantangan', () => assert.equal(tantangan(RUANG), 11))
test('jawaban contoh lengkap', () => assert.equal(jawaban(ruang('lenz'), JAWAB).length, 6))
