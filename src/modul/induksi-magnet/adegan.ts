import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING, MERAH, batangMagnet, buatBohlam, datar, garisMedan } from '../../scenes/benda.ts'
import type { Adegan } from '../../scenes/label.ts'
import { bola, cakram, gambar, panah, pipa, v3, type Bagian } from '../../scenes/tinta.ts'
import { INTI, TEMBAGA, blokKutub, buatArus, buatGalvanometer, buatGaris, intiBesi, kawat, kepingKutub, lilitan, lilitanKaki, type Arus } from './benda.ts'
import { JAUH, LAJU, ggl, gglGenerator, lenz, menembus, teganganSekunder, terang } from './gerak.ts'

const { clamp, damp } = THREE.MathUtils
const RAD = Math.PI / 180
const angka = (a: unknown) => Number(a)

// ================================================================ 1. Fluks
export const JARI = { kecil: 0.85, besar: 1.2 }
function adeganFluks(): Adegan {
  const grup = new THREE.Group()
  const [BIASA, TEMBUS] = [new THREE.Color('#1967d6'), new THREE.Color('#e08a00')]
  const garis = buatGaris(90, 5.4)
  const putar = new THREE.Group()
  const cincin = { kecil: new THREE.Group(), besar: new THREE.Group() }
  for (const k of ['kecil', 'besar'] as const) {
    cincin[k].add(gambar([[new THREE.TorusGeometry(JARI[k], 0.08, 12, 64).rotateY(Math.PI / 2), TEMBAGA]]))
    const isi = new THREE.Mesh(new THREE.CircleGeometry(JARI[k], 48).rotateY(Math.PI / 2), datar(KUNING, 0.35))
    ;(isi.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide
    cincin[k].add(isi)
    putar.add(cincin[k])
  }
  putar.add(panah(1.75, MERAH, 0.06))
  grup.add(garis.mesh, putar)

  let sudut = 30
  let tuju = 30
  let B = 1
  let luas: 'kecil' | 'besar' = 'kecil'
  const normal = v3(0, 0)
  function letak() {
    putar.rotation.y = -sudut * RAD
    cincin.kecil.visible = luas === 'kecil'
    cincin.besar.visible = luas === 'besar'
    const jarak = 0.62 / Math.sqrt(B)
    const n = Math.floor(1.75 / jarak)
    const daftar: Parameters<typeof garis.atur>[0] = []
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++) {
        const [y, z] = [i * jarak, j * jarak]
        if (Math.hypot(y, z) > 1.8) continue
        const lewat = menembus(y, z, JARI[luas], sudut)
        daftar.push({ y, z, warna: lewat ? TEMBUS : BIASA, tebal: lewat ? 1.9 : 1 })
      }
    garis.atur(daftar)
    normal.set(Math.cos(sudut * RAD), 0, Math.sin(sudut * RAD)).multiplyScalar(1.75)
    adegan.label = [
      { teks: 'Garis normal', di: normal, ke: [sudut < 75 ? 30 : 0, sudut < 75 ? 62 : 74] },
      { teks: 'Garis gaya magnet', di: v3(-2.1, 1.2, 0), ke: [-6, -58] },
    ]
  }
  const adegan: Adegan = {
    grup,
    kotak: [6.1, 4.7, 0],
    awal: [0.32, -0.42],
    tetap: true,
    label: [],
    atur(a, langsung) {
      tuju = clamp(angka(a.t), 0, 6) * 30
      B = angka(a.B)
      luas = a.luas === 'besar' ? 'besar' : 'kecil'
      if (langsung) sudut = tuju
      letak()
    },
    detak(dt) {
      if (sudut === tuju) return
      sudut = Math.abs(tuju - sudut) < 0.2 ? tuju : damp(sudut, tuju, 9, dt)
      letak()
    },
  }
  letak()
  return adegan
}

// ================================================================ 2. Faraday
/** Lilitan yang digambar untuk tiap banyaknya lilitan sebenarnya. */
export const GAMBAR_LILITAN: Record<number, number> = { 100: 4, 200: 8, 400: 15 }
/** Kawat dari kedua ujung kumparan ke lampu dan galvanometer di atasnya. */
const sambungan = (panjang: number, r: number, atas: number) =>
  [-1, 1].map((s) => kawat([v3((s * panjang) / 2, r), v3((s * panjang) / 2, r + 0.35), v3(s * (panjang / 2 + 0.02), atas - 0.2), v3(s * 0.62, atas - 0.02)], 0.045))

