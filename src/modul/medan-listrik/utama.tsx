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
  muatan: 'Jumlah muatannya contoh. Balon sungguhan menerima miliaran elektron, dan ukurannya terlalu kecil untuk dilihat.',
  coulomb: 'Panjang panah mengikuti akar gayanya supaya yang besar tetap muat. Angkanya dihitung dengan hukum Coulomb.',
  medan: 'Garis medan hanya alat bantu gambar. Panjang panah hijau dipadatkan, jadi baca kuat medannya dari angka.',
  gauss: 'Satu nanocoulomb digambar dengan 14 garis. Permukaannya khayal, jadi tidak menghalangi apa pun.',
  potensial: 'Tinggi permukaan menggambarkan potensial, bukan tinggi sungguhan. Tinggi di dekat muatan dibatasi supaya muat.',
  kapasitor: 'Jarak kepingnya diperbesar. Satu tanda mewakili 4 nC, paling banyak 100 tanda. Tepi medannya tidak digambar.',
  petir: 'Ukuran dan waktunya tidak berskala. Dari lidah petir sampai sambaran balik, waktu sungguhannya kurang dari satu detik.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'petir', atur: { sasaran: 'rumah', t: 3 } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
