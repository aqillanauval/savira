import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { KUNING, MERAH } from '../../scenes/benda.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak, tulisan } from '../bentuk-molekul/benda.ts'
import { cetak } from '../sintesis-protein/benda.ts'
import { bulat } from '../transpor-membran/benda.ts'

const { lerp } = THREE.MathUtils

export const KARBON_WARNA = '#3d4354'
export const PROTON = '#7a5cf0'
export const ELEKTRON = KUNING
export const HIJAU = '#4fb48c'
export const MITO = '#ff9f7a'
const LOGAM = '#c3cadb'

const m4 = new THREE.Matrix4()
const [q0, sk, arah, ATAS] = [new THREE.Quaternion(), v3(1, 1), v3(0, 0), v3(0, 1)]
/** Menaruh satu dari banyak benda. */
export const taruh = (m: THREE.InstancedMesh, i: number, p: THREE.Vector3, besar = 1) => {
  m.setMatrixAt(i, m4.compose(p, q0.identity(), sk.setScalar(Math.max(besar, 1e-4))))
  m.instanceMatrix.needsUpdate = true
}

export const proton = (r = 0.2) => bulat(PROTON, 'H⁺', r)
export function elektron(r = 0.15) {
  const g = new THREE.Group()
  g.add(gambar([[bola(r), ELEKTRON]]), tulisan('e⁻', '#1f1c1d', r))
  return g
}

// ---------------------------------------------------------------- Rangka karbon
/** Atom karbon yang terus dilacak. Ikatannya bisa muncul dan putus, dan karbon yang lepas bisa ditemani dua oksigen. */
export function buatKarbon(n: number, ikatan: readonly (readonly [number, number])[], r = 0.2) {
  const grup = new THREE.Group()
  const atom = buatBanyak([[new THREE.SphereGeometry(r, 20, 14), KARBON_WARNA]], n)
  const batang = buatBanyak([[new THREE.CylinderGeometry(r * 0.42, r * 0.42, 1, 10), LOGAM]], Math.max(1, ikatan.length))
  const oksigen = buatBanyak([[new THREE.SphereGeometry(r * 0.86, 18, 12), MERAH]], n * 2)
  grup.add(atom, batang, oksigen)
  const di = Array.from({ length: n }, () => v3(0, 0))
  const [p, tengah] = [v3(0, 0), v3(0, 0)]
  return {
    grup,
    di,
    /** `kuat(k)`: ikatan ke-k, 0 sampai 1. `gas(i)`: seberapa jauh karbon ke-i sudah menjadi CO2. */
    segarkan(kuat: (k: number) => number, gas: (i: number) => number = () => 0, besar: (i: number) => number = () => 1) {
      di.forEach((d, i) => {
        taruh(atom, i, d, besar(i))
        for (const s of [0, 1]) taruh(oksigen, i * 2 + s, p.copy(d).add(arah.set((s ? 1 : -1) * r * 1.45 * gas(i), 0, 0)), gas(i) * besar(i))
      })
      ikatan.forEach(([a, b], k) => {
        arah.subVectors(di[b], di[a])
        const jauh = Math.max(arah.length(), 1e-4)
        const u = kuat(k) * Math.min(besar(a), besar(b))
        batang.setMatrixAt(k, m4.compose(tengah.addVectors(di[a], di[b]).multiplyScalar(0.5), q0.setFromUnitVectors(ATAS, arah.divideScalar(jauh)), sk.set(Math.max(u, 1e-4), Math.max(jauh * Math.min(1, u * 2), 1e-4), Math.max(u, 1e-4))))
      })
      batang.instanceMatrix.needsUpdate = true
    },
  }
}
/** Letak karbon ke-j dari `n` di sebuah rantai zigzag yang berpusat di `x`, `y`. */
export const zigzag = (p: THREE.Vector3, x: number, y: number, j: number, n: number, jarak = 0.44) => p.set(x + (j - (n - 1) / 2) * jarak, y + (j % 2 ? 0.11 : -0.11), 0)
/** Karbon ke-j dari cincin enam. */
export const cincin = (p: THREE.Vector3, x: number, y: number, j: number, r = 0.5) => p.set(x + Math.cos((j * Math.PI) / 3) * r, y + Math.sin((j * Math.PI) / 3) * r, 0)

