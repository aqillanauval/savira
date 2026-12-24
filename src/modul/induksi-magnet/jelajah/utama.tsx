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

const permainan: Permainan = {
  modul: 'induksi-magnet',
  judul: 'Nyalakan Kota',
  cerita: 'Badai memadamkan satu kota. Masuk ke medan magnet, hasilkan listrik dengan tanganmu sendiri, lalu antar sampai ke rumah terakhir.',
  mulai: 'Mulai menyalakan',
  tanya: ['Kenapa lampunya mati saat magnetnya diam?', 'Apa itu fluks magnet?', 'Kenapa tegangan dinaikkan sebelum dikirim jauh?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Kotanya menyala lagi',
    teks: 'Semua lampunya berawal dari fluks yang berubah.',
    tombol: 'Dalami transformator',
    bagian: 'trafo',
    ingat: 'kota',
    ulang: 'Ingat perjalanan listrik lewat tanganmu',
  },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
