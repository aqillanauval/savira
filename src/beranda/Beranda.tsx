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
import { Spesimen } from './gambar.tsx'
import { Lapis, useGulirHalus } from './gerak.tsx'
import { Kuis, PanelVira, Peringkat, PintuLab } from './komponen.tsx'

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
  return (
    <nav className="nav" aria-label="Utama" data-gaya="semesta">
      <a className="merek" href="#magnet">
        <img src="/brand/ikon-192.png" alt="" width="36" height="36" />
        <b className="wordmark">SAVIRA</b>
      </a>
      {/* Di layar lebar tampil biasa; di HP menjadi popover bawaan peramban. */}
      <span id="menu" popover="auto" className="nav-tautan" onClick={(e) => e.currentTarget.matches(':popover-open') && e.currentTarget.hidePopover()}>
        <a href="#lab">Lab</a>
        <a href="#gestur">Gestur</a>
        <a href="#materi">Materi</a>
        <a href="#kuis">Kuis</a>
        <a href="#vira">Tanya Vira</a>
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

export function Beranda() {
  const [gelap, setGelap] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [mapel, setMapel] = useState<Subjek | null>(null)
  useGulirHalus()
  useEffect(() => {
    document.documentElement.dataset.theme = gelap ? 'dark' : 'light'
  }, [gelap])

  return (
    <MotionConfig reducedMotion="user">
      <Navigasi gelap={gelap} onGelap={() => setGelap((g) => !g)} />
      <Selam />
      <div className="permukaan">
        <main className="lembar" data-gaya="kertas" data-theme={gelap ? 'dark' : 'light'}>
          <section id="lab" className="blok">
            <Lapis jarak={150} putar={9} className="hias hias-lab">
              <Spesimen subjek="kimia" />
            </Lapis>
            <h2>Tiga lab untuk seluruh IPA SMA</h2>
            <p className="pengantar">Setiap konsep yang kamu kuasai menyalakan satu lampu, sampai seluruh kampus terang.</p>
            <div className="pintu-baris">
              <Lapis jarak={10}>
                <PintuLab subjek="biologi" nama="Biologi" isi={`${jumlah('biologi')} topik, dari virus sampai evolusi`} modul="pembelahan sel" nyala={3} onLihat={() => setMapel('biologi')} />
              </Lapis>
              <Lapis jarak={-60}>
                <PintuLab subjek="fisika" nama="Fisika" isi={`${jumlah('fisika')} topik, dari vektor sampai relativitas`} modul="induksi magnet" nyala={1} onLihat={() => setMapel('fisika')} />
              </Lapis>
              <Lapis jarak={-130}>
                <PintuLab subjek="kimia" nama="Kimia" isi={`${jumlah('kimia')} topik, dari atom sampai polimer`} modul="bentuk molekul" nyala={0} onLihat={() => setMapel('kimia')} />
              </Lapis>
            </div>
          </section>

          <Gestur />

          <section id="materi" className="blok">
            <Lapis jarak={170} putar={-12} className="hias hias-materi">
              <Spesimen subjek="fisika" />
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
              <Lapis jarak={-120} putar={5} className="hias hias-vira">
                <img src="/brand/vira-penjelasan.webp" alt="" />
              </Lapis>
            </div>
          </section>
        </main>
        <Penutup />
      </div>
    </MotionConfig>
  )
}
