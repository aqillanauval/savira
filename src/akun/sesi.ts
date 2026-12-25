import { useSyncExternalStore } from 'react'
import { DAFTAR } from '../modul/daftar.ts'
import { baca, gabung, kunci, milik, saatDisimpan, simpan, type Kemajuan } from '../modul/kemajuan.ts'
import { simpanKelas } from '../vira/obrolan.ts'
import { pangkat, type Akun, type Ringkasan, type Tamu } from './aturan.ts'

/** Siapa yang memakai peramban ini, dan pengiriman kemajuannya ke akun. */
export type Sesi = {
  keadaan: 'muat' | 'siap' | 'gagal'
  /** Selama `muat`, ini akun yang terakhir masuk di sini; server yang memastikannya. */
  akun: Akun | null
  tamu: (Tamu & { habis: number }) | null
  ringkasan: Ringkasan | null
  galat?: string
}

const simpanan = {
  baca<T>(k: string): T | null {
    try {
      return JSON.parse(localStorage.getItem(k) ?? 'null') as T | null
    } catch {
      return null
    }
  },
  tulis(k: string, x: unknown) {
    try {
      if (x === null) localStorage.removeItem(k)
      else localStorage.setItem(k, JSON.stringify(x))
    } catch {
      // Penyimpanan diblokir: berlaku selama halaman ini terbuka saja.
    }
  },
}
const DIINGAT = 'savira:akun'
const ingatan = simpanan.baca<Akun>(DIINGAT)
milik(ingatan?.nama ?? '')

let kini: Sesi = { keadaan: 'muat', akun: ingatan, tamu: null, ringkasan: null }
const pendengar = new Set<() => void>()
function atur(b: Partial<Sesi>) {
  kini = { ...kini, ...b }
  pendengar.forEach((f) => f())
}
const langganan = (f: () => void) => {
  pendengar.add(f)
  return () => void pendengar.delete(f)
}
export const useSesi = () => useSyncExternalStore(langganan, () => kini)
export const sesiKini = () => kini
/** Tanpa akun, hanya modul yang dipilih untuk dicoba yang terbuka, dan hanya sampai waktunya habis. */
export const terkunci = ({ keadaan, akun, tamu }: Sesi, modul: string) => keadaan === 'siap' && !akun && !!tamu && (tamu.modul !== modul || tamu.habis <= Date.now())

function pakai(akun: Akun | null) {
  milik(akun?.nama ?? '')
  simpanan.tulis(DIINGAT, akun)
  if (akun) simpanKelas(akun.kelas)
}

// ---------------------------------------------------------------- Bicara dengan server
export type Jawaban = { ok: boolean; status: number; alasan?: string; tunggu?: number; galat?: Record<string, string | null>; akun?: Akun | null; tamu?: Tamu | null; kode?: string; [k: string]: unknown }
export async function minta(jalur: string, isi?: object, terakhir = false): Promise<Jawaban> {
  try {
    const r = await fetch(jalur, isi && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(isi), keepalive: terakhir })
    const x = (await r.json().catch(() => ({ alasan: 'server' }))) as object
    return { ...x, ok: r.ok, status: r.status }
  } catch {
    return { ok: false, status: 0, alasan: 'jaringan' }
  }
}
/** Kalimat untuk siswa: apa yang terjadi dan apa yang bisa dilakukan. */
export function kalimat({ alasan, tunggu = 60 }: Jawaban): string {
  if (alasan === 'jaringan') return 'Internetnya terputus. Periksa sambunganmu, lalu coba lagi.'
  if (alasan === 'batas') return `Terlalu banyak percobaan. Coba lagi ${tunggu < 90 ? `${tunggu} detik` : `${Math.ceil(tunggu / 60)} menit`} lagi.`
  if (alasan === 'cocok') return 'Nama atau kata sandinya belum cocok.'
  if (alasan === 'masuk') return 'Sesimu sudah berakhir. Masuk lagi untuk melanjutkan.'
  if (alasan === 'tanpa-db') return 'Akun belum bisa dipakai karena basis datanya belum dipasang.'
  return 'Servernya sedang bermasalah. Coba lagi sebentar lagi.'
}

