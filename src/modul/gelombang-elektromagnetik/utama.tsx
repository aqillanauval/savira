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
  lahir: 'Gelombangnya diperlambat miliaran kali supaya bisa diikuti mata. Yang digambar hanya medan listriknya.',
  bentuk: 'Panah hanya digambar di satu garis lurus. Gelombang sungguhan mengisi seluruh ruang di sekitarnya.',
  spektrum: 'Gambarnya diperbesar di tiap perhentian, jadi panjang gelombangnya selalu tampak seukuran bendanya. Baca ukuran aslinya dari angka.',
  energi: 'Foton yang digambar hanya contoh. Lampu 100 W memancarkan lebih dari 10 pangkat 20 foton tiap detik.',
  polarisasi: 'Filternya dianggap sempurna. Filter sungguhan meloloskan sedikit lebih kecil dari angka ini.',
  sinyal: 'Kerapatan gelombangnya tidak berskala. Pembawa sungguhan bergetar ribuan kali lebih rapat daripada suaranya.',
  aman: 'Kedalamannya disederhanakan. Di dalam tubuh sungguhan, tiap gelombang melemah perlahan dan bergantung pada energinya.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'bentuk', atur: { lihat: 'dua', f: 1, bahan: 'hampa' } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