// ---------------------------------------------------------------- Pengangkut elektron
/** Bak kecil dengan dua tempat elektron. Namanya berganti saat terisi, misalnya NAD⁺ menjadi NADH. */
export function buatTruk(kosong = 'NAD⁺', penuh = 'NADH', warna = '#45bcc8') {
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [new RoundedBoxGeometry(1.06, 0.42, 0.46, 4, 0.13), warna],
      ...[-0.31, 0.31].map((x): Bagian => [new THREE.TorusGeometry(0.17, 0.05, 8, 20).rotateX(Math.PI / 2).translate(x, 0.21, 0), '#2f8f9b']),
    ]),
  )
  const nama = [kosong, penuh].map((t) => {
    const c = cetak(t, 0.3)
    c.position.set(0, -0.01, 0.24)
    grup.add(c)
    return c
  })
  const muatan = [-0.31, 0.31].map((x) => {
    const e = elektron(0.16)
    e.position.set(x, 0.32, 0)
    grup.add(e)
    return e
  })
  /** `u`: seberapa penuh. */
  const isi = (u: number) => {
    nama[0].visible = u < 0.5
    nama[1].visible = u >= 0.5
    for (const e of muatan) e.scale.setScalar(Math.max(u, 1e-3))
  }
  isi(0)
  return { grup, isi, muatan }
}

// ---------------------------------------------------------------- Mesin di membran
/** Protein yang menembus membran, dengan namanya. */
export function buatKompleks(teks: string, warna: string, lebar = 0.62, tinggi = 1.35, geser = 0) {
  const g = gambar([
    [bola(1, 0, geser, 0, lebar, tinggi, 0.62), warna],
    [bola(0.42, lebar * 0.55, geser + tinggi * 0.62, 0.05, 1, 0.9, 1), warna],
    [bola(0.4, -lebar * 0.5, geser - tinggi * 0.66, 0.05, 1, 0.9, 1), warna],
  ])
  const c = cetak(teks, teks.length > 3 ? 0.23 : 0.42, '#ffffff')
  c.position.set(0, geser, 0.66)
  g.add(c)
  return g
}
/** ATP sintase dengan kepala di bawah. Cincin di membran dan porosnya berputar bersama, kepalanya diam. */
export function buatSintase() {
  const grup = new THREE.Group()
  const rotor = new THREE.Group()
  rotor.add(
    gambar([
      ...Array.from({ length: 10 }, (_, i): Bagian => [new THREE.CapsuleGeometry(0.15, 0.95, 5, 12).translate(Math.cos((i / 10) * Math.PI * 2) * 0.46, 0, Math.sin((i / 10) * Math.PI * 2) * 0.46), i === 0 ? KUNING : i % 2 ? '#5b8def' : '#86acf5']),
      [new THREE.CylinderGeometry(0.17, 0.12, 1.5, 14).translate(0, -1.2, 0), KUNING],
      [bola(0.17, 0.13, -0.85, 0), KUNING],
    ]),
  )
  const kepala = new THREE.Group()
  // Dua dari enam keping kepalanya dibuka ke depan supaya porosnya terlihat.
  kepala.add(
    gambar([
      ...[30, 90, 150, 210, 330].map((d, i): Bagian => [bola(0.44, Math.cos((d * Math.PI) / 180) * 0.5, -1.86, -Math.sin((d * Math.PI) / 180) * 0.5, 0.92, 1.18, 0.92), i % 2 ? '#f48fb6' : '#ff6f9f']),
      [pipa([v3(0.62, 0.35, -0.3), v3(0.95, -0.4, -0.3), v3(0.92, -1.2, -0.3), v3(0.6, -1.9, -0.3)], 0.1, 20, 10), '#8d6ae0'],
      [bola(0.34, 0.72, 0.05, -0.25, 0.8, 1.5, 0.9), '#a58af0'],
    ]),
  )
  grup.add(rotor, kepala)
  return { grup, rotor, kepala, putar: (a: number) => void (rotor.rotation.y = a) }
}
/** Tempat ATP keluar dari kepala ATP sintase, terhadap pusatnya. */
export const MULUT_SINTASE = v3(0.1, -2.5, 0.5)