function adeganFaraday(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  isi.position.set(-1.25, -0.75, 0)
  grup.add(isi)
  const R = 0.95
  const P = 1.7
  const kumparan = Object.entries(GAMBAR_LILITAN).map(([N, n]) => {
    const g = new THREE.Group()
    const titik = lilitan(n, R, P)
    const arus = buatArus(titik, n * 3, 0.13)
    g.add(gambar([kawat(titik, n > 10 ? 0.04 : 0.055), ...sambungan(P, R, 2.05), [bola(0.08, -P / 2, R), TEMBAGA], [bola(0.08, P / 2, R), TEMBAGA]]), arus.mesh)
    isi.add(g)
    return { N: Number(N), g, arus }
  })
  const alas = gambar([[new RoundedBoxGeometry(2.7, 0.16, 0.7, 3, 0.05).translate(0, 2.06, 0), '#ffe0b8']])
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(1.35)
  bohlam.grup.position.set(-0.85, 2.3, 0)
  const meter = buatGalvanometer()
  meter.grup.scale.setScalar(0.72)
  meter.grup.position.set(0.62, 2.32, 0)
  const magnet = batangMagnet()
  magnet.add(new THREE.Mesh(garisMedan(), datar('#1967d6', 0.55)))
  isi.add(alas, bohlam.grup, meter.grup, magnet)

  let x = JAUH
  let tuju = JAUH
  let laju: number | null = LAJU.pelan
  let N = 100
  let cahaya = 0
  const hias = (volt: number, dt: number) => {
    // Lampu dan jarum menyimpan nyalanya sebentar, supaya dorongan cepat tetap sempat terlihat.
    const t = terang(volt)
    cahaya = dt ? damp(cahaya, t, t > cahaya ? 30 : 3.2, dt) : t
    bohlam.nyalakan(cahaya)
    meter.tunjuk(Math.sign(volt) * terang(volt), dt)
    for (const k of kumparan) if (k.N === N) k.arus.jalan(dt, Math.sign(volt) * terang(volt))
  }
  const adegan: Adegan = {
    grup,
    kotak: [6.3, 5.1, 0.6],
    awal: [0.16, -0.32],
    tetap: true,
    label: [],
    atur(a, langsung) {
      N = angka(a.N)
      tuju = clamp(angka(a.x), 0, JAUH)
      laju = a.laju === 'pelan' ? LAJU.pelan : a.laju === 'cepat' ? LAJU.cepat : null
      for (const k of kumparan) k.g.visible = k.N === N
      if (langsung) {
        x = tuju
        magnet.position.x = x
        hias(0, 0)
      }
    },
    detak(dt) {
      const lama = x
      if (laju) x += clamp(tuju - x, -laju * dt, laju * dt)
      else x = Math.abs(tuju - x) < 0.002 ? tuju : damp(x, tuju, 14, dt)
      magnet.position.x = x
      hias(dt ? ggl((x + lama) / 2, (x - lama) / dt, N) : 0, dt)
      adegan.label = [
        { teks: 'Galvanometer', di: v3(-0.1, 1.8, 0.2), ke: [74, 16] },
        { teks: `Kumparan ${N} lilitan`, di: v3(-1.6, -1.65, 0.3), ke: [10, 52] },
      ]
    },
  }
  return adegan
}

