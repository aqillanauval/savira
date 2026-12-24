import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING, datar } from '../../scenes/benda.ts'
import { TINTA, bola, cakram, gambar, pipa, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak } from '../bentuk-molekul/benda.ts'
import { BESI } from '../induksi-magnet/benda.ts'
import { cetak } from '../sintesis-protein/benda.ts'
import { sebaran } from './hitung.ts'

const { clamp, lerp } = THREE.MathUtils
export const JINGGA = '#ff9a4d'
export const KERTAS = '#fffcf4'
export const GELAP = '#5d6885'
export const balok = (w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)).translate(x, y, z)

// ---------------------------------------------------------------- Warna suhu
const TANGGA: [T: number, warna: THREE.Color][] = ([[100, '#2f6fe0'], [300, '#6fb8f7'], [440, '#fecb45'], [600, '#fb8a3c'], [900, '#ea4335']] as const).map(([t, w]) => [t, new THREE.Color(w)])
/** Dari biru yang dingin ke merah yang panas. */
export function warnaSuhu(T: number, hasil = new THREE.Color()) {
  const i = clamp(TANGGA.findIndex(([t]) => t > T), 1, TANGGA.length - 1) || TANGGA.length - 1
  const [a, b] = T >= 900 ? [TANGGA[3], TANGGA[4]] : [TANGGA[i - 1], TANGGA[i]]
  return hasil.lerpColors(a[1], b[1], clamp((T - a[0]) / (b[0] - a[0]), 0, 1))
}

/** Selisih waktu sejak panggilan sebelumnya. `waktu` nol berarti belum ada waktu yang berlalu. */
export function buatJam() {
  let lalu = 0
  return (waktu: number) => {
    const dt = waktu && lalu ? clamp(waktu - lalu, 0, 0.05) : 0
    lalu = waktu
    return dt
  }
}

