import { useState } from 'react'
import { SoalKartu } from '../modul/Soal.tsx'
import { SEMUA } from '../modul/semua.ts'

/** Satu soal latihan sungguhan dari tiap modul. */
const CONTOH = [
  ['pembelahan-sel', 'meiosis'],
  ['induksi-magnet', 'faraday'],
  ['bentuk-molekul', 'polar'],
  ['transpor-membran', 'osmosis'],
  ['sintesis-protein', 'translasi'],
  ['metabolisme', 'enzim'],
  ['termodinamika', 'mesin'],
  ['medan-listrik', 'medan'],
  ['gelombang-elektromagnetik', 'polarisasi'],
  ['relativitas', 'postulat'],
  ['elektrokimia', 'korosi'],
  ['kimia-organik', 'gugus'],
].map(([modul, bagian]) => {
  const m = SEMUA.find((x) => x.id === modul)!
  const b = m.bagian.find((x) => x.id === bagian)!
  return { m, b, s: b.soal[0] }
})

export default function ContohKuis() {
  const [ke, setKe] = useState(0)
  const { m, b, s } = CONTOH[ke % CONTOH.length]
  const berikut = CONTOH[(ke + 1) % CONTOH.length].m
  return (
    <>
      {/* Kunci yang selalu baru membuat soalnya mulai bersih, juga saat kembali ke soal pertama. */}
      <SoalKartu key={ke} s={s} judul={m.judul} ke={(ke % CONTOH.length) + 1} dari={CONTOH.length} lanjut={`Soal ${berikut.judul.toLowerCase()}`} onJawab={() => {}} onLanjut={() => setKe(ke + 1)} />
      <p className="kuis-asal">
        Contoh soal, tidak dinilai. Diambil dari{' '}
        <a href={`/${m.id}.html#${b.id}`}>
          {m.judul}, bagian {b.judul}
        </a>
        .
      </p>
    </>
  )
}
