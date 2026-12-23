// Kromosom untuk peragaan gestur: garis tinta tebal, isi datar, satu kilap.
const line = { stroke: '#1f1c1d', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const Kromosom = ({ x, fill, r }: { x: number; fill: string; r: number }) => (
  <g transform={`translate(${x} 100) rotate(${r})`}>
    {[-1, 1].map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        <path d="M4 0C6-18 12-34 24-48" fill="none" stroke="#1f1c1d" strokeWidth="25" strokeLinecap="round" />
        <path d="M4 0C6 18 12 34 24 48" fill="none" stroke="#1f1c1d" strokeWidth="25" strokeLinecap="round" />
        <path d="M4 0C6-18 12-34 24-48M4 0C6 18 12 34 24 48" fill="none" stroke={fill} strokeWidth="15" strokeLinecap="round" />
      </g>
    ))}
    <circle r="8" fill="#fec633" {...line} strokeWidth={4} />
    <path d="M21-43l-5 9" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </g>
)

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
      <polyline key={r.join()} points={r.map((i) => TITIK[i].join()).join(' ')} fill="none" stroke="var(--aksen)" strokeWidth="3" />
    ))}
    {TITIK.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i === 8 || i === 4 ? 6 : 3.6} fill={i === 8 || i === 4 ? 'var(--kuning)' : 'var(--text)'} />
    ))}
  </svg>
)
