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
  gen: 'Inti dan ribosomnya tidak berskala. Gen sungguhan jauh lebih panjang daripada sembilan pasang basa ini.',
  transkripsi: 'Jarak dari kotak TATA ke titik mulai dipendekkan, dan bagian sebelum AUG tidak digambar.',
  matang: 'Ekson dan intronnya digambar sebagai balok dan tali. Intron sungguhan sering jauh lebih panjang daripada eksonnya.',
  kode: 'Pesannya dipendekkan: awal dan ujung pesan insulin yang disambung.',
  translasi: 'Bentuk ribosom dan tRNA disederhanakan. Urutan geraknya mengikuti kenyataan.',
  mutasi: 'Urutan basanya asli, dari gen beta-globin manusia. Yang tampak kodon ke-6 sampai ke-10.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'translasi', atur: { t: 5, lihat: 'satu' } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
