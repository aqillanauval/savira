import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { CETAKAN, PASANGAN } from './aturan.ts'

/** Untai yang sedang disalin, dan empat tombol basa untuk yang tidak bisa menyeret. */
export function Basa({ ruang: r, main, onBantu }: MisiProps) {
  if (r.id !== 'dna' || !('langkah' in r)) return null
  /** Basa yang sudah berpasangan. Sebelum pilinannya terbuka, nilainya -1. */
  const { ke, sudah } = langkahKini(r, main)
  const terpasang = ke > 1 ? CETAKAN.length : ke === 1 ? sudah : -1
  return (
    <>
      <p className="j-untai" aria-label={`${Math.max(0, terpasang)} dari ${CETAKAN.length} basa sudah berpasangan`}>
        {CETAKAN.map((b, i) => (
          <span key={i} className={i < terpasang ? 'beres' : i === terpasang ? 'kini' : ''}>
            <b>{b}</b>
            <b>{i < terpasang ? PASANGAN[b] : '?'}</b>
          </span>
        ))}
      </p>
      <div className="j-basa" role="group" aria-label="Pasang basa tanpa menyeret">
        {Object.keys(PASANGAN).map((b) => (
          <button key={b} type="button" disabled={terpasang < 0 || tahap(r, main) !== 'kerja'} onClick={() => onBantu(b)}>
            {b}
          </button>
        ))}
      </div>
      <small>Bisa juga tekan hurufnya di sini atau di keyboard.</small>
    </>
  )
}
