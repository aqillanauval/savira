import { easeInOut, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Subjek } from '../materi/peta.ts'
import { Spesimen } from './gambar.tsx'
import { Magnetik } from './komponen.tsx'
import { TANDA, bacaUkuran, pangkatPada } from './skala.ts'

const Panggung = lazy(() => import('../scenes/Panggung.tsx'))

/** Tanpa WebGL halaman tetap terbaca, hanya tanpa model 3D. */
class Jaga extends Component<{ children: ReactNode }, { gagal: boolean }> {
  state = { gagal: false }
  static getDerivedStateFromError = () => ({ gagal: true })
  render() {
    return this.state.gagal ? <p className="tanpa-3d">Model 3D tidak bisa ditampilkan di peramban ini.</p> : this.props.children
  }
}

const PILIHAN: { ke: string; subjek: Subjek; nama: string }[] = [
  { ke: '#magnet', subjek: 'fisika', nama: 'Magnet' },
  { ke: '#sel', subjek: 'biologi', nama: 'Sel' },
  { ke: '#molekul', subjek: 'kimia', nama: 'Molekul' },
]

// Panjang gulir dalam svh. Harus sama dengan tinggi .selam dan letak jangkar di selam.css.
const TOTAL = 410
const HENTI = [0, 15, 110, 165, 260, 310, TOTAL].map((v) => v / TOTAL)
const JEDA = [0, 0, 1, 1, 2, 2, 2]

const DEKADE = 46 // px per kelipatan sepuluh pada penggaris

function Penggaris({ dalam }: { dalam: MotionValue<number> }) {
  const y = useTransform(() => pangkatPada(dalam.get()) * DEKADE)
  const ukuran = useTransform(() => bacaUkuran(pangkatPada(dalam.get())))
  return (
    <div className="penggaris" aria-hidden>
      <motion.ol style={{ y }}>
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i} style={{ top: i * DEKADE }}>
            {TANDA.find((t) => t.pangkat === -i)?.nama}
          </li>
        ))}
      </motion.ol>
      <motion.b>{ukuran}</motion.b>
    </div>
  )
}

function Bab({ dalam, ke, className, children }: { dalam: MotionValue<number>; ke: number; className: string; children: ReactNode }) {
  const akhir = ke === 2
  const opacity = useTransform(dalam, [ke - 0.22, ke - 0.03, ke + 0.05, ke + 0.24], [0, 1, 1, akhir ? 1 : 0])
  const y = useTransform(dalam, [ke - 0.3, ke, ke + 0.3], [90, 0, akhir ? 0 : -110])
  return (
    <motion.div className={`bab ${className}`} style={{ opacity, y }}>
      {children}
    </motion.div>
  )
}