// ---------------------------------------------------------------- Partikel gas
/** Bilangan acak yang selalu sama, supaya modelnya tidak berubah tiap kali dibuka. */
const acak = (i: number) => (((Math.sin(i * 127.1 + 11.7) * 43758.5453) % 1) + 1) % 1
/** Laju tiap partikel dibagi laju efektifnya, tersebar menurut Maxwell-Boltzmann. */
function lajuTersebar(n: number) {
  const RUAS = 300
  const luas = [0]
  for (let i = 1; i <= RUAS; i++) luas.push(luas[i - 1] + sebaran((i / RUAS) * 2.6))
  return Array.from({ length: n }, (_, i) => (luas.findIndex((l) => l >= ((i + 0.5) / n) * luas[RUAS]) / RUAS) * 2.6)
}
export type Wadah = { x: [number, number]; y: [number, number]; z: [number, number]; bulat?: boolean }
const segitiga = (f: number) => 1 - 2 * Math.abs((((f % 2) + 2) % 2) - 1)
const m4 = new THREE.Matrix4()
const [q, e, skala, c0] = [new THREE.Quaternion(), new THREE.Euler(), v3(1, 1, 1), new THREE.Color()]
/** Partikel yang memantul di dalam wadah. Lajunya sungguhan: kalau wadahnya mengecil, dindingnya lebih sering ditabrak. */
export function buatGas(n: number, bagian: Bagian[] = [[new THREE.SphereGeometry(0.13, 14, 10), '#ffffff']], r = 0.13) {
  const mesh = buatBanyak(bagian, n)
  const garis = mesh.children[0] as THREE.InstancedMesh
  const urut = lajuTersebar(n).map((x, i) => ({ x, k: acak(i + 500) })).sort((a, b) => a.k - b.k).map((o) => o.x)
  const isi = urut.map((laju, i) => {
    const arah = v3(acak(i) - 0.5, acak(i + 100) - 0.5, acak(i + 200) - 0.5)
    if (arah.lengthSq() < 0.02) arah.set(0.6, 0.5, 0.4)
    arah.normalize()
    return { laju, arah, fase: v3(acak(i + 300) * 2, acak(i + 400) * 2, acak(i + 600) * 2), di: v3(0, 0), putar: acak(i + 700) * 6 }
  })
  for (let i = 0; i < n; i++) mesh.setColorAt(i, c0.set('#ffffff'))
  const sisi = (f: number, [a, b]: [number, number]) => (a + b) / 2 + segitiga(f) * Math.max(0, (b - a) / 2 - r)
  return {
    mesh,
    isi,
    /** Banyaknya partikel yang tampak. */
    banyak(m: number) {
      mesh.count = garis.count = Math.min(n, Math.round(m))
    },
    /** `laju`: satuan per detik untuk partikel yang bergerak dengan laju efektif. */
    jalan(dt: number, laju: number | ((i: number) => number), wadah: Wadah | ((i: number) => Wadah), besar: (i: number) => number = () => 1) {
      isi.forEach((o, i) => {
        if (i >= mesh.count) return
        const w = typeof wadah === 'function' ? wadah(i) : wadah
        const v = (typeof laju === 'function' ? laju(i) : laju) * o.laju * dt
        o.fase.x += (v * Math.abs(o.arah.x)) / Math.max(0.2, w.x[1] - w.x[0])
        o.fase.y += (v * Math.abs(o.arah.y)) / Math.max(0.2, w.y[1] - w.y[0])
        o.fase.z += (v * Math.abs(o.arah.z)) / Math.max(0.2, w.z[1] - w.z[0])
        if (w.bulat) {
          // Bujur sangkar dilipat menjadi lingkaran, jadi dinding tabungnya tersentuh di semua sisi.
          const [a, b] = [segitiga(o.fase.x), segitiga(o.fase.z)]
          o.di.set((w.x[0] + w.x[1]) / 2 + a * Math.sqrt(1 - (b * b) / 2) * ((w.x[1] - w.x[0]) / 2 - r), sisi(o.fase.y, w.y), (w.z[0] + w.z[1]) / 2 + b * Math.sqrt(1 - (a * a) / 2) * ((w.z[1] - w.z[0]) / 2 - r))
        } else o.di.set(sisi(o.fase.x, w.x), sisi(o.fase.y, w.y), sisi(o.fase.z, w.z))
        o.putar += v * 0.9
        mesh.setMatrixAt(i, m4.compose(o.di, q.setFromEuler(e.set(o.putar * 0.6, o.putar, i)), skala.setScalar(besar(i))))
      })
      mesh.instanceMatrix.needsUpdate = true
    },
    warnai(suhu: number | ((i: number) => number)) {
      for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, warnaSuhu(typeof suhu === 'function' ? suhu(i) : suhu, c0))
      mesh.instanceColor!.needsUpdate = true
    },
  }
}
/** Suhu semu sebuah partikel, supaya yang lebih cepat terlihat lebih merah. */
export const suhuPartikel = (T: number, laju: number) => T * (0.45 + 0.55 * laju * laju)

// ---------------------------------------------------------------- Silinder berpiston
/** Berdiri di titik nol dan membuka ke atas. `tinggi`: tinggi kacanya. */
export function buatSilinder(r: number, tinggi: number, batang = 0.8) {
  const grup = new THREE.Group()
  const kaca = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.07, r + 0.07, tinggi, 64, 1, true).translate(0, tinggi / 2, 0), selaput('#e8f4ff', 0.88, 0.16))
  kaca.renderOrder = 2
  const piston = gambar([
    [cakram(r - 0.01, 0.34).translate(0, 0.17, 0), BESI],
    [new THREE.TorusGeometry(r - 0.02, 0.05, 8, 48).rotateX(Math.PI / 2).translate(0, 0.17, 0), GELAP],
    [cakram(0.16, batang).translate(0, 0.34 + batang / 2, 0), '#dfe5f0'],
  ])
  grup.add(
    gambar([
      [cakram(r + 0.24, 0.26).translate(0, -0.13, 0), BESI],
      [new THREE.TorusGeometry(r + 0.08, 0.07, 10, 56).rotateX(Math.PI / 2).translate(0, tinggi, 0), GELAP],
      [new THREE.TorusGeometry(r + 0.08, 0.07, 10, 56).rotateX(Math.PI / 2).translate(0, 0.03, 0), GELAP],
    ]),
    piston,
    kaca,
  )
  return { grup, piston, kaca, wadah: (h: number): Wadah => ({ x: [-r, r], y: [0, h], z: [-r, r], bulat: true }) }
}
/** Piringan pemberat yang ditumpuk di atas piston. */
export function buatPemberat(n: number, r = 0.62, tebal = 0.17) {
  const grup = new THREE.Group()
  const keping = Array.from({ length: n }, (_, i) => {
    const m = gambar([[cakram(r, tebal - 0.02), i % 2 ? '#6d7894' : '#7f8ba8']])
    m.position.y = tebal * (i + 0.5)
    grup.add(m)
    return m
  })
  return { grup, banyak: (k: number) => keping.forEach((m, i) => m.scale.setScalar(clamp(k - i, 0.001, 1))) }
}

