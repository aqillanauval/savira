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
  modul: 'bentuk-molekul',
  judul: 'Rakit Molekul',
  cerita: 'Sepiring sisa gorengan tidak mau bersih dengan air saja. Menyusutlah sampai seukuran molekul, rakit bentuknya dengan tanganmu, lalu kalahkan minyaknya.',
  mulai: 'Mulai merakit',
  tanya: ['Kenapa elektron saling menolak?', 'Kenapa molekul air bengkok?', 'Kenapa sabun bisa mengangkat minyak?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Piringnya bersih',
    teks: 'Semuanya berawal dari elektron yang saling menolak.',
    tombol: 'Dalami kepolaran',
    bagian: 'polar',
    ingat: 'piring',
    ulang: 'Ingat urutan mencucinya lewat tanganmu',
  },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
