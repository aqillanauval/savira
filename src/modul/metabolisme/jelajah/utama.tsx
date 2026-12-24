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
  modul: 'metabolisme',
  judul: 'Jejak Energi',
  cerita: 'Besok kamu lomba lari estafet, dan tenaganya harus diambil langsung dari matahari. Menyusutlah ke dalam daun padi, tangkap cahayanya, lalu ikuti energinya sampai ke otot kakimu.',
  mulai: 'Masuk ke daun padi',
  tanya: ['Kenapa daun berwarna hijau?', 'Kenapa kita butuh oksigen?', 'Apa bedanya respirasi dan fermentasi?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Kamu sampai di garis akhir',
    teks: 'Cahaya matahari disimpan padi di dalam gula, lalu sel-selmu memindahkannya ke ATP. Sekarang CO₂ dari napasmu siap dipakai padi lagi.',
    tombol: 'Dalami rantai elektron',
    bagian: 'elektron',
    ingat: 'mitokondria',
    ulang: 'Ingat urutan pemecahan glukosa lewat tanganmu',
  },
  Tambahan: Rak,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
