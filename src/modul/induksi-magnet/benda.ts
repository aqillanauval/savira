import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING, MERAH, datar, huruf } from '../../scenes/benda.ts'
import { bola, cakram, cat, gambar, pipa, rakit, tepi, v3, type Bagian } from '../../scenes/tinta.ts'

export const TEMBAGA = '#ef9a4a'
export const BESI = '#aab4c8'
const { clamp } = THREE.MathUtils

/** Titik lilitan mengitari sumbu x, dari kiri ke kanan. Arus searah titik-titik ini membuat ujung kanannya kutub utara. */
export const lilitan = (n: number, r: number, panjang: number, tengah = 0) =>
  Array.from({ length: n * 20 + 1 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2
    return v3(tengah - panjang / 2 + (panjang * i) / (n * 20), Math.cos(a) * r, Math.sin(a) * r)
  })
export const kawat = (titik: THREE.Vector3[], r = 0.05, warna = TEMBAGA): Bagian => [pipa(titik, r, titik.length * 2, 8), warna]

/** Panah arus yang berjalan di sepanjang kawat. */
export function buatArus(titik: THREE.Vector3[], n: number, besar = 0.13, warna = KUNING, tutup = false) {
  const kurva = new THREE.CatmullRomCurve3(titik, tutup)
  const RUAS = 360
  const letak = kurva.getSpacedPoints(RUAS)
  const panjang = kurva.getLength()
  const geo = rakit([[new THREE.ConeGeometry(besar * 0.72, besar * 1.7, 10).rotateX(Math.PI / 2), warna]])
  const mesh = new THREE.InstancedMesh(geo, cat, n)
  const garis = new THREE.InstancedMesh(geo, tepi, n)
  garis.instanceMatrix = mesh.instanceMatrix
  mesh.add(garis)
  mesh.frustumCulled = garis.frustumCulled = false
  const [p, arah, q, s, m, Z] = [v3(0, 0), v3(0, 0), new THREE.Quaternion(), v3(1, 1, 1), new THREE.Matrix4(), v3(0, 0, 1)]
  let geser = 0
  /** `kuat` -1 sampai 1: arah dan besar arusnya. `laju`: satuan per detik saat kuatnya 1; 0 untuk panah yang diam. */
  function jalan(dt: number, kuat: number, laju = 2.4) {
    const k = clamp(kuat, -1, 1)
    mesh.visible = Math.abs(k) > 0.03
    if (!mesh.visible) return
    geser = (((geser + (dt * k * laju) / panjang) % 1) + 1) % 1
    s.setScalar(0.45 + 0.55 * Math.sqrt(Math.abs(k)))
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n + geser) % 1
      const j = Math.min(RUAS - 1, Math.floor(u * RUAS))
      p.lerpVectors(letak[j], letak[j + 1], u * RUAS - j)
      arah.subVectors(letak[j + 1], letak[j]).normalize().multiplyScalar(Math.sign(k))
      // Tepat berlawanan dengan +z, putarannya tidak tunggal: geser sedikit.
      if (arah.z < -0.9999) arah.x += 0.001
      mesh.setMatrixAt(i, m.compose(p, q.setFromUnitVectors(Z, arah), s))
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  jalan(0, 0)
  return { mesh, jalan }
}
export type Arus = ReturnType<typeof buatArus>

/** Alat ukur arus: jarumnya tegak saat tidak ada arus, dan menyimpang ke arah arusnya. */
export function buatGalvanometer() {
  const grup = new THREE.Group()
  const garis: Bagian[] = [-60, -40, -20, 0, 20, 40, 60].map((d) => [new RoundedBoxGeometry(0.045, d ? 0.12 : 0.2, 0.03, 2, 0.01).translate(0, 0.72, 0.235).rotateZ((-d * Math.PI) / 180), '#1f1c1d'])
  const badan = gambar([[new RoundedBoxGeometry(1.6, 1.24, 0.4, 4, 0.12).translate(0, 0.38, 0), BIRU], [new RoundedBoxGeometry(1.38, 0.86, 0.06, 3, 0.05).translate(0, 0.52, 0.2), '#fffcf4'], ...garis.map(([g, w]): Bagian => [g.translate(0, 0, 0.01), w])])
  const jarum = gambar([[new THREE.ConeGeometry(0.05, 0.62, 10).translate(0, 0.31, 0), MERAH], [bola(0.085), '#1f1c1d']])
  jarum.position.set(0, 0.1, 0.29)
  grup.add(badan, jarum)
  let sudut = 0
  return {
    grup,
    /** `nilai` -1 sampai 1. */
    tunjuk(nilai: number, dt = 0) {
      const tuju = -clamp(nilai, -1, 1) * 1.05
      sudut = dt ? THREE.MathUtils.damp(sudut, tuju, 13, dt) : tuju
      jarum.rotation.z = sudut
    },
  }
}

