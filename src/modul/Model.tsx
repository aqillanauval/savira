import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowsRotate } from '@fortawesome/free-solid-svg-icons'
import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Adegan } from '../scenes/label.ts'
import type { Atur } from './jenis.ts'

type Props = { muat: () => Promise<{ buatAdegan: (bagian: string) => Adegan }>; bagian: string; atur: Atur; nama: string }

/** Panggung model 3D dengan label. Diputar dengan seret atau tombol panah. */
export function Model({ muat, bagian, atur, nama }: Props) {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const papan = useRef<HTMLDivElement>(null)
  const terbaru = useRef(atur)
  const adegan = useRef<Adegan>(null)
  const [alat, setAlat] = useState<Awaited<ReturnType<typeof import('../scenes/studio.ts').pasang>> | null>(null)
  const [gagal, setGagal] = useState(false)
  const still = useReducedMotion() ?? false

  useEffect(() => {
    let batal = false
    let lepas = () => {}
    Promise.all([import('../scenes/studio.ts'), import('../scenes/label.ts'), muat()])
      .then(async ([{ pasang }, { pasangLabel }, { buatAdegan }]) => {
        if (batal) return
        const a = buatAdegan(bagian)
        a.atur(terbaru.current, true)
        a.usai = pasangLabel(papan.current!, a)
        const s = await pasang(kanvas.current!, a, still)
        if (batal) return s.lepas()
        lepas = s.lepas
        adegan.current = a
        setAlat(s)
      })
      .catch(() => !batal && setGagal(true))
    const wadah = papan.current!
    return () => {
      batal = true
      lepas()
      adegan.current = null
      setAlat(null)
      wadah.querySelectorAll('span, line').forEach((e) => e.remove())
    }
  }, [muat, bagian, still])

  useEffect(() => {
    terbaru.current = atur
    adegan.current?.atur(atur, still)
    alat?.segar()
  }, [atur, alat, still])

  const panah = (e: KeyboardEvent) => {
    const arah = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key]
    if (!arah || !alat) return
    e.preventDefault()
    alat.putar(arah[0], arah[1])
  }

  return (
    <div className={`m-model ${alat ? 'siap' : ''}`} role="group" aria-label={`Model 3D: ${nama}. Tombol panah memutarnya.`} tabIndex={0} onKeyDown={panah}>
      <canvas ref={kanvas} />
      <div ref={papan} className="m-label" aria-hidden>
        <svg />
      </div>
      <p className="m-nama" aria-hidden>
        <span key={nama}>{nama}</span>
      </p>
      {!alat && <p className="m-tunggu">{gagal ? 'Model 3D tidak bisa dibuka di peranti ini. Penjelasannya tetap lengkap.' : 'Menyiapkan model'}</p>}
      <button type="button" className="m-depan" aria-label="Hadapkan model ke depan" disabled={!alat} onClick={() => alat?.putar()}>
        <FontAwesomeIcon icon={faArrowsRotate} aria-hidden />
      </button>
    </div>
  )
}