// ================================================================ 3. Lenz
function adeganLenz(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  isi.position.x = -1.1
  grup.add(isi)
  const titik = lilitan(7, 1.05, 1.9, -0.9)
  const arus = buatArus(titik, 26, 0.15)
  const kanan = kepingKutub(0.5)
  kanan.grup.position.set(0.12, 0, 0)
  const kiri = kepingKutub(0.5)
  kiri.grup.rotation.y = Math.PI
  kiri.grup.position.set(-1.92, 0, 0)
  const magnet = new THREE.Group()
  const batang = batangMagnet()
  batang.scale.setScalar(1.25)
  magnet.add(batang)
  const [tolak, tarik] = [panah(1.25, MERAH, 0.09), panah(1.25, '#4fb48c', 0.09)]
  tolak.position.set(-0.2, 0.85, 0)
  tarik.position.set(0.4, 0.85, 0)
  tarik.rotation.z = Math.PI
  magnet.add(tolak, tarik)
  isi.add(gambar([kawat(titik, 0.075), kawat([titik[0], v3(-1.85, 1.6, 0), v3(-0.9, 1.75, 0), v3(0.05, 1.6, 0), titik.at(-1)!], 0.06)]), arus.mesh, kanan.grup, kiri.grup, magnet)

  const [DEKAT, JAUHNYA] = [1.55, 3.7]
  let kutub: 'U' | 'S' = 'U'
  let gerak: 'dekat' | 'jauh' | 'diam' = 'diam'
  let u = 0
  let balik = 0
  const adegan: Adegan = {
    grup,
    kotak: [6.6, 4.2, 0.2],
    awal: [0.22, -0.55],
    tetap: true,
    label: [],
    atur(a, langsung) {
      const [k, g] = [a.kutub === 'S' ? 'S' : 'U', a.gerak as typeof gerak] as const
      if (g !== gerak || k !== kutub) u = 0
      kutub = k
      gerak = g
      if (langsung) balik = kutub === 'S' ? Math.PI : 0
      letak(0)
    },
    detak(dt) {
      balik = damp(balik, kutub === 'S' ? Math.PI : 0, 9, dt)
      if (gerak !== 'diam') u = (u + dt / 2.6) % 1
      letak(dt)
    },
  }
  function letak(dt: number) {
    batang.rotation.y = balik
    const jalan = clamp(u / 0.82, 0, 1)
    magnet.position.x = gerak === 'diam' ? 2.3 : gerak === 'dekat' ? JAUHNYA + (DEKAT - JAUHNYA) * jalan : DEKAT + (JAUHNYA - DEKAT) * jalan
    // Di ujung lintasan magnetnya mengecil lalu muncul lagi, jadi gerak baliknya tidak terbaca sebagai gerak lain.
    magnet.scale.setScalar(gerak === 'diam' ? 1 : Math.max(0.001, Math.min(1, (1 - u) / 0.09, u / 0.06)))
    const l = gerak === 'diam' ? null : lenz(kutub, gerak)
    const hidup = l && u < 0.84
    kanan.pilih(l && l.kutub)
    kiri.pilih(l && (l.kutub === 'U' ? 'S' : 'U'))
    tolak.visible = l?.gaya === 'tolak'
    tarik.visible = l?.gaya === 'tarik'
    arus.jalan(dt || 0.001, hidup ? (l.kutub === 'U' ? 0.85 : -0.85) : 0, 1.7)
    const m = magnet.position.x - 1.1
    adegan.label = !l
      ? [{ teks: 'Magnet diam, tidak ada arus', di: v3(m, 0.35, 0.3), ke: [-20, -70] }]
      : [
          { teks: l.gaya === 'tolak' ? 'Kumparan menolak' : 'Kumparan menarik', di: v3(m + (l.gaya === 'tolak' ? 0.4 : -0.2), 0.95, 0.1), ke: [10, -54] },
          { teks: 'Arus induksi', di: v3(-2.2, -0.95, 0.4), ke: [-20, 54] },
        ]
  }
  letak(0)
  return adegan
}

