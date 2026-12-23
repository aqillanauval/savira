import { POSE, titikTangan } from '../../../engine/contoh.ts'
import type { Isyarat } from '../../../engine/tangan.ts'

const JARI = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]]
const TELAPAK = [0, 1, 5, 9, 13, 17]

/** Gambar datar satu gerakan, dari titik yang sama dengan tangan contoh 3D-nya. */
export function GambarTangan({ isyarat }: { isyarat: Isyarat }) {
  const t = titikTangan(POSE[isyarat]).map((p) => ({ x: p.x * 40, y: p.y * 40, z: p.z ?? 0 }))
  const [xs, ys] = [t.map((p) => p.x), t.map((p) => p.y)]
  const [x, y] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]
  const jalur = (r: number[]) => r.map((i) => `${t[i].x.toFixed(1)},${t[i].y.toFixed(1)}`).join(' ')
  // Jari yang terlipat ada di depan telapak, jadi digambar terakhir dengan garis tepinya sendiri.
  const depan = JARI.filter((j) => t[j[3]].z < -0.1).sort((a, b) => t[b[3]].z - t[a[3]].z)
  const belakang = JARI.filter((j) => !depan.includes(j))
  return (
    <svg className="j-gerakan" viewBox={`${x - 52} ${y - 52} 104 104`} aria-hidden>
      {['tepi', 'isi'].map((k) => (
        <g key={k} className={k}>
          <polygon points={jalur(TELAPAK)} />
          {belakang.map((j) => (
            <polyline key={j[0]} points={jalur(j)} />
          ))}
        </g>
      ))}
      {depan.map((j) => (
        <g key={j[0]}>
          <polyline className="tepi" points={jalur(j)} />
          <polyline className="isi" points={jalur(j)} />
        </g>
      ))}
    </svg>
  )
}
