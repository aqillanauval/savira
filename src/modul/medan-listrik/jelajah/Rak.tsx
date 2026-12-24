import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { BOLA, MUATAN, PENYEKAT } from './aturan.ts'

const PILIHAN: Record<string, { pilihan: readonly { aksi: string; nama: string }[]; untuk: string }> = {
  pasang: { pilihan: BOLA, untuk: 'Pasang bola tanpa menyeret' },
  muatan: { pilihan: MUATAN, untuk: 'Pasang muatan tanpa menyeret' },
  sekat: { pilihan: PENYEKAT, untuk: 'Selipkan penyekat tanpa menyeret' },
}

/** Pilihan di langkah yang harus memilih, sebagai tombol untuk yang tidak bisa menyeret. */
export function Rak({ ruang: r, main, onBantu }: MisiProps) {
  if (!('langkah' in r) || tahap(r, main) !== 'kerja') return null
  const x = PILIHAN[langkahKini(r, main).langkah?.id ?? '']
  if (!x) return null
  return (
    <>
      <div className="j-basa" role="group" aria-label={x.untuk} style={{ gridTemplateColumns: `repeat(${x.pilihan.length % 3 ? 2 : 3}, 1fr)` }}>
        {x.pilihan.map((p) => (
          <button key={p.aksi} type="button" onClick={() => onBantu(p.aksi)}>
            {p.nama}
          </button>
        ))}
      </div>
      <small>Bisa juga pilih langsung di sini.</small>
    </>
  )
}
