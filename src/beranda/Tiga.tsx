import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { NamaIsi } from '../scenes/studio.ts'
import type { NamaPose } from '../scenes/vira.ts'

type Props = {
  isi: NamaIsi
  pose?: NamaPose
  /** Id elemen yang sedang dilihat Vira. */
  lihat?: string
  className?: string
}

/** Benda 3D di dalam halaman. Potretnya tampil dulu, lalu diganti model hidup saat mendekati layar. */
export function Tiga({ isi, pose = 'tunjuk', lihat, className = '' }: Props) {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const [alat, setAlat] = useState<Awaited<ReturnType<typeof import('../scenes/studio.ts').pasang>> | null>(null)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    let batal = false
    let lepas = () => {}
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        try {
          const { pasang } = await import('../scenes/studio.ts')
          if (batal) return
          const a = await pasang(kanvas.current!, isi, still)
          if (batal) return a.lepas()
          lepas = a.lepas
          setAlat(a)
        } catch {
          // Tanpa WebGL potretnya tetap tampil.
        }
      },
      { rootMargin: '500px' },
    )
    io.observe(kanvas.current!)
    return () => {
      batal = true
      io.disconnect()
      lepas()
      setAlat(null)
    }
  }, [isi, still])

  useEffect(() => alat?.pose(pose), [alat, pose])
  useEffect(() => alat?.lihat(lihat ? document.getElementById(lihat) : null), [alat, lihat])

  return (
    <span className={`tiga ${alat ? 'siap' : ''} ${className}`} aria-hidden>
      <img src={`/brand/${isi === 'vira' ? `vira-${pose}` : isi}.webp`} alt="" loading="lazy" />
      <canvas ref={kanvas} />
    </span>
  )
}