export function Selam() {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const licin = useTransform(scrollYProgress, HENTI, JEDA, { ease: easeInOut })
  const dalam = useTransform(() => (still ? Math.round(licin.get()) : licin.get()))

  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const pegas = { stiffness: 60, damping: 18 }
  const sx = useSpring(px, pegas)
  const sy = useSpring(py, pegas)

  // Makin dekat ke mata, makin cepat lewat.
  const pergi = useTransform(dalam, [0, 0.3], [0, still ? 0 : 1])
  const heroTampak = useTransform(dalam, [0.04, 0.26], [1, 0])
  const heroAda = useTransform(() => (heroTampak.get() > 0.02 ? 'visible' : 'hidden'))
  const baris1 = useTransform(() => pergi.get() * -230)
  const baris2 = useTransform(() => pergi.get() * -155)
  const baris3 = useTransform(() => pergi.get() * -90)
  const badan = useTransform(() => pergi.get() * -50)
  const debuX = useTransform(() => sx.get() * -10)
  const debuY = useTransform(() => sy.get() * -8 - (still ? 0 : dalam.get() * 60))
  const depanX = useTransform(() => sx.get() * 34)
  const depanY = useTransform(() => sy.get() * 20 + pergi.get() * 90)
  const viraX = useTransform(() => sx.get() * 26 + pergi.get() * 120)
  const viraY = useTransform(() => sy.get() * 16 + pergi.get() * 420)
  // Saat lembar kertas naik, adegan ikut naik lebih pelan dan meredup.
  const naik = useTransform(scrollYProgress, [HENTI[5], 1], ['0%', still ? '0%' : '-16%'])
  const redup = useTransform(scrollYProgress, [HENTI[5], 1], [0, 0.7])

  const [siap, setSiap] = useState(false)
  useEffect(() => {
    // Teks tampil lebih dulu; adegan 3D baru dimuat setelahnya.
    const id = setTimeout(() => setSiap(true), 250)
    return () => clearTimeout(id)
  }, [])

  return (
    <section
      ref={ref}
      className="selam"
      data-gaya="semesta"
      onPointerMove={(e) => {
        if (still || e.pointerType !== 'mouse') return
        px.set(e.clientX / window.innerWidth - 0.5)
        py.set(e.clientY / window.innerHeight - 0.5)
      }}
    >
      <i id="magnet" className="jangkar" />
      <i id="sel" className="jangkar" />
      <i id="molekul" className="jangkar" />
      <div className="selam-layar">
        <motion.div className="selam-isi" style={{ y: naik }}>
          <motion.div className="debu" style={{ x: debuX, y: debuY }} aria-hidden />
          <Jaga>
            {siap ? (
              <Suspense fallback={<div className="sel" />}>
                <Panggung dalam={dalam} arah={{ x: sx, y: sy }} still={still} />
              </Suspense>
            ) : (
              <div className="sel" />
            )}
          </Jaga>
          <motion.div className="depan" style={{ x: depanX, y: depanY }} aria-hidden />

          <motion.div className="hero-teks" style={{ opacity: heroTampak, visibility: heroAda }}>
            <h1>
              <motion.span style={{ y: baris1 }}>Sains yang </motion.span>
              <motion.span style={{ y: baris2 }}>bisa kamu </motion.span>
              <motion.span style={{ y: baris3 }}>pegang</motion.span>
            </h1>
            <motion.div style={{ y: badan }}>
              <p>Semua Biologi, Fisika, dan Kimia SMA, dari kelas X sampai XII. Pakai tangan, mouse, atau layar sentuh.</p>
              <div className="hero-aksi">
                <Magnetik>
                  <a className="tombol" href="#lab">
                    Mulai belajar
                  </a>
                </Magnetik>
                <a className="tombol kaca" href="#gestur">
                  Cara kerjanya
                </a>
              </div>
              <nav className="pemilih" aria-label="Selami model">
                {PILIHAN.map((p) => (
                  <a key={p.ke} href={p.ke}>
                    <Spesimen subjek={p.subjek} /> {p.nama}
                  </a>
                ))}
              </nav>
            </motion.div>
          </motion.div>

          <Bab dalam={dalam} ke={1} className="kanan">
            <h2>Menembus cahaya, masuk ke dalam sel</h2>
            <p>Kromosomnya sedang berjejer di tengah, siap dipisahkan. Seret sel ini untuk melihatnya dari sisi lain.</p>
          </Bab>
          <Bab dalam={dalam} ke={2} className="kiri">
            <h2>Sampai ke satu molekul air</h2>
            <p>Sebagian besar isi sel adalah air. Dua atom hidrogennya membentuk sudut 104,5° dengan oksigen di tengah.</p>
          </Bab>

          <motion.img
            className="hero-vira"
            src="/brand/vira.webp"
            alt="Vira, robot ilmuwan kecil, menunjuk ke model"
            width="800"
            height="604"
            style={{ x: viraX, y: viraY, opacity: heroTampak }}
          />
          <Penggaris dalam={dalam} />
          <motion.p className="hero-petunjuk" style={{ opacity: heroTampak }}>
            Gulir untuk menyelam, seret untuk memutar
          </motion.p>
        </motion.div>
        <motion.div className="selam-redup" style={{ opacity: redup }} aria-hidden />
      </div>
    </section>
  )
}
