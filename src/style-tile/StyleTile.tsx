import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { Suspense, lazy, useEffect, useState } from 'react'
import { Kuis, Lencana, LoaderMerek, Magnetik, MuatModul, PanelVira, Peringkat, PintuLab, Tombol } from './komponen.tsx'

const SelMetafase = lazy(() => import('../scenes/SelMetafase.tsx'))

const WARNA = [
  ['Navy', '--navy', 'Garis maskot', '#e6eeff'],
  ['Biru', '--blue', 'Tombol utama', '#ffffff'],
  ['Langit', '--sky', 'Opsi A, garis data', '#04143a'],
  ['Cyan', '--cyan', 'Mata Vira, cahaya', '#04143a'],
  ['Es', '--ice', 'Latar terang', '#04143a'],
  ['Biologi', '--biologi', 'Lab Biologi', '#04143a'],
  ['Kimia', '--kimia', 'Lab Kimia', '#04143a'],
  ['Fisika', '--fisika', 'Lab Fisika', '#04143a'],
  ['Coral', '--coral', 'Energi, belum tepat', '#04143a'],
]

const SKALA = ['m', 'mm', 'µm', 'nm']

function Hero({ still }: { still: boolean }) {
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 60, damping: 18 })
  const sy = useSpring(py, { stiffness: 60, damping: 18 })
  const jauhX = useTransform(sx, (v) => v * -10)
  const jauhY = useTransform(sy, (v) => v * -8)
  const dekatX = useTransform(sx, (v) => v * 26)
  const dekatY = useTransform(sy, (v) => v * 16)
  const [siap, setSiap] = useState(false)
  useEffect(() => {
    // Teks tampil lebih dulu; adegan 3D baru dimuat saat peramban senggang.
    const id = setTimeout(() => setSiap(true), 250)
    return () => clearTimeout(id)
  }, [])
  return (
    <header
      className="hero"
      onPointerMove={(e) => {
        if (still || e.pointerType !== 'mouse') return
        px.set(e.clientX / window.innerWidth - 0.5)
        py.set(e.clientY / window.innerHeight - 0.5)
      }}
    >
      <motion.div className="debu" style={{ x: jauhX, y: jauhY }} aria-hidden />
      <nav className="nav" aria-label="Contoh navigasi">
        <span className="merek">
          <img src="/brand/ikon-192.png" alt="" width="36" height="36" />
          <b className="wordmark">SAVIRA</b>
        </span>
        <span className="nav-tautan">
          <a href="#lab">Lab</a>
          <a href="#kuis">Kuis</a>
          <a href="#vira">Tanya Vira</a>
        </span>
        <Tombol className="kecil">Masuk</Tombol>
      </nav>

      <div className="hero-3d">
        {siap ? (
          <Suspense fallback={<div className="sel-kosong" />}>
            <SelMetafase still={still} />
          </Suspense>
        ) : (
          <div className="sel-kosong" />
        )}
      </div>

      <div className="hero-teks">
        <h1>Sains yang bisa kamu pegang</h1>
        <p>Putar sel, gerakkan magnet, dan rakit molekul dalam 3D. Pakai tangan, mouse, atau layar sentuh.</p>
        <div className="hero-aksi">
          <Magnetik>
            <Tombol>Mulai belajar</Tombol>
          </Magnetik>
          <Tombol jenis="kaca">Lihat cara kerjanya</Tombol>
        </div>
      </div>

      <motion.img className="hero-vira" src="/brand/vira.webp" alt="Vira, robot ilmuwan kecil, menunjuk ke sel" width="800" height="604" style={{ x: dekatX, y: dekatY }} />

      <ol className="skala" aria-label="Skala tampilan: mikrometer">
        {SKALA.map((s) => (
          <li key={s} className={s === 'µm' ? 'kini' : ''}>
            {s}
          </li>
        ))}
      </ol>
      <p className="hero-petunjuk">Seret sel untuk memutarnya</p>
    </header>
  )
}

export function StyleTile() {
  const reduce = useReducedMotion() ?? false
  const [gelap, setGelap] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [tebal, setTebal] = useState(1)
  useEffect(() => {
    document.documentElement.dataset.theme = gelap ? 'dark' : 'light'
  }, [gelap])
  useEffect(() => {
    document.documentElement.style.setProperty('--brutal-intensity', String(tebal))
  }, [tebal])

  return (
    <>
      <Hero still={reduce} />
      <main>
        <section id="lab" className="blok">
          <h2>Tiga lab, lima belas lampu</h2>
          <p className="pengantar">Setiap konsep yang kamu kuasai menyalakan satu lampu, sampai seluruh kampus terang.</p>
          <div className="pintu-baris">
            <PintuLab subjek="biologi" nama="Biologi" modul="Mitosis dan meiosis" nyala={3} />
            <PintuLab subjek="fisika" nama="Fisika" modul="Induksi elektromagnetik" nyala={1} />
            <PintuLab subjek="kimia" nama="Kimia" modul="Geometri molekul" nyala={0} />
          </div>
        </section>

        <section id="kuis" className="blok">
          <h2>Layar kuis</h2>
          <p className="pengantar">Pilih jawaban, lalu kunci. Coba juga jawaban yang keliru untuk melihat umpan baliknya.</p>
          <Kuis />
        </section>

        <section id="vira" className="blok">
          <h2>Vira dan papan peringkat</h2>
          <div className="dua">
            <PanelVira />
            <Peringkat />
          </div>
        </section>

        <section className="blok">
          <h2>Memuat dan merayakan</h2>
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
              <li key={nama} style={{ background: token === '--ice' ? '#e8f4fe' : `var(${token})`, color: teks }}>
                <b>{nama}</b>
                <span>{peran}</span>
              </li>
            ))}
          </ul>
          <div className="huruf-baris">
            <p className="contoh-sinema">Masuk ke dalam sel</p>
            <p className="contoh-display">Kromatid saudara berpisah</p>
            <p>
              Teks bacaan memakai Archivo normal, 16 px ke atas. Pada metafase, kromosom berjejer satu-satu di bidang ekuator dan
              terhubung ke serat gelendong dari kedua kutub.
            </p>
          </div>
        </section>
      </main>

      <aside className="setelan" aria-label="Setelan contoh gaya">
        <button type="button" className="chip" aria-pressed={gelap} onClick={() => setGelap((g) => !g)}>
          {gelap ? 'Tema gelap' : 'Tema terang'}
        </button>
        <label>
          Ketebalan gaya
          <input type="range" min="0" max="1" step="0.1" value={tebal} onChange={(e) => setTebal(+e.target.value)} />
        </label>
      </aside>
    </>
  )
}
