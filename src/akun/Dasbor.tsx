import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faArrowRotateRight, faFire, faHouse, faIdCard, faMoon, faRankingStar, faSun } from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, MotionConfig, animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Lapis, useGulirHalus, useTema } from '../beranda/gerak.tsx'
import { Lampu, LoaderMerek, Tombol } from '../beranda/komponen.tsx'
import { DAFTAR } from '../modul/daftar.ts'
import { baca, lanjutkan, nyala, type Kemajuan } from '../modul/kemajuan.ts'
import { MAPEL, NAMA_MAPEL, PANGKAT, angka, awalMinggu, beruntun, modulMapel, pangkat, tanggal, type Akun, type Mapel, type Ringkasan } from './aturan.ts'
import { Muka } from './bidang.tsx'
import { KartuLab } from './KartuLab.tsx'
import { Peringkat } from './Peringkat.tsx'
import { Profil } from './Profil.tsx'
import { gayaRupa } from './rupa.ts'
import { muatSesi, ulangSesi, useSesi } from './sesi.ts'

const TAB = [
  ['', 'Ringkasan', faHouse],
  ['peringkat', 'Peringkat', faRankingStar],
  ['profil', 'Profil', faIdCard],
] as const
type Tab = (typeof TAB)[number][0]
const dengarHash = (f: () => void) => {
  window.addEventListener('hashchange', f)
  return () => window.removeEventListener('hashchange', f)
}
const tabKini = (): Tab => TAB.find(([id]) => id === location.hash.slice(1))?.[0] ?? ''

