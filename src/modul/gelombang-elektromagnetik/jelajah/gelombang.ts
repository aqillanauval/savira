import * as THREE from 'three'
import { MERAH } from '../../../scenes/benda.ts'
import { bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import type { Ruang, Sasaran } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { bolaTanda, buatPanah, buatPohon, buatRumah } from '../../medan-listrik/benda.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { ARAH, BESI, GELAP, KERTAS, KUNING_SUAR, LAUT, PASIR, acak, buatGelombang, buatKapal, buatMenara, buatPiring, buatSuar, buatUkur } from '../benda.ts'

const { clamp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2
/** Jari-jari langit dan permukaan laut. */
const [R, AIR] = [36, -7]
/** Sumbu gelombang: dari antena desa ke antena kapal. `LAM`: panjang gelombangnya. */
const [XA, XB, YG, LAM, AMP] = [-14.2, 14.4, 1.2, 8.6, 2.5]
const puncak = (u: number) => Math.sin(clamp(u, 0, 1) * Math.PI) ** 0.6

/** Laut di antara Pulau Lentera dan kapal, dengan satu gelombang radio raksasa yang diperlambat. */
export function ruangGelombang(): Ruang {
  const grup = new THREE.Group()
  const polos = (g: THREE.BufferGeometry, warna: string, side: THREE.Side = THREE.FrontSide) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warna, side }))
  grup.add(polos(new THREE.CylinderGeometry(R, R, 60, 64, 1, true).translate(0, AIR + 28, 0), '#cfe6fb', THREE.BackSide), polos(new THREE.CircleGeometry(R, 72).rotateX(-Math.PI / 2).translate(0, AIR, 0), LAUT))
  // Awan di kejauhan dan buih di laut.
  const awan = buatBanyak([[bola(1, 0, 0, 0, 1.5, 0.72, 0.8), '#ffffff'], [bola(0.72, 1.25, -0.12, 0, 1.2, 0.7, 0.8), '#ffffff'], [bola(0.66, -1.3, -0.16, 0, 1.2, 0.66, 0.8), '#ffffff']], 11)
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU
    taruh(awan, i, v3(Math.cos(a) * (R - 6), 9 + acak(i) * 9, Math.sin(a) * (R - 6)), 2 + acak(i + 20) * 1.6)
  }
  const NB = 46
  const buih = buatBanyak([[new THREE.TorusGeometry(0.62, 0.07, 6, 18, Math.PI), '#e9f7fd'], [new THREE.TorusGeometry(0.62, 0.07, 6, 18, Math.PI).translate(1.25, 0, 0), '#e9f7fd']], NB)
  grup.add(awan, buih)

  // ---------- Pulau Lentera: desa, menara pemancar, dan mercusuar yang padam
  const pulau = new THREE.Group()
  pulau.position.set(-17, AIR, -1)
  pulau.add(gambar([[bola(9, 0, -0.6, 0, 1, 0.2, 0.8), PASIR], [bola(7.2, -0.4, 0.3, -0.4, 1, 0.22, 0.8), '#8fcf86']]))
  const letak = (m: THREE.Object3D, x: number, y: number, z: number, s: number, putar = 0) => {
    m.position.set(x, y, z)
    m.scale.setScalar(s)
    m.rotation.y = putar
    pulau.add(m)
    return m
  }
  letak(buatRumah(2, 1.1, '#f2b04a'), -3.6, 1.7, 2.2, 0.95, 0.5)
  letak(buatRumah(2, 1.1, '#4fa8d8'), -0.6, 1.8, 3.2, 0.85, 0.2)
  ;([[-5.4, 1, 1.5], [1.6, 3.8, 1.2], [-2.2, -3.2, 1.7], [2, -3, 1.4]] as const).forEach(([x, z, s]) => letak(buatPohon(1), x, 1.3, z, s))
  const suar = buatSuar()
  letak(suar.grup, -5, 1.6, -2.4, 2)
  const tinggiMenara = YG - (AIR + 1.7) + 0.4
  letak(buatMenara(tinggiMenara), XA + 17, 1.7, 1, 1)
  // Rumah elektron di puncak menara: muatannya bergerak naik turun di dalam tabung ini.
  const antena = gambar([[cakram(0.12, 5.4), BESI], [bola(0.2, 0, 2.75, 0), ARAH], [bola(0.2, 0, -2.75, 0), GELAP]])
  antena.position.set(XA, YG, 0)
  const NE = 5
  const elektron = buatBanyak(bolaTanda(-1, 0.42), NE)
  grup.add(pulau, antena, elektron)

  // ---------- Kapal penolong dan antena penerimanya
  const kapal = buatKapal('#e8604f', false)
  kapal.piring.add(buatPiring(0.42))
  kapal.grup.scale.setScalar(1.9)
  kapal.grup.position.set(XB + 1.1, AIR + 0.4, 0.2)
  kapal.grup.rotation.y = Math.PI
  const batang = gambar([[cakram(0.11, 4.6), BESI], [bola(0.18, 0, 2.35, 0), MERAH], [cakram(0.26, 0.3).translate(0, -2.3, 0), KERTAS]])
  batang.position.set(XB, YG, 0)
  const NP = 4
  const goyang = buatBanyak(bolaTanda(-1, 0.34), NP)
  grup.add(kapal.grup, batang, goyang)

  // ---------- Gelombangnya
  const g = buatGelombang(64, 0.07, 230, 0.12)
  const sumbu = gambar([[cakram(0.05, XB - XA - 1).rotateZ(Math.PI / 2), GELAP]])
  sumbu.position.set((XA + XB) / 2, YG, 0)
  const panah = buatPanah(ARAH, 0.2)
  const ukur = buatUkur()
  ukur.grup.scale.setScalar(1)
  const N3 = 3
  const pelampung = buatBanyak([[cakram(0.4, 0.5, 0.2).translate(0, 0.3, 0), '#e8604f'], [cakram(0.52, 0.24).translate(0, 0.02, 0), KERTAS], [bola(0.14, 0, 0.66, 0), KUNING_SUAR]] as Bagian[], N3)
  grup.add(g.grup, sumbu, panah.grup, ukur.grup, pelampung)

  let [getar, listrik, magnet, rambat, panjang, tiba] = [0, 0, 0, 0, 0, 0]
  const p = v3(0, 0)
  const K = TAU / LAM
  const MULAI = XA + 0.5
  function susun(waktu: number) {
    // Saat diperiksa, bagian yang dibahas membesar sementara yang lain mengecil.
    const fasa = waktu * 1.5 + lunak(rambat) * TAU * 1.5
    const simpang = (x: number) => Math.sin(fasa - (x - XA) * K)
    const redup = tiba ? clamp(tiba * 2.4, 0, 1) : 1
    const maju = getar ? lerp(MULAI + 0.2, XB, lunak(getar)) : tiba ? lerp(MULAI + 3, XB, redup) : XB
    const besarE = 1 + 0.45 * puncak(listrik)
    const [bE, bB] = [magnet ? 1 - 0.75 * puncak(magnet) : besarE, listrik ? 1 - 0.75 * puncak(listrik) : 1 + 0.45 * puncak(magnet)]
    g.atur({ dari: MULAI, ke: maju, y: YG }, (x) => AMP * bE * simpang(x) * Math.min(1, (x - MULAI + 0.1) * 0.7) * Math.min(1, (maju - x) * 0.6), { E: true, B: true }, 0, bB / bE)
    for (let i = 0; i < NE; i++) taruh(elektron, i, p.set(XA, YG + (i - 2) * 0.82 + simpang(XA) * 0.62 * (1 + 0.5 * puncak(getar)), 0.3), 1)
    for (let i = 0; i < NP; i++) taruh(goyang, i, p.set(XB, YG + (i - 1.5) * 0.86 + (tiba && redup < 1 ? 0 : simpang(XB) * 0.42 * (1 + 0.7 * puncak(tiba))), 0.28), 1)
    // Panah arah rambat menyusuri sumbunya.
    const xp = rambat ? lerp(-9, 7.2, lunak(rambat)) : 7.2 + (waktu ? Math.sin(waktu * 1.2) * 0.3 : 0)
    panah.atur(v3(xp, YG - 3.9, 1.6), v3(1, 0), 3.4)
    // Garis ukur menempel dari puncak ke puncak, jadi ia ikut berjalan bersama gelombangnya.
    const awal = -6.2
    const dasar = XA + (fasa - Math.PI / 2) / K
    const geser = (((dasar - awal) % LAM) + LAM) % LAM
    ukur.atur(awal + geser * 0.999 - LAM / 2, LAM * (panjang ? lunak(clamp(panjang * 2.2, 0, 1)) || 0.01 : 1), YG + AMP + 0.55, 0)
    kapal.piring.rotation.y = waktu * 0.9
    kapal.grup.rotation.z = Math.sin(waktu * 0.8) * 0.015
    for (let i = 0; i < NB; i++) {
      const a = acak(i) * TAU
      const r = 7 + acak(i + 50) * (R - 10)
      const x = Math.cos(a) * r
      taruh(buih, i, p.set(x < -8 ? x + 15 : x, AIR + 0.02 + Math.sin(waktu * 1.3 + i) * 0.05, Math.sin(a) * r), 0.7 + acak(i + 90) * 0.6)
    }
    for (let i = 0; i < N3; i++) taruh(pelampung, i, p.set(-5 + i * 5.4, AIR + Math.sin(waktu * 1.1 + i * 2) * 0.12, 5 + (i % 2) * 2.4), 1.5)
  }
  susun(0)

  const sasaran: Sasaran[] = [
    { id: 'muatan', di: v3(XA, YG, 0.4), r: 1.6, dari: v3(XA + 3.4, YG + 1.2, 11), peraga: (u) => (getar = u) },
    { id: 'listrik', di: v3(-6.4, YG + 1.6, 0.3), r: 1.6, dari: v3(-5.4, YG + 1.4, 12.5), peraga: (u) => (listrik = u) },
    { id: 'magnet', di: v3(0.4, YG, 0.7), r: 1.6, dari: v3(1.6, YG + 7, 10), peraga: (u) => (magnet = u) },
    { id: 'arah', di: v3(8.6, YG - 3.9, 1.6), r: 1.5, dari: v3(7.4, YG - 2.2, 13), peraga: (u) => (rambat = u) },
    { id: 'lambda', di: v3(-1.4, YG + AMP + 0.6, 0), r: 1.5, dari: v3(-1, YG + 3, 13), peraga: (u) => (panjang = u) },
    { id: 'penerima', di: v3(XB, YG + 0.6, 0.4), r: 1.6, dari: v3(XB - 3, YG + 1.2, 11.4), peraga: (u) => (tiba = u) },
  ]
  return {
    grup,
    kabut: [36, 96],
    label: [],
    terapkan() {},
    detak: (_dt, waktu) => susun(waktu),
    terbang: {
      awal: v3(0, 3.4, 27),
      laju: 9,
      halang: 0.01,
      luar: R - 7,
      sasaran,
      batas(q) {
        q.y = clamp(q.y, AIR + 1.6, 14)
        // Tidak menembus pulau dan kapalnya.
        for (const [x, z, r, atas] of [[-17, -1, 7.4, AIR + 4], [XB + 1.1, 0, 4.6, AIR + 6]] as const) {
          const d = Math.hypot(q.x - x, q.z - z)
          if (q.y < atas && d < r) [q.x, q.z] = [x + ((q.x - x) / (d || 1)) * r, z + ((q.z - z) / (d || 1)) * r]
        }
      },
    },
  }
}
