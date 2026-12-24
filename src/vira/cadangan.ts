// Jawaban saat AI tidak tersambung: cuplikan materi SAVIRA sendiri, dengan tautan ke bagiannya.
import { BANTUAN } from '../../server/naskah.ts'
import { tampakTertekan } from '../../server/saring.ts'
import { SEMUA } from '../modul/semua.ts'
import { cari } from './materi.ts'
import type { Konteks } from './obrolan.ts'

export type Cadangan = { teks: string; jenis: 'materi' | 'bantuan'; tautan: { nama: string; alamat: string }[]; lain: string[] }

export function jawabDariMateri(tanya: string, { modul, bagian }: Konteks): Cadangan {
  if (tampakTertekan(tanya)) return { teks: BANTUAN, jenis: 'bantuan', tautan: [], lain: [] }
  const m = SEMUA.find((x) => x.id === modul)
  const b = m?.bagian.find((x) => x.id === bagian)
  const ketemu = cari(tanya, { modul, bagian }, 4)
  const [c, ...lain] = ketemu
  if (c) {
    const asal = SEMUA.find((x) => x.id === c.modul)!
    const di = asal.bagian.find((x) => x.id === c.bagian)
    const judul = c.judul[0].toUpperCase() + c.judul.slice(1)
    return {
      teks: `**${judul}**\n\n${c.isi}`,
      jenis: 'materi',
      tautan: [{ nama: di ? `Buka bagian ${di.judul}` : `Buka daftar istilah ${asal.judul}`, alamat: c.alamat }],
      lain: [...new Set(lain.map((x) => x.judul))].filter((x) => x.toLowerCase() !== c.judul.toLowerCase() && x !== 'Yang sering keliru').slice(0, 3),
    }
  }
  if (m && b) return { teks: `Aku belum menemukan jawabannya di materi. Inti bagian ini:\n\n${b.inti}\n\nCoba sebutkan istilah yang membuatmu bingung.`, jenis: 'materi', tautan: [], lain: Object.keys(m.glosarium).slice(0, 3) }
  return {
    teks: `Materi untuk pertanyaan itu belum ada di SAVIRA. Yang sudah lengkap: ${SEMUA.map((x) => x.judul.toLowerCase()).join(', ')}.\n\nCoba sebutkan istilahnya, misalnya anafase atau fluks magnet, atau tanyakan ke gurumu.`,
    jenis: 'materi',
    tautan: [{ nama: 'Lihat semua topik', alamat: '/#materi' }],
    lain: [],
  }
}
