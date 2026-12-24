import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BAHAN, BATAS_ION, C, EPS0, MU0, SPEKTRUM, antena, brewster, foton, frekuensi, intensitas, jarakGema, jenisDari, kapasitorUntuk, lambda, lewatTiga, malus, medanListrik, medanMagnet, mengion, pita, resonansi, sebar, waktuGema } from './hitung.ts'
import { MODUL } from './isi.ts'

const dekat = (a: number, b: number, toleransi = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * toleransi, `${a} bukan sekitar ${b}`)

test('laju dari tetapan Maxwell sama dengan laju cahaya', () => {
  dekat(1 / Math.sqrt(MU0 * EPS0), C, 1e-3)
  dekat(1 / Math.sqrt(1.257e-6 * 8.85e-12), 3e8)
})

test('panjang gelombang, frekuensi, dan bahan', () => {
  dekat(lambda(100e6), 3)
  dekat(lambda(2.4e9), 0.125)
  dekat(lambda(2.45e9), 0.1224)
  dekat(lambda(6e14), 500e-9)
  dekat(lambda(100e6, BAHAN.kaca.n), 2)
  dekat(lambda(1606.5e3), 187)
  dekat(lambda(526.5e3), 570)
  dekat(frekuensi(0.03), 1e10)
  dekat(antena(100e6), 0.75)
  dekat(antena(150e6), 0.5)
})

test('medan, intensitas, dan foton', () => {
  dekat(medanMagnet(300), 1e-6)
  dekat(medanMagnet(60), 2e-7)
  dekat(medanListrik(1000), 868)
  dekat(intensitas(868), 1000)
  dekat(intensitas(3) / intensitas(1), 9)
  dekat(sebar(50, 10), 0.04)
  dekat(sebar(1, 2) / sebar(1, 1), 1 / 4)
  dekat(foton(500e-9), 2.48)
  // Dorongan sinar Matahari di lapangan sepak bola 105 x 68 m, seberat uang logam 2 sampai 3 gram.
  dekat((1000 / C) * 105 * 68 / 9.8, 2.4e-3, 0.05)
})

test('polarisasi', () => {
  dekat(malus(60), 0.25)
  dekat(malus(45), 0.5)
  assert.ok(malus(90) < 1e-12)
  dekat(lewatTiga(45), 0.25)
  assert.ok(lewatTiga(0) < 1e-12 && lewatTiga(90) < 1e-12)
  dekat(brewster(BAHAN.air.n), 53)
})

test('radio dan radar', () => {
  dekat(jarakGema(20e-6), 3000)
  dekat(jarakGema(40e-6), 6000)
  dekat(jarakGema(60e-6), 9000)
  dekat(jarakGema(200e-6), 30000)
  dekat(waktuGema(6000), 40e-6)
  dekat(resonansi(0.25e-6, 10.13e-12), 100e6)
  dekat(resonansi(1e-6, kapasitorUntuk(98e6, 1e-6)), 98e6)
  dekat(resonansi(1, 4) / resonansi(1, 1), 0.5)
})

test('spektrum: urut, tidak berlubang, dan contohnya ada di dalam pitanya', () => {
  SPEKTRUM.forEach((p, i) => {
    assert.ok(p.dari > p.contoh && p.contoh > p.sampai, p.nama)
    assert.equal(jenisDari(p.contoh).id, p.id)
    if (i) assert.equal(p.dari, SPEKTRUM[i - 1].sampai)
    // Hanya sinar-X dan gamma yang seluruh pitanya mengion. Ultraviolet melintasi batasnya.
    if (mengion(p.id)) assert.ok(foton(p.dari) > BATAS_ION, p.nama)
    else if (p.id !== 'ultraviolet') assert.ok(foton(p.sampai) < BATAS_ION, p.nama)
  })
  assert.ok(foton(pita('ultraviolet').dari) < BATAS_ION && foton(pita('ultraviolet').sampai) > BATAS_ION)
})

test('tiap pengaturan di teks dikenal oleh adegannya', () => {
  const KUNCI: Record<string, Record<string, unknown[] | [number, number]>> = {
    lahir: { gerak: ['diam', 'tetap', 'getar'], f: [1, 3] },
    bentuk: { lihat: ['dua', 'E', 'B'], f: [1, 3], bahan: ['hampa', 'air', 'kaca'] },
    spektrum: { t: [0, 6] },
    energi: { r: [1, 3], P: [20, 100] },
    polarisasi: { susun: ['satu', 'dua', 'tiga'], sudut: [0, 90] },
    sinyal: { lihat: ['am', 'fm', 'radar'], t: [0, 3], r: [3, 9] },
    aman: { t: [0, 6], lindung: ['tanpa', 'kain', 'timbal'] },
  }
  for (const b of MODUL.bagian) {
    const atur = [b.coba.awal, ...b.jelas.flatMap((x) => (x.jenis === 'fase' ? x.butir.map((y) => y.atur) : 'atur' in x && x.atur ? [x.atur] : []))]
    for (const a of atur) {
      assert.deepEqual(Object.keys(a).sort(), Object.keys(KUNCI[b.id]).sort(), b.id)
      for (const [k, v] of Object.entries(a)) {
        const boleh = KUNCI[b.id][k]
        assert.ok(typeof v === 'number' ? v >= Number(boleh[0]) && v <= Number(boleh[1]) : (boleh as unknown[]).includes(v), `${b.id}.${k} = ${v}`)
      }
    }
  }
})
