import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../design/tokens.css'
import '../beranda/bagian.css'
import '../beranda/gaya.css'
import { Lencana, LoaderMerek, MuatModul } from '../beranda/komponen.tsx'

const WARNA = [
  ['Latar', '--bg', 'Halaman', '--text'],
  ['Kartu', '--surface', 'Panel', '--text'],
  ['Aksen', '--aksen', 'Tombol utama', '--di-aksen'],
  ['Cyan', '--cyan', 'Mata Vira, cahaya', '--ink'],
  ['Kuning', '--kuning', 'Lencana', '--ink'],
  ['Biologi', '--biologi', 'Lab Biologi', '--ink'],
  ['Fisika', '--fisika', 'Lab Fisika', '--ink'],
  ['Kimia', '--kimia', 'Lab Kimia', '--ink'],
  ['Coral', '--coral', 'Energi', '--ink'],
]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main>
      <section className="blok">
        <h1 className="contoh-display">Memuat dan merayakan</h1>
        <div className="tiga">
          <LoaderMerek />
          <MuatModul />
          <Lencana />
        </div>
      </section>
      <section className="blok">
        <h2>Warna dan huruf</h2>
        <ul className="warna">
          {WARNA.map(([nama, token, peran, teks]) => (
            <li key={nama} style={{ background: `var(${token})`, color: `var(${teks})` }}>
              <b>{nama}</b>
              <span>{peran}</span>
            </li>
          ))}
        </ul>
        <div className="huruf-baris">
          <p className="contoh-sinema">Masuk ke dalam sel</p>
          <p className="contoh-display">Kromatid saudara berpisah</p>
          <p>
            Teks bacaan berukuran 16 px ke atas. Pada metafase, kromosom berjejer satu-satu di bidang ekuator dan
            terhubung ke serat gelendong dari kedua kutub.
          </p>
        </div>
      </section>
    </main>
  </StrictMode>,
)