// ================================================================ 4. Generator
/** Kumparan persegi yang berputar di antara dua kutub. Dipakai juga di permainannya. */
export function buatGenerator() {
  const grup = new THREE.Group()
  const [R, D] = [1.05, 1.15]
  const rotor = new THREE.Group()
  // Dari cincin belakang ke cincin depan. Arus positif keluar dari cincin depan.
  const jalur = [v3(0, -R * 0.2, D + 0.95), v3(0, -R * 0.2, D + 0.25), v3(0, -R, D), v3(0, -R, -D), v3(0, R, -D), v3(0, R, D), v3(0, R * 0.2, D + 0.25), v3(0, R * 0.2, D + 0.75)]
  const lurus = new THREE.CurvePath<THREE.Vector3>()
  jalur.slice(1).forEach((p, i) => lurus.add(new THREE.LineCurve3(jalur[i], p)))
  const titik = lurus.getSpacedPoints(90)
  const arus = buatArus(titik, 14, 0.17)
  rotor.add(gambar([[pipa(titik, 0.075, 220, 9), TEMBAGA], [cakram(0.07, D * 2 + 3.2).rotateX(Math.PI / 2).translate(0, 0, 0.55), '#8b94a8']]), arus.mesh)
  const cincinZ = [D + 0.72, D + 1.12]
  const geser = gambar(cincinZ.map((z): Bagian => [new THREE.TorusGeometry(0.3, 0.09, 10, 36).translate(0, 0, z), KUNING]))
  const belah = gambar([0, Math.PI].map((a, i): Bagian => [new THREE.TorusGeometry(0.3, 0.13, 10, 24, Math.PI * 0.84).rotateZ(a + 0.25).translate(0, 0, D + 0.92), i ? '#ffb27a' : KUNING]))
  rotor.add(geser, belah)
  const kiri = blokKutub('U', 1.1, 2.5, 2.5)
  const kanan = blokKutub('S', 1.1, 2.5, 2.5)
  kiri.position.x = -2.15
  kanan.position.x = 2.15
  const garis = buatGaris(12, 2.7)
  garis.atur([-0.8, 0, 0.8].flatMap((y) => [-0.75, 0.1, 0.8].map((z) => ({ y, z, warna: new THREE.Color('#1967d6') }))))
  grup.add(rotor, kiri, kanan, garis.mesh)
  return {
    grup,
    /** `putaran`: banyaknya putaran sejak fluksnya terbesar. */
    putar(putaran: number, dt: number, laju = 1) {
      rotor.rotation.z = -putaran * 2 * Math.PI
      arus.jalan(dt, gglGenerator(putaran) * Math.min(1, laju), 1.8)
    },
    cincin(jenis: 'geser' | 'belah') {
      geser.visible = jenis === 'geser'
      belah.visible = jenis === 'belah'
    },
    depan: D,
    cincinZ,
  }
}

function adeganGenerator(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  isi.position.set(0, 0.55, -0.4)
  grup.add(isi)
  const g = buatGenerator()
  isi.add(g.grup)
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(1.5)
  bohlam.grup.position.set(-0.95, -2.25, 1.9)
  const meter = buatGalvanometer()
  meter.grup.scale.setScalar(0.78)
  meter.grup.position.set(0.95, -2.25, 1.9)
  const [a, b] = g.cincinZ
  const kabel = [
    [v3(0.3, -0.05, a), v3(0.95, -0.5, a), v3(1.5, -1.4, 1.85), v3(1.45, -2.05, 1.9)],
    [v3(-0.3, -0.05, b), v3(-0.95, -0.6, b), v3(-1.35, -1.6, 2), v3(-0.95, -2.4, 1.9)],
    [v3(-0.75, -2.4, 1.9), v3(0, -2.55, 1.9), v3(0.4, -2.3, 1.9)],
  ]
  const arus: Arus[] = [buatArus([...kabel[0]].reverse(), 4, 0.13), buatArus(kabel[1], 5, 0.13)]
  isi.add(gambar(kabel.map((k) => [pipa(k, 0.045, 40, 8), '#1f1c1d'] as Bagian)), bohlam.grup, meter.grup, ...arus.map((x) => x.mesh))

  let t = 0
  let tuju = 0
  let cincin: 'geser' | 'belah' = 'geser'
  let laju = 0.6
  const adegan: Adegan = {
    grup,
    kotak: [6.4, 5.7, -0.35],
    awal: [0.3, -0.34],
    tetap: true,
    label: [],
    atur(at, langsung) {
      tuju = clamp(angka(at.t), 0, 4)
      cincin = at.cincin === 'belah' ? 'belah' : 'geser'
      laju = at.laju === 'cepat' ? 1 : 0.55
      g.cincin(cincin)
      if (langsung) t = tuju
      letak(0)
    },
    detak(dt) {
      t = Math.abs(tuju - t) < 0.002 ? tuju : damp(t, tuju, 14, dt)
      letak(dt)
    },
  }
  function letak(dt: number) {
    g.putar(t / 4, dt, laju)
    const luar = gglGenerator(t / 4, cincin) * laju
    bohlam.nyalakan(Math.abs(luar))
    meter.tunjuk(luar, dt)
    for (const x of arus) x.jalan(dt, luar, 1.8)
    adegan.label = [
      { teks: cincin === 'geser' ? 'Cincin geser' : 'Cincin belah', di: v3(0.3, 0.75, 1.85), ke: [84, 6] },
      { teks: 'Kumparan', di: v3(0, 0.55, 0).add(v3(Math.sin((t / 2) * Math.PI) * 1.05, Math.cos((t / 2) * Math.PI) * 1.05, -0.6)), ke: [-74, -50] },
    ]
  }
  letak(0)
  return adegan
}

