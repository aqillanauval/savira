import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faArrowRight, faCheck, faCopy, faDownload, faMoon, faSun } from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { useTema } from '../beranda/gerak.tsx'
import { Tombol } from '../beranda/komponen.tsx'
import type { Kelas } from '../materi/peta.ts'
import type { NamaPose } from '../scenes/vira.ts'
import { bacaKelas } from '../vira/obrolan.ts'
import { KELAS, PANJANG_NAMA, PANJANG_SANDI, RUPA, periksaNama, periksaSandi, type Akun, type Rupa } from './aturan.ts'
import { Bidang, Centang, Pilih, PilihRupa, useIsian } from './bidang.tsx'
import { KartuLab } from './KartuLab.tsx'
import { unduhKode, type DataKartu } from './lukis.ts'
import { WARNA_RUPA, gayaRupa } from './rupa.ts'
import { akunkan, kalimat, keluar, muatSesi, tujuan, useSesi, type Jawaban } from './sesi.ts'

type Mode = 'masuk' | 'daftar' | 'lupa'
const modeKini = (): Mode => (location.pathname.endsWith('daftar.html') ? 'daftar' : location.hash === '#lupa' ? 'lupa' : 'masuk')
const JUDUL: Record<Mode, string> = { masuk: 'Masuk ke lab', daftar: 'Buat kartu labmu', lupa: 'Buka lagi akunmu' }
/** Yang diperlihatkan kartunya. Diatur formulir yang sedang dibuka. */
type Peraga = { data: DataKartu; pose: NamaPose; balik: boolean; senggol: string }
type FormProps = { peraga: Peraga; onPeraga: (p: Partial<Omit<Peraga, 'data'>> & { data?: Partial<DataKartu> }) => void; onSelesai: (akun: Akun) => void }

/** HP biasanya milik sendiri, komputer sekolah tidak. */
const punyaSendiri = () => window.matchMedia('(pointer: coarse)').matches
const lanjutKe = () => location.assign(tujuan() ?? '/dasbor.html')

