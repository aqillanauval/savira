import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { SUHU, TUJUAN } from './aturan.ts'

const PILIHAN: Record<string, { pilihan: readonly { aksi: string; nama: string }[]; untuk: string }> = {
  kirim: { pilihan: TUJUAN, untuk: 'Kirim balok energi tanpa menyeret' },
  pasang: { pilihan: SUHU, untuk: 'Pasang suhu tanpa menyeret' },
}

/** Pilihan di langkah yang harus memilih, sebagai tombol untuk yang tidak bisa menyeret. */
export function Rak({ ruang: r, main, onBantu }: MisiProps) {
  if (!('langkah' in r) || tahap(r, main) !== 'kerja') return null
  const x = PILIHAN[langkahKini(r, main).langkah?.id ?? '']
  if (!x) return null
  return (
    <>
      <div className="j-basa" role="group" aria-label={x.untuk} style={{ gridTemplateColumns: x.pilihan.some((p) => p.nama.length > 9) ? '1fr' : `repeat(${x.pilihan.length}, 1fr)` }}>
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
