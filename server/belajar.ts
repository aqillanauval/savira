import { KELAS, MAPEL, POIN, awalMinggu, modulMapel, tanggal, type Akun, type Mapel, type Pemain, type Papan, type Ringkasan } from '../src/akun/aturan.ts'
import type { Modul } from '../src/modul/jenis.ts'
import { gabung, type Catatan, type Kemajuan } from '../src/modul/kemajuan.ts'
import { SEMUA } from '../src/modul/semua.ts'
import { denganDb, siapa } from './akun.ts'
import { JAM, MENIT10, pembatasDb } from './batas.ts'
import { baca, json } from './http.ts'

// ---------------------------------------------------------------- Kemajuan
const obyek = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {})
const bulat = (x: unknown, maks: number) => (Number.isInteger(x) && (x as number) >= 0 && (x as number) <= maks ? (x as number) : undefined)
const daftar = (x: unknown, pola: RegExp, maks: number) => (Array.isArray(x) ? [...new Set(x.filter((t): t is string => typeof t === 'string' && pola.test(t)))].slice(0, maks) : [])

/** Hanya bidang yang dikenal yang disimpan, jadi akun tidak bisa dipakai menitipkan data lain. */
export function rapikan(m: Modul, x: unknown, kini: number): Kemajuan {
  const k = obyek(x)
  const bagian: Kemajuan['bagian'] = {}
  for (const b of m.bagian) {
    const c = obyek(obyek(k.bagian)[b.id])
    const bersih: Catatan = {
      tebak: bulat(c.tebak, b.tebak.opsi.length - 1),
      coba: c.coba === true || undefined,
      susun: c.susun === true || undefined,
      benar: daftar(c.benar, /^b\d{1,2}$/, b.soal.length),
      paham: bulat(c.paham, kini),
      kuat: c.kuat === true || undefined,
    }
    if (Object.keys(c).length) bagian[b.id] = bersih
  }
  const uji = obyek(k.uji)
  const benar = bulat(uji.benar, m.uji.length)
  const j = obyek(k.jelajah)
  return {
    bagian,
    ...(benar !== undefined && { uji: { benar, dari: m.uji.length } }),
    ...(k.jelajah !== undefined && m.jelajah && { jelajah: { ruang: daftar(j.ruang, /^[a-z-]{2,20}$/, m.jelajah.ruang), temuan: daftar(j.temuan, /^[\w-]{1,40}$/, 80) } }),
  }
}

/** GET /api/belajar: semua kemajuan dan rincian poin. POST: menyimpan kemajuan, atau menilai satu jawaban atau ruang permainan. */
export const belajar = denganDb(async (req, alat) => {
  const { db, kini } = alat
  const waktu = kini()
  const aku = await siapa(req, alat)
  if (!aku) return json(401, { alasan: 'masuk' })

  if (req.method === 'GET') {
    const { rows: isi } = await db.query<{ modul: string; isi: Kemajuan }>('select modul, isi from savira.kemajuan where akun = $1', [aku.id])
    const { rows } = await db.query<{ modul: string; hari: string; minggu: boolean; poin: number }>(
      `select modul, to_char(pada at time zone 'Asia/Jakarta', 'YYYY-MM-DD') as hari, pada >= $2 as minggu, sum(poin)::int as poin
      from savira.poin where akun = $1 and poin > 0 group by 1, 2, 3`,
      [aku.id, new Date(awalMinggu(waktu))],
    )
    const r: Ringkasan = { total: 0, minggu: 0, mapel: { biologi: 0, fisika: 0, kimia: 0 }, hari: {}, modul: {} }
    const subjek = new Map(MAPEL.flatMap((m) => modulMapel(m).map((id) => [id, m] as const)))
    for (const { modul, hari, minggu, poin } of rows) {
      r.total += poin
      if (minggu) r.minggu += poin
      r.hari[hari] = (r.hari[hari] ?? 0) + poin
      r.modul[modul] = (r.modul[modul] ?? 0) + poin
      const m = subjek.get(modul)
      if (m) r.mapel[m] += poin
    }
    return json(200, { kemajuan: Object.fromEntries(isi.map((x) => [x.modul, x.isi])), ringkasan: r, hariIni: tanggal(waktu) })
  }

  const b = await baca(req, 20_000)
  if ('tolak' in b) return b.tolak
  const { isi } = b
  const m = SEMUA.find((m) => m.id === isi.modul)
  if (!m) return json(400, { alasan: 'bentuk' })
  const batas = pembatasDb(db)

  if (isi.aksi === 'simpan') {
    const tunggu = await batas.minta([[`simpan:${aku.id}`, [{ banyak: 400, ms: MENIT10 }]]], waktu)
    if (tunggu) return json(429, { alasan: 'batas', tunggu })
    const { rows } = await db.query<{ isi: Kemajuan }>('select isi from savira.kemajuan where akun = $1 and modul = $2', [aku.id, m.id])
    const k = gabung(rows[0]?.isi ?? { bagian: {} }, rapikan(m, isi.k, waktu))
    await db.query('insert into savira.kemajuan (akun, modul, isi) values ($1, $2, $3) on conflict (akun, modul) do update set isi = excluded.isi', [aku.id, m.id, JSON.stringify(k)])
    return json(200, { k })
  }

  // Poin tidak pernah dikirim peramban. Server menilai jawabannya sendiri, dan tiap soal atau ruang hanya bernilai sekali.
  let kunci = ''
  let benar = true
  let awal = 0
  const ke = bulat(isi.ke, 99)
  if (isi.aksi === 'jawab') {
    const bagian = m.bagian.find((x) => x.id === isi.bagian)
    const soal = ke === undefined ? undefined : isi.bagian === 'uji' ? m.uji[ke] : bagian?.soal[ke]
    const pilih = bulat(isi.pilih, 9)
    if (!soal || pilih === undefined) return json(400, { alasan: 'bentuk' })
    kunci = `${m.id}/${isi.bagian}/${ke}`
    benar = pilih === soal.benar
    awal = !benar ? 0 : isi.petunjuk === true ? POIN.nanti : isi.bagian === 'uji' ? POIN.uji : POIN.soal
  } else if (isi.aksi === 'ruang' && ke !== undefined && ke < (m.jelajah?.ruang ?? 0)) {
    // shortcut: server tidak melihat permainannya, jadi ruang yang selesai dipercaya. Batas laju di bawah menahan yang mengada-ada.
    kunci = `${m.id}/ruang/${ke}`
    awal = POIN.ruang
  } else return json(400, { alasan: 'bentuk' })

  const tunggu = await batas.minta([[`nilai:${aku.id}`, [{ banyak: 24, ms: 6e4 }, { banyak: 240, ms: JAM }]]], waktu)
  if (tunggu) return json(429, { alasan: 'batas', tunggu })
  const { rows } = await db.query<{ poin: number }>(
    `insert into savira.poin as p (akun, kunci, modul, poin, pada) values ($1, $2, $3, $4, $5)
    on conflict (akun, kunci) do update set poin = $6, pada = excluded.pada where p.poin = 0 and $7::boolean returning p.poin`,
    [aku.id, kunci, m.id, awal, new Date(waktu), POIN.nanti, benar],
  )
  return json(200, { benar, dapat: rows[0]?.poin ?? 0 })
})

