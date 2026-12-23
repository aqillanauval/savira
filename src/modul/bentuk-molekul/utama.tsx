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
  domain: 'Balon hanya perumpamaan. Yang sama adalah arah akhirnya, bukan bentuknya.',
  bebas: 'Elektron digambar sebagai butiran supaya bisa dihitung. Letak sebenarnya berupa peluang.',
  bentuk: 'Ukuran atom dan panjang ikatannya tidak berskala. Sudutnya mengikuti hasil pengukuran.',
  sudut: 'Kekuatan dorongnya berasal dari model tolakan yang sederhana, dipilih supaya sudutnya cocok dengan hasil pengukuran.',
  polar: 'Molekul sungguhan juga bergerak acak, jadi hanya cenderung menghadap ke pelat.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'domain', atur: { t: 2, acak: 0, lihat: 'balon' } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
