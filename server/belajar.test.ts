import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SEMUA } from '../src/modul/semua.ts'
import { rapikan } from './belajar.ts'
import { M, daftar, jam, jawab } from './uji-db.ts'

test('poin dinilai server, sekali untuk tiap soal', async () => {
  const { p } = await daftar('penjawab')
  const dapat = async (isi: object) => (await p.belajar(isi)).dapat
  assert.equal(await dapat(jawab('gugus', 0)), 10)
  assert.equal(await dapat(jawab('gugus', 0)), 0, 'diulang')
  assert.equal(await dapat(jawab('gugus', 1, 0, true)), 5, 'dengan petunjuk')
  assert.equal(await dapat(jawab('gugus', 2, 1)), 0, 'belum tepat')
  assert.equal(await dapat(jawab('gugus', 2)), 5, 'benar kemudian')
  assert.equal(await dapat(jawab('gugus', 2)), 0)
  assert.equal(await dapat(jawab('uji', 0)), 15)
  assert.equal(await dapat({ aksi: 'ruang', modul: M.id, ke: 0 }), 20)
  assert.equal(await dapat({ aksi: 'ruang', modul: M.id, ke: 0 }), 0)
  for (const curang of [{ aksi: 'ruang', modul: M.id, ke: 6 }, { ...jawab('gugus', 0), ke: 99 }, { ...jawab('gugus', 0), bagian: 'constructor' }, { ...jawab('gugus', 0), pilih: '1' }, { aksi: 'poin', modul: M.id, poin: 9999 }])
    assert.equal((await p.belajar(curang)).status, 400, JSON.stringify(curang))
  const { ringkasan } = await p.belajar()
  assert.deepEqual([ringkasan.total, ringkasan.minggu, ringkasan.mapel.kimia, ringkasan.modul[M.id]], [55, 55, 55, 55])
})

test('mengirim jawaban beruntun secepat mesin ditahan', async () => {
  const { p } = await daftar('robot')
  const status = []
  for (let i = 0; i < 26; i++) status.push((await p.belajar(jawab('deret', 0))).status)
  assert.deepEqual([status[23], status[24]], [200, 429])
})

test('papan peringkat memuat pemain sungguhan, saringannya bekerja, dan yang bersembunyi tidak muncul', async () => {
  jam.kini += 8 * 864e5 // Minggu berikutnya: poin dari tes di atas tidak ikut.
  const [a, b, c] = await Promise.all(['juara', 'kedua', 'sembunyi'].map((n, i) => daftar(n, { kelas: ['XI', 'XII', 'XI'][i] })))
  for (const i of [0, 1, 2]) await a.p.belajar(jawab('reaksi', i))
  await b.p.belajar(jawab('reaksi', 0))
  for (const i of [0, 1, 2, 3]) await c.p.belajar(jawab('reaksi', i))
  await c.p.akun({ aksi: 'ubah', tampil: false })
  const minggu = await b.p.papan('rentang=minggu')
  assert.deepEqual(minggu.daftar.map((x: { nama: string; peringkat: number; poin: number }) => [x.peringkat, x.nama, x.poin]), [[1, 'juara', 30], [2, 'kedua', 10]])
  assert.deepEqual([minggu.aku.nama, minggu.aku.peringkat, minggu.aku.mapel.kimia, minggu.banyak], ['kedua', 2, 10, 2])
  assert.equal((await c.p.papan()).aku, null)
  assert.deepEqual((await b.p.papan('kelas=XII')).daftar.map((x: { nama: string }) => x.nama), ['kedua'])
  assert.equal((await b.p.papan('mapel=biologi')).banyak, 0)
  assert.ok((await b.p.papan('rentang=semua')).daftar.some((x: { nama: string }) => x.nama === 'penjawab'))
})

test('kemajuan dua perangkat digabung, dan isian asing dibuang', async () => {
  const { p } = await daftar('dua_hp')
  await p.belajar({ aksi: 'simpan', modul: M.id, k: { bagian: { karbon: { tebak: 1, coba: true, benar: ['b0'] } }, uji: { benar: 9, dari: 14 } } })
  await p.belajar({ aksi: 'simpan', modul: M.id, k: { bagian: { karbon: { benar: ['b2'], paham: 5 }, gugus: { coba: true }, jahat: { x: 1 } }, uji: { benar: 4, dari: 1 }, jelajah: { ruang: ['kebun'], temuan: ['<b>'] }, titip: 'x'.repeat(500) } })
  const { kemajuan } = await p.belajar()
  assert.deepEqual(kemajuan[M.id], { bagian: { karbon: { tebak: 1, coba: true, benar: ['b0', 'b2'], paham: 5 }, gugus: { coba: true, benar: [] } }, uji: { benar: 9, dari: 14 }, jelajah: { ruang: ['kebun'], temuan: [] } })
  assert.equal((await p.belajar({ aksi: 'simpan', modul: M.id, k: { titip: 'x'.repeat(30_000) } })).status, 413)
})

test('id ruang dan temuan semua permainan lolos penyaring kemajuan', async () => {
  for (const m of SEMUA) {
    const { RUANG } = (await import(`../src/modul/${m.id}/jelajah/aturan.ts`)) as { RUANG: { id: string; temuan?: { id: string }[] }[] }
    const j = { ruang: RUANG.map((r) => r.id), temuan: RUANG.flatMap((r) => r.temuan?.map((t) => t.id) ?? []) }
    assert.deepEqual(rapikan(m, { bagian: {}, jelajah: j }, jam.kini).jelajah, { ruang: j.ruang, temuan: [...new Set(j.temuan)] }, m.id)
  }
})
