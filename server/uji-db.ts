import { after } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { SEMUA } from '../src/modul/semua.ts'
import { akun, type AlatDb } from './akun.ts'
import { belajar, peringkat } from './belajar.ts'
import { siapkanTabel, type Db } from './db.ts'

/** Alat bersama untuk tes server. Postgres sungguhan yang berjalan di memori, jadi SQL-nya ikut diuji. */
const pglite = new PGlite()
export const db: Db = { query: async <T>(sql: string, nilai?: unknown[]) => (nilai ? await pglite.query<T>(sql, nilai) : { rows: (await pglite.exec(sql)).at(-1)!.rows as T[] }) }
await siapkanTabel(db)
after(() => pglite.close())

/** Jam tiruan, mulai Rabu pagi WIB. */
export const jam = { kini: Date.parse('2026-12-23T03:00:00Z') }
export const alat: AlatDb = { db, kini: () => jam.kini }
const ASAL = 'http://localhost:5173'

/** Satu peramban: menyimpan kukinya sendiri. */
export function peramban(ip = '10.0.0.1') {
  const kuki = new Map<string, string>()
  const kirim = async (f: typeof akun, jalur: string, isi?: unknown, kepala: Record<string, string> = {}) => {
    const r = await f(
      new Request(ASAL + jalur, {
        method: isi ? 'POST' : 'GET',
        headers: { host: 'localhost:5173', origin: ASAL, cookie: [...kuki].map(([k, v]) => `${k}=${v}`).join('; '), 'x-forwarded-for': ip, ...kepala },
        ...(isi !== undefined && { body: JSON.stringify(isi) }),
      }),
      alat,
    )
    for (const k of r.headers.getSetCookie()) {
      const [, nama, nilai] = k.match(/^([^=]+)=([^;]*)/)!
      if (/Max-Age=0/.test(k)) kuki.delete(nama)
      else kuki.set(nama, nilai)
    }
    const j = (await r.json()) as Record<string, any>
    return { ...j, status: r.status, kepala: r.headers } as Record<string, any> & { status: number; kepala: Headers }
  }
  return {
    kuki,
    akun: (isi?: unknown, kepala?: Record<string, string>) => kirim(akun, '/api/akun', isi, kepala),
    belajar: (isi?: unknown) => kirim(belajar, '/api/belajar', isi),
    papan: (tanya = '') => kirim(peringkat, `/api/peringkat?${tanya}`),
  }
}
export const SANDI = 'pensil hujan kereta'
export const daftar = async (nama: string, lain: object = {}, ip?: string) => {
  const p = peramban(ip)
  const r = await p.akun({ aksi: 'daftar', nama, sandi: SANDI, kelas: 'XI', rupa: 'daun', setuju: true, ingat: true, ...lain })
  return { p, r }
}
export const M = SEMUA.find((m) => m.id === 'kimia-organik')!
const benar = (bagian: string, ke: number) => (bagian === 'uji' ? M.uji[ke] : M.bagian.find((b) => b.id === bagian)!.soal[ke]).benar
export const jawab = (bagian: string, ke: number, geser = 0, petunjuk = false) => ({ aksi: 'jawab', modul: M.id, bagian, ke, pilih: (benar(bagian, ke) + geser) % 4, petunjuk })
