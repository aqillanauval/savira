/** Kemajuan belajar di peranti ini. Belum ada akun, jadi disimpan di localStorage. */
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

const kunci = (modul: string) => `savira:${modul}`

export function baca(modul: string): Kemajuan {
  try {
    const x = JSON.parse(localStorage.getItem(kunci(modul)) ?? '')
    if (x && typeof x.bagian === 'object' && x.bagian) return x
  } catch {
    // Belum ada, rusak, atau penyimpanan diblokir: mulai dari awal.
  }
  return { bagian: {} }
}

export function simpan(modul: string, k: Kemajuan) {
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
