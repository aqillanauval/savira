import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleExclamation, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'
import { motion } from 'motion/react'
import { useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { NAMA_RUPA, RUPA, type Rupa } from './aturan.ts'
import { gayaRupa } from './rupa.ts'

type Galat = Record<string, string | null | undefined>
/** Isian formulir. Kekeliruan baru ditunjukkan setelah siswa meninggalkan kolomnya, dan hilang begitu ia memperbaikinya. */
export function useIsian<T extends Record<string, string>>(awal: T, periksa: (v: T) => Galat) {
  const [nilai, setNilai] = useState(awal)
  const [galat, setGalat] = useState<Galat>({})
  const wadah = useRef<HTMLFormElement>(null)
  const sorot = (g: Galat) => {
    setGalat(g)
    const pertama = Object.keys(g).find((k) => g[k])
    if (pertama) wadah.current?.querySelector<HTMLElement>(`[name="${pertama}"]`)?.focus()
    return !pertama
  }
  return {
    nilai,
    wadah,
    galat,
    setNilai,
    /** Menampilkan kekeliruan, lalu menaruh kursor di kolom pertama yang perlu diperbaiki. Benar kalau semuanya beres. */
    sorot,
    beres: () => sorot(periksa(nilai)),
    kolom: (nama: keyof T & string) => ({
      name: nama,
      value: nilai[nama],
      galat: galat[nama],
      onChange: (e: { target: { value: string } }) => {
        const v = e.target.value
        setNilai((l) => ({ ...l, [nama]: v }))
        setGalat((l) => ({ ...l, [nama]: null }))
      },
      onBlur: () => nilai[nama] && setGalat((l) => ({ ...l, [nama]: periksa(nilai)[nama] })),
    }),
  }
}

type BidangProps = InputHTMLAttributes<HTMLInputElement> & { label: string; bantuan?: ReactNode; galat?: string | null; onIntip?: (terlihat: boolean) => void }
/** Kolom teks. Kolom sandi mendapat tombol untuk melihat isinya. */
export function Bidang({ label, bantuan, galat, type = 'text', onIntip, ...p }: BidangProps) {
  const id = useId()
  const [intip, setIntip] = useState(false)
  const sandi = type === 'password'
  return (
    <div className={`a-bidang ${galat ? 'galat' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <span className="a-kotak">
        <input id={id} type={sandi && intip ? 'text' : type} required aria-invalid={galat ? true : undefined} aria-describedby={`${id}-ket`} autoCapitalize="none" spellCheck={false} {...p} />
        {sandi && (
          <button
            type="button"
            aria-label={intip ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
            aria-pressed={intip}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setIntip(!intip)
              onIntip?.(!intip)
            }}
          >
            <FontAwesomeIcon icon={intip ? faEyeSlash : faEye} aria-hidden />
          </button>
        )}
      </span>
      <p id={`${id}-ket`} className="a-ket" role={galat ? 'alert' : undefined}>
        {galat ? (
          <>
            <FontAwesomeIcon icon={faCircleExclamation} aria-hidden /> {galat}
          </>
        ) : (
          bantuan
        )}
      </p>
    </div>
  )
}

type CentangProps = { ya: boolean; onUbah: (ya: boolean) => void; name: string; galat?: string | null; children: ReactNode; ket?: ReactNode }
export function Centang({ ya, onUbah, name, galat, children, ket }: CentangProps) {
  const id = useId()
  return (
    <div className={`a-centang ${galat ? 'galat' : ''}`}>
      <label>
        <input type="checkbox" name={name} checked={ya} onChange={(e) => onUbah(e.target.checked)} aria-invalid={galat ? true : undefined} aria-describedby={ket || galat ? id : undefined} />
        <span>{children}</span>
      </label>
      {(galat || ket) && (
        <p id={id} className="a-ket" role={galat ? 'alert' : undefined}>
          {galat ?? ket}
        </p>
      )}
    </div>
  )
}

type PilihProps<T extends string> = { judul: string; nama: string; isi: readonly T[]; kini: T; onPilih: (x: T) => void; tampil?: (x: T) => ReactNode; className?: string }
/** Satu pilihan dari beberapa. Radio bawaan peramban, jadi tombol panah langsung bekerja. */
export function Pilih<T extends string>({ judul, nama, isi, kini, onPilih, tampil = (x) => x, className = '' }: PilihProps<T>) {
  const id = useId()
  return (
    <fieldset className={`a-pilih ${className}`}>
      <legend>{judul}</legend>
      <div>
        {isi.map((x) => (
          <label key={x} className={x === kini ? 'kini' : ''}>
            <input type="radio" name={`${nama}${id}`} value={x} checked={x === kini} onChange={() => onPilih(x)} />
            {x === kini && <motion.i layoutId={`${nama}${id}`} transition={{ type: 'spring', stiffness: 500, damping: 36 }} aria-hidden />}
            <span>{tampil(x)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export const PilihRupa = ({ kini, onPilih }: { kini: Rupa; onPilih: (r: Rupa) => void }) => (
  <Pilih
    judul="Pilih temanmu"
    nama="rupa"
    className="a-rupa"
    isi={RUPA}
    kini={kini}
    onPilih={onPilih}
    tampil={(r) => (
      <span style={gayaRupa(r)}>
        <img src={`/brand/rupa-${r}.webp`} alt="" width="72" height="72" />
        {NAMA_RUPA[r]}
      </span>
    )}
  />
)

export const Muka = ({ rupa, besar = 44 }: { rupa: Rupa; besar?: number }) => (
  <span className="muka" style={{ ...gayaRupa(rupa), width: besar, height: besar }}>
    <img src={`/brand/rupa-${rupa}.webp`} alt="" width={besar} height={besar} />
  </span>
)
