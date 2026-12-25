import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faMoon, faSun } from '@fortawesome/free-solid-svg-icons'
import { MotionConfig, inView, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Subjek } from '../materi/peta.ts'
import { PETA, jumlah } from '../materi/peta.ts'
import { Gestur } from './Gestur.tsx'
import { Penutup } from './Penutup.tsx'
import { Selam } from './Selam.tsx'
import { TabelMateri } from './TabelMateri.tsx'
import { Lapis, useBertahap, useGulirHalus, useTema } from './gerak.tsx'
import { Tiga } from './Tiga.tsx'
import { muatSesi, useSesi } from '../akun/sesi.ts'
import { TombolAkun } from '../akun/Tanda.tsx'
import { DAFTAR } from '../modul/daftar.ts'
import { baca, lanjutkan, nyala } from '../modul/kemajuan.ts'
import { KartuAkun } from './KartuAkun.tsx'
import { Kemajuanmu } from './Kemajuanmu.tsx'
import { PintuLab } from './komponen.tsx'
import { Permainan } from './Permainan.tsx'
import { TanyaJawab } from './TanyaJawab.tsx'
import { PanelVira } from './TanyaVira.tsx'

const ContohKuis = lazy(() => import('./ContohKuis.tsx'))

const BAGIAN = [
  ['lab', 'Lab'],
  ['gestur', 'Gestur'],
  ['permainan', 'Permainan'],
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

function Navigasi({ gelap, onGelap, lengkap }: { gelap: boolean; onGelap: () => void; /** Semua bagiannya sudah terpasang. */ lengkap: boolean }) {
  const { scrollYProgress } = useScroll()
  const [di, setDi] = useState('')
  // Tautan bagian yang sedang melintasi tengah layar ditandai.
  useEffect(() => {
    if (!lengkap) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => setDi((lama) => (e.isIntersecting ? e.target.id : lama === e.target.id ? '' : lama))),
      { rootMargin: '-45% 0px -54%' },
    )
    BAGIAN.forEach(([id]) => io.observe(document.getElementById(id)!))
    return () => io.disconnect()
  }, [lengkap])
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
      <TombolAkun />
      <motion.i className="nav-kemajuan" style={{ scaleX: scrollYProgress }} aria-hidden />
    </nav>
  )
}

const ISI_PINTU: Record<Subjek, [nama: string, rentang: string]> = {
  biologi: ['Biologi', 'dari virus sampai evolusi'],
  fisika: ['Fisika', 'dari vektor sampai relativitas'],
  kimia: ['Kimia', 'dari atom sampai polimer'],
}
const JARAK = [10, -60, -130]
/** Banyaknya bagian yang dipasang bertahap di bawah pembuka. */
const BANYAK = 8
const bacaModul = () => DAFTAR.map((m) => ({ ...m, k: baca(m.id) }))

/** Soalnya dimuat saat siswa mendekat, karena membawa seluruh isi modul. */
function KuisDekat() {
  const ref = useRef<HTMLDivElement>(null)
  const [dekat, setDekat] = useState(false)
  useEffect(() => inView(ref.current!, () => setDekat(true), { margin: '900px' }), [])
  return (
    <div ref={ref} className="kuis-tempat">
      {dekat && (
        <Suspense>
          <ContohKuis />
        </Suspense>
      )}
    </div>
  )
}

export function Beranda() {
  const [gelap, balikTema] = useTema()
  const [mapel, setMapel] = useState<Subjek | null>(null)
  const [modul, setModul] = useState(bacaModul)
  const lanjut = lanjutkan(modul)
  const sesi = useSesi()
  const n = useBertahap(BANYAK)
  useGulirHalus()
  // Kemajuan dari akunnya baru lengkap setelah server menjawab.
  useEffect(() => void muatSesi(), [])
  useEffect(() => setModul(bacaModul()), [sesi.keadaan, sesi.akun?.nama])
  // Tombol kembali bisa menampilkan halaman yang tersimpan, jadi lampunya dibaca ulang.
  useEffect(() => {
    const lagi = () => setModul(bacaModul())
    window.addEventListener('pageshow', lagi)
    return () => window.removeEventListener('pageshow', lagi)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="tombol lompat" href="#lab">
        Lewati pembuka
      </a>
      <Navigasi gelap={gelap} onGelap={balikTema} lengkap={n === BANYAK} />
      <Selam gelap={gelap} lanjut={lanjut} />
      <div className="permukaan">
        <main className="lembar">
          {n > 0 && (
            <section id="lab" className="blok">
              <Lapis jarak={150} putar={9} className="hias hias-lab">
                <Tiga isi="molekul" />
              </Lapis>
              <h2>Tiga lab untuk seluruh IPA SMA</h2>
              <p className="pengantar">Setiap konsep yang kamu kuasai menyalakan satu lampu, sampai seluruh kampus terang.</p>
              <div className="pintu-baris">
                {(Object.keys(ISI_PINTU) as Subjek[]).map((subjek, i) => {
                  const [nama, rentang] = ISI_PINTU[subjek]
                  const punya = modul.filter((m) => m.subjek === subjek)
                  // Satu pintu per lab. Pintunya membuka modul pertama yang lampunya belum lengkap.
                  const m = punya.find((m) => nyala(m.k) < m.bagian.length) ?? punya[0]
                  return (
                    <Lapis key={subjek} jarak={JARAK[i]}>
                      <PintuLab subjek={subjek} nama={nama} isi={`${jumlah(subjek)} topik, ${rentang}`} modul={m.judul.toLowerCase()} nyala={nyala(m.k)} dari={m.bagian.length} mulai={`/${m.id}.html`} onLihat={() => setMapel(subjek)} />
                    </Lapis>
                  )
                })}
              </div>
            </section>
          )}

          {n > 1 && <Gestur />}

          {n > 2 && <Permainan modul={modul} sesi={sesi} />}

          {n > 3 && <KartuAkun sesi={sesi} />}

          {n > 4 && (
            <section id="materi" className="blok">
              <Lapis jarak={50} putar={-12} className="hias hias-materi">
                <Tiga isi="magnet" />
              </Lapis>
              <h2>Tabel periodik materi</h2>
              <p className="pengantar">{PETA.length} topik IPA SMA. Pilih satu untuk melihat cara mempelajarinya.</p>
              <TabelMateri subjek={mapel} onSubjek={setMapel} />
            </section>
          )}

          {n > 5 && (
            <section id="kuis" className="blok">
              <h2>Kuis yang menjelaskan alasannya</h2>
              <p className="pengantar">Tidak ada batas waktu. Jawaban yang keliru pun mendapat penjelasan, lalu kamu boleh mencoba lagi.</p>
              <Tegak>
                <KuisDekat />
              </Tegak>
            </section>
          )}

          {n > 6 && (
            <section id="vira" className="blok">
              <h2>Bingung? Tanya Vira</h2>
              <p className="pengantar">Dari istilah sampai rumus. Vira menuntunmu selangkah demi selangkah.</p>
              <div className="dua">
                <Lapis jarak={-24}>
                  <PanelVira />
                </Lapis>
                <Lapis jarak={46}>
                  <Kemajuanmu modul={modul} lanjut={lanjut} akun={sesi.akun} />
                </Lapis>
              </div>
            </section>
          )}

          {n > 7 && <TanyaJawab />}
        </main>
        {n > 7 && <Penutup />}
      </div>
    </MotionConfig>
  )
}
