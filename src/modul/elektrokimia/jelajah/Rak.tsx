import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { BAGIAN_SEL, ISI_BAK, PELINDUNG } from './aturan.ts'

const PILIHAN: Record<string, { pilihan: readonly { aksi: string; pendek: string }[]; untuk: string }> = {
  rakit: { pilihan: BAGIAN_SEL, untuk: 'Pasang bagian sel tanpa menyeret' },
  gantung: { pilihan: ISI_BAK, untuk: 'Gantung benda tanpa menyeret' },
  korban: { pilihan: PELINDUNG, untuk: 'Pasang logam pelindung tanpa menyeret' },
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
            {p.pendek}
          </button>
        ))}
      </div>
      <small>Bisa juga pilih langsung di sini.</small>
    </>
  )
}
