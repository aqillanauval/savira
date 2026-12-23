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

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => `Ukuran dan warnanya disederhanakan.${bagian === 'kromosom' || bagian === 'variasi' ? '' : ' Di akhir, kromosom sengaja dibiarkan padat supaya bisa kamu hitung.'}`,
  sisip: SISIP,
  sampul: { bagian: 'mitosis', atur: { t: 5, sel: 'hewan' } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