// ---------------------------------------------------------------- Enzim yang memeluk substratnya
/** Keping tebal dari garis luar yang dihaluskan. Simpulnya disatukan supaya garis tintanya tidak putus-putus. */
const keping = (titik: [number, number][], tebal: number): THREE.BufferGeometry => {
  const garis = new THREE.CatmullRomCurve3(titik.map(([x, y]) => v3(x, y)), true, 'catmullrom', 0.35).getPoints(titik.length * 9)
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(garis.map((p) => new THREE.Vector2(p.x, p.y))), { depth: tebal, bevelSize: 0.09, bevelThickness: 0.1, bevelSegments: 4, steps: 1 }).translate(0, 0, -tebal / 2)
  g.deleteAttribute('uv')
  g.deleteAttribute('normal')
  const satu = mergeVertices(g, 1e-4)
  satu.computeVertexNormals()
  return satu
}
export const cincinGula = (warna: string): Bagian[] => [[new THREE.TorusGeometry(0.33, 0.135, 12, 6), warna]]
const ENGSEL = v3(-1.45, -0.7)
/** Garis lekukan sisi aktifnya. Tiap enzim punya lekuk sendiri, jadi hanya pas untuk satu bentuk substrat. */
const LEKUK = {
  cincin: [[-1.15, -0.2], [-0.76, -0.5], [-0.24, -0.5], [0, -0.17], [0.24, -0.5], [0.76, -0.5], [1.15, -0.2]],
  manik: [[-1.15, -0.12], [-0.9, -0.4], [-0.6, -0.5], [-0.34, -0.26], [0, -0.5], [0.34, -0.26], [0.6, -0.5], [0.9, -0.4], [1.15, -0.12]],
  sisir: [[-1.15, -0.02], [-0.68, -0.1], [-0.62, -0.9], [-0.4, -1.16], [0.4, -1.16], [0.62, -0.9], [0.68, -0.1], [1.15, -0.02]],
} satisfies Record<string, [number, number][]>
export function buatEnzim(warna = '#9b83ee', tua = '#7c63d6', lekuk: keyof typeof LEKUK = 'cincin') {
  const grup = new THREE.Group()
  const badan = gambar([
    [keping([...LEKUK[lekuk], [1.75, -0.6], [1.9, -1.3], [1.3, -1.95], [0, -2.15], [-1.1, -1.95], [-1.42, -1.62], [-1.36, -1.3], [-1.86, -1.12], [-1.8, -0.6]], 0.75), warna],
    [bola(0.12, 1, -0.95, 0.5), tua],
    [bola(0.17, 1.4, -1.25, 0.46), tua],
    [bola(0.1, -0.95, -1.15, 0.5), tua],
  ])
  const lengan = [1, -1].map((s) => {
    const g = new THREE.Group()
    g.position.set(ENGSEL.x * s, ENGSEL.y, 0)
    const m = gambar([[keping([[0.44, 0.5], [0.4, 0.98], [0.66, 1.42], [0.5, 1.84], [-0.1, 1.94], [-0.62, 1.46], [-0.72, 0.7], [-0.44, 0.02], [0.2, -0.12]].map(([x, y]) => [x * s, y] as [number, number]), 0.68), tua]])
    g.add(m)
    grup.add(g)
    return g
  })
  grup.add(badan)
  return {
    grup,
    /** `peluk`: 0 terbuka, 1 merapat. `rusak`: bentuknya terurai. `sempit`: sisi aktifnya menyempit karena penghambat alosterik. */
    bentuk(peluk: number, rusak = 0, sempit = 0, waktu = 0) {
      const g = rusak * Math.sin(waktu * 5) * 0.03
      lengan[0].rotation.z = lerp(lerp(0.2, -0.13, peluk), 1.05, rusak) - sempit * 0.42 + g
      lengan[1].rotation.z = lerp(lerp(-0.2, 0.13, peluk), 0.5, rusak) + sempit * 0.42 - g
      lengan[0].position.y = ENGSEL.y - rusak * 0.35
      lengan[1].position.y = ENGSEL.y + rusak * 0.3
      badan.rotation.z = rusak * 0.16
      badan.scale.set(1 + rusak * 0.1, 1 - rusak * 0.14, 1)
    },
  }
}
/** Dua gula yang bergandengan. `belah(u)`: jarak keduanya setelah terpisah. */
export function buatGulaGanda(warna = KUNING, jembatan = MERAH) {
  const grup = new THREE.Group()
  const sisi = [-0.5, 0.5].map((x) => {
    const g = gambar(cincinGula(warna))
    g.position.x = x
    grup.add(g)
    return g
  })
  const tali = gambar([[bola(0.13, 0, 0.06), jembatan]])
  grup.add(tali)
  return {
    grup,
    sisi,
    belah(u: number) {
      sisi.forEach((g, i) => (g.position.x = (i ? 1 : -1) * (0.5 + u)))
      tali.visible = u < 0.03
    },
  }
}

// ---------------------------------------------------------------- Organel yang dibelah
const lonjong = (a: number, b: number, pangkat = 2.6, n = 72) =>
  Array.from({ length: n }, (_, i) => {
    const s = (i / n) * Math.PI * 2
    const [c, d] = [Math.cos(s), Math.sin(s)]
    const k = (Math.abs(c) ** pangkat + Math.abs(d) ** pangkat) ** (-1 / pangkat)
    return v3(c * k * a, d * k * b)
  })
const lembar = (titik: THREE.Vector3[], warna: string, z: number): Bagian => [new THREE.ShapeGeometry(new THREE.Shape(titik.map((p) => new THREE.Vector2(p.x, p.y)))).translate(0, 0, z), warna]

