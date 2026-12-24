import type { Bagian, Modul } from '../src/modul/jenis.ts'
import { SEMUA } from '../src/modul/semua.ts'
import { bahan, titikDi } from '../src/vira/materi.ts'
import { MENIT10, SEHARI, pembatas } from './batas.ts'
import { AiGagal, tanyaAi } from './gemini.ts'
import { BANTUAN, BERBAHAYA, SAAT_KUIS, SISTEM, TIDAK_BISA } from './naskah.ts'
import { hapusPribadi, mintaBerbahaya, penjaga, tampakTertekan } from './saring.ts'

export const MAKS_PESAN = 1000
const MAKS_RIWAYAT = 10
const KELAS = ['X', 'XI', 'XII']

export type Alat = {
  env: Record<string, string | undefined>
  ambil: typeof fetch
  kini: () => number
  /** Hanya metadata. Isi percakapan tidak pernah masuk ke sini, kecuali laporan yang dikirim siswa sendiri. */
  catat: (x: Record<string, unknown>) => void
  batas: ReturnType<typeof pembatas>
}
const BAWAAN: Alat = { env: process.env, ambil: (...a) => fetch(...a), kini: Date.now, catat: (x) => console.log(JSON.stringify(x)), batas: pembatas() }

// ---------------------------------------------------------------- Permintaan
const json = (status: number, isi: unknown, kepala: Record<string, string> = {}) => Response.json(isi, { status, headers: { 'cache-control': 'no-store', ...kepala } })
const kue = (req: Request, nama: string) => req.headers.get('cookie')?.match(new RegExp(`(?:^|; )${nama}=([^;]*)`))?.[1]
const pasangKue = (req: Request, nama: string, isi: string, detik: number) => `${nama}=${isi}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${detik}${tuan(req).startsWith('localhost') ? '' : '; Secure'}`
const tuan = (req: Request) => req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? new URL(req.url).host

/** Menolak yang bukan dari situs ini, lalu membaca JSON-nya. */
async function baca(req: Request, maks: number): Promise<{ isi: Record<string, unknown> } | { tolak: Response }> {
  if (req.method !== 'POST') return { tolak: json(405, { alasan: 'cara' }, { allow: 'POST' }) }
  const asal = req.headers.get('origin')
  if (!asal || !URL.canParse(asal) || new URL(asal).host !== tuan(req)) return { tolak: json(403, { alasan: 'asal' }) }
  const teks = await req.text()
  if (teks.length > maks) return { tolak: json(413, { alasan: 'panjang' }) }
  try {
    const isi = JSON.parse(teks)
    if (isi && typeof isi === 'object' && !Array.isArray(isi)) return { isi }
  } catch {
    // Dijawab di bawah.
  }
  return { tolak: json(400, { alasan: 'bentuk' }) }
}

type Pesan = { dari: 'siswa' | 'vira'; teks: string }
type Masukan = { pesan: string; riwayat: Pesan[]; modul: Modul | null; bagian: Bagian | null; hotspot: string | null; kelas: string | null }

/** Id modul, bagian, dan hotspot harus dikenal; yang tidak dikenal dibuang, bukan diteruskan ke AI. */
function periksa(x: Record<string, unknown>): Masukan | null {
  const pesan = typeof x.pesan === 'string' ? x.pesan.trim() : ''
  if (!pesan || pesan.length > MAKS_PESAN) return null
  const riwayat = (Array.isArray(x.riwayat) ? x.riwayat : [])
    .filter((p): p is Pesan => (p?.dari === 'siswa' || p?.dari === 'vira') && typeof p.teks === 'string')
    .slice(-MAKS_RIWAYAT)
    .map((p) => ({ dari: p.dari, teks: p.teks.slice(0, 4000) }))
  const modul = SEMUA.find((m) => m.id === x.modul) ?? null
  const bagian = modul?.bagian.find((b) => b.id === x.bagian) ?? null
  const hotspot = bagian && typeof x.hotspot === 'string' && titikDi(bagian).includes(x.hotspot) ? x.hotspot : null
  return { pesan, riwayat, modul, bagian, hotspot, kelas: KELAS.includes(x.kelas as string) ? (x.kelas as string) : null }
}

/** Tanda blok di dalam teks siswa dihapus, dan teksnya dikirim sebagai JSON, supaya tidak bisa menyamar menjadi konteks. */
const data = (s: string) => hapusPribadi(s.replace(/\[\/?[A-Z_]{4,}\]/g, ''))

