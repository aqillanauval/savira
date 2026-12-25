import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { DAFTAR } from '../src/modul/daftar.ts'
import { KELAS, LAMA_COBA, PANJANG_SANDI, RUPA, periksaNama, periksaSandi, type Akun, type Tamu } from '../src/akun/aturan.ts'
import { JAM, MENIT10, SEHARI, pembatasDb, sidik } from './batas.ts'
import { ambilDb, type Db } from './db.ts'
import { alamatIp, baca, json, kue, lokal, pasangKue } from './http.ts'

export type AlatDb = { db: Db; kini: () => number }

/** Membuka basis data, dan mengubah semua galat menjadi jawaban yang tidak membocorkan isinya. */
export const denganDb = (f: (req: Request, alat: AlatDb) => Promise<Response>) => async (req: Request, alat?: AlatDb) => {
  try {
    if (alat) return await f(req, alat)
    const db = ambilDb()
    if (!db) return json(503, { alasan: 'tanpa-db' })
    return await f(req, { db: await db, kini: Date.now })
  } catch (e) {
    console.log(JSON.stringify({ jenis: 'galat', jalur: new URL(req.url).pathname, pesan: e instanceof Error ? e.message.slice(0, 160) : 'tidak dikenal' }))
    return json(503, { alasan: 'server' })
  }
}

// ---------------------------------------------------------------- Kata sandi dan kode
// Ukuran scrypt dari OWASP: N 2^15, r 8, p 3. Angkanya ikut disimpan, jadi bisa dinaikkan tanpa merusak yang lama.
const hitung = (sandi: string, garam: Buffer, [n, r, p]: number[]) =>
  new Promise<Buffer>((ya, tidak) => scrypt(sandi.normalize('NFKC'), garam, 32, { N: 2 ** n, r, p, maxmem: 256 * 2 ** n * r }, (e, h) => (e ? tidak(e) : ya(h))))
async function kunciSandi(sandi: string) {
  const garam = randomBytes(16)
  return ['scrypt', 15, 8, 3, garam.toString('base64url'), (await hitung(sandi, garam, [15, 8, 3])).toString('base64url')].join('$')
}
async function cocok(sandi: string, simpanan: string) {
  const [, n, r, p, garam, hash] = simpanan.split('$')
  return timingSafeEqual(await hitung(sandi, Buffer.from(garam, 'base64url'), [+n, +r, +p]), Buffer.from(hash, 'base64url'))
}
/** Dihitung juga untuk nama yang tidak ada, supaya lamanya menjawab tidak membocorkan nama yang terdaftar. */
const TIRUAN = 'scrypt$15$8$3$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'

// Tanpa huruf dan angka yang mirip: I, L, O, U, 0, dan 1. Enam belas huruf, 78 bit.
const HURUF = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'
export function kodeBaru() {
  let kode = ''
  // 240 kelipatan 30, jadi tiap huruf sama peluangnya.
  while (kode.length < 16) for (const b of randomBytes(24)) if (b < 240 && kode.length < 16) kode += HURUF[b % 30]
  return kode.match(/.{4}/g)!.join('-')
}
const polos = (kode: string) => kode.toUpperCase().replace(/[^A-Z0-9]/g, '')

// ---------------------------------------------------------------- Sesi
const namaKue = (req: Request) => (lokal(req) ? 'savira_sesi' : '__Host-savira_sesi')
type BarisAkun = { id: string; nama: string; kelas: Akun['kelas']; rupa: Akun['rupa']; tampil: boolean; sejak: Date }
const KOLOM = 'a.id, a.nama, a.kelas, a.rupa, a.tampil, a.sejak'
const keluaran = ({ nama, kelas, rupa, tampil, sejak }: BarisAkun): Akun => ({ nama, kelas, rupa, tampil, sejak: sejak.toISOString() })

export async function siapa(req: Request, { db, kini }: AlatDb): Promise<BarisAkun | null> {
  const token = kue(req, namaKue(req))
  if (!token) return null
  const { rows } = await db.query<BarisAkun>(`select ${KOLOM} from savira.sesi s join savira.akun a on a.id = s.akun where s.kunci = $1 and s.habis > $2`, [sidik(token), new Date(kini())])
  return rows[0] ?? null
}
/** Token acak hanya ada di kuki siswa; basis data menyimpan sidiknya. */
async function mulaiSesi(req: Request, { db, kini }: AlatDb, id: string, ingat: boolean) {
  const token = randomBytes(32).toString('base64url')
  const lama = ingat ? 30 * SEHARI : 12 * JAM
  await db.query('insert into savira.sesi (kunci, akun, habis) values ($1, $2, $3)', [sidik(token), id, new Date(kini() + lama)])
  return pasangKue(req, namaKue(req), token, ingat ? lama / 1000 : undefined, '/')
}
const denganKue = (r: Response, ...kuki: string[]) => {
  for (const k of kuki) r.headers.append('set-cookie', k)
  return r
}

