import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { test } from 'node:test'
import { LAMA_COBA, awalMinggu, beruntun, pangkat, periksaNama, periksaSandi } from '../src/akun/aturan.ts'
import { gabung } from '../src/modul/kemajuan.ts'
import { akun, kodeBaru } from './akun.ts'
import { SANDI, alat, daftar, db, jam, jawab, peramban } from './uji-db.ts'

test('mendaftar, dikenali, keluar, lalu masuk lagi', async () => {
  const { p, r } = await daftar('Rani_7')
  assert.equal(r.status, 201)
  assert.deepEqual([r.akun.nama, r.akun.kelas, r.akun.rupa, r.akun.tampil], ['Rani_7', 'XI', 'daun', true])
  assert.match(r.kode, /^([A-Z2-9]{4}-){3}[A-Z2-9]{4}$/)
  assert.match(r.kepala.getSetCookie()[0], /HttpOnly; SameSite=Lax; Max-Age=2592000$/)
  assert.equal((await p.akun()).akun.nama, 'Rani_7')
  await p.akun({ aksi: 'keluar' })
  assert.equal((await p.akun()).akun, null)
  assert.equal((await p.akun({ aksi: 'masuk', nama: 'rani_7', sandi: SANDI })).status, 200, 'huruf besar kecil tidak dibedakan')
  assert.equal((await p.akun()).akun.nama, 'Rani_7')
})

test('kuki sesi aman di luar localhost, dan token aslinya tidak ada di basis data', async () => {
  const r = await akun(
    new Request('https://savira.test/api/akun', { method: 'POST', headers: { host: 'savira.test', origin: 'https://savira.test' }, body: JSON.stringify({ aksi: 'daftar', nama: 'aman', sandi: SANDI, kelas: 'X', rupa: 'bara', setuju: true }) }),
    alat,
  )
  const k = r.headers.getSetCookie()[0]
  assert.match(k, /^__Host-savira_sesi=[\w-]{43}; Path=\/; HttpOnly; SameSite=Lax; Secure$/)
  const semua = JSON.stringify([(await db.query('select * from savira.sesi')).rows, (await db.query('select * from savira.akun')).rows])
  assert.ok(!semua.includes(k.split(/[=;]/)[1]) && !semua.includes(SANDI) && !semua.includes(((await r.json()) as { kode: string }).kode))
})

test('jawaban server tidak pernah memuat sidik sandi, kode, atau id', async () => {
  const { p, r } = await daftar('tertutup')
  for (const x of [r, await p.akun(), await p.akun({ aksi: 'ubah', kelas: 'X' }), await p.papan('rentang=semua')]) assert.doesNotMatch(JSON.stringify(x), /scrypt|"id"|pulih/)
})

test('isian yang keliru ditolak dengan alasannya', async () => {
  for (const [isi, kolom] of [
    [{ nama: 'ab' }, 'nama'],
    [{ nama: '7ani' }, 'nama'],
    [{ nama: 'rani putri' }, 'nama'],
    [{ nama: '<script>' }, 'nama'],
    [{ nama: 't0l0l_kamu' }, 'nama'],
    [{ sandi: 'pendek' }, 'sandi'],
    [{ sandi: 'Password1' }, 'sandi'],
    [{ sandi: 'aaaaaaaaaaaa' }, 'sandi'],
    [{ sandi: 'xx calon_1 xx' }, 'sandi'],
  ] as const) {
    const { r } = await daftar('calon_1', isi)
    assert.equal(r.status, 400, JSON.stringify(isi))
    assert.ok(r.galat[kolom], kolom)
  }
  assert.equal((await daftar('calon_1', { setuju: false })).r.status, 400)
  assert.equal((await daftar('calon_1', { rupa: 'naga' })).r.status, 400)
  assert.equal((await daftar('RANI_7')).r.galat.nama, 'Nama ini sudah dipakai. Tambahkan angka atau kata lain.')
  for (const biasa of ['perekat', 'memekarkan', 'Purnomo', 'kasuari']) assert.equal(periksaNama(biasa), null, biasa)
  assert.equal(periksaSandi(SANDI, 'rani'), null)
})

test('permintaan dari situs lain ditolak', async () => {
  const p = peramban()
  assert.equal((await p.akun({ aksi: 'keluar' }, { origin: 'https://jahat.example' })).status, 403)
  assert.equal((await p.akun({ aksi: 'keluar' }, { origin: '' })).status, 403)
})