// ---------------------------------------------------------------- Papan peringkat
type Baris = { peringkat: number; nama: string; kelas: Akun['kelas']; rupa: Akun['rupa']; poin: number; total: number; aku: boolean; banyak: number } & Record<Mapel, number>
/** GET /api/peringkat?rentang=minggu|semua&mapel=…&kelas=…: 50 besar, ditambah barisku sendiri. Hanya untuk yang sudah masuk. */
export const peringkat = denganDb(async (req, alat) => {
  if (req.method !== 'GET') return json(405, { alasan: 'cara' }, { allow: 'GET' })
  const aku = await siapa(req, alat)
  if (!aku) return json(401, { alasan: 'masuk' })
  const q = new URL(req.url).searchParams
  const mapel = MAPEL.find((m) => m === q.get('mapel'))
  const kelas = KELAS.find((k) => k === q.get('kelas'))
  const { rows } = await alat.db.query<Baris>(
    `with n as (
      select akun, sum(poin) filter (where pada >= $1 and ($2::text[] is null or modul = any($2)))::int as poin, sum(poin)::int as total,
        ${MAPEL.map((m, i) => `coalesce(sum(poin) filter (where modul = any($${i + 5}::text[])), 0)::int as ${m}`).join(', ')}
      from savira.poin group by akun
    ),
    r as (
      select a.nama, a.kelas, a.rupa, n.poin, n.total, ${MAPEL.map((m) => `n.${m}`).join(', ')}, a.id = $4 as aku,
        rank() over (order by n.poin desc)::int as peringkat, count(*) over ()::int as banyak
      from n join savira.akun a on a.id = n.akun where a.tampil and n.poin > 0 and ($3::text is null or a.kelas = $3)
    )
    select * from r where peringkat <= 50 or aku order by peringkat, nama limit 101`,
    [new Date(q.get('rentang') === 'semua' ? 0 : awalMinggu(alat.kini())), mapel ? modulMapel(mapel) : null, kelas ?? null, aku.id, ...MAPEL.map(modulMapel)],
  )
  const pemain = rows.map(({ biologi, fisika, kimia, banyak: _, ...x }): Pemain => ({ ...x, mapel: { biologi, fisika, kimia } }))
  const papan: Papan = { daftar: pemain.filter((p) => p.peringkat <= 50), aku: pemain.find((p) => p.aku) ?? null, banyak: rows[0]?.banyak ?? 0 }
  return json(200, papan)
})