// ---------------------------------------------------------------- Coba tanpa akun
const KUE_TAMU = 'savira_tamu'
async function tamu(req: Request, { db, kini }: AlatDb): Promise<Tamu | null> {
  const token = kue(req, KUE_TAMU)
  if (!token) return null
  const { rows } = await db.query<{ modul: string; mulai: Date }>('select modul, mulai from savira.tamu where kunci = $1', [sidik(token)])
  return rows[0] ? { modul: rows[0].modul, sisa: Math.max(0, rows[0].mulai.getTime() + LAMA_COBA - kini()) } : null
}

/** Yang sudah lewat dibuang sambil jalan, setiap ada yang masuk. Lamanya sama dengan yang dijanjikan di halaman Privasi. */
async function bersihkan({ db, kini }: AlatDb) {
  const sejak = (hari: number) => [new Date(kini() - hari * SEHARI)]
  await db.query('delete from savira.sesi where habis < $1', sejak(0))
  await db.query('delete from savira.batas where habis < $1', sejak(0))
  await db.query('delete from savira.tamu where mulai < $1', sejak(400))
  await db.query('delete from savira.laporan where waktu < $1', sejak(180))
}

// ---------------------------------------------------------------- Jalur
const teks = (x: unknown, maks = 200) => (typeof x === 'string' && x.length <= maks ? x : '')
const penuh = (tunggu: number) => json(429, { alasan: 'batas', tunggu }, { 'retry-after': String(tunggu) })

