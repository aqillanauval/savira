import { useSyncExternalStore } from 'react'
import type { Kelas } from '../materi/peta.ts'
import { bacaSse } from './sse.ts'

export type Konteks = { modul?: string; bagian?: string; hotspot?: string }
export type Baris = {
  id: number
  dari: 'siswa' | 'vira'
  teks: string
  /** Siapa atau apa yang menjawab. */
  jenis?: 'ai' | 'materi' | 'bantuan' | 'bahaya' | 'aman'
  /** Kenapa bukan AI yang menjawab. */
  sebab?: string
  tautan?: { nama: string; alamat: string }[]
  lain?: string[]
  terpotong?: boolean
  pribadi?: boolean
}
type Keadaan = { baris: Baris[]; sibuk: boolean; /** Null selama belum diketahui. */ ai: boolean | null }

const KUNCI = 'savira:vira'
const muat = (): Baris[] => {
  try {
    const x = JSON.parse(sessionStorage.getItem(KUNCI) ?? '[]')
    return Array.isArray(x) ? x.filter((b) => typeof b?.teks === 'string' && b.teks) : []
  } catch {
    return []
  }
}
let kini: Keadaan = { baris: muat(), sibuk: false, ai: null }
let henti: AbortController | null = null
const pendengar = new Set<() => void>()
function atur(b: Partial<Keadaan>) {
  kini = { ...kini, ...b }
  pendengar.forEach((f) => f())
  // Obrolan ikut pindah halaman, dan hilang saat tabnya ditutup.
  if (!kini.sibuk)
    try {
      sessionStorage.setItem(KUNCI, JSON.stringify(kini.baris.slice(-30)))
    } catch {
      // Mode privat: obrolan bertahan selama halaman ini terbuka.
    }
}
const langganan = (f: () => void) => {
  pendengar.add(f)
  return () => void pendengar.delete(f)
}
export const useObrolan = () => useSyncExternalStore(langganan, () => kini)

const KELAS = 'savira:kelas'
export const bacaKelas = (): Kelas => {
  try {
    const k = localStorage.getItem(KELAS)
    if (k === 'X' || k === 'XI' || k === 'XII') return k
  } catch {
    // Penyimpanan diblokir.
  }
  return 'XII'
}
export const simpanKelas = (k: Kelas) => {
  try {
    localStorage.setItem(KELAS, k)
  } catch {
    // Pilihannya berlaku sampai halaman ditutup.
  }
}

/** Menanyakan sekali apakah server ini punya AI, supaya siswa tahu siapa yang menjawab sebelum menulis. */
export async function cekAi() {
  if (kini.ai !== null) return
  try {
    const r = await fetch('/api/vira')
    atur({ ai: r.ok && (await r.json()).ai === true })
  } catch {
    atur({ ai: false })
  }
}

const ubah = (id: number, b: Partial<Baris>) => atur({ baris: kini.baris.map((x) => (x.id === id ? { ...x, ...b } : x)) })

export async function tanya(pesan: string, konteks: Konteks, kelas: Kelas) {
  if (kini.sibuk) return
  const riwayat = kini.baris.filter((b) => b.teks).slice(-10).map(({ dari, teks }) => ({ dari, teks }))
  const id = Date.now()
  const pengendali = (henti = new AbortController())
  atur({ sibuk: true, baris: [...kini.baris, { id, dari: 'siswa', teks: pesan }, { id: id + 1, dari: 'vira', teks: '' }] })
  const cadangan = async (sebab?: string) => {
    const { jawabDariMateri } = await import('./cadangan.ts')
    ubah(id + 1, { ...jawabDariMateri(pesan, konteks), sebab })
  }
  // Penulis rumus diambil selagi menunggu jawaban, supaya rumusnya tidak sempat tampil mentah.
  void import('./katex.ts').catch(() => {})
  let teks = ''
  try {
    const r = await fetch('/api/vira', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pesan, riwayat, kelas, ...konteks }), signal: pengendali.signal })
    if (!r.ok || !r.body) {
      const { alasan, tunggu } = await r.json().catch(() => ({}))
      if (alasan === 'tanpa-ai') atur({ ai: false })
      await cadangan(alasan === 'batas' ? `Kamu sudah banyak bertanya. AI bisa dipakai lagi sekitar ${Math.max(1, Math.ceil(tunggu / 60))} menit lagi.` : alasan === 'tanpa-ai' ? undefined : 'AI sedang tidak bisa dihubungi.')
      return
    }
    let gagal: string | null = null
    let selesai = false
    for await (const { acara, data } of bacaSse(r.body)) {
      const x = JSON.parse(data)
      if (acara === 'teks') ubah(id + 1, { teks: (teks += x.teks), jenis: 'ai' })
      if (acara === 'ganti') ubah(id + 1, { teks: (teks = x.teks), jenis: x.jenis })
      if (acara === 'gagal') gagal = x.alasan
      if (acara === 'selesai') {
        selesai = true
        ubah(id + 1, { terpotong: x.terpotong, pribadi: x.pribadi })
      }
    }
    if (gagal || !selesai) {
      if (teks) ubah(id + 1, { terpotong: true })
      else await cadangan(gagal === 'sibuk' ? 'AI sedang ramai.' : 'AI sedang tidak bisa dihubungi.')
    }
  } catch {
    if (teks) ubah(id + 1, { terpotong: true })
    else if (pengendali.signal.aborted) atur({ baris: kini.baris.filter((b) => b.id !== id + 1) })
    else await cadangan('Sambungan ke server terputus.').catch(() => ubah(id + 1, { teks: 'Sambungannya terputus. Periksa internetmu, lalu kirim lagi.', jenis: 'aman' }))
  } finally {
    if (henti === pengendali) atur({ sibuk: false })
  }
}
export const berhenti = () => henti?.abort()
export function hapusObrolan() {
  henti?.abort()
  henti = null
  atur({ baris: [], sibuk: false })
}

export const lapor = (b: Baris, sebab: string, modul?: string) => {
  const i = kini.baris.indexOf(b)
  const tanya = kini.baris.slice(0, i).findLast((x) => x.dari === 'siswa')?.teks ?? ''
  return fetch('/api/lapor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tanya, jawab: b.teks, sebab, modul }) }).then((r) => {
    if (!r.ok) throw new Error(String(r.status))
  })
}

let antre: Promise<unknown> = Promise.resolve()
/** Server yang menyimpan bahwa uji akhir sedang berjalan, lalu melarang Vira membocorkan jawabannya. */
export const catatUji = (aktif: boolean) => {
  antre = antre.then(() => fetch('/api/uji', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ aktif }) }).catch(() => {}))
}

/** Judul bagian menjadi pertanyaan. Judul yang sudah bertanya dipakai apa adanya. */
export const tanyakan = (judul: string) => (judul.endsWith('?') ? judul : `Jelaskan ${judul}`)

// ---------------------------------------------------------------- Membuka panel dari mana saja
export type Ajakan = { hotspot?: string; /** Langsung dikirim. */ pesan?: string }
const pembuka = new Set<(a: Ajakan) => void>()
export const bukaVira = (a: Ajakan = {}) => pembuka.forEach((f) => f(a))
export const saatDibuka = (f: (a: Ajakan) => void) => {
  pembuka.add(f)
  return () => void pembuka.delete(f)
}