// ---------------------------------------------------------------- Memuat dan menggabungkan
const denganHabis = (t?: Tamu | null) => (t ? { ...t, habis: Date.now() + t.sisa } : null)
let jalan: Promise<void> | null = null
/** Sekali per halaman. Yang gagal boleh diulang. */
export const muatSesi = () => (jalan ??= muat())
export function ulangSesi() {
  jalan = null
  atur({ keadaan: 'muat', galat: undefined })
  return muatSesi()
}
async function muat() {
  const [a, b] = await Promise.all([minta('/api/akun'), kini.akun ? minta('/api/belajar') : null])
  if (!a.ok) {
    jalan = null
    return atur({ keadaan: 'gagal', galat: kalimat(a) })
  }
  const akun = a.akun ?? null
  pakai(akun)
  if (!akun) return atur({ keadaan: 'siap', akun: null, tamu: denganHabis(a.tamu), ringkasan: null })
  const isi = b?.ok ? b : await minta('/api/belajar')
  if (!isi.ok) {
    jalan = null
    return atur({ keadaan: 'gagal', galat: kalimat(isi) })
  }
  satukan(isi.kemajuan as Record<string, Kemajuan>)
  atur({ keadaan: 'siap', akun, tamu: null, ringkasan: isi.ringkasan as Ringkasan })
  void kirimAntre()
}

const KOSONG: Kemajuan = { bagian: {} }
/** Kemajuan dari perangkat lain masuk ke sini, dan yang belum sampai ke server dikirim. */
function satukan(server: Record<string, Kemajuan>) {
  for (const { id } of DAFTAR) {
    const dia = server[id] ?? KOSONG
    const semua = gabung(dia, baca(id))
    if (JSON.stringify(semua) !== JSON.stringify(gabung(dia, KOSONG))) tandai(id)
    else terkirim.set(id, JSON.stringify(semua))
    if (Object.keys(semua.bagian).length || semua.jelajah || semua.uji) simpan(id, semua, false)
  }
}

const kotor = new Set<string>()
const terkirim = new Map<string, string>()
let jeda = 0
function tandai(modul: string) {
  kotor.add(modul)
  clearTimeout(jeda)
  jeda = window.setTimeout(() => void kirimKotor(), 1200)
}
saatDisimpan((modul) => kini.akun && tandai(modul))
async function kirimKotor(terakhir = false) {
  if (!kini.akun) return
  const daftar = [...kotor]
  kotor.clear()
  await Promise.all(
    daftar.map(async (modul) => {
      const k = baca(modul)
      const isi = JSON.stringify(gabung(k, KOSONG))
      if (terkirim.get(modul) === isi) return
      const r = await minta('/api/belajar', { aksi: 'simpan', modul, k }, terakhir)
      if (r.ok) terkirim.set(modul, isi)
      else if (r.status !== 400 && r.status !== 401) {
        kotor.add(modul)
        clearTimeout(jeda)
        jeda = window.setTimeout(() => void kirimKotor(), 15_000)
      }
    }),
  )
}

// ---------------------------------------------------------------- Jawaban yang menghasilkan poin
type Nilai = { aksi: 'jawab'; modul: string; bagian: string; ke: number; pilih: number; petunjuk: boolean } | { aksi: 'ruang'; modul: string; ke: number }
export type KabarPoin = { id: number; dapat: number; naik?: string }
let kabar: KabarPoin | null = null
const pendengarKabar = new Set<() => void>()
export const useKabarPoin = () =>
  useSyncExternalStore(
    (f) => {
      pendengarKabar.add(f)
      return () => void pendengarKabar.delete(f)
    },
    () => kabar,
  )

const antre = () => simpanan.baca<Nilai[]>(kunci('antre')) ?? []
/** Dicatat di peramban dulu, baru dikirim, jadi internet yang putus tidak menghilangkan poin.
 *  Jawaban tamu menunggu di sini sampai ia membuat akun. */
export function nilai(x: Nilai) {
  simpanan.tulis(kunci('antre'), [...antre(), x].slice(-300))
  if (kini.akun) void kirimAntre()
}
let mengirim = false
async function kirimAntre() {
  if (mengirim || !kini.akun) return
  mengirim = true
  try {
    for (let x = antre()[0]; x; x = antre()[0]) {
      const r = await minta('/api/belajar', x)
      if (r.status === 401) return
      if (!r.ok && r.status !== 400 && r.status !== 413) {
        setTimeout(() => void kirimAntre(), (r.tunggu ?? 12) * 1000)
        return
      }
      const sisa = antre().slice(1)
      simpanan.tulis(kunci('antre'), sisa.length ? sisa : null)
      const dapat = Number(r.dapat ?? 0)
      if (dapat) dapatPoin(x.modul, dapat)
    }
  } finally {
    mengirim = false
  }
}
function dapatPoin(modul: string, dapat: number) {
  const r = kini.ringkasan
  if (!r) return
  const lama = pangkat(r.total)
  const baru = pangkat(r.total + dapat)
  atur({ ringkasan: { ...r, total: r.total + dapat, minggu: r.minggu + dapat, modul: { ...r.modul, [modul]: (r.modul[modul] ?? 0) + dapat } } })
  kabar = { id: (kabar?.id ?? 0) + 1, dapat, naik: baru.ke > lama.ke ? baru.kini.nama : undefined }
  pendengarKabar.forEach((f) => f())
}

