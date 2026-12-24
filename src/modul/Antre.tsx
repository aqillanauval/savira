import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck, faRotateLeft } from '@fortawesome/free-solid-svg-icons'
import { useState, type ReactNode } from 'react'
import { Tombol } from '../beranda/komponen.tsx'
import type { Atur } from './jenis.ts'
import { Pilihan } from './kendali.tsx'
import type { SisipProps } from './lab.ts'

type Isi<J extends string> = readonly (readonly [J, string])[]
/** `gambar` tampil di atas pertanyaannya. `pilihan` mengganti pilihan bersama kalau tiap kasus punya jawabannya sendiri. */
type Kasus<J extends string> = { nama: string; jawab: J; sebab: string; atur?: Atur; gambar?: ReactNode; pilihan?: Isi<J> }
/** Kasus datang satu per satu. Jawaban yang belum tepat boleh dicoba lagi, dan sebabnya baru tampil setelah tepat. */
export function Antre<J extends string>({ kasus, pilihan, label, bantuan, onAtur }: { kasus: readonly Kasus<J>[]; pilihan: Isi<J>; label: string; /** Tampil saat jawabannya belum tepat. */ bantuan: string } & SisipProps) {
  const [ke, setKe] = useState(0)
  const [jawab, setJawab] = useState<J | ''>('')
  const [sekali, setSekali] = useState(0)
  const [meleset, setMeleset] = useState(false)
  const x = kasus[ke]
  if (!x)
    return (
      <div>
        <p className="m-cerita" aria-live="polite">
          <strong>
            <FontAwesomeIcon icon={faCircleCheck} aria-hidden /> Semua {kasus.length} selesai, {sekali} tepat sekali coba
          </strong>
          {kasus.map((k) => `${k.nama.replace(/\.$/, '')}: ${(k.pilihan ?? pilihan).find(([id]) => id === k.jawab)![1].toLowerCase()}`).join('. ')}.
        </p>
        <Tombol jenis="kedua" onClick={() => (setKe(0), setSekali(0), setJawab(''), setMeleset(false))}>
          <FontAwesomeIcon icon={faRotateLeft} aria-hidden /> Ulangi
        </Tombol>
      </div>
    )
  const tepat = jawab === x.jawab
  return (
    <div className="m-antre">
      <p className="m-ket">
        {ke + 1} dari {kasus.length}
      </p>
      {x.gambar && <div className="m-grafik">{x.gambar}</div>}
      <p>
        <strong>{x.nama}</strong>
      </p>
      <Pilihan
        label={label}
        nilai={jawab}
        isi={(x.pilihan ?? pilihan) as readonly (readonly [J | '', string])[]}
        onUbah={(j) => {
          if (tepat) return
          setJawab(j)
          if (j !== x.jawab) return setMeleset(true)
          if (!meleset) setSekali(sekali + 1)
          if (x.atur) onAtur(x.atur)
        }}
      />
      <p className="m-cerita" aria-live="polite">
        {jawab ? (
          <>
            <strong>{tepat ? 'Tepat' : 'Belum tepat'}</strong>
            {tepat ? x.sebab : bantuan}
          </>
        ) : (
          'Pilih jawabanmu.'
        )}
      </p>
      <Tombol onClick={() => (setKe(ke + 1), setJawab(''), setMeleset(false))} disabled={!tepat}>
        {ke + 1 === kasus.length ? 'Lihat hasilnya' : 'Berikutnya'}
      </Tombol>
    </div>
  )
}
