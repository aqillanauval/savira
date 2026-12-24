/** Kerangka ruang kerja, diisi aturan modul ini. */
import { kerjaUntuk, type Keadaan } from '../../jelajah/kerangka.ts'
import { ruangIsi } from './aturan.ts'

export * from '../../jelajah/kerangka.ts'
export const buatKerja = kerjaUntuk(ruangIsi)

/** Ulangan ke berapa yang diperlihatkan di langkah `id`. Hasil yang baru selesai ditahan sebentar sebelum berganti. */
export function buatTunda(k: Keadaan, id: string, kali: number, lama: number) {
  let [lihat, sisa] = [0, 0]
  return {
    sibuk: () => sisa > 0,
    detak(nyata: number) {
      const n = k.lewat(id) ? kali - 1 : k.langkah === id ? k.sudah : 0
      if (n === lihat) return lihat
      if (k.mulai) return (lihat = n)
      if (sisa <= 0) sisa = lama
      else if ((sisa -= nyata) <= 0) [sisa, lihat] = [0, n]
      return lihat
    },
  }
}
