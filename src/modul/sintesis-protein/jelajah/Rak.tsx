import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { pasangan } from '../hitung.ts'
import { BASA_RAK, GILIRAN, PERBAIKAN, muatan } from './aturan.ts'

/** Isi rak di langkah yang harus memilih keping, sebagai tombol untuk yang tidak bisa menyeret. */
export function Rak({ ruang: r, main, onBantu }: MisiProps) {
  if (!('langkah' in r) || tahap(r, main) !== 'kerja') return null
  const { langkah, sudah } = langkahKini(r, main)
  const basa = langkah?.id === 'pasang' ? BASA_RAK : langkah?.id === 'perbaiki' ? PERBAIKAN : null
  const pilihan = basa ? basa.map((b) => ({ aksi: b, teks: b })) : langkah?.id === 'antar' ? GILIRAN[sudah].rak.map((k) => ({ aksi: muatan(k), teks: pasangan(k) })) : null
  if (!pilihan) return null
  return (
    <>
      <div className="j-basa" role="group" aria-label={basa ? 'Pasang basa tanpa menyeret' : 'Antar tRNA tanpa menyeret, menurut antikodonnya'} style={{ gridTemplateColumns: `repeat(${pilihan.length}, 1fr)` }}>
        {pilihan.map((p) => (
          <button key={p.aksi} type="button" onClick={() => onBantu(p.aksi)}>
            {p.teks}
          </button>
        ))}
      </div>
      <small>{basa ? 'Bisa juga tekan hurufnya di sini atau di keyboard.' : 'Bisa juga pilih antikodonnya di sini.'}</small>
    </>
  )
}
