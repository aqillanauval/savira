import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import { catatUji, laporVira, tanyaVira } from './server/vira.ts'
import vercel from './vercel.json' with { type: 'json' }

const RUTE: Record<string, (req: Request) => Promise<Response>> = { '/api/vira': tanyaVira, '/api/uji': catatUji, '/api/lapor': laporVira }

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
    res.writeHead(r.status, Object.fromEntries(r.headers))
    if (r.body) await pipeline(Readable.fromWeb(r.body as ReadableStream), res).catch(() => {})
    else res.end()
  }
  const pasang = (s: { middlewares: Connect.Server }) => void s.middlewares.use((req, res, next) => void jawab(req, res, next).catch(next))
  return {
    name: 'savira-api',
    // Pratinjau tautan butuh alamat lengkap. Vercel memberi alamatnya saat membangun situs.
    transformIndexHtml: (html) => html.replaceAll('%ASAL%', process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''),
    // Kunci hanya masuk ke proses server ini. Vite tidak pernah menaruhnya di kode peramban.
    config: (_, { mode }) => void Object.assign(process.env, loadEnv(mode, process.cwd(), ['GEMINI_', 'VIRA_'])),
    configureServer: pasang,
    configurePreviewServer: pasang,
  }
}

export default defineConfig({
  // Alamat yang tidak dikenal dijawab 404, bukan halaman depan.
  appType: 'mpa',
  plugins: [react(), api()],
  // Hasil build diuji dengan kepala keamanan yang sama seperti di Vercel.
  preview: { headers: Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value])) },
  build: { rolldownOptions: { input: ['index.html', 'pembelahan-sel.html', 'jelajah-sel.html', 'induksi-magnet.html', 'nyalakan-kota.html', 'bentuk-molekul.html', 'rakit-molekul.html', 'transpor-membran.html', 'misi-oralit.html', 'sintesis-protein.html', 'pabrik-insulin.html', 'metabolisme.html', 'jejak-energi.html', 'termodinamika.html', 'kereta-es-krim.html', 'medan-listrik.html', 'penjinak-petir.html', 'gelombang-elektromagnetik.html', 'kapal-tujuh-gelombang.html', 'relativitas.html', 'kota-cahaya-lambat.html', 'elektrokimia.html', 'robot-penjaga-penyu.html', 'kimia-organik.html', 'peracik-aroma.html', 'tentang.html', '404.html'] } },
})
