import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBook, faCircleCheck, faCircleXmark, faFlask } from '@fortawesome/free-solid-svg-icons'
import { motion, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import type { Subjek } from '../materi/peta.ts'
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

type PintuProps = { subjek: Subjek; nama: string; isi: string; modul: string; nyala: number; dari: number; /** Halaman modulnya, kalau sudah ada. */ mulai?: string; onLihat: () => void }
export function PintuLab({ subjek, nama, isi, modul, nyala, dari, mulai, onLihat }: PintuProps) {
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
          <Lampu nyala={nyala} total={dari} />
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
