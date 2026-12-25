import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faCheck, faCommentDots, faLightbulb, faLock, faRotateLeft } from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState } from 'react'
import { Opsi, Tombol } from '../beranda/komponen.tsx'
import { Tiga } from '../beranda/Tiga.tsx'
import { bukaVira } from '../vira/obrolan.ts'
import type { Soal, Susunan } from './jenis.ts'
import { acak } from './kemajuan.ts'
import { Kaya } from './teks.tsx'

type SoalProps = {
  s: Soal
  judul: string
  ke: number
  dari: number
  /** Uji akhir: satu kesempatan, lalu kuncinya dibuka. Di dalam bagian, siswa boleh mencoba lagi. */
  sekali?: boolean
  lanjut: string
  /** Dipanggil sekali, untuk kesempatan pertama. */
  onJawab: (benar: boolean, petunjuk: boolean) => void
  /** Dipanggil setiap jawaban dikunci, untuk dinilai server. Kuis contoh di halaman depan tidak dinilai. */
  onKunci?: (pilih: number, petunjuk: boolean) => void
  onLanjut: () => void
}
export function SoalKartu({ s, judul, ke, dari, sekali = false, lanjut, onJawab, onKunci, onLanjut }: SoalProps) {
  const id = useId()
  const [pilih, setPilih] = useState<number | null>(null)
  const [keliru, setKeliru] = useState<number[]>([])
  const [petunjuk, setPetunjuk] = useState(false)
  const [selesai, setSelesai] = useState(false)
  const akhir = keliru.at(-1)
  const benar = selesai && pilih === s.benar

  const kunci = () => {
    const tepat = pilih === s.benar
    onKunci?.(pilih!, petunjuk)
    if (!keliru.length) onJawab(tepat, petunjuk)
    if (!tepat) setKeliru([...keliru, pilih!])
    if (tepat || sekali) setSelesai(true)
    else setPilih(null)
  }
  const bicara = selesai || (akhir !== undefined && pilih === null) ? 'hasil' : pilih !== null ? 'yakin' : petunjuk ? 'petunjuk' : 'awal'

  return (
    <div className="kuis m-soal">
      <div className="kuis-bar">
        <span className="kuis-modul">{judul}</span>
        <span className="kuis-progres">
          Soal {ke} dari {dari}
          <i>
            <b style={{ width: `${(ke / dari) * 100}%` }} />
          </i>
        </span>
      </div>
      <p className="m-tanya" id={`${id}-tanya`}>
        {s.tanya}
      </p>
      <Opsi
        id={id}
        judul={`${id}-tanya`}
        teks={s.opsi.map((o) => o.teks)}
        status={(i) => (keliru.includes(i) ? 'keliru' : selesai ? (i === s.benar ? 'benar' : 'redup') : pilih === i ? 'terpilih' : '')}
        mati={(i) => selesai || keliru.includes(i)}
        onPilih={setPilih}
      />
      <div className="kuis-kaki">
        <Tiga isi="vira" className="kuis-vira" pose={benar ? 'sorak' : bicara === 'awal' || bicara === 'yakin' ? 'pikir' : 'tunjuk'} />
        <div className="kuis-aksi">
          <div className="kata" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={bicara + keliru.length} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                {bicara === 'hasil' ? (
                  <>
                    <strong>{benar ? 'Benar' : 'Belum tepat'}</strong>
                    <p>{s.opsi[benar ? s.benar : akhir!].alasan}</p>
                    {sekali && !benar && <p className="m-kunci">Jawabannya: {s.opsi[s.benar].alasan}</p>}
                    {!selesai && <p className="m-kunci">Pilih jawaban lain.</p>}
                  </>
                ) : (
                  <p>{bicara === 'petunjuk' ? s.petunjuk : bicara === 'yakin' ? 'Sudah yakin? Kunci jawabanmu.' : 'Baca pelan-pelan, lalu pilih satu jawaban.'}</p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="aksi">
            {selesai ? (
              <Tombol onClick={onLanjut}>
                {lanjut} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
              </Tombol>
            ) : (
              <>
                <Tombol disabled={pilih === null} onClick={kunci}>
                  <FontAwesomeIcon icon={faLock} aria-hidden /> Kunci jawaban
                </Tombol>
                <Tombol
                  jenis="kaca"
                  disabled={petunjuk}
                  onClick={() => {
                    setPetunjuk(true)
                    setPilih(null)
                  }}
                >
                  <FontAwesomeIcon icon={faLightbulb} aria-hidden /> Petunjuk
                </Tombol>
                {bicara === 'hasil' && !sekali && (
                  <Tombol jenis="kaca" onClick={() => bukaVira({ pesan: `Untuk soal "${s.tanya}" aku menjawab "${s.opsi[akhir!].teks}", tetapi belum tepat. Bantu aku menemukan bagian yang keliru.` })}>
                    <FontAwesomeIcon icon={faCommentDots} aria-hidden /> Tanya Vira
                  </Tombol>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const pegas = { type: 'spring', stiffness: 420, damping: 34 } as const

/** Menyusun kesimpulan dari potongan kalimat: ketuk untuk menaruh, ketuk lagi untuk mengambil. */
export function Susun({ s, beres, onBeres }: { s: Susunan; beres: boolean; onBeres: () => void }) {
  const semua = [...s.urutan, ...(s.pengecoh ?? [])]
  const [teracak] = useState(() => acak(semua, s.perintah.length + semua.join('').length))
  const [taruh, setTaruh] = useState<string[]>(beres ? s.urutan : [])
  const [meleset, setMeleset] = useState<number | null>(null)
  const [jadi, setJadi] = useState(beres)
  const pindah = (p: string) => {
    setMeleset(null)
    setTaruh((t) => (t.includes(p) ? t.filter((x) => x !== p) : [...t, p]))
  }
  const periksa = () => {
    const i = taruh.findIndex((p, k) => p !== s.urutan[k])
    if (i < 0 && taruh.length === s.urutan.length) {
      setJadi(true)
      onBeres()
    } else setMeleset(i < 0 ? taruh.length : i)
  }
  const potong = (p: string, i?: number) => (
    <motion.button key={p} layoutId={p} layout transition={pegas} type="button" className={`m-potong ${i !== undefined && i === meleset ? 'keliru' : ''}`} disabled={jadi} onClick={() => pindah(p)}>
      {p}
    </motion.button>
  )
  return (
    <div className={`m-susun ${jadi ? 'jadi' : ''}`}>
      <p>{s.perintah}</p>
      <div className="m-jalur" role="group" aria-label="Susunanmu">
        {taruh.map(potong)}
        {!taruh.length && <span>Ketuk potongan di bawah, mulai dari yang paling awal.</span>}
      </div>
      {!jadi && (
        <div className="m-tumpukan" role="group" aria-label="Potongan yang tersedia">
          {teracak.filter((p) => !taruh.includes(p)).map((p) => potong(p))}
        </div>
      )}
      <p className="m-susun-kabar" aria-live="polite">
        {jadi ? <Kaya isi={s.benar} /> : meleset === null ? '' : meleset < taruh.length ? `Potongan ke-${meleset + 1}, "${taruh[meleset]}", belum pas di situ.` : 'Urutannya sudah pas, tetapi masih ada potongan yang kurang.'}
      </p>
      {!jadi && (
        <div className="aksi">
          <Tombol disabled={taruh.length < 2} onClick={periksa}>
            <FontAwesomeIcon icon={faCheck} aria-hidden /> Periksa
          </Tombol>
          <Tombol jenis="kaca" disabled={!taruh.length} onClick={() => (setTaruh([]), setMeleset(null))}>
            <FontAwesomeIcon icon={faRotateLeft} aria-hidden /> Ulangi
          </Tombol>
        </div>
      )}
    </div>
  )
}
