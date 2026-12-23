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
  fluks: 'Garis gaya sebenarnya tidak terlihat. Banyaknya garis di sini hanya perbandingan.',
  faraday: 'Lilitannya digambar lebih sedikit daripada angkanya, dan nyala lampunya ditahan sebentar supaya terlihat.',
  lenz: 'Panah kuning menunjukkan arah arus menurut perjanjian, yaitu dari positif ke negatif.',
  generator: 'Putarannya diperlambat supaya tiap keadaan sempat kamu lihat.',
  trafo: 'Satu lilitan di gambar mewakili 25 lilitan, dan perubahan fluksnya diperlambat.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'generator', atur: { t: 0.7, cincin: 'geser', laju: 'cepat' } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
