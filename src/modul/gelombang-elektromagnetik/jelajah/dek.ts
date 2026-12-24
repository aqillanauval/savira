import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { buatLatihan, buatPutar, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { tulis } from '../../kendali.tsx'
import { papan } from '../../metabolisme/adegan.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { GELAP, KERTAS, acak, balok, buatBerkas } from '../benda.ts'
import { malus } from '../hitung.ts'
import { LAMPU, LOLOS, MALUS, ORANG, PASANG_LAMPU, SILAU } from './aturan.ts'
import { buatGeser, buatKerja, buatModel, buatRak, buatSetel, latihAyun, latihPutar, latihSeret, titik, type Pegang } from './kerangka.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2

// ================================================================ Laut malam dan kamera panas
/** Jari-jari lensa, tinggi pusatnya, dan batas gesernya. */
const [RK, YK, LK] = [1.28, 0.35, 3.05]
/** Yang mengapung di laut. Yang bernomor adalah orang, satu lagi kambing. */
const APUNG = [{ x: -3, kambing: false }, { x: -1, kambing: true }, { x: 1.05, kambing: false }, { x: 3, kambing: false }]
const [PANAS, HANGAT, INTI] = ['#ff8a3d', '#ffc23d', '#fff6c2']
const orangPanas = (): Bagian[] => [
  [bola(0.27, 0, 0.72, 0), INTI],
  [bola(0.36, 0, 0.2, 0, 1, 1.15, 0.7), HANGAT],
  [pipa([v3(0.26, 0.35), v3(0.55, 0.62), v3(0.6, 1.02)], 0.09, 14, 8), PANAS],
  [pipa([v3(-0.26, 0.35), v3(-0.5, 0.18), v3(-0.44, -0.08)], 0.09, 14, 8), PANAS],
]
const kambingPanas = (): Bagian[] => [
  [bola(0.42, 0, 0.36, 0, 1.25, 0.8, 0.8), HANGAT],
  [bola(0.21, 0.58, 0.74, 0, 1.2, 0.9, 0.9), INTI],
  ...[-0.32, -0.12, 0.16, 0.36].map((x): Bagian => [cakram(0.055, 0.4).translate(x, -0.04, 0), PANAS]),
  [pipa([v3(0.5, 0.9), v3(0.4, 1.12), v3(0.24, 1.14)], 0.045, 10, 6), PANAS],
  [pipa([v3(0.62, 0.92), v3(0.58, 1.16), v3(0.42, 1.24)], 0.045, 10, 6), PANAS],
]
function buatMalam(alat: Alat) {
  const grup = new THREE.Group()
  const rakit = (warna: string): Bagian[] => [[balok(1.5, 0.2, 0.5, 0, -0.32, 0, 0.07), warna], [balok(1.24, 0.12, 0.4, 0, -0.18, 0, 0.05), warna]]
  // Siluetnya hampir sewarna dengan laut: tanpa kamera, matanya tidak menemukan apa-apa.
  const siluet = APUNG.map(({ x, kambing }) => {
    const m = new THREE.Mesh(gambar([...rakit('#28314f'), ...(kambing ? kambingPanas() : orangPanas()).map(([g]): Bagian => [g, '#28314f'])]).geometry, new THREE.MeshBasicMaterial({ color: '#28314f' }))
    m.position.set(x, YK - 0.35, 0.05)
    return m
  })
  const panas = APUNG.map(({ x, kambing }) => {
    const m = gambar([...rakit('#5b3fa8'), ...(kambing ? kambingPanas() : orangPanas())])
    m.position.set(x, YK - 0.35, 0.5)
    return m
  })
  const ban = APUNG.map(({ x }) => {
    const m = gambar([[new THREE.TorusGeometry(0.98, 0.1, 10, 40), KUNING], ...[0, 1, 2, 3].map((i): Bagian => [balok(0.3, 0.24, 0.24, 0.98, 0, 0, 0.05).rotateZ((i * TAU) / 4 + 0.78), '#e8604f'])])
    m.position.set(x, YK, 0.3)
    return m
  })
  const lensa = new THREE.Group()
  lensa.add(
    new THREE.Mesh(new THREE.CircleGeometry(RK, 48), datar('#34207a')),
    new THREE.Mesh(new THREE.PlaneGeometry(RK * 1.62, 0.9).translate(0, -0.72, 0.02), datar('#2a1a66')),
    gambar([[new THREE.TorusGeometry(RK, 0.13, 12, 56), KERTAS], [cakram(0.17, 1.1).translate(0, -RK - 0.62, 0), '#e8604f'], [cakram(0.24, 0.2).translate(0, -RK - 0.12, 0), GELAP]]),
  )
  lensa.position.set(0, YK, 0.35)
  const N = 22
  const buih = buatBanyak([[balok(0.7, 0.05, 0.04, 0, 0, 0, 0.02), '#3d4a78']], N)
  const p = v3(0, 0)
  grup.add(papan(9.6, 5, 0, 0.4, '#1f2742', -0.6), papan(9.6, 2.7, 0, -0.76, '#2a3458', -0.4), buih, ...siluet, ...panas, ...ban, lensa)
  return {
    grup,
    /** `x`: pusat lensa. `aman`: yang sudah ditemukan. */
    detak(x: number, aman: number[], waktu: number) {
      lensa.position.x = x
      const ayun = (i: number) => Math.sin(waktu * 1.3 + i * 1.7) * 0.06
      APUNG.forEach((a, i) => {
        const y = YK - 0.35 + ayun(i)
        siluet[i].position.y = panas[i].position.y = y
        siluet[i].rotation.z = panas[i].rotation.z = ayun(i + 2) * 0.6
        // Hanya yang di dalam lensa yang terlihat panasnya.
        const di = clamp((RK + 0.25 - Math.abs(a.x - x)) / 0.7, 0, 1)
        panas[i].visible = di > 0.02
        panas[i].scale.setScalar(Math.max(0.01, di * (0.95 + (alat.still ? 0 : 0.03 * Math.sin(waktu * 5 + i)))))
        ban[i].visible = aman.includes(i)
        ban[i].position.y = YK + ayun(i)
      })
      for (let i = 0; i < N; i++) taruh(buih, i, p.set(((acak(i) + waktu * 0.008) % 1) * 8.8 - 4.4, -1.95 + acak(i + 40) * 2.1, -0.2), 0.6 + acak(i + 80) * 0.7)
    },
    di: (x: number) => titik(x, YK - RK - 0.6, 0.6),
  }
}

// ================================================================ Lampu isyarat: tiga cahaya yang dicampur
const XL = [-2.5, 0, 2.5]
const YL = -1.35
const WARNA: Record<string, [number, number, number]> = { merah: [1, 0, 0], hijau: [0, 1, 0], biru: [0, 0, 1] }
const NAMA_WARNA: Record<string, string> = { '100': 'Merah', '110': 'Kuning', '101': 'Magenta', '111': 'Putih', '200': 'Merah lebih terang', '210': 'Jingga', '120': 'Kuning kehijauan' }
const RAK = LAMPU.map((_, i) => v3(-2.7 + i * 2.7, -3.3, 0.6))
const NAMA_RAK: Label[] = LAMPU.map((b, i) => ({ teks: b.nama, di: RAK[i].clone().setY(-4.1), ke: [0, 14], jenis: 'judul' }))
const alasRak = () => gambar([[balok(8.6, 0.26, 1.4, 0, -4.05, 0.3, 0.1), '#d9a066']])
/** Lampu sorot yang menghadap ke atas. */
const buatSorot = (warna: string) => gambar([[cakram(0.34, 0.62, 0.5).translate(0, 0.1, 0), GELAP], [cakram(0.52, 0.12).translate(0, 0.44, 0), warna], [cakram(0.4, 0.08).translate(0, 0.52, 0), '#ffffff'], [cakram(0.2, 0.3).translate(0, -0.32, 0), warna]])
function buatIsyarat() {
  const grup = new THREE.Group()
  const LAYAR = v3(0, 1.75, -0.2)
  // Tiga lingkaran warna di belakang, dan campurannya di tengah.
  const tepi = XL.map((_, i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.15, 44), new THREE.MeshBasicMaterial({ color: '#ff0000' }))
    m.position.set((i - 1) * 1.15, LAYAR.y + (i === 1 ? 0.62 : -0.2), LAYAR.z + 0.02 + i * 0.01)
    return m
  })
  const tengah = new THREE.Mesh(new THREE.CircleGeometry(1.02, 48), new THREE.MeshBasicMaterial({ color: '#ff0000' }))
  // Di depan berkasnya, supaya warna campurannya bersih.
  tengah.position.set(0, LAYAR.y - 0.05, 1.1)
  const garis = gambar([[new THREE.TorusGeometry(1.02, 0.05, 8, 52), TINTA]])
  garis.position.copy(tengah.position)
  const berkas = XL.map((x) => {
    const [a, b] = [v3(x, YL + 0.55, 0.3), v3(0, LAYAR.y - 0.4, 0)]
    const m = buatBerkas(a.distanceTo(b), 0.95, '#ff0000', 0.34, 0.3)
    m.position.copy(a)
    m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x)
    m.scale.z = 0.3
    return m
  })
  const lampu = XL.map((x) => LAMPU.map((l) => {
    const m = buatSorot(l.warna)
    m.position.set(x, YL, 0.3)
    grup.add(m)
    return m
  }))
  const dudukan = XL.map((x): Bagian => [cakram(0.62, 0.22).translate(x, YL - 0.52, 0.3), '#5d6888'])
  grup.add(papan(6.6, 3.7, 0, LAYAR.y + 0.05, '#12182b', LAYAR.z - 0.2), ...tepi, tengah, garis, ...berkas, gambar([...dudukan, [balok(7.6, 0.34, 1.4, 0, YL - 0.78, 0.2, 0.1), KERTAS]]))
  const w = new THREE.Color()
  return {
    grup,
    /** Lampu di tiap dudukan, atau null. `u`: terang lampu yang terakhir dipasang. */
    detak(isi: (string | null)[], u: number): string {
      const jumlah = [0, 0, 0]
      isi.forEach((a, i) => {
        const baru = i === isi.length - 1 && i > 0
        const kuat = a ? (baru ? u : 1) : 0
        lampu[i].forEach((m, j) => (m.visible = LAMPU[j].aksi === a))
        berkas[i].visible = tepi[i].visible = kuat > 0.03
        if (!a) return
        const c = WARNA[a]
        w.setRGB(...c, THREE.SRGBColorSpace)
        ;(berkas[i].material as THREE.MeshBasicMaterial).color.copy(w)
        berkas[i].material.opacity = 0.34 * kuat
        ;(tepi[i].material as THREE.MeshBasicMaterial).color.setRGB(c[0] * kuat, c[1] * kuat, c[2] * kuat, THREE.SRGBColorSpace)
        c.forEach((x, j) => (jumlah[j] += x * kuat))
      })
      for (let i = isi.length; i < 3; i++) {
        lampu[i].forEach((m) => (m.visible = false))
        berkas[i].visible = tepi[i].visible = false
      }
      const maks = Math.max(1, ...jumlah)
      ;(tengah.material as THREE.MeshBasicMaterial).color.setRGB(jumlah[0] / maks, jumlah[1] / maks, jumlah[2] / maks, THREE.SRGBColorSpace)
      return NAMA_WARNA[jumlah.map(Math.round).join('')] ?? ''
    },
    label: (nama: string): Label[] => (nama ? [{ teks: nama, di: v3(0, LAYAR.y + 1.7, 0.2), ke: [0, -22], jenis: 'judul' }] : []),
  }
}
const kosong = (n: number) => v3(XL[n], YL, 0.6)

