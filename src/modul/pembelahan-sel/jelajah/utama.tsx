import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../design/tokens.css'
import '../../../beranda/bagian.css'
import '../../../beranda/selam.css'
import '../../modul.css'
import '../../jelajah/jelajah.css'
import type { Permainan } from '../../jelajah/ruang.ts'
import { Jelajah } from '../../jelajah/Jelajah.tsx'
import { PASANGAN, RUANG } from './aturan.ts'
import { Basa } from './Basa.tsx'

const permainan: Permainan = {
  modul: 'pembelahan-sel',
  judul: 'Jelajah Sel',
  cerita: 'Kulitmu lecet. Untuk menutup lukanya, satu sel harus menjadi dua. Masuk ke dalamnya, kenali isinya, lalu bantu sel itu membelah.',
  mulai: 'Mulai menjelajah',
  tanya: ['Kenapa DNA harus disalin dulu?', 'Apa itu kromatid saudara?', 'Apa yang terjadi saat metafase?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Satu sel jadi dua',
    teks: 'Luka menutup karena pembelahan seperti ini terjadi berulang kali.',
    tombol: 'Dalami mitosis',
    bagian: 'mitosis',
    ingat: 'belah',
    ulang: 'Ingat fasenya lewat tanganmu',
  },
  Tambahan: Basa,
  huruf: (ruang, huruf) => ruang === 'dna' && huruf in PASANGAN,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
