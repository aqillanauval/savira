import { memo, useEffect, useRef, type ReactNode } from 'react'
import { potongUjung, urai, type Sebaris } from './markdown.ts'

function Rumus({ isi, blok = false }: { isi: string; blok?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.textContent = isi
    let batal = false
    import('./katex.ts').then(({ tulisRumus }) => !batal && tulisRumus(el, isi, blok)).catch(() => {})
    return () => void (batal = true)
  }, [isi, blok])
  return <span ref={ref} className={blok ? 'v-rumus' : undefined} />
}

const Baris = ({ isi }: { isi: Sebaris[] }): ReactNode =>
  isi.map((x, i) =>
    typeof x === 'string' ? (
      x
    ) : 'rumus' in x ? (
      <Rumus key={`${i}${x.rumus}`} isi={x.rumus} />
    ) : 'kode' in x ? (
      <code key={i}>{x.kode}</code>
    ) : 'tebal' in x ? (
      <strong key={i}>
        <Baris isi={x.tebal} />
      </strong>
    ) : (
      <em key={i}>
        <Baris isi={x.miring} />
      </em>
    ),
  )

export const Markdown = memo(function Markdown({ isi, mengalir = false }: { isi: string; mengalir?: boolean }) {
  return urai(mengalir ? potongUjung(isi) : isi).map((b, i) => {
    if ('p' in b) return <p key={i}><Baris isi={b.p} /></p>
    if ('judul' in b) return <p key={i}><strong><Baris isi={b.judul} /></strong></p>
    if ('rumus' in b) return <Rumus key={`${i}${b.rumus}`} isi={b.rumus} blok />
    if ('butir' in b) {
      const butir = b.butir.map((x, k) => <li key={k}><Baris isi={x} /></li>)
      return b.urut ? <ol key={i} start={b.mulai}>{butir}</ol> : <ul key={i}>{butir}</ul>
    }
    const [kepala, ...baris] = b.tabel
    return (
      <div key={i} className="v-tabel" tabIndex={0} role="region" aria-label="Tabel">
        <table>
          <thead>
            <tr>{kepala.map((s, k) => (s.length ? <th key={k} scope="col"><Baris isi={s} /></th> : <td key={k} />))}</tr>
          </thead>
          <tbody>
            {baris.map((r, k) => <tr key={k}>{r.map((s, n) => <td key={n}><Baris isi={s} /></td>)}</tr>)}
          </tbody>
        </table>
      </div>
    )
  })
})
