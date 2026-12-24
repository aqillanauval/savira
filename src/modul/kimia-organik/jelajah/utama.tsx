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
  modul: 'kimia-organik',
  judul: 'Peracik Aroma',
  cerita: 'Buku resep aroma di kedai es lilin Nenek hilang, dan pelanggannya mulai sepi. Kamu peracik barunya: kenali molekul harum di kebun, sambung rantainya, lalu racik sendiri aroma pisang yang dicari semua orang.',
  mulai: 'Masuk ke kebun',
  tanya: ['Kenapa banyak bunga dan buah berbau harum?', 'Kenapa bensin cair, sedangkan LPG berupa gas?', 'Bagaimana aroma pisang bisa dibuat di dapur?'],
  ruang: RUANG,
  ruang3d: () => import('./ruang.ts'),
  tutup: {
    judul: 'Kedai Nenek ramai lagi',
    teks: 'Es lilin pisangnya habis sebelum sore. Kebun, minyak bumi, dan dapur ternyata satu cerita: karbon yang saling berpegangan, lalu satu gugus kecil yang menentukan sifatnya.',
    tombol: 'Dalami reaksi senyawa karbon',
    bagian: 'reaksi',
    ingat: 'dapur',
    ulang: 'Ingat reaksinya lewat tanganmu',
  },
  Tambahan: Rak,
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah permainan={permainan} />
  </StrictMode>,
)
