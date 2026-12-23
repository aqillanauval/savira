import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBackwardStep, faForwardStep, faPause, faPlay } from '@fortawesome/free-solid-svg-icons'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

/** Angka gaya Indonesia, paling banyak `n` angka di belakang koma. */
export const tulis = (x: number, n = 1) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: n }).format(x).replace('-', '\u2212')

type WaktuProps = {
  label: string
  nilai: number
  /** Nama tiap perhentian: perhentian ke-i ada di nilai i. */
  henti: readonly string[]
  onUbah: (n: number) => void
  putar?: boolean
}
/** Penggeser dengan perhentian bernama. Panah keyboard melompat dari satu perhentian ke berikutnya. */
export function Waktu({ label, nilai, henti, onUbah, putar = true }: WaktuProps) {
  const maks = henti.length - 1
  const still = useReducedMotion()
  const jalan = useRef<ReturnType<typeof animate>>(null)
  const [main, setMain] = useState(false)
  const stop = () => {
    jalan.current?.stop()
    setMain(false)
  }
  useEffect(() => () => jalan.current?.stop(), [])
  const ke = (n: number) => {
    stop()
    onUbah(Math.max(0, Math.min(maks, n)))
  }
  const mainkan = () => {
    if (main) return stop()
    const dari = nilai > maks - 0.05 ? 0 : nilai
    setMain(true)
    jalan.current = animate(dari, maks, { duration: (maks - dari) * 1.7, ease: 'linear', onUpdate: onUbah, onComplete: () => setMain(false) })
  }
  return (
    <div className="m-waktu">
      <button type="button" aria-label="Tahap sebelumnya" disabled={nilai <= 0} onClick={() => ke(Math.ceil(nilai - 0.02) - 1)}>
        <FontAwesomeIcon icon={faBackwardStep} aria-hidden />
      </button>
      {putar && !still && (
        <button type="button" className="m-putar" aria-label={main ? 'Jeda' : 'Putar'} onClick={mainkan}>
          <FontAwesomeIcon icon={main ? faPause : faPlay} aria-hidden />
        </button>
      )}
      <span className="m-geser" style={{ '--isi': nilai / maks } as CSSProperties}>
        <i aria-hidden>
          {henti.map((h, i) => (
            <b key={h} className={nilai >= i - 0.02 ? 'lewat' : ''} style={{ '--di': i / maks } as CSSProperties} />
          ))}
        </i>
        <input
          type="range"
          min={0}
          max={maks}
          step={0.01}
          value={nilai}
          aria-label={label}
          aria-valuetext={henti[Math.round(nilai)]}
          onChange={(e) => ke(e.target.valueAsNumber)}
          onKeyDown={(e) => {
            const maju = e.key === 'ArrowRight' || e.key === 'ArrowUp'
            if (!maju && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown') return
            e.preventDefault()
            ke(maju ? Math.floor(nilai + 0.02) + 1 : Math.ceil(nilai - 0.02) - 1)
          }}
        />
      </span>
      <button type="button" aria-label="Tahap berikutnya" disabled={nilai >= maks} onClick={() => ke(Math.floor(nilai + 0.02) + 1)}>
        <FontAwesomeIcon icon={faForwardStep} aria-hidden />
      </button>
    </div>
  )
}

type PilihanProps<T extends string> = { label: string; nilai: T; isi: readonly (readonly [T, string])[]; onUbah: (n: T) => void }
export const Pilihan = <T extends string>({ label, nilai, isi, onUbah }: PilihanProps<T>) => (
  <div className="m-pilihan" role="group" aria-label={label}>
    {isi.map(([id, nama]) => (
      <button key={id} type="button" aria-pressed={nilai === id} onClick={() => onUbah(id)}>
        {nama}
      </button>
    ))}
  </div>
)

/** Angka-angka di bawah model. Yang berubah melompat kecil. */
export const Hitungan = ({ isi, judul }: { isi: [nama: string, nilai: string | number][]; judul?: string }) => (
  <div>
    {judul && <strong>{judul}</strong>}
    <dl className="m-hitung" aria-label={judul}>
      {isi.map(([nama, nilai]) => (
        <div key={nama}>
          <dt>{nama}</dt>
          <dd key={nilai}>{nilai}</dd>
        </div>
      ))}
    </dl>
  </div>
)
