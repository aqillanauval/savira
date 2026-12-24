import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import { bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import type { Ruang, Sasaran } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { buatRumah } from '../../medan-listrik/benda.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { buatWarga } from '../../relativitas/benda.ts'
import { GELAP, KERTAS, TEMBAGA, WARNA_LOGAM, acak, balok, buatAliran, buatElektron, buatIon, buatPolos, kawat } from '../benda.ts'
import { CAT_PUDAR, KAYU, PASIR, buatKelapa, buatRobot, buatSarang, buatTukik } from './benda.ts'

const { clamp } = THREE.MathUtils
const TAU = Math.PI * 2
/** Jari-jari pantai dan tinggi pasirnya. */
const [R, A] = [36, -5]
/** Garis pantai: laut ada di belakangnya. */
const tepiLaut = (x: number) => -9.6 + Math.sin(x * 0.28) * 1.3 + Math.sin(x * 0.61 + 1) * 0.5
/** Pembesaran robot di tengah pantai. */
const SR = 1.5
/** Letak kotak aki, tambak, perahu, dan panel suryanya. */
const [AKI, TAMBAK, PERAHU, PANEL] = [v3(-6.4, A, 1.6), v3(12.6, A, 4.6), v3(-13.2, A, -7.6), v3(9.6, A, -5.6)]
const NAKSIR = 0.62
/** Empat petak tambak, masing-masing `PETAK` satuan. */
const PETAK = 3.5

/** Pantai sarang penyu pada sore hari. */
export function ruangPantai(): Ruang {
  const grup = new THREE.Group()
  const polos = (g: THREE.BufferGeometry, warna: string, side: THREE.Side = THREE.FrontSide) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warna, side }))
  const laut = (geser: number) => {
    const s = new THREE.Shape()
    for (let i = 0; i <= 72; i++) {
      const x = -R + i
      s[i ? 'lineTo' : 'moveTo'](x, -tepiLaut(x) - geser)
    }
    s.lineTo(R, R)
    s.lineTo(-R, R)
    return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2)
  }
  const [buih, biru, dalam] = [polos(laut(0.55), '#ffffff'), polos(laut(0), '#7ccbee'), polos(laut(-6), '#5cb6e4')]
  ;[buih.position.y, biru.position.y, dalam.position.y] = [A + 0.01, A + 0.03, A + 0.05]
  grup.add(
    polos(new THREE.CylinderGeometry(R, R, 60, 64, 1, true).translate(0, A + 28, 0), '#c9e8fb', THREE.BackSide),
    polos(new THREE.CircleGeometry(R, 72).rotateX(-Math.PI / 2).translate(0, A - 0.02, 0), PASIR),
    buih, biru, dalam,
  )
  const awan = buatBanyak([[bola(1, 0, 0, 0, 1.5, 0.72, 0.8), '#ffffff'], [bola(0.72, 1.25, -0.12, 0, 1.2, 0.7, 0.8), '#ffffff'], [bola(0.66, -1.3, -0.16, 0, 1.2, 0.66, 0.8), '#ffffff']], 9)
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35
    taruh(awan, i, v3(Math.cos(a) * (R - 5), 10 + acak(i) * 7, Math.sin(a) * (R - 5)), 1.7 + acak(i + 20) * 1.3)
  }
  // Riak kecil di laut, supaya airnya tidak datar.
  const riak = new THREE.InstancedMesh(new THREE.TorusGeometry(0.9, 0.06, 6, 20, 2.2).rotateZ(0.47).scale(1, 0.4, 1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 16)
  riak.frustumCulled = false
  grup.add(awan, riak)
  const letak = (m: THREE.Object3D, x: number, z: number, s = 1, putar = 0, y = A) => {
    m.position.set(x, y, z)
    m.scale.setScalar(s)
    m.rotation.y = putar
    grup.add(m)
    return m
  }
  ;([[-19, 4, 1.7, 0.4], [-22, 9, 1.4, 2.6], [-16.5, 13, 1.5, 1.2], [20.5, -4, 1.6, 2.9], [22, 12, 1.5, 3.6], [15, 15.5, 1.6, 4.2], [-9, 19, 1.3, 1]] as const).forEach(([x, z, s, p]) => letak(buatKelapa(5), x, z, s, p))
  letak(buatRumah(2.2, 1.4, '#f0785f'), -24, 1, 2, Math.PI / 2)
  letak(buatRumah(2.2, 1.6, '#4fa8d8'), 25, 5, 2, -Math.PI / 2)
  letak(buatRumah(2.2, 1.3, '#f2b04a'), -20, 18, 2, Math.PI * 0.75)
  grup.add(gambar(Array.from({ length: 16 }, (_, i): Bagian => [bola(0.24 + acak(i) * 0.3, (acak(i + 3) - 0.5) * 46, A + 0.05, -7 + acak(i + 7) * 26, 1.3, 0.6, 1), i % 3 ? '#d8c9a6' : '#c2b594'])))

  // ---------- Sarang dan anak penyu
  letak(buatSarang(), 4.6, 6.2, 1.25)
  letak(buatSarang(), -11.4, 7.4, 1.05)
  const tukik = [0, 1, 2].map((i) => {
    const t = buatTukik()
    letak(t.grup, 3.2 - i * 1.5, 3.8 + i * 0.9, 1.15, 2.7 + i * 0.35)
    return t
  })

  // ---------- Robot yang berhenti
  const robot = buatRobot()
  robot.grup.position.set(0, A, -2)
  robot.grup.scale.setScalar(SR)
  for (const p of [robot.badan, robot.kulit]) p.warnai(CAT_PUDAR)
  robot.lengan.forEach((l, i) => (l.rotation.z = (i ? 1 : -1) * 0.1))
  grup.add(robot.grup, gambar([[bola(3.1, 0, A, -2, 1, 0.16, 0.8), '#ecd4a2']]))

  // ---------- Kotak aki yang terbuka, enam selnya kosong
  const sel = Array.from({ length: 6 }, (_, i) => {
    const m = buatPolos([balok(0.34, 1.05, 0.12, -1.65 + i * 0.66, 0.86, 0.93, 0.05)], GELAP)
    return m
  })
  const kotak = new THREE.Group()
  kotak.add(
    gambar([
      [balok(4.4, 1.7, 1.8, 0, 0.85, 0, 0.16), '#5b8def'],
      [balok(4.1, 1.24, 0.1, 0, 0.86, 0.88, 0.06), KERTAS],
      [balok(4.5, 0.2, 1.9, 0, 2.35, -1.05, 0.08).rotateX(-0.25), '#5b8def'],
      ...Array.from({ length: 6 }, (_, i): Bagian => [cakram(0.2, 0.2).translate(-1.65 + i * 0.66, 1.78, 0.1), KERTAS]),
      [cakram(0.17, 0.42).translate(-1.75, 1.86, -0.5), GELAP],
      [cakram(0.17, 0.42).translate(1.75, 1.86, -0.5), MERAH],
    ]),
    ...sel.map((s) => s.mesh),
  )
  kotak.position.copy(AKI)
  kotak.rotation.y = 0.18
  const kabelAki = [v3(AKI.x + 1.7, A + 2.05, AKI.z - 0.8), v3(-3.9, A + 0.7, 0.2), v3(-2.6, A + 0.4, -1.4), v3(-1.7, A + 3.6, -2.6)]
  grup.add(kotak, gambar([kawat(kabelAki, 0.09, MERAH), kawat(kabelAki.map((p) => p.clone().add(v3(-0.25, -0.06, 0.3))), 0.09, GELAP)]))

  // ---------- Tambak garam
  const tambak = new THREE.Group()
  const air = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => {
    const m = polos(new THREE.PlaneGeometry(PETAK, PETAK).rotateX(-Math.PI / 2).translate(x * 2, 0.24, z * 2), ['#a9dbe8', '#bfe6ea', '#d8f0ee', '#a9dbe8'][i])
    tambak.add(m)
    return m
  })
  const gunung = (x: number, z: number, s: number): Bagian => [new THREE.ConeGeometry(0.75 * s, 0.95 * s, 20).translate(x, 0.24 + 0.46 * s, z), '#ffffff']
  tambak.add(gambar([
    ...[-3.95, 0, 3.95].flatMap((p): Bagian[] => [[balok(8.4, 0.5, 0.5, 0, 0.2, p, 0.14), KAYU], [balok(0.5, 0.5, 8.4, p, 0.2, 0, 0.14), KAYU]]),
    gunung(-2.7, 2.6, 1), gunung(-1.3, 1.5, 0.8), gunung(-1.6, 3, 0.7), gunung(-4.9, 0.4, 1.2), gunung(-5, 2.1, 0.9),
  ]))
  const petani = buatWarga('#4fb48c')
  petani.position.set(3.9, 0.45, -0.4)
  petani.scale.setScalar(1.35)
  petani.rotation.y = -0.7
  const [na, cl] = [buatIon('#8f6be0', 1, 7, 0.26), buatIon('#57b36a', -1, 7, 0.32)]
  tambak.add(petani, na, cl)
  tambak.position.copy(TAMBAK)

  // ---------- Perahu besi yang ditarik ke pasir, dengan balok seng di lambungnya
  const perahu = new THREE.Group()
  const bentuk = (w: number, l: number) => new THREE.Shape().moveTo(-l, -w).lineTo(l * 0.45, -w).quadraticCurveTo(l * 0.9, -w * 0.7, l * 1.22, 0).quadraticCurveTo(l * 0.9, w * 0.7, l * 0.45, w).lineTo(-l, w).lineTo(-l, -w)
  const lambung = (w: number, l: number, h: number, y: number) => new THREE.ExtrudeGeometry(bentuk(w, l), { depth: h, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2).translate(0, y, 0)
  const seng = buatPolos([-2.6, -0.4, 1.8].map((x) => balok(1.15, 0.62, 0.34, x, 1.35, 1.62, 0.16)), WARNA_LOGAM.Zn)
  perahu.add(
    gambar([
      [lambung(1.25, 3.6, 0.6, 0.2), '#e0594a'],
      [lambung(1.5, 3.9, 1.3, 0.8), '#6f86b8'],
      [lambung(1.66, 4.1, 0.24, 2.1), KERTAS],
      [balok(2.5, 1.5, 1.9, -1.5, 3, 0, 0.16), KERTAS],
      [balok(2.9, 0.2, 2.2, -1.5, 3.84, 0, 0.08), '#e0594a'],
      ...[-2.2, -0.9].map((x): Bagian => [balok(0.8, 0.62, 0.1, x, 3.15, 0.94, 0.08), '#a9dcf5']),
      [cakram(0.08, 2.4).translate(1.3, 3.4, 0), KAYU],
      [new THREE.TorusGeometry(0.4, 0.12, 10, 24).translate(2.6, 1.75, 1.5), MERAH],
      ...[-2.6, 1.8].map((x): Bagian => [balok(0.4, 0.7, 3.4, x, 0.2, 0, 0.1), KAYU]),
      // Lubang-lubang kecil di seng yang sudah keropos.
      ...Array.from({ length: 15 }, (_, i): Bagian => [bola(0.09, [-2.6, -0.4, 1.8][i % 3] + (acak(i) - 0.5) * 0.9, 1.35 + (acak(i + 4) - 0.5) * 0.44, 1.79, 1, 1, 0.4), GELAP]),
    ]),
    seng.mesh,
  )
  perahu.position.copy(PERAHU)
  perahu.rotation.y = 0.12

  // ---------- Panel surya dan kabelnya
  const panel = new THREE.Group()
  const lembar = new THREE.Group()
  lembar.add(gambar([[balok(5, 3.2, 0.2, 0, 0, 0, 0.06), KERTAS], ...Array.from({ length: 12 }, (_, i): Bagian => [balok(1.1, 0.88, 0.08, -1.75 + (i % 4) * 1.17, 0.98 - Math.floor(i / 4) * 0.98, 0.11, 0.04), i % 2 ? '#2f63b8' : '#3a74cf'])]))
  lembar.position.set(0, 3.3, 0)
  lembar.rotation.x = -NAKSIR
  const jalur = [v3(0.3, 2.6, -0.4), v3(0.5, 0.5, 0.6), v3(-1.8, 0.14, 2.2), v3(-4.6, 0.14, 2.9), v3(-7.2, 0.14, 2.6)]
  const listrik = buatAliran(jalur, buatElektron(9, 0.24))
  const cahaya = buatBanyak([[cakram(0.08, 1.1), KUNING]], 9)
  panel.add(gambar([[cakram(0.17, 3.2).translate(0, 1.6, -0.3), GELAP], [balok(1.9, 0.26, 1.5, 0, 0.13, -0.3, 0.08), KERTAS], kawat(jalur, 0.08, TEMBAGA)]), lembar, listrik.mesh, cahaya)
  panel.position.copy(PANEL)
  grup.add(tambak, perahu, panel)

  let [kedip, tua, tenaga, larut, keropos, sinar] = [0, 0, 0, 0, 0, 0]
  let lama = 0
  const susun = (waktu: number) => {
    const dt = clamp(waktu - lama, 0, 0.1)
    lama = waktu
    buih.position.z = 0.35 * Math.sin(waktu * 0.9)
    biru.position.z = 0.16 * Math.sin(waktu * 0.9 - 0.4)
    for (let i = 0; i < 16; i++) {
      const u = (waktu * 0.12 + acak(i)) % 1
      taruh(riak, i, v3((acak(i + 11) - 0.5) * 50, A + 0.14, -14 - acak(i + 31) * 14), 0.9 * Math.sin(u * Math.PI) + 0.01)
    }
    tukik.forEach((t, i) => t.jalan(waktu * 5 + i))
    // Lampunya berkedip lemah, lalu padam lagi.
    robot.mata(kedip ? Math.max(0, Math.sin(kedip * 34)) * 0.7 * (1 - kedip) : 0)
    robot.daya(kedip ? 0.8 * (1 - kedip) : 0)
    robot.kepala.rotation.x = 0.26 - 0.2 * Math.sin(kedip * Math.PI)
    robot.karat(0.72 + 0.28 * Math.sin(tua * Math.PI))
    sel.forEach((s, i) => s.campur('#c3cadb', MERAH, tenaga ? Math.max(0, Math.sin(tenaga * 26 - i * 0.9)) * (1 - tenaga) : 0))
    // Ion di air tambak melayang naik supaya terlihat.
    const naik = lunak(clamp(Math.min(larut * 5, (1 - larut) * 5), 0, 1))
    na.visible = cl.visible = naik > 0.01
    if (naik) for (let i = 0; i < 7; i++) {
      const gerak = (n: number) => v3(-3.3 + acak(n) * 2.7 + 4 * (n % 2), 0.4 + naik * (0.7 + acak(n + 5) * 1.5) + 0.12 * Math.sin(waktu * 2 + n), 0.8 + acak(n + 9) * 2.6 - 4 * (n % 3 === 1 ? 1 : 0))
      taruh(na, i, gerak(i), naik)
      taruh(cl, i, gerak(i + 40), naik)
    }
    air.forEach((m, i) => (m.position.y = 0.02 * Math.sin(waktu * 1.6 + i)))
    seng.campur(WARNA_LOGAM.Zn, KUNING, 0.7 * Math.sin(keropos * Math.PI))
    // Cahaya datang tegak lurus ke panel, lalu elektronnya berjalan di kabel.
    listrik.jalan(dt, 2.4, clamp(Math.min(sinar * 4, (1 - sinar) * 6), 0, 1))
    const s = clamp(Math.min(sinar * 6, (1 - sinar) * 6), 0, 1)
    cahaya.visible = s > 0.01
    if (cahaya.visible) for (let i = 0; i < 9; i++) {
      const u = (sinar * 3 + i / 9) % 1
      taruh(cahaya, i, v3(-1.8 + (i % 3) * 1.8, 3.6 + (1 - u) * 3.4 + (i > 2 ? 0.4 : 0), 0.2 + (Math.floor(i / 3) - 1) * 0.8), s * clamp(u * 6, 0, 1))
    }
  }
  susun(0)

  // Titik pandangnya harus kurang dari 13 satuan dari tepi bendanya.
  const sasaran: Sasaran[] = [
    { id: 'robot', di: v3(0, A + 4.9 * SR, -0.8), r: 1.7, dari: v3(0.8, A + 7.6, 11.6), peraga: (u) => (kedip = u) },
    { id: 'karat', di: v3(0, A + 0.9 * SR, -1.2), r: 1.4, dari: v3(-1.6, A + 3.4, 9.6), peraga: (u) => (tua = u) },
    { id: 'baterai', di: v3(AKI.x, A + 1.2, AKI.z + 0.9), r: 1.8, dari: v3(AKI.x + 0.9, A + 4.2, AKI.z + 10.6), peraga: (u) => (tenaga = u) },
    { id: 'tambak', di: v3(TAMBAK.x - 1, A + 0.6, TAMBAK.z + 1.4), r: 2.8, dari: v3(TAMBAK.x - 3.4, A + 7.4, TAMBAK.z + 13), peraga: (u) => (larut = u) },
    { id: 'perahu', di: v3(PERAHU.x - 0.2, A + 1.5, PERAHU.z + 1.7), r: 2.2, dari: v3(PERAHU.x + 1.6, A + 4.4, PERAHU.z + 13.4), peraga: (u) => (keropos = u) },
    { id: 'panel', di: v3(PANEL.x, A + 3.4, PANEL.z), r: 2.2, dari: v3(PANEL.x - 1.6, A + 6.4, PANEL.z + 12.4), peraga: (u) => (sinar = u) },
  ]
  return {
    grup,
    kabut: [36, 96],
    label: [],
    terapkan() {},
    detak: (_dt, waktu) => susun(waktu),
    terbang: {
      awal: v3(0.6, 3.4, 26),
      laju: 9,
      halang: 0.01,
      luar: R - 7,
      sasaran,
      batas(q) {
        q.y = clamp(q.y, A + 1.6, 13)
        // Tidak menembus robot, perahu, aki, dan panelnya.
        for (const [x, z, r, atas] of [[0, -2, 4.4, A + 10.4], [PERAHU.x, PERAHU.z, 5.6, A + 5], [AKI.x, AKI.z, 3.6, A + 3.4], [PANEL.x, PANEL.z, 4.2, A + 5.4]] as const) {
          const d = Math.hypot(q.x - x, q.z - z)
          if (q.y < atas && d < r) [q.x, q.z] = [x + ((q.x - x) / (d || 1)) * r, z + ((q.z - z) / (d || 1)) * r]
        }
      },
    },
  }
}