test('menebak kata sandi dihentikan, dan nama yang tidak ada dijawab sama', async () => {
  await daftar('sasaran')
  const p = peramban('10.9.9.9')
  const satu = await p.akun({ aksi: 'masuk', nama: 'sasaran', sandi: 'tebakan-keliru' })
  const dua = await p.akun({ aksi: 'masuk', nama: 'tidak_ada', sandi: 'tebakan-keliru' })
  assert.deepEqual([satu.status, satu.alasan], [dua.status, dua.alasan])
  for (let i = 0; i < 9; i++) await p.akun({ aksi: 'masuk', nama: 'sasaran', sandi: 'tebakan-keliru' })
  const r = await p.akun({ aksi: 'masuk', nama: 'sasaran', sandi: SANDI })
  assert.equal(r.status, 429)
  assert.ok(r.tunggu > 0 && r.tunggu <= 900)
  assert.equal((await peramban('10.8.8.8').akun({ aksi: 'masuk', nama: 'sasaran', sandi: SANDI })).status, 200, 'pemiliknya di alamat lain tetap bisa masuk')
  jam.kini += 16 * 60e3
  assert.equal((await p.akun({ aksi: 'masuk', nama: 'sasaran', sandi: SANDI })).status, 200)
})

test('kode pemulihan mengganti sandi sekali, lalu hangus dan mengeluarkan perangkat lain', async () => {
  const { p, r } = await daftar('pelupa')
  const q = peramban()
  assert.equal((await q.akun({ aksi: 'pulihkan', nama: 'pelupa', kode: 'AAAA-AAAA-AAAA-AAAA', sandi: 'sandi baru sekali' })).status, 401)
  const baru = await q.akun({ aksi: 'pulihkan', nama: 'Pelupa', kode: r.kode.toLowerCase().replaceAll('-', ' '), sandi: 'sandi baru sekali' })
  assert.equal(baru.status, 200)
  assert.notEqual(baru.kode, r.kode)
  assert.equal((await p.akun()).akun, null, 'perangkat lama keluar')
  assert.equal((await q.akun()).akun.nama, 'pelupa')
  assert.equal((await peramban().akun({ aksi: 'pulihkan', nama: 'pelupa', kode: r.kode, sandi: 'sandi lain lagi' })).status, 401)
  assert.equal((await peramban().akun({ aksi: 'masuk', nama: 'pelupa', sandi: SANDI })).status, 401)
})

test('profil hanya bisa diubah pemiliknya, dan tindakan penting meminta sandi lagi', async () => {
  const { p } = await daftar('pemilik')
  const lain = peramban()
  assert.equal((await lain.akun({ aksi: 'ubah', nama: 'pemilik', kelas: 'X' })).status, 401)
  const u = await p.akun({ aksi: 'ubah', nama: 'pemilik_baru', kelas: 'XII', rupa: 'arang', tampil: false })
  assert.deepEqual([u.akun.nama, u.akun.kelas, u.akun.rupa, u.akun.tampil], ['pemilik_baru', 'XII', 'arang', false])
  assert.equal((await p.akun({ aksi: 'ubah', nama: 'RANI_7' })).status, 409)
  assert.equal((await p.akun({ aksi: 'ubah', nama: 'Pemilik_Baru' })).status, 200, 'mengubah huruf besar kecil namanya sendiri')
  assert.equal((await p.akun({ aksi: 'hapus', sandi: 'bukan ini' })).status, 401)
  const dua = peramban()
  await dua.akun({ aksi: 'masuk', nama: 'pemilik_baru', sandi: SANDI })
  assert.equal((await p.akun({ aksi: 'sandi', sandi: SANDI, baru: 'pendek' })).status, 400)
  assert.equal((await p.akun({ aksi: 'sandi', sandi: SANDI, baru: 'jendela kuda laut' })).status, 200)
  assert.equal((await dua.akun()).akun, null, 'perangkat lain keluar')
  assert.equal((await p.akun()).akun.nama, 'Pemilik_Baru')
  await p.belajar(jawab('karbon', 0))
  assert.equal((await p.akun({ aksi: 'hapus', sandi: 'jendela kuda laut' })).status, 200)
  const { rows } = await db.query<{ n: number }>(`select (select count(*) from savira.sesi s where not exists (select 1 from savira.akun a where a.id = s.akun))::int + (select count(*) from savira.akun where nama ilike 'pemilik%')::int as n`)
  assert.equal(rows[0].n, 0)
})

