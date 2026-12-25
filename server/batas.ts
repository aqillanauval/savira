import { createHash } from 'node:crypto'
import type { Db } from './db.ts'

export type Aturan = { banyak: number; ms: number }
type Daftar = [kunci: string, aturan: Aturan[]][]
/** `minta` menjawab null bila boleh, atau banyaknya detik sampai boleh lagi. */
export type Pembatas = { minta: (daftar: Daftar, kini: number) => number | null | Promise<number | null> }

export const sidik = (teks: string) => createHash('sha256').update(teks).digest('base64url')

/** Jendela bergeser di memori satu server. Cadangan saat basis data belum dipasang. */
export function pembatas() {
  const catatan = new Map<string, number[]>()
  let sapu = 0
  return {
    /** Pesan yang ditolak tidak ikut dihitung. */
    minta(daftar: Daftar, kini: number): number | null {
      if (kini - sapu > 6e5) {
        sapu = kini
        for (const [k, w] of catatan) if (kini - w.at(-1)! > 864e5) catatan.delete(k)
      }
      let tunggu = 0
      for (const [k, aturan] of daftar)
        for (const { banyak, ms } of aturan) {
          const w = (catatan.get(k) ?? []).filter((t) => kini - t < ms)
          if (w.length >= banyak) tunggu = Math.max(tunggu, w[w.length - banyak] + ms - kini)
        }
      if (tunggu) return Math.ceil(tunggu / 1000)
      for (const [k] of daftar) catatan.set(k, [...(catatan.get(k) ?? []).filter((t) => kini - t < 864e5), kini])
      return null
    },
  }
}

/** Jendela tetap di basis data, jadi hitungannya sama di semua server. Kuncinya disimpan sebagai sidik, tanpa alamat IP. */
export const pembatasDb = (db: Db): Pembatas => ({
  async minta(daftar, kini) {
    const baris = daftar.flatMap(([k, aturan]) => aturan.map((a) => ({ kunci: sidik(`${k}/${a.ms}`), banyak: a.banyak, habis: new Date(kini + a.ms) })))
    const { rows } = await db.query<{ sampai: Date | null }>(
      `with m as (select * from unnest($1::text[], $2::int[], $3::timestamptz[]) as t(kunci, banyak, habis)),
      n as (
        insert into savira.batas as b (kunci, n, habis) select kunci, 1, habis from m order by kunci
        on conflict (kunci) do update set n = case when b.habis <= $4 then 1 else b.n + 1 end, habis = case when b.habis <= $4 then excluded.habis else b.habis end
        returning kunci, n, habis
      )
      select max(n.habis) as sampai from n join m using (kunci) where n.n > m.banyak`,
      [baris.map((b) => b.kunci), baris.map((b) => b.banyak), baris.map((b) => b.habis), new Date(kini)],
    )
    return rows[0].sampai ? Math.max(1, Math.ceil((rows[0].sampai.getTime() - kini) / 1000)) : null
  },
})

export const MENIT10 = 6e5
export const JAM = 36e5
export const SEHARI = 864e5
