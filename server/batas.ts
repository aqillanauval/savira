/** Batas pesan dalam jendela waktu bergeser.
 *  shortcut: hitungannya ada di memori satu instans server dan hilang saat instansnya berganti;
 *  pindahkan ke basis data begitu fase akun dimulai. */
export type Aturan = { banyak: number; ms: number }

export function pembatas() {
  const catatan = new Map<string, number[]>()
  let sapu = 0
  return {
    /** Null bila boleh, atau banyaknya detik sampai boleh lagi. Pesan yang ditolak tidak ikut dihitung. */
    minta(daftar: [kunci: string, aturan: Aturan[]][], kini: number): number | null {
      if (kini - sapu > 6e5) {
        sapu = kini
        for (const [k, w] of catatan) if (kini - w.at(-1)! > 864e5) catatan.delete(k)
      }
      let tunggu = 0
      for (const [k, aturan] of daftar)
        for (const { banyak, ms } of aturan) {
          const w = (catatan.get(k) ?? []).filter((t) => kini - t < ms)
          if (w.length >= banyak) tunggu = Math.max(tunggu, w[w.length - banyak] + ms - kini)
        }
      if (tunggu) return Math.ceil(tunggu / 1000)
      for (const [k] of daftar) catatan.set(k, [...(catatan.get(k) ?? []).filter((t) => kini - t < 864e5), kini])
      return null
    },
  }
}

export const MENIT10 = 6e5
export const SEHARI = 864e5
