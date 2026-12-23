import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react'
import type { Subjek } from '../materi/peta.ts'
import { PETA, jumlah } from '../materi/peta.ts'
import type { Objek } from '../scenes/Panggung.tsx'
import { Spesimen } from './gambar.tsx'
import { Kuis, Lencana, LoaderMerek, Magnetik, MuatModul, PanelVira, Peringkat, PintuLab, Tombol } from './komponen.tsx'
import { TabelMateri } from './TabelMateri.tsx'

const Panggung = lazy(() => import('../scenes/Panggung.tsx'))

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

// Gabungan: hero memakai Semesta, bagian belajar memakai Kertas.
const GAYA = [
  ['gabungan', 'Gabungan'],
  ['semesta', 'Semesta'],
  ['kertas', 'Kertas'],
] as const
type Gaya = (typeof GAYA)[number][0]

const SKALA = ['m', 'cm', 'µm', 'nm']
const PILIHAN: { objek: Objek; subjek: Subjek; nama: string; skala: string; aria: string }[] = [
  { objek: 'sel', subjek: 'biologi', nama: 'Sel', skala: 'µm', aria: 'mikrometer' },
  { objek: 'magnet', subjek: 'fisika', nama: 'Magnet', skala: 'cm', aria: 'sentimeter' },
  { objek: 'molekul', subjek: 'kimia', nama: 'Molekul', skala: 'nm', aria: 'nanometer' },
]

function Hero({ still, hangat }: { still: boolean; hangat: boolean }) {
  const [kini, setKini] = useState(PILIHAN[0])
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
          <a href="#materi">Materi</a>
          <a href="#kuis">Kuis</a>
          <a href="#vira">Tanya Vira</a>
        </span>
        <Tombol className="kecil">Masuk</Tombol>
      </nav>

      <div className="hero-3d">
        {siap ? (
          <Suspense fallback={<div className="sel-kosong" />}>
            <Panggung objek={kini.objek} still={still} hangat={hangat} />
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
        <p>Semua Biologi, Fisika, dan Kimia SMA, dari kelas X sampai XII. Pakai tangan, mouse, atau layar sentuh.</p>
        <div className="hero-aksi">
          <Magnetik>
            <Tombol>Mulai belajar</Tombol>
          </Magnetik>
          <Tombol jenis="kaca">Lihat cara kerjanya</Tombol>
        </div>
        <div className="pemilih" role="group" aria-label="Pilih model">
          {PILIHAN.map((p) => (
            <button key={p.objek} type="button" aria-pressed={kini === p} onClick={() => setKini(p)}>
              <Spesimen subjek={p.subjek} /> {p.nama}
            </button>
          ))}
        </div>
      </div>

      <motion.div className="depan" style={{ x: dekatX, y: dekatY }} aria-hidden />
      <motion.img className="hero-vira" src="/brand/vira.webp" alt="Vira, robot ilmuwan kecil, menunjuk ke model" width="800" height="604" style={{ x: dekatX, y: dekatY }} />

      <ol className="skala" aria-label={`Skala model: ${kini.aria}`}>
        {SKALA.map((s) => (
          <li key={s} className={s === kini.skala ? 'kini' : ''}>
            {s}
          </li>
        ))}
      </ol>
      <p className="hero-petunjuk">Seret untuk memutarnya</p>
    </header>
  )
}

export function StyleTile() {
  const reduce = useReducedMotion() ?? false
  const [gelap, setGelap] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [tebal, setTebal] = useState(1)
  const [gaya, setGaya] = useState<Gaya>(() => {
    const g = new URLSearchParams(location.search).get('gaya')
    return GAYA.find(([id]) => id === g)?.[0] ?? 'gabungan'
  })
  useLayoutEffect(() => {
    history.replaceState(null, '', `?gaya=${gaya}${location.hash}`)
  }, [gaya])
  useEffect(() => {
    document.documentElement.dataset.theme = gelap ? 'dark' : 'light'
  }, [gelap])
  useEffect(() => {
    document.documentElement.style.setProperty('--brutal-intensity', String(tebal))
  }, [tebal])

  const [mapel, setMapel] = useState<Subjek | null>(null)
  const lihat = (s: Subjek) => () => {
    setMapel(s)
    document.getElementById('materi')!.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }
  const gayaHero = gaya === 'gabungan' ? 'semesta' : gaya
  const gayaIsi = gaya === 'gabungan' ? 'kertas' : gaya
  const theme = gelap ? 'dark' : 'light'

  return (
    <>
      <div data-gaya={gayaHero} data-theme={theme}>
        <Hero still={reduce} hangat={gayaHero === 'semesta'} />
      </div>
      <div className={gaya === 'gabungan' ? 'lembar' : ''} data-gaya={gayaIsi} data-theme={theme}>
      <main>
        <section id="lab" className="blok">
          <h2>Tiga lab untuk seluruh IPA SMA</h2>
          <p className="pengantar">Setiap konsep yang kamu kuasai menyalakan satu lampu, sampai seluruh kampus terang.</p>
          <div className="pintu-baris">
            <PintuLab subjek="biologi" nama="Biologi" isi={`${jumlah('biologi')} topik, dari virus sampai evolusi`} modul="pembelahan sel" nyala={3} onLihat={lihat('biologi')} />
            <PintuLab subjek="fisika" nama="Fisika" isi={`${jumlah('fisika')} topik, dari vektor sampai relativitas`} modul="induksi magnet" nyala={1} onLihat={lihat('fisika')} />
            <PintuLab subjek="kimia" nama="Kimia" isi={`${jumlah('kimia')} topik, dari atom sampai polimer`} modul="bentuk molekul" nyala={0} onLihat={lihat('kimia')} />
          </div>
        </section>

        <section id="materi" className="blok">
          <h2>Tabel periodik materi</h2>
          <p className="pengantar">{PETA.length} topik IPA SMA. Pilih satu untuk melihat cara mempelajarinya.</p>
          <TabelMateri subjek={mapel} onSubjek={setMapel} />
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
      </div>
    </>
  )
}
