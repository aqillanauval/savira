import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faArrowTrendUp,
  faBook,
  faCircleCheck,
  faCircleXmark,
  faFlask,
  faHandPointer,
  faLightbulb,
  faLock,
  faPaperPlane,
  faRotate,
  faSignal,
  faStar,
} from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, animate, motion, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import type { Subjek } from '../materi/peta.ts'
import { KerangkaTangan } from './gambar.tsx'
import { Tiga } from './Tiga.tsx'

const pegas = { type: 'spring', stiffness: 300, damping: 24 } as const
const pointerHalus = () => window.matchMedia('(pointer: fine)').matches

type TombolProps = ButtonHTMLAttributes<HTMLButtonElement> & { jenis?: 'utama' | 'kedua' | 'kaca' }
export const Tombol = ({ jenis = 'utama', className = '', ...p }: TombolProps) => (
  <button type="button" {...p} className={`tombol ${jenis} ${className}`} />
)

/** Menarik isinya ke arah kursor: radius 80 px, geser maksimal 10 px. */
export function Magnetik({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const x = useSpring(0, pegas)
  const y = useSpring(0, pegas)
  useEffect(() => {
    if (reduce || !pointerHalus()) return
    const move = (e: globalThis.PointerEvent) => {
      const r = ref.current!.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const near = Math.abs(dx) < r.width / 2 + 80 && Math.abs(dy) < r.height / 2 + 80
      x.set(near ? Math.max(-10, Math.min(10, dx * 0.12)) : 0)
      y.set(near ? Math.max(-10, Math.min(10, dy * 0.2)) : 0)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [reduce, x, y])
  return (
    <motion.span ref={ref} className="magnetik" style={{ x, y }}>
      {children}
    </motion.span>
  )
}

/** Lampu konsep, bentuknya bola antena Vira. */
export const Lampu = ({ nyala, total = 5 }: { nyala: number; total?: number }) => (
  <motion.span className="lampu" role="img" aria-label={`${nyala} dari ${total} konsep menyala`} initial="padam" whileInView="nyala" viewport={{ once: true, amount: 1 }} transition={{ delayChildren: 0.3, staggerChildren: 0.22 }}>
    {Array.from({ length: total }, (_, i) => (
      <i key={i}>{i < nyala && <motion.b variants={{ padam: { opacity: 0, scale: 0.4 }, nyala: { opacity: 1, scale: 1 } }} transition={pegas} />}</i>
    ))}
  </motion.span>
)

const BENDA = { biologi: 'kromosom', fisika: 'magnet', kimia: 'molekul' } as const

type PintuProps = { subjek: Subjek; nama: string; isi: string; modul: string; nyala: number; /** Halaman modulnya, kalau sudah ada. */ mulai?: string; onLihat: () => void }
export function PintuLab({ subjek, nama, isi, modul, nyala, mulai, onLihat }: PintuProps) {
  const reduce = useReducedMotion()
  const rx = useSpring(0, pegas)
  const ry = useSpring(0, pegas)
  const gerak = (e: PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 7)
    rx.set((0.5 - py) * 5)
  }
  const lepas = () => {
    rx.set(0)
    ry.set(0)
  }
  return (
    <motion.article
      className={`pintu ${subjek}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={gerak}
      onPointerLeave={lepas}
    >
      <div className="jendela">
        <Tiga isi={BENDA[subjek]} />
      </div>
      <h3>{nama}</h3>
      <p>{isi}</p>
      <div className="pintu-kaki">
        <span className="pintu-modul">
          Mulai dari {modul}
          <Lampu nyala={nyala} />
        </span>
        <span className="pintu-aksi">
          {mulai && (
            <a className="tombol utama" href={mulai}>
              Mulai belajar
            </a>
          )}
          <a className="tombol kedua" href="#materi" onClick={onLihat}>
            Lihat topik
          </a>
        </span>
      </div>
    </motion.article>
  )
}

type StatusOpsi = '' | 'terpilih' | 'benar' | 'keliru' | 'redup'
type OpsiProps = { id: string; judul: string; teks: string[]; status: (i: number) => StatusOpsi; mati: (i: number) => boolean; onPilih: (i: number) => void }
/** Empat kartu jawaban. Huruf, bentuk, dan tulisan statusnya selalu ikut, jadi warna bukan satu-satunya penanda. */
export const Opsi = ({ id, judul, teks, status, mati, onPilih }: OpsiProps) => (
  <div className="opsi" role="radiogroup" aria-labelledby={judul}>
    {teks.map((t, i) => {
      const h = 'ABCD'[i]
      const s = status(i)
      return (
        <motion.button
          key={h}
          id={`${id}-${h}`}
          type="button"
          role="radio"
          aria-checked={s === 'terpilih' || s === 'keliru'}
          disabled={mati(i)}
          className={`opsi-kartu ${h} ${s}`}
          onClick={() => onPilih(i)}
          animate={s === 'keliru' ? { x: [0, -6, 6, -4, 0] } : { x: 0 }}
          transition={{ duration: 0.3 }}
          whileTap={{ scale: 0.97 }}
        >
          <span className="huruf">
            <span>{h}</span>
          </span>
          {t}
          {s === 'benar' && (
            <em>
              <FontAwesomeIcon icon={faCircleCheck} aria-hidden /> Benar
            </em>
          )}
          {s === 'keliru' && (
            <em>
              <FontAwesomeIcon icon={faCircleXmark} aria-hidden /> Belum tepat
            </em>
          )}
        </motion.button>
      )
    })}
  </div>
)

const OPSI = [
  { id: 'A', teks: 'Kromatid saudara', alasan: 'Kromatid saudara ditarik ke kutub yang berlawanan, jadi tiap sel anak mendapat salinan yang sama.' },
  { id: 'B', teks: 'Kromosom homolog', alasan: 'Homolog berpisah pada anafase I meiosis. Pada mitosis, yang ditarik ke kutub adalah kromatid saudara.' },
  { id: 'C', teks: 'Selubung inti', alasan: 'Selubung inti sudah menghilang sebelum anafase. Yang ditarik ke kutub adalah kromatid saudara.' },
  { id: 'D', teks: 'Membran sel', alasan: 'Membran sel baru membelah saat sitokinesis. Pada anafase, yang berpisah adalah kromatid saudara.' },
]

const PETUNJUK = 'Ingat akhir metafase: sentromer terbelah. Bagian apa yang tadinya disatukan sentromer?'

export function Kuis() {
  const [pilih, setPilih] = useState<string | null>(null)
  const [kunci, setKunci] = useState(false)
  const [petunjuk, setPetunjuk] = useState(false)
  const benar = pilih === 'A'
  const alasan = OPSI.find((o) => o.id === pilih)?.alasan
  const ulang = () => {
    setPilih(null)
    setKunci(false)
    setPetunjuk(false)
  }
  return (
    <div className="kuis">
      <div className="kuis-bar">
        <span className="kuis-modul">Mitosis dan meiosis</span>
        <span className="kuis-progres">
          Soal 3 dari 10
          <i>
            <b />
          </i>
        </span>
        <span className="kuis-poin">
          <FontAwesomeIcon icon={faStar} aria-hidden /> <Angka nilai={kunci && benar ? 255 : 240} /> poin
        </span>
      </div>

      <p className="kuis-tanya" id="tanya">
        Pada anafase mitosis, bagian mana yang berpisah?
      </p>

      <Opsi
        id="opsi"
        judul="tanya"
        teks={OPSI.map((o) => o.teks)}
        status={(i) => (kunci ? (i === 0 ? 'benar' : OPSI[i].id === pilih ? 'keliru' : 'redup') : OPSI[i].id === pilih ? 'terpilih' : '')}
        mati={() => kunci}
        onPilih={(i) => setPilih(OPSI[i].id)}
      />

      <div className="kuis-kaki">
        <Tiga isi="vira" className="kuis-vira" pose={kunci ? (benar ? 'sorak' : 'tunjuk') : petunjuk ? 'tunjuk' : 'pikir'} lihat={!kunci && pilih ? `opsi-${pilih}` : undefined} />
        <div className="kuis-aksi">
          <div className="kata" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={kunci ? 'hasil' : petunjuk ? 'petunjuk' : pilih ? 'yakin' : 'awal'} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                {kunci && <strong>{benar ? 'Benar, 15 poin' : 'Belum tepat'}</strong>}
                <p>{kunci ? alasan : petunjuk ? PETUNJUK : pilih ? 'Sudah yakin? Kunci jawabanmu.' : 'Baca pelan-pelan, lalu pilih satu jawaban.'}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="aksi">
            {kunci ? (
              <Tombol onClick={ulang}>
                <FontAwesomeIcon icon={faRotate} aria-hidden /> Coba soal ini lagi
              </Tombol>
            ) : (
              <>
                <Tombol disabled={!pilih} onClick={() => setKunci(true)}>
                  <FontAwesomeIcon icon={faLock} aria-hidden /> Kunci jawaban
                </Tombol>
                <Tombol jenis="kaca" disabled={petunjuk} onClick={() => setPetunjuk(true)}>
                  <FontAwesomeIcon icon={faLightbulb} aria-hidden /> Petunjuk
                </Tombol>
              </>
            )}
          </div>
        </div>
        <figure className="kamera">
          <div className="kamera-layar">
            <KerangkaTangan />
          </div>
          <figcaption>
            <span>
              <FontAwesomeIcon icon={faSignal} aria-hidden /> Pelacakan bagus
            </span>
            <span>
              <FontAwesomeIcon icon={faHandPointer} aria-hidden /> Menunjuk
            </span>
            <small>Video tidak keluar dari perangkatmu</small>
          </figcaption>
        </figure>
      </div>
    </div>
  )
}

function Angka({ nilai }: { nilai: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const lama = useRef(nilai)
  const reduce = useReducedMotion()
  useEffect(() => {
    const c = animate(lama.current, nilai, {
      duration: reduce ? 0 : 0.6,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v))
      },
    })
    lama.current = nilai
    return () => c.stop()
  }, [nilai, reduce])
  return <span ref={ref}>{nilai}</span>
}

const muncul = { variants: { tunggu: { opacity: 0, y: 18, scale: 0.96 }, tampil: { opacity: 1, y: 0, scale: 1 } }, transition: pegas }

// Contoh jawaban. Belum tersambung ke AI dan belum diperiksa guru.
const BALASAN: [chip: string, jawaban: string][] = [
  ['Jelaskan lebih sederhana', 'Bayangkan dua buku resep, satu dari ayah dan satu dari ibu. Keduanya bertukar beberapa halaman, jadi buku yang diwariskan adalah campuran baru.'],
  ['Beri contoh', 'Misalnya kromosom dari ayah membawa alel A dan B, dari ibu a dan b. Setelah bertukar potongan, bisa muncul pasangan baru: A dengan b, atau a dengan B.'],
  ['Uji aku', 'Coba jawab: tanpa pindah silang, apakah semua sel kelamin akan sama? Petunjuknya, ingat cara pasangan homolog berpisah pada anafase I.'],
]

export function PanelVira() {
  const [balas, setBalas] = useState<number | null>(null)
  const [tulis, setTulis] = useState(false)
  return (
    <motion.section className="vira" aria-label="Contoh panel Vira" initial="tunggu" whileInView="tampil" viewport={{ once: true, amount: 0.45 }} transition={{ staggerChildren: 0.6 }}>
      <Tiga isi="vira" className="vira-duduk" pose={balas === null ? 'laptop' : 'tunjuk'} />
      <header>
        <h3>Vira</h3>
        <p>Sedang membahas kiasma</p>
      </header>
      <motion.p className="gelembung siswa" {...muncul}>
        Kenapa anak kandung bisa beda-beda, padahal orang tuanya sama?
      </motion.p>
      <motion.div className="gelembung" {...muncul}>
        <p>
          Pertanyaan bagus. Salah satu sebabnya terjadi saat profase I: kromosom homolog dari ayah dan ibu saling bertukar
          potongan. Tempat bertukarnya disebut kiasma.
        </p>
        <p>Menurutmu, apa yang terjadi kalau pertukaran itu tidak ada?</p>
      </motion.div>
      <div aria-live="polite">
        {balas !== null && (
          <motion.p key={balas} className="gelembung" initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={pegas}>
            {BALASAN[balas][1]}
          </motion.p>
        )}
      </div>
      <motion.div className="chip-baris" {...muncul}>
        {BALASAN.map(([t], i) => (
          <button key={t} type="button" className="chip" aria-pressed={balas === i} onClick={() => setBalas(balas === i ? null : i)}>
            {t}
          </button>
        ))}
      </motion.div>
      <form
        className="tulis"
        onSubmit={(e) => {
          e.preventDefault()
          setTulis(true)
        }}
      >
        <label htmlFor="tanya-vira" className="sr">
          Pertanyaan untuk Vira
        </label>
        <input id="tanya-vira" placeholder="Tanya soal kiasma, homolog, atau lainnya" maxLength={1000} onChange={() => setTulis(false)} />
        <button type="submit" aria-label="Kirim pertanyaan">
          <FontAwesomeIcon icon={faPaperPlane} aria-hidden />
        </button>
      </form>
      <small role="status">{tulis ? 'Vira belum tersambung ke AI. Untuk sekarang, coba tiga tombol di atas.' : 'Vira bisa keliru. Periksa dengan buku atau gurumu.'}</small>
    </motion.section>
  )
}

const PEMAIN = [
  { nama: 'Orbit Tenang 08', poin: 1240 },
  { nama: 'Neutron Ceria 41', poin: 1185 },
  { nama: 'Enzim Kilat 15', poin: 1130 },
  { nama: 'Atom Berani 27', poin: 1095, saya: true },
  { nama: 'Proton Santai 33', poin: 980 },
]

export function Peringkat() {
  const [bonus, setBonus] = useState(0)
  const urut = PEMAIN.map((p) => ({ ...p, poin: p.poin + (p.saya ? bonus : 0) })).sort((a, b) => b.poin - a.poin)
  return (
    <section className="papan" aria-label="Contoh papan peringkat">
      <header>
        <h3>Peringkat minggu ini</h3>
      </header>
      <ol>
        {urut.map((p, i) => (
          <motion.li key={p.nama} layout initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ ...pegas, opacity: { delay: i * 0.08 }, x: { ...pegas, delay: i * 0.08 } }} className={p.saya ? 'saya' : ''}>
            <b className="nomor">{i + 1}</b>
            <span>
              {p.nama}
              {p.saya && <small>Kamu</small>}
            </span>
            <strong>
              <Angka nilai={p.poin} />
            </strong>
          </motion.li>
        ))}
      </ol>
      <Tombol jenis="kedua" onClick={() => setBonus((b) => (b >= 120 ? 0 : b + 60))}>
        <FontAwesomeIcon icon={bonus >= 120 ? faRotate : faArrowTrendUp} aria-hidden /> {bonus >= 120 ? 'Ulangi contoh' : 'Contohkan naik peringkat'}
      </Tombol>
    </section>
  )
}

export function Lencana() {
  const [putar, setPutar] = useState(0)
  return (
    <button type="button" className="lencana" onClick={() => setPutar((p) => p + 360)}>
      <motion.span className="medali" animate={{ rotateY: putar }} transition={{ duration: 0.9, ease: [0.2, 0, 0, 1] }}>
        <img src="/brand/vira-sorak.webp" alt="" width="110" height="120" />
      </motion.span>
      <strong>Penjelajah Pertama</strong>
      <span>Ketuk untuk memutar</span>
    </button>
  )
}

export const LoaderMerek = () => (
  <div className="loader" role="status">
    <Tiga isi="logo" />
    <span>Memuat</span>
  </div>
)

export const MuatModul = () => (
  <div className="muat">
    <p>
      <FontAwesomeIcon icon={faFlask} aria-hidden /> Menyiapkan kromosom
    </p>
    <div className="bar" role="progressbar" aria-label="Contoh progres unduhan" aria-valuenow={64} aria-valuemin={0} aria-valuemax={100}>
      <i />
    </div>
    <p className="muat-angka">
      <span>1,9 dari 3,0 MB</span>
      <span>64%</span>
    </p>
    <p className="muat-tip">
      <FontAwesomeIcon icon={faBook} aria-hidden /> Tahukah kamu, sel manusia punya 46 kromosom. Model ini memakai 4 supaya mudah diikuti.
    </p>
  </div>
)