test('sesi berakhir', async () => {
  const { p } = await daftar('sebentar', { ingat: false })
  assert.ok((await p.akun()).akun)
  const lama = jam.kini
  jam.kini += 13 * 36e5
  assert.equal((await p.akun()).akun, null)
  jam.kini = lama
})

test('tanpa akun hanya satu modul, dan hanya sekali', async () => {
  const p = peramban()
  assert.deepEqual(await p.akun().then(({ akun, tamu }) => ({ akun, tamu })), { akun: null, tamu: null })
  assert.equal((await p.akun({ aksi: 'coba', modul: 'tidak-ada' })).status, 400)
  assert.equal((await p.akun({ aksi: 'coba', modul: 'relativitas' })).tamu.sisa, LAMA_COBA)
  assert.equal((await p.akun({ aksi: 'coba', modul: 'relativitas' })).status, 200, 'pindah ke permainannya masih boleh')
  const lain = await p.akun({ aksi: 'coba', modul: 'elektrokimia' })
  assert.deepEqual([lain.status, lain.alasan, lain.tamu.modul], [403, 'terpakai', 'relativitas'])
  jam.kini += LAMA_COBA
  assert.deepEqual((await p.akun()).tamu, { modul: 'relativitas', sisa: 0 })
  assert.equal((await p.akun({ aksi: 'coba', modul: 'relativitas' })).status, 403)
  assert.equal((await p.belajar()).status, 401)
  assert.equal((await p.papan()).status, 401)
})

test('laporan dan tanda coba yang lama dibuang saat ada yang masuk', async () => {
  const hari = (n: number) => new Date(jam.kini - n * 864e5)
  await db.query('insert into savira.laporan (waktu, sebab, tanya, jawab) values ($1, $3, $3, $3), ($2, $3, $3, $3)', [hari(181), hari(179), 'uji'])
  await db.query('insert into savira.tamu (kunci, modul, mulai) values ($3, $5, $1), ($4, $5, $2)', [hari(401), hari(399), 'lama', 'baru', 'relativitas'])
  const { p } = await daftar('Pembersih')
  assert.equal((await p.akun({ aksi: 'masuk', nama: 'Pembersih', sandi: SANDI })).status, 200)
  assert.equal((await db.query("select 1 from savira.laporan where tanya = 'uji'")).rows.length, 1)
  assert.deepEqual((await db.query("select kunci from savira.tamu where kunci in ('lama', 'baru')")).rows, [{ kunci: 'baru' }])
})

test('hitungan minggu, hari beruntun, pangkat, dan kode', () => {
  assert.equal(new Date(awalMinggu(Date.parse('2026-12-25T10:00:00Z'))).toISOString(), '2026-12-20T17:00:00.000Z')
  assert.equal(new Date(awalMinggu(Date.parse('2026-12-20T17:00:00Z'))).toISOString(), '2026-12-20T17:00:00.000Z')
  assert.equal(new Date(awalMinggu(Date.parse('2026-12-20T16:59:59Z'))).toISOString(), '2026-12-13T17:00:00.000Z')
  const kini = Date.parse('2026-12-25T03:00:00Z')
  assert.equal(beruntun({ '2026-12-25': 5, '2026-12-24': 5, '2026-12-22': 5 }, kini), 2)
  assert.equal(beruntun({ '2026-12-24': 5, '2026-12-23': 5 }, kini), 2)
  assert.equal(beruntun({ '2026-12-23': 5 }, kini), 0)
  assert.deepEqual([pangkat(0).kini.nama, pangkat(349).berikut?.nama, pangkat(99999).berikut], ['Pengamat', 'Perakit', undefined])
  assert.equal(new Set(Array.from({ length: 200 }, kodeBaru)).size, 200)
  const k = { bagian: { a: { benar: ['b1'], paham: 9 } } }
  assert.deepEqual(gabung(k, { bagian: {} }), k)
})

test('tiap fungsi di folder api juga jalan di komputer pengembang', async () => {
  const { readFileSync } = await import('node:fs')
  const vite = readFileSync('vite.config.ts', 'utf8')
  for (const f of readdirSync('api')) assert.ok(vite.includes(`'/api/${f.slice(0, -3)}'`), f)
})