// ================================================================ Silau di permukaan air
const RF = 2.15
/** Karang bercabang dan ikan di bawah permukaan. */
const cabang = (x: number, y: number, s: number, warna: string): Bagian[] => [
  [pipa([v3(x, y), v3(x + 0.05 * s, y + 0.6 * s), v3(x - 0.05 * s, y + 1.25 * s)], 0.15 * s, 18, 8), warna],
  [pipa([v3(x, y + 0.4 * s), v3(x + 0.42 * s, y + 0.72 * s), v3(x + 0.5 * s, y + 1.15 * s)], 0.12 * s, 18, 8), warna],
  [pipa([v3(x, y + 0.5 * s), v3(x - 0.38 * s, y + 0.76 * s), v3(x - 0.5 * s, y + 1.02 * s)], 0.11 * s, 18, 8), warna],
  ...[[-0.05, 1.27], [0.5, 1.17], [-0.5, 1.04]].map(([a, b]): Bagian => [bola(0.17 * s, x + a * s, y + b * s, 0), warna]),
]
const ikan = (x: number, y: number, s: number, warna: string): Bagian[] => [[bola(0.3 * s, x, y, 0.1, 1.5, 0.85, 0.5), warna], [new THREE.ConeGeometry(0.24 * s, 0.34 * s, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.3).translate(x - 0.55 * s, y, 0.1), warna], [bola(0.055 * s, x + 0.27 * s, y + 0.07 * s, 0.26), TINTA]]
function buatPantulan() {
  const grup = new THREE.Group()
  const lubang = new THREE.Shape([[-4.5, -3], [4.5, -3], [4.5, 3], [-4.5, 3]].map(([x, y]) => new THREE.Vector2(x, y)))
  lubang.holes.push(new THREE.Path().absarc(0, 0, RF, 0, TAU, true) as THREE.Path)
  const luar = new THREE.Mesh(new THREE.ShapeGeometry(lubang, 48), datar('#ffffff', 0.72))
  const dalam = new THREE.Mesh(new THREE.CircleGeometry(RF, 56), datar('#ffffff', 0.72))
  luar.position.z = dalam.position.z = 0.6
  // Kilau mendatar: di luar filter selalu terang, di dalamnya mengikuti sudut filter.
  const [NL, ND] = [30, 15]
  const [kLuar, kDalam] = [NL, ND].map((n) => {
    const m = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 22).scale(1, 0.085, 1), datar('#ffffff', 0.95), n)
    m.frustumCulled = false
    return m
  })
  const filter = new THREE.Group()
  const garis = Array.from({ length: 9 }, (_, i): Bagian => {
    const y = ((i - 4) / 4) * RF * 0.86
    return [balok(2 * Math.sqrt(RF * RF - y * y) - 0.1, 0.035, 0.03, 0, y, 0, 0.01), GELAP]
  })
  filter.add(gambar([[new THREE.TorusGeometry(RF, 0.15, 12, 64), '#8a7fe0'], ...garis, ...[-1, 1].map((s): Bagian => [bola(0.3, s * (RF + 0.12), 0, 0.1), KUNING])]))
  filter.position.z = 0.8
  const kaca = new THREE.Mesh(new THREE.CircleGeometry(RF, 48), datar('#8a7fe0', 0.14))
  kaca.position.z = 0.7
  grup.add(
    papan(9.5, 6.4, 0, 0, '#2f9fc9', -0.6), papan(9.5, 1.5, 0, -2.45, '#e9cf98', -0.5),
    gambar([
      [bola(1.25, 0.35, -1.55, -0.1, 1.25, 0.95, 0.4), '#6d7898'], [bola(0.8, -1.05, -1.75, 0, 1.2, 0.8, 0.4), '#5d6888'],
      ...cabang(0.7, -0.75, 1, '#ff7a9c'), ...cabang(-0.75, -1.2, 0.85, '#ff9d5c'), ...cabang(-3.3, -2.2, 1.2, '#ff7a9c'), ...cabang(3.4, -2.3, 1.3, '#b98cf0'),
      ...ikan(-0.9, 0.75, 1, '#ffd23d'), ...ikan(1, 1.15, 0.85, '#ff8a3d'), ...ikan(3, 0.7, 1, '#ffd23d'), ...ikan(-3.1, 0.3, 0.9, '#ff8a3d'),
    ]),
    luar, dalam, kLuar, kDalam, kaca, filter,
  )
  const m4 = new THREE.Matrix4()
  const kilau = (m: THREE.InstancedMesh, i: number, x: number, y: number, s: number) => m.setMatrixAt(i, m4.makeScale(s, s, 1).setPosition(x, y, 0.64))
  return {
    grup,
    detak(sudut: number, waktu: number) {
      const lolos = malus(sudut)
      filter.rotation.z = -THREE.MathUtils.degToRad(sudut)
      ;(dalam.material as THREE.MeshBasicMaterial).opacity = 0.72 * lolos
      ;(kDalam.material as THREE.MeshBasicMaterial).opacity = 0.95 * lolos
      for (let i = 0; i < NL; i++) {
        const [x, y] = [(acak(i) - 0.5) * 8.6, (acak(i + 40) - 0.5) * 5.9]
        kilau(kLuar, i, x, y, Math.hypot(x, y) < RF + 0.75 ? 0.0001 : (0.42 + acak(i + 9) * 0.4) * (1 + 0.18 * Math.sin(waktu * 2 + i)))
      }
      for (let i = 0; i < ND; i++) {
        const [a, r] = [i * 2.4, Math.sqrt((i + 0.5) / ND) * (RF - 0.75)]
        kilau(kDalam, i, Math.cos(a) * r, Math.sin(a) * r, (0.4 + acak(i + 5) * 0.25) * (1 + 0.18 * Math.sin(waktu * 2 + i)))
      }
      kLuar.instanceMatrix.needsUpdate = kDalam.instanceMatrix.needsUpdate = true
    },
    label: (sudut: number): Label[] => [
      { teks: `Filter ${tulis(((Math.round(sudut) % 180) + 180) % 180, 0)}°`, di: v3(0, RF + 0.2, 0.9), ke: [0, -26] },
      { teks: malus(sudut) < 0.12 ? 'Silaunya hilang' : 'Silau dari permukaan air', di: v3(0, -RF - 0.25, 0.9), ke: [0, 26], jenis: 'judul' },
    ],
  }
}

