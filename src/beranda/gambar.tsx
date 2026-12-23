import type { ReactNode } from 'react'
import type { Subjek } from '../materi/peta.ts'

// Ilustrasi spesimen bergaya maskot: garis navy tebal, isi datar, satu kilap.
const line = { stroke: '#04143a', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const Kromosom = ({ x, fill, r }: { x: number; fill: string; r: number }) => (
  <g transform={`translate(${x} 100) rotate(${r})`}>
    {[-1, 1].map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        <path d="M4 0C6-18 12-34 24-48" fill="none" stroke="#04143a" strokeWidth="25" strokeLinecap="round" />
        <path d="M4 0C6 18 12 34 24 48" fill="none" stroke="#04143a" strokeWidth="25" strokeLinecap="round" />
        <path d="M4 0C6-18 12-34 24-48M4 0C6 18 12 34 24 48" fill="none" stroke={fill} strokeWidth="15" strokeLinecap="round" />
      </g>
    ))}
    <circle r="8" fill="#fec633" {...line} strokeWidth={4} />
    <path d="M21-43l-5 9" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </g>
)

const Biologi = () => (
  <svg viewBox="0 0 200 200" aria-hidden>
    <Kromosom x={56} fill="#f66554" r={0} />
    <Kromosom x={144} fill="#33a4f8" r={0} />
  </svg>
)

const Fisika = () => (
  <svg viewBox="0 0 200 200" aria-hidden>
    {[26, 44, 62].map((h) => (
      <ellipse key={h} cx="100" cy="100" rx={h * 1.45} ry={h} fill="none" stroke="#99f2ff" strokeWidth="2.5" strokeDasharray="7 8" opacity=".8" />
    ))}
    {[73, 91, 109, 127].map((x) => (
      <path key={x} d={`M${x} 60a13 40 0 0 0 0 80`} fill="none" stroke="#04143a" strokeWidth="13" />
    ))}
    {[73, 91, 109, 127].map((x) => (
      <path key={x} d={`M${x} 60a13 40 0 0 0 0 80`} fill="none" stroke="#d98032" strokeWidth="6" />
    ))}
    <rect x="18" y="82" width="82" height="36" rx="4" fill="#f66554" {...line} />
    <rect x="100" y="82" width="82" height="36" rx="4" fill="#33a4f8" {...line} />
    <text x="29" y="109" fontSize="24" fontWeight="800" fill="#04143a">U</text>
    <text x="154" y="109" fontSize="24" fontWeight="800" fill="#04143a">S</text>
    {[73, 91, 109, 127].map((x) => (
      <g key={x} fill="none">
        <path d={`M${x} 60a13 40 0 0 1 0 80`} stroke="#04143a" strokeWidth="13" />
        <path d={`M${x} 60a13 40 0 0 1 0 80`} stroke="#ffb066" strokeWidth="6" />
      </g>
    ))}
  </svg>
)

const Kimia = () => (
  <svg viewBox="0 0 200 200" aria-hidden>
    {[-24, 24].map((r) => (
      <ellipse key={r} cx="100" cy="52" rx="17" ry="33" transform={`rotate(${r} 100 92)`} fill="#99f2ff" fillOpacity=".45" stroke="#99f2ff" strokeWidth="3" />
    ))}
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M100 96L${100 + s * 47} 133`} stroke="#04143a" strokeWidth="19" />
        <path d={`M100 96L${100 + s * 47} 133`} stroke="#e6eeff" strokeWidth="9" />
        <circle cx={100 + s * 47} cy="133" r="21" fill="#fff" {...line} />
        <path d={`M${91 + s * 47} 126a11 11 0 0 1 8-5`} fill="none" stroke="#a4cbee" strokeWidth="4" strokeLinecap="round" />
      </g>
    ))}
    <circle cx="100" cy="96" r="33" fill="#f66554" {...line} />
    <path d="M82 88a20 20 0 0 1 14-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
  </svg>
)

const SPESIMEN: Record<Subjek, () => ReactNode> = { biologi: Biologi, fisika: Fisika, kimia: Kimia }

export const Spesimen = ({ subjek }: { subjek: Subjek }) => {
  const S = SPESIMEN[subjek]
  return <S />
}

const TITIK = [
  [100, 176], [72, 158], [54, 134], [46, 112], [58, 98], [78, 104], [70, 72], [66, 52], [63, 34], [98, 98],
  [97, 62], [96, 40], [96, 20], [117, 102], [122, 70], [125, 50], [127, 33], [134, 112], [145, 88], [151, 72], [156, 58],
]
export const RUAS = [
  [0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20],
]
export const KerangkaTangan = () => (
  <svg viewBox="0 0 200 190" aria-hidden>
    {RUAS.map((r) => (
      <polyline key={r.join()} points={r.map((i) => TITIK[i].join()).join(' ')} fill="none" stroke="#6cc4f8" strokeWidth="2.5" />
    ))}
    {TITIK.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i === 8 || i === 4 ? 6 : 3.6} fill={i === 8 || i === 4 ? '#fec633' : '#e6eeff'} />
    ))}
  </svg>
)
