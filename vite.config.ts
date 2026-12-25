import react from '@vitejs/plugin-react'
import { mkdirSync, readdirSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import { akun } from './server/akun.ts'
import { belajar, peringkat } from './server/belajar.ts'
import { pakaiDb } from './server/db.ts'
import { catatUji, laporVira, tanyaVira } from './server/vira.ts'
import vercel from './vercel.json' with { type: 'json' }

const RUTE: Record<string, (req: Request) => Promise<Response>> = { '/api/vira': tanyaVira, '/api/uji': catatUji, '/api/lapor': laporVira, '/api/akun': akun, '/api/belajar': belajar, '/api/peringkat': peringkat }

/** Tanpa DATABASE_URL, akun di komputer ini disimpan oleh Postgres kecil di folder .data. Tidak pernah ikut ke Vercel. */
const dbLokal = (nama: string) =>
  pakaiDb(async () => {
    const { PGlite } = await import('@electric-sql/pglite')
    mkdirSync('.data', { recursive: true })
    const d = new PGlite(process.env.SAVIRA_DATA ?? `.data/${nama}`)
    return { query: async <T>(sql: string, nilai?: unknown[]) => (nilai ? await d.query<T>(sql, nilai) : { rows: (await d.exec(sql)).at(-1)!.rows as T[] }) }
  })

/** Menjalankan fungsi di folder api/ saat `npm run dev` dan `npm run preview`, seperti yang dilakukan Vercel. */
function api(): Plugin {
  const jawab = async (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const rute = RUTE[req.url!.split('?')[0]]
    if (!rute) return next()
    const putus = new AbortController()
    res.on('close', () => putus.abort())
    const r = await rute(
      new Request(`http://${req.headers.host}${req.url}`, {
        method: req.method,
        headers: Object.entries(req.headers).flatMap(([k, v]): [string, string][] => (typeof v === 'string' ? [[k, v]] : [])),
        signal: putus.signal,
        ...(req.method === 'POST' && { body: Readable.toWeb(req) as ReadableStream, duplex: 'half' as const }),
      }),
    )
    // Kuki tidak boleh digabung menjadi satu baris.
    res.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(r.headers.getSetCookie().length && { 'set-cookie': r.headers.getSetCookie() }) })
    if (r.body) await pipeline(Readable.fromWeb(r.body as ReadableStream), res).catch(() => {})
    else res.end()
  }
  const pasang = (s: { middlewares: Connect.Server }) => void s.middlewares.use((req, res, next) => void jawab(req, res, next).catch(next))
  return {
    name: 'savira-api',
    // Pratinjau tautan butuh alamat lengkap. Vercel memberi alamatnya saat membangun situs.
    transformIndexHtml: (html) => html.replaceAll('%ASAL%', process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''),
    // Kunci hanya masuk ke proses server ini. Vite tidak pernah menaruhnya di kode peramban.
    config: (_, { mode }) => void Object.assign(process.env, loadEnv(mode, process.cwd(), ['GEMINI_', 'VIRA_', 'DATABASE_'])),
    configureServer: (s) => (dbLokal('dev'), pasang(s)),
    configurePreviewServer: (s) => (dbLokal('pratinjau'), pasang(s)),
  }
}

export default defineConfig({
  // Alamat yang tidak dikenal dijawab 404, bukan halaman depan.
  appType: 'mpa',
  plugins: [react(), api()],
  // Hasil build diuji dengan kepala keamanan yang sama seperti di Vercel.
  preview: { headers: Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value])) },
  // Semua halaman di folder utama ikut dibangun, kecuali dua halaman contoh untuk pengembang. Halaman baru jadi tidak bisa terlewat.
  build: { rolldownOptions: { input: readdirSync(import.meta.dirname).filter((f) => f.endsWith('.html') && !['gaya.html', 'spike-gestur.html'].includes(f)) } },
})
