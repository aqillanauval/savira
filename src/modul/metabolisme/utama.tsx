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
  energi: 'Otot sungguhan memakai sangat banyak miosin sekaligus. Di sini hanya satu kepala miosin yang digambar.',
  enzim: 'Bentuk enzimnya disederhanakan. Substratnya dua gula yang bergandengan.',
  krebs: 'Hanya rangka karbonnya yang digambar. Satu truk mewakili semua NADH di tahap itu.',
  elektron: 'Jumlah protonnya contoh. Kompleks II dan pengangkut kecilnya tidak diberi nama.',
  fermentasi: 'Hanya rangka karbonnya yang digambar. Atom oksigen dan hidrogennya tidak ditampilkan.',
  terang: 'Ukuran proteinnya tidak berskala, dan jumlah protonnya contoh.',
  calvin: 'Hanya rangka karbonnya yang digambar. Hitung bola hitamnya: selalu 18.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'elektron', atur: { t: 3, keadaan: 'normal' } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
