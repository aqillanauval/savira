import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBookOpen, faCube, faMagnifyingGlass, faSliders, faXmark } from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, inView, motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { PETA, cocok, type Bentuk, type Kelas, type Subjek, type Topik } from '../materi/peta.ts'

const NAMA: Record<Subjek, string> = { biologi: 'Biologi', fisika: 'Fisika', kimia: 'Kimia' }
const KELAS: Kelas[] = ['X', 'XI', 'XII']
const BENTUK: Record<Bentuk, { nama: string; ikon: typeof faCube; isi: string }> = {
  lab3d: { nama: 'Lab 3D', ikon: faCube, isi: 'Model yang bisa diputar, ditarik, dan dirakit.' },
  simulasi: { nama: 'Simulasi', ikon: faSliders, isi: 'Ubah satu hal, lalu lihat grafik dan gambarnya ikut berubah.' },
  cerita: { nama: 'Cerita visual', ikon: faBookOpen, isi: 'Gambar, video pendek, dan kartu yang disusun sendiri.' },
}
const STATUS = { 1: 'Sedang dibuat', 2: 'Dibuat setelah tiga modul pertama', 3: 'Menyusul' }
/** Modul yang halamannya sudah ada, menurut simbolnya. */
const HALAMAN: Record<string, string> = { Pm: '/pembelahan-sel.html', Im: '/induksi-magnet.html', Gm: '/bentuk-molekul.html' }

type Props = { subjek: Subjek | null; onSubjek: (s: Subjek | null) => void }
export function TabelMateri({ subjek, onSubjek }: Props) {
  const [kelas, setKelas] = useState<Kelas | null>(null)
  const [cari, setCari] = useState('')
  const [pilih, setPilih] = useState<Topik>(PETA[0])
  const kartu = useRef<HTMLDialogElement>(null)
  const tabel = useRef<HTMLOListElement>(null)
  // Kelasnya dipasang langsung: merender ulang 54 petak di tengah gulir terasa tersendat.
  useEffect(() => {
    const el = tabel.current!
    el.classList.add('tunggu')
    return inView(el, () => void el.classList.replace('tunggu', 'datang'), { amount: 0.12 })
  }, [])
  const saringan = { subjek, kelas, cari }
  const ada = PETA.filter((p) => cocok(p, saringan))
  const nomor = PETA.indexOf(pilih) + 1
  const bentuk = BENTUK[pilih.bentuk]
  const bersihkan = () => {
    onSubjek(null)
    setKelas(null)
    setCari('')
  }

  return (
    <div className="materi">
      <div className="saring">
        <div className="chip-baris" role="group" aria-label="Mata pelajaran">
          <button type="button" className="chip" aria-pressed={!subjek} onClick={() => onSubjek(null)}>
            Semua
          </button>
          {(Object.keys(NAMA) as Subjek[]).map((s) => (
            <button key={s} type="button" className={`chip mapel ${s}`} aria-pressed={subjek === s} onClick={() => onSubjek(subjek === s ? null : s)}>
              <i /> {NAMA[s]}
            </button>
          ))}
        </div>
        <div className="chip-baris" role="group" aria-label="Kelas">
          {KELAS.map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={kelas === k} onClick={() => setKelas(kelas === k ? null : k)}>
              Kelas {k}
            </button>
          ))}
        </div>
        <label className="cari">
          <span className="sr">Cari materi</span>
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden />
          <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari, misalnya mitosis" />
        </label>
      </div>

      <p className="hasil-saring" aria-live="polite">
        {ada.length ? `${ada.length} topik` : 'Tidak ada topik yang cocok.'}
        {ada.length < PETA.length && (
          <button type="button" className="tautan" onClick={bersihkan}>
            Tampilkan semua
          </button>
        )}
      </p>

      <ol className="tabel" ref={tabel} onAnimationEnd={(e) => (e.target as HTMLElement).dataset.akhir && tabel.current!.classList.remove('datang')}>
        <AnimatePresence mode="popLayout" initial={false}>
          {ada.map((p) => {
            const n = PETA.indexOf(p)
            return (
              <motion.li
                key={p.simbol}
                layout
                layoutDependency={ada.length + (subjek ?? '') + (kelas ?? '') + cari}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              >
                <button
                  type="button"
                  className={`unsur ${p.subjek}`}
                  style={{ '--n': (n % 9) + Math.floor(n / 9) } as CSSProperties}
                  data-akhir={n === PETA.length - 1 || undefined}
                  aria-haspopup="dialog"
                  onClick={() => {
                    setPilih(p)
                    kartu.current!.showModal()
                  }}
                >
                  <span className="unsur-atas" aria-hidden>
                    <span>{n + 1}</span>
                    <FontAwesomeIcon icon={BENTUK[p.bentuk].ikon} />
                  </span>
                  <b aria-hidden>{p.simbol}</b>
                  <span className="unsur-nama">{p.nama}</span>
                  {p.langkah === 1 && <span className="sr">, modul pertama</span>}
                  {p.langkah === 1 && <i className="tanda" aria-hidden />}
                </button>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ol>

      <ul className="kunci">
        {Object.values(BENTUK).map((b) => (
          <li key={b.nama}>
            <FontAwesomeIcon icon={b.ikon} aria-hidden /> <b>{b.nama}.</b> {b.isi}
          </li>
        ))}
        <li>
          <i className="tanda" aria-hidden /> <b>Bertanda lampu.</b> Tiga modul yang dibuat pertama.
        </li>
      </ul>

      <dialog ref={kartu} className="kartu-materi" data-lenis-prevent aria-labelledby="judul-materi" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="kartu-isi">
          <div className={`unsur besar ${pilih.subjek}`} aria-hidden>
            <span className="unsur-atas">
              <span>{nomor}</span>
              <FontAwesomeIcon icon={bentuk.ikon} />
            </span>
            <b>{pilih.simbol}</b>
            <span className="unsur-nama">{NAMA[pilih.subjek]}</span>
          </div>
          <div className="kartu-teks">
            <h3 id="judul-materi">{pilih.judul}</h3>
            <p className="kartu-coba">{pilih.coba}</p>
            <dl>
              <div>
                <dt>Cara belajar</dt>
                <dd>
                  {bentuk.nama}. {bentuk.isi}
                </dd>
              </div>
              <div>
                <dt>Kelas</dt>
                <dd>{pilih.kelas.length ? `${pilih.kelas.join(', ')}. Bisa berbeda di sekolahmu.` : 'Belum dipastikan.'}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{HALAMAN[pilih.simbol] ? 'Sudah bisa dipelajari' : STATUS[pilih.langkah]}</dd>
              </div>
            </dl>
            {HALAMAN[pilih.simbol] && (
              <a className="tombol utama" href={HALAMAN[pilih.simbol]}>
                Mulai belajar
              </a>
            )}
          </div>
          <button type="button" className="tutup" aria-label="Tutup" onClick={() => kartu.current!.close()}>
            <FontAwesomeIcon icon={faXmark} aria-hidden />
          </button>
        </div>
      </dialog>
    </div>
  )
}
