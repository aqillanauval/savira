import type { Isyarat, Titik } from './tangan.ts'

/**
 * Tangan contoh untuk setiap gerakan, dihitung dari sudut tekuk jarinya.
 * Hasilnya 21 titik seperti `worldLandmarks` MediaPipe: y ke bawah, z menjauhi kamera, telapak menghadap kamera. Panjang telapak = 1.
 */
export type Pose = {
  /** Tekukan telunjuk, tengah, manis, kelingking: 0 lurus, 1 terlipat penuh. */
  tekuk: readonly [number, number, number, number]
  /** Seberapa jauh jari-jarinya merenggang. */
  renggang: number
  /** Sendi kedua, ketiga, dan ujung ibu jari: x ke kelingking, y ke atas, z ke kamera. */
  ibu: readonly [V, V, V]
  /** Putaran seluruh tangan pada bidang layar, dalam radian. */
  putar: number
}
type V = readonly [number, number, number]

const PANGKAL: V[] = [[-0.3, 0.95, 0], [-0.08, 1, 0], [0.13, 0.94, 0], [0.32, 0.83, 0]]
const PANJANG: V[] = [[0.42, 0.26, 0.2], [0.47, 0.3, 0.22], [0.42, 0.28, 0.21], [0.33, 0.2, 0.18]]
const ARAH = [-0.13, 0, 0.12, 0.27]
const RAPAT: Pose['ibu'] = [[-0.42, 0.5, 0.26], [-0.26, 0.7, 0.46], [0, 0.76, 0.52]]

export const POSE: Record<Isyarat, Pose> = {
  telapak: { tekuk: [0.03, 0.02, 0.03, 0.05], renggang: 1, ibu: [[-0.54, 0.47, 0.12], [-0.76, 0.68, 0.14], [-0.93, 0.86, 0.14]], putar: 0 },
  tunjuk: { tekuk: [0.02, 0.97, 1, 1], renggang: 0.3, ibu: RAPAT, putar: 0 },
  dua: { tekuk: [0.02, 0.02, 1, 1], renggang: 1.7, ibu: [[-0.36, 0.5, 0.28], [-0.14, 0.62, 0.48], [0.1, 0.68, 0.52]], putar: 0 },
  kepal: { tekuk: [1, 1, 1, 1], renggang: 0.2, ibu: RAPAT, putar: 0 },
  cubit: { tekuk: [0.68, 0.3, 0.2, 0.14], renggang: 0.8, ibu: [[-0.5, 0.42, 0.34], [-0.48, 0.6, 0.55], [-0.36, 0.76, 0.66]], putar: 0 },
  jempol: { tekuk: [1, 1, 1, 1], renggang: 0.1, ibu: [[-0.58, 0.46, 0.06], [-0.86, 0.52, 0.04], [-1.1, 0.56, 0]], putar: -Math.PI / 2 + 0.12 },
}

const antara = (a: number, b: number, e: number) => a + (b - a) * e
export const campurPose = (a: Pose, b: Pose, e: number): Pose => ({
  tekuk: a.tekuk.map((x, i) => antara(x, b.tekuk[i], e)) as unknown as Pose['tekuk'],
  renggang: antara(a.renggang, b.renggang, e),
  ibu: a.ibu.map((v, i) => v.map((x, k) => antara(x, b.ibu[i][k], e))) as unknown as Pose['ibu'],
  putar: antara(a.putar, b.putar, e),
})

export function titikTangan({ tekuk, renggang, ibu, putar }: Pose): Titik[] {
  const t: V[] = [[0, 0, 0], [-0.28, 0.22, 0.08], ...ibu]
  PANGKAL.forEach((pangkal, j) => {
    const a = ARAH[j] * renggang
    let [x, y, z] = pangkal
    let sudut = 0
    t.push(pangkal)
    PANJANG[j].forEach((p, k) => {
      sudut += tekuk[j] * [1.45, 1.75, 1.2][k]
      const maju = Math.cos(sudut) * p
      x += Math.sin(a) * maju
      y += Math.cos(a) * maju
      z += Math.sin(sudut) * p
      t.push([x, y, z])
    })
  })
  const [c, s] = [Math.cos(putar), Math.sin(putar)]
  return t.map(([x, y, z]) => ({ x: x * c - y * s, y: -(x * s + y * c), z: -z }))
}
