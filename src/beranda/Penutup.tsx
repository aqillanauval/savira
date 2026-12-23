import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Tiga } from './Tiga.tsx'

/** Berada di bawah lembar kertas dan tersingkap saat lembarnya habis digulir. */
export function Penutup() {
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll()
  // Hanya gulir terakhir yang menggerakkan bagian ini.
  const buka = useTransform(scrollYProgress, [0.92, 1], still ? [1, 1] : [0, 1])
  const logo = useTransform(() => (1 - buka.get()) * 200)
  const teks = useTransform(() => (1 - buka.get()) * 90)
  return (
    <footer className="penutup">
      <motion.div className="penutup-teks" style={{ y: teks }}>
        <h2>Sekarang giliran tanganmu</h2>
        <p>Belah sebuah sel, nyalakan satu kota, atau rakit molekul yang mengalahkan minyak. Bisa dengan gerakan tangan, mouse, atau sentuhan, dan tiap gerakan kamu latih dulu sebelum misinya dimulai.</p>
        <div className="hero-aksi">
          <a className="tombol" href="/jelajah-sel.html">
            Masuk ke dalam sel
          </a>
          <a className="tombol" href="/nyalakan-kota.html">
            Nyalakan kota
          </a>
          <a className="tombol" href="/rakit-molekul.html">
            Rakit molekul
          </a>
          <a className="tombol kaca" href="#magnet">
            Kembali ke atas
          </a>
        </div>
      </motion.div>
      <motion.div className="penutup-logo" style={{ y: logo }}>
        <Tiga isi="penutup" pose="sorak" />
      </motion.div>
      <p className="penutup-kaki">SAVIRA masih dibangun. Materinya belum diperiksa guru, jadi jangan dipakai sebagai acuan ujian.</p>
    </footer>
  )
}