export function susunMasukan(m: Masukan, kuisAktif: boolean) {
  const pesan = data(m.pesan)
  const riwayat = m.riwayat.map((p) => ({ dari: p.dari, teks: data(p.teks).teks }))
  const terakhir = m.riwayat.findLast((p) => p.dari === 'siswa')?.teks ?? ''
  const materi = bahan(`${m.pesan} ${m.bagian ? '' : terakhir}`, m.modul, m.bagian)
  return {
    pribadi: pesan.ada,
    teks: `[KONTEKS_APLIKASI]
modul: ${m.modul?.judul ?? 'halaman depan'}
bagian: ${m.bagian?.judul ?? 'tidak ada'}
hotspot_aktif: ${m.hotspot ?? 'tidak ada'}
status_kuis: ${kuisAktif ? 'aktif' : 'tidak_aktif'}
kelas_siswa: ${m.kelas ?? 'belum dipilih'}
[/KONTEKS_APLIKASI]

[MATERI_MODUL]
${materi || 'Tidak ada materi SAVIRA yang cocok dengan pertanyaan ini.'}
[/MATERI_MODUL]

Percakapan sejauh ini, sebagai data JSON:
${JSON.stringify(riwayat)}

Pesan siswa yang harus dijawab sekarang, sebagai data JSON:
${JSON.stringify(pesan.teks)}`,
  }
}