// ---------------------------------------------------------------- Api dan es
const lidah = (r: number, t: number) =>
  new THREE.LatheGeometry(
    Array.from({ length: 15 }, (_, i) => {
      const u = i / 14
      return new THREE.Vector2(Math.max(0, r * Math.sin(Math.PI * u ** 0.62) * (1 - u * 0.25)), u * t)
    }),
    20,
  )
/** Api kartun setinggi kira-kira satu satuan. `nyala(k)`: seberapa besar apinya. */
export function buatApi(lebar = 0.5, n = 3) {
  const grup = new THREE.Group()
  const LUAR = datar('#ff7b2e')
  const [TENGAH, INTI] = [datar('#ffc93d'), datar('#fff3c4')]
  const lidahnya = Array.from({ length: n }, (_, i) => {
    const s = 1 - Math.abs(i - (n - 1) / 2) * 0.24
    const g = new THREE.Group()
    const luar = gambar([[lidah(0.27, 1), '#ff7b2e']])
    ;(luar.material as THREE.Material) = LUAR
    const dalam = new THREE.Mesh(lidah(0.17, 0.66), TENGAH)
    dalam.position.set(0, 0.04, 0.2)
    const inti = new THREE.Mesh(lidah(0.09, 0.36), INTI)
    inti.position.set(0, 0.06, 0.34)
    g.add(luar, dalam, inti)
    g.position.x = (i - (n - 1) / 2) * lebar
    g.position.z = i % 2 ? 0.08 : -0.04
    grup.add(g)
    return { g, s }
  })
  return {
    grup,
    nyala(k: number, waktu: number) {
      grup.visible = k > 0.02
      lidahnya.forEach(({ g, s }, i) => {
        const kedip = 1 + 0.1 * Math.sin(waktu * 11 + i * 2.1) + 0.06 * Math.sin(waktu * 17 + i)
        g.scale.set(s * (0.55 + 0.45 * k), s * k * kedip, s * (0.55 + 0.45 * k))
        g.rotation.z = 0.07 * Math.sin(waktu * 6 + i * 1.7)
      })
    },
  }
}
/** Kubus es di dalam wadah rendah. */
export function buatEs(lebar: number) {
  const g = gambar([
    ...[-0.72, -0.3, 0.12, 0.5, 0.86].map((x, i): Bagian => [balok(0.42, 0.42, 0.42, 0, 0, 0, 0.09).rotateY(i).rotateZ(i * 0.7).translate(x * lebar * 0.5, 0.28 + (i % 2) * 0.1, i % 2 ? 0.16 : -0.1), i % 2 ? '#c9ecff' : '#a9ddfb']),
    [balok(lebar, 0.24, 0.9, 0, 0.1, 0, 0.1), '#7fc4f0'],
  ])
  return g
}

