import assert from 'node:assert/strict'
import { test } from 'node:test'
import { POSE, campurPose, titikTangan } from './contoh.ts'
import { buatOneEuro, buatPenetap, cubitBerikut, keLayar, kenali, rasioCubit, type Isyarat, type Titik } from './tangan.ts'

const tangan = (celah: number, skala = 1): Titik[] => {
  const t: Titik[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }))
  t[9] = { x: 0, y: 0.2 * skala }
  t[4] = { x: 0.1 * skala, y: 0.3 * skala }
  t[8] = { x: (0.1 + celah) * skala, y: 0.3 * skala }
  return t
}

test('rasio cubit tidak berubah saat tangan mendekat ke kamera', () => {
  assert.ok(Math.abs(rasioCubit(tangan(0.04)) - rasioCubit(tangan(0.04, 2.5))) < 1e-9)
})

test('rasio cubit memperhitungkan bentuk frame', () => {
  assert.ok(Math.abs(rasioCubit(tangan(0.06), 4 / 3) - 0.4) < 1e-9)
})

test('histeresis: getaran di antara dua ambang tidak melepas genggaman', () => {
  let aktif = false
  const hasil = [0.5, 0.35, 0.27, 0.35, 0.39, 0.33, 0.41, 0.35].map((r) => (aktif = cubitBerikut(aktif, r)))
  assert.deepEqual(hasil, [false, false, true, true, true, true, false, false])
})

test('area kendali: tengah tetap tengah, tepi dijepit, x dicerminkan', () => {
  assert.deepEqual(keLayar({ x: 0.5, y: 0.5 }, 1000, 500), { x: 500, y: 250 })
  assert.deepEqual(keLayar({ x: 0, y: 1 }, 1000, 500), { x: 1000, y: 500 })
  assert.deepEqual(keLayar({ x: 0.5, y: 0.75 }, 1000, 500, 0.7, 0.5), { x: 500, y: 500 })
})

test('One Euro meredam getar dan tetap mengejar gerakan besar', () => {
  const f = buatOneEuro(1.2, 0.02)
  const diam = Array.from({ length: 60 }, (_, i) => f(100 + (i % 2 ? 3 : -3), i * 33)).slice(30)
  assert.ok(Math.max(...diam) - Math.min(...diam) < 3, 'getar 6 px harus turun di bawah 3 px')
  let akhir = 0
  for (let i = 60; i < 75; i++) akhir = f(600, i * 33)
  assert.ok(akhir > 570, `harus sampai dekat target dalam 0,5 detik, dapat ${akhir}`)
})

const SEMUA = Object.keys(POSE) as Isyarat[]
/** Memutar tangan seperti pergelangan yang miring, lalu mencerminkannya untuk tangan kiri. */
const miringkan = (t: Titik[], angguk: number, toleh: number, miring: number, kiri: boolean) =>
  t.map(({ x, y, z = 0 }) => {
    const [y1, z1] = [y * Math.cos(angguk) - z * Math.sin(angguk), y * Math.sin(angguk) + z * Math.cos(angguk)]
    const [x1, z2] = [x * Math.cos(toleh) + z1 * Math.sin(toleh), z1 * Math.cos(toleh) - x * Math.sin(toleh)]
    const [x2, y2] = [x1 * Math.cos(miring) - y1 * Math.sin(miring), x1 * Math.sin(miring) + y1 * Math.cos(miring)]
    return { x: kiri ? -x2 : x2, y: y2, z: z2 }
  })
const baca = (t: Titik[], lama?: Isyarat) => kenali(t, rasioCubit(t), lama)

test('keenam gerakan dikenali, juga saat pergelangannya miring dan dengan tangan kiri', () => {
  for (const nama of SEMUA)
    for (const kiri of [false, true])
      for (const angguk of [-0.35, 0, 0.35])
        for (const toleh of [-0.4, 0, 0.4])
          for (const miring of [-0.35, 0, 0.35]) assert.equal(baca(miringkan(titikTangan(POSE[nama]), angguk, toleh, miring, kiri)), nama, `${nama} ${angguk} ${toleh} ${miring} ${kiri}`)
})

test('gerakan tetap dikenali saat titiknya bergetar', () => {
  let acak = 7
  const getar = () => (((acak = (acak * 16807) % 2147483647) / 2147483647) - 0.5) * 0.08
  for (const nama of SEMUA)
    for (let i = 0; i < 40; i++) assert.equal(baca(titikTangan(POSE[nama]).map(({ x, y, z = 0 }) => ({ x: x + getar(), y: y + getar(), z: z + getar() }))), nama)
})

test('jempol ke bawah bukan persetujuan', () => {
  assert.equal(baca(titikTangan(POSE.jempol).map((p) => ({ ...p, y: -p.y }))), null)
})

test('tangan yang baru setengah menekuk tidak dipaksa menjadi gerakan lain', () => {
  const setengah = baca(titikTangan(campurPose(POSE.telapak, POSE.kepal, 0.5)))
  assert.ok(setengah === null || setengah === 'cubit', String(setengah))
})

test('gerakan yang hanya terlewati sekejap tidak dipakai', () => {
  const tetapkan = buatPenetap(110, 260)
  const urut: [Isyarat | null, number][] = [['telapak', 0], ['telapak', 120], ['cubit', 150], ['kepal', 200], ['kepal', 290], ['kepal', 320], [null, 350], ['kepal', 420], [null, 500], [null, 770]]
  assert.deepEqual(urut.map(([i, t]) => tetapkan(i, t)), [null, 'telapak', 'telapak', 'telapak', 'telapak', 'kepal', 'kepal', 'kepal', 'kepal', null])
})
