import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown, faArrowLeft, faArrowRight, faArrowUp, faCircle, faCircleCheck, faCommentDots, faHand, faListCheck, faLocationArrow, faMoon, faRotate, faSun, faVideoSlash } from '@fortawesome/free-solid-svg-icons'
import { animate, motion, useReducedMotion } from 'motion/react'
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject, type WheelEvent } from 'react'
import { useTema } from '../../beranda/gerak.tsx'
import { Tombol } from '../../beranda/komponen.tsx'
import type { StatusKamera, Tangan } from '../../engine/pelacak.ts'
import type { Isyarat } from '../../engine/tangan.ts'
import { Gerbang } from '../../akun/Gerbang.tsx'
import { nilai as kirimNilai } from '../../akun/sesi.ts'
import { TombolAkun } from '../../akun/Tanda.tsx'
import { bukaVira } from '../../vira/obrolan.ts'
import { baca, simpan } from '../kemajuan.ts'
import { awalKecil, awalMain, cara, dinilai, faseKini, langkahKini, langkahMain, latihan, tahap, tindak as jalankan, tugas, type Kontrol, type MisiProps } from './aturan.ts'
import type { Dunia } from './dunia.ts'
import type { Permainan } from './ruang.ts'
import { GambarTangan } from './GambarTangan.tsx'
import { DaftarLatihan, KataLatihan, Petunjuk } from './Latihan.tsx'

const ViraMelayang = lazy(() => import('../../vira/ViraMelayang.tsx'))

const STATUS: Record<StatusKamera, string> = {
  izin: 'Izinkan kamera di jendela kecil yang muncul.',
  muat: 'Memuat pelacak tangan, sekitar 12 MB sekali unduh.',
  terlihat: 'Tangan terlihat',
  hilang: 'Angkat satu tangan ke depan kamera',
  gelap: 'Terlalu gelap, tambah cahaya',
  ditolak: 'Izin kamera ditolak. Izinkan lewat bilah alamat, atau main tanpa kamera.',
  kosong: 'Kamera tidak ditemukan. Kamu tetap bisa main tanpa kamera.',
  gagal: 'Pelacak tangan gagal dimuat. Periksa internetmu, lalu coba lagi.',
}
const tanpaTangan = (): Kontrol => (window.matchMedia('(pointer: coarse)').matches ? 'sentuh' : 'mouse')
/** Angka dan satuannya tidak boleh terpisah baris, misalnya 100 J. */
const rapat = (teks: string) => teks.replace(/(\d) (?=\S{1,3}\b)/g, '$1\u00a0')
const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Satu permainan jelajah. `permainan` harus objek yang tetap, bukan yang dibuat ulang tiap kali digambar. */
export const Jelajah = ({ permainan }: { permainan: Permainan }) => (
  <Gerbang modul={permainan.modul} judul={permainan.judul}>
    <IsiJelajah permainan={permainan} />
  </Gerbang>
)

