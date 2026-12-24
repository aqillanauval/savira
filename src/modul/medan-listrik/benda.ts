import * as THREE from 'three'
import { BIRU, KUNING, MERAH, datar } from '../../scenes/benda.ts'
import { TINTA, bola, cakram, gambar, pipa, rakit, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak } from '../bentuk-molekul/benda.ts'
import { BESI, TEMBAGA } from '../induksi-magnet/benda.ts'
import { taruh } from '../metabolisme/benda.ts'
import { GELAP, JINGGA, KERTAS, balok } from '../termodinamika/benda.ts'

const { clamp, lerp } = THREE.MathUtils
export const PLUS = MERAH
export const MINUS = BIRU
export const UNGU = '#6a5ae0'
export const AWAN_BADAI = '#8b93b5'
/** Bilangan acak yang selalu sama, supaya modelnya tidak berubah tiap kali dibuka. */
export const acak = (i: number) => (((Math.sin(i * 127.1 + 11.7) * 43758.5453) % 1) + 1) % 1

// ---------------------------------------------------------------- Muatan
/** Tanda plus atau minus yang timbul di depan bola berjari-jari `r`. */
const tanda = (jenis: 1 | -1, r: number, warna = '#ffffff'): Bagian[] => {
  const b = (tegak: boolean): Bagian => [balok(tegak ? r * 0.3 : r * 1.04, tegak ? r * 1.04 : r * 0.3, r * 0.3, 0, 0, r * 0.94, r * 0.08), warna]
  return jenis > 0 ? [b(false), b(true)] : [b(false)]
}
export const bolaTanda = (jenis: 1 | -1, r: number, warna = jenis > 0 ? PLUS : MINUS): Bagian[] => [[new THREE.SphereGeometry(r, 26, 18), warna], ...tanda(jenis, r)]
/** Bola yang muatannya bisa berganti tanda. */
export function buatMuatan(r: number) {
  const grup = new THREE.Group()
  const [p, m, n] = [gambar(bolaTanda(1, r)), gambar(bolaTanda(-1, r)), gambar([[bola(r), '#dfe5f0']])]
  grup.add(p, m, n)
  return {
    grup,
    atur(q: number) {
      p.visible = q > 0
      m.visible = q < 0
      n.visible = q === 0
    },
  }
}
/** Banyak muatan kecil bertanda, digambar sekaligus. */
export const buatTitik = (jenis: 1 | -1, n: number, r = 0.13) => buatBanyak([[new THREE.SphereGeometry(r, 16, 11), jenis > 0 ? PLUS : MINUS], ...tanda(jenis, r)], n)
export const sembunyi = (m: THREE.InstancedMesh, i: number) => taruh(m, i, v3(0, 0), 0)

// ---------------------------------------------------------------- Panah yang panjangnya berubah
const [Y, arah0] = [v3(0, 1), v3(0, 0)]
/** Panah gaya. `atur(dari, ke arah, panjang)`; panjang nol menyembunyikannya. */
export function buatPanah(warna: string, r = 0.075) {
  const grup = new THREE.Group()
  const batang = gambar([[cakram(r, 1).translate(0, 0.5, 0), warna]])
  const ujung = gambar([[new THREE.ConeGeometry(r * 2.7, r * 5, 18).translate(0, r * 2.5, 0), warna]])
  grup.add(batang, ujung)
  return {
    grup,
    atur(dari: THREE.Vector3, arah: THREE.Vector3, panjang: number) {
      grup.visible = panjang > 0.03
      if (!grup.visible) return
      grup.position.copy(dari)
      arah0.copy(arah).normalize()
      // Tepat berlawanan dengan +y, putarannya tidak tunggal: geser sedikit.
      if (arah0.y < -0.9999) arah0.x += 0.001
      grup.quaternion.setFromUnitVectors(Y, arah0.normalize())
      const kepala = Math.min(r * 5, panjang * 0.6)
      batang.scale.set(1, Math.max(0.001, panjang - kepala), 1)
      ujung.position.y = panjang - kepala
      ujung.scale.set(1, kepala / (r * 5), 1)
    },
  }
}

