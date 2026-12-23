import { cubitBerikut, rasioCubit, type Titik } from '../engine/tangan.ts'

// 21 titik tangan dengan urutan MediaPipe, digambar di kotak 200 x 190.
type Pose = [number, number][]
const TERBUKA: Pose = [
  [104, 178], [74, 160], [50, 138], [32, 118], [18, 100], [78, 104], [70, 72], [66, 50], [63, 30], [98, 98], [97, 62],
  [97, 38], [97, 16], [117, 102], [122, 70], [125, 48], [127, 30], [134, 112], [146, 88], [153, 72], [159, 56],
]
const CUBIT: Pose = [
  [104, 178], [74, 160], [54, 142], [42, 122], [40, 102], [78, 104], [62, 74], [45, 76], [38, 94], [98, 98], [99, 66],
  [95, 44], [89, 26], [117, 102], [123, 74], [123, 52], [120, 34], [134, 112], [147, 90], [152, 74], [155, 58],
]
const BESAR = 1.55
const UJUNG = [39, 98] // titik temu ibu jari dan telunjuk

export const AWAL = { x: 128, y: 232 }
export const TUJUAN = { x: 436, y: 232 }

/** Porsi waktu dari a ke b, dihaluskan di kedua ujung. */
const antara = (t: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

/** Keadaan peragaan pada t 0 sampai 1: tangan datang, mencubit, menyeret, lalu melepas. */
export function peragaan(t: number) {
  const datang = 1 - antara(t, 0, 0.2)
  const jepit = antara(t, 0.26, 0.38) - antara(t, 0.82, 0.92)
  const seret = antara(t, 0.44, 0.76)
  const mundur = antara(t, 0.86, 1)
  const benda = { x: AWAL.x + (TUJUAN.x - AWAL.x) * seret, y: AWAL.y - 34 * Math.sin(seret * Math.PI) }
  const geser = { x: benda.x + datang * 190 + mundur * 46, y: benda.y + datang * 150 + mundur * 40 }
  const titik: Titik[] = TERBUKA.map(([x, y], i) => ({
    x: geser.x + (x + (CUBIT[i][0] - x) * jepit - UJUNG[0]) * BESAR,
    y: geser.y + (y + (CUBIT[i][1] - y) * jepit - UJUNG[1]) * BESAR,
  }))
  // Memakai ambang yang sama dengan mesin gestur.
  const pegang = cubitBerikut(false, rasioCubit(titik))
  const langkah = t < 0.24 ? 0 : t < 0.42 ? 1 : 2
  return { titik, benda, pegang, langkah, selesai: seret === 1 && !pegang }
}
