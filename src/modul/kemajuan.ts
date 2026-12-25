/** Kemajuan belajar. Salinannya di localStorage supaya halaman langsung terbuka; untuk yang punya akun, server menyimpan gabungan semua perangkatnya. */
export type Catatan = {
  tebak?: number
  /** Percobaannya selesai: tingkat Kenal. */
  coba?: boolean
  susun?: boolean
  /** Soal berbeda yang dijawab benar pada kesempatan pertama tanpa petunjuk. */
  benar?: string[]
  /** Saat mencapai tingkat Paham, dalam milidetik. */
  paham?: number
  kuat?: boolean
}
export type Kemajuan = { bagian: Record<string, Catatan>; uji?: { benar: number; dari: number }; /** Ruang yang selesai dan bagian yang ditemukan di permainan jelajah. */ jelajah?: { ruang: string[]; temuan: string[] } }

export const TINGKAT = ['Belum menyala', 'Kenal', 'Paham', 'Kuat'] as const
const JEDA = 3 * 864e5

/** Aturan lampu di docs/konsep.md 3.2. */
export const tingkat = (c: Catatan = {}): 0 | 1 | 2 | 3 => (c.kuat ? 3 : c.paham ? 2 : c.coba ? 1 : 0)

/** `tepat`: benar pada kesempatan pertama dan tanpa petunjuk. */
export function catatJawaban(c: Catatan, soal: string, tepat: boolean, kini: number): Catatan {
  if (!tepat) return c
  if (c.paham) return kini - c.paham >= JEDA ? { ...c, kuat: true } : c
  const benar = [...new Set([...(c.benar ?? []), soal])]
  return { ...c, benar, ...(benar.length >= 2 && { paham: kini }) }
}

let pemilik = ''
/** Tiap akun punya tempat sendiri, jadi kemajuan dua siswa di komputer yang sama tidak tercampur. Kosong berarti tamu. */
export const milik = (nama: string) => void (pemilik = nama && `@${nama.toLowerCase()}:`)
export const kunci = (modul: string) => `savira:${pemilik}${modul}`

const satukan = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])]
const terkecil = (a?: number, b?: number) => (a && b ? Math.min(a, b) : (a ?? b))
/** Gabungan dua catatan: yang sudah dicapai di salah satunya tidak pernah hilang. */
export function gabung(a: Kemajuan, b: Kemajuan): Kemajuan {
  const bagian: Kemajuan['bagian'] = {}
  for (const id of satukan(Object.keys(a.bagian), Object.keys(b.bagian))) {
    const x = a.bagian[id] ?? {}
    const y = b.bagian[id] ?? {}
    const c: Catatan = { tebak: x.tebak ?? y.tebak, coba: x.coba || y.coba, susun: x.susun || y.susun, benar: satukan(x.benar, y.benar), paham: terkecil(x.paham, y.paham), kuat: x.kuat || y.kuat }
    bagian[id] = JSON.parse(JSON.stringify(c))
  }
  const uji = a.uji && b.uji ? (b.uji.benar > a.uji.benar ? b.uji : a.uji) : (a.uji ?? b.uji)
  const jelajah = (a.jelajah || b.jelajah) && { ruang: satukan(a.jelajah?.ruang, b.jelajah?.ruang), temuan: satukan(a.jelajah?.temuan, b.jelajah?.temuan) }
  return { bagian, ...(uji && { uji }), ...(jelajah && { jelajah }) }
}

export function baca(modul: string): Kemajuan {
  try {
    const x = JSON.parse(localStorage.getItem(kunci(modul)) ?? '')
    if (x && typeof x.bagian === 'object' && x.bagian) return x
  } catch {
    // Belum ada, rusak, atau penyimpanan diblokir: mulai dari awal.
  }
  return { bagian: {} }
}

let pendengar: ((modul: string) => void) | null = null
/** Dipanggil tiap kali kemajuan berubah, untuk mengirimnya ke akun. */
export const saatDisimpan = (f: typeof pendengar) => void (pendengar = f)
/** `kabari` salah untuk salinan yang datang dari akunnya sendiri. */
export function simpan(modul: string, k: Kemajuan, kabari = true) {
  if (kabari) pendengar?.(modul)
  try {
    localStorage.setItem(kunci(modul), JSON.stringify(k))
  } catch {
    // Mode privat: kemajuan hanya bertahan selama halaman ini terbuka.
  }
}

/** Banyaknya lampu yang menyala penuh di sebuah modul. */
export const nyala = (k: Kemajuan) => Object.values(k.bagian).filter((c) => tingkat(c) >= 2).length

type Diikuti = { id: string; judul: string; bagian: { id: string; judul: string }[]; k: Kemajuan }
/** Tempat melanjutkan belajar: modul yang sudah dimulai dan paling dekat ke selesai. Null kalau belum ada yang dimulai atau semuanya sudah beres. */
export function lanjutkan(modul: Diikuti[]): { judul: string; alamat: string } | null {
  const belum = modul.filter((m) => Object.keys(m.k.bagian).length && (nyala(m.k) < m.bagian.length || !m.k.uji))
  const m = belum.sort((a, b) => nyala(b.k) - nyala(a.k))[0]
  if (!m) return null
  const b = m.bagian.find((x) => tingkat(m.k.bagian[x.id]) < 2)
  return { judul: b?.judul ?? `Uji akhir ${m.judul}`, alamat: `/${m.id}.html#${b?.id ?? 'uji'}` }
}

/** Mengacak dengan urutan yang selalu sama, dan tidak pernah kebetulan sudah benar. */
export function acak<T>(asal: readonly T[], benih: number): T[] {
  const a = [...asal]
  let s = benih + 1
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.some((x, i) => x !== asal[i]) ? a : [...a.slice(1), a[0]]
}
