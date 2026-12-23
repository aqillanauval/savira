import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHandPointer, faSignal } from '@fortawesome/free-solid-svg-icons'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { useRef, useState } from 'react'
import { Kromosom, RUAS } from './gambar.tsx'
import { TUJUAN, peragaan } from './pose.ts'

const LANGKAH = [
  { judul: 'Arahkan', isi: 'Telunjukmu menjadi kursor. Di laptop bisa juga dengan mouse.' },
  { judul: 'Cubit untuk memegang', isi: 'Ibu jari bertemu telunjuk. Di HP, cukup sentuh dan tahan.' },
  { judul: 'Seret, lalu lepas', isi: 'Benda ikut bergerak sampai jarimu terbuka lagi.' },
]
const STATUS = ['Menunjuk', 'Mencubit', 'Menyeret']
const JARI = RUAS.filter((r) => r[0] !== 5)

export function Gestur() {
  const still = useReducedMotion() ?? false
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const awal = peragaan(still ? 0.6 : 0)
  const [kini, setKini] = useState({ langkah: awal.langkah, pegang: awal.pegang, selesai: awal.selesai })
  const garis = useRef<(SVGPolylineElement | null)[]>([])
  const titik = useRef<(SVGCircleElement | null)[]>([])
  const telapak = useRef<SVGPolygonElement>(null)
  const benda = useRef<SVGGElement>(null)

  const jalur = (r: number[], t: typeof awal.titik) => r.map((i) => `${t[i].x.toFixed(1)},${t[i].y.toFixed(1)}`).join(' ')
  const letakBenda = (p: typeof awal) => `translate(${p.benda.x} ${p.benda.y}) scale(${p.pegang ? 1.12 : 1})`
  const TELAPAK = [0, 1, 5, 9, 13, 17]

  // Digambar langsung ke SVG: React hanya dirender ulang saat langkahnya berganti.
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (still) return
    const p = peragaan(Math.min(1, v * 1.08))
    garis.current.forEach((el, i) => el?.setAttribute('points', jalur(JARI[i % JARI.length], p.titik)))
    titik.current.forEach((el, i) => {
      el?.setAttribute('cx', String(p.titik[i].x))
      el?.setAttribute('cy', String(p.titik[i].y))
    })
    telapak.current?.setAttribute('points', jalur(TELAPAK, p.titik))
    benda.current?.setAttribute('transform', letakBenda(p))
    if (p.langkah !== kini.langkah || p.pegang !== kini.pegang || p.selesai !== kini.selesai)
      setKini({ langkah: p.langkah, pegang: p.pegang, selesai: p.selesai })
  })

  const jari = (kelas: string, geser: number) =>
    JARI.map((r, i) => <polyline key={kelas + i} ref={(el) => void (garis.current[geser * JARI.length + i] = el)} className={kelas} points={jalur(r, awal.titik)} />)

  return (
    <section id="gestur" ref={ref} className={still ? 'gestur diam' : 'gestur'}>
      <div className="gestur-layar">
        <div className="gestur-teks">
          <h2>Tanganmu jadi alat praktikumnya</h2>
          <ol>
            {LANGKAH.map((l, i) => (
              <li key={l.judul} className={still || i === kini.langkah ? 'kini' : ''}>
                <b>{i + 1}</b>
                <div>
                  <h3>{l.judul}</h3>
                  <p>{l.isi}</p>
                </div>
              </li>
            ))}
          </ol>
          <a className="tombol" href="/spike-gestur.html">
            Coba dengan tanganmu
          </a>
        </div>
        <figure className="layar">
          <svg viewBox="0 0 700 480" role="img" aria-label="Peragaan: tangan mencubit kromosom, menyeretnya ke bidang ekuator, lalu melepasnya">
            <line x1={TUJUAN.x} y1="40" x2={TUJUAN.x} y2="440" className="ekuator" />
            <circle cx={TUJUAN.x} cy={TUJUAN.y} r="72" className={kini.selesai ? 'tempat pas' : 'tempat'} />
            <g ref={benda} transform={letakBenda(awal)} className={kini.pegang ? 'benda pegang' : 'benda'}>
              <circle r="66" className="genggam" />
              <g transform="translate(-100 -100)">
                <Kromosom x={100} fill="#f66554" r={0} />
              </g>
            </g>
            <g className="tangan">
              {jari('kulit-tepi', 0)}
              <polygon ref={telapak} className="telapak" points={jalur(TELAPAK, awal.titik)} />
              {jari('kulit', 1)}
              {jari('tulang', 2)}
              {awal.titik.map((p, i) => (
                <circle key={i} ref={(el) => void (titik.current[i] = el)} cx={p.x} cy={p.y} r={i === 4 || i === 8 ? 9 : 5} className={i === 4 || i === 8 ? 'ujung' : 'sendi'} />
              ))}
            </g>
          </svg>
          <figcaption>
            <span>
              <FontAwesomeIcon icon={faSignal} aria-hidden /> Pelacakan bagus
            </span>
            <span>
              <FontAwesomeIcon icon={faHandPointer} aria-hidden /> {kini.selesai ? 'Terlepas di tempatnya' : STATUS[kini.langkah]}
            </span>
            <small>Video tidak keluar dari perangkatmu</small>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