/** Mitokondria yang dibelah memanjang: membran luar halus, membran dalam berlipat menjadi krista. */
export function buatMitokondria() {
  const [A, B] = [3.3, 1.85]
  const dalam: THREE.Vector3[] = []
  // Membran dalam menyusuri tepi, dan masuk ke tengah di tiap krista.
  const tepian = lonjong(A - 0.42, B - 0.42, 2.8, 160)
  const LIPAT = [-1.95, -1.05, -0.15, 0.75, 1.65]
  for (const p of tepian) {
    const atas = p.y > 0
    const x = LIPAT.map((l) => l + (atas ? 0.45 : 0)).find((l) => Math.abs(p.x - l) < 0.17)
    const masuk = x !== undefined && Math.abs(p.y) > 0.6 ? 1.75 * Math.sqrt(Math.max(0, 1 - ((p.x - x) / 0.17) ** 2)) : 0
    dalam.push(v3(p.x, p.y - Math.sign(p.y) * masuk, 0.1))
  }
  const luar = lonjong(A, B, 2.8)
  const g = gambar([
    [pipa(luar.map((p) => p.clone().setZ(0.02)), 0.15, 200, 10, true), '#e8683f'],
    [pipa(dalam, 0.1, 620, 8, true), '#c9412c'],
  ])
  const isi = new THREE.Group()
  isi.add(g, gambar([lembar(luar, '#ffd3b0', -0.12)]), gambar([lembar(lonjong(A - 0.42, B - 0.42, 2.8), '#fff0cf', -0.06)]))
  return { grup: isi, A, B }
}

/** Kloroplas yang dibelah: dua membran, stroma, tumpukan tilakoid, dan butir pati. */
export const GRANA = [[-1.9, -0.35, 4], [-0.65, 0.15, 6], [0.75, -0.2, 5], [2, 0.1, 4]] as const
export function buatKloroplas() {
  const [A, B] = [3.45, 1.95]
  const [luar, dalam] = [lonjong(A, B, 2.3), lonjong(A - 0.3, B - 0.28, 2.3)]
  const keping = (x: number, y: number, n: number): Bagian[] => Array.from({ length: n }, (_, i) => [cakram(0.56, 0.2).translate(x, y + (i - (n - 1) / 2) * 0.235, 0.28), i % 2 ? '#3f9d5f' : '#53b873'])
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [pipa(luar.map((p) => p.clone().setZ(0.05)), 0.12, 200, 10, true), '#2f7d4a'],
      [pipa(dalam.map((p) => p.clone().setZ(0.06)), 0.085, 200, 10, true), '#4a9e63'],
    ]),
    gambar([lembar(luar, '#a9dc8f', -0.12)]),
    gambar([lembar(dalam, '#d9f3b8', -0.06)]),
    gambar([
      ...GRANA.flatMap(([x, y, n]) => keping(x, y, n)),
      // Lamela yang menghubungkan tumpukan.
      ...([[-1.9, -0.24, -0.65, -0.2], [-0.65, 0.27, 0.75, 0.05], [0.75, -0.42, 2, -0.02]] as const).map(([a, b, c, d]): Bagian => [pipa([v3(a, b, 0.1), v3((a + c) / 2, (b + d) / 2 + 0.05, 0.05), v3(c, d, 0.1)], 0.06, 14, 8), '#3f9d5f']),
      [bola(0.3, 0.1, -1.15, 0.2, 1.35, 0.8, 0.8), '#fff6e0'],
      [bola(0.24, 1.75, 1.0, 0.2, 1.3, 0.8, 0.8), '#fff6e0'],
    ]),
  )
  return { grup, A, B }
}

/** Foton: gelombang pendek dengan kepala panah. Menunjuk ke bawah. */
export const buatFoton = (warna: string) =>
  gambar([
    [pipa(Array.from({ length: 13 }, (_, i) => v3(Math.sin((i / 12) * Math.PI * 4) * 0.13, 0.25 + i * 0.085)), 0.055, 44, 8), warna],
    [new THREE.ConeGeometry(0.16, 0.3, 14).rotateX(Math.PI).translate(0, 0.1, 0), warna],
  ])
/** RuBisCO: delapan keping besar yang bertumpuk empat-empat. */
export const buatRubisco = () =>
  gambar(
    [0, 1].flatMap((baris) =>
      Array.from({ length: 4 }, (_, i): Bagian => {
        const a = (i / 4) * Math.PI * 2 + 0.6 + baris * 0.25
        return [bola(0.42, Math.cos(a) * 0.42, baris ? 0.32 : -0.32, Math.sin(a) * 0.42, 1, 0.92, 1), (i + baris) % 2 ? '#4fb48c' : '#7ed0a8']
      }),
    ),
  )
