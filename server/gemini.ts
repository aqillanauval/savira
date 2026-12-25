// Satu-satunya berkas yang tahu bahwa penyedianya Gemini. Untuk berganti penyedia, ganti isi berkas ini.
// Bentuk permintaan dan alirannya mengikuti dokumentasi Interactions API, dibaca 24 Desember 2026.
import { bacaSse } from '../src/vira/sse.ts'

const ALAMAT = 'https://generativelanguage.googleapis.com/v1beta/interactions?alt=sse'
/** Dipakai kalau GEMINI_MODEL tidak diisi, jadi kunci saja sudah cukup. */
export const MODEL_BAWAAN = 'gemini-3.8-flash'
/** Model stabil yang lebih ringan, dipakai hanya saat model utama tidak menjawab. */
export const MODEL_CADANGAN = 'gemini-3.5-flash-lite'
/** Sampai huruf pertama. Lebih lama dari ini, siswa mengira Vira macet. */
const SABAR = 8000
const TERBLOKIR = ['safety', 'jailbreak', 'prohibited_content', 'blocklist']

export class AiGagal extends Error {
  kode: 'terblokir' | 'sibuk' | 'gagal'
  constructor(kode: AiGagal['kode'], pesan: string) {
    super(pesan)
    this.kode = kode
  }
}

export type Permintaan = { kunci: string; model: string; sistem: string; masukan: string; sinyal: AbortSignal; ambil?: typeof fetch }
export type Keluaran = { teks: string } | { token: number; terpotong: boolean }

const dariKode = (kode: unknown, status: number) => new AiGagal(TERBLOKIR.includes(String(kode)) ? 'terblokir' : status === 429 || status === 503 ? 'sibuk' : 'gagal', `Gemini ${status} ${String(kode ?? '')}`)

/** Kalau model utama gagal atau diam sebelum menulis apa pun, pertanyaannya diulang sekali ke model cadangan. */
export async function* tanyaAi(p: Permintaan): AsyncGenerator<Keluaran> {
  for (const [ke, model] of [p.model, MODEL_CADANGAN].entries()) {
    const lambat = new AbortController()
    const jam = setTimeout(() => lambat.abort(new AiGagal('sibuk', `${model} belum menjawab`)), SABAR)
    let mulai = false
    try {
      for await (const k of tanyaSekali({ ...p, model, sinyal: AbortSignal.any([p.sinyal, lambat.signal]) })) {
        if ('teks' in k) {
          mulai = true
          clearTimeout(jam)
        }
        yield k
      }
      return
    } catch (e) {
      if (ke || mulai || p.sinyal.aborted || (e instanceof AiGagal && e.kode === 'terblokir')) throw e
    } finally {
      clearTimeout(jam)
    }
  }
}

async function* tanyaSekali({ kunci, model, sistem, masukan, sinyal, ambil = fetch }: Permintaan): AsyncGenerator<Keluaran> {
  const res = await ambil(ALAMAT, {
    method: 'POST',
    signal: sinyal,
    headers: { 'content-type': 'application/json', 'x-goog-api-key': kunci, 'api-revision': '2026-05-20' },
    body: JSON.stringify({
      model,
      system_instruction: sistem,
      input: masukan,
      stream: true,
      // Bawaannya true: Google menyimpan percakapannya. Di sini tidak perlu, riwayat dikirim ulang dari peramban.
      store: false,
      generation_config: { max_output_tokens: 1500, thinking_level: 'low' },
      // Bawaannya mati. Dua yang terakhir di tingkat sedang, karena tingkat terendah ikut memblokir pertanyaan kimia yang wajar.
      safety_settings: [
        ...['harassment', 'hate_speech', 'sexually_explicit'].map((type) => ({ type, threshold: 'block_low_and_above' })),
        ...['dangerous_content', 'jailbreak'].map((type) => ({ type, threshold: 'block_medium_and_above' })),
      ],
    }),
  })
  if (!res.ok || !res.body) {
    const galat = (await res.json().catch(() => null)) as { error?: { code?: string } } | null
    throw dariKode(galat?.error?.code, res.status)
  }
  for await (const { acara, data } of bacaSse(res.body)) {
    if (data === '[DONE]') return
    const x = JSON.parse(data)
    if (acara === 'error' || x.event_type === 'error') throw dariKode(x.error?.code, Number(x.error?.status) || 500)
    if (x.event_type === 'step.delta' && x.delta?.type === 'text' && x.delta.text) yield { teks: x.delta.text }
    if (x.event_type === 'interaction.completed') yield { token: x.interaction?.usage?.total_tokens ?? 0, terpotong: x.interaction?.status === 'incomplete' }
  }
}
