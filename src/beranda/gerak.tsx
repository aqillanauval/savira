import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { cancelFrame, frame, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Gulir roda dan touchpad dihaluskan; layar sentuh tetap memakai gulir bawaan.
 *  Lenis sendiri mematikan peredamnya saat pengguna meminta gerak dikurangi.
 *  `jangkar`: tautan # menggulir halus. Halaman modul memakai # untuk berpindah tampilan. */
export function useGulirHalus(jangkar = true) {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1, anchors: jangkar && { duration: 1.4 } })
    // "setup" berjalan sebelum Motion membaca posisi gulir, jadi keduanya sebingkai.
    const detak = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp)
    frame.setup(detak, true)
    return () => {
      cancelFrame(detak)
      lenis.destroy()
    }
  }, [jangkar])
}

/** Kertas terang atau gelap. Pilihannya ikut terbawa ke halaman lain. */
export function useTema() {
  const [gelap, setGelap] = useState(() => {
    try {
      const lama = localStorage.getItem('savira:tema')
      if (lama) return lama === 'gelap'
    } catch {
      // Penyimpanan diblokir: ikuti peranti saja.
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  useEffect(() => {
    document.documentElement.dataset.theme = gelap ? 'dark' : 'light'
  }, [gelap])
  const balik = () => {
    setGelap(!gelap)
    try {
      localStorage.setItem('savira:tema', gelap ? 'terang' : 'gelap')
    } catch {
      // Tetap berganti untuk kunjungan ini.
    }
  }
  return [gelap, balik] as const
}

type LapisProps = { jarak: number; putar?: number; className?: string; children: ReactNode }

/** Lapisan parallax. `jarak` px digeser saat melintasi layar: positif terasa jauh (tertinggal), negatif terasa dekat. */
export function Lapis({ jarak, putar = 0, className = '', children }: LapisProps) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const j = still ? 0 : jarak * Math.min(1, window.innerWidth / 1200)
  const y = useTransform(scrollYProgress, [0, 1], [-j, j])
  const rotate = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [-putar, putar])
  return (
    <motion.div ref={ref} className={`lapis ${className}`} style={{ y, rotate }}>
      {children}
    </motion.div>
  )
}