// ---------------------------------------------------------------- Garis medan
const [m4, q0, p0, d0, s0] = [new THREE.Matrix4(), new THREE.Quaternion(), v3(0, 0), v3(0, 0), v3(1, 1, 1)]
/**
 * Garis medan yang diam, dengan panah kecil yang berjalan di atasnya dari pangkal ke ujung.
 * Panah berjarak sama, jadi garis panjang punya lebih banyak panah.
 */
export function buatGarisMedan(garis: THREE.Vector3[][], warna = UNGU, tebal = 0.026, jarak = 1.5) {
  const grup = new THREE.Group()
  const kurva = garis.filter((g) => g.length > 1).map((g) => new THREE.CatmullRomCurve3(g))
  const tabung = kurva.map((k): Bagian => [new THREE.TubeGeometry(k, Math.max(2, Math.round(k.getLength() * 7)), tebal, 5), warna])
  if (tabung.length) grup.add(new THREE.Mesh(rakit(tabung), datar(warna)))
  const jalur = kurva.map((k) => ({ titik: k.getSpacedPoints(80), panjang: k.getLength(), n: Math.max(1, Math.round(k.getLength() / jarak)) }))
  const kepala = new THREE.InstancedMesh(new THREE.ConeGeometry(tebal * 3.9, tebal * 9.5, 10), datar(warna), Math.max(1, jalur.reduce((a, j) => a + j.n, 0)))
  kepala.frustumCulled = false
  grup.add(kepala)
  return {
    grup,
    /** `geser`: sejauh mana panahnya sudah berjalan, dalam satuan ruang. */
    jalan(geser: number) {
      let i = 0
      for (const { titik, panjang, n } of jalur)
        for (let k = 0; k < n; k++) {
          const u = (((k + 0.5) / n + geser / panjang) % 1) * 0.94 + 0.03
          const j = Math.min(79, Math.floor(u * 80))
          p0.lerpVectors(titik[j], titik[j + 1], u * 80 - j)
          d0.subVectors(titik[j + 1], titik[j]).normalize()
          if (d0.y < -0.9999) d0.x += 0.001
          kepala.setMatrixAt(i++, m4.compose(p0, q0.setFromUnitVectors(Y, d0.normalize()), s0))
        }
      kepala.instanceMatrix.needsUpdate = true
    },
  }
}
/** Menyalin garis sebidang ke beberapa bidang yang diputar mengelilingi sumbu X. */
export const putarGaris = (garis: readonly (readonly [number, number])[][], sudut: readonly number[]) =>
  sudut.flatMap((a) => garis.map((g) => g.filter((_, i) => i % 4 === 0 || i === g.length - 1).map(([x, y]) => v3(x, y * Math.cos(a), y * Math.sin(a)))))

// ---------------------------------------------------------------- Awan badai
const GUMPAL = [[0, 0.1, 0, 1.25], [-1.25, -0.1, 0.1, 1], [1.3, -0.05, 0, 1.05], [-2.2, -0.3, 0, 0.72], [2.25, -0.3, 0.05, 0.75], [-0.6, 0.85, -0.2, 1], [0.75, 0.95, -0.2, 0.95], [0.05, 1.6, -0.3, 0.82]] as const
export const buatAwan = (s = 1, warna = AWAN_BADAI, tinggi = true) =>
  gambar(GUMPAL.filter(([, y]) => tinggi || y < 0.5).map(([x, y, z, r], i): Bagian => [bola(r * s, x * s, y * s, z * s, 1.1, 0.86, 0.86), i > 4 ? '#b9c0db' : warna]))