const [MALAM, WARNAI, AIR, FILTER] = [0, 24, 48, 72]
const KOTAK_SILAU: Kotak = [9.2, 7, 0, 0]
const KOTAK_WARNA: Kotak = [9, 9, 0, -0.35]
const KOTAK: Record<number, Kotak> = { [MALAM]: [9.4, 5.6, 0, 0.1], [WARNAI]: [KOTAK_WARNA[0], KOTAK_WARNA[1], WARNAI, KOTAK_WARNA[3]], [AIR]: [KOTAK_SILAU[0], KOTAK_SILAU[1], AIR, 0], [FILTER]: [10.4, 5.4, FILTER, 0] }
const geser = (l: Label[], x: number) => l.map((a) => ({ ...a, di: a.di.clone().setX(a.di.x + x) }))

export function ruangDek(alat: Alat): Ruang {
  return buatKerja(alat, 'dek', { kotak: KOTAK, di: { cari: MALAM, warna: WARNAI, silau: AIR, malus: FILTER }, jeda: { cari: 2.2, warna: 2.6, silau: 2.8 } }, (k) => {
    const grup = new THREE.Group()
    const [malam, isyarat, air, model, alas] = [buatMalam(alat), buatIsyarat(), buatPantulan(), buatModel(alat, 'polarisasi', FILTER), alasRak()]
    const [gw, ga] = [new THREE.Group(), new THREE.Group()]
    gw.add(isyarat.grup, alas)
    ga.add(air.grup)
    ga.position.x = AIR
    const keping = LAMPU.map((l, i) => ({ aksi: l.aksi, m: bungkus(buatSorot(l.warna)), rumah: RAK[i].clone().setX(RAK[i].x + WARNAI) }))
    grup.add(malam.grup, gw, ga, model.grup, ...keping.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.75, () => kosong(1 + Math.min(k.sudah, 1)).setX(XL[1 + Math.min(k.sudah, 1)] + WARNAI), () => PASANG_LAMPU[Math.min(k.sudah, 1)].aksi)

    let [x, tuju, diam] = [0.1, 0.1, 0]
    let [aman, kambing]: [number[], boolean] = [[], false]
    const lensa = buatGeser((p) => alat.keBidang(p).x, (d) => void (tuju = clamp(tuju + d, -LK, LK)))
    const cari: Pegang = { bidik: () => ({ di: malam.di(x), r: 0.8, kena: lensa.dipegang() }), tekan: lensa.tekan, gerak: lensa.gerak, lepas: lensa.lepas, maju: () => clamp(diam / 0.75, 0, 1) }
    const putar = buatPutar(alat, () => titik(AIR, 0, 0.8))
    const setel = buatSetel(alat, { awal: 0, dari: -Infinity, sampai: Infinity, ulang: 180, sasaran: SILAU.sasaran, dekat: SILAU.dekat, laju: 38, selesai: () => alat.tindak('silau') })
    const silau: Pegang = {
      bidik: () => ({ di: titik(AIR, 0, 0.8), r: RF + 0.5, kena: setel.dipegang }),
      tekan(p) {
        putar.tekan(p)
        setel.pegang(true)
      },
      gerak: (p) => void (setel.dipegang && setel.geser(putar.gerak(p) * 360)),
      lepas() {
        putar.lepas()
        setel.pegang(false)
      },
      maju: setel.maju,
    }
    return {
      grup,
      pegang: { cari, warna: rak.pegang, silau },
      masuk() {
        if (!k.mulai) return
        aman = [0, 2, 3].slice(0, k.lewat('cari') ? ORANG : k.sudah)
        if (k.lewat('silau')) setel.langsung(SILAU.sasaran)
      },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        malam.grup.visible = k.tampak(MALAM)
        const aktif = k.siap('cari')
        const belum = [0, 2, 3].filter((i) => !aman.includes(i))
        if (aktif && k.jalan && !lensa.dipegang() && belum.length) {
          const ke = APUNG[belum.toSorted((a, b) => Math.abs(APUNG[a].x - tuju) - Math.abs(APUNG[b].x - tuju))[0]].x
          tuju += clamp(ke - tuju, -nyata * 2.6, nyata * 2.6)
        }
        x = alat.still ? tuju : damp(x, tuju, 11, nyata)
        const kena = aktif ? APUNG.findIndex((a, i) => Math.abs(a.x - x) < 0.6 && !aman.includes(i) && !(a.kambing && (kambing || k.jalan))) : -1
        diam = kena < 0 ? 0 : diam + nyata
        if (kena >= 0 && diam > 0.75) {
          diam = 0
          if (APUNG[kena].kambing) {
            kambing = true
            alat.tindak('kambing')
          } else {
            aman.push(kena)
            alat.tindak('cari')
          }
        }
        if (malam.grup.visible) malam.detak(x, aman, waktu)

        gw.visible = k.tampak(WARNAI)
        const buka = k.langkah === 'warna'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        let nama = ''
        if (gw.visible) {
          const n = coba ? coba.ke : k.lewat('warna') ? 2 : k.sudah
          const isi = ['merah', 'hijau', 'biru'].slice(0, n + 1)
          nama = isyarat.detak(coba ? [...isi, coba.aksi] : isi, coba ? coba.u : 1)
          gw.position.x = WARNAI + k.goyang
        }

        setel.detak(nyata, k.siap('silau'), k.jalan)
        ga.visible = k.tampak(AIR)
        if (ga.visible) air.detak(setel.kini, waktu)

        model.grup.visible = k.tampak(FILTER)
        // Sebelum dijawab, filternya masih di sudut soal sebelumnya.
        const sudut = k.u ? MALUS[k.soal].sudut : k.soal ? MALUS[k.soal - 1].sudut : 0
        if (model.grup.visible) model.detak({ susun: 'dua', sudut }, nyata, waktu, k.goyang)

        if (k.panggung === MALAM) return aman.map((i, n) => ({ teks: `Orang ${n + 1}`, di: v3(APUNG[i].x, YK + 0.95, 0.5), ke: [0, -26] as [number, number] }))
        if (k.panggung === WARNAI) return [...geser(isyarat.label(nama), WARNAI), ...(buka || coba ? geser(NAMA_RAK, WARNAI) : []), ...rak.label(k.siap('warna'), 'Dudukan kosong', [0, -56])]
        if (k.panggung === AIR) return geser(air.label(setel.kini), AIR)
        // Persen di modelnya dihitung dari cahaya awal. Di soal ini yang ditanyakan dibandingkan dengan filter pertama.
        return model.label().flatMap((l) => (l.teks.startsWith('Layar') ? (k.u === 1 ? [{ ...l, teks: `Lolos ${LOLOS[MALUS[k.soal].aksi] * 100}%` }] : []) : [l]))
      },
    }
  })
}

