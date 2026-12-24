import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../design/tokens.css'
import '../../beranda/bagian.css'
import '../../beranda/selam.css'
import '../modul.css'
import type { Lab } from '../lab.ts'
import { HalamanModul } from '../Modul.tsx'
import { MODUL } from './isi.ts'
import { Kendali, nama } from './Kendali.tsx'
import { SISIP } from './sisip.tsx'

const CATATAN: Record<string, string> = {
  kerangka: 'Gerak keretanya diperlambat supaya mudah diikuti. Angka lajunya yang dipakai dalam hitungan.',
  postulat: 'Cahayanya diperlambat miliaran kali. Penyusutan panjang belum digambar di bagian ini.',
  serentak: 'Satu satuan waktu adalah lama cahaya mencapai pintu menurut penumpang. Untuk kereta 300 meter, itu setengah mikrosekon.',
  waktu: 'Kedua jam digambar di lajur terpisah, dan kameranya mengikuti jam yang bergerak. Jejak kuningnya tetap menempel di tempat yang dilewati.',
  panjang: 'Keretanya lewat pelan supaya sempat diukur. Yang sesuai hitungan adalah panjangnya, bukan laju gambarnya.',
  kecepatan: 'Penyusutan panjang tidak digambar di sini, supaya perhatianmu tetap ke lajunya.',
  energi: 'Ukuran partikelnya tidak berskala. Fusi di Matahari berlangsung bertahap, dan positron serta neutrinonya tidak digambar.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'waktu', atur: { lihat: 'peron', v: 0.6 } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
