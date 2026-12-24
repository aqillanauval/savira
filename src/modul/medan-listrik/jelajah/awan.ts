import * as THREE from 'three'
import { datar } from '../../../scenes/benda.ts'
import { bola, cakram, gambar, pipa, rakit, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { sebar, type Ruang, type Sasaran } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { acak, balok, bolaTanda, buatKilat, buatLidah, buatPohon, buatRumah, patah } from '../benda.ts'

const { clamp, lerp } = THREE.MathUtils
/** Jari-jari langit, permukaan tanah, dan dasar awannya. */
const [R, TANAH, DASAR] = [34, -14.5, -3.2]
/** Letak sekolah, dan skala bangunannya. */
const [XS, ZS, SS] = [3.2, 1.2, 1.7]
const ATAP = TANAH + 2.25 * SS
const TEMU = v3(XS + 0.15, ATAP + 1.7, ZS + 0.5)
const puncak = (u: number) => Math.sin(clamp(u, 0, 1) * Math.PI) ** 0.6

/** Kristal es bersudut enam, dan butiran graupel yang berbintil. */
const kristal = (): Bagian[] => [
  ...[0, 1, 2].map((i): Bagian => [balok(1.5, 0.17, 0.17, 0, 0, 0, 0.05).rotateZ((i * Math.PI) / 3), '#ffffff']),
  ...Array.from({ length: 6 }, (_, i): Bagian => [balok(0.44, 0.12, 0.13, 0, 0, 0, 0.04).rotateZ(Math.PI / 2).translate(0.5, 0, 0).rotateZ((i * Math.PI) / 3), '#bfe6ff']),
]
const graupel = (): Bagian[] => [
  [new THREE.IcosahedronGeometry(0.66, 1).scale(1, 1.12, 1), '#e4ebfb'],
  ...Array.from({ length: 22 }, (_, i): Bagian => [new THREE.SphereGeometry(0.15, 9, 7).translate(...sebar(i, 22).multiply(v3(0.6, 0.68, 0.6)).toArray()), i % 3 ? '#ffffff' : '#c9d6f3']),
]
/** Panah arus: dua sayap tanpa batang, supaya tidak terlihat seperti pohon. */
const sayap = (): Bagian[] => [[balok(0.95, 0.28, 0.2, 0, 0, 0, 0.09).rotateZ(-0.72).translate(0.32, 0, 0), '#ff9d5c'], [balok(0.95, 0.28, 0.2, 0, 0, 0, 0.09).rotateZ(0.72).translate(-0.32, 0, 0), '#ff9d5c']]

/** Bagian dalam awan badai yang dibelah di sisi depan, dengan desa di bawahnya. */
export function ruangAwan(): Ruang {
  const grup = new THREE.Group()
  const polos = (g: THREE.BufferGeometry, warna: string, side: THREE.Side = THREE.FrontSide) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warna, side }))

  // ---------- Langit, bukit, dan tanah
  grup.add(
    polos(new THREE.CylinderGeometry(R, R, 60, 64, 1, true).translate(0, TANAH + 28, 0), '#cfe2fb', THREE.BackSide),
    polos(new THREE.CircleGeometry(R, 72).rotateX(-Math.PI / 2).translate(0, TANAH, 0), '#a8d694'),
    polos(new THREE.CircleGeometry(4.6, 48).rotateX(-Math.PI / 2).translate(XS, TANAH + 0.03, ZS + 2.6), '#e8d9a8'),
  )
  grup.add(gambar(Array.from({ length: 13 }, (_, i): Bagian => {
    const a = (i / 13) * Math.PI * 2
    return [bola(5.4 + acak(i) * 2.6, Math.cos(a) * (R - 3), TANAH - 2, Math.sin(a) * (R - 3), 1.2, 0.9 + acak(i + 20) * 0.6, 1.2), i % 2 ? '#8fcb8f' : '#7dbf88']
  })))

  // ---------- Desa: sekolah di tengah, rumah, dan pohon
  const taruhBenda = (m: THREE.Object3D, x: number, z: number, s: number, putar = 0) => {
    m.position.set(x, TANAH, z)
    m.scale.setScalar(s)
    m.rotation.y = putar
    grup.add(m)
  }
  taruhBenda(buatRumah(2.6, 1.25, '#f0785f', '#fff3d9'), XS, ZS, SS)
  ;([[-6, 4.5, 1.05, '#8a7fd6', 0.3], [-10, -2, 1.15, '#f2b04a', 0.6], [10, -2.5, 1.1, '#4fa8d8', -0.4], [11.5, 6, 1, '#f2b04a', -0.7], [-3, -8, 1.1, '#4fa8d8', 0.1]] as const).forEach(([x, z, s, w, p]) => taruhBenda(buatRumah(2, 1.1, w), x, z, s, p))
  ;([[-3, 7, 1.3], [-8.6, 1.4, 1.5], [7.4, 4.4, 1.2], [8, -6, 1.6], [-13, 4, 1.5], [14.6, 1, 1.4], [0, -11, 1.6], [6.6, 9.5, 1.3]] as const).forEach(([x, z, s]) => taruhBenda(buatPohon(1), x, z, s))
  const tiang = gambar([[cakram(0.09, 4).translate(0, 2, 0), '#8c93a8'], [balok(1.2, 0.36, 0.05, 0.62, 3.75, 0, 0.02), '#ea4335'], [balok(1.2, 0.36, 0.05, 0.62, 3.39, 0, 0.02), '#ffffff']])
  taruhBenda(tiang, XS - 3.4, ZS + 2.6, 1)

  // ---------- Awan: gumpalan mengelilingi ruang di dalamnya, terbuka ke depan
  const [LX, LY, LZ, YP] = [12, 8.2, 8.6, 4.9]
  const tepi: { di: THREE.Vector3; s: number; w: number }[] = []
  for (let i = 0; i < 130; i++) {
    const y = 1 - (2 * (i + 0.5)) / 130
    const s = Math.sqrt(1 - y * y)
    const a = i * 2.39996
    const z = Math.sin(a) * s
    // Sisi depan dan sebagian dasarnya dibiarkan terbuka.
    if (z > 0.28 && Math.abs(Math.cos(a) * s) < 0.86 && y < 0.8) continue
    tepi.push({ di: v3(Math.cos(a) * s * LX, YP + y * LY, z * LZ - 1), s: 2 + acak(i) * 1.1, w: y < -0.35 ? 0 : y > 0.45 ? 2 : 1 })
  }
  // Dasar awan yang lebar dan rata, tempat lidah petirnya keluar.
  for (let i = 0; i < 26; i++) tepi.push({ di: v3(-10 + (i % 9) * 2.5, DASAR + 0.2 + acak(i) * 0.5, -5.5 + Math.floor(i / 9) * 3.2), s: 1.5 + acak(i + 50) * 0.7, w: 0 })
  ;['#7f88ad', '#9aa4c8', '#c6cee6'].forEach((warna, w) => {
    const isi = tepi.filter((t) => t.w === w)
    const m = buatBanyak([[new THREE.SphereGeometry(1, 22, 15).scale(1.08, 0.88, 1), warna]], isi.length)
    isi.forEach((t, i) => taruh(m, i, t.di, t.s))
    grup.add(m)
  })
  // Anvil: puncaknya melebar seperti landasan.
  const landasan = buatBanyak([[new THREE.SphereGeometry(1, 22, 15).scale(1.3, 0.66, 1), '#e3e8f6']], 14)
  for (let i = 0; i < 14; i++) taruh(landasan, i, v3(-15 + i * 2.35, YP + LY + 0.6 + acak(i) * 0.5, -3 + acak(i + 9) * 3), 2 + acak(i + 30))
  grup.add(landasan)

  // ---------- Isi awan: kristal di atas, graupel di tengah, dan muatannya
  const [NK, NG] = [30, 24]
  const [es, butir] = [buatBanyak(kristal(), NK), buatBanyak(graupel(), NG)]
  const [plus, minus] = [buatBanyak(bolaTanda(1, 0.3), NK), buatBanyak(bolaTanda(-1, 0.36), NG)]
  const rumahEs = Array.from({ length: NK }, (_, i) => v3(-6 + (i % 10) * 1.36 + acak(i) * 0.5, 6.1 + Math.floor(i / 10) * 1.05 + acak(i + 7) * 0.5, -1.4 + acak(i + 3) * 4))
  const rumahButir = Array.from({ length: NG }, (_, i) => v3(-2.6 + (i % 8) * 1.42 + acak(i + 60) * 0.9, -0.2 + Math.floor(i / 8) * 1.5 + acak(i + 70) * 0.9, -2 + acak(i + 80) * 4))
  grup.add(es, butir, plus, minus)

  // ---------- Arus udara naik: pita panah yang berputar ke atas
  const NA = 30
  const panah = buatBanyak(sayap(), NA)
  const ikut = buatBanyak(kristal(), 10)
  const lintas = (k: number, u: number, hasil = v3(0, 0)) => hasil.set(-6.6 + Math.cos(u * 6 + k * 2.09) * (1.7 - u * 0.4), lerp(TANAH + 1.2, 7, u), 1.4 + Math.sin(u * 6 + k * 2.09) * 1.3)
  const pita = new THREE.Mesh(rakit([0, 1, 2].map((k): Bagian => [pipa(Array.from({ length: 26 }, (_, i) => lintas(k, i / 25)), 0.06, 120, 6), '#ffffff'])), datar('#ffd2ae', 0.6))
  grup.add(panah, ikut, pita)

  // ---------- Muatan di tanah
  const NT = 18
  const [tPlus, tMin] = [buatBanyak(bolaTanda(1, 0.36), NT), buatBanyak(bolaTanda(-1, 0.3), NT)]
  const rumahTanah = Array.from({ length: NT }, (_, i) => v3(-8.4 + (i % 9) * 1.35, TANAH + 0.4, 6.4 + Math.floor(i / 9) * 1.5))
  grup.add(tPlus, tMin)

  // ---------- Lidah petir, sambutan, dan sambaran baliknya
  const PANGKAL = v3(XS - 1.5, DASAR - 1, ZS + 1.4)
  const lidah = buatLidah(PANGKAL, TEMU, 0.1)
  const jalurSambut = patah(v3(XS, ATAP - 0.1, ZS + 0.1), TEMU, 3, 0.2, 31)
  const sambut = buatKilat(jalurSambut, 0.11, '#ff7a9c')
  const terang = buatKilat([...lidah.titik, ...jalurSambut.toReversed().slice(1)], 0.2, '#fff3a8')
  const silau = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff3a8', transparent: true, opacity: 0.35, depthWrite: false }))
  silau.position.copy(TEMU)
  // Tanda di ujung keduanya: lidahnya negatif, sambutannya positif.
  const [ujung, kepala] = [gambar(bolaTanda(-1, 0.27)), gambar(bolaTanda(1, 0.27))]
  grup.add(lidah.grup, sambut.mesh, terang.mesh, silau, kepala, ujung)

  let [naik, tabrak, pisah, induksi, turun, temu] = [0, 0, 0, 0, 0, 0]
  const p = v3(0, 0)
  function susun(waktu: number) {
    // Panah arusnya selalu bergerak pelan, dan melesat saat diperiksa.
    const laju = waktu * 0.09 + lunak(naik) * 1.6
    for (let i = 0; i < NA; i++) {
      const u = (i / NA + laju) % 1
      lintas(i % 3, u, p)
      taruh(panah, i, p, Math.min(1, u * 7, (1 - u) * 7) * (0.85 + 0.35 * puncak(naik)))
      if (i < 10) taruh(ikut, i, p.setX(p.x + 0.7).setY(p.y + 0.6), naik ? puncak(naik) * 0.62 * Math.min(1, (1 - u) * 5) : 0)
    }
    for (let i = 0; i < NK; i++) {
      const h = rumahEs[i]
      p.set(h.x + Math.sin(waktu * 0.5 + i) * 0.16, h.y + Math.sin(waktu * 0.7 + i * 1.9) * 0.14, h.z)
      // Saat diperiksa, kristalnya naik dari tengah awan sambil membawa muatan positif.
      if (pisah) p.y = lerp(1.6, p.y, lunak(clamp(pisah * 1.7 - (i % 6) * 0.1, 0, 1)))
      taruh(es, i, p, 0.62 + (i % 3) * 0.12)
      taruh(plus, i, p.setZ(p.z + 0.62), i % 2 ? 0 : pisah ? clamp(pisah * 4 - 1.4 - (i % 6) * 0.25, 0, 1) : 1)
    }
    for (let i = 0; i < NG; i++) {
      const h = rumahButir[i]
      const benturan = tabrak ? Math.sin(tabrak * Math.PI * 5 + i * 1.7) * 0.42 * puncak(tabrak) : 0
      p.set(h.x + Math.sin(waktu * 0.6 + i * 2.2) * 0.12 + benturan, h.y + Math.cos(waktu * 0.5 + i) * 0.1 - Math.abs(benturan) * 0.3, h.z)
      taruh(butir, i, p, 0.62 + (i % 4) * 0.1)
      taruh(minus, i, p.setZ(p.z + 0.62), i % 2 ? 0 : tabrak ? clamp(tabrak * 4 - 0.8 - (i % 7) * 0.25, 0, 1) : 1)
    }
    for (let i = 0; i < NT; i++) {
      const h = rumahTanah[i]
      const u = induksi ? lunak(clamp(induksi * 2.2 - (i % 9) * 0.08, 0, 1)) : 1
      taruh(tPlus, i, p.copy(h).setY(h.y + Math.sin(waktu * 1.4 + i) * 0.05), 0.4 + 0.6 * u)
      // Elektronnya terdorong masuk ke dalam tanah.
      taruh(tMin, i, p.set(h.x + 0.55, lerp(h.y, TANAH - 1.2, u), h.z), induksi ? 1 - u * 0.5 : 0)
    }
    // Lidahnya turun selangkah demi selangkah, bukan mengalir halus.
    const langkah = turun ? Math.ceil(clamp(turun * 1.15, 0, 1) * 9) / 9 : 0.78
    const sambar = temu > 0.62
    lidah.grup.visible = !sambar
    lidah.tumbuh(temu ? 1 : langkah)
    ujung.visible = !sambar
    ujung.position.copy(lidah.titik[Math.round((temu ? 1 : langkah) * 9)])
    const n = temu ? clamp(temu / 0.55, 0, 1) : 0.55 + (waktu ? 0.12 * Math.sin(waktu * 3) : 0)
    sambut.tumbuh(sambar ? 0 : n)
    kepala.visible = !sambar
    kepala.position.copy(jalurSambut[Math.min(3, Math.round(n * 3))])
    terang.tumbuh(sambar ? 1 : 0)
    silau.visible = sambar
    silau.scale.setScalar(sambar ? 1 + 1.6 * puncak((temu - 0.62) / 0.38) : 1)
  }
  susun(0)

  const sasaran: Sasaran[] = [
    { id: 'arus', di: v3(-6.6, -0.9, 2.6), r: 2, dari: v3(-6.6, 0.4, 15.4), peraga: (u) => (naik = u) },
    { id: 'graupel', di: v3(2.8, 1.9, 1.8), r: 2.2, dari: v3(2.2, 1.6, 13), peraga: (u) => (tabrak = u) },
    { id: 'kristal', di: v3(0.6, 7.6, 1.6), r: 2.2, dari: v3(0.6, 6.4, 13.6), peraga: (u) => (pisah = u) },
    { id: 'tanah', di: v3(-3, TANAH + 0.6, 7.1), r: 2.2, dari: v3(-3.6, TANAH + 5, 17.4), peraga: (u) => (induksi = u) },
    { id: 'lidah', di: v3(XS - 0.7, DASAR - 3.4, ZS + 1), r: 1.7, dari: v3(XS + 0.4, -7.4, 14.6), peraga: (u) => (turun = u) },
    { id: 'sambut', di: v3(XS, ATAP + 0.5, ZS + 0.3), r: 1.4, dari: v3(XS + 3, ATAP + 2.2, 12.6), peraga: (u) => (temu = u) },
  ]
  return {
    grup,
    kabut: [34, 92],
    label: [],
    terapkan() {},
    detak: (_dt, waktu) => susun(waktu),
    terbang: {
      awal: v3(0, 0.4, 25),
      laju: 9,
      halang: 0.01,
      luar: R - 7,
      sasaran,
      batas(q) {
        q.y = clamp(q.y, TANAH + 2, 15)
        // Tidak menembus sekolahnya.
        const [x, z] = [q.x - XS, q.z - ZS]
        const d = Math.hypot(x, z)
        if (q.y < ATAP + 1 && d < 4.4) [q.x, q.z] = [XS + (x / (d || 1)) * 4.4, ZS + (z / (d || 1)) * 4.4]
      },
    },
  }
}
