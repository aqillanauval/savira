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
  karbon: 'Atom digambar lebih kecil daripada aslinya supaya ikatannya terlihat. Atom sungguhan saling bersentuhan.',
  deret: 'Titik didihnya diukur pada tekanan 1 atm. Butiran di gelas hanya menunjukkan wujudnya, bukan jumlahnya.',
  nama: 'Hidrogennya disembunyikan dan rantainya direbahkan supaya mudah dihitung.',
  isomer: 'Molekul sungguhan terus bergetar, dan ikatan tunggalnya terus berputar. Di sini keduanya dibekukan.',
  gugus: 'Ikatan hidrogen digambar untuk satu pasang molekul. Di dalam cairan, tiap molekul punya beberapa tetangga.',
  reaksi: 'Reaksi sungguhan berjalan lewat beberapa langkah yang lebih rumit. Di sini hanya awal dan akhirnya yang tepat.',
  benzena: 'Awan elektron tidak punya tepi yang tegas. Donat biru menandai tempat elektronnya paling sering berada.',
}

const lab: Lab = {
  adegan: () => import('./adegan.ts'),
  Kendali,
  nama,
  catatan: (bagian) => CATATAN[bagian],
  sisip: SISIP,
  sampul: { bagian: 'gugus', atur: { gugus: 'ester', n: 4 } },
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HalamanModul modul={MODUL} lab={lab} />
  </StrictMode>,
)
