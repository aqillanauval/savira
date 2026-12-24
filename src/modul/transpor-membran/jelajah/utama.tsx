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
  modul: 'transpor-membran',
  judul: 'Misi Oralit',
  cerita: 'Adikmu lemas karena diare, dan air yang diminumnya lewat begitu saja. Menyusutlah ke dalam ususnya, lalu cari tahu kenapa sesendok gula dan sejumput garam bisa menolongnya.',
  mulai: 'Masuk ke usus',
  tanya: ['Kenapa glukosa tidak bisa menembus membran?', 'Kenapa minum air laut membuat makin haus?', 'Kenapa oralit berisi gula dan garam?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Adikmu segar lagi',
    teks: 'Air tidak pernah dipompa masuk. Air mengikuti gula dan garam yang masuk lebih dulu.',
    tombol: 'Dalami transpor aktif',
    bagian: 'aktif',
    ingat: 'pompa',
    ulang: 'Ingat urutan kerja pompanya lewat tanganmu',
  },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
