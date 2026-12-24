import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faFlag, faPaperPlane, faStop } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Kelas } from '../materi/peta.ts'
import { Markdown } from './Markdown.tsx'
import { bacaKelas, berhenti, cekAi, lapor, simpanKelas, tanya, tanyakan, useObrolan, type Baris, type Konteks } from './obrolan.ts'

const MAKS = 1000
const LANJUTAN = ['Jelaskan lebih sederhana', 'Beri contoh', 'Uji aku']
const ASAL = { ai: 'Dijawab AI', materi: 'Dari materi SAVIRA', bantuan: '', bahaya: '', aman: '' }

type Props = {
  konteks: Konteks
  /** Pertanyaan pembuka yang bisa langsung diketuk. */
  mulai: string[]
  sapaan: string
  /** Dinaikkan tiap kali panel dibuka, supaya kursornya langsung di kotak tulis. */
  fokus?: number
}

/** Isi obrolan: dipakai di panel melayang dan di halaman depan. */
export function Obrolan({ konteks, mulai, sapaan, fokus = 0 }: Props) {
  const { baris, sibuk, ai } = useObrolan()
  const [kelas, setKelas] = useState(bacaKelas)
  const [isi, setIsi] = useState('')
  const kotak = useRef<HTMLTextAreaElement>(null)
  const daftar = useRef<HTMLDivElement>(null)
  const ikut = useRef(true)
  const akhir = baris.at(-1)

  useEffect(() => void cekAi(), [])
  useEffect(() => {
    if (fokus) kotak.current?.focus({ preventScroll: true })
  }, [fokus])
  // Pertanyaan terakhir naik sampai ke atas lalu diam di sana, jadi jawaban panjang dibaca dari awalnya.
  useEffect(() => {
    const el = daftar.current!
    const tanyaan = [...el.querySelectorAll<HTMLElement>('.siswa')].at(-1)
    if (ikut.current && tanyaan) el.scrollTop = tanyaan.offsetTop - 14
  }, [baris, fokus])

  const kirim = (pesan: string) => {
    const p = pesan.trim()
    if (!p || sibuk) return
    ikut.current = true
    setIsi('')
    void tanya(p, konteks, kelas)
  }
  const saran = !baris.length ? mulai : sibuk || akhir?.dari !== 'vira' ? [] : akhir.jenis === 'ai' ? LANJUTAN : (akhir.lain ?? []).map(tanyakan)

  return (
    <div className="v-isi">
      <div
        ref={daftar}
        className="v-daftar"
        role="log"
        aria-label="Percakapan dengan Vira"
        aria-busy={sibuk}
        tabIndex={0}
        data-lenis-prevent
        onWheel={() => void (ikut.current = false)}
        onPointerDown={() => void (ikut.current = false)}
        onKeyDown={() => void (ikut.current = false)}
      >
        <div className="v-kata">
          <p>{sapaan}</p>
        </div>
        {baris.map((b) => (b.dari === 'siswa' ? <p key={b.id} className="v-kata siswa">{b.teks}</p> : <Jawaban key={b.id} b={b} mengalir={sibuk && b === akhir} modul={konteks.modul} />))}
        {saran.length > 0 && (
          <div className="v-saran">
            {saran.map((s) => (
              <button key={s} type="button" className="chip" onClick={() => kirim(konteks.hotspot && s === LANJUTAN[0] ? `${s}, tentang ${konteks.hotspot}` : s)}>
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
      <form
        className="v-tulis"
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          kirim(isi)
        }}
      >
        <label className="sr" htmlFor="v-pesan">
          Pertanyaan untuk Vira
        </label>
        <textarea
          ref={kotak}
          id="v-pesan"
          rows={1}
          value={isi}
          maxLength={MAKS}
          placeholder="Tulis bagian yang membingungkan"
          aria-describedby="v-catatan"
          onChange={(e) => setIsi(e.target.value)}
          onKeyDown={(e) => {
            // Enter mengirim, Shift+Enter baris baru. Saat papan ketik masih menyusun huruf, Enter hanya memilih huruf.
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            e.preventDefault()
            kirim(isi)
          }}
        />
        {sibuk ? (
          <button type="button" onClick={berhenti} aria-label="Hentikan jawaban">
            <FontAwesomeIcon icon={faStop} aria-hidden />
          </button>
        ) : (
          <button type="submit" disabled={!isi.trim()} aria-label="Kirim pertanyaan">
            <FontAwesomeIcon icon={faPaperPlane} aria-hidden />
          </button>
        )}
      </form>
      <div className="v-kaki">
        <label>
          Kelas{' '}
          <select
            value={kelas}
            onChange={(e) => {
              setKelas(e.target.value as Kelas)
              simpanKelas(e.target.value as Kelas)
            }}
          >
            <option>X</option>
            <option>XI</option>
            <option>XII</option>
          </select>
        </label>
        <p id="v-catatan">
          {isi.length > MAKS - 200 && <b>{MAKS - isi.length} huruf lagi. </b>}
          Vira bisa keliru. Periksa dengan buku atau gurumu.{' '}
          {ai ? 'Pertanyaanmu diproses Gemini dari Google, jadi jangan tulis nama lengkap, nomor HP, atau alamat.' : ai === false && 'Sekarang Vira menjawab dari materi SAVIRA, tanpa AI.'}{' '}
          <a href="/tentang.html#vira">Selengkapnya</a>
        </p>
      </div>
    </div>
  )
}

const lihat = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' })
const SEBAB = [
  ['keliru', 'Isinya keliru'],
  ['membingungkan', 'Membingungkan'],
  ['tidak-pantas', 'Tidak pantas'],
]
function Jawaban({ b, mengalir, modul }: { b: Baris; mengalir: boolean; modul?: string }) {
  const [laporan, setLaporan] = useState<'tutup' | 'pilih' | 'kirim' | 'gagal'>('tutup')
  if (!b.teks)
    return (
      <div className="v-tunggu" role="status">
        <span aria-hidden>
          <img src="/brand/vira-pikir.webp" alt="" width="44" height="48" />
        </span>
        Vira sedang berpikir
      </div>
    )
  return (
    <div className={`v-kata ${b.jenis ?? ''}`}>
      {b.sebab && <p className="v-sebab">{b.sebab} Sementara itu, ini dari materi SAVIRA.</p>}
      <Markdown isi={b.teks} mengalir={mengalir} />
      {b.terpotong && <p className="v-sebab">Jawabannya terpotong. Minta Vira melanjutkan bila perlu.</p>}
      {b.pribadi && <p className="v-sebab">Data pribadimu kuhapus sebelum pesannya diproses. Lain kali tidak usah ditulis, ya.</p>}
      {b.tautan?.map((t) => (
        <a key={t.alamat} className="tautan" href={t.alamat}>
          {t.nama} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
        </a>
      ))}
      {!mengalir && b.jenis && ASAL[b.jenis] && (
        <div className="v-asal">
          <small>{ASAL[b.jenis]}</small>
          {laporan === 'tutup' && (
            <button type="button" onClick={() => setLaporan('pilih')}>
              <FontAwesomeIcon icon={faFlag} aria-hidden /> Laporkan
            </button>
          )}
        </div>
      )}
      {laporan === 'pilih' && (
        <div ref={lihat} className="v-lapor" role="group" aria-label="Alasan melaporkan">
          <p>Pertanyaan dan jawaban ini akan dikirim ke pengelola SAVIRA. Apa masalahnya?</p>
          {SEBAB.map(([id, nama]) => (
            <button key={id} type="button" className="chip" onClick={() => lapor(b, id, modul).then(() => setLaporan('kirim'), () => setLaporan('gagal'))}>
              {nama}
            </button>
          ))}
          <button type="button" className="tautan" onClick={() => setLaporan('tutup')}>
            Batal
          </button>
        </div>
      )}
      {(laporan === 'kirim' || laporan === 'gagal') && (
        <p ref={lihat} className="v-sebab" role="status">
          {laporan === 'kirim' ? 'Laporanmu terkirim. Terima kasih sudah membantu memperbaikinya.' : 'Laporannya belum terkirim. Periksa internetmu, lalu coba lagi nanti.'}
        </p>
      )}
    </div>
  )
}
