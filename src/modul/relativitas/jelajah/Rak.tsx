import { langkahKini, tahap, type MisiProps } from '../../jelajah/aturan.ts'
import { ANGKA, BENTUK, KOMPONEN } from './aturan.ts'

const PILIHAN: Record<string, { pilihan: readonly { aksi: string; nama: string }[]; untuk: string }> = {
  rakit: { pilihan: KOMPONEN, untuk: 'Pasang komponen tanpa menyeret' },
  bentuk: { pilihan: BENTUK, untuk: 'Pasang bentuk jam tanpa menyeret' },
  gabung: { pilihan: ANGKA, untuk: 'Pasang angka tanpa menyeret' },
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
            {/* Spasi biasa, supaya satuannya boleh turun baris di tombol yang sempit. */}
            {p.nama.replace('\u00a0', ' ')}
          </button>
        ))}
      </div>
      <small>Bisa juga pilih langsung di sini.</small>
    </>
  )
}
