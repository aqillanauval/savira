/** Bagian yang dipakai bersama oleh semua fungsi di folder api/. */
export const json = (status: number, isi: unknown, kepala: Record<string, string> = {}) => Response.json(isi, { status, headers: { 'cache-control': 'no-store', ...kepala } })
export const kue = (req: Request, nama: string) => req.headers.get('cookie')?.match(new RegExp(`(?:^|; )${nama}=([^;]*)`))?.[1]
const tuan = (req: Request) => req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? new URL(req.url).host
export const lokal = (req: Request) => tuan(req).startsWith('localhost')
/** `detik` kosong berarti kukinya hilang saat peramban ditutup. */
export const pasangKue = (req: Request, nama: string, isi: string, detik?: number, jalur = '/api') =>
  `${nama}=${isi}; Path=${jalur}; HttpOnly; SameSite=Lax${detik === undefined ? '' : `; Max-Age=${detik}`}${lokal(req) ? '' : '; Secure'}`
export const alamatIp = (req: Request) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'lokal'

/** Menolak yang bukan dari situs ini, lalu membaca JSON-nya. */
export async function baca(req: Request, maks: number): Promise<{ isi: Record<string, unknown> } | { tolak: Response }> {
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