export function Dasbor() {
  const { keadaan, akun, ringkasan, galat } = useSesi()
  const [gelap, balikTema] = useTema()
  const tab = useSyncExternalStore(dengarHash, tabKini)
  const isi = useRef<HTMLElement>(null)
  const pertama = useRef(true)
  useGulirHalus(false)
  useEffect(() => {
    void muatSesi()
    const kembali = (e: PageTransitionEvent) => e.persisted && void ulangSesi()
    window.addEventListener('pageshow', kembali)
    return () => window.removeEventListener('pageshow', kembali)
  }, [])
  useEffect(() => {
    if (keadaan === 'siap' && !akun) location.replace(`/masuk.html?ke=${encodeURIComponent(location.pathname + location.hash)}`)
  }, [keadaan, akun])
  useEffect(() => {
    document.title = `${TAB.find(([id]) => id === tab)![1]}, SAVIRA`
    if (pertama.current) return void (pertama.current = false)
    window.scrollTo({ top: 0, behavior: 'instant' })
    isi.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [tab])

  return (
    <MotionConfig reducedMotion="user">
      <nav className="nav d-nav" aria-label="Dasbor">
        <a className="merek" href="/">
          <img src="/brand/logo.webp" alt="SAVIRA, ke halaman depan" width="98" height="53" />
        </a>
        <span className="d-tab">
          {TAB.map(([id, nama, ikon]) => (
            <a key={id} href={`#${id}`} aria-current={tab === id ? 'page' : undefined}>
              {tab === id && <motion.i layoutId="d-tab" transition={{ type: 'spring', stiffness: 460, damping: 36 }} aria-hidden />}
              <span>
                <FontAwesomeIcon icon={ikon} aria-hidden /> {nama}
              </span>
            </a>
          ))}
        </span>
        <button type="button" className="tema" onClick={balikTema} aria-label={gelap ? 'Pakai kertas terang' : 'Pakai kertas gelap'}>
          <FontAwesomeIcon icon={gelap ? faSun : faMoon} aria-hidden />
        </button>
        {akun && (
          <a className="g-aku" href="#profil" aria-label={`Profil ${akun.nama}`}>
            <Muka rupa={akun.rupa} />
          </a>
        )}
      </nav>
      <main ref={isi} className="d-isi">
        {keadaan === 'gagal' ? (
          <Gagal galat={galat} />
        ) : !akun || !ringkasan ? (
          <div className="d-tunggu">
            <LoaderMerek />
          </div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {tab === 'peringkat' ? <Peringkat akun={akun} /> : tab === 'profil' ? <Profil akun={akun} /> : <RingkasanKu akun={akun} r={ringkasan} />}
            </motion.div>
          </AnimatePresence>
        )}
      </main>
    </MotionConfig>
  )
}

export const Gagal = ({ galat }: { galat?: string }) => (
  <div className="d-tunggu" role="alert">
    <img src="/brand/vira-pikir.webp" alt="" width="180" height="197" />
    <h1>Belum tersambung</h1>
    <p>{galat}</p>
    <Tombol onClick={() => void ulangSesi()}>
      <FontAwesomeIcon icon={faArrowRotateRight} aria-hidden /> Coba lagi
    </Tombol>
  </div>
)

/** Angka yang naik sampai nilainya saat pertama terlihat. */
function Angka({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const still = useReducedMotion()
  const tampak = useInView(ref, { once: true })
  useEffect(() => {
    if (!tampak || still) return void (ref.current!.textContent = angka(n))
    const a = animate(0, n, { duration: 0.9, ease: [0.2, 0, 0, 1], onUpdate: (v) => ref.current && (ref.current.textContent = angka(Math.round(v))) })
    return () => a.stop()
  }, [n, tampak, still])
  return (
    <>
      <span ref={ref} aria-hidden>
        0
      </span>
      <span className="sr">{angka(n)}</span>
    </>
  )
}

// ---------------------------------------------------------------- Ringkasan
function RingkasanKu({ akun, r }: { akun: Akun; r: Ringkasan }) {
  const [kini] = useState(Date.now)
  const [modul] = useState(() => DAFTAR.map((m) => ({ ...m, k: baca(m.id) })))
  const lanjut = lanjutkan(modul)
  const { kini: p, berikut } = pangkat(r.total)
  const api = beruntun(r.hari, kini)
  const dinding = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: dinding, offset: ['start start', 'end start'] })
  const naik = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, -130])
  return (
    <>
      <header ref={dinding} className="d-halo" style={gayaRupa(akun.rupa)}>
        <div>
          <h1 tabIndex={-1}>Halo, {akun.nama}</h1>
          <p>{berikut ? `${angka(berikut.dari - r.total)} poin lagi, dan kamu naik menjadi ${berikut.nama}.` : 'Kamu sudah di pangkat tertinggi. Bantu temanmu menyusul, ya.'}</p>
          <div className="aksi">
            <a className="tombol utama" href={lanjut?.alamat ?? '/#lab'}>
              {lanjut ? `Lanjut ke ${lanjut.judul}` : r.total ? 'Pilih modul' : 'Pilih modul pertama'} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
            </a>
            <a className="tombol kedua" href="#peringkat">
              Lihat peringkatku
            </a>
          </div>
          <dl>
            <div>
              <dt>Total poin</dt>
              <dd>
                <Angka n={r.total} />
              </dd>
            </div>
            <div>
              <dt>Minggu ini</dt>
              <dd>
                <Angka n={r.minggu} />
              </dd>
            </div>
            <div>
              <dt>Hari beruntun</dt>
              <dd className={api ? 'api' : ''}>
                <Angka n={api} /> {api > 0 && <FontAwesomeIcon icon={faFire} aria-hidden />}
              </dd>
            </div>
          </dl>
        </div>
        <motion.div className="d-gantung" style={{ y: naik }}>
          <KartuLab data={{ nama: akun.nama, kelas: akun.kelas, rupa: akun.rupa, ket: p.nama }} />
        </motion.div>
      </header>
      <Tangga akun={akun} total={r.total} />
      <section className="blok d-dua">
        <Mingguan r={r} kini={kini} />
        <TiapLab r={r} />
      </section>
      <Rak modul={modul} r={r} />
    </>
  )
}

