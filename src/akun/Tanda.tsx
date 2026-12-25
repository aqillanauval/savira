import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHourglassHalf } from '@fortawesome/free-solid-svg-icons'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import './akun.css'
import { Muka } from './bidang.tsx'
import { denganTujuan, useKabarPoin, useSesi } from './sesi.ts'

/** Sisa masa coba dalam menit, dihitung ulang tiap setengah menit. */
function useSisa(habis = 0) {
  const [kini, setKini] = useState(Date.now)
  useEffect(() => {
    if (!habis) return
    const id = setInterval(() => setKini(Date.now()), 30_000)
    return () => clearInterval(id)
  }, [habis])
  return Math.max(0, Math.ceil((habis - kini) / 6e4))
}
export const lamanya = (menit: number) => [menit >= 60 && `${Math.floor(menit / 60)} jam`, menit % 60 > 0 && `${menit % 60} menit`].filter(Boolean).join(' ')

/** Di ujung tiap navigasi: wajah pemilik akun, sisa masa coba, atau ajakan masuk. */
export function TombolAkun() {
  const { akun, tamu } = useSesi()
  const sisa = useSisa(tamu?.habis)
  if (akun)
    return (
      <a className="g-aku" href="/dasbor.html" aria-label={`Dasbor ${akun.nama}`} title="Dasbor">
        <Muka rupa={akun.rupa} />
      </a>
    )
  if (tamu && sisa)
    return (
      <a className="g-tanda sisa" href={denganTujuan('/daftar.html')} aria-label={`Masa coba tersisa ${lamanya(sisa)}. Buat akun`} title="Buat akun supaya semua modul terbuka">
        <FontAwesomeIcon icon={faHourglassHalf} aria-hidden /> {sisa >= 60 && `${Math.floor(sisa / 60)}j `}
        {sisa % 60}m
      </a>
    )
  return (
    <a className="g-tanda" href={denganTujuan('/masuk.html')}>
      Masuk
    </a>
  )
}

/** Poin yang baru didapat muncul sebentar, dan kenaikan pangkat sedikit lebih lama. */
export function KabarPoin() {
  const { akun, tamu } = useSesi()
  const sisa = useSisa(tamu?.habis)
  const kabar = useKabarPoin()
  const [lewat, setLewat] = useState(kabar?.id ?? 0)
  const tampil = kabar && kabar.id > lewat ? kabar : null
  useEffect(() => {
    if (!tampil) return
    const id = setTimeout(() => setLewat(tampil.id), tampil.naik ? 5200 : 2200)
    return () => clearTimeout(id)
  }, [tampil])
  return (
    <div className="g-kabar" role="status">
      <AnimatePresence>
        {tampil && (
          <motion.p key={tampil.id} className={tampil.naik ? 'naik' : ''} initial={{ opacity: 0, y: 30, scale: 0.7 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -26 }} transition={{ type: 'spring', stiffness: 460, damping: 22 }}>
            {tampil.naik && akun && <img src={`/brand/rupa-${akun.rupa}.webp`} alt="" width="72" height="72" />}
            <span>
              <b>+{tampil.dapat} poin</b>
              {tampil.naik && <span>Kamu naik menjadi {tampil.naik}</span>}
            </span>
          </motion.p>
        )}
      </AnimatePresence>
      {!akun && (sisa === 5 || sisa === 1) && (
        <motion.p key={sisa} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 9, times: [0, 0.03, 0.95, 1] }}>
          Masa cobamu tinggal {sisa} menit
        </motion.p>
      )}
    </div>
  )
}