// ================================================================ Latihan
const ARTI: Record<string, number> = { telapak: 0, dua: 45 }
export function latihanDek(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [malam, isyarat, air, model, alas] = [buatMalam(alat), buatIsyarat(), buatPantulan(), buatModel(alat, 'polarisasi', 0), alasRak()]
  const keping = bungkus(buatSorot(LAMPU[1].warna))
  grup.add(malam.grup, isyarat.grup, air.grup, model.grup, alas, keping)
  const seret = latihSeret(alat, keping, RAK[1], 0.75, kosong(1), () => latihan.beres())
  const lensa = latihAyun(alat, 'x', 2.2, 4, malam.di, 0.8, () => latihan.beres())
  const putar = latihPutar(alat, titik(0, 0, 0.8), RF + 0.5, 0.5, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: KOTAK_WARNA,
    ganti() {
      seret.ulang()
      lensa.ulang()
      putar.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      malam.grup.visible = p === 'tunjuk'
      isyarat.grup.visible = alas.visible = p === 'cubit'
      air.grup.visible = p === 'kepal'
      model.grup.visible = p in ARTI
      seret.detak(nyata, waktu, p === 'cubit')
      const sudut = putar.detak(nyata) * 360
      if (p === 'tunjuk') malam.detak(lensa.kini, [], w)
      if (p === 'cubit') {
        const nama = isyarat.detak(seret.terisi ? ['merah', 'hijau'] : ['merah'], 1)
        return [...isyarat.label(nama), ...(seret.terisi ? [] : [{ teks: 'Dudukan kosong', di: kosong(1), ke: [0, -56] as [number, number] }])]
      }
      if (p === 'kepal') {
        air.detak(sudut, w)
        return air.label(sudut)
      }
      if (!model.grup.visible) return []
      model.detak({ susun: 'dua', sudut: lerp(90, ARTI[p], u > 0.3 ? 1 : 0) }, nyata, w)
      return model.label().filter((l) => !l.teks.startsWith('Layar'))
    },
    pegang: { cubit: seret.pegang, tunjuk: lensa.pegang, kepal: putar.pegang },
  })
  return latihan.ruang
}