// ================================================================ 5. Transformator
function adeganTrafo(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  isi.position.y = -0.25
  grup.add(isi)
  const { w, h, t } = INTI
  const [cx, cy] = [(w - t) / 2, (h - t) / 2]
  const keliling = [v3(-cx, cy), v3(0, cy), v3(cx, cy), v3(cx, 0), v3(cx, -cy), v3(0, -cy), v3(-cx, -cy), v3(-cx, 0)].map((p) => p.setZ(0.34))
  const fluksPanah = buatArus(keliling, 14, 0.2, '#7cc9f7', true)
  const primer = [100, 200].map((n) => ({ n, m: lilitanKaki(n / 25, -1, MERAH) }))
  const sekunder = new Map<number, THREE.Mesh>()
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(1.7)
  bohlam.grup.position.set(2.75, 0.5, 0)
  const sumber = {
    AC: gambar([[cakram(0.5, 0.3).rotateX(Math.PI / 2).translate(-2.8, 0, 0), '#fffcf4'], [pipa(Array.from({ length: 15 }, (_, i) => v3(-3.08 + i * 0.04, Math.sin((i / 14) * Math.PI * 2) * 0.17, 0.2)), 0.04, 40, 7), '#1f1c1d']]),
    DC: gambar([[new RoundedBoxGeometry(0.62, 1, 0.55, 3, 0.08).translate(-2.8, -0.05, 0), KUNING], [cakram(0.12, 0.14).translate(-2.95, 0.52, 0), '#8b94a8'], [cakram(0.12, 0.14).translate(-2.65, 0.52, 0), '#8b94a8']]),
  }
  isi.add(
    intiBesi(),
    fluksPanah.mesh,
    ...primer.map((p) => p.m),
    bohlam.grup,
    sumber.AC,
    sumber.DC,
    gambar([
      kawat([v3(-1.95, 0.8, 0), v3(-2.5, 1.05, 0), v3(-2.8, 0.55, 0)], 0.045, MERAH),
      kawat([v3(-1.95, -0.8, 0), v3(-2.5, -1.05, 0), v3(-2.8, -0.5, 0)], 0.045, MERAH),
      kawat([v3(1.95, 0.8, 0), v3(2.25, 0.75, 0), v3(2.6, 0.45, 0)], 0.045, BIRU),
      kawat([v3(1.95, -0.8, 0), v3(2.6, -0.8, 0), v3(2.8, 0.35, 0)], 0.045, BIRU),
    ]),
  )
  let [Np, Ns, dc] = [200, 200, false]
  const adegan: Adegan = {
    grup,
    kotak: [8, 4.2, -0.05],
    awal: [0.2, -0.3],
    tetap: true,
    label: [
      { teks: 'Kumparan primer', di: v3(-1.75, -1.1, 0.4), ke: [-30, 62] },
      { teks: 'Kumparan sekunder', di: v3(1.75, -1.1, 0.4), ke: [30, 62] },
      { teks: 'Inti besi', di: v3(0, 1.15, 0.3), ke: [0, -54] },
    ],
    atur(a) {
      ;[Np, Ns, dc] = [angka(a.Np), angka(a.Ns), a.sumber === 'DC']
      primer.forEach((p) => (p.m.visible = p.n === Np))
      if (!sekunder.has(Ns)) {
        const m = lilitanKaki(Math.max(1, Ns / 25), 1, BIRU)
        sekunder.set(Ns, m)
        isi.add(m)
      }
      for (const [n, m] of sekunder) m.visible = n === Ns
      sumber.AC.visible = !dc
      sumber.DC.visible = dc
      bohlam.nyalakan(dc ? 0 : clamp(teganganSekunder(12, Np, Ns) / 24, 0, 1))
      fluksPanah.jalan(0, 0.9, 0)
    },
    detak(_dt, waktu) {
      // Fluks arus bolak-balik membesar, mengecil, lalu berbalik arah. Fluks baterai tetap.
      fluksPanah.jalan(0, dc ? 0.9 : Math.sin(waktu * 3.4), 0)
    },
  }
  return adegan
}

const BUAT: Record<string, () => Adegan> = { fluks: adeganFluks, faraday: adeganFaraday, lenz: adeganLenz, generator: adeganGenerator, trafo: adeganTrafo }
export const buatAdegan = (bagian: string): Adegan => BUAT[bagian]()