function IsiJelajah({ permainan: P }: { permainan: Permainan }) {
  const RUANG = P.ruang
  const still = useReducedMotion() ?? false
  const [gelap, balikTema] = useTema()
  const [layar, setLayar] = useState<'awal' | 'main' | 'akhir'>('awal')
  const [nomor, setNomor] = useState(0)
  const [tujuan, setTujuan] = useState({ n: 0, latihan: true })
  const [main, setMain] = useState(awalMain)
  const [kontrol, setKontrol] = useState(tanpaTangan)
  const [status, setStatus] = useState<StatusKamera | null>(null)
  const [rusak, setRusak] = useState(false)
  const [catatan, setCatatan] = useState(() => baca(P.modul).jelajah ?? { ruang: [], temuan: [] })
  const [nilai, setNilai] = useState({ tepat: 0, dari: 0 })
  /** Latihan yang sedang berjalan. Null berarti misinya sudah dimulai. */
  const [ke, setKe] = useState<number | null>(null)
  const [beres, setBeres] = useState(false)
  const [isyarat, setIsyarat] = useState<Isyarat | null | undefined>(undefined)

  const dunia = useRef<Dunia | null>(null)
  const kini = useRef({ main, nomor })
  const kanvas = useRef<HTMLCanvasElement>(null)
  const lapis = useRef<HTMLDivElement>(null)
  const cincin = useRef<HTMLDivElement>(null)
  const tirai = useRef<HTMLDivElement>(null)
  const pita = useRef<HTMLParagraphElement>(null)
  const vira = useRef<HTMLElement>(null)
  const garis = useRef<HTMLElement>(null)
  const panah = useRef<HTMLButtonElement>(null)
  const contoh = useRef<HTMLDivElement>(null)
  const panelKamera = useRef<HTMLElement>(null)
  const kursor = useRef<HTMLDivElement>(null)
  const sibuk = useRef(false)
  /** Ruang yang gerakan tangannya sudah dilatih. */
  const terlatih = useRef(new Set<number>())
  const ruang = RUANG[nomor]
  const t = tahap(ruang, main)
  const langkah = langkahMain(ruang, main)
  const fase = faseKini(ruang, main)
  const pakaiTangan = kontrol === 'tangan'
  const daftar = latihan(ruang, kontrol)
  const latih = ke === null ? null : daftar[ke]
  const teksTugas = !latih ? tugas(ruang, main) : beres ? 'Berhasil' : `Latihan ${ke! + 1} dari ${daftar.length}: ${latih.nama.toLowerCase()}`

  const tindak = useCallback((aksi: string) => {
    const r = P.ruang[kini.current.nomor]
    const lama = kini.current.main
    const m = jalankan(r, lama, aksi)
    kini.current.main = m
    setMain(m)
    dunia.current?.terapkan(m)
    if (m.langkah > lama.langkah && dinilai(r, lama)) setNilai((n) => ({ tepat: n.tepat + m.tepat - lama.tepat, dari: n.dari + 1 }))
    const selesai = tahap(r, m) === 'selesai' && m !== lama
    if (selesai) kirimNilai({ aksi: 'ruang', modul: P.modul, ke: kini.current.nomor })
    if (selesai || m.temuan.length > lama.temuan.length) {
      const k = baca(P.modul)
      const j = k.jelajah ?? { ruang: [], temuan: [] }
      const baru = { ruang: [...new Set([...j.ruang, ...(selesai ? [r.id] : [])])], temuan: [...new Set([...j.temuan, ...m.temuan])] }
      simpan(P.modul, { ...k, jelajah: baru })
      setCatatan(baru)
    }
    return m
  }, [P])

  // ---------- Dunia 3D ----------
  useEffect(() => {
    let batal = false
    void Promise.all([import('./dunia.ts'), P.ruang3d()])
      .then(async ([{ bukaDunia }, { buatRuang }]) => {
        if (batal) return
        dunia.current = bukaDunia({ ruang: P.ruang, buatRuang, kanvas: kanvas.current!, lapis: lapis.current!, cincin: cincin.current!, kursor: kursor.current!, garis, panah: panah.current!, contoh, still, tindak, latihBeres: () => setBeres(true) })
        await dunia.current.masuk(P.ruang[0].id, awalMain(), P.ruang[0].id, true)
        kanvas.current?.classList.add('siap')
      })
      .catch(() => setRusak(true))
    return () => {
      batal = true
      dunia.current?.tutup()
      dunia.current = null
    }
  }, [P, still, tindak])
  useEffect(() => dunia.current?.warnai(), [gelap])

  /** Tirai tinta menutup layar, ruangnya berganti di baliknya. Tiap ruang dibuka dengan latihan gerakan, lalu misinya. */
  async function masuk(n: number, latihanDulu = true, m = awalMain()) {
    if (sibuk.current || !dunia.current) return
    sibuk.current = true
    const el = tirai.current!
    kini.current = { main: m, nomor: n }
    setTujuan({ n, latihan: latihanDulu })
    el.hidden = false
    const [bulat, teks] = el.children
    if (still) await animate(el, { opacity: [0, 1] }, { duration: 0.15 })
    else {
      await animate(bulat, { scale: [0, 1] }, { duration: 0.45, ease: [0.4, 0, 0.7, 0.2] })
      void animate(teks, { opacity: [0, 1], y: [16, 0] }, { duration: 0.3 })
    }
    setNomor(n)
    setMain(m)
    setLayar('main')
    setKe(null)
    setBeres(false)
    await Promise.all([dunia.current.masuk(latihanDulu && 'langkah' in RUANG[n] ? 'latihan' : RUANG[n].id, m, RUANG[n].id), tunggu(1300)])
    if (latihanDulu) setKe(0)
    await animate(el, { opacity: [1, 0] }, { duration: still ? 0.15 : 0.35 })
    el.hidden = true
    el.style.opacity = ''
    sibuk.current = false
    kanvas.current?.focus({ preventScroll: true })
    if (!latihanDulu) latihTangan.current()
  }
  function mulaiMisi() {
    if (pakaiTangan) terlatih.current.add(nomor)
    void masuk(nomor, false, kini.current.main)
  }
  /** Kamera yang baru menyala di tengah misi: gerakannya dilatih dulu, kemajuan misinya tetap tersimpan. */
  const latihTangan = useRef(() => {})
  useEffect(() => {
    latihTangan.current = () => {
      if (pakaiTangan && layar === 'main' && ke === null && t !== 'selesai' && !terlatih.current.has(nomor)) void masuk(nomor, true, kini.current.main)
    }
  })
  useEffect(() => latihTangan.current(), [pakaiTangan])
  function gantiKontrol(k: Kontrol) {
    setKontrol(k)
    if ((k === 'tangan') === pakaiTangan) return
    // Daftar gerakannya berbeda, jadi latihannya diulang dari awal.
    setKe((x) => (x === null ? null : 0))
    setBeres(false)
  }
  const idLatih = beres ? undefined : (latih?.id ?? null)
  useEffect(() => {
    if (idLatih !== undefined) dunia.current?.latih(latih)
  }, [idLatih]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!beres) return
    const jeda = setTimeout(() => {
      if (ke === null || ke === daftar.length - 1) return mulaiMisi()
      setBeres(false)
      setKe(ke + 1)
    }, 900)
    return () => clearTimeout(jeda)
  }, [beres]) // eslint-disable-line react-hooks/exhaustive-deps
  async function lanjut() {
    if (sibuk.current) return
    if (nomor === RUANG.length - 1) return setLayar('akhir')
    sibuk.current = true
    await dunia.current?.keluar()
    sibuk.current = false
    void masuk(nomor + 1)
  }

  // Adegannya dipusatkan di sisa layar yang tidak tertutup panel.
  useLayoutEffect(() => {
    const hitung = () => {
      if (!pita.current || !vira.current) return dunia.current?.aturBebas({ atas: 0, kanan: 0, bawah: 0, kiri: 0 })
      const { innerWidth: w, innerHeight: h } = window
      const rendah = w > h && h <= 520
      const sempit = !rendah && (w <= 900 || w < h)
      /** Panel di sisi atas layar tegak. Yang sedang tidak tampil tidak punya tinggi. */
      const diAtas = (el: HTMLElement | null) => {
        const r = el?.getBoundingClientRect()
        return sempit && r?.height && r.top < h / 2 ? r : null
      }
      const [c, k] = [diAtas(contoh.current), diAtas(panelKamera.current)]
      const atas = Math.max(pita.current.getBoundingClientRect().bottom + 12, c ? c.bottom + 8 : 0)
      const v = vira.current.getBoundingClientRect()
      const kerja = !('temuan' in ruang)
      vira.current.parentElement!.style.setProperty('--vira', `${h - v.top}px`)
      dunia.current?.aturBebas(sempit ? { atas, kanan: 0, bawah: h - v.top + (kerja || pakaiTangan ? 8 : 66), kiri: 0, kamera: k && { kiri: k.left - 8, bawah: k.bottom + 8 } } : kerja ? { atas, kanan: rendah ? 150 : 260, bawah: rendah ? 4 : 24, kiri: v.right + 16 } : { atas: 0, kanan: 0, bawah: 0, kiri: 0 })
    }
    hitung()
    const ro = new ResizeObserver(hitung)
    if (vira.current) ro.observe(vira.current)
    if (pita.current) ro.observe(pita.current)
    if (panelKamera.current) ro.observe(panelKamera.current)
    window.addEventListener('resize', hitung)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', hitung)
    }
  }, [layar, ruang, pakaiTangan, ke])

  // ---------- Mouse, sentuhan, keyboard ----------
  const titik = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY })
  const petunjuk = {
    onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => {
      if (e.button) return
      e.currentTarget.setPointerCapture(e.pointerId)
      if (!pakaiTangan) setKontrol(e.pointerType === 'mouse' ? 'mouse' : 'sentuh')
      dunia.current?.tekan(titik(e))
    },
    onPointerMove: (e: PointerEvent) => (e.pointerType === 'mouse' || e.buttons) && dunia.current?.arahkan(titik(e)),
    onPointerUp: (e: PointerEvent) => {
      dunia.current?.lepas(titik(e))
      if (e.pointerType !== 'mouse') dunia.current?.arahkan(null)
    },
    onPointerCancel: (e: PointerEvent) => dunia.current?.lepas(titik(e)),
    onPointerLeave: () => dunia.current?.arahkan(null),
    onWheel: (e: WheelEvent) => dunia.current?.roda(e.deltaY * (e.deltaMode ? 33 : 1)),
  }
  const berlatih = ke !== null
  useEffect(() => {
    if (layar !== 'main') return
    const turun = (e: KeyboardEvent) => {
      // Huruf yang diketik di panel Vira adalah pertanyaan, bukan kendali permainan.
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target instanceof Element && e.target.closest('dialog'))) return
      // Spasi dan Enter di atas tombol tetap menekan tombol itu.
      if ((e.code === 'Space' || e.code === 'Enter') && e.target instanceof Element && e.target.closest('button, a, summary')) return
      // Tombol yang ditahan mengirim keydown berulang. Hanya yang pertama yang dihitung.
      if (e.repeat) return void (/^(Arrow|Space|Enter)/.test(e.code) && e.preventDefault())
      const huruf = e.key.toUpperCase()
      if (!berlatih && P.huruf?.(P.ruang[kini.current.nomor].id, huruf)) dunia.current?.bantu(huruf)
      else if (dunia.current?.kunci(e.code, true)) e.preventDefault()
    }
    const naik = (e: KeyboardEvent) => dunia.current?.kunci(e.code, false)
    const lupa = () => dunia.current?.lupakanTombol()
    window.addEventListener('keydown', turun)
    window.addEventListener('keyup', naik)
    window.addEventListener('blur', lupa)
    return () => {
      window.removeEventListener('keydown', turun)
      window.removeEventListener('keyup', naik)
      window.removeEventListener('blur', lupa)
    }
  }, [P, layar, berlatih])

  const tangan = useTangan(dunia, setIsyarat, (s) => {
    setStatus(s)
    if (s === 'terlihat') gantiKontrol('tangan')
    if (s === 'ditolak' || s === 'kosong' || s === 'gagal') gantiKontrol(tanpaTangan())
  })
  const matikanKamera = () => {
    tangan.matikan()
    setStatus(null)
    gantiKontrol(tanpaTangan())
  }
  const kameraHidup = status === 'terlihat' || status === 'hilang' || status === 'gelap'
  const kameraMenunggu = status === 'izin' || status === 'muat'

  return (
    <main className="j" style={{ '--latar': `var(${ruang.latar})` } as CSSProperties} data-ruang={ruang.id} data-layar={layar} data-kamera={kameraHidup}>
      <canvas ref={kanvas} className="j-dunia" tabIndex={layar === 'main' ? 0 : -1} role="application" aria-label={'temuan' in ruang ? `Ruang 3D ${ruang.nama}. Panah untuk menoleh, spasi untuk maju, Enter untuk terbang ke bagian berikutnya lalu memeriksanya.` : `Ruang 3D ${ruang.nama}. ${langkah?.jenis === 'jawab' ? 'Pilih jawabannya lewat tombol di bawah.' : 'Tahan spasi untuk mengerjakan langkahnya, atau tekan Enter.'}`} {...petunjuk} />
      <div ref={cincin} className="j-cincin" hidden aria-hidden />
      <div ref={lapis} className="j-label" aria-hidden>
        <svg />
      </div>
      <button ref={panah} type="button" className="j-panah" hidden onClick={() => dunia.current?.antarBerikut()} aria-label="Terbang ke bagian berikutnya">
        <FontAwesomeIcon icon={faArrowRight} aria-hidden />
      </button>

      <header className="j-bar">
        <a className="j-keluar" href={`/${P.modul}.html`}>
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden /> <span>Modul</span>
        </a>
        {layar === 'main' && (
          <p>
            <b>
              Ruang {nomor + 1} dari {RUANG.length}
            </b>
            <span>
              {ruang.nama}, {awalKecil(fase)}
            </span>
          </p>
        )}
        {layar === 'main' && !kameraHidup && (
          <button type="button" className="j-kecil" onClick={tangan.nyalakan} disabled={kameraMenunggu}>
            <FontAwesomeIcon icon={faHand} aria-hidden /> <span>{kameraMenunggu ? 'Menyiapkan kamera' : 'Pakai tangan'}</span>
          </button>
        )}
        <button type="button" className="tema j-tanya" onClick={() => bukaVira()} aria-label="Tanya Vira" title="Tanya Vira">
          <FontAwesomeIcon icon={faCommentDots} aria-hidden />
        </button>
        <button type="button" className="tema" onClick={balikTema} aria-label={gelap ? 'Pakai kertas terang' : 'Pakai kertas gelap'}>
          <FontAwesomeIcon icon={gelap ? faSun : faMoon} aria-hidden />
        </button>
        <TombolAkun />
      </header>

      {layar === 'main' && (
        <>
          <p ref={pita} className="j-tugas" role="status">
            <motion.span key={teksTugas} initial={{ opacity: 0, y: still ? 0 : -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              {rapat(teksTugas)}
            </motion.span>
            <i ref={garis} />
          </p>
          {latih ? <DaftarLatihan daftar={daftar} ke={ke!} beres={beres} /> : t !== 'selesai' && t !== 'pilih' && <Misi key={ruang.id} ruang={ruang} main={main} Tambahan={P.Tambahan} onBantu={(a) => dunia.current?.bantu(a)} />}
          {pakaiTangan && latih && (
            <div ref={contoh} className="j-contoh" aria-hidden>
              <b>Tirukan ini</b>
            </div>
          )}
          {pakaiTangan && !latih && t !== 'selesai' && <Petunjuk guna={ruang.guna} isyarat={isyarat} perlu={langkah && langkah.jenis !== 'jawab' ? langkah.isyarat : null} />}
          {!pakaiTangan && 'temuan' in ruang && t !== 'selesai' && <Kemudi dunia={dunia} berikutnya={!latih} />}
          <section ref={vira} className="j-vira" aria-label="Vira">
            <img src={`/brand/vira-${t === 'selesai' || beres || (!latih && main.pesan?.nada === 'benar') ? 'sorak' : !latih && main.pesan?.nada === 'keliru' ? 'pikir' : 'tunjuk'}.webp`} alt="" width="110" height="120" />
            <div className="j-kata" aria-live="polite">
              {latih ? (
                <KataLatihan latih={latih} beres={beres} pakaiTangan={pakaiTangan} isyarat={isyarat} onLewati={mulaiMisi} />
              ) : (
                <>
                  {main.pesan && (
                    <p className={main.pesan.nada}>
                      {main.pesan.judul && <strong>{main.pesan.judul}</strong>}
                      {rapat(main.pesan.teks)}
                    </p>
                  )}
                  {t === 'selesai' ? (
                    <>
                      <p>{rapat(ruang.tutup)}</p>
                      <Tombol onClick={lanjut} data-lanjut>
                        {ruang.lanjut} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
                      </Tombol>
                    </>
                  ) : (
                    <p data-cara className={main.pesan ? 'j-cara' : ''}>{cara(ruang, main, kontrol)}</p>
                  )}
                  {langkah?.jawab && (
                    <div className="j-jawab" role="group" aria-label={tugas(ruang, main)}>
                      {langkah.jawab.map((j) => (
                        <button key={j.aksi} type="button" onClick={() => dunia.current?.jawab(j.aksi)}>
                          {pakaiTangan && <GambarTangan isyarat={j.isyarat} />} {j.teks}
                        </button>
                      ))}
                    </div>
                  )}
                  {t === 'pilih' && 'akhir' in ruang && (
                    <div className={`j-jawab${ruang.akhir.pilihan.some((p) => p.teks.length > 24) ? ' j-panjang' : ''}`} role="group" aria-label={ruang.akhir.soal}>
                      {ruang.akhir.pilihan.map((p) => (
                        <button key={p.teks} type="button" onClick={() => tindak(p.teks)}>
                          {p.teks}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </>
      )}

      {layar === 'awal' && (
        <Awal permainan={P} catatan={catatan} kontrol={kontrol} status={status} rusak={rusak} menunggu={kameraMenunggu} onTangan={tangan.nyalakan} onMulai={masuk} />
      )}
      {layar === 'akhir' && <Akhir permainan={P} nilai={nilai} temuan={catatan.temuan} onLagi={() => (setNilai({ tepat: 0, dari: 0 }), masuk(0))} />}

      <figure ref={panelKamera} className="j-kamera" hidden={!kameraHidup}>
        <canvas ref={tangan.kanvas} width="320" height="240" aria-hidden />
        <figcaption>
          <span role="status">{status && STATUS[status]}</span>
          <small>Video tidak keluar dari perangkatmu</small>
          <button type="button" className="tautan" onClick={matikanKamera}>
            <FontAwesomeIcon icon={faVideoSlash} aria-hidden /> <span>Matikan kamera</span>
          </button>
        </figcaption>
      </figure>
      {layar === 'main' && status && !kameraHidup && (
        <p className="j-kabar" role="status">
          {STATUS[status]}
        </p>
      )}
      <Suspense>
        <ViraMelayang permainan modul={P.modul} judul={layar === 'main' ? ruang.nama : P.judul} mulai={P.tanya} />
      </Suspense>
      <div ref={kursor} className="j-kursor" hidden aria-hidden>
        <svg viewBox="0 0 54 54">
          <circle cx="27" cy="27" r="21" />
          <circle className="isi" cx="27" cy="27" r="21" pathLength="100" />
        </svg>
      </div>
      <div ref={tirai} className="j-tirai" hidden>
        <i />
        <div>
          <b>
            {tujuan.latihan ? `Ruang ${tujuan.n + 1} dari ${RUANG.length}` : 'Misi dimulai'}
          </b>
          <strong>{RUANG[tujuan.n].nama}</strong>
          <p>{tujuan.latihan ? 'Latihan gerakan dulu, sebentar saja' : RUANG[tujuan.n].misi}</p>
        </div>
      </div>
    </main>
  )
}

// ---------------------------------------------------------------- Kendali tangan
/** Kursor tangan: mencubit di atas tombol menekan tombolnya, di tempat lain memegang dunianya. */
function useTangan(dunia: RefObject<Dunia | null>, onIsyarat: (i: Isyarat | null | undefined) => void, onStatus: (s: StatusKamera) => void) {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const mati = useRef<(() => void) | null>(null)
  const sibuk = useRef(false)
  const lapor = useRef(onStatus)
  useEffect(() => void (lapor.current = onStatus))

  const lama = useRef({ cubit: false, disorot: null as Element | null, p: { x: 0, y: 0 } })
  const onTangan = useCallback(
    (t: Tangan) => {
      const l = lama.current
      // Tangan yang hilang melepas bendanya di tempat terakhir, bukan di tengah layar.
      const p = t.ada ? { x: t.x * window.innerWidth, y: t.y * window.innerHeight } : l.p
      l.p = p
      const cubit = t.isyarat === 'cubit'
      onIsyarat(t.ada ? t.isyarat : undefined)
      // Panah penunjuk arah dilewati, supaya tidak menahan tangan yang sedang menunjuk.
      const tombol = t.ada ? (document.elementFromPoint(p.x, p.y)?.closest('button:not(:disabled, .j-panah), a[href], summary') ?? null) : null
      // Selama panel Vira terbuka, tangan hanya bisa menekan tombol, tidak memegang dunianya.
      const panel = !!document.querySelector('dialog[open]')
      dunia.current?.tangan(panel ? { ...t, ada: false } : t, p, !!tombol)
      if (tombol !== l.disorot) {
        l.disorot?.classList.remove('j-disorot')
        tombol?.classList.add('j-disorot')
        l.disorot = tombol
      }
      if (cubit && !l.cubit && tombol instanceof HTMLElement) tombol.click()
      l.cubit = cubit
      dunia.current?.arahkan(t.ada && !tombol && !panel ? p : null)
    },
    [dunia, onIsyarat],
  )
  const matikan = useCallback(() => {
    mati.current?.()
    mati.current = null
    onTangan({ ada: false, x: 0.5, y: 0.5, isyarat: null, titik: [] })
  }, [onTangan])
  const nyalakan = useCallback(async () => {
    if (sibuk.current || mati.current) return
    sibuk.current = true
    try {
      const { nyalakanTangan } = await import('../../engine/pelacak.ts')
      mati.current = await nyalakanTangan(kanvas.current!, onTangan, (s) => lapor.current(s))
    } catch {
      lapor.current('gagal')
    }
    sibuk.current = false
  }, [onTangan])
  useEffect(() => matikan, [matikan])
  return { kanvas, nyalakan, matikan }
}

// ---------------------------------------------------------------- Tombol gerak
/** Terbang tanpa keyboard: tahan untuk maju atau mundur, atau minta diantar. */
function Kemudi({ dunia, berikutnya }: { dunia: RefObject<Dunia | null>; berikutnya: boolean }) {
  const tahan = (kode: string) => {
    const [mulai, henti] = [() => dunia.current?.kunci(kode, true), () => dunia.current?.kunci(kode, false)]
    return {
      onPointerDown: mulai,
      onPointerUp: henti,
      onPointerCancel: henti,
      onPointerLeave: henti,
      onBlur: henti,
      onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
      onKeyDown: (e: { code: string }) => (e.code === 'Space' || e.code === 'Enter') && mulai(),
      onKeyUp: henti,
    }
  }
  return (
    <div className="j-gerak" role="group" aria-label="Tombol gerak">
      <button type="button" {...tahan('KeyW')}>
        <FontAwesomeIcon icon={faArrowUp} aria-hidden /> Maju
      </button>
      <button type="button" {...tahan('KeyS')}>
        <FontAwesomeIcon icon={faArrowDown} aria-hidden /> Mundur
      </button>
      {berikutnya && (
        <button type="button" className="j-lompat" onClick={() => dunia.current?.antarBerikut()}>
          <FontAwesomeIcon icon={faLocationArrow} aria-hidden /> Bagian berikutnya
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Daftar misi
function Misi({ ruang: r, main, onBantu, Tambahan }: MisiProps & Pick<Permainan, 'Tambahan'>) {
  const t = tahap(r, main)
  const [buka] = useState(() => window.innerWidth > 900 && window.innerWidth > window.innerHeight)
  const butir = (id: string, teks: string, beres: boolean, bisa: boolean, bantuan: string) => (
    <li key={id} className={beres ? 'beres' : ''}>
      <button
        type="button"
        disabled={!bisa}
        onClick={(e) => {
          onBantu(id)
          // Di layar sempit daftarnya menutupi ruangnya, jadi ditutup lagi supaya bantuannya terlihat.
          e.currentTarget.closest('details')!.open = buka
        }}
        aria-label={`${teks}${beres ? ', selesai' : ''}. ${bantuan}`}
      >
        <FontAwesomeIcon icon={beres ? faCircleCheck : faCircle} aria-hidden />
        <span>{teks}</span>
        {bisa && <FontAwesomeIcon className="j-antar" icon={faLocationArrow} aria-hidden />}
      </button>
    </li>
  )
  return (
    <details className="j-misi" open={buka}>
      <summary>
        <FontAwesomeIcon icon={faListCheck} aria-hidden /> Misi
      </summary>
      <p>{r.misi}.</p>
      {'temuan' in r && (
        <>
          <ul>{r.temuan.map((x) => butir(x.id, x.nama, main.temuan.includes(x.id), t !== 'selesai', 'Antar aku ke sana'))}</ul>
          <small>Tersesat? Pilih namanya, nanti kamu diantar.</small>
        </>
      )}
      {'langkah' in r && (
        <>
          <ul>
            {r.langkah.map((l, i) => {
              const { ke, sudah } = langkahKini(r, main)
              const kini = ke === i
              // Fase yang berganti tiap langkah lebih penting untuk diingat daripada tugasnya. Fase yang dipakai berulang tidak membedakan apa pun.
              const nama = l.fase === r.fase || r.langkah.filter((x) => x.fase === l.fase).length > 1 ? l.teks : l.fase
              const hitung = kini && l.kali > 1 ? ` (${sudah} dari ${l.kali})` : ''
              // Soalnya sudah tertulis di spanduk dan kotak Vira.
              return butir(l.id, (kini && nama !== l.teks && !l.nilai ? `${nama}: ${awalKecil(l.teks)}` : nama) + hitung, ke > i, kini && !l.nilai, 'Kerjakan langkah ini')
            })}
          </ul>
          {r.langkah.every((l) => !l.nilai) && <small>Sulit melakukannya? Pilih langkahnya, nanti dibantu.</small>}
        </>
      )}
      {Tambahan && <Tambahan ruang={r} main={main} onBantu={onBantu} />}
    </details>
  )
}

// ---------------------------------------------------------------- Pembuka dan penutup
type AwalProps = { permainan: Permainan; catatan: { ruang: string[] }; kontrol: Kontrol; status: StatusKamera | null; rusak: boolean; menunggu: boolean; onTangan: () => void; onMulai: (n: number) => void }
function Awal({ permainan: P, catatan, kontrol, status, rusak, menunggu, onTangan, onMulai }: AwalProps) {
  const lanjut = P.ruang.findIndex((r) => !catatan.ruang.includes(r.id))
  const mulai = Math.max(0, lanjut)
  return (
    <section className="j-kartu j-awal">
      <div>
        <h1>{P.judul}</h1>
        <p className="j-cerita">{P.cerita}</p>
        {rusak ? (
          <p className="j-galat" role="alert">
            Ruang 3D tidak bisa dibuka di perangkat ini. <a href={`/${P.modul}.html`}>Belajar lewat modulnya</a>, isinya sama lengkapnya.
          </p>
        ) : (
          <>
            <div className="j-pilih">
              <Tombol className="j-mulai" data-lanjut onClick={() => onMulai(mulai)}>
                {kontrol === 'tangan' ? 'Cubit di sini untuk mulai' : lanjut > 0 ? `Lanjut ke ruang ${mulai + 1}` : P.mulai} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
              </Tombol>
              {kontrol !== 'tangan' && (
                <Tombol jenis="kedua" onClick={onTangan} disabled={menunggu}>
                  <FontAwesomeIcon icon={faHand} aria-hidden /> {menunggu ? 'Menyiapkan kamera' : 'Pakai gerakan tangan'}
                </Tombol>
              )}
            </div>
            <p className="j-ket" role="status">
              {status ? `${STATUS[status]}${/[.]$/.test(STATUS[status]) ? '' : '.'}` : 'Gerakan tangan butuh kamera. Videonya tidak keluar dari perangkatmu.'}
              {kontrol === 'tangan' && ' Arahkan tanganmu ke tombol, lalu pertemukan ibu jari dan telunjukmu.'}
            </p>
          </>
        )}
      </div>
      <ol>
        {P.ruang.map((r, i) => (
          <li key={r.id}>
            <button type="button" disabled={rusak} onClick={() => onMulai(i)}>
              <b aria-hidden>{i + 1}</b>
              <span>
                <strong>{r.nama}</strong>
                {r.misi}
              </span>
              {catatan.ruang.includes(r.id) && <FontAwesomeIcon icon={faCircleCheck} title="Selesai" />}
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

type AkhirProps = { permainan: Permainan; nilai: { tepat: number; dari: number }; temuan: string[]; onLagi: () => void }
function Akhir({ permainan: { modul, ruang, tutup }, nilai, temuan, onLagi }: AkhirProps) {
  const semua = ruang.flatMap((r) => ('temuan' in r ? r.temuan : []))
  const judul = useRef<HTMLHeadingElement>(null)
  useEffect(() => judul.current?.focus({ preventScroll: true }), [])
  return (
    <section className="j-kartu j-akhir">
      <header>
        <img src="/brand/vira-sorak.webp" alt="" width="150" height="164" />
        <div>
          <h1 ref={judul} tabIndex={-1}>
            {tutup.judul}
          </h1>
          <p>
            {nilai.dari > 0 && (
              <>
                {nilai.tepat} dari {nilai.dari} tantangan kamu jawab tepat pada percobaan pertama.{' '}
              </>
            )}
            {tutup.teks}
          </p>
          <div className="j-pilih">
            <a className="tombol utama" href={`/${modul}.html#${tutup.bagian}`}>
              {tutup.tombol} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
            </a>
            <Tombol jenis="kedua" onClick={onLagi}>
              <FontAwesomeIcon icon={faRotate} aria-hidden /> Main lagi
            </Tombol>
          </div>
        </div>
      </header>
      <h2>{tutup.ulang}</h2>
      <ol className="j-ingat">
        {ruang.flatMap((r) => (r.id === tutup.ingat && 'langkah' in r ? r.langkah : [])).map((l) => (
          <li key={l.id}>
            <GambarTangan isyarat={l.isyarat} />
            <span>
              <b>{l.fase}</b> {l.teks}
            </span>
          </li>
        ))}
      </ol>
      <h2>
        Buku temuan, {semua.filter((x) => temuan.includes(x.id)).length} dari {semua.length}
      </h2>
      <ul>
        {semua.map((x) => {
          const ada = temuan.includes(x.id)
          return (
            <li key={x.id} className={ada ? '' : 'kosong'}>
              <h3>{ada ? x.nama : 'Belum ditemukan'}</h3>
              {ada && <p>{x.isi}</p>}
            </li>
          )
        })}
      </ul>
      <p className="j-ket">Ukuran, warna, dan jumlahnya disederhanakan. Materi ini belum diperiksa guru.</p>
    </section>
  )
}
