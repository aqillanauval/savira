import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBroom, faXmark } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useRef, useState } from 'react'
import './vira.css'
import { bacaKelas, bukaVira, hapusObrolan, saatDibuka, tanya, tanyakan, useObrolan } from './obrolan.ts'
import { Obrolan } from './Obrolan.tsx'

type Props = {
  modul: string
  judul: string
  bagian?: { id: string; judul: string }
  mulai: string[]
  /** Di permainan, tombolnya ada di bilah atas. Panelnya tidak menahan layar, supaya kursor tangan tetap tampak di atasnya. */
  permainan?: boolean
}
/** Tombol melayang dan panel obrolan. Di layar lebar panelnya di samping, jadi model tetap bisa dilihat dan diputar. */
export default function ViraMelayang({ modul, judul, bagian, mulai, permainan = false }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [hotspot, setHotspot] = useState<string>()
  const [fokus, setFokus] = useState(0)
  const { baris } = useObrolan()
  const konteks = { modul, bagian: bagian?.id, hotspot }

  useEffect(
    () =>
      saatDibuka((a) => {
        const el = ref.current!
        if (!el.open) {
          if (!permainan && window.matchMedia('(max-width: 900px)').matches) el.showModal()
          else el.show()
        }
        setHotspot(a.hotspot)
        setFokus((n) => n + 1)
        if (a.pesan) void tanya(a.pesan, { modul, bagian: bagian?.id, hotspot: a.hotspot }, bacaKelas())
      }),
    [modul, bagian?.id, permainan],
  )
  const tentang = hotspot ?? bagian?.judul ?? judul
  return (
    <>
      {!permainan && (
        <button type="button" className="v-tombol" onClick={() => bukaVira()} aria-haspopup="dialog">
          <img src="/brand/vira-laptop.webp" alt="" width="52" height="57" />
          <span>Tanya Vira</span>
        </button>
      )}
      <dialog
        ref={ref}
        className="v-panel"
        aria-labelledby="v-judul"
        onKeyDown={(e) => {
          // Dialog yang tidak menahan layar tidak ditutup Esc oleh peramban.
          if (e.key === 'Escape') ref.current!.close()
        }}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.matches(':modal') && e.currentTarget.close()}
      >
        <header>
          <img src="/brand/vira-laptop.webp" alt="" width="58" height="63" />
          <div>
            <h2 id="v-judul">Tanya Vira</h2>
            <p>Membahas {tentang}</p>
          </div>
          {baris.length > 0 && (
            <button type="button" onClick={hapusObrolan} aria-label="Hapus percakapan" title="Hapus percakapan">
              <FontAwesomeIcon icon={faBroom} aria-hidden />
            </button>
          )}
          <button type="button" onClick={() => ref.current!.close()} aria-label="Tutup">
            <FontAwesomeIcon icon={faXmark} aria-hidden />
          </button>
        </header>
        <Obrolan
          key={hotspot ?? 'umum'}
          konteks={konteks}
          fokus={fokus}
          sapaan={hotspot ? `Kita bahas "${hotspot}". Bagian mana yang masih membingungkan?` : 'Hai! Tulis bagian yang membuatmu bingung, nanti kita urai pelan-pelan.'}
          mulai={hotspot ? [tanyakan(hotspot), 'Jelaskan dengan bahasa yang lebih sederhana', 'Beri contoh dari kehidupan sehari-hari'] : mulai}
        />
      </dialog>
    </>
  )
}