/** Panah tebal untuk gaya, garis normal, dan arah medan. Menunjuk ke +x, pangkalnya di titik nol. */
export const panah = (panjang: number, warna: string, r = 0.07) =>
  gambar([[cakram(r, panjang - r * 4).rotateZ(-Math.PI / 2).translate((panjang - r * 4) / 2, 0, 0), warna], [new THREE.ConeGeometry(r * 2.7, r * 5, 16).rotateZ(-Math.PI / 2).translate(panjang - r * 2.4, 0, 0), warna]])

/** Keping bertulisan kutub yang menghadap ke +x. */
export function kepingKutub(r: number) {
  const grup = new THREE.Group()
  const keping = { U: MERAH, S: BIRU }
  const isi = (['U', 'S'] as const).map((k) => {
    const g = new THREE.Group()
    const h = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.35, r * 1.35), huruf(k))
    h.rotation.y = Math.PI / 2
    h.position.x = 0.06
    g.add(gambar([[cakram(r, 0.1).rotateZ(Math.PI / 2), keping[k]]]), h)
    grup.add(g)
    return [k, g] as const
  })
  const pilih = (kutub: 'U' | 'S' | null) => isi.forEach(([k, g]) => (g.visible = k === kutub))
  pilih(null)
  return { grup, pilih }
}

/** Blok kutub magnet besar untuk generator. */
export function blokKutub(kutub: 'U' | 'S', w: number, h: number, d: number) {
  const g = new THREE.Group()
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), huruf(kutub))
  p.position.z = d / 2 + 0.01
  g.add(gambar([[new RoundedBoxGeometry(w, h, d, 4, 0.12), kutub === 'U' ? MERAH : BIRU]]), p)
  return g
}

/** Garis gaya lurus ke +x, sebanyak `n` paling banyak. Warnanya diatur tiap garis. */
export function buatGaris(maks: number, panjang: number) {
  const geo = rakit([
    [new THREE.CylinderGeometry(0.016, 0.016, panjang, 6).rotateZ(Math.PI / 2), '#ffffff'],
    ...[0.02, 0.49].map((u): Bagian => [new THREE.ConeGeometry(0.07, 0.2, 9).rotateZ(-Math.PI / 2).translate(panjang * u, 0, 0), '#ffffff']),
  ])
  const mesh = new THREE.InstancedMesh(geo, datar('#ffffff'), maks)
  mesh.frustumCulled = false
  const m = new THREE.Matrix4()
  return {
    mesh,
    atur(garis: { y: number; z: number; warna: THREE.Color; tebal?: number }[]) {
      mesh.count = Math.min(maks, garis.length)
      garis.slice(0, maks).forEach((g, i) => {
        mesh.setMatrixAt(i, m.makeScale(1, g.tebal ?? 1, g.tebal ?? 1).setPosition(0, g.y, g.z))
        mesh.setColorAt(i, g.warna)
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    },
  }
}

export const INTI = { w: 3.5, h: 2.9, t: 0.56 }
/** Inti besi berbentuk bingkai, seperti di dalam transformator. */
export function intiBesi() {
  const { w, h, t } = INTI
  // Beberapa lembar tipis, bukan satu balok: lihat bagian arus Eddy.
  return gambar([-0.2, 0, 0.2].flatMap((z, i): Bagian[] => {
    const warna = i % 2 ? '#c9d1e0' : BESI
    return [
      [new RoundedBoxGeometry(t, h, 0.2, 2, 0.04).translate(-(w - t) / 2, 0, z), warna],
      [new RoundedBoxGeometry(t, h, 0.2, 2, 0.04).translate((w - t) / 2, 0, z), warna],
      [new RoundedBoxGeometry(w, t, 0.2, 2, 0.04).translate(0, (h - t) / 2, z), warna],
      [new RoundedBoxGeometry(w, t, 0.2, 2, 0.04).translate(0, -(h - t) / 2, z), warna],
    ]
  }))
}
/** Lilitan tegak di salah satu kaki inti. */
export const lilitanKaki = (n: number, sisi: 1 | -1, warna: string, tinggi = 1.62) => gambar([[pipa(lilitan(n, 0.52, tinggi).map((p) => v3(-p.y, p.x, p.z).add(v3((sisi * (INTI.w - INTI.t)) / 2, 0))), Math.min(0.055, (tinggi / n) * 0.42), n * 40, 8), warna]])
