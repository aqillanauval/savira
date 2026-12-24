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
  membran: 'Ukuran molekulnya tidak berskala, dan air bergerak jauh lebih cepat daripada di sini.',
  difusi: 'Molekul sungguhan berjumlah sangat banyak, jadi penyebarannya jauh lebih mulus daripada 20 butir ini.',
  osmosis: 'Warna dan bentuk sel mendekati aslinya, tetapi garam dan air digambar jauh lebih besar.',
  aktif: 'Bentuk proteinnya disederhanakan. Urutan ikatan dan jumlah ionnya mengikuti kenyataan.',
  vesikel: 'Yang tampak adalah irisan melintang. Vesikel sungguhan berbentuk bola.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'membran', atur: { t: 3, uji: 'O2', lepas: 0 } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
