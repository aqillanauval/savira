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

export const RUAS = [
  [0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20],
]