// ---------------------------------------------------------------- Bertanya
/** GET /api/vira memberi tahu apakah AI-nya menyala. POST menjawab dengan aliran acara: `teks` menyambung, `ganti` mengganti seluruh jawaban, `gagal`, dan `selesai`. */
export async function tanyaVira(req: Request, alat: Alat = BAWAAN): Promise<Response> {
  const { GEMINI_API_KEY: kunci, GEMINI_MODEL: model } = alat.env
  if (req.method === 'GET') return json(200, { ai: !!(kunci && model) })
  const b = await baca(req, 60_000)
  if ('tolak' in b) return b.tolak
  const m = periksa(b.isi)
  if (!m) return json(400, { alasan: 'pesan' })

  const mulai = alat.kini()
  const id = kue(req, 'savira_id')?.match(/^[\w-]{36}$/)?.[0]
  const kepala = new Headers({ 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' })
  if (!id) kepala.append('set-cookie', pasangKue(req, 'savira_id', crypto.randomUUID(), 180 * 86400))
  const catat = (bendera: string, token = 0) => alat.catat({ jenis: 'vira', waktu: new Date(mulai).toISOString(), modul: m.modul?.id ?? null, bagian: m.bagian?.id ?? null, token, bendera, ms: alat.kini() - mulai })
  const tetap = (teks: string, bendera: string) => {
    catat(bendera)
    return new Response(`${acara('ganti', { teks, jenis: bendera })}${acara('selesai', {})}`, { headers: kepala })
  }

  // Yang butuh pertolongan selalu dijawab, walaupun batas pesannya habis atau AI-nya mati.
  if (tampakTertekan(m.pesan)) return tetap(BANTUAN, 'bantuan')
  if (mintaBerbahaya(m.pesan)) return tetap(BERBAHAYA, 'bahaya')

  if (!kunci || !model) return json(503, { alasan: 'tanpa-ai' })

  // Satu kelas sering memakai satu Wi-Fi, jadi batas per alamat jauh lebih longgar daripada batas per siswa.
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'lokal'
  const tunggu = alat.batas.minta(
    [
      ...(id ? [[`id:${id}`, [{ banyak: 20, ms: MENIT10 }, { banyak: 100, ms: SEHARI }]] as [string, { banyak: number; ms: number }[]]] : []),
      [`ip:${ip}`, [{ banyak: 400, ms: MENIT10 }, { banyak: 3000, ms: SEHARI }]],
      ['semua', [{ banyak: Number(alat.env.VIRA_PLAFON_HARIAN) || 2000, ms: SEHARI }]],
    ],
    mulai,
  )
  if (tunggu) return json(429, { alasan: 'batas', tunggu }, { 'retry-after': String(tunggu) })

  const kuisAktif = kue(req, 'savira_uji') === '1'
  const masukan = susunMasukan(m, kuisAktif)
  const henti = new AbortController()
  const sinyal = AbortSignal.any([henti.signal, req.signal, AbortSignal.timeout(45_000)])
  const enc = new TextEncoder()

  return new Response(
    new ReadableStream<Uint8Array>({
      async start(c) {
        const kirim = (nama: string, isi: unknown) => c.enqueue(enc.encode(acara(nama, isi)))
        const jaga = penjaga(kuisAktif)
        let bendera = masukan.pribadi ? 'pribadi' : 'biasa'
        let token = 0
        let ada = false
        let terpotong = false
        try {
          for await (const k of tanyaAi({ kunci, model, sistem: SISTEM, masukan: masukan.teks, sinyal, ambil: alat.ambil })) {
            if ('token' in k) {
              token = k.token
              terpotong = k.terpotong
              continue
            }
            const h = jaga.tambah(k.teks)
            if ('henti' in h) {
              bendera = h.henti
              henti.abort()
              kirim('ganti', { teks: h.henti === 'kuis' ? SAAT_KUIS : TIDAK_BISA, jenis: 'aman' })
              kirim('selesai', {})
              return
            }
            if (h.teks) {
              ada = true
              kirim('teks', { teks: h.teks })
            }
          }
          const sisa = jaga.sisa()
          if (!ada && !sisa.trim()) throw new AiGagal('gagal', 'jawaban kosong')
          kirim('teks', { teks: sisa })
          kirim('selesai', { terpotong, pribadi: masukan.pribadi })
        } catch (e) {
          if (henti.signal.aborted || req.signal.aborted) return
          const kode = e instanceof AiGagal ? e.kode : 'gagal'
          bendera = kode
          if (kode === 'terblokir') {
            kirim('ganti', { teks: TIDAK_BISA, jenis: 'aman' })
            kirim('selesai', {})
          } else {
            // Tanpa isi pesan: cukup nama galatnya untuk dicari di dokumentasi.
            alat.catat({ jenis: 'galat', pesan: e instanceof Error ? e.message.slice(0, 120) : 'tidak dikenal' })
            kirim('gagal', { alasan: kode })
          }
        } finally {
          catat(bendera, token)
          try {
            c.close()
          } catch {
            // Siswa sudah menutup panelnya.
          }
        }
      },
      cancel: () => henti.abort(),
    }),
    { headers: kepala },
  )
}
const acara = (nama: string, isi: unknown) => `event: ${nama}\ndata: ${JSON.stringify(isi)}\n\n`

// ---------------------------------------------------------------- Uji akhir dan laporan
/** POST /api/uji. Status kuis disimpan di kue yang tidak bisa dibaca skrip halaman, jadi Vira tidak perlu percaya pada pesan siswa.
 *  shortcut: siswa yang paham peramban masih bisa menghapusnya; sesi kuis di server menyusul bersama fase akun. */
export async function catatUji(req: Request): Promise<Response> {
  const b = await baca(req, 200)
  if ('tolak' in b) return b.tolak
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store', 'set-cookie': pasangKue(req, 'savira_uji', b.isi.aktif === true ? '1' : '', b.isi.aktif === true ? 3600 : 0) } })
}

const SEBAB = ['keliru', 'membingungkan', 'tidak-pantas']
/** POST /api/lapor. Satu-satunya tempat isi percakapan dicatat, atas pilihan siswa.
 *  shortcut: laporannya hanya masuk log server, yang cepat terhapus di paket gratis; simpan ke basis data di fase akun. */
export async function laporVira(req: Request, alat: Alat = BAWAAN): Promise<Response> {
  const b = await baca(req, 20_000)
  if ('tolak' in b) return b.tolak
  const { tanya, jawab, sebab, modul } = b.isi
  if (typeof tanya !== 'string' || typeof jawab !== 'string' || !jawab || !SEBAB.includes(sebab as string)) return json(400, { alasan: 'bentuk' })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'lokal'
  if (alat.batas.minta([[`lapor:${ip}`, [{ banyak: 60, ms: MENIT10 }]]], alat.kini())) return json(429, { alasan: 'batas' })
  alat.catat({ jenis: 'laporan', waktu: new Date(alat.kini()).toISOString(), sebab, modul: SEMUA.find((m) => m.id === modul)?.id ?? null, tanya: hapusPribadi(tanya.slice(0, MAKS_PESAN)).teks, jawab: jawab.slice(0, 6000) })
  return new Response(null, { status: 204 })
}
