import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faRightFromBracket } from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Tombol } from '../beranda/komponen.tsx'
import type { NamaPose } from '../scenes/vira.ts'
import { KELAS, PANJANG_NAMA, PANJANG_SANDI, pangkat, periksaNama, periksaSandi, type Akun } from './aturan.ts'
import { Bidang, Centang, Pilih, PilihRupa, useIsian } from './bidang.tsx'
import { KartuLab } from './KartuLab.tsx'
import { SimpanKode } from './Masuk.tsx'
import { gayaRupa } from './rupa.ts'
import { akunkan, kalimat, keluar, useSesi } from './sesi.ts'

export function Profil({ akun }: { akun: Akun }) {
  const { ringkasan } = useSesi()
  const [ubahan, setUbahan] = useState<Partial<Akun>>({})
  const [pose, setPose] = useState<NamaPose>('sorak')
  const [kabar, setKabar] = useState<{ ya: boolean; teks: string } | null>(null)
  const f = useIsian({ nama: akun.nama }, (v) => ({ nama: periksaNama(v.nama.trim()) }))
  const [kode, setKode] = useState<string | null>(null)
  const nama = f.nilai.nama.trim()
  const baru = { ...akun, ...ubahan, nama }
  const beda = baru.nama !== akun.nama || baru.kelas !== akun.kelas || baru.rupa !== akun.rupa || baru.tampil !== akun.tampil
  const ubah = (x: Partial<Akun>) => {
    setUbahan((l) => ({ ...l, ...x }))
    setKabar(null)
  }
  const simpan = async (e: FormEvent) => {
    e.preventDefault()
    if (!f.beres()) return
    const r = await akunkan('ubah', { nama, kelas: baru.kelas, rupa: baru.rupa, tampil: baru.tampil })
    if (r.galat?.nama) return void f.sorot({ nama: r.galat.nama })
    setPose(r.ok ? 'sorak' : 'pikir')
    setKabar({ ya: r.ok, teks: r.ok ? 'Perubahannya sudah disimpan.' : kalimat(r) })
  }
  return (
    <div className="d-profil" style={gayaRupa(baru.rupa)}>
      <div className="d-dinding">
        <KartuLab data={{ nama, kelas: baru.kelas, rupa: baru.rupa, ket: pangkat(ringkasan?.total ?? 0).kini.nama, kode: kode ?? undefined }} pose={pose} balik={!!kode} senggol={nama + baru.kelas} />
      </div>
      <div className="d-isian">
        <h1 tabIndex={-1}>Profilmu</h1>
        <p className="pengantar">Bergabung sejak {new Date(akun.sejak).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
        <form ref={f.wadah} className="a-form" onSubmit={simpan} noValidate>
          <Bidang label="Nama pengguna" autoComplete="username" maxLength={PANJANG_NAMA[1]} bantuan="Dipakai untuk masuk, dan terlihat di papan peringkat." {...f.kolom('nama')} />
          <Pilih judul="Kelas" nama="kelas" className="a-kelas" isi={KELAS} kini={baru.kelas} onPilih={(kelas) => ubah({ kelas })} />
          <PilihRupa kini={baru.rupa} onPilih={(rupa) => ubah({ rupa })} />
          <Centang name="tampil" ya={baru.tampil} onUbah={(tampil) => ubah({ tampil })} ket="Kalau dimatikan, poinmu tetap terkumpul, tetapi siswa lain tidak melihat namamu.">
            Tampilkan aku di papan peringkat
          </Centang>
          <div className="aksi">
            <Tombol type="submit" jenis={beda ? 'utama' : 'kaca'}>
              Simpan perubahan
            </Tombol>
            <span role="status" className={kabar?.ya === false ? 'd-gagal' : 'd-beres'}>
              {kabar && (
                <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
                  {kabar.ya && <FontAwesomeIcon icon={faCheck} aria-hidden />} {kabar.teks}
                </motion.span>
              )}
            </span>
          </div>
        </form>

        <section className="d-kunci" aria-labelledby="d-kunci">
          <h2 id="d-kunci">Keamanan</h2>
          {kode ? (
            <SimpanKode akun={akun} kode={kode} onSelesai={() => setKode(null)} />
          ) : (
            <>
              <GantiSandi akun={akun} />
              <Laci judul="Buat kode pemulihan baru">
                {(tutup) => (
                  <MintaSandi
                    ajakan="Kode yang lama langsung hangus. Tulis kata sandimu untuk membuat yang baru."
                    tombol="Buat kode baru"
                    onKirim={async (sandi) => {
                      const r = await akunkan('kode', { sandi })
                      if (!r.ok) return r.galat?.sandi ?? kalimat(r)
                      tutup()
                      setKode(r.kode!)
                      return null
                    }}
                  />
                )}
              </Laci>
              <HapusAkun akun={akun} />
              <Keluar />
            </>
          )}
        </section>
      </div>
    </div>
  )
}

function Keluar() {
  const [kabar, setKabar] = useState('')
  const [sibuk, setSibuk] = useState(false)
  return (
    <div className="aksi d-keluar">
      <Tombol
        jenis="kaca"
        aria-busy={sibuk}
        onClick={async () => {
          if (sibuk) return
          setSibuk(true)
          const r = await keluar()
          if (r.ok) return location.assign('/')
          setSibuk(false)
          setKabar(kalimat(r))
        }}
      >
        <FontAwesomeIcon icon={faRightFromBracket} aria-hidden /> {sibuk ? 'Menyimpan kemajuan' : 'Keluar dari perangkat ini'}
      </Tombol>
      <span role="alert" className="d-gagal">
        {kabar}
      </span>
    </div>
  )
}

/** Bagian yang dibuka seperlunya. */
function Laci({ judul, children }: { judul: string; children: (tutup: () => void) => ReactNode }) {
  const [buka, setBuka] = useState(false)
  return (
    <div className={`d-laci ${buka ? 'buka' : ''}`}>
      <button type="button" aria-expanded={buka} onClick={() => setBuka(!buka)}>
        {judul}
      </button>
      <AnimatePresence initial={false}>
        {buka && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {children(() => setBuka(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MintaSandi({ ajakan, tombol, onKirim }: { ajakan: string; tombol: string; onKirim: (sandi: string) => Promise<string | null> }) {
  const f = useIsian({ sandi: '' }, (v) => ({ sandi: v.sandi ? null : 'Tulis kata sandimu dulu.' }))
  const jalan = useRef(false)
  return (
    <form
      ref={f.wadah}
      className="a-form"
      noValidate
      onSubmit={async (e) => {
        e.preventDefault()
        if (jalan.current || !f.beres()) return
        jalan.current = true
        const galat = await onKirim(f.nilai.sandi)
        jalan.current = false
        if (galat) f.sorot({ sandi: galat })
      }}
    >
      <p>{ajakan}</p>
      <Bidang label="Kata sandi" type="password" autoComplete="current-password" {...f.kolom('sandi')} />
      <div className="aksi">
        <Tombol type="submit">{tombol}</Tombol>
      </div>
    </form>
  )
}

function GantiSandi({ akun }: { akun: Akun }) {
  const f = useIsian({ sandi: '', baru: '' }, (v) => ({ sandi: v.sandi ? null : 'Tulis kata sandimu yang sekarang.', baru: periksaSandi(v.baru, akun.nama) }))
  const [kabar, setKabar] = useState('')
  const [beres, setBeres] = useState(false)
  const ganti = async (e: FormEvent) => {
    e.preventDefault()
    if (!f.beres()) return
    const r = await akunkan('sandi', { sandi: f.nilai.sandi, baru: f.nilai.baru, ingat: window.matchMedia('(pointer: coarse)').matches })
    if (r.ok) {
      f.setNilai({ sandi: '', baru: '' })
      setKabar('')
      return setBeres(true)
    }
    if (r.galat) return void f.sorot(r.galat)
    setKabar(kalimat(r))
  }
  return (
    <Laci judul="Ganti kata sandi">
      {() =>
        beres ? (
          <p className="d-beres" role="status">
            <FontAwesomeIcon icon={faCheck} aria-hidden /> Kata sandinya sudah diganti. Perangkat lain yang masih masuk sudah dikeluarkan.
          </p>
        ) : (
          <form ref={f.wadah} className="a-form" onSubmit={ganti} noValidate>
            <input className="sr" type="text" autoComplete="username" value={akun.nama} readOnly tabIndex={-1} aria-hidden />
            <Bidang label="Kata sandi sekarang" type="password" autoComplete="current-password" {...f.kolom('sandi')} />
            <Bidang label="Kata sandi baru" type="password" autoComplete="new-password" bantuan={`Minimal ${PANJANG_SANDI[0]} karakter.`} {...f.kolom('baru')} />
            {kabar && (
              <p className="d-gagal" role="alert">
                {kabar}
              </p>
            )}
            <div className="aksi">
              <Tombol type="submit">Ganti kata sandi</Tombol>
            </div>
          </form>
        )
      }
    </Laci>
  )
}

function HapusAkun({ akun }: { akun: Akun }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [buka, setBuka] = useState(false)
  useEffect(() => {
    if (buka) dialog.current!.showModal()
  }, [buka])
  return (
    <div className="d-laci">
      <button type="button" className="d-bahaya" onClick={() => setBuka(true)}>
        Hapus akun
      </button>
      {buka && (
        <dialog ref={dialog} className="d-dialog" onClose={() => setBuka(false)} aria-labelledby="d-hapus">
          <h2 id="d-hapus">Hapus akun {akun.nama}?</h2>
          <MintaSandi
            ajakan="Poin, kemajuan, dan namamu di papan peringkat ikut terhapus sekarang juga. Ini tidak bisa dibatalkan."
            tombol="Hapus selamanya"
            onKirim={async (sandi) => {
              const r = await akunkan('hapus', { sandi })
              if (!r.ok) return r.galat?.sandi ?? kalimat(r)
              location.assign('/')
              return null
            }}
          />
          <Tombol jenis="kaca" onClick={() => dialog.current!.close()}>
            Tidak jadi
          </Tombol>
        </dialog>
      )}
    </div>
  )
}