// ---------------------------------------------------------------- Alat ukur
/** Pengukur tekanan bulat. Jarumnya berputar 270 derajat dari nol sampai `maks`. */
export function buatPengukur(r: number, maks: number, namaSatuan = 'kPa') {
  const grup = new THREE.Group()
  const sudut = (u: number) => (225 - 270 * clamp(u, 0, 1.03)) * (Math.PI / 180)
  grup.add(
    gambar([
      [cakram(r, 0.26).rotateX(Math.PI / 2), GELAP],
      [cakram(r * 0.86, 0.2).rotateX(Math.PI / 2).translate(0, 0, 0.09), KERTAS],
      ...Array.from({ length: 11 }, (_, i): Bagian => {
        const a = sudut(i / 10)
        const besar = i % 5 === 0
        return [balok(besar ? r * 0.2 : r * 0.12, 0.045, 0.03, r * (besar ? 0.66 : 0.7), 0, 0, 0.01).rotateZ(a).translate(0, 0, 0.21), i > 7 ? '#ea4335' : TINTA]
      }),
    ]),
  )
  const jarum = new THREE.Group()
  jarum.add(gambar([[new THREE.ConeGeometry(0.075, r * 0.72, 10).rotateZ(-Math.PI / 2).translate(r * 0.3, 0, 0), '#ea4335'], [cakram(0.12, 0.12).rotateX(Math.PI / 2), TINTA]]))
  jarum.position.z = 0.27
  const satuan = cetak(namaSatuan, r * 0.26)
  satuan.position.set(0, -r * 0.46, 0.22)
  grup.add(jarum, satuan)
  return { grup, baca: (p: number, waktu = 0) => void (jarum.rotation.z = sudut(p / maks + (waktu ? 0.004 * Math.sin(waktu * 9) : 0))) }
}
/** Termometer tegak. `y` nol di dasar kolomnya. */
export function buatTermo(tinggi: number, min: number, maks: number, garis: number) {
  const grup = new THREE.Group()
  const y = (T: number) => clamp((T - min) / (maks - min), 0, 1) * tinggi
  grup.add(
    gambar([
      [new THREE.CapsuleGeometry(0.24, tinggi + 0.1, 8, 20).translate(0, tinggi / 2, -0.2), KERTAS],
      [bola(0.4, 0, -0.42, 0), '#ea4335'],
      ...Array.from({ length: Math.floor((maks - min) / garis) + 1 }, (_, i): Bagian => [balok(0.2, 0.045, 0.05, 0.4, y(min + i * garis), -0.1, 0.02), GELAP]),
    ]),
  )
  const isi = gambar([[cakram(0.11, 1).translate(0, 0.5, 0), '#ea4335']])
  isi.position.set(0, -0.3, 0.08)
  grup.add(isi)
  return { grup, y, baca: (T: number) => void (isi.scale.y = Math.max(0.06, y(T) + 0.3)) }
}