/** Anak tangga pangkat. Temanmu berdiri di anak tangga yang sekarang, dan anak tangga berikutnya terisi sesuai poinmu. */
function Tangga({ akun, total }: { akun: Akun; total: number }) {
  const { ke, kini, berikut } = pangkat(total)
  const isi = berikut ? (total - kini.dari) / (berikut.dari - kini.dari) : 0
  return (
    <section className="blok" aria-labelledby="d-tangga">
      <h2 id="d-tangga">Tangga pangkat</h2>
      <motion.ol className="d-tangga" style={gayaRupa(akun.rupa)} initial="bawah" whileInView="atas" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.07 }}>
        {PANGKAT.map((p, i) => (
          <motion.li key={p.nama} className={i < ke ? 'lewat' : i === ke ? 'kini' : i === ke + 1 ? 'berikut' : ''} style={{ '--t': i } as never} variants={{ bawah: { y: 60, opacity: 0 }, atas: { y: 0, opacity: 1 } }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}>
            {i === ke && (
              <motion.span className="d-pion" variants={{ bawah: { y: -90, opacity: 0 }, atas: { y: 0, opacity: 1 } }} transition={{ type: 'spring', stiffness: 340, damping: 15, delay: 0.55 }}>
                <img src={`/brand/rupa-${akun.rupa}.webp`} alt="" width="96" height="96" />
              </motion.span>
            )}
            <span className="d-anak">
              {i === ke + 1 && <motion.i variants={{ bawah: { scaleY: 0 }, atas: { scaleY: isi } }} transition={{ duration: 0.8, delay: 0.7, ease: [0.2, 0, 0, 1] }} aria-hidden />}
              <b>{p.nama}</b>
              <small>{angka(p.dari)}</small>
              {i === ke && <span className="sr">, pangkatmu sekarang</span>}
            </span>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  )
}

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
function Mingguan({ r, kini }: { r: Ringkasan; kini: number }) {
  const awal = awalMinggu(kini)
  const hariIni = tanggal(kini)
  const isi = HARI.map((nama, i) => {
    const t = tanggal(awal + i * 864e5)
    return { nama, poin: r.hari[t] ?? 0, kini: t === hariIni, nanti: t > hariIni }
  })
  const maks = Math.max(50, ...isi.map((x) => x.poin))
  return (
    <div>
      <h2>Poin minggu ini</h2>
      <motion.ol className="d-batang" initial="nol" whileInView="isi" viewport={{ once: true, amount: 0.5 }} transition={{ staggerChildren: 0.05 }}>
        {isi.map((x) => (
          <li key={x.nama} className={x.kini ? 'kini' : ''}>
            <span className="sr">
              {x.nama}: {x.nanti ? 'belum tiba' : `${x.poin} poin`}
            </span>
            <span aria-hidden>
              {!x.nanti && <b>{x.poin || ''}</b>}
              <span>
                <motion.i style={{ height: `${(x.poin / maks) * 100}%` }} variants={{ nol: { scaleY: 0 }, isi: { scaleY: 1 } }} transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }} />
              </span>
              <em>{x.nama.slice(0, 3)}</em>
            </span>
          </li>
        ))}
      </motion.ol>
      {!r.minggu && <p className="d-catat">Belum ada poin minggu ini. Satu soal yang benar tanpa petunjuk bernilai 10 poin.</p>}
    </div>
  )
}

const maksMapel = (m: Mapel) => DAFTAR.filter((d) => modulMapel(m).includes(d.id)).reduce((n, d) => n + d.poin, 0)
const TiapLab = ({ r }: { r: Ringkasan }) => (
  <div>
    <h2>Poin tiap lab</h2>
    <motion.dl className="d-lab" initial="nol" whileInView="isi" viewport={{ once: true, amount: 0.5 }} transition={{ staggerChildren: 0.08 }}>
      {MAPEL.map((m) => (
        <div key={m} className={m}>
          <dt>{NAMA_MAPEL[m]}</dt>
          <dd>
            <b>{angka(r.mapel[m])}</b> dari {angka(maksMapel(m))}
          </dd>
          <span aria-hidden>
            <motion.i style={{ width: `${(r.mapel[m] / maksMapel(m)) * 100}%` }} variants={{ nol: { scaleX: 0 }, isi: { scaleX: 1 } }} transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }} />
          </span>
        </div>
      ))}
    </motion.dl>
  </div>
)

const JARAK = [14, -26, -62]
function Rak({ modul, r }: { modul: ((typeof DAFTAR)[number] & { k: Kemajuan })[]; r: Ringkasan }) {
  return (
    <section className="blok" aria-labelledby="d-rak">
      <h2 id="d-rak">Rak modulmu</h2>
      <div className="d-rak">
        {MAPEL.map((m, i) => (
          <Lapis key={m} jarak={JARAK[i]}>
            <section className={m} aria-label={NAMA_MAPEL[m]}>
              <h3>{NAMA_MAPEL[m]}</h3>
              <ul>
                {modul
                  .filter((x) => x.subjek === m)
                  .map((x) => (
                    <li key={x.id}>
                      <a href={`/${x.id}.html`}>
                        <img src={x.permainan.gambar} alt="" width="800" height="320" loading="lazy" />
                        <strong>{x.judul}</strong>
                      </a>
                      <Lampu nyala={nyala(x.k)} total={x.bagian.length} />
                      <Keterangan>
                        {angka(r.modul[x.id] ?? 0)} dari {x.poin} poin. {x.k.uji ? `Uji akhir ${x.k.uji.benar} dari ${x.k.uji.dari}.` : 'Uji akhir belum dicoba.'}
                      </Keterangan>
                      <a className="tautan" href={x.permainan.alamat}>
                        {x.permainan.judul}, {x.k.jelajah?.ruang.length ?? 0} dari {x.permainan.ruang} ruang
                      </a>
                    </li>
                  ))}
              </ul>
            </section>
          </Lapis>
        ))}
      </div>
    </section>
  )
}
const Keterangan = ({ children }: { children: ReactNode }) => <p className="d-ket">{children}</p>
