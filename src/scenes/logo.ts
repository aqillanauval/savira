import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { bola, cat, gambar, pipa, rakit, tepi, v3 } from './tinta.ts'

// Garis luar huruf Anton (lisensi OFL), tinggi huruf 1. Angka pertama adalah lebarnya.
const HURUF: Record<string, [number, string]> = {
  S: [0.537, 'M0.282 -0.009Q0.145 -0.009 0.084 0.059Q0.024 0.127 0.024 0.276L0.024 0.374L0.222 0.374L0.222 0.249Q0.222 0.214 0.232 0.195Q0.243 0.175 0.269 0.175Q0.296 0.175 0.307 0.191Q0.317 0.207 0.317 0.243Q0.317 0.289 0.308 0.32Q0.299 0.351 0.276 0.379Q0.254 0.407 0.214 0.445L0.124 0.53Q0.024 0.625 0.024 0.747Q0.024 0.875 0.083 0.942Q0.143 1.009 0.255 1.009Q0.393 1.009 0.45 0.936Q0.508 0.863 0.508 0.713L0.305 0.713L0.305 0.782Q0.305 0.802 0.293 0.814Q0.281 0.825 0.261 0.825Q0.237 0.825 0.226 0.812Q0.215 0.798 0.215 0.777Q0.215 0.756 0.227 0.732Q0.238 0.707 0.272 0.676L0.387 0.565Q0.422 0.532 0.451 0.495Q0.48 0.459 0.497 0.41Q0.515 0.361 0.515 0.291Q0.515 0.151 0.463 0.071Q0.411 -0.009 0.282 -0.009Z'],
  A: [0.565, 'M0.017 0L0.114 1L0.453 1L0.548 0L0.359 0L0.344 0.161L0.224 0.161L0.211 0ZM0.238 0.321L0.329 0.321L0.285 0.83L0.276 0.83Z'],
  V: [0.546, 'M0.136 0L0.013 1.001L0.203 1.001L0.277 0.32L0.342 1.001L0.532 1.001L0.409 0Z'],
  I: [0.264, 'M0.035 0L0.035 1L0.228 1L0.228 0Z'],
  R: [0.555, 'M0.044 0L0.044 1L0.351 1Q0.428 1 0.467 0.965Q0.506 0.93 0.52 0.867Q0.533 0.805 0.533 0.72Q0.533 0.638 0.512 0.589Q0.491 0.54 0.434 0.522Q0.481 0.512 0.5 0.475Q0.519 0.438 0.519 0.378L0.519 0L0.322 0L0.322 0.391Q0.322 0.435 0.304 0.446Q0.286 0.456 0.247 0.456L0.247 0ZM0.248 0.63L0.296 0.63Q0.338 0.63 0.338 0.72Q0.338 0.778 0.328 0.797Q0.319 0.815 0.294 0.815L0.248 0.815Z'],
}
const WARNA: Record<string, [muka: string, sisi: string]> = { V: ['#fec633', '#e08f00'] }
const TEBAL = 0.26

function bentuk(h: string) {
  const [lebar, garis] = HURUF[h]
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${garis}"/></svg>`)
  const geo = new THREE.ExtrudeGeometry(paths.flatMap((p) => p.toShapes()), { depth: TEBAL, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.018, bevelSegments: 3, curveSegments: 8 })
  geo.translate(-lebar / 2, 0, -TEBAL / 2)
  return geo
}

/** Kata SAVIRA dari huruf balok. Dua ujung V menjadi antena Vira. Tiap huruf bisa disenggol. */
export function buatLogo() {
  const grup = new THREE.Group()
  const jarak = 0.045
  const total = [...'SAVIRA'].reduce((n, h) => n + HURUF[h][0] + jarak, -jarak)
  let x = -total / 2
  const cache = new Map<string, THREE.BufferGeometry>()
  const huruf = [...'SAVIRA'].map((h) => {
    const [muka, sisi] = WARNA[h] ?? ['#2f86ee', '#123c8f']
    const g = cache.get(h) ?? bentuk(h)
    cache.set(h, g)
    const poros = new THREE.Group()
    poros.position.x = x + HURUF[h][0] / 2
    x += HURUF[h][0] + jarak
    // Muka dan sisi berbeda warna; garis tintanya memakai normal halus supaya tidak putus di sudut.
    const warna = new Float32Array(g.attributes.position.count * 3)
    const [m, s] = [new THREE.Color(muka), new THREE.Color(sisi)]
    for (let i = 0; i < warna.length / 3; i++) (Math.abs(g.attributes.normal.getZ(i)) > 0.7 ? m : s).toArray(warna, i * 3)
    const isi = new THREE.BufferGeometry().copy(g).setAttribute('color', new THREE.BufferAttribute(warna, 3))
    const polos = new THREE.BufferGeometry().setAttribute('position', g.attributes.position)
    const halus = mergeVertices(polos, 1e-4)
    halus.computeVertexNormals()
    poros.add(new THREE.Mesh(isi, cat), new THREE.Mesh(halus, tepi))
    if (h === 'V')
      for (const k of [-1, 1]) {
        const ujung = v3(k * 0.36, 1.42 + (k > 0 ? 0.08 : 0))
        poros.add(
          gambar([
            [pipa([v3(k * 0.17, 0.95), v3(k * 0.18, 1.18), v3(k * 0.25, ujung.y - 0.02), ujung], 0.03, 16, 8), '#123c8f'],
            [bola(0.13, ujung.x, ujung.y), '#8fdcfb'],
          ]),
          new THREE.Mesh(rakit([[bola(0.05, ujung.x - 0.035, ujung.y + 0.045, 0.1, 1.2, 0.85, 0.6), '#ffffff']]), cat),
        )
      }
    grup.add(poros)
    return { poros, y: 0, vy: 0, r: 0, vr: 0 }
  })
  return {
    grup,
    lebar: total,
    /** Menyenggol huruf ke-i; `arah` menentukan ke mana ia miring. */
    senggol(i: number, arah: number) {
      huruf[i].vy = 3.4
      huruf[i].vr = arah * 5
    },
    detak(dt: number) {
      const t = Math.min(dt, 0.04)
      for (const h of huruf) {
        h.vy += (-h.y * 140 - h.vy * 9) * t
        h.vr += (-h.r * 120 - h.vr * 7) * t
        h.y += h.vy * t
        h.r += h.vr * t
        h.poros.position.y = Math.max(0, h.y)
        h.poros.rotation.set(0, h.r * 1.4, h.r * 0.35)
      }
    },
  }
}
