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
  modul: 'elektrokimia',
  judul: 'Robot Penjaga Penyu',
  cerita: 'Robot yang menjaga sarang penyu berhenti minggu lalu: akinya kosong dan kakinya berkarat. Malam ini telurnya menetas. Kamu mekanik yang baru: ikuti elektronnya, isi lagi dayanya, dan hentikan karatnya.',
  mulai: 'Turun ke pantai',
  tanya: ['Kenapa baterai bisa menghasilkan listrik?', 'Bagaimana cara melapisi roda gigi dengan perak?', 'Kenapa balok seng bisa menjaga besi dari karat?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Sarang penyunya aman lagi',
    teks: 'Robotnya berjaga sampai pagi, dan semua tukik sampai ke laut. Baterai, bak pelapis, dan karat ternyata satu cerita: elektron yang berpindah dari satu zat ke zat lain.',
    tombol: 'Dalami karat dan pencegahannya',
    bagian: 'korosi',
    ingat: 'karat',
    ulang: 'Ingat elektron dan karat lewat tanganmu',
  },
  Tambahan: Rak,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