/** GET /api/akun: siapa yang masuk, dan modul yang dicoba tanpa akun. POST: satu tindakan dalam `aksi`. */
export const akun = denganDb(async (req, alat) => {
  const { db, kini } = alat
  if (req.method === 'GET') {
    const a = await siapa(req, alat)
    return json(200, { akun: a && keluaran(a), tamu: a ? null : await tamu(req, alat) })
  }
  const b = await baca(req, 4000)
  if ('tolak' in b) return b.tolak
  const { isi } = b
  const ip = alamatIp(req)
  const batas = pembatasDb(db)
  const nama = teks(isi.nama, 40).trim()
  const sandi = teks(isi.sandi, PANJANG_SANDI[1])

  switch (isi.aksi) {
    case 'coba': {
      const modul = DAFTAR.find((m) => m.id === isi.modul)?.id
      if (!modul) return json(400, { alasan: 'bentuk' })
      const lama = await tamu(req, alat)
      if (lama) return lama.modul === modul && lama.sisa ? json(200, { tamu: lama }) : json(403, { alasan: 'terpakai', tamu: lama })
      const tunggu = await batas.minta([[`coba:${ip}`, [{ banyak: 300, ms: SEHARI }]]], kini())
      if (tunggu) return penuh(tunggu)
      const token = randomBytes(24).toString('base64url')
      await db.query('insert into savira.tamu (kunci, modul, mulai) values ($1, $2, $3)', [sidik(token), modul, new Date(kini())])
      return denganKue(json(200, { tamu: { modul, sisa: LAMA_COBA } }), pasangKue(req, KUE_TAMU, token, 400 * 86400))
    }

    case 'daftar': {
      const galat = { nama: periksaNama(nama), sandi: periksaSandi(sandi, nama) }
      const kelas = KELAS.find((k) => k === isi.kelas)
      const rupa = RUPA.find((r) => r === isi.rupa)
      if (galat.nama || galat.sandi || !kelas || !rupa || isi.setuju !== true) return json(400, { alasan: 'isian', galat })
      // Satu kelas mendaftar bersamaan dari satu Wi-Fi, jadi batas per alamatnya longgar.
      const tunggu = await batas.minta([[`daftar:${ip}`, [{ banyak: 80, ms: JAM }]], ['daftar', [{ banyak: 3000, ms: SEHARI }]]], kini())
      if (tunggu) return penuh(tunggu)
      const kode = kodeBaru()
      const { rows } = await db.query<BarisAkun>(
        `insert into savira.akun as a (nama, kelas, rupa, sandi, pulih, sejak) values ($1, $2, $3, $4, $5, $6) on conflict (lower(nama)) do nothing returning ${KOLOM}`,
        [nama, kelas, rupa, await kunciSandi(sandi), sidik(polos(kode)), new Date(kini())],
      )
      if (!rows[0]) return json(409, { alasan: 'isian', galat: { nama: 'Nama ini sudah dipakai. Tambahkan angka atau kata lain.' } })
      return denganKue(json(201, { akun: keluaran(rows[0]), kode }), await mulaiSesi(req, alat, rows[0].id, isi.ingat === true))
    }

    case 'masuk': {
      const tunggu = await batas.minta(
        [
          [`masuk:${nama.toLowerCase()}:${ip}`, [{ banyak: 10, ms: 1.5 * MENIT10 }]],
          [`masuk:${nama.toLowerCase()}`, [{ banyak: 60, ms: JAM }]],
          [`masuk-ip:${ip}`, [{ banyak: 300, ms: 1.5 * MENIT10 }]],
        ],
        kini(),
      )
      if (tunggu) return penuh(tunggu)
      const { rows } = await db.query<BarisAkun & { sandi: string }>(`select ${KOLOM}, a.sandi from savira.akun a where lower(a.nama) = lower($1)`, [nama])
      const pas = await cocok(sandi, rows[0]?.sandi ?? TIRUAN)
      if (!rows[0] || !pas) return json(401, { alasan: 'cocok' })
      await bersihkan(alat)
      return denganKue(json(200, { akun: keluaran(rows[0]) }), await mulaiSesi(req, alat, rows[0].id, isi.ingat === true))
    }

    case 'pulihkan': {
      const galat = { sandi: periksaSandi(sandi, nama) }
      if (galat.sandi) return json(400, { alasan: 'isian', galat })
      const tunggu = await batas.minta([[`pulih:${nama.toLowerCase()}`, [{ banyak: 10, ms: JAM }]], [`pulih-ip:${ip}`, [{ banyak: 60, ms: JAM }]]], kini())
      if (tunggu) return penuh(tunggu)
      const kode = kodeBaru()
      // Kode lama langsung hangus, dan semua perangkat yang masih masuk dikeluarkan.
      const { rows } = await db.query<BarisAkun>(
        `with a as (update savira.akun set sandi = $3, pulih = $4 where lower(nama) = lower($1) and pulih = $2 returning *),
        h as (delete from savira.sesi where akun in (select id from a))
        select ${KOLOM} from a`,
        [nama, sidik(polos(teks(isi.kode, 60))), await kunciSandi(sandi), sidik(polos(kode))],
      )
      if (!rows[0]) return json(401, { alasan: 'cocok' })
      return denganKue(json(200, { akun: keluaran(rows[0]), kode }), await mulaiSesi(req, alat, rows[0].id, false))
    }

    case 'keluar': {
      const token = kue(req, namaKue(req))
      if (token) await db.query('delete from savira.sesi where kunci = $1', [sidik(token)])
      return denganKue(json(200, { akun: null }), pasangKue(req, namaKue(req), '', 0, '/'))
    }
  }

  // Sisanya hanya untuk yang sudah masuk, dan hanya mengubah akunnya sendiri.
  const aku = await siapa(req, alat)
  if (!aku) return json(401, { alasan: 'masuk' })

  if (isi.aksi === 'ubah') {
    const baru = nama || aku.nama
    const galat = { nama: periksaNama(baru) }
    if (galat.nama) return json(400, { alasan: 'isian', galat })
    const tunggu = await batas.minta([[`ubah:${aku.id}`, [{ banyak: 40, ms: JAM }]]], kini())
    if (tunggu) return penuh(tunggu)
    const { rows } = await db.query<BarisAkun>(
      `update savira.akun a set nama = $2, kelas = $3, rupa = $4, tampil = $5
      where a.id = $1 and not exists (select 1 from savira.akun b where lower(b.nama) = lower($2) and b.id <> $1) returning ${KOLOM}`,
      [aku.id, baru, KELAS.find((k) => k === isi.kelas) ?? aku.kelas, RUPA.find((r) => r === isi.rupa) ?? aku.rupa, typeof isi.tampil === 'boolean' ? isi.tampil : aku.tampil],
    )
    return rows[0] ? json(200, { akun: keluaran(rows[0]) }) : json(409, { alasan: 'isian', galat: { nama: 'Nama ini sudah dipakai. Tambahkan angka atau kata lain.' } })
  }

  if (isi.aksi === 'sandi' || isi.aksi === 'kode' || isi.aksi === 'hapus') {
    const tunggu = await batas.minta([[`penting:${aku.id}`, [{ banyak: 10, ms: 1.5 * MENIT10 }]]], kini())
    if (tunggu) return penuh(tunggu)
    // Yang sedang masuk belum tentu pemiliknya, misalnya di komputer lab. Kata sandinya ditanya lagi.
    const { rows } = await db.query<{ sandi: string }>('select sandi from savira.akun where id = $1', [aku.id])
    if (!(await cocok(sandi, rows[0].sandi))) return json(401, { alasan: 'cocok', galat: { sandi: 'Kata sandinya belum cocok.' } })
    if (isi.aksi === 'hapus') {
      await db.query('delete from savira.akun where id = $1', [aku.id])
      return denganKue(json(200, { akun: null }), pasangKue(req, namaKue(req), '', 0, '/'))
    }
    if (isi.aksi === 'kode') {
      const kode = kodeBaru()
      await db.query('update savira.akun set pulih = $2 where id = $1', [aku.id, sidik(polos(kode))])
      return json(200, { kode })
    }
    const baru = teks(isi.baru, PANJANG_SANDI[1])
    const galat = { baru: periksaSandi(baru, aku.nama) }
    if (galat.baru) return json(400, { alasan: 'isian', galat })
    await db.query('update savira.akun set sandi = $2 where id = $1', [aku.id, await kunciSandi(baru)])
    await db.query('delete from savira.sesi where akun = $1', [aku.id])
    return denganKue(json(200, { akun: keluaran(aku) }), await mulaiSesi(req, alat, aku.id, isi.ingat === true))
  }
  return json(400, { alasan: 'bentuk' })
})