// ---------------------------------------------------------------- Petir
/** Titik-titik patah dari `a` ke `b`. `biji` menentukan bentuknya, jadi selalu sama. */
export function patah(a: THREE.Vector3, b: THREE.Vector3, n: number, goyang: number, biji = 0) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n
    const g = i === 0 || i === n ? 0 : goyang
    return v3(lerp(a.x, b.x, u) + (acak(biji + i * 3) - 0.5) * 2 * g, lerp(a.y, b.y, u) + (acak(biji + i * 3 + 1) - 0.5) * g * 0.5, lerp(a.z, b.z, u) + (acak(biji + i * 3 + 2) - 0.5) * g)
  })
}
/** Garis patah setebal `r`, dengan sudut yang tetap tajam. `tumbuh(u)` menggambarnya dari pangkal sampai bagian `u`. */
export function buatKilat(titik: THREE.Vector3[], r: number, warna = '#fff3a8', garis = true) {
  const ruas = titik.slice(1).map((b, i): Bagian => {
    const a = titik[i]
    const d = b.clone().sub(a)
    const p = d.length()
    return [new THREE.CylinderGeometry(r, r, p + r, 7).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), warna]
  })
  const geo = rakit(ruas)
  const banyak = geo.index!.count
  const mesh = garis ? gambar(geo) : new THREE.Mesh(geo, datar(warna))
  if (garis) mesh.material = datar(warna) as never
  return {
    mesh,
    tumbuh(u: number) {
      mesh.visible = u > 0.001
      const tiap = banyak / ruas.length
      geo.setDrawRange(0, Math.round(clamp(u, 0, 1) * ruas.length) * tiap)
    },
  }
}
/** Lidah petir bercabang dari awan ke tanah. */
export function buatLidah(a: THREE.Vector3, b: THREE.Vector3, r = 0.045, warna = '#8fd0ff') {
  const grup = new THREE.Group()
  const utama = patah(a, b, 9, 0.27, 5)
  const cabang = [2, 3, 5, 6].map((i, k) => {
    const arah = k % 2 ? 1 : -1
    return { mulai: i / 9, kilat: buatKilat(patah(utama[i], utama[i].clone().add(v3(arah * (0.8 + acak(k) * 0.6), -0.6 - acak(k + 9) * 0.5, 0.1)), 4, 0.14, 40 + k * 17), r * 0.7, warna) }
  })
  const batang = buatKilat(utama, r, warna)
  grup.add(batang.mesh, ...cabang.map((c) => c.kilat.mesh))
  return {
    grup,
    titik: utama,
    tumbuh(u: number) {
      batang.tumbuh(u)
      for (const c of cabang) c.kilat.tumbuh(clamp((u - c.mulai) * 3.2, 0, 1))
    },
  }
}

// ---------------------------------------------------------------- Pemandangan
export const buatPohon = (s = 1) =>
  gambar([
    [cakram(0.17 * s, 1.2 * s, 0.12 * s).translate(0, 0.6 * s, 0), '#a9714b'],
    [bola(0.72 * s, 0, 1.65 * s, 0, 1, 0.92, 0.9), '#5fb87c'],
    [bola(0.5 * s, -0.5 * s, 1.32 * s, 0.15 * s), '#4fa56c'],
    [bola(0.48 * s, 0.52 * s, 1.36 * s, 0.1 * s), '#6cc48a'],
  ])
