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
  modul: 'relativitas',
  judul: 'Kota Cahaya Lambat',
  cerita: 'Di kota ini cahaya hanya berlari 30 km/jam, jadi sepeda memendek dan jam di kereta tertinggal di depan matamu. Menara jamnya sudah lama berhenti. Kamu penjaga jam yang baru: pahami aturan waktunya, lalu jalankan lagi jam kota.',
  mulai: 'Masuk ke kota',
  tanya: ['Kenapa jam yang bergerak berdetak lebih lambat?', 'Bagaimana kereta 100 meter bisa muat di terowongan 60 meter?', 'Kenapa tidak ada benda yang bisa mencapai laju cahaya?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Jam kota berdetak lagi',
    teks: 'Warga tetap mengukur waktu dan panjang yang berbeda, tetapi sekarang mereka tahu cara menerjemahkannya. Yang sama bagi semua hanya laju cahaya dan hukum fisikanya.',
    tombol: 'Dalami pemuaian waktu',
    bagian: 'waktu',
    ingat: 'menara',
    ulang: 'Ingat aturan ruang dan waktu lewat tanganmu',
  },
  Tambahan: Rak,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
