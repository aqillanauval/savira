import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faMoon, faSun } from '@fortawesome/free-solid-svg-icons'
import { MotionConfig, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Subjek } from '../materi/peta.ts'
import { PETA, jumlah } from '../materi/peta.ts'
import { Gestur } from './Gestur.tsx'
import { Penutup } from './Penutup.tsx'
import { Selam } from './Selam.tsx'
import { TabelMateri } from './TabelMateri.tsx'
import { Lapis, useGulirHalus, useTema } from './gerak.tsx'
import { Tiga } from './Tiga.tsx'
import { nyala } from '../modul/kemajuan.ts'
import { Kuis, PanelVira, Peringkat, PintuLab } from './komponen.tsx'

const BAGIAN = [
  ['lab', 'Lab'],
  ['gestur', 'Gestur'],
  ['materi', 'Materi'],
  ['kuis', 'Kuis'],
  ['vira', 'Tanya Vira'],
]

/** Papan yang berdiri dari posisi rebah saat masuk layar. */
function Tegak({ children }: { children: ReactNode }) {
  const still = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] })
  const rotateX = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [32, 0])
  const scale = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [0.86, 1])
  return (
    <div ref={ref}>
      <motion.div style={{ rotateX, scale, transformPerspective: 1300, transformOrigin: '50% 100%' }}>{children}</motion.div>
    </div>
  )
}

function Navigasi({ gelap, onGelap }: { gelap: boolean; onGelap: () => void }) {
  const { scrollYProgress } = useScroll()
  const [di, setDi] = useState('')
  // Tautan bagian yang sedang melintasi tengah layar ditandai.
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => setDi((lama) => (e.isIntersecting ? e.target.id : lama === e.target.id ? '' : lama))),
      { rootMargin: '-45% 0px -54%' },
    )
    BAGIAN.forEach(([id]) => io.observe(document.getElementById(id)!))
    return () => io.disconnect()
  }, [])
  return (
    <nav className="nav" aria-label="Utama">
      <a className="merek" href="#magnet">
        <img src="/brand/logo.webp" alt="SAVIRA, ke atas" width="98" height="53" />
      </a>
      {/* Di layar lebar tampil biasa; di HP menjadi popover bawaan peramban. */}
      <span id="menu" popover="auto" className="nav-tautan" onClick={(e) => e.currentTarget.matches(':popover-open') && e.currentTarget.hidePopover()}>
        {BAGIAN.map(([id, nama]) => (
          <a key={id} href={`#${id}`} aria-current={di === id ? 'location' : undefined}>
            {nama}
          </a>
        ))}
      </span>
      <button type="button" className="tema" onClick={onGelap} aria-label={gelap ? 'Pakai kertas terang' : 'Pakai kertas gelap'}>
        <FontAwesomeIcon icon={gelap ? faSun : faMoon} aria-hidden />
      </button>
      <button type="button" className="tema menu" popoverTarget="menu" aria-label="Menu">
        <FontAwesomeIcon icon={faBars} aria-hidden />
      </button>
      <motion.i className="nav-kemajuan" style={{ scaleX: scrollYProgress }} aria-hidden />
    </nav>
  )
}

const bacaLampu = () => ({ biologi: nyala('pembelahan-sel'), fisika: nyala('induksi-magnet'), kimia: nyala('bentuk-molekul') })

export function Beranda() {
  const [gelap, balikTema] = useTema()
  const [mapel, setMapel] = useState<Subjek | null>(null)
  const [lampu, setLampu] = useState(bacaLampu)
  useGulirHalus()
  // Tombol kembali bisa menampilkan halaman yang tersimpan, jadi lampunya dibaca ulang.
  useEffect(() => {
    const baca = () => setLampu(bacaLampu())
    window.addEventListener('pageshow', baca)
    return () => window.removeEventListener('pageshow', baca)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="tombol lompat" href="#lab">
        Lewati pembuka
      </a>
      <Navigasi gelap={gelap} onGelap={balikTema} />
      <Selam gelap={gelap} />
      <div className="permukaan">
        <main className="lembar">
          <section id="lab" className="blok">
            <Lapis jarak={150} putar={9} className="hias hias-lab">
              <Tiga isi="molekul" />
            </Lapis>
            <h2>Tiga lab untuk seluruh IPA SMA</h2>
            <p className="pengantar">Setiap konsep yang kamu kuasai menyalakan satu lampu, sampai seluruh kampus terang.</p>
            <div className="pintu-baris">
              <Lapis jarak={10}>
                <PintuLab subjek="biologi" nama="Biologi" isi={`${jumlah('biologi')} topik, dari virus sampai evolusi`} modul="pembelahan sel" nyala={lampu.biologi} mulai="/pembelahan-sel.html" onLihat={() => setMapel('biologi')} />
              </Lapis>
              <Lapis jarak={-60}>
                <PintuLab subjek="fisika" nama="Fisika" isi={`${jumlah('fisika')} topik, dari vektor sampai relativitas`} modul="induksi magnet" nyala={lampu.fisika} mulai="/induksi-magnet.html" onLihat={() => setMapel('fisika')} />
              </Lapis>
              <Lapis jarak={-130}>
                <PintuLab subjek="kimia" nama="Kimia" isi={`${jumlah('kimia')} topik, dari atom sampai polimer`} modul="bentuk molekul" nyala={lampu.kimia} mulai="/bentuk-molekul.html" onLihat={() => setMapel('kimia')} />
              </Lapis>
            </div>
          </section>

          <Gestur />

          <section id="materi" className="blok">
            <Lapis jarak={170} putar={-12} className="hias hias-materi">
              <Tiga isi="magnet" />
            </Lapis>
            <h2>Tabel periodik materi</h2>
            <p className="pengantar">{PETA.length} topik IPA SMA. Pilih satu untuk melihat cara mempelajarinya.</p>
            <TabelMateri subjek={mapel} onSubjek={setMapel} />
          </section>

          <section id="kuis" className="blok">
            <h2>Kuis yang menjelaskan alasannya</h2>
            <p className="pengantar">Pilih jawaban, lalu kunci. Jawaban yang keliru pun mendapat penjelasan.</p>
            <Tegak>
              <Kuis />
            </Tegak>
          </section>

          <section id="vira" className="blok">
            <h2>Bingung? Tanya Vira</h2>
            <p className="pengantar">Vira memancingmu berpikir dulu sebelum memberi jawaban.</p>
            <div className="dua">
              <Lapis jarak={-24}>
                <PanelVira />
              </Lapis>
              <Lapis jarak={46}>
                <Peringkat />
              </Lapis>
            </div>
          </section>
        </main>
        <Penutup />
      </div>
    </MotionConfig>
  )
}
