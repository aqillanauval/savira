import * as THREE from 'three'
import type { Titik } from '../engine/tangan.ts'
import { Tali, ujung } from './tali.ts'

const { clamp, lerp } = THREE.MathUtils
/** Tiap jari ditarik dari pergelangan sampai ujungnya; pangkalnya yang bertumpuk menjadi telapak. */
const JARI = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [0, 9, 10, 11, 12], [0, 13, 14, 15, 16], [0, 17, 18, 19, 20]]
const TEBAL = [[0.2, 0.22, 0.17, 0.145, 0.12], [0.19, 0.2, 0.145, 0.125, 0.105], [0.2, 0.2, 0.15, 0.13, 0.11], [0.2, 0.19, 0.142, 0.125, 0.105], [0.19, 0.175, 0.125, 0.11, 0.095]]

/** Tangan kartun bergaris tinta dari 21 titik. Pusatnya di pergelangan, dan panjang telapaknya 1. */
export function buatTangan3d(warna: string) {
  const grup = new THREE.Group()
  const kulit = new THREE.Color(warna)
  const tali = JARI.map(() => new Tali(30, 10))
  grup.add(...tali.map((t) => t.mesh))
  const kini = Array.from({ length: 21 }, () => new THREE.Vector3())
  const garis = JARI.map((j) => new THREE.CatmullRomCurve3(j.map((i) => kini[i]), false, 'centripetal'))
  let ada = false
  return {
    grup,
    /** Letak sendi saat ini, setelah dihaluskan. */
    kini,
    /** `ikut`: seberapa jauh bentuk lama mengejar yang baru, 0 sampai 1. */
    bentuk(t: Titik[], ikut = 1) {
      if (t.length < 21) return
      kini.forEach((p, i) => {
        const [x, y, z] = [t[i].x, -t[i].y, -(t[i].z ?? 0)]
        if (ada) p.set(lerp(p.x, x, ikut), lerp(p.y, y, ikut), lerp(p.z, z, ikut))
        else p.set(x, y, z)
      })
      ada = true
      tali.forEach((x, j) => {
        const r = TEBAL[j]
        x.bentuk(
          (u, hasil) => garis[j].getPoint(u, hasil),
          (u) => {
            const k = clamp(Math.floor(u * 4), 0, 3)
            return lerp(r[k], r[k + 1], u * 4 - k) * ujung(u, 0.045)
          },
          () => kulit,
        )
      })
    },
    lupa: () => (ada = false),
  }
}
export type Tangan3d = ReturnType<typeof buatTangan3d>
