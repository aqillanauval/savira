import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../design/tokens.css'
import '../../../beranda/bagian.css'
import '../../../beranda/selam.css'
import '../../modul.css'
import '../../jelajah/jelajah.css'
import type { Permainan } from '../../jelajah/ruang.ts'
import { Jelajah } from '../../jelajah/Jelajah.tsx'
import { RUANG } from './aturan.ts'
import { Rak } from './Rak.tsx'

const permainan: Permainan = {
  modul: 'gelombang-elektromagnetik',
  judul: 'Kapal Tujuh Gelombang',
  cerita: 'Badai memutus semua kabar dari Pulau Lentera, dan mercusuarnya padam. Kamu juru gelombang di kapal penolong: pakai radio, radar, kamera panas, sampai sinar gamma untuk menemukan pulau itu dan menyalakan cahayanya lagi.',
  mulai: 'Naik ke kapal',
  tanya: ['Kenapa gelombang radio tidak butuh kabel?', 'Bagaimana radar mengukur jarak?', 'Kenapa sinar-X mengion, tetapi sinyal ponsel tidak?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Pulau Lentera bersinar lagi',
    teks: 'Semua alat di kapalmu memakai satu jenis gelombang yang sama. Yang membedakan hanya panjang gelombangnya: yang panjang membawa kabar, yang pendek menembus tubuh dan baja.',
    tombol: 'Dalami spektrumnya',
    bagian: 'spektrum',
    ingat: 'suar',
    ulang: 'Ingat tugas tiap gelombang lewat tanganmu',
  },
  Tambahan: Rak,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
