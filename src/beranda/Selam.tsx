import { easeInOut, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Magnetik } from './komponen.tsx'
import { TANDA, bacaUkuran, pangkatPada } from './skala.ts'

const Panggung = lazy(async () => {
  const m = await import('../scenes/Panggung.tsx')
  await m.siapkanMagnet()
  return m
})

/** Tanpa WebGL halaman tetap terbaca, hanya tanpa model 3D. */
class Jaga extends Component<{ children: ReactNode }, { gagal: boolean }> {
  state = { gagal: false }
  static getDerivedStateFromError = () => ({ gagal: true })
  render() {
    return this.state.gagal ? (
      <div className="tanpa-3d">
        <img src="/brand/vira-tunjuk.webp" alt="Vira, robot ilmuwan kecil" />
        <p>Model 3D tidak bisa ditampilkan di peramban ini.</p>
      </div>
    ) : (
      this.props.children
    )
  }
}

const PILIHAN = [
  { ke: '#magnet', gambar: 'magnet', lebar: 55, nama: 'Magnet' },
  { ke: '#sel', gambar: 'kromosom', lebar: 69, nama: 'Sel' },
  { ke: '#molekul', gambar: 'molekul', lebar: 54, nama: 'Molekul' },
]

/** Kata Vira di tiap kedalaman. Mengetuk balonnya memunculkan yang berikutnya. */
const KATA = [
  ['Hai, aku Vira! Coba seret magnetnya.', 'Makin cepat kamu gerakkan, makin terang lampunya.', 'Gulir ke bawah, kita masuk ke bola lampunya.'],
  ['Seret selnya. Ada empat kromosom berjejer di tengah.', 'Merah dari ibu, biru dari ayah.'],
  ['Putar molekulnya. Bisa temukan dua pasang elektron bebas?', 'Bola merah itu oksigen, bola putih itu hidrogen.'],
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

/** Kata "pegang" yang benar-benar bisa dipegang. */
function UbinPegang() {
  // Di layar sentuh hanya bisa ditarik ke samping, supaya jari tetap bisa menggulir.
  const [halus] = useState(() => window.matchMedia('(pointer: fine)').matches)
  return (
    <>
      <span className="sr">pegang</span>
      <span className="ubin-baris" aria-hidden>
        {[...'pegang'].map((h, i) => (
          <motion.b
            key={i}
            className="ubin"
            initial={{ y: -40, rotate: i % 2 ? 14 : -14, opacity: 0 }}
            animate={{ y: 0, rotate: i % 2 ? 2.5 : -2.5, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 15, delay: 0.15 + i * 0.05 }}
            drag={halus || 'x'}
            dragSnapToOrigin
            dragTransition={{ bounceStiffness: 420, bounceDamping: 14 }}
            whileHover={{ y: -8, rotate: i % 2 ? -4 : 4, transition: { type: 'spring', stiffness: 500, damping: 14 } }}
            whileDrag={{ scale: 1.14, zIndex: 2 }}
          >
            {h}
          </motion.b>
        ))}
      </span>
    </>
  )
}

export function Selam({ gelap, lanjut }: { gelap: boolean; /** Bagian yang terakhir dipelajari, kalau ada. */ lanjut: { judul: string; alamat: string } | null }) {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const licin = useTransform(scrollYProgress, HENTI, JEDA, { ease: easeInOut })
  const dalam = useTransform(() => (still ? Math.round(licin.get()) : licin.get()))
  const [bab, setBab] = useState(0)
  const [kata, setKata] = useState(0)
  const gelembung = useRef<HTMLButtonElement>(null)
  const sapa = useRef(() => {})
  useMotionValueEvent(dalam, 'change', (v) => {
    if (Math.round(v) === bab) return
    setBab(Math.round(v))
    setKata(0)
  })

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
  // Saat lembar kertas naik, adegan ikut naik lebih pelan.
  const naik = useTransform(scrollYProgress, [HENTI[5], 1], ['0%', still ? '0%' : '-16%'])

  const [siap, setSiap] = useState(false)
  useEffect(() => {
    // Teks dan potretnya tampil lebih dulu. Di HP, adegan 3D menunggu lebih lama supaya guliran pertama tidak tersendat.
    let id = 0
    const mulai = () => (id = window.setTimeout(() => setSiap(true), window.matchMedia('(pointer: coarse)').matches ? 1500 : 250))
    if (document.readyState === 'complete') mulai()
    else window.addEventListener('load', mulai, { once: true })
    return () => {
      window.removeEventListener('load', mulai)
      clearTimeout(id)
    }
  }, [])

  return (
    <section
      ref={ref}
      className="selam"
      aria-label="Pembuka"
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
          {/* Potret yang sama dengan modelnya, supaya layarnya tidak kosong selama model dimuat. */}
          <motion.div className="selam-potret" style={{ opacity: heroTampak }} aria-hidden>
            <img src="/brand/magnet.webp" alt="" width="660" height="645" fetchPriority="high" />
            <img src="/brand/vira-tunjuk.webp" alt="" width="645" height="705" />
          </motion.div>
          <Jaga>
            {siap ? (
              <Suspense fallback={<div className="sel" />}>
                <Panggung dalam={dalam} arah={{ x: sx, y: sy }} still={still} gelap={gelap} gelembung={gelembung} sapa={sapa} />
              </Suspense>
            ) : (
              <div className="sel" />
            )}
          </Jaga>

          <motion.div className="hero-teks" style={{ opacity: heroTampak, visibility: heroAda }}>
            <h1>
              <motion.span style={{ y: baris1 }}>Sains yang </motion.span>
              <motion.span style={{ y: baris2 }}>bisa kamu </motion.span>
              <motion.span style={{ y: baris3 }}>
                <UbinPegang />
              </motion.span>
            </h1>
            <motion.div style={{ y: badan }}>
              <p>Biologi, Fisika, dan Kimia SMA yang bisa kamu putar, belah, dan coba sendiri. Pakai tangan, mouse, atau layar sentuh.</p>
              <div className="hero-aksi">
                <Magnetik>
                  <a className="tombol" href={lanjut?.alamat ?? '#lab'}>
                    {lanjut ? 'Lanjutkan belajar' : 'Mulai belajar'}
                  </a>
                </Magnetik>
                <a className="tombol kaca" href="#gestur">
                  Cara kerjanya
                </a>
              </div>
              <nav className="pemilih" aria-label="Selami model">
                {PILIHAN.map((p) => (
                  <a key={p.ke} href={p.ke}>
                    <img src={`/brand/${p.gambar}.webp`} alt="" width={p.lebar} height="54" /> {p.nama}
                  </a>
                ))}
              </nav>
            </motion.div>
          </motion.div>

          <Bab dalam={dalam} ke={1} className="sel-teks">
            <h2>Menembus cahaya, masuk ke dalam sel</h2>
            <p>Kromosomnya sedang berjejer di tengah, siap dipisahkan. Seret sel ini untuk melihatnya dari sisi lain.</p>
          </Bab>
          <Bab dalam={dalam} ke={2} className="molekul-teks">
            <h2>Sampai ke satu molekul air</h2>
            <p>Sebagian besar isi sel adalah air. Dua atom hidrogennya membentuk sudut 104,5° dengan oksigen di tengah.</p>
          </Bab>

          <button
            ref={gelembung}
            type="button"
            className="kata-vira"
            onClick={() => {
              sapa.current()
              setKata((k) => (k + 1) % KATA[bab].length)
            }}
          >
            <span aria-live="polite">{KATA[bab][kata]}</span>
            <small>Ketuk untuk lanjut</small>
          </button>
          <Penggaris dalam={dalam} />
          <motion.p className="hero-petunjuk" style={{ opacity: heroTampak }}>
            Gulir untuk menyelam, seret untuk memutar
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}
