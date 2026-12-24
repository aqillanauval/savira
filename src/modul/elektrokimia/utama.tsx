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
  redoks: 'Ukuran atom dan ionnya tidak berskala. Molekul air tidak digambar supaya perpindahannya terlihat.',
  volta: 'Elektron digambar berurutan supaya arahnya mudah diikuti. Jumlah ionnya hanya contoh.',
  potensial: 'Angkanya berlaku pada keadaan standar: 25 °C, 1 M, dan 1 bar. Hidrogen memakai elektrode platina.',
  baterai: 'Bagian dalamnya disederhanakan. Jangan pernah membelah baterai sungguhan, karena isinya berbahaya.',
  elektrolisis: 'Hasilnya mengikuti aturan untuk larutan pekat. Gas klorin beracun, jadi jangan dicoba sendiri di rumah.',
  faraday: 'Hitungan ini menganggap semua arus dipakai untuk melapisi. Di pabrik, sebagian terbuang.',
  korosi: 'Kecepatan karatnya hanya gambaran. Yang sesuai percobaan adalah urutan pakunya.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'volta', atur: { jembatan: true, saklar: true, t: 0.6 } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
