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
  gas: 'Jumlah partikelnya contoh. Satu mol gas sungguhan berisi 6,02 × 10²³ partikel.',
  kinetik: 'Partikelnya diperbesar dan geraknya diperlambat. Tabrakan antarpartikel tidak digambar. CO₂ sungguhan sudah membeku di bawah kira-kira 195 K.',
  usaha: 'Pistonnya dianggap bergerak pelan, jadi tekanannya selalu sama rata.',
  pertama: 'Satu balok mewakili 100 J. Isi awalnya hanya contoh.',
  proses: 'Angkanya untuk gas monoatomik. Volumenya, atau tekanannya di isokhorik, menjadi dua kali.',
  mesin: 'Perbandingan volume mesin bensin ini 4 : 1 supaya mudah dilihat. Mesin sungguhan sekitar 10 : 1.',
  entropi: 'Partikel dan pipanya disederhanakan. Letak kompresor di tiap kulkas bisa berbeda.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'mesin', atur: { t: 2.45, m: 'otto' } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
