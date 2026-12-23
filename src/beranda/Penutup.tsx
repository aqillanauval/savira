import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'

/** Berada di bawah lembar kertas dan tersingkap saat lembarnya habis digulir. */
export function Penutup() {
  const still = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll()
  // Hanya gulir terakhir yang menggerakkan bagian ini.
  const buka = useTransform(scrollYProgress, [0.92, 1], still ? [1, 1] : [0, 1])
  const vira = useTransform(() => (1 - buka.get()) * 260)
  const debu = useTransform(() => (1 - buka.get()) * -90)
  const teks = useTransform(() => (1 - buka.get()) * 90)
  return (
    <footer ref={ref} className="penutup" data-gaya="semesta">
      <motion.div className="debu" style={{ y: debu }} aria-hidden />
      <motion.div className="penutup-teks" style={{ y: teks }}>
        <h2>Sekarang giliran tanganmu</h2>
        <p>Buka percobaan gestur, nyalakan kamera, lalu jajarkan empat kromosom ke tengah.</p>
        <div className="hero-aksi">
          <a className="tombol" href="/spike-gestur.html">
            Buka percobaan gestur
          </a>
          <a className="tombol kaca" href="#magnet">
            Kembali ke permukaan
          </a>
        </div>
      </motion.div>
      <motion.img src="/brand/vira-bersorak.webp" alt="Vira bersorak" className="penutup-vira" style={{ y: vira }} />
      <p className="penutup-kaki">SAVIRA masih dibangun. Materinya belum diperiksa guru, jadi jangan dipakai sebagai acuan ujian.</p>
    </footer>
  )
}
