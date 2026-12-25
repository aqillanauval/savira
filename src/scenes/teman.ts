import * as THREE from 'three'
import type { Rupa } from '../akun/aturan.ts'
import { WARNA_RUPA } from '../akun/rupa.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from './tinta.ts'
import { WARNA_VIRA, buatVira, type NamaPose } from './vira.ts'

const daun = (panjang: number, warna: string, putar: number): Bagian => [new THREE.SphereGeometry(1, 20, 14).scale(panjang / 2, 0.07, panjang * 0.24).translate(panjang / 2, 0, 0).rotateZ(0.65).rotateY(putar), warna]
/** Satu hiasan di kepala, dipasang di ruang helm: puncaknya di y 0,95, telinganya di x 1,3. */
const HIASAN: Partial<Record<Rupa, () => THREE.Object3D>> = {
  daun() {
    const g = gambar([[pipa([v3(0, -0.1), v3(0.02, 0.2), v3(0, 0.42)], 0.05, 10, 8), '#1f9a57'], ...[0.2, Math.PI - 0.2].map((s): Bagian => daun(0.78, '#5fce6b', s).map((x) => (x instanceof THREE.BufferGeometry ? x.translate(0, 0.36, 0) : x)) as Bagian)])
    g.position.set(0, 0.98, 0.12)
    return g
  },
  bara() {
    const lidah = (r: number, x: number, t: number, w: string): Bagian => [new THREE.LatheGeometry([[0, 0], [0.62, 0.12], [0.8, 0.42], [0.55, 0.9], [0.2, 1.4], [0, 1.7]].map(([a, b]) => new THREE.Vector2(a * r, b * t)), 22).translate(x, 0, 0), w]
    const g = gambar([lidah(0.34, 0, 0.62, '#ff7a2f'), lidah(0.22, -0.27, 0.4, '#e2492c'), lidah(0.22, 0.27, 0.42, '#e2492c')])
    const dalam = gambar([lidah(0.19, 0, 0.36, '#ffd94f')])
    dalam.position.z = 0.2
    g.add(dalam)
    g.position.set(0, 0.88, 0.1)
    return g
  },
  lebah() {
    const g = new THREE.Group()
    const sayap = [-1, 1].flatMap((s): Bagian[] => [
      [bola(1, 0, 0, 0, 0.62, 0.34, 0.07).rotateZ(s * 0.45).translate(s * 1.35, 0.55, -0.72), '#f4fbff'],
      [bola(1, 0, 0, 0, 0.42, 0.24, 0.06).rotateZ(s * -0.25).translate(s * 1.3, -0.05, -0.72), '#dff2ff'],
    ])
    // Dua loreng mengikuti lengkung helm.
    const loreng = [0.42, 0.74].map((z): Bagian => [new THREE.TorusGeometry(1.02 * Math.sqrt(1 - z * z) + 0.12, 0.07, 10, 48).scale(1.16, 0.94, 1).translate(0, 0, -z), '#3a2c12'])
    g.add(gambar([...sayap, ...loreng]))
    return g
  },
  anggur() {
    const g = gambar([
      ...[[0, 0], [0.24, 0.02], [0.12, -0.2], [-0.14, -0.18], [0.02, -0.38]].map(([x, y], i): Bagian => [bola(0.15, x, y, i % 2 ? 0.06 : 0), i % 2 ? '#8a5cf0' : '#7443d8']),
      daun(0.5, '#5fce6b', 0.3),
    ])
    g.position.set(0.86, 0.72, 0.42)
    g.rotation.z = -0.35
    return g
  },
  salju() {
    const g = gambar([
      [new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.98, 0.62, 0.9), '#58b8c9'],
      [new THREE.TorusGeometry(0.96, 0.13, 12, 48).rotateX(Math.PI / 2).scale(1, 1, 0.92), '#f7fdff'],
      [bola(0.24, 0, 0.7, 0), '#f7fdff'],
    ])
    g.position.set(0, 0.56, -0.06)
    g.rotation.x = -0.14
    return g
  },
  arang() {
    const pita = Array.from({ length: 21 }, (_, i) => {
      const s = (i / 20) * Math.PI
      return v3(Math.cos(s) * 1.32, Math.sin(s) * 1.16 - 0.02, 0)
    })
    return gambar([[pipa(pita, 0.09, 48, 10), '#f6a21c'], ...[-1, 1].map((s): Bagian => [cakram(0.44, 0.24).rotateZ(Math.PI / 2).translate(s * 1.36, -0.08, 0), '#f6a21c'])])
  },
  delima() {
    const g = gambar([
      ...Array.from({ length: 5 }, (_, i): Bagian => [bola(0.17, Math.cos((i * Math.PI * 2) / 5) * 0.21, Math.sin((i * Math.PI * 2) / 5) * 0.21, 0, 1, 1, 0.5), '#fffdf5']),
      [bola(0.13, 0, 0, 0.08), '#ffc53d'],
      daun(0.46, '#1f9a57', 0.1),
    ])
    g.position.set(-0.8, 0.66, 0.58)
    g.rotation.set(-0.3, -0.5, 0.2)
    return g
  },
}

const kunci = (r: number, g: number, b: number) => [r, g, b].map((x) => Math.round(x * 500)).join()
/** Mengganti warna simpul yang persis sama dengan salah satu warna di `peta`. */
function warnai(o: THREE.Object3D, peta: [dari: string, ke: string][]) {
  const c = new THREE.Color()
  const cari = new Map(peta.map(([dari, ke]) => (c.set(dari), [kunci(c.r, c.g, c.b), new THREE.Color(ke)] as const)))
  const sudah = new Set<THREE.BufferGeometry>()
  o.traverse((m) => {
    if (!(m instanceof THREE.Mesh) || sudah.has(m.geometry)) return
    sudah.add(m.geometry)
    const a = m.geometry.getAttribute('color')
    if (a) for (let i = 0; i < a.count; i++) cari.get(kunci(a.getX(i), a.getY(i), a.getZ(i)))?.toArray(a.array as Float32Array, i * 3)
  })
}

/** Salah satu dari delapan teman. Gerak dan ekspresinya milik Vira. */
export function buatTeman(rupa: Rupa, pose: NamaPose = 'tunjuk') {
  const t = buatVira(pose)
  if (rupa === 'langit') return t
  const { helm, tua, utama, muda, antena } = WARNA_RUPA[rupa]
  const { PUTIH, NAVY, BIRU, LANGIT, KACA } = WARNA_VIRA
  warnai(t.kepala, [[PUTIH, helm]])
  warnai(t.grup, [[NAVY, tua], [BIRU, utama], [LANGIT, muda], [KACA, antena]])
  const h = HIASAN[rupa]?.()
  if (h) t.kepala.add(h)
  return t
}
export type Teman = ReturnType<typeof buatTeman>
