import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'

// Tes lain memakai PGlite langsung. Di sini jalurnya sama dengan di Vercel: alamat dari DATABASE_URL, lalu kolam sambungan `pg`.
const db = new PGlite()
await db.waitReady
const server = new PGLiteSocketServer({ db, port: 0, host: '127.0.0.1', maxConnections: 8 })
await server.start()
process.env.DATABASE_URL = `postgres://postgres@${server.getServerConn()}/postgres`
const { akun } = await import('./akun.ts')
const { belajar, peringkat } = await import('./belajar.ts')
const { SANDI, jawab } = await import('./uji-db.ts')
after(async () => {
  await server.stop()
  await db.close()
  // Kolamnya milik modul dan tidak punya pintu tutup, jadi prosesnya diakhiri di sini.
  setTimeout(() => process.exit(), 50).unref()
})

const ASAL = 'https://savira.contoh'
const minta = (jalur: string, isi?: object, cookie = '') =>
  new Request(ASAL + jalur, { method: isi ? 'POST' : 'GET', headers: { host: 'savira.contoh', origin: ASAL, cookie, 'x-forwarded-for': '10.1.1.1' }, body: isi && JSON.stringify(isi) })

test('daftar, menjawab, dan papan peringkat lewat driver pg', async () => {
  // Tiga permintaan pertama datang bersamaan saat tabelnya belum ada.
  const [a, b, c] = await Promise.all(
    ['Sari_1', 'Bagas_2', 'Tia_3'].map((nama) => akun(minta('/api/akun', { aksi: 'daftar', nama, sandi: SANDI, kelas: 'XI', rupa: 'daun', setuju: true, ingat: true }))),
  )
  assert.deepEqual([a.status, b.status, c.status], [201, 201, 201])
  const kue = a.headers.getSetCookie()[0]
  assert.match(kue, /^__Host-savira_sesi=.+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=\d+; Secure$/)
  const sesi = kue.split(';')[0]
  const nilai = (await (await belajar(minta('/api/belajar', jawab('uji', 0), sesi))).json()) as { dapat: number }
  assert.equal(nilai.dapat, 15)
  const papan = (await (await peringkat(minta('/api/peringkat?rentang=minggu', undefined, sesi))).json()) as { daftar: { nama: string; poin: number; aku: boolean }[] }
  assert.deepEqual(papan.daftar.map((p) => [p.nama, p.poin, p.aku]), [['Sari_1', 15, true]])
  const { ringkasan } = (await (await belajar(minta('/api/belajar', undefined, sesi))).json()) as { ringkasan: { total: number; hari: object } }
  assert.equal(ringkasan.total, 15)
  assert.equal(Object.keys(ringkasan.hari).length, 1)
})
