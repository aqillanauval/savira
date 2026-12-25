import { inView, useReducedMotion, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { NamaPose } from '../scenes/vira.ts'
import type { DataKartu } from './lukis.ts'

type Kartu = ReturnType<typeof import('../scenes/kartu.ts').buatKartu>
type Alat = Awaited<ReturnType<typeof import('../scenes/studio.ts').pasang>>
type Props = { data: DataKartu; pose?: NamaPose; /** Memperlihatkan sisi belakang. */ balik?: boolean; /** Berubah berarti kartunya didorong sedikit. */ senggol?: number | string; /** Laju gulir halaman dalam piksel per detik. Kartunya ikut berayun. */ ayun?: MotionValue<number>; className?: string }

/** Kartu Lab 3D. Sebelum modelnya siap, atau tanpa WebGL, yang tampil kartu biasa dengan isi yang sama. */
export function KartuLab({ data, pose = 'sorak', balik = false, senggol = 0, ayun, className = '' }: Props) {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const awal = useRef(data)
  const [alat, setAlat] = useState<{ kartu: Kartu; panggung: Alat } | null>(null)
  const still = useReducedMotion() ?? false
  const { nama, kelas, rupa, ket, kode } = data

  useEffect(() => {
    let batal = false
    let lepas = () => {}
    const muat = async () => {
      try {
        const [{ pasang }, { buatKartu }] = await Promise.all([import('../scenes/studio.ts'), import('../scenes/kartu.ts')])
        if (batal) return
        const kartu = buatKartu(awal.current)
        const panggung = await pasang(kanvas.current!, kartu.isi, still)
        if (batal) return panggung.lepas()
        lepas = panggung.lepas
        void kartu.huruf.then(panggung.segar)
        setAlat({ kartu, panggung })
      } catch {
        // Tanpa WebGL kartu biasanya tetap tampil.
      }
    }
    // Modelnya baru dimuat saat kartunya mendekati layar.
    const usai = inView(kanvas.current!, () => (usai(), void muat()), { margin: '500px' })
    return () => {
      batal = true
      usai()
      lepas()
      setAlat(null)
    }
  }, [still])

  useEffect(() => {
    awal.current = { nama, kelas, rupa, ket, kode }
    alat?.kartu.tulis(awal.current)
    alat?.panggung.segar()
  }, [alat, nama, kelas, rupa, ket, kode])
  useEffect(() => {
    alat?.kartu.pose(pose)
    alat?.panggung.segar()
  }, [alat, pose])
  useEffect(() => {
    if (!alat) return
    if (balik) alat.panggung.putar()
    alat.kartu.balik(balik)
    alat.panggung.segar()
  }, [alat, balik])
  useEffect(() => {
    if (senggol) alat?.kartu.dorong(Math.random() < 0.5 ? 0.35 : -0.35)
  }, [alat, senggol])

  useEffect(() => (still ? undefined : ayun?.on('change', (v) => alat?.kartu.dorong(Math.max(-0.14, Math.min(0.14, v * 5e-5))))), [alat, ayun, still])

  return (
    <div className={`kl ${alat ? 'siap' : ''} ${className}`} role="img" aria-label={`Kartu Lab ${nama || 'baru'}${kelas ? `, kelas ${kelas}` : ''}`}>
      <span className="kl-biasa" aria-hidden>
        <img src={`/brand/rupa-${rupa}.webp`} alt="" width="160" height="160" />
        <span>
          <b>{nama || 'Namamu'}</b>
          {balik && kode ? kode : `Kelas ${kelas || '...'}`}
        </span>
      </span>
      <canvas ref={kanvas} />
    </div>
  )
}