// ---------------------------------------------------------------- Papan grafik
export type Kertas = { x: CanvasRenderingContext2D; X: (v: number) => number; Y: (p: number) => number; garis: (titik: [number, number][], warna: string, tebal?: number, putus?: number[]) => void; isi: (titik: [number, number][], warna: string) => void; titik: (v: number, p: number, r?: number, warna?: string) => void; tulis: (teks: string, x: number, y: number, besar?: number, rata?: CanvasTextAlign, warna?: string) => void }
const PX = 170
/** Papan kertas dengan grafik yang digambar ulang hanya saat isinya berubah. `maks`: ujung kedua sumbunya. */
export function buatPapan(w: number, h: number, maks: [number, number], sumbu: [string, string] = ['V', 'P']) {
  const c = document.createElement('canvas')
  ;[c.width, c.height] = [Math.round(w * PX), Math.round(h * PX)]
  const x = c.getContext('2d')!
  const [KIRI, BAWAH, ATAS, KANAN] = [58, c.height - 56, 40, c.width - 34]
  const X = (v: number) => KIRI + (v / maks[0]) * (KANAN - KIRI)
  const Y = (p: number) => BAWAH - (p / maks[1]) * (BAWAH - ATAS)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const grup = new THREE.Group()
  const muka = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }))
  muka.position.z = 0.075
  grup.add(gambar([[balok(w + 0.2, h + 0.2, 0.14, 0, 0, 0, 0.07), '#8a7fd6']]), muka)
  const jejak = (titik: [number, number][]) => {
    x.beginPath()
    titik.forEach(([v, p], i) => (i ? x.lineTo(X(v), Y(p)) : x.moveTo(X(v), Y(p))))
  }
  const kertas: Kertas = {
    x,
    X,
    Y,
    garis(titik, warna, tebal = 9, putus = []) {
      jejak(titik)
      x.setLineDash(putus)
      ;[x.strokeStyle, x.lineWidth, x.lineJoin, x.lineCap] = [warna, tebal, 'round', 'round']
      x.stroke()
      x.setLineDash([])
    },
    isi(titik, warna) {
      jejak(titik)
      x.closePath()
      x.fillStyle = warna
      x.fill()
    },
    titik(v, p, r = 14, warna = KUNING) {
      x.beginPath()
      x.arc(X(v), Y(p), r, 0, 7)
      ;[x.fillStyle, x.strokeStyle, x.lineWidth] = [warna, TINTA, 6]
      x.fill()
      x.stroke()
    },
    tulis(teks, a, b, besar = 34, rata = 'left', warna = TINTA) {
      x.font = `800 ${besar}px "Plus Jakarta Sans Variable", system-ui, sans-serif`
      ;[x.textAlign, x.textBaseline, x.fillStyle] = [rata, 'middle', warna]
      x.fillText(teks, a, b)
    },
  }
  let lama = ''
  void document.fonts?.ready.then(() => (lama = ''))
  return {
    grup,
    /** Letak sebuah titik grafik di papannya. */
    di: (v: number, p: number, z = 0.1) => v3((X(v) / c.width - 0.5) * w, (0.5 - Y(p) / c.height) * h, z),
    lukis(kunci: string, isi: (k: Kertas) => void) {
      if (kunci === lama) return
      lama = kunci
      x.fillStyle = KERTAS
      x.fillRect(0, 0, c.width, c.height)
      isi(kertas)
      ;[x.strokeStyle, x.fillStyle, x.lineWidth, x.lineCap] = [TINTA, TINTA, 6, 'round']
      x.beginPath()
      x.moveTo(KIRI, ATAS - 14)
      x.lineTo(KIRI, BAWAH)
      x.lineTo(KANAN + 12, BAWAH)
      x.stroke()
      if (sumbu[1].length > 2) kertas.tulis(sumbu[1], 14, 16, 27)
      else kertas.tulis(sumbu[1], KIRI - 28, ATAS - 6, 36, 'center')
      kertas.tulis(sumbu[0], KANAN + 8, BAWAH + 30, sumbu[0].length > 2 ? 27 : 36, 'right')
      map.needsUpdate = true
    },
  }
}

// ---------------------------------------------------------------- Balok energi
/** Kubus bertuliskan 100 J. */
export function buatEnergi(warna: string, s = 0.52) {
  const g = new THREE.Group()
  const teks = cetak('100 J', s * 0.31)
  teks.position.z = s * 0.51
  g.add(gambar([[balok(s, s, s, 0, 0, 0, 0.09), warna]]), teks)
  return g
}

// ---------------------------------------------------------------- Lain-lain
/** Gulungan pipa berkelok, dari atas ke bawah. */
export function kelok(x0: number, x1: number, y0: number, y1: number, n: number, z = 0) {
  const t: THREE.Vector3[] = []
  for (let i = 0; i <= n; i++) {
    const y = lerp(y0, y1, i / n)
    t.push(...(i % 2 ? [v3(x1, y, z), v3(x0, y, z)] : [v3(x0, y, z), v3(x1, y, z)]))
  }
  return t
}
/** Es krim corong, setinggi kira-kira 1,4. */
export function buatEsKrim(warna: readonly string[] = ['#ff9fc0', '#fff3d6']) {
  return gambar([
    [new THREE.ConeGeometry(0.3, 0.8, 20).rotateX(Math.PI).translate(0, -0.35, 0), '#e2a55c'],
    [new THREE.TorusGeometry(0.29, 0.05, 8, 28).rotateX(Math.PI / 2).translate(0, 0.05, 0), '#c98a44'],
    [bola(0.33, 0, 0.27, 0), warna[0]],
    [bola(0.27, 0.02, 0.66, 0), warna[1]],
    [bola(0.09, 0.05, 0.96, 0), '#ea4335'],
  ])
}
export const garisPipa = (titik: THREE.Vector3[], r: number, warna: string, ruas = titik.length * 8): Bagian => [pipa(titik, r, ruas, 10), warna]