/** Rumah atau sekolah, lantainya di y = 0. */
export const buatRumah = (w = 2.2, h = 1.25, atap = '#f0785f', dinding = '#fff3d9') => {
  const bubungan = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.22, 0), new THREE.Vector2(w / 2 + 0.22, 0), new THREE.Vector2(0, h * 0.8)])
  return gambar([
    [balok(w, h, 1.3, 0, h / 2, 0, 0.05), dinding],
    [new THREE.ExtrudeGeometry(bubungan, { depth: 1.6, bevelEnabled: false }).translate(0, h, -0.8), atap],
    [balok(w * 0.2, h * 0.58, 0.08, 0, h * 0.29, 0.66, 0.03), '#8a6bd1'],
    ...[-1, 1].map((s): Bagian => [balok(w * 0.18, h * 0.3, 0.08, s * w * 0.31, h * 0.52, 0.66, 0.03), '#8fd0ff']),
  ])
}
/** Mobil dari samping, rodanya menyentuh y = 0. Kacanya bening, jadi penumpangnya kelihatan. */
export function buatMobil(warna = '#ef6f6c') {
  const grup = new THREE.Group()
  const tiang = (x: number, miring: number): Bagian => [balok(0.1, 0.72, 1.1, 0, 0, 0, 0.03).rotateZ(miring).translate(x, 1.26, 0), warna]
  grup.add(
    gambar([
      [balok(3, 0.62, 1.2, 0, 0.66, 0, 0.18), warna],
      [balok(1.62, 0.13, 1.14, -0.1, 1.62, 0, 0.05), warna],
      tiang(-0.96, -0.2),
      tiang(0.82, 0.34),
      tiang(-0.05, 0),
      ...[-0.92, 0.92].flatMap((x): Bagian[] => [[cakram(0.34, 1.28).rotateX(Math.PI / 2).translate(x, 0.34, 0), TINTA], [cakram(0.17, 1.34).rotateX(Math.PI / 2).translate(x, 0.34, 0), '#dfe5f0']]),
      [balok(0.12, 0.16, 0.8, 1.5, 0.74, 0, 0.04), KUNING],
    ]),
  )
  const orang = buatOrang(0.3)
  orang.position.set(0.36, 1.18, 0.2)
  grup.add(orang)
  return grup
}
/** Kepala dan bahu yang tersenyum. */
export function buatOrang(r = 0.3, baju = '#4fb48c') {
  return gambar([
    [bola(r, 0, r * 0.35, 0), '#f4c39a'],
    [bola(r * 1.03, 0, r * 0.52, -r * 0.14, 1, 0.86, 1), '#4a3a3a'],
    ...[-1, 1].map((s): Bagian => [bola(r * 0.11, s * r * 0.34, r * 0.32, r * 0.92), TINTA]),
    [pipa([v3(-r * 0.32, r * 0.04, r * 0.89), v3(-r * 0.17, -r * 0.12, r * 0.86), v3(0, -r * 0.17, r * 0.86), v3(r * 0.17, -r * 0.12, r * 0.86), v3(r * 0.32, r * 0.04, r * 0.89)], r * 0.025, 16, 6), TINTA],
    [bola(r * 1.05, 0, -r * 1.05, 0, 1, 0.62, 0.7), baju],
  ])
}
/** Penangkal petir: batang penerima, kabel di sisi bangunan, dan batang pentanahan. */
export function buatPenangkal(jalur: THREE.Vector3[], puncak: THREE.Vector3, tinggi = 0.8) {
  const grup = new THREE.Group()
  const terima = gambar([[cakram(0.055, tinggi, 0.035).translate(puncak.x, puncak.y + tinggi / 2, puncak.z), BESI], [bola(0.1, puncak.x, puncak.y + tinggi, puncak.z), KUNING], [cakram(0.13, 0.1).translate(puncak.x, puncak.y, puncak.z), GELAP]])
  const kabel = gambar([[pipa(jalur, 0.05, 40, 8), TEMBAGA]])
  const ujung = jalur.at(-1)!
  const tanah = gambar([[cakram(0.08, 0.85).translate(ujung.x, ujung.y - 0.36, ujung.z), TEMBAGA]])
  grup.add(terima, kabel, tanah)
  return { grup, terima, kabel, tanah }
}
/** Hamparan rumput dengan tanah yang tebal di bawahnya. `y`: permukaan rumputnya. */
export const buatTanah = (lebar: number, dalam: number, y: number, tebal = 0.9, rumput = '#9bd08a') =>
  gambar([[balok(lebar, 0.24, dalam, 0, y - 0.12, 0, 0.08), rumput], [balok(lebar - 0.1, tebal, dalam - 0.1, 0, y - 0.22 - tebal / 2, 0, 0.08), '#c99a6b']])

