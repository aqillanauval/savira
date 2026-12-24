import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { FRAKSI } from '../hitung.ts'
import { BOTOL, RAK_GUGUS } from './aturan.ts'

const PILIHAN: Record<string, { pilihan: readonly { aksi: string; pendek: string }[]; untuk: string; kolom: number }> = {
  pilah: { pilihan: FRAKSI.map((f) => ({ aksi: f.id, pendek: f.nama })), untuk: 'Antar molekul ke lantai tanpa menyeret', kolom: 3 },
  pasang: { pilihan: RAK_GUGUS, untuk: 'Pasang gugus tanpa menyeret', kolom: 3 },
  tuang: { pilihan: BOTOL, untuk: 'Tuang bahan tanpa menyeret', kolom: 2 },
}

/** Pilihan di langkah yang harus memilih, sebagai tombol untuk yang tidak bisa menyeret. */
export function Rak({ ruang: r, main, onBantu }: MisiProps) {
  if (!('langkah' in r) || tahap(r, main) !== 'kerja') return null
  const x = PILIHAN[langkahKini(r, main).langkah?.id ?? '']
  if (!x) return null
  return (
    <>
      <div className="j-basa" role="group" aria-label={x.untuk} style={{ gridTemplateColumns: `repeat(${x.kolom}, 1fr)` }}>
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
