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
  modul: 'termodinamika',
  judul: 'Kereta Es Krim',
  cerita: 'Desa di puncak gunung menunggu es krim, dan satu-satunya kendaraan yang bisa menanjak adalah kereta uap tua. Nyalakan apinya, putar rodanya, lalu jaga gerbongnya tetap dingin sampai atas.',
  mulai: 'Masuk ke bengkel',
  tanya: ['Kenapa udara yang dimampatkan jadi panas?', 'Kenapa mesin selalu membuang kalor?', 'Apa itu entropi?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Es krimnya sampai di puncak',
    teks: 'Kayu yang terbakar menjadi uap, lalu gerak, lalu ketinggian. Sebagian energinya tersebar di sepanjang rel, dan tidak ada mesin yang bisa mengumpulkannya kembali tanpa usaha.',
    tombol: 'Dalami mesin kalor',
    bagian: 'mesin',
    ingat: 'silinder',
    ulang: 'Ingat usaha dan energi dalam lewat tanganmu',
  },
  Tambahan: Rak,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