// ---------------------------------------------------------------- Kepala dengan rambut yang bisa berdiri
export function buatKepala(r = 1) {
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [bola(r, 0, 0, 0, 0.94, 1.04, 0.94), '#f4c39a'],
      ...[-1, 1].map((s): Bagian => [bola(r * 0.2, s * r * 0.95, -r * 0.05, 0, 0.6, 1, 0.8), '#eab083']),
      ...[-1, 1].map((s): Bagian => [bola(r * 0.1, s * r * 0.34, r * 0.02, r * 0.87, 0.85, 1.15, 0.6), TINTA]),
      ...[-1, 1].map((s): Bagian => [bola(r * 0.13, s * r * 0.56, -r * 0.26, r * 0.7, 1, 0.6, 0.5), '#f59a86']),
      [pipa([v3(-r * 0.27, -r * 0.33, r * 0.84), v3(0, -r * 0.47, r * 0.85), v3(r * 0.27, -r * 0.33, r * 0.84)], r * 0.04, 14, 7), TINTA],
      [bola(r * 0.97, 0, -r * 1.72, 0, 1.15, 0.72, 0.72), '#4fb48c'],
      [cakram(r * 0.3, r * 0.5).translate(0, -r * 1.1, 0), '#eab083'],
    ]),
  )
  const N = 34
  const helai = buatBanyak([[new THREE.CapsuleGeometry(r * 0.052, r * 0.78, 4, 8).translate(0, r * 0.36, 0), '#5b4237']], N)
  const kulit = gambar([[new THREE.SphereGeometry(r * 1.005, 28, 14, 0, Math.PI * 2, 0, 1.16).scale(0.96, 1.05, 0.97), '#5b4237']])
  kulit.rotation.x = -0.3
  grup.add(helai, kulit)
  const akar = Array.from({ length: N }, (_, i) => {
    // Tersebar rata di kulit kepala, tidak menutupi wajah.
    const u = (i + 0.5) / N
    const phi = Math.acos(1 - u * 0.92)
    const th = i * 2.39996
    const dalam = Math.sin(phi) * Math.sin(th)
    const n = v3(Math.sin(phi) * Math.cos(th), Math.cos(phi) + 0.12, dalam > 0.2 ? 0.2 - dalam * 0.9 : dalam).normalize()
    const rebah = v3(n.x * 1.1, -0.5 - (1 - n.y) * 0.8, n.z * 0.7 - 0.42).normalize()
    return { n, di: v3(n.x * 0.93, n.y * 1.02, n.z * 0.93).multiplyScalar(r * 0.97), rebah, goyang: acak(i) * 6 }
  })
  const [k, arah] = [v3(1, 1, 1), v3(0, 0)]
  return {
    grup,
    /** Letak pangkal tiap helai, untuk menaruh muatan. */
    akar,
    /** `u`: 0 rebah, 1 berdiri. */
    rambut(u: number, waktu: number) {
      akar.forEach((h, i) => {
        arah.lerpVectors(h.rebah, h.n, u)
        if (u > 0.05 && waktu) {
          arah.x += 0.05 * u * Math.sin(waktu * 2.4 + h.goyang)
          arah.z += 0.05 * u * Math.cos(waktu * 2 + h.goyang)
        }
        helai.setMatrixAt(i, m4.compose(h.di, q0.setFromUnitVectors(Y, arah.normalize()), k.set(1, lerp(0.72, 1.12, u), 1)))
      })
      helai.instanceMatrix.needsUpdate = true
    },
  }
}

/** Baterai kotak dengan kutub plus dan minus. */
export const buatBaterai = (s = 1) =>
  gambar([
    [balok(0.8 * s, 1.25 * s, 0.6 * s, 0, 0, 0, 0.1), '#4b5573'],
    [balok(0.82 * s, 0.34 * s, 0.62 * s, 0, 0.38 * s, 0, 0.08), JINGGA],
    [cakram(0.1 * s, 0.2 * s).translate(-0.2 * s, 0.7 * s, 0), PLUS],
    [cakram(0.1 * s, 0.2 * s).translate(0.2 * s, 0.7 * s, 0), MINUS],
  ])
export { BESI, GELAP, JINGGA, KERTAS, TEMBAGA, balok }
