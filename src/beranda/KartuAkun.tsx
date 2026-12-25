import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faRankingStar } from '@fortawesome/free-solid-svg-icons'
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import { useRef, useState } from 'react'
import { angka, pangkat, type Rupa } from '../akun/aturan.ts'
import { PilihRupa } from '../akun/bidang.tsx'
import { KartuLab } from '../akun/KartuLab.tsx'
import { gayaRupa } from '../akun/rupa.ts'
import type { Sesi } from '../akun/sesi.ts'
import { DAFTAR } from '../modul/daftar.ts'

const BARIS = [0, 1, 2].map((i) => DAFTAR.filter((_, j) => j % 3 === i).map((m) => m.judul))

/** Kartu Lab turun dari atas dan ikut berayun saat digulir. Teman yang dipilih di sini terbawa ke formulir daftar. */
export function KartuAkun({ sesi: { akun, ringkasan } }: { sesi: Sesi }) {
  const ref = useRef<HTMLElement>(null)
  const still = useReducedMotion() ?? false
  const [pilihan, setPilihan] = useState<Rupa>('daun')
  const rupa = akun?.rupa ?? pilihan
  const { scrollY, scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const turun = useSpring(useTransform(scrollYProgress, [0.08, 0.42], still ? ['0%', '0%'] : ['-70%', '0%']), { stiffness: 120, damping: 20 })
  const kiri = useTransform(scrollYProgress, [0, 1], still ? ['-6%', '-6%'] : ['4%', '-26%'])
  const kanan = useTransform(scrollYProgress, [0, 1], still ? ['-14%', '-14%'] : ['-30%', '0%'])
  const laju = useVelocity(scrollY)

  return (
    <section ref={ref} id="kartu" className="blok kk" style={gayaRupa(rupa)}>
      <div className="hias kk-nama" aria-hidden>
        {BARIS.map((b, i) => (
          <motion.span key={i} data-nama={`${b.join('  ')}  `.repeat(2)} style={{ x: i % 2 ? kanan : kiri }} />
        ))}
      </div>
      <motion.div className="kk-gantung" style={{ y: turun }}>
        <KartuLab data={{ nama: akun?.nama ?? '', kelas: akun?.kelas ?? '', rupa }} ayun={laju} />
      </motion.div>
      <div className="kk-teks">
        {akun ? (
          <>
            <h2>Kartumu sudah menggantung, {akun.nama}</h2>
            <p>{ringkasan ? `${angka(ringkasan.total)} poin, pangkatmu ${pangkat(ringkasan.total).kini.nama}. Lihat siapa saja yang sedang mengejarmu.` : 'Lihat poin, kemajuan, dan posisimu di antara siswa lain.'}</p>
            <div className="kk-aksi">
              <a className="tombol utama" href="/dasbor.html">
                Buka dasbor <FontAwesomeIcon icon={faArrowRight} aria-hidden />
              </a>
              <a className="tombol kedua" href="/dasbor.html#peringkat">
                <FontAwesomeIcon icon={faRankingStar} aria-hidden /> Papan peringkat
              </a>
            </div>
          </>
        ) : (
          <>
            <h2>Satu kartu membuka {DAFTAR.length} modul</h2>
            <p>Tanpa akun kamu bisa mencoba satu modul selama tiga jam. Dengan Kartu Lab semuanya terbuka, kemajuanmu ikut ke perangkat mana pun, dan namamu masuk papan peringkat. Gratis, tanpa email.</p>
            <PilihRupa kini={rupa} onPilih={setPilihan} />
            <div className="kk-aksi">
              <a className="tombol utama" href={`/daftar.html?rupa=${rupa}`}>
                Buat Kartu Lab <FontAwesomeIcon icon={faArrowRight} aria-hidden />
              </a>
              <a className="tombol kedua" href="/masuk.html">
                Masuk
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
