import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown, faArrowRight, faBars, faCircle, faCircleCheck, faCircleXmark, faCommentDots, faCube, faHand, faLightbulb, faMoon, faPenToSquare, faSun } from '@fortawesome/free-solid-svg-icons'
import { MotionConfig, motion, useReducedMotion } from 'motion/react'
import { Suspense, lazy, memo, useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { Tombol } from '../beranda/komponen.tsx'
import { useGulirHalus, useTema } from '../beranda/gerak.tsx'
import { Tiga } from '../beranda/Tiga.tsx'
import { Gerbang } from '../akun/Gerbang.tsx'
import { nilai } from '../akun/sesi.ts'
import { TombolAkun } from '../akun/Tanda.tsx'
import { bukaVira, catatUji } from '../vira/obrolan.ts'
import type { Atur, Bagian, Blok, Modul } from './jenis.ts'
import type { Lab } from './lab.ts'
import { TINGKAT, baca, catatJawaban, simpan, tingkat, type Catatan, type Kemajuan } from './kemajuan.ts'
import { Model } from './Model.tsx'
import { SoalKartu, Susun } from './Soal.tsx'
import { KartuIstilah, Kaya, Rumus } from './teks.tsx'

const ViraMelayang = lazy(() => import('../vira/ViraMelayang.tsx'))

const lihatHash = (f: () => void) => {
  window.addEventListener('hashchange', f)
  return () => window.removeEventListener('hashchange', f)
}
const useHash = () => useSyncExternalStore(lihatHash, () => location.hash.slice(1))

/** Lampu satu bagian: kecil, penuh, lalu bercincin. Tulisannya ikut, jadi tidak bergantung pada warna. */
const LampuBagian = ({ c, sebut = false }: { c?: Catatan; sebut?: boolean }) => (
  <span className={`m-lampu t${tingkat(c)}`}>
    <i aria-hidden />
    <span className={sebut ? '' : 'sr'}>{TINGKAT[tingkat(c)]}</span>
  </span>
)

type Umum = { modul: Modul; lab: Lab; k: Kemajuan; onCatat: (id: string, ubah: (c: Catatan) => Catatan) => void }

type HalamanProps = { modul: Modul; lab: Lab }
export const HalamanModul = (p: HalamanProps) => (
  <Gerbang modul={p.modul.id} judul={p.modul.judul}>
    <IsiModul {...p} />
  </Gerbang>
)

function IsiModul({ modul, lab }: HalamanProps) {
  const di = useHash()
  const [gelap, balikTema] = useTema()
  const [k, setK] = useState(() => baca(modul.id))
  const isi = useRef<HTMLElement>(null)
  const pertama = useRef(true)
  /** Uji akhir sedang dikerjakan: Vira tidak bisa ditanya dulu. */
  const [ujian, setUjian] = useState(false)
  useGulirHalus(false)
  // Kemajuan permainan ditulis oleh halamannya sendiri, jadi jangan ditimpa dengan salinan lama.
  useEffect(() => simpan(modul.id, { ...k, jelajah: baca(modul.id).jelajah }), [modul.id, k])
  useEffect(() => {
    const kembali = (e: PageTransitionEvent) => e.persisted && setK(baca(modul.id))
    window.addEventListener('pageshow', kembali)
    return () => window.removeEventListener('pageshow', kembali)
  }, [modul.id])

  const nomor = modul.bagian.findIndex((b) => b.id === di)
  const judul = nomor >= 0 ? modul.bagian[nomor].judul : di === 'uji' ? 'Uji akhir' : di === 'rangkuman' ? 'Rangkuman' : modul.judul
  useEffect(() => {
    document.title = judul === modul.judul ? `${judul}, SAVIRA` : `${judul} (${modul.judul}), SAVIRA`
    if (pertama.current) {
      pertama.current = false
      return
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    isi.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [judul, modul.judul])

  const onCatat = useCallback((id: string, ubah: (c: Catatan) => Catatan) => setK((l) => ({ ...l, bagian: { ...l.bagian, [id]: ubah(l.bagian[id] ?? {}) } })), [])
  const umum = { modul, lab, k, onCatat }
  const b = modul.bagian[nomor]

  return (
    <MotionConfig reducedMotion="user">
      <KartuIstilah glosarium={modul.glosarium}>
        <nav className="nav m-nav" aria-label="Modul">
          <a className="merek" href="/">
            <img src="/brand/logo.webp" alt="SAVIRA, ke halaman depan" width="98" height="53" />
          </a>
          <a className="m-nav-judul" href="#">
            {modul.judul}
          </a>
          <span id="menu" popover="auto" className="nav-tautan" onClick={(e) => e.currentTarget.matches(':popover-open') && e.currentTarget.hidePopover()}>
            <a className="m-nav-sampul" href="#" aria-current={di === '' ? 'page' : undefined}>
              {modul.judul}
            </a>
            {modul.bagian.map((b, i) => (
              <a key={b.id} href={`#${b.id}`} aria-current={di === b.id ? 'page' : undefined}>
                <b>{i + 1}</b>
                <span className="m-nav-nama">{b.judul}</span>
                <LampuBagian c={k.bagian[b.id]} />
              </a>
            ))}
            <a href="#uji" aria-current={di === 'uji' ? 'page' : undefined}>
              Uji
            </a>
          </span>
          <button type="button" className="tema" onClick={balikTema} aria-label={gelap ? 'Pakai kertas terang' : 'Pakai kertas gelap'}>
            <FontAwesomeIcon icon={gelap ? faSun : faMoon} aria-hidden />
          </button>
          <button type="button" className="tema menu" popoverTarget="menu" aria-label="Daftar bagian">
            <FontAwesomeIcon icon={faBars} aria-hidden />
          </button>
          <TombolAkun />
        </nav>
        <main ref={isi} key={di} className="m-isi">
          {b ? <HalamanBagian {...umum} b={b} nomor={nomor} /> : di === 'uji' ? <Uji {...umum} onNilai={(uji) => setK((l) => ({ ...l, uji }))} onAktif={setUjian} /> : di === 'rangkuman' ? <Rangkuman {...umum} /> : <Sampul {...umum} />}
        </main>
        {!ujian && (
          <Suspense>
            <ViraMelayang modul={modul.id} judul={modul.judul} bagian={b} mulai={b ? [b.tanya, `Jelaskan ${b.judul}`, `Apa yang sering keliru tentang ${b.judul}?`] : modul.bagian.slice(0, 3).map((x) => x.tanya)} />
          </Suspense>
        )}
      </KartuIstilah>
    </MotionConfig>
  )
}

const BelumDiperiksa = ({ modul }: { modul: Modul }) => (modul.reviewStatus === 'reviewed' ? null : <p className="m-belum">Materi ini belum diperiksa guru. Kalau ada yang berbeda dengan bukumu, tanyakan ke gurumu.</p>)

// ---------------------------------------------------------------- Sampul
function Sampul({ modul, lab, k }: Umum) {
  const [atur, setAtur] = useState(lab.sampul.atur)
  const lanjut = modul.bagian.find((b) => tingkat(k.bagian[b.id]) < 2)
  const mulai = Object.keys(k.bagian).length > 0
  const main = modul.jelajah
  const ruang = k.jelajah?.ruang.length ?? 0
  return (
    <>
      <header className={`m-sampul ${modul.subjek}`}>
        <div className="m-sampul-teks">
          <h1 tabIndex={-1} style={{ '--huruf': Math.max(...modul.judul.split(' ').map((k) => k.length)) } as CSSProperties}>
            {modul.judul}
          </h1>
          <p>{modul.ajakan}</p>
          <div className="m-aksi">
            <a className="tombol utama" href={`#${lanjut?.id ?? 'uji'}`}>
              {!mulai ? 'Mulai belajar' : lanjut ? `Lanjut ke bagian ${modul.bagian.indexOf(lanjut) + 1}` : 'Ke uji akhir'} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
            </a>
            {main && (
              <a className="tombol kedua" href={main.alamat}>
                <FontAwesomeIcon icon={faHand} aria-hidden /> {main.tombol}
              </a>
            )}
          </div>
        </div>
        <div className="m-panggung">
          <Model muat={lab.adegan} bagian={lab.sampul.bagian} atur={atur} nama={lab.nama(lab.sampul.bagian, atur)} />
          <div className="m-kendali">
            <lab.Kendali bagian={lab.sampul.bagian} atur={atur} onAtur={(a) => setAtur((l) => ({ ...l, ...a }))} />
          </div>
        </div>
      </header>
      {main && (
        <section className="m-jelajah" aria-labelledby="m-jelajah">
          <img src={main.gambar} alt="" width="1600" height="640" loading="lazy" />
          <div>
            <h2 id="m-jelajah">{main.judul}</h2>
            <p>{main.ajakan}</p>
            <a className="tombol utama" href={main.alamat}>
              {main.tombol} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
            </a>
            {ruang > 0 && (
              <p className="m-jelajah-maju">
                {ruang} dari {main.ruang} ruang sudah kamu selesaikan.
              </p>
            )}
          </div>
        </section>
      )}
      <section className="m-daftar" aria-labelledby="m-daftar">
        <h2 id="m-daftar">Lima pertanyaan, sekitar 10 menit tiap bagian</h2>
        <ol>
          {modul.bagian.map((b, i) => (
            <li key={b.id}>
              <a href={`#${b.id}`}>
                <b aria-hidden>{i + 1}</b>
                <span>
                  <strong>{b.tanya}</strong>
                  {b.judul}
                </span>
                <LampuBagian c={k.bagian[b.id]} sebut />
              </a>
            </li>
          ))}
        </ol>
        <p>
          <a className="tautan" href="#uji">
            Uji akhir, {modul.uji.length} soal
          </a>
          <a className="tautan" href="#rangkuman">
            Rangkuman dan daftar istilah
          </a>
        </p>
        <BelumDiperiksa modul={modul} />
      </section>
    </>
  )
}

// ---------------------------------------------------------------- Satu bagian
const KOSONG: Catatan = {}
function HalamanBagian({ modul, lab, k, onCatat, b, nomor }: Umum & { b: Bagian; nomor: number }) {
  const c = k.bagian[b.id] ?? KOSONG
  const lab3d = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  const [atur, setAtur] = useState<Atur>(b.coba.awal)
  const [beres, setBeres] = useState(() => b.coba.tugas.map(() => c.coba === true))
  const [lewati, setLewati] = useState(false)
  const [kini, setKini] = useState<Atur | null>(null)
  const olehSiswa = useRef(false)
  const semuaBeres = beres.every(Boolean)
  const terbuka = semuaBeres || lewati

  // Tugas diperiksa setelah siswa berhenti menggeser, jadi tidak tercentang hanya karena terlewati.
  useEffect(() => {
    if (!olehSiswa.current) return
    const id = setTimeout(() => setBeres((l) => (l.every(Boolean) ? l : l.map((x, i) => x || b.coba.tugas[i].cek(atur)))), 400)
    return () => clearTimeout(id)
  }, [atur, b])
  useEffect(() => {
    if (semuaBeres) onCatat(b.id, (l) => (l.coba ? l : { ...l, coba: true }))
  }, [semuaBeres, b.id, onCatat])

  const ubah = useCallback((a: Atur) => {
    olehSiswa.current = true
    setAtur((l) => ({ ...l, ...a }))
  }, [])
  const ikuti = useCallback((a: Atur) => {
    olehSiswa.current = false
    setKini(a)
    setAtur((l) => ({ ...l, ...a }))
  }, [])

  const adaLab = c.tebak !== undefined

  return (
    <article className={modul.subjek}>
      <header className="m-pancing">
        <div>
          <p className="m-bagian">
            Bagian {nomor + 1} dari {modul.bagian.length}. {b.judul}
          </p>
          <h1 tabIndex={-1}>{b.tanya}</h1>
          <div className="m-tebak">
            <Tiga isi="vira" className="m-vira" pose={adaLab ? 'tunjuk' : 'pikir'} />
            <div>
              <h2 id="m-tebak">{b.tebak.tanya}</h2>
              <p>{adaLab ? 'Tebakanmu sudah disimpan. Sekarang buktikan sendiri di model.' : 'Tebak saja dulu, tidak dinilai.'}</p>
              <div className="m-tebakan" role="group" aria-labelledby="m-tebak">
                {b.tebak.opsi.map((o, i) => (
                  <button key={o.teks} type="button" aria-pressed={c.tebak === i} disabled={terbuka && c.tebak !== i} onClick={() => onCatat(b.id, (l) => ({ ...l, tebak: i }))}>
                    {o.teks}
                  </button>
                ))}
              </div>
              {adaLab && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  <Tombol onClick={() => lab3d.current!.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })}>
                    Buktikan di model <FontAwesomeIcon icon={faArrowDown} aria-hidden />
                  </Tombol>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </header>

      {adaLab && (
        <section ref={lab3d} className="m-lab" aria-label="Percobaan dan penjelasan">
          <div className="m-panggung">
            <Model muat={lab.adegan} bagian={b.id} atur={atur} nama={lab.nama(b.id, atur)} />
            <div className="m-kendali">
              <lab.Kendali bagian={b.id} atur={atur} onAtur={ubah} />
            </div>
            <small>{lab.catatan(b.id)}</small>
          </div>

          <div className="m-kanan">
            <div className="m-coba">
              <h2>{b.coba.judul}</h2>
              <p>{b.coba.ajakan}</p>
              <ul aria-live="polite">
                {b.coba.tugas.map((t, i) => (
                  <li key={t.teks} className={beres[i] ? 'beres' : ''}>
                    <FontAwesomeIcon icon={beres[i] ? faCircleCheck : faCircle} aria-hidden />
                    <span>
                      {t.teks}
                      {beres[i] && <span className="sr"> (selesai)</span>}
                    </span>
                  </li>
                ))}
              </ul>
              {!terbuka && (
                <button type="button" className="tautan" onClick={() => setLewati(true)}>
                  Lewati percobaan
                </button>
              )}
            </div>

            {terbuka && (
              <>
                <motion.section className="m-banding" initial={c.coba ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32 }} aria-label="Tebakanmu dan yang terjadi">
                  <div>
                    <h3>Tebakanmu</h3>
                    <p>{b.tebak.opsi[c.tebak!].teks}.</p>
                  </div>
                  <div>
                    <h3>Yang terjadi</h3>
                    <p>{b.hasil}</p>
                  </div>
                  <p>{b.tebak.opsi[c.tebak!].tanggapan}</p>
                </motion.section>
                {b.jelas.map((x, i) => (
                  <BlokIsi key={i} x={x} kini={kini} lab={lab} onIkuti={ikuti} />
                ))}
              </>
            )}
          </div>
        </section>
      )}

      {adaLab && terbuka && <Akhir modul={modul} nomor={nomor} c={c} onCatat={onCatat} />}
    </article>
  )
}

type AkhirProps = { modul: Modul; nomor: number; c: Catatan; onCatat: Umum['onCatat'] }
const Akhir = memo(function Akhir({ modul, nomor, c, onCatat }: AkhirProps) {
  const b = modul.bagian[nomor]
  const berikut = modul.bagian[nomor + 1]
  return (
    <section className="m-akhir">
      <h2>Simpulkan sendiri</h2>
      <Susun s={b.simpul} beres={c.susun === true} onBeres={() => onCatat(b.id, (l) => ({ ...l, susun: true }))} />
      <h2>Cek pemahamanmu</h2>
      <p className="m-akhir-ket">
        <LampuBagian c={c} sebut /> <span>Lampunya menyala penuh setelah kamu benar di 2 soal berbeda tanpa petunjuk.</span>
      </p>
      <KuisBagian modul={modul.id} b={b} onJawab={(id, tepat) => onCatat(b.id, (l) => catatJawaban(l, id, tepat, Date.now()))} />
      <a className="m-berikut" href={berikut ? `#${berikut.id}` : '#uji'}>
        <span>{berikut ? `Bagian ${nomor + 2}. ${berikut.judul}` : 'Uji akhir'}</span>
        <strong>{berikut?.tanya ?? `${modul.uji.length} soal dari semua bagian. Siap?`}</strong>
        <FontAwesomeIcon icon={faArrowRight} aria-hidden />
      </a>
    </section>
  )
})

function KuisBagian({ modul, b, onJawab }: { modul: string; b: Bagian; onJawab: (id: string, tepat: boolean) => void }) {
  const [ke, setKe] = useState(0)
  if (ke === b.soal.length)
    return (
      <p className="m-tamat" role="status">
        <FontAwesomeIcon icon={faCircleCheck} aria-hidden /> Semua soal bagian ini sudah kamu kerjakan.
        <button type="button" className="tautan" onClick={() => setKe(0)}>
          Ulangi
        </button>
      </p>
    )
  return <SoalKartu key={ke} s={b.soal[ke]} judul={b.judul} ke={ke + 1} dari={b.soal.length} lanjut={ke + 1 < b.soal.length ? 'Soal berikutnya' : 'Selesai'} onKunci={(pilih, petunjuk) => nilai({ aksi: 'jawab', modul, bagian: b.id, ke, pilih, petunjuk })} onJawab={(benar, petunjuk) => onJawab(`b${ke}`, benar && !petunjuk)} onLanjut={() => setKe(ke + 1)} />
}

// ---------------------------------------------------------------- Penjelasan
/** Menggerakkan model saat isinya melintasi garis baca. */
function Ikuti({ atur, onIkuti, kini, nama, className = '', children }: { atur?: Atur; onIkuti: (a: Atur) => void; kini: Atur | null; /** Yang ditanyakan ke Vira dari sini. */ nama?: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!atur) return
    // Di HP model menempel di atas, jadi garis bacanya lebih rendah.
    const rootMargin = window.matchMedia('(max-width: 900px)').matches ? '-64% 0px -35%' : '-40% 0px -59%'
    const io = new IntersectionObserver(([e]) => e.isIntersecting && onIkuti(atur), { rootMargin })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [atur, onIkuti])
  return (
    <div ref={ref} className={`${className} ${atur && kini === atur ? 'kini' : ''}`}>
      {children}
      {(atur || nama) && (
        <p className="m-lanjut">
          {atur && (
            <button type="button" className="m-lihat" onClick={() => onIkuti(atur)}>
              <FontAwesomeIcon icon={faCube} aria-hidden /> Lihat di model
            </button>
          )}
          {nama && <TanyaVira nama={nama} />}
        </p>
      )}
    </div>
  )
}
const TanyaVira = ({ nama }: { nama: string }) => (
  <button type="button" className="m-lihat" onClick={() => bukaVira({ hotspot: nama })} aria-label={`Tanya Vira tentang ${nama}`}>
    <FontAwesomeIcon icon={faCommentDots} aria-hidden /> Tanya Vira
  </button>
)