window.addEventListener('online', () => (void kirimAntre(), void kirimKotor()))
window.addEventListener('pagehide', () => void kirimKotor(true))
// Akun lain masuk di tab sebelah: tab ini tidak boleh terus menulis atas nama yang lama.
const orangLain = () => simpanan.baca<Akun>(DIINGAT)?.nama !== kini.akun?.nama && location.reload()
window.addEventListener('storage', (e) => e.key === DIINGAT && orangLain())
// Begitu juga halaman yang dibuka lagi lewat tombol kembali.
window.addEventListener('pageshow', (e) => e.persisted && orangLain())

// ---------------------------------------------------------------- Tindakan akun
export async function akunkan(aksi: 'daftar' | 'masuk' | 'pulihkan' | 'ubah' | 'sandi' | 'kode' | 'hapus', isi: object): Promise<Jawaban> {
  const lama = kini.akun?.nama
  const r = await minta('/api/akun', { aksi, ...isi })
  if (!r.ok) return r
  if (aksi === 'hapus') lupakan(lama)
  else if (r.akun) {
    // Kemajuan masa coba menjadi milik akun yang baru dibuat. Yang masuk ke akun lama tidak mewarisi kemajuan orang lain.
    const bawaan = aksi === 'daftar' ? titipan() : []
    if (aksi === 'ubah' && lama && lama.toLowerCase() !== r.akun.nama.toLowerCase()) pindahkan(lama, r.akun.nama)
    pakai(r.akun)
    for (const [k, v] of bawaan) simpanan.tulis(kunci(k), v)
    atur({ akun: r.akun, tamu: null })
  }
  return r
}
const RUANG = [...DAFTAR.map((m) => m.id), 'antre']
function titipan() {
  milik('')
  return RUANG.flatMap((k) => {
    const v = simpanan.baca<unknown>(kunci(k))
    simpanan.tulis(kunci(k), null)
    return v ? [[k, v] as const] : []
  })
}
function pindahkan(dari: string, ke: string) {
  for (const k of RUANG) {
    milik(dari)
    const v = simpanan.baca(kunci(k))
    simpanan.tulis(kunci(k), null)
    milik(ke)
    if (v) simpanan.tulis(kunci(k), v)
  }
}
/** Tidak ada yang tertinggal di komputer bersama: kemajuannya sudah ada di server. */
function lupakan(nama?: string) {
  if (nama) {
    milik(nama)
    RUANG.forEach((k) => simpanan.tulis(kunci(k), null))
  }
  try {
    sessionStorage.removeItem('savira:vira')
  } catch {
    // Penyimpanan diblokir.
  }
  pakai(null)
  atur({ akun: null, ringkasan: null })
}
export async function keluar(): Promise<Jawaban> {
  await Promise.race([Promise.all([kirimKotor(), kirimAntre()]), new Promise((r) => setTimeout(r, 3000))])
  const r = await minta('/api/akun', { aksi: 'keluar' })
  if (r.ok) lupakan(kini.akun?.nama)
  return r
}
export async function coba(modul: string): Promise<Jawaban> {
  const r = await minta('/api/akun', { aksi: 'coba', modul })
  if (r.tamu) atur({ tamu: denganHabis(r.tamu) })
  return r
}

/** Alamat tujuan setelah masuk. Hanya halaman situs ini, supaya tautan masuk tidak bisa dipakai melempar siswa ke situs lain. */
export function tujuan(cari = location.search): string | null {
  const ke = new URLSearchParams(cari).get('ke') ?? ''
  return /^\/[a-z0-9-]+\.html(#[a-z0-9-]*)?$/.test(ke) ? ke : null
}
export const denganTujuan = (halaman: '/masuk.html' | '/daftar.html', ke = location.pathname + location.hash) => `${halaman}?ke=${encodeURIComponent(ke)}`
