import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark } from '@fortawesome/free-solid-svg-icons'
import { createContext, use, useCallback, useRef, useState, type ReactNode } from 'react'

const Buka = createContext<(istilah: string, dari: HTMLElement) => void>(() => {})

/** Satu kartu arti istilah untuk seluruh halaman. Memakai popover bawaan: Esc dan ketuk di luar menutupnya. */
export function KartuIstilah({ glosarium, children }: { glosarium: Record<string, string>; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [istilah, setIstilah] = useState('')
  const buka = useCallback((baru: string, dari: HTMLElement) => {
    const el = ref.current!
    if (el.matches(':popover-open')) el.hidePopover()
    setIstilah(baru)
    const r = dari.getBoundingClientRect()
    const lebar = document.documentElement.clientWidth
    el.style.left = `${Math.max(12, Math.min(lebar - Math.min(340, lebar - 24) - 18, r.left - 16))}px`
    // Di atas atau di bawah kata itu, mana yang lebih lapang.
    const bawah = r.bottom < innerHeight * 0.62
    el.style.top = bawah ? `${r.bottom + 10}px` : 'auto'
    el.style.bottom = bawah ? 'auto' : `${innerHeight - r.top + 10}px`
    el.showPopover()
    el.focus({ preventScroll: true })
    window.addEventListener('scroll', () => el.matches(':popover-open') && el.hidePopover(), { once: true, passive: true })
  }, [])
  return (
    <Buka value={buka}>
      {children}
      <div ref={ref} popover="auto" className="m-istilah" tabIndex={-1} role="dialog" aria-label={`Arti ${istilah}`}>
        <strong>{istilah}</strong>
        <p>{glosarium[istilah]}</p>
        <button type="button" className="tutup" aria-label="Tutup" onClick={() => ref.current!.hidePopover()}>
          <FontAwesomeIcon icon={faXmark} aria-hidden />
        </button>
      </div>
    </Buka>
  )
}

const POLA = /\*\*(.+?)\*\*|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g

/** Teks materi: `**tebal**` dan `[[istilah]]` yang bisa diketuk. */
export function Kaya({ isi }: { isi: string }) {
  const buka = use(Buka)
  const hasil: ReactNode[] = []
  let akhir = 0
  for (const m of isi.matchAll(POLA)) {
    hasil.push(isi.slice(akhir, m.index))
    akhir = m.index + m[0].length
    const [, tebal, kata, istilah = kata] = m
    hasil.push(
      tebal ? (
        <strong key={m.index}>{tebal}</strong>
      ) : (
        <button key={m.index} type="button" className="m-kata" aria-haspopup="dialog" onClick={(e) => buka(istilah, e.currentTarget)}>
          {kata}
        </button>
      ),
    )
  }
  return (
    <>
      {hasil}
      {isi.slice(akhir)}
    </>
  )
}