type BlokProps = { x: Blok; kini: Atur | null; lab: Lab; onIkuti: (a: Atur) => void }
/** Diingat, supaya bacaan tidak ikut digambar ulang di setiap bingkai gerak model. */
const BlokIsi = memo(function BlokIsi({ x, kini, lab, onIkuti }: BlokProps) {
  const ikut = { kini, onIkuti }
  switch (x.jenis) {
    case 'teks':
      return (
        <Ikuti {...ikut} atur={x.atur} nama={x.judul} className="m-blok">
          {x.judul && <h3>{x.judul}</h3>}
          {x.isi.map((p) => (
            <p key={p}>
              <Kaya isi={p} />
            </p>
          ))}
        </Ikuti>
      )
    case 'fase':
      return (
        <section className="m-blok">
          <h3>{x.judul}</h3>
          {x.pengantar && <p><Kaya isi={x.pengantar} /></p>}
          {x.butir.map((f) => (
            <Ikuti key={f.nama} {...ikut} atur={f.atur} nama={f.nama} className="m-fase">
              <h4>{f.nama}</h4>
              <p>
                <Kaya isi={f.isi} />
              </p>
              {f.poin && (
                <ul>
                  {f.poin.map((p) => (
                    <li key={p}>
                      <Kaya isi={p} />
                    </li>
                  ))}
                </ul>
              )}
            </Ikuti>
          ))}
        </section>
      )
    case 'daftar':
      return (
        <Ikuti {...ikut} atur={x.atur} nama={x.judul} className="m-blok">
          <h3>{x.judul}</h3>
          {x.pengantar && <p><Kaya isi={x.pengantar} /></p>}
          <dl>
            {x.butir.map(([nama, isi]) => (
              <div key={nama}>
                <dt>{nama}</dt>
                <dd>
                  <Kaya isi={isi} />
                </dd>
              </div>
            ))}
          </dl>
        </Ikuti>
      )
    case 'tabel':
      return (
        <section className="m-blok">
          <h3>{x.judul}</h3>
          {x.pengantar && <p><Kaya isi={x.pengantar} /></p>}
          <div className="m-tabel" tabIndex={0} role="region" aria-label={x.judul}>
            <table>
              <thead>
                <tr>
                  {x.kepala.map((h, i) => (
                    <th key={i} scope="col">
                      {h || <span className="sr">Hal</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {x.baris.map((r) => (
                  <tr key={r[0]}>
                    {r.map((s, i) => (i ? <td key={i}>{<Kaya isi={s} />}</td> : <th key={i} scope="row">{s}</th>))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TanyaVira nama={x.judul} />
        </section>
      )
    case 'rumus':
      return (
        <Ikuti {...ikut} atur={x.atur} nama={x.judul} className="m-blok">
          <h3>{x.judul}</h3>
          {x.pengantar && (
            <p>
              <Kaya isi={x.pengantar} />
            </p>
          )}
          <figure className="m-rumus">
            <p aria-hidden>
              <Rumus isi={x.rumus} />
            </p>
            <figcaption>{x.baca}</figcaption>
          </figure>
          <dl className="m-arti">
            {x.arti.map(([simbol, arti]) => (
              <div key={simbol}>
                <dt>
                  <Rumus isi={simbol} />
                </dt>
                <dd>
                  <Kaya isi={arti} />
                </dd>
              </div>
            ))}
          </dl>
        </Ikuti>
      )
    case 'contoh':
      return (
        <Ikuti {...ikut} atur={x.atur} nama={x.judul} className="m-contoh">
          <h3>
            <FontAwesomeIcon icon={faPenToSquare} aria-hidden /> {x.judul}
          </h3>
          <p>
            <Kaya isi={x.soal} />
          </p>
          <details>
            <summary>Coba hitung dulu, lalu buka langkahnya</summary>
            <ol>
              {x.langkah.map((l) => (
                <li key={l}>
                  <Kaya isi={l} />
                </li>
              ))}
            </ol>
            <p>
              <Kaya isi={x.jawab} />
            </p>
          </details>
        </Ikuti>
      )
    case 'awas':
      return (
        <div className="m-awas">
          <p>
            <FontAwesomeIcon icon={faCircleXmark} aria-hidden />
            <span>
              <b>Sering keliru.</b> {x.salah}
            </span>
          </p>
          <p>
            <FontAwesomeIcon icon={faCircleCheck} aria-hidden />
            <span>
              <b>Yang tepat.</b> <Kaya isi={x.benar} />
            </span>
          </p>
        </div>
      )
    case 'tahu':
      return (
        <aside className="m-tahu">
          <h3>
            <FontAwesomeIcon icon={faLightbulb} aria-hidden /> Tahukah kamu
          </h3>
          <p>
            <Kaya isi={x.isi} />
          </p>
        </aside>
      )
    case 'sisip': {
      const Alat = lab.sisip[x.nama]
      return (
        <Ikuti {...ikut} atur={x.atur} className="m-blok">
          <h3>{x.judul}</h3>
          {x.pengantar && <p><Kaya isi={x.pengantar} /></p>}
          <div className="m-alat">
            <Alat onAtur={onIkuti} />
          </div>
        </Ikuti>
      )
    }
  }
})

// ---------------------------------------------------------------- Uji akhir
function Uji({ modul, onCatat, onNilai, onAktif }: Umum & { onNilai: (n: { benar: number; dari: number }) => void; onAktif: (ya: boolean) => void }) {
  const [ke, setKe] = useState(0)
  const [hasil, setHasil] = useState<boolean[]>([])
  const dari = modul.uji.length
  const benar = hasil.filter(Boolean).length
  const berjalan = ke < dari
  useEffect(() => {
    if (!berjalan) return
    const selesai = () => catatUji(false)
    catatUji(true)
    onAktif(true)
    window.addEventListener('pagehide', selesai)
    return () => {
      window.removeEventListener('pagehide', selesai)
      selesai()
      onAktif(false)
    }
  }, [berjalan, onAktif])
  if (ke === dari) {
    const ulang = modul.bagian.filter((b) => modul.uji.some((s, i) => s.bagian === b.id && !hasil[i]))
    return (
      <section className="m-nilai">
        <Tiga isi="vira" className="m-vira" pose={ulang.length ? 'tunjuk' : 'sorak'} />
        <div>
          <h1 tabIndex={-1}>
            {benar} dari {dari} benar
          </h1>
          <p>{ulang.length ? 'Bagian di bawah ini layak kamu ulangi. Coba lagi modelnya, lalu kembali ke sini.' : 'Semuanya benar. Kembali lagi tiga hari kemudian untuk menguatkan ingatanmu.'}</p>
          <ul className="m-ulang">
            {ulang.map((b) => (
              <li key={b.id}>
                <a className="tombol kedua" href={`#${b.id}`}>
                  Ulangi {b.judul}
                </a>
              </li>
            ))}
          </ul>
          {benar < dari && (
            <details className="m-bahas">
              <summary>Bahas soal yang keliru dengan Vira</summary>
              <ul>
                {modul.uji.map(
                  (s, i) =>
                    !hasil[i] && (
                      <li key={s.tanya}>
                        <span>{s.tanya}</span>
                        <button type="button" className="m-lihat" onClick={() => bukaVira({ pesan: `Di uji akhir aku keliru di soal ini: "${s.tanya}" Bantu aku memahami konsepnya.` })}>
                          <FontAwesomeIcon icon={faCommentDots} aria-hidden /> Bahas soal ini
                        </button>
                      </li>
                    ),
                )}
              </ul>
            </details>
          )}
          <div className="aksi">
            <a className="tombol utama" href="#rangkuman">
              Lihat rangkuman
            </a>
            <Tombol
              jenis="kaca"
              onClick={() => {
                setKe(0)
                setHasil([])
              }}
            >
              Kerjakan lagi
            </Tombol>
          </div>
        </div>
      </section>
    )
  }
  const s = modul.uji[ke]
  return (
    <section className="m-uji">
      <h1 tabIndex={-1}>Uji akhir</h1>
      <p className="m-uji-ket">Satu kesempatan tiap soal. Vira belum bisa ditanya sampai kamu selesai, lalu kalian bisa membahasnya bersama.</p>
      <SoalKartu
        key={ke}
        s={s}
        judul={modul.bagian.find((b) => b.id === s.bagian)!.judul}
        ke={ke + 1}
        dari={dari}
        sekali
        lanjut={ke + 1 < dari ? 'Soal berikutnya' : 'Lihat hasil'}
        onKunci={(pilih, petunjuk) => nilai({ aksi: 'jawab', modul: modul.id, bagian: 'uji', ke, pilih, petunjuk })}
        onJawab={(tepat, petunjuk) => {
          const baru = [...hasil, tepat]
          setHasil(baru)
          onCatat(s.bagian, (l) => catatJawaban(l, `u${ke}`, tepat && !petunjuk, Date.now()))
          if (baru.length === dari) onNilai({ benar: baru.filter(Boolean).length, dari })
        }}
        onLanjut={() => setKe(ke + 1)}
      />
    </section>
  )
}

// ---------------------------------------------------------------- Rangkuman
function Rangkuman({ modul, k }: Umum) {
  return (
    <section className="m-rangkuman">
      <h1 tabIndex={-1}>Rangkuman</h1>
      {k.uji && (
        <p>
          Uji akhir terakhirmu: {k.uji.benar} dari {k.uji.dari} benar.
        </p>
      )}
      <ol>
        {modul.bagian.map((b, i) => (
          <li key={b.id}>
            <b aria-hidden>{i + 1}</b>
            <div>
              <h2>
                <a href={`#${b.id}`}>{b.judul}</a>
              </h2>
              <p>{b.inti}</p>
            </div>
            <LampuBagian c={k.bagian[b.id]} sebut />
          </li>
        ))}
      </ol>
      <h2>Daftar istilah</h2>
      <dl>
        {Object.entries(modul.glosarium).map(([istilah, arti]) => (
          <div key={istilah}>
            <dt>{istilah}</dt>
            <dd>{arti}</dd>
          </div>
        ))}
      </dl>
      <h2>Sumber</h2>
      <ul>
        {modul.sumber.map((s) => (
          <li key={s.url}>
            <a href={s.url}>{s.nama}</a>
          </li>
        ))}
      </ul>
      <BelumDiperiksa modul={modul} />
    </section>
  )
}