export function HalamanMasuk() {
  const [mode, setMode] = useState(modeKini)
  const [gelap, balikTema] = useTema()
  const [disambut, setDisambut] = useState<string | null>(null)
  const [peraga, setPeraga] = useState<Peraga>(() => ({ data: { nama: '', kelas: bacaKelas(), rupa: RUPA.find((r) => r === new URLSearchParams(location.search).get('rupa')) ?? RUPA[Math.floor(Math.random() * RUPA.length)] }, pose: 'tunjuk', balik: false, senggol: '' }))
  const { keadaan, akun } = useSesi()
  const judul = useRef<HTMLHeadingElement>(null)
  const pertama = useRef(true)
  /** Sudah masuk sebelum halaman ini dibuka. */
  const [sudahMasuk, setSudahMasuk] = useState<Akun | null>(null)

  useEffect(() => void muatSesi(), [])
  useEffect(() => {
    if (keadaan === 'siap') setSudahMasuk(akun)
  }, [keadaan]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const kembali = () => setMode(modeKini())
    window.addEventListener('popstate', kembali)
    return () => window.removeEventListener('popstate', kembali)
  }, [])
  useEffect(() => {
    document.title = `${JUDUL[mode]}, SAVIRA`
    if (pertama.current) pertama.current = false
    else judul.current?.focus({ preventScroll: true })
    onPeraga({ balik: false, pose: 'tunjuk', data: { kode: undefined } })
  }, [mode])

  const onPeraga: FormProps['onPeraga'] = ({ data, ...p }) => setPeraga((l) => ({ ...l, ...p, data: { ...l.data, ...data } }))
  const pindah = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    history.pushState(null, '', e.currentTarget.href)
    setMode(modeKini())
  }
  const onSelesai = (a: Akun) => {
    onPeraga({ balik: false, pose: 'sorak', senggol: a.nama, data: { nama: a.nama, kelas: a.kelas, rupa: a.rupa } })
    setDisambut(a.nama)
    setTimeout(lanjutKe, 1100)
  }
  const cari = location.search
  const form = { peraga, onPeraga, onSelesai }

  return (
    <MotionConfig reducedMotion="user">
      <div className="a-masuk" style={gayaRupa(sudahMasuk?.rupa ?? peraga.data.rupa)}>
        <aside className="a-dinding">
          <a className="merek" href="/">
            <img src="/brand/logo.webp" alt="SAVIRA, ke halaman depan" width="98" height="53" />
          </a>
          <KartuLab data={sudahMasuk ? { nama: sudahMasuk.nama, kelas: sudahMasuk.kelas, rupa: sudahMasuk.rupa } : peraga.data} pose={peraga.pose} balik={peraga.balik} senggol={peraga.senggol} />
        </aside>
        <main className="a-lembar">
          <div className="a-atas">
            <nav aria-label="Akun">
              {(['masuk', 'daftar'] as const).map((m) => (
                <a key={m} href={`/${m}.html${cari}`} onClick={pindah} aria-current={mode === m || (m === 'masuk' && mode === 'lupa') ? 'page' : undefined}>
                  {(mode === m || (m === 'masuk' && mode === 'lupa')) && <motion.i layoutId="a-tab" transition={{ type: 'spring', stiffness: 460, damping: 36 }} aria-hidden />}
                  <span>{m === 'masuk' ? 'Masuk' : 'Daftar'}</span>
                </a>
              ))}
            </nav>
            <button type="button" className="tema" onClick={balikTema} aria-label={gelap ? 'Pakai kertas terang' : 'Pakai kertas gelap'}>
              <FontAwesomeIcon icon={gelap ? faSun : faMoon} aria-hidden />
            </button>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={disambut ? 'sambut' : sudahMasuk ? 'sudah' : mode} className="a-isi" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
              {disambut ? (
                <div role="status">
                  <h1>Halo, {disambut}</h1>
                  <p className="pengantar">Pintunya sudah terbuka. Sebentar ya.</p>
                </div>
              ) : sudahMasuk ? (
                <SudahMasuk akun={sudahMasuk} onKeluar={() => setSudahMasuk(null)} />
              ) : (
                <>
                  <h1 ref={judul} tabIndex={-1}>
                    {JUDUL[mode]}
                  </h1>
                  {mode === 'masuk' ? <FormMasuk {...form} lupa={`/masuk.html${cari}#lupa`} onPindah={pindah} /> : mode === 'daftar' ? <FormDaftar {...form} /> : <FormLupa {...form} />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  )
}

function SudahMasuk({ akun, onKeluar }: { akun: Akun; onKeluar: () => void }) {
  const [galat, setGalat] = useState('')
  return (
    <>
      <h1>Kamu sudah masuk</h1>
      <p className="pengantar">Kartu ini milik {akun.nama}. Kalau bukan kamu, keluar dulu supaya poinnya tidak tercampur.</p>
      <div className="aksi">
        <Tombol onClick={lanjutKe}>
          Lanjut sebagai {akun.nama} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
        </Tombol>
        <Tombol
          jenis="kaca"
          onClick={async () => {
            const r = await keluar()
            if (r.ok) onKeluar()
            else setGalat(kalimat(r))
          }}
        >
          Keluar
        </Tombol>
      </div>
      <Kabar isi={galat} />
    </>
  )
}

const Kabar = ({ isi }: { isi: ReactNode }) => (
  <div className="a-kabar" role="alert">
    {isi && (
      <motion.p key={String(isi)} initial={{ x: 0 }} animate={{ x: [0, -7, 7, -4, 0] }} transition={{ duration: 0.3 }}>
        {isi}
      </motion.p>
    )}
  </div>
)

/** Tombol kirim yang selalu bisa ditekan. Selama menunggu, tulisannya berganti dan ketukan kedua diabaikan. */
const Kirim = ({ sibuk, tunggu, children }: { sibuk: boolean; tunggu: string; children: ReactNode }) => (
  <Tombol type="submit" aria-busy={sibuk} className="a-kirim">
    {sibuk ? tunggu : children}
  </Tombol>
)

/** Mengirim formulir satu kali sampai jawabannya datang. */
function useKirim() {
  const [sibuk, setSibuk] = useState(false)
  const [kabar, setKabar] = useState('')
  const jalan = useRef(false)
  return {
    sibuk,
    kabar,
    setKabar,
    async kirim(f: () => Promise<Jawaban>): Promise<Jawaban | null> {
      if (jalan.current) return null
      jalan.current = true
      setSibuk(true)
      setKabar('')
      const r = await f()
      jalan.current = false
      setSibuk(false)
      return r
    },
  }
}

// ---------------------------------------------------------------- Masuk
function FormMasuk({ onPeraga, onSelesai, lupa, onPindah }: FormProps & { lupa: string; onPindah: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const f = useIsian({ nama: '', sandi: '' }, (v) => ({ nama: v.nama.trim() ? null : 'Tulis nama penggunamu.', sandi: v.sandi ? null : 'Tulis kata sandimu.' }))
  const [ingat, setIngat] = useState(punyaSendiri)
  const { sibuk, kabar, setKabar, kirim } = useKirim()
  const nama = f.nilai.nama.trim()
  useEffect(() => onPeraga({ data: { nama }, senggol: nama }), [nama]) // eslint-disable-line react-hooks/exhaustive-deps
  const masuk = async (e: FormEvent) => {
    e.preventDefault()
    if (!f.beres()) return
    const r = await kirim(() => akunkan('masuk', { nama, sandi: f.nilai.sandi, ingat }))
    if (!r) return
    if (r.ok) return onSelesai(r.akun!)
    onPeraga({ pose: 'pikir' })
    setKabar(r.alasan === 'cocok' ? 'Nama atau kata sandinya belum cocok. Periksa huruf besar dan kecil di kata sandimu.' : kalimat(r))
  }
  return (
    <form ref={f.wadah} className="a-form" onSubmit={masuk} noValidate>
      <Bidang label="Nama pengguna" autoComplete="username" {...f.kolom('nama')} />
      <Bidang
        label="Kata sandi"
        type="password"
        autoComplete="current-password"
        {...f.kolom('sandi')}
        onFocus={() => onPeraga({ pose: 'tutup' })}
        onBlur={() => onPeraga({ pose: 'tunjuk' })}
        onIntip={(ya) => onPeraga({ pose: ya ? 'kagum' : 'tutup' })}
      />
      <Centang name="ingat" ya={ingat} onUbah={setIngat} ket="Jangan dicentang di komputer sekolah atau warnet.">
        Tetap masuk di perangkat ini
      </Centang>
      <Kabar isi={kabar} />
      <div className="aksi">
        <Kirim sibuk={sibuk} tunggu="Membuka pintu">
          Masuk <FontAwesomeIcon icon={faArrowRight} aria-hidden />
        </Kirim>
        <a className="tautan" href={lupa} onClick={onPindah}>
          Lupa kata sandi
        </a>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------- Daftar
const LANGKAH = ['Kenalan', 'Kata sandi', 'Kode pemulihan']
const Langkah = ({ ke }: { ke: number }) => (
  <ol className="a-langkah" aria-label={`Langkah ${ke + 1} dari ${LANGKAH.length}: ${LANGKAH[ke]}`}>
    {LANGKAH.map((l, i) => (
      <li key={l} className={i < ke ? 'lewat' : i === ke ? 'kini' : ''} aria-hidden>
        <i>{i < ke ? <FontAwesomeIcon icon={faCheck} /> : i + 1}</i>
        <span>{l}</span>
      </li>
    ))}
  </ol>
)

function FormDaftar({ peraga, onPeraga, onSelesai }: FormProps) {
  const [ke, setKe] = useState(0)
  const f = useIsian({ nama: '' }, (v) => ({ nama: periksaNama(v.nama.trim()) }))
  const s = useIsian({ sandi: '' }, (v) => ({ sandi: periksaSandi(v.sandi, f.nilai.nama.trim()) }))
  const [setuju, setSetuju] = useState(false)
  const [belumSetuju, setBelumSetuju] = useState(false)
  const [ingat, setIngat] = useState(punyaSendiri)
  const [jadi, setJadi] = useState<{ akun: Akun; kode: string } | null>(null)
  const { sibuk, kabar, setKabar, kirim } = useKirim()
  const nama = f.nilai.nama.trim()
  const { kelas, rupa } = peraga.data
  useEffect(() => onPeraga({ data: { nama }, senggol: nama }), [nama]) // eslint-disable-line react-hooks/exhaustive-deps
  const wadah = useRef<HTMLDivElement>(null)
  const pindahKe = (n: number) => {
    setKe(n)
    onPeraga({ pose: n ? 'tutup' : 'tunjuk' })
    // Kursor mengikuti langkahnya, jadi pemakai keyboard dan pembaca layar tidak tertinggal.
    setTimeout(() => wadah.current?.querySelector<HTMLElement>('input:not(.sr, [type=radio], [type=checkbox]), h2')?.focus({ preventScroll: true }), 260)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const daftar = async (e: FormEvent) => {
    e.preventDefault()
    const beres = s.beres()
    setBelumSetuju(!setuju)
    if (!beres || !setuju) return
    const r = await kirim(() => akunkan('daftar', { nama, sandi: s.nilai.sandi, kelas, rupa, setuju, ingat }))
    if (!r) return
    if (r.ok) {
      setJadi({ akun: r.akun!, kode: r.kode! })
      onPeraga({ balik: true, pose: 'sorak', data: { kode: r.kode } })
      return pindahKe(2)
    }
    if (r.galat?.nama) {
      setKe(0)
      onPeraga({ pose: 'pikir' })
      return setTimeout(() => f.sorot({ nama: r.galat!.nama }), 300)
    }
    if (r.galat?.sandi) return s.sorot({ sandi: r.galat.sandi })
    setKabar(kalimat(r))
  }
  return (
    <div ref={wadah}>
      <Langkah ke={ke} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={ke} initial={{ opacity: 0, x: 36 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.2 }}>
          {ke === 0 ? (
            <form
              ref={f.wadah}
              className="a-form"
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                if (f.beres()) pindahKe(1)
              }}
            >
              <Bidang label="Nama pengguna" autoComplete="username" maxLength={PANJANG_NAMA[1]} bantuan="Terlihat di papan peringkat, jadi jangan memakai nama lengkapmu." {...f.kolom('nama')} />
              <Pilih judul="Kelas" nama="kelas" className="a-kelas" isi={KELAS} kini={kelas as Kelas} onPilih={(k) => onPeraga({ data: { kelas: k }, senggol: k })} />
              <PilihRupa kini={rupa} onPilih={(r: Rupa) => onPeraga({ data: { rupa: r } })} />
              <div className="aksi">
                <Tombol type="submit">
                  Lanjut <FontAwesomeIcon icon={faArrowRight} aria-hidden />
                </Tombol>
              </div>
            </form>
          ) : ke === 1 ? (
            <form ref={s.wadah} className="a-form" noValidate onSubmit={daftar}>
              {/* Supaya pengelola kata sandi menyimpan pasangan yang benar. */}
              <input className="sr" type="text" autoComplete="username" value={nama} readOnly tabIndex={-1} aria-hidden />
              <Bidang
                label={`Kata sandi untuk ${nama}`}
                type="password"
                autoComplete="new-password"
                bantuan={`Minimal ${PANJANG_SANDI[0]} karakter. Tiga kata yang tidak berhubungan mudah kamu ingat dan sulit ditebak.`}
                {...s.kolom('sandi')}
                onIntip={(ya) => onPeraga({ pose: ya ? 'kagum' : 'tutup' })}
              />
              <Centang
                name="setuju"
                ya={setuju}
                onUbah={(ya) => {
                  setSetuju(ya)
                  setBelumSetuju(false)
                }}
                galat={belumSetuju ? 'Centang dulu kalau orang tua atau gurumu sudah tahu.' : null}
              >
                Orang tua atau guruku tahu aku membuat akun ini, dan aku sudah membaca{' '}
                <a href="/tentang.html#privasi" target="_blank" rel="noopener">
                  data yang disimpan SAVIRA
                </a>
              </Centang>
              <Centang name="ingat" ya={ingat} onUbah={setIngat} ket="Jangan dicentang di komputer sekolah atau warnet.">
                Tetap masuk di perangkat ini
              </Centang>
              <Kabar isi={kabar} />
              <div className="aksi">
                <Kirim sibuk={sibuk} tunggu="Mencetak kartu">
                  Buat akun
                </Kirim>
                <Tombol jenis="kaca" onClick={() => pindahKe(0)}>
                  <FontAwesomeIcon icon={faArrowLeft} aria-hidden /> Kembali
                </Tombol>
              </div>
            </form>
          ) : (
            jadi && <SimpanKode akun={jadi.akun} kode={jadi.kode} onSelesai={() => onSelesai(jadi.akun)} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/** Kode hanya diperlihatkan sekali, karena server cuma menyimpan sidiknya. */
export function SimpanKode({ akun, kode, onSelesai, selesai = 'Sudah kusimpan' }: { akun: Akun; kode: string; onSelesai: () => void; selesai?: string }) {
  const [kabar, setKabar] = useState('')
  return (
    <div className="a-form a-kode">
      <h2 tabIndex={-1}>Simpan kode pemulihanmu</h2>
      <p>SAVIRA tidak meminta email, jadi kode ini satu-satunya cara membuka akunmu kalau lupa kata sandi. Kodenya tidak akan ditampilkan lagi.</p>
      <output aria-label={`Kode pemulihan ${kode.replaceAll('-', ' ')}`}>
        {kode.split('-').map((k, i) => (
          <motion.b key={i} initial={{ opacity: 0, rotateX: -80 }} animate={{ opacity: 1, rotateX: 0 }} transition={{ delay: 0.25 + i * 0.09, type: 'spring', stiffness: 260, damping: 20 }}>
            {k}
          </motion.b>
        ))}
      </output>
      <div className="aksi">
        <Tombol jenis="kedua" onClick={async () => setKabar((await unduhKode({ nama: akun.nama, kelas: akun.kelas, rupa: akun.rupa, kode }, WARNA_RUPA[akun.rupa])) ? 'Gambar kodenya sudah diunduh.' : 'Gambarnya belum bisa dibuat. Tulis kodenya di buku.')}>
          <FontAwesomeIcon icon={faDownload} aria-hidden /> Unduh gambarnya
        </Tombol>
        <Tombol
          jenis="kaca"
          onClick={() =>
            navigator.clipboard.writeText(kode).then(
              () => setKabar('Kodenya sudah disalin.'),
              () => setKabar('Belum bisa disalin otomatis. Tulis kodenya di buku.'),
            )
          }
        >
          <FontAwesomeIcon icon={faCopy} aria-hidden /> Salin
        </Tombol>
      </div>
      <p className="a-ket" role="status">
        {kabar}
      </p>
      <Tombol onClick={onSelesai}>
        {selesai} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
      </Tombol>
    </div>
  )
}

// ---------------------------------------------------------------- Lupa kata sandi
function FormLupa({ onPeraga, onSelesai }: FormProps) {
  const f = useIsian({ nama: '', kode: '', sandi: '' }, (v) => ({
    nama: v.nama.trim() ? null : 'Tulis nama penggunamu.',
    kode: v.kode.replace(/[^a-z0-9]/gi, '').length === 16 ? null : 'Kodenya 16 huruf dan angka, misalnya ABCD-EFGH-JKMN-PQRS.',
    sandi: periksaSandi(v.sandi, v.nama.trim()),
  }))
  const [jadi, setJadi] = useState<{ akun: Akun; kode: string } | null>(null)
  const { sibuk, kabar, setKabar, kirim } = useKirim()
  const nama = f.nilai.nama.trim()
  useEffect(() => onPeraga({ data: { nama }, senggol: nama }), [nama]) // eslint-disable-line react-hooks/exhaustive-deps
  if (jadi) return <SimpanKode akun={jadi.akun} kode={jadi.kode} onSelesai={() => onSelesai(jadi.akun)} />
  const pulihkan = async (e: FormEvent) => {
    e.preventDefault()
    if (!f.beres()) return
    const r = await kirim(() => akunkan('pulihkan', { nama, kode: f.nilai.kode, sandi: f.nilai.sandi }))
    if (!r) return
    if (r.ok) {
      setJadi({ akun: r.akun!, kode: r.kode! })
      return onPeraga({ balik: true, pose: 'sorak', data: { nama: r.akun!.nama, kelas: r.akun!.kelas, rupa: r.akun!.rupa, kode: r.kode } })
    }
    if (r.galat?.sandi) return f.sorot({ sandi: r.galat.sandi })
    setKabar(r.alasan === 'cocok' ? 'Nama dan kode itu belum cocok. Kode lama hangus setelah kode baru dibuat.' : kalimat(r))
  }
  return (
    <form ref={f.wadah} className="a-form" onSubmit={pulihkan} noValidate>
      <p>Pakai kode pemulihan yang kamu simpan saat mendaftar. Setelah ini kamu mendapat kode baru.</p>
      <Bidang label="Nama pengguna" autoComplete="username" {...f.kolom('nama')} />
      <Bidang label="Kode pemulihan" autoComplete="off" bantuan="Huruf besar kecil dan tanda hubungnya tidak berpengaruh." className="a-kolom-kode" {...f.kolom('kode')} />
      <Bidang label="Kata sandi baru" type="password" autoComplete="new-password" bantuan={`Minimal ${PANJANG_SANDI[0]} karakter.`} {...f.kolom('sandi')} onFocus={() => onPeraga({ pose: 'tutup' })} />
      <Kabar isi={kabar} />
      <div className="aksi">
        <Kirim sibuk={sibuk} tunggu="Memeriksa kode">
          Ganti kata sandi
        </Kirim>
      </div>
    </form>
  )
}
