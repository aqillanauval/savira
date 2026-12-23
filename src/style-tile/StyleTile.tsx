import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react'
import { Spesimen } from './gambar.tsx'
import { Kuis, Lencana, LoaderMerek, Magnetik, MuatModul, PanelVira, Peringkat, PintuLab, Tombol } from './komponen.tsx'

const SelMetafase = lazy(() => import('../scenes/SelMetafase.tsx'))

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

const GAYA = [
  ['es', 'Es'],
  ['kertas', 'Kertas'],
  ['semesta', 'Semesta'],
] as const
type Gaya = (typeof GAYA)[number][0]

const SKALA = ['m', 'mm', 'µm', 'nm']

function Hero({ still, gaya }: { still: boolean; gaya: Gaya }) {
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
            <SelMetafase still={still} hangat={gaya === 'semesta'} />
          </Suspense>
        ) : (
          <div className="sel-kosong" />
        )}
      </div>

      <div className="hero-teks">
        <h1>
          <span>Sains yang </span>
          <span>bisa kamu </span>
          <span>pegang</span>
        </h1>
        <p>Putar sel, gerakkan magnet, dan rakit molekul dalam 3D. Pakai tangan, mouse, atau layar sentuh.</p>
        <div className="hero-aksi">
          <Magnetik>
            <Tombol>Mulai belajar</Tombol>
          </Magnetik>
          <Tombol jenis="kaca">Lihat cara kerjanya</Tombol>
        </div>
        <nav className="pemilih" aria-label="Pilih objek">
          <a href="#lab" aria-current="true">
            <Spesimen subjek="biologi" /> Sel
          </a>
          <a href="#lab">
            <Spesimen subjek="fisika" /> Magnet
          </a>
          <a href="#lab">
            <Spesimen subjek="kimia" /> Molekul
          </a>
        </nav>
      </div>

      <motion.div className="depan" style={{ x: dekatX, y: dekatY }} aria-hidden />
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
  const [gaya, setGaya] = useState<Gaya>(() => {
    const g = new URLSearchParams(location.search).get('gaya')
    return GAYA.find(([id]) => id === g)?.[0] ?? 'kertas'
  })
  useLayoutEffect(() => {
    document.documentElement.dataset.gaya = gaya
    history.replaceState(null, '', `?gaya=${gaya}${location.hash}`)
  }, [gaya])
  useEffect(() => {
    document.documentElement.dataset.theme = gelap ? 'dark' : 'light'
  }, [gelap])
  useEffect(() => {
    document.documentElement.style.setProperty('--brutal-intensity', String(tebal))
  }, [tebal])

  return (
    <>
      <Hero still={reduce} gaya={gaya} />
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

      <aside className="setelan" aria-label="Setelan contoh gaya">
        <div className="pilih-gaya" role="radiogroup" aria-label="Varian gaya">
          {GAYA.map(([id, nama]) => (
            <button key={id} type="button" role="radio" aria-checked={gaya === id} onClick={() => setGaya(id)}>
              {nama}
            </button>
          ))}
        </div>
        <button type="button" className="chip khusus" aria-pressed={gelap} onClick={() => setGelap((g) => !g)}>
          {gelap ? 'Gelap' : 'Terang'}
        </button>
        <label className="khusus">
          Ketebalan
          <input type="range" min="0" max="1" step="0.1" value={tebal} onChange={(e) => setTebal(+e.target.value)} />
        </label>
      </aside>
    </>
  )
}
