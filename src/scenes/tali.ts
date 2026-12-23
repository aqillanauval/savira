import * as THREE from 'three'
import { cat, tepi } from './tinta.ts'

const T = new THREE.Vector3()
const N = new THREE.Vector3()
const B = new THREE.Vector3()

/** Tabung bergaris tinta yang garis tengah, tebal, dan warnanya bisa diubah kapan saja: kromosom, kromatin, atau DNA. */
export class Tali {
  readonly mesh: THREE.Mesh
  private readonly geo = new THREE.BufferGeometry()
  private readonly titik: THREE.Vector3[]
  private readonly jari: Float32Array
  private readonly lingkar: [number, number][]

  constructor(ruas = 72, sisi = 9) {
    this.titik = Array.from({ length: ruas + 1 }, () => new THREE.Vector3())
    this.jari = new Float32Array(ruas + 1)
    this.lingkar = Array.from({ length: sisi + 1 }, (_, i) => [Math.cos((i / sisi) * Math.PI * 2), Math.sin((i / sisi) * Math.PI * 2)])
    const jumlah = (ruas + 1) * (sisi + 1)
    for (const nama of ['position', 'normal', 'color']) this.geo.setAttribute(nama, new THREE.BufferAttribute(new Float32Array(jumlah * 3), 3).setUsage(THREE.DynamicDrawUsage))
    const urut: number[] = []
    for (let j = 0; j < ruas; j++)
      for (let i = 0; i < sisi; i++) {
        const a = j * (sisi + 1) + i
        const b = a + sisi + 1
        urut.push(a, a + 1, b, b, a + 1, b + 1)
      }
    this.geo.setIndex(urut)
    this.mesh = new THREE.Mesh(this.geo, cat)
    this.mesh.add(new THREE.Mesh(this.geo, tepi))
    // Bentuknya berubah terus, jadi batas lamanya tidak bisa dipakai untuk menyaring.
    this.mesh.traverse((o) => (o.frustumCulled = false))
  }

  /** `u` berjalan dari 0 sampai 1 di sepanjang tali. */
  bentuk(garis: (u: number, hasil: THREE.Vector3) => void, tebal: (u: number) => number, warna: (u: number) => THREE.Color) {
    const { titik, jari, lingkar } = this
    const n = titik.length - 1
    for (let j = 0; j <= n; j++) {
      garis(j / n, titik[j])
      jari[j] = tebal(j / n)
    }
    const { position, normal, color } = this.geo.attributes
    N.set(0.31, 0.17, 0.93)
    for (let j = 0; j <= n; j++) {
      const a = titik[Math.max(0, j - 1)]
      const b = titik[Math.min(n, j + 1)]
      T.subVectors(b, a)
      const jarak = T.length() || 1e-6
      T.divideScalar(jarak)
      // Bingkai dibawa dari ruas sebelumnya supaya tabungnya tidak terpuntir.
      N.addScaledVector(T, -N.dot(T)).normalize()
      B.crossVectors(T, N)
      const miring = (jari[Math.min(n, j + 1)] - jari[Math.max(0, j - 1)]) / jarak
      const c = warna(j / n)
      for (let i = 0; i < lingkar.length; i++) {
        const [x, y] = lingkar[i]
        const v = j * lingkar.length + i
        const nx = N.x * x + B.x * y
        const ny = N.y * x + B.y * y
        const nz = N.z * x + B.z * y
        position.setXYZ(v, titik[j].x + nx * jari[j], titik[j].y + ny * jari[j], titik[j].z + nz * jari[j])
        const ax = nx - T.x * miring
        const ay = ny - T.y * miring
        const az = nz - T.z * miring
        const p = Math.hypot(ax, ay, az) || 1
        normal.setXYZ(v, ax / p, ay / p, az / p)
        color.setXYZ(v, c.r, c.g, c.b)
      }
    }
    position.needsUpdate = normal.needsUpdate = color.needsUpdate = true
  }
}

/** Ujung yang membulat: 1 di badan tali, turun ke 0 di kedua ujungnya. `r` relatif terhadap panjang tali. */
export const ujung = (u: number, r: number) => {
  const d = Math.min(u, 1 - u)
  return d >= r ? 1 : Math.sqrt(Math.max(0, 1 - (1 - d / r) ** 2))
}
