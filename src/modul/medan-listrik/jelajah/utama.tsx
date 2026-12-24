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
  modul: 'medan-listrik',
  judul: 'Penjinak Petir',
  cerita: 'Sekolah di atas bukit ini tersambar petir hampir setiap musim hujan. Terbanglah ke dalam awan badai, kuasai muatan dan medannya, lalu pasang pelindung sebelum badai berikutnya datang.',
  mulai: 'Terbang ke awan',
  tanya: ['Dari mana petir mendapat muatannya?', 'Kenapa gaya listrik memakai jarak kuadrat?', 'Bagaimana penangkal petir bekerja?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Petirnya jinak, sekolahnya aman',
    teks: 'Butiran es yang bertabrakan memisahkan muatan, muatan membuat medan, dan medan yang terlalu kuat menembus udara. Kamu tidak bisa menghentikan petir, tetapi kamu bisa menentukan jalannya ke tanah.',
    tombol: 'Dalami petir',
    bagian: 'petir',
    ingat: 'peta',
    ulang: 'Ingat arah medan lewat tanganmu',
  },
  Tambahan: Rak,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
