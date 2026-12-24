import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../design/tokens.css'
import '../../../beranda/bagian.css'
import '../../../beranda/selam.css'
import '../../modul.css'
import '../../jelajah/jelajah.css'
import type { Permainan } from '../../jelajah/ruang.ts'
import { Jelajah } from '../../jelajah/Jelajah.tsx'
import { PERBAIKAN, RUANG } from './aturan.ts'
import { Rak } from './Rak.tsx'

const permainan: Permainan = {
  modul: 'sintesis-protein',
  judul: 'Pabrik Insulin',
  cerita: 'Kamu baru menghabiskan sepiring nasi, dan gula darahmu naik. Simpanan insulin di pankreasmu menipis. Menyusutlah ke dalam satu sel beta, lalu buat insulinnya dari gennya sendiri.',
  mulai: 'Masuk ke sel beta',
  tanya: ['Kenapa RNA memakai urasil, bukan timin?', 'Kenapa intron harus dibuang?', 'Apa yang terjadi di kodon henti?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Gula darahmu normal lagi',
    teks: 'DNA disalin menjadi RNA, lalu RNA dibaca menjadi protein. Semua sel di tubuhmu melakukannya setiap saat.',
    tombol: 'Dalami translasi',
    bagian: 'translasi',
    ingat: 'ribosom',
    ulang: 'Ingat urutan kerja ribosomnya lewat tanganmu',
  },
  Tambahan: Rak,
  huruf: (ruang, huruf) => (ruang === 'salin' && 'AUGCT'.includes(huruf)) || (ruang === 'klinik' && (PERBAIKAN as readonly string[]).includes(huruf)),
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
