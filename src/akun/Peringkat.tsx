import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRotateRight, faChevronDown } from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { KELAS, MAPEL, NAMA_MAPEL, angka, awalMinggu, pangkat, type Akun, type Papan, type Pemain } from './aturan.ts'
import { Muka, Pilih } from './bidang.tsx'
import { gayaRupa } from './rupa.ts'
import { kalimat, minta } from './sesi.ts'

const RENTANG = ['minggu', 'semua'] as const
const LAB = ['', ...MAPEL] as const
const TINGKAT = ['', ...KELAS] as const
type Saring = { rentang: (typeof RENTANG)[number]; mapel: (typeof LAB)[number]; kelas: (typeof TINGKAT)[number] }

/** Sisa waktu sampai papan mingguan dimulai lagi. */
function sampaiSenin(kini: number) {
  const jam = Math.ceil((awalMinggu(kini) + 7 * 864e5 - kini) / 36e5)
  return jam >= 24 ? `${Math.floor(jam / 24)} hari ${jam % 24 ? `${jam % 24} jam` : ''}`.trim() : `${jam} jam`
}

export function Peringkat({ akun }: { akun: Akun }) {
  const [saring, setSaring] = useState<Saring>({ rentang: 'minggu', mapel: '', kelas: '' })
  const [papan, setPapan] = useState<Papan | null>(null)
  const [untuk, setUntuk] = useState(saring)
  const [galat, setGalat] = useState('')
  const [pada, setPada] = useState(0)
  const [buka, setBuka] = useState<string | null>(null)
  const urut = useRef(0)
  const daftar = useRef<HTMLOListElement>(null)

  const muat = useCallback(async () => {
    const ke = ++urut.current
    const r = await minta(`/api/peringkat?${new URLSearchParams(saring)}`)
    // Saringannya sudah berganti selagi menunggu.
    if (ke !== urut.current) return
    if (!r.ok) return setGalat(kalimat(r))
    setGalat('')
    setPapan(r as unknown as Papan)
    setUntuk(saring)
    setPada(Date.now())
  }, [saring])
  // Diperbarui tiap 30 detik, dan hanya selama tabnya dilihat.
  useEffect(() => {
    const segar = () => !document.hidden && void muat()
    segar()
    const id = setInterval(segar, 30_000)
    document.addEventListener('visibilitychange', segar)
    return () => {
      urut.current++
      clearInterval(id)
      document.removeEventListener('visibilitychange', segar)
    }
  }, [muat])

  const ganti = (s: Partial<Saring>) => {
    setBuka(null)
    setSaring((l) => ({ ...l, ...s }))
  }
  const lihat = useCallback((nama: string) => {
    setBuka(nama)
    setTimeout(() => daftar.current?.querySelector(`[data-nama="${nama}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60)
  }, [])
  const isi = papan?.daftar ?? []
  const diLuar = papan?.aku && !isi.some((p) => p.aku) ? papan.aku : null

  return (
    <div className="d-papan">
      <h1 tabIndex={-1}>Papan peringkat</h1>
      <p className="pengantar">{saring.rentang === 'minggu' ? `Poin sejak Senin. Semua mulai dari nol lagi dalam ${sampaiSenin(Date.now())}.` : 'Semua poin sejak kamu membuat akun.'}</p>
      <div className="d-saring">
        <Pilih judul="Waktu" nama="rentang" className="d-segmen" isi={RENTANG} kini={saring.rentang} onPilih={(rentang) => ganti({ rentang })} tampil={(x) => (x === 'minggu' ? 'Minggu ini' : 'Sepanjang waktu')} />
        <Pilih judul="Lab" nama="mapel" className="d-segmen" isi={LAB} kini={saring.mapel} onPilih={(mapel) => ganti({ mapel })} tampil={(x) => (x ? NAMA_MAPEL[x] : 'Semua')} />
        <Pilih judul="Kelas" nama="kelas" className="d-segmen" isi={TINGKAT} kini={saring.kelas} onPilih={(kelas) => ganti({ kelas })} tampil={(x) => x || 'Semua'} />
      </div>
      {galat && (
        <div className="a-kabar" role="alert">
          <p>
            {galat}{' '}
            <button type="button" className="tautan" onClick={() => void muat()}>
              Coba lagi
            </button>
          </p>
        </div>
      )}
      <div className={`d-arena ${papan && untuk !== saring ? 'ganti' : ''}`} aria-busy={!papan || untuk !== saring}>
        <Podium juara={isi.slice(0, 3)} siap={!!papan} onPilih={lihat} />
        <div className="d-kolom">
          {!papan ? (
            <ol className="d-daftar" aria-label="Memuat peringkat">
              {[0, 1, 2, 3, 4].map((i) => (
                <li key={i} className="d-kerangka" />
              ))}
            </ol>
          ) : !isi.length ? (
            <div className="d-kosong">
              <h2>Podiumnya masih kosong</h2>
              <p>{untuk.rentang === 'minggu' ? 'Belum ada yang mengumpulkan poin di sini minggu ini.' : 'Belum ada yang mengumpulkan poin di sini.'} Jawab satu soal tanpa petunjuk, dan namamu yang pertama tertulis.</p>
              <a className="tombol utama" href="/#lab">
                Pilih modul
              </a>
            </div>
          ) : (
            <ol ref={daftar} className="d-daftar">
              {isi.map((p) => (
                <BarisPemain key={p.nama} p={p} buka={buka === p.nama} onBuka={() => setBuka(buka === p.nama ? null : p.nama)} />
              ))}
              {diLuar && <BarisPemain p={diLuar} buka={buka === diLuar.nama} onBuka={() => setBuka(buka === diLuar.nama ? null : diLuar.nama)} />}
            </ol>
          )}
          {papan && (
            <p className="d-catat">
              {!akun.tampil ? (
                <>
                  Namamu disembunyikan dari papan ini. Kamu bisa mengubahnya di{' '}
                  <a className="tautan" href="#profil">
                    profil
                  </a>
                  .
                </>
              ) : (
                isi.length > 0 && !papan.aku && 'Kamu belum punya poin di sini. Jawab satu soal, dan namamu langsung masuk.'
              )}{' '}
              {papan.banyak > 50 && `Ditampilkan 50 besar dari ${angka(papan.banyak)} pemain. `}
              <span className="d-segar">
                Diperbarui pukul {new Date(pada).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                <button type="button" className="tema" onClick={() => void muat()} aria-label="Perbarui sekarang">
                  <FontAwesomeIcon icon={faArrowRotateRight} aria-hidden />
                </button>
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function BarisPemain({ p, buka, onBuka }: { p: Pemain; buka: boolean; onBuka: () => void }) {
  const total = Math.max(1, ...MAPEL.map((m) => p.mapel[m]))
  return (
    <motion.li layout="position" transition={{ type: 'spring', stiffness: 380, damping: 34 }} className={`${p.aku ? 'aku' : ''} ${p.peringkat <= 3 ? `juara j${p.peringkat}` : ''}`} data-nama={p.nama} style={gayaRupa(p.rupa)}>
      <button type="button" aria-expanded={buka} onClick={onBuka}>
        <b className="d-ke">{p.peringkat}</b>
        <Muka rupa={p.rupa} />
        <span className="d-nama">
          <strong>
            {p.nama}
            {p.aku && <em>Kamu</em>}
          </strong>
          <small>
            Kelas {p.kelas}, {pangkat(p.total).kini.nama}
          </small>
        </span>
        <span className="d-poin">
          <motion.b key={p.poin} initial={{ scale: 1.25 }} animate={{ scale: 1 }}>
            {angka(p.poin)}
          </motion.b>
          <small>poin</small>
        </span>
        <FontAwesomeIcon icon={faChevronDown} rotation={buka ? 180 : undefined} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {buka && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="d-rinci">
            <p>
              {angka(p.total)} poin sejak bergabung. Dari sini terkumpulnya:
            </p>
            <dl className="d-lab">
              {MAPEL.map((m) => (
                <div key={m} className={m}>
                  <dt>{NAMA_MAPEL[m]}</dt>
                  <dd>
                    <b>{angka(p.mapel[m])}</b>
                  </dd>
                  <span aria-hidden>
                    <i style={{ width: `${(p.mapel[m] / total) * 100}%` }} />
                  </span>
                </div>
              ))}
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  )
}

/** Tiga teratas dalam 3D. Tanpa WebGL, atau sebelum modelnya siap, podium biasa yang tampil. */
function Podium({ juara, siap, onPilih }: { juara: Pemain[]; siap: boolean; onPilih: (nama: string) => void }) {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const [hidup, setHidup] = useState(false)
  const still = useReducedMotion() ?? false
  const pilih = useRef(onPilih)
  useEffect(() => void (pilih.current = onPilih))
  const kunci = JSON.stringify(juara.map(({ nama, rupa, poin, peringkat }) => ({ nama, rupa, poin, peringkat })))
  useEffect(() => {
    const isi = JSON.parse(kunci) as Pemain[]
    let batal = false
    let lepas = () => {}
    if (isi.length)
      void Promise.all([import('../scenes/studio.ts'), import('../scenes/podium.ts')])
        .then(async ([{ pasang }, { buatPodium }]) => {
          if (batal) return
          const a = await pasang(kanvas.current!, buatPodium(isi, (i) => pilih.current(isi[i].nama)), still)
          if (batal) return a.lepas()
          lepas = a.lepas
          setHidup(true)
          // Hurufnya bisa datang setelah gambar pertama.
          setTimeout(() => !batal && a.segar(), 600)
        })
        .catch(() => setHidup(false))
    return () => {
      batal = true
      lepas()
      setHidup(false)
    }
  }, [kunci, still])
  return (
    <div className={`d-podium ${hidup ? 'siap' : ''}`} aria-hidden>
      <span className="d-podium-biasa">
        {[1, 0, 2].map((i) => {
          const j = juara[i]
          return (
            <span key={i} className={`p${i + 1}`}>
              {j && <Muka rupa={j.rupa} besar={84} />}
              <b style={j && gayaRupa(j.rupa)}>{siap && !j ? '' : i + 1}</b>
            </span>
          )
        })}
      </span>
      <canvas ref={kanvas} />
    </div>
  )
}
