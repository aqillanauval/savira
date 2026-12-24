import { useEffect, useRef, useState } from 'react'
import '../vira/vira.css'
import { bacaKelas, hapusObrolan, saatDibuka, tanya, useObrolan } from '../vira/obrolan.ts'
import { Obrolan } from '../vira/Obrolan.tsx'
import { Tiga } from './Tiga.tsx'

const MULAI = ['Kenapa lampu mati saat magnetnya diam?', 'Apa bedanya mitosis dan meiosis?', 'Kenapa CO₂ nonpolar padahal ikatannya polar?']
const DI_SINI = {}

/** Vira di halaman depan: obrolan yang sama seperti di dalam modul, langsung di badan halaman. */
export function PanelVira() {
  const ref = useRef<HTMLElement>(null)
  const [fokus, setFokus] = useState(0)
  const { baris, sibuk } = useObrolan()
  useEffect(
    () =>
      saatDibuka(({ pesan }) => {
        ref.current!.scrollIntoView({ block: 'start' })
        setFokus((n) => n + 1)
        if (pesan) void tanya(pesan, DI_SINI, bacaKelas())
      }),
    [],
  )
  return (
    <section ref={ref} className="vira" aria-labelledby="vira-nama">
      <Tiga isi="vira" className="vira-duduk" pose={sibuk ? 'pikir' : baris.length ? 'tunjuk' : 'laptop'} />
      <header>
        <h3 id="vira-nama">Vira</h3>
        {baris.length > 0 && (
          <button type="button" onClick={hapusObrolan}>
            Hapus percakapan
          </button>
        )}
      </header>
      <Obrolan konteks={DI_SINI} fokus={fokus} mulai={MULAI} sapaan="Hai! Ada materi yang membingungkan? Tulis di bawah, atau mulai dari salah satu pertanyaan ini." />
    </section>
  )
}
