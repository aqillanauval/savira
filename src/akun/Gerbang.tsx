import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRotateRight, faIdCard, faLockOpen, faMoon, faSun } from '@fortawesome/free-solid-svg-icons'
import { MotionConfig, motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { useTema } from '../beranda/gerak.tsx'
import { LoaderMerek, Tombol } from '../beranda/komponen.tsx'
import { DAFTAR } from '../modul/daftar.ts'
import { LAMA_COBA } from './aturan.ts'
import { KartuLab } from './KartuLab.tsx'
import { gayaRupa } from './rupa.ts'
import { coba, denganTujuan, kalimat, muatSesi, terkunci, ulangSesi, useSesi } from './sesi.ts'
import { KabarPoin, lamanya } from './Tanda.tsx'

const JAM_COBA = LAMA_COBA / 36e5
type Props = { modul: string; judul: string; children: ReactNode }

/** Modul dan permainannya terbuka untuk yang punya akun. Tanpa akun: satu modul, satu kali.
 *  Isinya baru dipasang setelah pemiliknya jelas, supaya kemajuan dibaca dari tempat yang benar. */
export function Gerbang({ modul, judul, children }: Props) {
  const sesi = useSesi()
  const { keadaan, akun, tamu, galat } = sesi
  const tema = useTema()
  const [, lihatLagi] = useState(0)
  useEffect(() => void muatSesi(), [])
  useEffect(() => {
    if (!tamu) return
    const id = setTimeout(() => lihatLagi((n) => n + 1), Math.max(0, tamu.habis - Date.now()) + 200)
    return () => clearTimeout(id)
  }, [tamu])

  // Server yang sedang bermasalah tidak menutup pintu bagi yang sudah masuk. Jawabannya menunggu di peramban sampai bisa dikirim.
  if (akun ? keadaan !== 'muat' : keadaan === 'siap' && tamu && !terkunci(sesi, modul))
    return (
      <>
        {children}
        <KabarPoin />
      </>
    )
  if (keadaan === 'muat')
    return (
      <div className="g-tunggu">
        <LoaderMerek />
      </div>
    )
  return (
    <Ruang judul={keadaan === 'gagal' ? 'Belum tersambung' : !tamu ? `Buka ${judul}` : tamu.habis > Date.now() ? 'Satu pintu sudah kamu pilih' : 'Masa cobamu selesai'} gambar={DAFTAR.find((m) => m.id === modul)!.permainan.gambar} pikir={keadaan === 'gagal' || !!tamu} tema={tema}>
      {keadaan === 'gagal' ? (
        <>
          <p className="pengantar">{galat}</p>
          <div className="aksi">
            <Tombol onClick={() => void ulangSesi()}>
              <FontAwesomeIcon icon={faArrowRotateRight} aria-hidden /> Coba lagi
            </Tombol>
          </div>
        </>
      ) : tamu ? (
        <Terkunci tamu={tamu} />
      ) : (
        <Pilihan modul={modul} />
      )}
    </Ruang>
  )
}

type RuangProps = { judul: string; gambar: string; pikir: boolean; tema: ReturnType<typeof useTema>; children: ReactNode }
const Ruang = ({ judul, gambar, pikir, tema: [gelap, balikTema], children }: RuangProps) => (
  <MotionConfig reducedMotion="user">
    <div className="a-masuk g-gerbang" style={gayaRupa('langit')}>
      <aside className="a-dinding">
        <a className="merek" href="/">
          <img src="/brand/logo.webp" alt="SAVIRA, ke halaman depan" width="98" height="53" />
        </a>
        <KartuLab data={{ nama: '', kelas: 'X', rupa: 'langit' }} pose={pikir ? 'pikir' : 'tunjuk'} />
      </aside>
      <main className="a-lembar">
        <div className="a-atas">
          <button type="button" className="tema" onClick={balikTema} aria-label={gelap ? 'Pakai kertas terang' : 'Pakai kertas gelap'}>
            <FontAwesomeIcon icon={gelap ? faSun : faMoon} aria-hidden />
          </button>
        </div>
        <motion.div key={judul} className="a-isi" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>
          <img className="g-gambar" src={gambar} alt="" width="800" height="320" />
          <h1>{judul}</h1>
          {children}
        </motion.div>
      </main>
    </div>
  </MotionConfig>
)

const BuatAkun = () => (
  <a className="tombol utama" href={denganTujuan('/daftar.html')}>
    <FontAwesomeIcon icon={faIdCard} aria-hidden /> Buat akun
  </a>
)
const SudahPunya = () => (
  <p className="g-punya">
    Sudah punya akun?{' '}
    <a className="tautan" href={denganTujuan('/masuk.html')}>
      Masuk
    </a>
  </p>
)

function Pilihan({ modul }: { modul: string }) {
  const [kabar, setKabar] = useState('')
  const [sibuk, setSibuk] = useState(false)
  return (
    <>
      <p className="pengantar">Dengan akun, semua modul dan permainannya terbuka. Kemajuanmu tersimpan, dan poinmu masuk papan peringkat bersama siswa lain.</p>
      <div className="aksi">
        <BuatAkun />
        <Tombol
          jenis="kaca"
          aria-busy={sibuk}
          onClick={async () => {
            if (sibuk) return
            setSibuk(true)
            const r = await coba(modul)
            setSibuk(false)
            if (!r.ok && !r.tamu) setKabar(kalimat(r))
          }}
        >
          <FontAwesomeIcon icon={faLockOpen} aria-hidden /> {sibuk ? 'Membuka pintu' : 'Coba modul ini'}
        </Tombol>
      </div>
      <p className="a-ket">
        Tanpa akun kamu bisa mencoba satu modul beserta permainannya selama {JAM_COBA} jam, hanya sekali.
      </p>
      {kabar && (
        <div className="a-kabar" role="alert">
          <p>{kabar}</p>
        </div>
      )}
      <SudahPunya />
    </>
  )
}

function Terkunci({ tamu }: { tamu: { modul: string; habis: number } }) {
  const dia = DAFTAR.find((m) => m.id === tamu.modul)
  const menit = Math.ceil((tamu.habis - Date.now()) / 6e4)
  return (
    <>
      <p className="pengantar">
        {menit > 0
          ? `Tanpa akun hanya satu modul yang terbuka, dan kamu memilih ${dia?.judul}. Buat akun untuk membuka semuanya.`
          : `Kamu sudah mencoba ${dia?.judul}. Buat akun untuk membukanya lagi bersama ${DAFTAR.length - 1} modul lain. Kalau kamu mendaftar di perangkat ini, kemajuanmu tadi ikut pindah.`}
      </p>
      <div className="aksi">
        <BuatAkun />
        {menit > 0 && (
          <a className="tombol kaca" href={`/${tamu.modul}.html`}>
            Kembali ke {dia?.judul}, sisa {lamanya(menit)}
          </a>
        )}
      </div>
      <SudahPunya />
    </>
  )
}
