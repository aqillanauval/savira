import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { ANTENA, BAHAN_OVEN, LAMPU, PELINDUNG } from './aturan.ts'

const PILIHAN: Record<string, { pilihan: readonly { aksi: string; nama: string }[]; untuk: string }> = {
  antena: { pilihan: ANTENA, untuk: 'Pasang antena tanpa menyeret' },
  oven: { pilihan: BAHAN_OVEN, untuk: 'Pasang bahan tanpa menyeret' },
  warna: { pilihan: LAMPU, untuk: 'Pasang lampu tanpa menyeret' },
  pelindung: { pilihan: PELINDUNG, untuk: 'Beri pelindung tanpa menyeret' },
}

/** Pilihan di langkah yang harus memilih, sebagai tombol untuk yang tidak bisa menyeret. */
export function Rak({ ruang: r, main, onBantu }: MisiProps) {
  if (!('langkah' in r) || tahap(r, main) !== 'kerja') return null
  const x = PILIHAN[langkahKini(r, main).langkah?.id ?? '']
  if (!x) return null
  return (
    <>
      <div className="j-basa" role="group" aria-label={x.untuk} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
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
