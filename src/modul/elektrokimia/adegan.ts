import * as THREE from 'three'
import { BIRU, MERAH, buatBohlam } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { bola, cakram, gambar, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak } from '../bentuk-molekul/benda.ts'
import { lilitan } from '../induksi-magnet/benda.ts'
import { tulis } from '../kendali.tsx'
import { buatPanah } from '../medan-listrik/benda.ts'
import { buatKejar } from '../metabolisme/adegan.ts'
import { taruh } from '../metabolisme/benda.ts'
import { rangkaAdegan } from '../rangka.ts'
import { buatJamJarum } from '../relativitas/benda.ts'
import { cetak, naik } from '../sintesis-protein/benda.ts'
import { buatJam } from '../termodinamika/benda.ts'
import { ANION, GELAP, KALIUM, KARAT, KARBON, KERTAS, KLORIN, TEMBAGA, WARNA_ION, WARNA_LARUTAN, WARNA_LOGAM, acak, balok, bentukPaku, buatAliran, buatAtom, buatDua, buatElektron, buatEndapan, buatGelas, buatGelembung, buatIon, buatJembatan, buatMeter, buatPolos, buatSakelar, buatSendok, buatSumber, buatTabung, kawat, type Kotak3 } from './benda.ts'
import { LOGAM, WADAH, hasilWadah, karat, massa, mendesak, muatan, pasangan, tetap, volt, type Logam, type Tabung, type Wadah } from './hitung.ts'

const { clamp, lerp } = THREE.MathUtils
const h0 = v3(0, 0)
const kecil = (s: string) => s.toLowerCase()
/** Partikel yang terus berjalan dari `a` ke `b`, memudar di kedua ujungnya. */
export function arus(mesh: THREE.InstancedMesh, a: THREE.Vector3[], b: THREE.Vector3[], waktu: number, tampak: number, laju = 0.16) {
  const n = mesh.count
  mesh.visible = tampak > 0.02
  if (!mesh.visible) return
  for (let i = 0; i < n; i++) {
    const u = (waktu * laju + (i + 0.35) / n) % 1
    taruh(mesh, i, h0.lerpVectors(a[i % a.length], b[i % b.length], u), tampak * clamp(Math.min(u, 1 - u) * 9, 0, 1))
  }
}

// ================================================================ 1. Redoks
/** Baris tempat satu atom logam bertemu satu ion. `s`: sisi datangnya ion. */
const PASANG = [[1, -1.3], [-1, -0.78], [1, -0.26], [-1, 0.24]] as const
function adeganRedoks(): Adegan {
  const grup = new THREE.Group()
  const gelas = buatGelas(2.15, 3.95)
  gelas.grup.position.y = -2.75
  const lempeng = buatPolos([balok(1.4, 3.9, 0.34)], WARNA_LOGAM.Zn)
  lempeng.mesh.position.y = 0.35
  const isi = ['Zn', 'Cu', 'Ag'] as const
  const ion: Record<string, THREE.InstancedMesh> = Object.fromEntries(isi.map((m) => [m, buatIon(WARNA_ION[m], 1, 8, 0.24)]))
  const atom: Record<string, THREE.InstancedMesh> = Object.fromEntries(isi.map((m) => [m, buatAtom(WARNA_LOGAM[m], 8, 0.24)]))
  const lapis: Record<string, ReturnType<typeof buatEndapan>> = Object.fromEntries((['Cu', 'Ag'] as const).map((m) => [m, buatEndapan(90, 1.4, 2.15, 0.34, WARNA_LOGAM[m], 0.1)]))
  for (const m of Object.values(lapis)) m.mesh.position.y = -0.48
  const e = buatElektron(8, 0.13)
  const sisa = buatIon(ANION, -1, 4, 0.2)
  grup.add(gambar([[balok(5.2, 0.16, 0.26, 0, 2.28, 0), '#d99a5b']]), gelas.grup, lempeng.mesh, e, sisa, ...Object.values(ion), ...Object.values(atom), ...Object.values(lapis).map((l) => l.mesh))
  let [logam, larutan]: [Logam, Logam] = ['Zn', 'Cu']
  const [zn, cu] = [v3(0, 0), v3(0, 0)]
  return rangkaAdegan([7.2, 6, -0.1], [0.14, -0.12], grup, 3, (t, waktu) => {
    const jalan = mendesak(logam, larutan)
    // Ion 2+ mengambil dua elektron sekaligus. Ion perak hanya satu, jadi datangnya berdua.
    const [per, elek] = LOGAM[larutan].n === 1 ? [2, 1] : [1, 2]
    for (const m of isi) {
      ion[m].visible = m === larutan || (jalan && m === logam)
      atom[m].visible = m === logam || (jalan && m === larutan)
    }
    for (const m of ['Cu', 'Ag'] as const) {
      lapis[m].mesh.visible = jalan && m === larutan
      if (lapis[m].mesh.visible) lapis[m].atur(naik(t, 0.9, 3))
    }
    PASANG.forEach(([s, y], k) => {
      const a = 0.15 + k * 0.42
      const [datang, lompat, pergi] = jalan ? [naik(t, a, a + 0.6), naik(t, a + 0.6, a + 0.95), naik(t, a + 0.95, a + 1.5)] : [0, 0, 0]
      const ayun = Math.sin(waktu * 1.3 + k * 1.7)
      zn.set(-s * 0.32, y, 0.26)
      zn.lerp(h0.set(-s * 1.5, y - 0.15 + ayun * 0.1, 0.75), pergi)
      const jadi = naik(lompat, 0.05, 0.4)
      taruh(atom[logam], k, zn, 1 - jadi)
      if (jalan) taruh(ion[logam], k, zn, jadi)
      for (let j = 0; j < 2; j++) {
        const i = k * 2 + j
        cu.set(s * (1.5 + j * 0.1) - ayun * 0.06, y + 0.2 - j * 0.42 + ayun * 0.1, 0.7 + j * 0.35)
        cu.lerp(h0.set(s * (0.2 + j * 0.42), y, 0.3), datang)
        const ada = j < per ? 1 : 0
        const menetap = naik(lompat, 0.75, 1)
        taruh(ion[larutan], i, cu, ada * (1 - menetap))
        if (jalan) taruh(atom[larutan], i, cu, ada * menetap)
        // Dua elektron dari satu atom logam.
        const tuju = h0.set(s * (0.2 + (elek === 1 ? j * 0.42 : 0)), y, 0.3)
        tuju.lerp(zn, 1 - lompat)
        tuju.y += (j ? -0.16 : 0.16) + Math.sin(lompat * Math.PI) * (j ? -0.05 : 0.18)
        tuju.z += 0.3 + Math.sin(lompat * Math.PI) * 0.35
        taruh(e, i, tuju, jalan ? naik(datang, 0.6, 0.95) * (1 - naik(lompat, 0.9, 1)) : 0)
      }
    })
    for (let i = 0; i < 4; i++) taruh(sisa, i, h0.set((i % 2 ? 1 : -1) * (1.15 + 0.35 * acak(i)), -2.15 + 0.5 * i + Math.sin(waktu + i * 2) * 0.12, -0.7 + 0.2 * i))
    gelas.warnai(WARNA_LARUTAN[larutan], WARNA_LARUTAN[logam], jalan ? naik(t, 0.5, 3) * 0.92 : 0)
    lempeng.mesh.scale.x = jalan ? 1 - 0.1 * naik(t, 0.6, 3) : 1
    const [nl, ni] = [LOGAM[logam].nama, LOGAM[larutan].nama]
    const label: Label[] = [{ teks: `Lempeng ${kecil(nl)}`, di: v3(0.6, 1.75, 0.2), ke: [84, -4] }]
    if (!jalan) label.push({ teks: `Ion ${LOGAM[larutan].ion}`, di: v3(1.5, -1.1, 0.75), ke: [44, 34] }, ...(t > 0.6 ? [{ teks: 'Tidak bereaksi', di: v3(0, -0.5, 0.2), ke: [-104, -86] } satisfies Label] : []))
    else if (t < 0.7) label.push({ teks: `Ion ${LOGAM[larutan].ion}`, di: v3(lerp(1.5, 0.3, naik(t, 0.15, 0.75)), -1.1, 0.8), ke: [66, 40] })
    else if (t < 1.35) label.push({ teks: 'Dua elektron pindah', di: v3(0, -1.2, 0.8), ke: [96, 40] }, { teks: `Atom ${kecil(nl)}`, di: v3(-0.35, -1.3, 0.5), ke: [-92, 34] })
    else label.push({ teks: `${ni} mengendap`, di: v3(0.35, -1.25, 0.4), ke: [104, 34] }, { teks: `Ion ${LOGAM[logam].ion} larut`, di: v3(lerp(-0.35, -1.5, naik(t, 1.1, 1.65)), -1.4, 0.8), ke: [-52, 42] })
    if (!jalan || t < 0.7) label.push({ teks: larutan === 'Ag' ? 'NO₃⁻' : 'SO₄²⁻', di: v3(-1.3, -2.15, -0.7), ke: [-46, 12] })
    return label
  }, (a) => {
    if (a.logam) logam = a.logam as Logam
    if (a.larutan) larutan = a.larutan as Logam
    lempeng.warnai(WARNA_LOGAM[logam])
  })
}

// ================================================================ 2. Sel Volta
/** Letak gelas, dasar gelas, dan tinggi kabel. */
const [XG, YG, YK] = [2.25, -3.05, 2.35]
function adeganVolta(): Adegan {
  const grup = new THREE.Group()
  const gelas = [-1, 1].map((s) => {
    const g = buatGelas(1.5, 2.5, s < 0 ? WARNA_LARUTAN.Zn : WARNA_LARUTAN.Cu)
    g.grup.position.set(s * XG, YG, 0)
    return g
  })
  const lempeng = (['Zn', 'Cu'] as const).map((m, i) => {
    const p = buatPolos([balok(0.62, 2.9, 0.3)], WARNA_LOGAM[m])
    p.mesh.position.set((i ? 1 : -1) * (XG + 0.55), -0.9, 0)
    return p.mesh
  })
  const lapis = buatEndapan(46, 0.62, 1.2, 0.3, TEMBAGA, 0.1)
  lapis.mesh.position.set(XG + 0.55, -1.65, 0)
  const X = XG + 0.55
  const kiri = [v3(-X, 0.5), v3(-X, YK - 0.4), v3(-X + 0.3, YK), v3(-1.95, YK)]
  const kanan = [v3(0.1, YK + 0.02), v3(X - 0.3, YK), v3(X, YK - 0.4), v3(X, 0.5)]
  const sakelar = buatSakelar()
  sakelar.grup.position.set(-1.5, YK, 0)
  const bohlam = buatBohlam()
  bohlam.grup.position.set(0, YK + 0.06, 0)
  bohlam.grup.scale.setScalar(1.25)
  const jembatan = buatJembatan(1.32, 0.85, 0.85)
  const elektron = buatAliran([v3(-X, 0.5, 0.12), v3(-X, YK - 0.4, 0.12), v3(-X + 0.3, YK + 0.02, 0.12), v3(-1.5, YK + 0.06, 0.2), v3(0, YK + 0.1, 0.2), v3(X - 0.3, YK + 0.02, 0.12), v3(X, YK - 0.4, 0.12), v3(X, 0.5, 0.12)], buatElektron(17, 0.14))
  const [zn, cu, no, k] = [buatIon(WARNA_ION.Zn, 1, 4, 0.2), buatIon(WARNA_ION.Cu, 1, 4, 0.2), buatIon(ANION, -1, 3, 0.18), buatIon(KALIUM, 1, 3, 0.18)]
  const tumpuk = [buatIon(WARNA_ION.Zn, 1, 7, 0.2), buatIon(ANION, -1, 7, 0.2)]
  grup.add(...gelas.map((g) => g.grup), ...lempeng, lapis.mesh, gambar([kawat(kiri, 0.05, GELAP), kawat([v3(-1.05, YK), v3(-0.1, YK + 0.02)], 0.05, GELAP), kawat(kanan, 0.05, GELAP)]), sakelar.grup, bohlam.grup, jembatan.grup, elektron.mesh, zn, cu, no, k, ...tumpuk)
  let [ada, tutup] = [false, false]
  const [ka, ks, kj] = [buatKejar(6), buatKejar(12), buatKejar(5)]
  const jam = buatJam()
  return rangkaAdegan([9.2, 6.9, 0], [0.12, 0], grup, 3, (t, waktu) => {
    const dt = jam(waktu)
    const hidup = kj.ke(+(ada && tutup), waktu)
    const turun = ka.ke(+ada, waktu)
    sakelar.tutup(ks.ke(+tutup, waktu))
    jembatan.grup.position.set(0, lerp(1.2, -0.52, turun), 0)
    const sisa = 1 - 0.72 * naik(t, 2.2, 3)
    bohlam.nyalakan(hidup * sisa)
    elektron.jalan(dt, 1.5 * sisa, hidup)
    arus(zn, [v3(-X, -1.5, 0.35), v3(-X, -2, 0.35)], [v3(-XG + 0.35, -2.4, 0.6), v3(-XG - 0.1, -1.8, 0.9)], waktu, hidup)
    arus(cu, [v3(XG - 0.4, -2.45, 0.6), v3(XG - 0.2, -1.6, 0.9)], [v3(X, -2, 0.35), v3(X, -1.5, 0.35)], waktu, hidup * sisa)
    arus(no, [v3(-1.32, -1.4, 0.05)], [v3(-1.9, -2.5, 0.5), v3(-1.5, -2.55, 0.4)], waktu, hidup, 0.12)
    arus(k, [v3(1.32, -1.4, 0.05)], [v3(1.9, -2.5, 0.5), v3(1.5, -2.55, 0.4)], waktu, hidup, 0.12)
    const macet = tutup && !ada
    tumpuk.forEach((m, i) => {
      m.visible = macet
      for (let j = 0; j < 7; j++) taruh(m, j, h0.set((i ? 1 : -1) * XG + (acak(j + i * 9) - 0.5) * 1.9, -2.6 + 0.2 * j, 0.5 + 0.5 * acak(j + 20)), 1 + 0.05 * Math.sin(waktu * 4 + j))
    })
    const pakai = t / 3
    lempeng[0].scale.x = lerp(1, 0.28, pakai)
    lempeng[1].scale.x = lerp(1, 1.35, pakai)
    lapis.atur(naik(pakai, 0.02, 1))
    lapis.mesh.visible = pakai > 0.01
    gelas[1].warnai(WARNA_LARUTAN.Cu, WARNA_LARUTAN.Zn, pakai * 0.85)
    const label: Label[] = [
      { teks: 'Seng (−)', di: v3(-X, 0.2, 0.2), ke: [50, 6] },
      { teks: 'Tembaga (+)', di: v3(X, 0.2, 0.2), ke: [-60, 6] },
    ]
    if (macet) label.push({ teks: 'Kelebihan ion +', di: v3(-XG, -1.9, 0.8), ke: [0, 70] }, { teks: 'Kelebihan ion −', di: v3(XG, -1.9, 0.8), ke: [0, 70] })
    else label.push({ teks: hidup > 0.5 ? 'Zn²⁺ bertambah' : 'Larutan Zn²⁺', di: v3(-XG - 0.2, -2.1, 0.7), ke: [-6, 62] }, { teks: hidup > 0.5 ? 'Cu²⁺ berkurang' : 'Larutan Cu²⁺', di: v3(XG, -2.1, 0.7), ke: [6, 62] })
    if (macet) label.push({ teks: 'Tidak ada jalan untuk ion', di: v3(0, 2), ke: [0, 34] })
    else label.push(ada ? { teks: 'Jembatan garam', di: v3(0, 0.32, 0.2), ke: [0, 44] } : { teks: 'Jembatan garam dilepas', di: v3(0, 2, 0.2), ke: [0, 34] })
    if (hidup > 0.5) label.push({ teks: 'Elektron', di: v3(1.6, YK, 0.2), ke: [16, -34] })
    return label
  }, (a, langsung) => {
    if (a.jembatan !== undefined) ada = Boolean(a.jembatan)
    if (a.saklar !== undefined) tutup = Boolean(a.saklar)
    if (langsung) {
      ka.langsung(+ada)
      ks.langsung(+tutup)
      kj.langsung(+(ada && tutup))
    }
  }, () => (ada && tutup ? 3 : 0))
}

// ================================================================ 3. Potensial elektrode
/** Logam di tangga, dan sisi papan namanya. */
const ANAK: [Logam, 1 | -1][] = [['Mg', 1], ['Al', -1], ['Zn', 1], ['Fe', -1], ['Ni', 1], ['Pb', -1], ['H', 1], ['Cu', -1], ['Ag', 1]]
export const DI_TANGGA = ANAK.map(([m]) => m)
const yTangga = (m: Logam) => lerp(-3.05, 3.15, (LOGAM[m].E - LOGAM.Mg.E) / (LOGAM.Ag.E - LOGAM.Mg.E))
/** Tangga potensial: makin ke atas, makin mudah menerima elektron. */
export function buatTangga() {
  const grup = new THREE.Group()
  const papan = new Map<Logam, ReturnType<typeof buatPolos>>()
  grup.add(gambar([[balok(0.16, 6.75, 0.2, 0, 0.05, -0.05), GELAP]]))
  for (const [m, s] of ANAK) {
    const p = buatPolos([balok(1.86, 0.44, 0.16, s * 1.1, 0, 0, 0.07)], KERTAS)
    p.mesh.position.y = yTangga(m)
    const teks = cetak(`${m === 'H' ? 'H₂' : m} ${LOGAM[m].E > 0 ? '+' : ''}${tetap(LOGAM[m].E)}`, 0.3)
    teks.position.set(s * 1.1, 0, 0.1)
    p.mesh.add(teks)
    papan.set(m, p)
    grup.add(p.mesh)
  }
  const panah = buatPanah(MERAH, 0.075)
  const e = buatElektron(1, 0.17)
  grup.add(panah.grup, e)
  return {
    grup,
    y: yTangga,
    atur(anode: Logam, katode: Logam, waktu: number) {
      for (const [m, p] of papan) p.warnai(m === anode ? '#ffb7a6' : m === katode ? '#a9d8ff' : KERTAS)
      const [a, b] = [yTangga(anode), yTangga(katode)]
      panah.atur(v3(0, a, 0.24), v3(0, 1), b - a)
      const u = waktu ? (waktu * 0.45) % 1 : 0.5
      taruh(e, 0, h0.set(0, lerp(a, b, u), 0.5), b - a > 0.1 ? clamp(Math.min(u, 1 - u) * 8, 0, 1) : 0)
    },
  }
}
function adeganPotensial(): Adegan {
  const grup = new THREE.Group()
  const tangga = buatTangga()
  tangga.grup.position.x = 2.8
  const [XA, XB] = [-3.65, -1.35]
  const sel = [XA, XB].map((x) => {
    const g = buatGelas(0.98, 1.9)
    g.grup.position.set(x, -2.55, 0)
    const p = buatPolos([balok(0.46, 2.3, 0.24)], WARNA_LOGAM.Zn)
    p.mesh.position.set(x + (x === XA ? -0.3 : 0.3), -0.85, 0)
    const b = buatGelembung(12, { x: [x - 0.2, x + 0.2], y: [-2.2, -1.1], z: [0.2, 0.5] }, 0.07)
    grup.add(g.grup, p.mesh, b.mesh)
    return { g, p, b }
  })
  const jembatan = buatJembatan(0.72, 0.62, 0.72, 0.14)
  jembatan.grup.position.set((XA + XB) / 2, -0.62, 0)
  const meter = buatMeter(2.1, 1.05)
  meter.grup.position.set((XA + XB) / 2, 1.65, 0)
  const [K, N] = [XA - 0.3, XB + 0.3]
  const jalur = (z: number) => [v3(K, 0.2, z), v3(K, 1.2, z), v3(K + 0.25, 1.6, z), v3(-3.5, 1.65, z)]
  const jalur2 = (z: number) => [v3(-1.5, 1.65, z), v3(N - 0.25, 1.6, z), v3(N, 1.2, z), v3(N, 0.2, z)]
  const aliran = [buatAliran(jalur(0.1), buatElektron(5, 0.12)), buatAliran(jalur2(0.1), buatElektron(5, 0.12))]
  grup.add(tangga.grup, jembatan.grup, meter.grup, gambar([kawat(jalur(0), 0.045, GELAP), kawat(jalur2(0), 0.045, GELAP)]), ...aliran.map((a) => a.mesh))
  let [a, b]: [Logam, Logam] = ['Zn', 'Cu']
  const jam = buatJam()
  return rangkaAdegan([10, 7, 0], [0.07, 0], grup, 0, (_, waktu) => {
    const dt = jam(waktu)
    const p = pasangan(a, b)
    const arah = p.E ? (p.anode === a ? 1 : -1) : 0
    ;[a, b].forEach((m, i) => {
      sel[i].p.warnai(WARNA_LOGAM[m])
      sel[i].g.warnai(WARNA_LARUTAN[m])
      sel[i].b.atur(m === 'H' ? 1 : 0, waktu)
    })
    aliran.forEach((x) => x.jalan(dt, arah * (0.5 + p.E * 0.5), arah ? 1 : 0))
    meter.baca(volt(p.E))
    tangga.atur(p.anode, p.katode, waktu)
    const nama = (m: Logam) => (m === 'H' ? 'H₂' : m)
    const label: Label[] = [a, b].map((m, i) => ({ teks: arah ? `${nama(m)}, ${m === p.anode ? 'anode' : 'katode'}` : nama(m), di: v3(i ? XB : XA, -2.2, 1), ke: [i ? 6 : -6, 40] }))
    if (p.E) label.push({ teks: `Jaraknya ${volt(p.E)}`, di: v3(2.8, tangga.y(p.anode), 0.3), ke: [ANAK.find(([m]) => m === p.anode)![1] * -84, p.anode === 'Mg' ? -26 : 0] })
    return label
  }, (x) => {
    if (x.a) a = x.a as Logam
    if (x.b) b = x.b as Logam
  })
}

// ================================================================ 4. Baterai
type Sel = { grup: THREE.Group; atur: (t: number, waktu: number, dt: number) => Label[] }
/** Cincin tebal yang bagian depannya terbuka. */
const cincinBuka = (r0: number, r1: number, tinggi: number, buka = 0.95) => {
  const [a0, a1] = [-Math.PI / 2 + buka, (Math.PI * 3) / 2 - buka]
  const s = new THREE.Shape()
  s.absarc(0, 0, r1, a0, a1, false)
  s.absarc(0, 0, r0, a1, a0, true)
  s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: tinggi, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(0, -tinggi / 2, 0)
}
export function buatKering(): Sel {
  const grup = new THREE.Group()
  const X = -1.45
  // Seng yang makin tipis: enam tebal, ditampilkan satu per satu.
  const seng = Array.from({ length: 6 }, (_, i) => gambar([[cincinBuka(1.0 + i * 0.045, 1.28, 3.5), WARNA_LOGAM.Zn]]))
  const badan = gambar([
    [cincinBuka(1.29, 1.42, 3.3), '#f2a03d'],
    [cincinBuka(0.32, 0.99, 3.1), '#3b3f4e'],
    [cakram(0.3, 3.5).translate(0, 0.15, 0), '#6b7288'],
    [cakram(1.36, 0.16).translate(0, 1.8, 0), KERTAS],
    [cakram(0.42, 0.26).translate(0, 1.99, 0), '#cdd6e6'],
    [cakram(1.34, 0.16).translate(0, -1.82, 0), WARNA_LOGAM.Zn],
  ])
  const isi = new THREE.Group()
  isi.add(badan, ...seng)
  isi.position.x = X
  isi.rotation.y = 0
  const ion = buatIon(WARNA_ION.Zn, 1, 6, 0.17)
  const jalur = (z: number) => [v3(X, -1.95, z), v3(X + 0.4, -2.5, z), v3(1.6, -2.55, z), v3(2.5, -2.1, z), v3(2.6, -0.9, z), v3(2.6, 1.4, z), v3(2.3, 2.35, z), v3(0.6, 2.6, z), v3(X + 0.2, 2.55, z), v3(X, 2.15, z)]
  const aliran = buatAliran(jalur(0.1), buatElektron(20, 0.14))
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(1.7)
  bohlam.grup.position.set(2.62, 0.1, 0.1)
  grup.add(isi, ion, gambar([kawat(jalur(0), 0.05, GELAP)]), aliran.mesh, bohlam.grup)
  return {
    grup,
    atur(t, waktu, dt) {
      const pakai = t / 3
      const hidup = 1 - naik(t, 2.5, 3)
      seng.forEach((m, i) => (m.visible = i === Math.min(5, Math.floor(pakai * 5.99))))
      bohlam.nyalakan(hidup)
      aliran.jalan(dt, 1.3 * hidup, clamp(hidup * 1.4, 0, 1))
      arus(ion, [v3(X - 1.02, 0.9, 0.75), v3(X + 1.02, -0.2, 0.75), v3(X - 1.02, -1.1, 0.75)], [v3(X - 0.5, 0.6, 0.62), v3(X + 0.5, -0.5, 0.62), v3(X - 0.5, -0.8, 0.62)], waktu, hidup)
      return [
        { teks: pakai > 0.7 ? 'Seng menipis (−)' : 'Kaleng seng (−)', di: v3(X - 1.05, 0.1, 0.8), ke: [-8, -92] },
        { teks: 'Batang karbon (+)', di: v3(X + 0.1, 1.1, 0.3), ke: [92, -34] },
        { teks: 'Pasta MnO₂', di: v3(X + 0.6, -0.5, 0.5), ke: [82, 10] },
        ...(hidup > 0.4 ? [{ teks: 'Elektron', di: v3(2.6, -1.5, 0.1), ke: [-54, 12] } satisfies Label] : [{ teks: 'Habis', di: v3(2.62, 0.6, 0.1), ke: [-50, -10] } satisfies Label]),
      ]
    },
  }
}
/** Terisi atau tidaknya baterai yang bisa diisi ulang: 0 penuh, 1 kosong. */
const kosong = (t: number) => (t <= 3 ? t / 3 : 2 - t / 3)
/** Beban di atas baterai: lampu saat dipakai, pengisi saat diisi. */
function buatBeban(y: number, x: number, bawah: number) {
  const grup = new THREE.Group()
  const jalur = (z: number) => [v3(-x, bawah, z), v3(-x, y - 0.5, z), v3(-x + 0.35, y, z), v3(0, y, z), v3(x - 0.35, y, z), v3(x, y - 0.5, z), v3(x, bawah, z)]
  const aliran = buatAliran(jalur(0.12), buatElektron(18, 0.13))
  const bohlam = buatBohlam()
  bohlam.grup.position.y = y + 0.05
  bohlam.grup.scale.setScalar(1.25)
  const isi = buatSumber(0.72)
  isi.position.y = y + 0.05
  grup.add(gambar([kawat(jalur(0), 0.05, GELAP)]), aliran.mesh, bohlam.grup, isi)
  return {
    grup,
    /** `arah` 1: elektron dari kiri ke kanan. */
    atur(t: number, dt: number, arah: number) {
      const diisi = t > 3.02
      const hidup = diisi ? 1 - naik(t, 5.7, 6) : 1 - naik(t, 2.6, 3)
      bohlam.grup.visible = !diisi
      isi.visible = diisi
      bohlam.nyalakan(hidup)
      aliran.jalan(dt, 1.4 * hidup * arah * (diisi ? -1 : 1), clamp(hidup * 1.5, 0, 1))
      return diisi
    },
  }
}
export function buatAki(): Sel {
  const grup = new THREE.Group()
  const [W, H] = [5.2, 3.1]
  const isi = new THREE.MeshBasicMaterial({ color: '#dff0a8', transparent: true, opacity: 0.42, depthWrite: false })
  const asam = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 2.45, 1.5).translate(0, -1.35, 0), isi)
  const muka = new THREE.Mesh(new THREE.BoxGeometry(W, H, 1.7).translate(0, -1.1, 0), selaput('#eef6ff', 0.95, 0.08))
  ;[asam.renderOrder, muka.renderOrder] = [3, 4]
  const letak = [-1.8, -0.6, 0.6, 1.8]
  const pelat = gambar(letak.flatMap((x, i): Bagian[] => [[balok(0.36, 2.3, 1.1, x, -1.45, 0, 0.05), i % 2 ? '#8a5038' : WARNA_LOGAM.Pb], [balok(0.12, 0.7, 0.2, x, 0, 0, 0.03), i % 2 ? '#8a5038' : WARNA_LOGAM.Pb]]))
  const rangka = gambar([
    [balok(W + 0.16, 0.16, 1.86, 0, -2.68, 0), '#5b6b9a'],
    [balok(1.44, 0.16, 0.2, -1.2, 0.36, 0.2), WARNA_LOGAM.Pb],
    [balok(1.44, 0.16, 0.2, 1.2, 0.36, -0.2), '#8a5038'],
    [cakram(0.17, 0.4).translate(-1.8, 0.6, 0.1), KERTAS],
    [cakram(0.17, 0.4).translate(1.8, 0.6, -0.1), MERAH],
  ])
  const sulfat = letak.map((x) => {
    const s = buatEndapan(34, 0.36, 2.1, 1.1, '#ffffff', 0.1)
    s.mesh.position.set(x, -1.5, 0)
    return s
  })
  const beban = buatBeban(2.05, 1.8, 0.8)
  grup.add(rangka, pelat, ...sulfat.map((s) => s.mesh), asam, muka, beban.grup)
  return {
    grup,
    atur(t, _, dt) {
      const k = kosong(t)
      sulfat.forEach((s) => s.atur(k))
      isi.color.set('#cfe86a').lerp(new THREE.Color('#d9eef8'), k)
      const diisi = beban.atur(t, dt, 1)
      return [
        { teks: 'Timbal (−)', di: v3(-1.8, -0.9, 0.6), ke: [-28, -40] },
        { teks: 'PbO₂ (+)', di: v3(1.8, -0.9, 0.6), ke: [30, -40] },
        { teks: k > 0.35 ? 'Lapisan PbSO₄' : 'Asam sulfat', di: k > 0.35 ? v3(-0.6, -2.1, 0.6) : v3(0, -2.2, 0.75), ke: [4, 46] },
        { teks: k > 0.97 ? 'Kosong' : diisi ? 'Sedang diisi' : 'Sedang dipakai', di: v3(0, 2.4), ke: [84, -8] },
      ]
    },
  }
}
export const N_LITIUM = 10
export function buatLitium(): Sel {
  const grup = new THREE.Group()
  const lapis = [-2.35, -1.7, -1.05, -0.4, 0.25, 0.9]
  const X = 2.25
  grup.add(
    gambar(lapis.flatMap((y): Bagian[] => [[balok(1.9, 0.15, 1.1, -X, y, 0, 0.05), KARBON], [balok(1.9, 0.17, 1.1, X, y, 0, 0.05), '#f08a6c']])),
    gambar([[balok(0.18, 3.9, 1.3, -X - 1.12, -0.72, 0, 0.05), TEMBAGA], [balok(0.18, 3.9, 1.3, X + 1.12, -0.72, 0, 0.05), WARNA_LOGAM.Al]]),
    gambar(Array.from({ length: 8 }, (_, i): Bagian => [balok(0.13, 0.3, 1.2, 0, -2.4 + i * 0.48, 0, 0.04), '#b9c9ea'])),
  )
  const cair = new THREE.Mesh(new THREE.BoxGeometry(2 * X + 2, 3.7, 1.3).translate(0, -0.72, 0), new THREE.MeshBasicMaterial({ color: '#d6ecff', transparent: true, opacity: 0.32, depthWrite: false }))
  cair.renderOrder = 3
  const li = buatIon('#8a5cf0', 1, N_LITIUM, 0.21)
  const beban = buatBeban(2.15, X + 1.12, 1.15)
  grup.add(cair, li, beban.grup)
  return {
    grup,
    atur(t, waktu, dt) {
      const k = kosong(t)
      for (let i = 0; i < N_LITIUM; i++) {
        const baris = i % 5
        const y = (lapis[baris] + lapis[baris + 1]) / 2
        const x = i < 5 ? 0.45 : -0.35
        const u = naik(k, (i / N_LITIUM) * 0.72, (i / N_LITIUM) * 0.72 + 0.28)
        h0.set(lerp(-X + x, X + x, u), y + Math.sin(u * Math.PI) * 0.14 + 0.03 * Math.sin(waktu * 2 + i), 0.45)
        taruh(li, i, h0)
      }
      const diisi = beban.atur(t, dt, 1)
      return [
        { teks: 'Grafit', di: v3(-X, 0.9, 0.6), ke: [16, -28] },
        { teks: 'Oksida logam', di: v3(X, 0.9, 0.6), ke: [-20, -28] },
        { teks: diisi ? 'Ion Li⁺ pulang' : 'Ion Li⁺ berangkat', di: v3(k < 0.5 ? -X + 0.45 : X + 0.45, lapis[0] + 0.3, 0.6), ke: [k < 0.5 ? 60 : -60, 48] },
        { teks: k > 0.97 ? 'Kosong' : diisi ? 'Sedang diisi' : 'Sedang dipakai', di: v3(0, 2.5), ke: [84, -8] },
      ]
    },
  }
}
export function buatBahanBakar(): Sel {
  const grup = new THREE.Group()
  const selaputnya = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.5, 1.3).translate(0, -0.95, 0), new THREE.MeshBasicMaterial({ color: '#c9b3ff', transparent: true, opacity: 0.6, depthWrite: false }))
  selaputnya.renderOrder = 3
  grup.add(
    gambar([
      ...[-1, 1].flatMap((s): Bagian[] => [
        [balok(0.26, 3.6, 1.3, s * 0.5, -0.95, 0, 0.04), '#8b93a6'],
        [balok(0.2, 3.9, 1.5, s * 3.4, -0.95, 0, 0.05), s < 0 ? '#ffd3a6' : '#a9d8ff'],
        [balok(2.7, 0.18, 1.5, s * 2.05, -2.85, 0, 0.05), s < 0 ? '#ffd3a6' : '#a9d8ff'],
        [balok(1.9, 0.18, 1.5, s * 1.65, 0.95, 0, 0.05), s < 0 ? '#ffd3a6' : '#a9d8ff'],
      ]),
    ]),
    selaputnya,
  )
  const [h2, o2, hp, e] = [buatDua('#ffffff', 0.21, 2), buatDua(MERAH, 0.29, 1), buatIon(WARNA_ION.H, 1, 4, 0.19), buatElektron(4, 0.16)]
  const airnya = buatBanyak([[new THREE.SphereGeometry(0.3, 16, 11), MERAH], [new THREE.SphereGeometry(0.2, 14, 10).translate(-0.27, -0.2, 0), '#ffffff'], [new THREE.SphereGeometry(0.2, 14, 10).translate(0.27, -0.2, 0), '#ffffff']], 2)
  const jalur = [v3(-0.5, 0.85, 0.1), v3(-0.5, 1.6, 0.1), v3(-0.2, 2.0, 0.1), v3(0.2, 2.0, 0.1), v3(0.5, 1.6, 0.1), v3(0.5, 0.85, 0.1)]
  const kurva = new THREE.CatmullRomCurve3(jalur)
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(1.35)
  bohlam.grup.position.y = 2.06
  grup.add(gambar([kawat(jalur, 0.05, GELAP)]), h2, o2, hp, e, airnya, bohlam.grup)
  const Y4 = [0.1, -0.6, -1.3, -2.0]
  const [asal, p, q] = [v3(0, 0), v3(0, 0), v3(0, 0)]
  return {
    grup,
    atur(t, waktu) {
      const [datang, pecah] = [naik(t, 0, 0.8), naik(t, 0.8, 1.05)]
      const goyang = (i: number) => 0.06 * Math.sin(waktu * 2 + i * 2)
      for (let i = 0; i < 2; i++) taruh(h2, i, p.set(lerp(-2.9, -1.05, datang), lerp(0.4 - i * 0.7, i ? -1.65 : -0.25, datang) + goyang(i), 0.3), 1 - pecah)
      const datangO = naik(t, 0.9, 1.9)
      const gabung = naik(t, 2.35, 2.7)
      taruh(o2, 0, p.set(lerp(2.9, 1.25, datangO), lerp(0.3, -0.95, datangO) + goyang(5), 0.3), 1 - gabung)
      for (let i = 0; i < 4; i++) {
        asal.set(-1.0, Y4[i], 0.35)
        const lewat = naik(t, 1.15 + i * 0.08, 2.05 + i * 0.08)
        p.lerpVectors(asal, q.set(0.98, Y4[i], 0.35), lewat)
        p.lerp(q.set(1.5, i < 2 ? -0.45 : -1.55, 0.35), gabung)
        taruh(hp, i, p, pecah * (1 - gabung))
        const jalan = naik(t, 1.0 + i * 0.14, 1.75 + i * 0.14)
        if (jalan <= 0) p.lerpVectors(asal, q.set(-0.5, 0.85, 0.35), naik(t, 0.85, 1.05 + i * 0.1))
        else kurva.getPoint(jalan, p)
        const turun = naik(t, 1.75 + i * 0.14, 2.2 + i * 0.05)
        if (turun > 0) p.lerp(q.set(0.95, -0.55 - i * 0.28, 0.6), turun)
        taruh(e, i, p, pecah * (1 - gabung))
      }
      const keluar = naik(t, 2.65, 3)
      for (let i = 0; i < 2; i++) taruh(airnya, i, p.set(lerp(1.5, 2.2, keluar), (i ? -1.6 : -0.5) + goyang(i), 0.4), gabung)
      bohlam.nyalakan(naik(t, 1.2, 1.5) * (1 - 0.75 * naik(t, 2.4, 3)))
      const label: Label[] = [
        { teks: 'Hidrogen masuk', di: v3(-2.4, 0.95, 0.5), ke: [-16, -30] },
        { teks: 'Oksigen masuk', di: v3(2.4, 0.95, 0.5), ke: [16, -30] },
        { teks: 'Selaput', di: v3(0, -2.6, 0.6), ke: [0, 36] },
      ]
      if (t > 1 && t < 2.35) label.push({ teks: 'Elektron lewat kabel', di: v3(0.4, 1.9, 0.1), ke: [100, -18] }, { teks: 'H⁺ menyeberang', di: v3(-0.6, -2.0, 0.4), ke: [-76, 30] })
      if (t > 2.6) label.push({ teks: 'Air', di: v3(lerp(1.5, 2.2, keluar), -1.6, 0.4), ke: [36, 30] })
      return label
    },
  }
}
function adeganBaterai(): Adegan {
  const grup = new THREE.Group()
  const BUAT: Record<string, () => Sel> = { kering: buatKering, aki: buatAki, litium: buatLitium, bahan: buatBahanBakar }
  const ada: Record<string, Sel> = {}
  let lihat = 'kering'
  const jam = buatJam()
  return rangkaAdegan([8.3, 6.3, 0], [0.1, -0.12], grup, 6, (t, waktu) => {
    const dt = jam(waktu)
    if (!ada[lihat]) grup.add((ada[lihat] = BUAT[lihat]()).grup)
    for (const [k, s] of Object.entries(ada)) s.grup.visible = k === lihat
    return ada[lihat].atur(t, waktu, dt)
  }, (a) => {
    const lama = lihat
    if (a.lihat) lihat = String(a.lihat)
    return lama !== lihat
  }, () => (lihat === 'aki' || lihat === 'litium' ? 6 : 3))
}

// ================================================================ 5. Elektrolisis
const WARNA_WADAH: Record<Wadah, string> = { leleh: '#ffb574', garam: WARNA_LARUTAN.Zn, iodida: WARNA_LARUTAN.Zn, sulfat: WARNA_LARUTAN.Zn, tembaga: WARNA_LARUTAN.Cu, murni: WARNA_LARUTAN.Cu }
const NAMA_HASIL: Record<string, string> = { Na: 'logam natrium', Cu: 'tembaga', 'H₂': 'gas H₂', 'Cl₂': 'gas Cl₂', 'O₂': 'gas O₂', 'I₂': 'iodin', 'Cu²⁺': 'tembaga larut' }
function adeganElektrolisis(): Adegan {
  const grup = new THREE.Group()
  const [Y0, X] = [-2.85, 1.15]
  const gelas = buatGelas(2.35, 3.3)
  gelas.grup.position.y = Y0
  const batang = [-1, 1].map((s) => {
    const p = buatPolos([cakram(0.25, 3.3)], KARBON)
    p.mesh.position.set(s * X, -0.6, 0)
    return p
  })
  const lapis = { Cu: buatEndapan(70, 0.5, 1.7, 0.42, TEMBAGA, 0.13), Na: buatEndapan(60, 0.5, 1.7, 0.42, '#e6e9f2', 0.15) }
  for (const l of Object.values(lapis)) l.mesh.position.set(-X, -1.35, 0)
  const kotak = (s: number): Kotak3 => ({ x: [s * X - 0.42, s * X + 0.42], y: [-2.1, -0.3], z: [0.15, 0.5] })
  const gas = { 'H₂': buatGelembung(30, kotak(-1), 0.09), 'O₂': buatGelembung(15, kotak(1), 0.09, '#cfe9ff'), 'Cl₂': buatGelembung(26, kotak(1), 0.1, KLORIN) }
  const iod = buatEndapan(60, 0.9, 1.7, 0.6, '#a5602b', 0.12)
  iod.mesh.position.set(X, -1.3, 0.1)
  const lumpur = buatAtom('#6b5f57', 14, 0.09)
  const sumber = buatSumber(1.05)
  sumber.position.y = 2.15
  const jalur = (s: number, z: number) => [v3(s * 0.98, 2.1, z), v3(s * 1.6, 2.0, z), v3(s * 1.75, 1.55, z), v3(s * 1.4, 1.2, z), v3(s * X, 1.0, z)]
  const aliran = [buatAliran(jalur(-1, 0.12), buatElektron(5, 0.13)), buatAliran(jalur(1, 0.12).reverse(), buatElektron(5, 0.13))]
  const kation = Object.fromEntries((['Na⁺', 'K⁺', 'Cu²⁺'] as const).map((k) => [k, buatIon(k === 'Cu²⁺' ? WARNA_ION.Cu : k === 'K⁺' ? KALIUM : '#2f6fe4', 1, 5, 0.2)]))
  const anion = Object.fromEntries((['Cl⁻', 'I⁻', 'SO₄²⁻'] as const).map((k) => [k, buatIon(k === 'Cl⁻' ? '#5aa84a' : k === 'I⁻' ? '#8a4fb0' : ANION, -1, 5, 0.2)]))
  grup.add(gelas.grup, ...batang.map((b) => b.mesh), ...Object.values(lapis).map((l) => l.mesh), ...Object.values(gas).map((g) => g.mesh), iod.mesh, lumpur, sumber, gambar([kawat(jalur(-1, 0), 0.05, GELAP), kawat(jalur(1, 0), 0.05, GELAP)]), ...aliran.map((a) => a.mesh), ...Object.values(kation), ...Object.values(anion))
  let zat: Wadah = 'garam'
  const jam = buatJam()
  return rangkaAdegan([7.6, 6.2, 0], [0.12, 0], grup, 3, (t, waktu) => {
    const dt = jam(waktu)
    const w = WADAH[zat]
    const hasil = hasilWadah(zat)
    const mulai = naik(t, 0.1, 0.8)
    for (const [k, m] of Object.entries(kation)) if (k === w.kation) arus(m, [v3(0.7, -2.1, 0.7), v3(0.2, -1.2, 0.9), v3(0.5, -0.7, 0.8)], [v3(-X + 0.35, -1.9, 0.3), v3(-X + 0.35, -1.2, 0.35), v3(-X + 0.35, -0.7, 0.3)], waktu, 1, 0.05 + 0.12 * mulai)
      else m.visible = false
    for (const [k, m] of Object.entries(anion)) if (k === w.anion) arus(m, [v3(-0.6, -1.7, 0.9), v3(-0.3, -0.9, 0.7), v3(-0.5, -2.2, 0.8)], [v3(X - 0.35, -1.6, 0.35), v3(X - 0.35, -0.9, 0.3), v3(X - 0.35, -2, 0.3)], waktu, 1, 0.05 + 0.12 * mulai)
      else m.visible = false
    aliran.forEach((a) => a.jalan(dt, 1.2 * mulai, mulai))
    for (const [k, l] of Object.entries(lapis)) {
      l.mesh.visible = hasil.katode.zat === k && t > 0.05
      if (l.mesh.visible) l.atur(naik(t, 0.3, 3))
    }
    for (const [k, g] of Object.entries(gas)) g.atur(k === hasil.katode.zat || k === hasil.anode.zat ? mulai : 0, waktu || 1.3)
    const iodin = hasil.anode.zat === 'I₂'
    iod.mesh.visible = iodin && t > 0.05
    if (iodin) iod.atur(naik(t, 0.3, 3), 0.8)
    const larut = hasil.anode.zat === 'Cu²⁺'
    batang[0].warnai(larut ? TEMBAGA : KARBON)
    batang[1].warnai(larut ? '#c98a55' : KARBON)
    batang[0].mesh.scale.set(larut ? 1 + 0.2 * naik(t, 0.3, 3) : 1, 1, 1)
    const tipis = larut ? lerp(1.5, 0.55, naik(t, 0.3, 3)) : 1
    batang[1].mesh.scale.set(tipis, 1, tipis)
    lumpur.visible = larut
    if (larut) for (let i = 0; i < 14; i++) taruh(lumpur, i, h0.set(X + (acak(i) - 0.5) * (1.3 - (i % 3) * 0.4), lerp(-1.4, -2.68 + (i % 3) * 0.13, naik(t, 0.5 + i * 0.1, 1.2 + i * 0.1)), 0.3 + acak(i + 5) * 0.7), naik(t, 0.5 + i * 0.1, 0.7 + i * 0.1))
    if (iodin) gelas.warnai(WARNA_WADAH[zat], '#d9a063', naik(t, 0.4, 3))
    else gelas.warnai(WARNA_WADAH[zat], WARNA_LARUTAN.Zn, zat === 'tembaga' ? naik(t, 0.4, 3) * 0.75 : 0)
    const akhir = t > 0.5
    return [
      { teks: akhir ? `Katode (−): ${NAMA_HASIL[hasil.katode.zat]}` : 'Katode (−)', di: v3(-X, 0.3, 0.2), ke: [-34, -28] },
      { teks: akhir ? `Anode (+): ${NAMA_HASIL[hasil.anode.zat]}` : 'Anode (+)', di: v3(X, 0.05, 0.2), ke: [34, akhir ? 0 : -14] },
      { teks: w.kation, di: v3(-X + 0.5, -1.95, 0.6), ke: [-64, 40] },
      { teks: w.anion, di: v3(X - 0.5, -2, 0.6), ke: [64, 40] },
    ]
  }, (a) => {
    if (a.zat) zat = a.zat as Wadah
  })
}

// ================================================================ 6. Penyepuhan
function adeganFaraday(): Adegan {
  const grup = new THREE.Group()
  const X = -2
  const gelas = buatGelas(1.95, 3)
  gelas.grup.position.set(X, -2.8, 0)
  const sendok = buatSendok('#8f97a8')
  sendok.mesh.position.set(X - 0.85, 0.75, 0.1)
  const anode = buatPolos([balok(0.8, 2.6, 0.3)], WARNA_LOGAM.Ag)
  anode.mesh.position.set(X + 0.9, -0.55, 0)
  const sumber = buatSumber(0.95)
  sumber.position.set(X, 2.2, 0)
  const jalur = (s: number, z: number) => [v3(X + s * 0.88, 2.15, z), v3(X + s * 1.5, 2.0, z), v3(X + s * 1.5, 1.5, z), v3(X + s * 0.95, 1.2, z), v3(X + s * 0.87, 0.7, z)]
  const aliran = [buatAliran(jalur(-1, 0.12), buatElektron(5, 0.13)), buatAliran(jalur(1, 0.12).reverse(), buatElektron(5, 0.13))]
  const ion = buatIon('#ffffff', 1, 6, 0.19)
  const jarum = buatJamJarum(0.86, BIRU)
  jarum.grup.position.set(2.6, 1.85, 0)
  const [coul, gram] = [buatMeter(2.5, 0.95, '#8a7fd6'), buatMeter(2.9, 1.25, '#4fb48c')]
  coul.grup.position.set(2.6, -0.05, 0)
  gram.grup.position.set(2.6, -1.95, 0)
  grup.add(gelas.grup, sendok.mesh, anode.mesh, sumber, gambar([kawat(jalur(-1, 0), 0.05, GELAP), kawat(jalur(1, 0), 0.05, GELAP)]), ...aliran.map((a) => a.mesh), ion, jarum.grup, coul.grup, gram.grup)
  const bahan = new THREE.Color()
  let [logam, I]: [Logam, number] = ['Ag', 1]
  const kI = buatKejar(6)
  const jam = buatJam()
  return rangkaAdegan([9.6, 6.2, 0], [0.1, 0.05], grup, 60, (t, waktu) => {
    const dt = jam(waktu)
    const arusnya = kI.ke(I, waktu)
    const m = massa(logam, I, t * 60)
    const u = clamp(m / 4, 0, 1)
    sendok.campur('#8f97a8', WARNA_LOGAM[logam], naik(m, 0, 0.6))
    sendok.mesh.scale.set(1 + 0.22 * u, 1 + 0.04 * u, 1 + 0.5 * u)
    anode.warnai(WARNA_LOGAM[logam])
    anode.mesh.scale.x = lerp(1, 0.4, clamp(m / 12, 0, 1))
    gelas.warnai(WARNA_LARUTAN[logam])
    bahan.set(WARNA_ION[logam])
    for (let i = 0; i < 6; i++) ion.setColorAt(i, bahan)
    if (ion.instanceColor) ion.instanceColor.needsUpdate = true
    aliran.forEach((a) => a.jalan(dt, 0.35 + arusnya * 0.55, 1))
    arus(ion, [v3(X + 0.45, -1.7, 0.4), v3(X + 0.45, -0.9, 0.5), v3(X + 0.45, -1.3, 0.8)], [v3(X - 0.5, -1.4, 0.4), v3(X - 0.6, -1.1, 0.5), v3(X - 0.5, -1.6, 0.6)], waktu, 1, 0.05 + 0.05 * arusnya)
    jarum.atur(t)
    coul.baca(`${tulis(muatan(I, Math.round(t) * 60), 0)} C`)
    gram.baca(`${tetap(massa(logam, I, Math.round(t) * 60))} g`)
    return [
      { teks: 'Sendok (−)', di: v3(X - 0.85, -1.7, 0.4), ke: [-4, 52] },
      { teks: `${LOGAM[logam].nama} (+)`, di: v3(X + 0.95, -1.5, 0.2), ke: [30, 92] },
      { teks: 'Muatan yang lewat', di: v3(2.6, 0.42, 0.2), ke: [0, -14] },
      { teks: `Massa ${kecil(LOGAM[logam].nama)}`, di: v3(2.6, -1.32, 0.2), ke: [0, -14] },
      { teks: `${tulis(Math.round(t), 0)} menit`, di: v3(1.85, 2.2, 0.1), ke: [-36, -14] },
    ]
  }, (a, langsung) => {
    if (a.logam) logam = a.logam as Logam
    if (a.I !== undefined) I = Number(a.I)
    if (langsung) kI.langsung(I)
  })
}

// ================================================================ 7. Korosi
export const TABUNG: [Tabung, string][] = [['kering', 'Udara kering'], ['minyak', 'Tanpa oksigen'], ['air', 'Air biasa'], ['garam', 'Air garam'], ['seng', 'Lilit seng'], ['tembaga', 'Lilit tembaga']]
export const HARI = 15
function buatRakTabung() {
  const grup = new THREE.Group()
  const x = (i: number) => (i - 2.5) * 1.5
  const paku = TABUNG.map(([id], i) => {
    const di = new THREE.Group()
    di.position.set(x(i), -2.1, 0)
    const p = buatPolos(bentukPaku(), '#aab2c2')
    p.mesh.position.set(0, 1.32, 0)
    p.mesh.rotation.z = 0.08
    const k = buatEndapan(44, 0.2, 1.5, 0.2, KARAT, 0.09)
    p.mesh.add(k.mesh)
    if (id === 'seng' || id === 'tembaga') p.mesh.add(gambar([kawat(lilitan(5, 0.15, 0.9).map((q) => v3(q.y, q.x - 0.1, q.z)), 0.045, id === 'seng' ? '#dfe5f2' : TEMBAGA)]))
    if (id === 'kering') di.add(gambar(Array.from({ length: 12 }, (_, j): Bagian => [bola(0.1, (acak(j) - 0.5) * 0.55, 0.14 + 0.13 * (j % 2), (acak(j + 9) - 0.5) * 0.5), '#ffffff'])))
    di.add(p.mesh, buatTabung(0.52, 3.3, id === 'kering' ? undefined : { warna: id === 'garam' ? '#b8e6e0' : '#a9d8f5', tinggi: id === 'minyak' ? 2.4 : 1.6 }))
    if (id === 'minyak') {
      const minyak = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.32, 28).translate(0, 2.58, 0), new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: 0.8, depthWrite: false }))
      minyak.renderOrder = 3
      di.add(minyak)
    }
    grup.add(di)
    return { id, p, k }
  })
  grup.add(gambar([[balok(9.3, 0.2, 1.2, 0, 0.55, -0.02), '#d99a5b'], [balok(9.3, 0.24, 1.6, 0, -2.25, 0), '#c98a4e'], ...[-1, 1].map((s): Bagian => [balok(0.2, 2.9, 1.2, s * 4.62, -0.8, 0), '#c98a4e'])]))
  return {
    grup,
    x,
    atur(hari: number) {
      for (const { id, p, k } of paku) {
        const u = karat(id, hari)
        k.mesh.visible = u > 0.01
        k.atur(u)
        p.campur('#aab2c2', '#8a5a3c', u * 0.8)
      }
    },
  }
}
/** Tetesan setengah bola di atas permukaan di y = 0. */
const buatTetes = (r: number, tinggi: number) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, tinggi / r, 0.62), selaput('#8fd0f7', 0.9, 0.42))
  m.renderOrder = 4
  return m
}
function buatTetesan() {
  const grup = new THREE.Group()
  const Y = -0.75
  const besi = gambar([[balok(8.6, 1.9, 2.4, 0, Y - 0.95, -0.35, 0.1), '#9aa3b8']])
  const tetes = buatTetes(3.2, 1.95)
  tetes.position.set(0, Y, -0.2)
  const lubang = gambar([[bola(0.62, 0, 0, 0, 1.35, 0.55, 0.5), '#4f566b']])
  lubang.position.set(0, Y - 0.02, 0.84)
  const [fe, e, o2, oh] = [buatIon(WARNA_ION.Fe, 1, 6, 0.23), buatElektron(10, 0.17), buatDua(MERAH, 0.2, 4), buatIon(ANION, -1, 6, 0.2)]
  const karatnya = [-1, 1].map((s) => {
    const k = buatEndapan(60, 0.95, 0.42, 1, KARAT, 0.17)
    k.mesh.position.set(s * 1.75, Y + 0.16, 0.2)
    return k
  })
  grup.add(besi, lubang, fe, e, o2, oh, ...karatnya.map((k) => k.mesh), tetes)
  return {
    grup,
    atur(t: number, waktu: number): Label[] {
      const [larut, jalan, oksigen, jadi] = [naik(t, 0.1, 0.6), naik(t, 0.8, 1.2), naik(t, 1.4, 1.9), naik(t, 2.1, 3)]
      lubang.scale.setScalar(Math.max(0.02, 0.4 * larut + 0.6 * naik(t, 0.5, 3)))
      arus(fe, [v3(-0.2, Y + 0.1, 0.9), v3(0.2, Y + 0.1, 0.9)], [v3(-1.5, Y + 0.75, 0.9), v3(1.5, Y + 0.75, 0.9)], waktu, larut, 0.13)
      arus(e, [v3(-0.35, Y - 0.6, 0.95), v3(0.35, Y - 0.6, 0.95)], [v3(-2.7, Y - 0.3, 0.95), v3(2.7, Y - 0.3, 0.95)], waktu, jalan, 0.2)
      arus(o2, [v3(-3.7, Y + 1.7, 0.7), v3(3.7, Y + 1.7, 0.7)], [v3(-2.65, Y + 0.4, 0.8), v3(2.65, Y + 0.4, 0.8)], waktu, oksigen, 0.14)
      arus(oh, [v3(-2.6, Y + 0.3, 0.9), v3(2.6, Y + 0.3, 0.9)], [v3(-1.7, Y + 0.55, 1), v3(1.7, Y + 0.55, 1)], waktu, oksigen, 0.13)
      for (const k of karatnya) {
        k.mesh.visible = jadi > 0.01
        k.atur(jadi)
      }
      const label: Label[] = [{ teks: 'Anode: besi larut', di: v3(0, Y, 1), ke: [0, -128] }]
      if (jalan > 0.5) label.push({ teks: 'Elektron lewat besi', di: v3(1.4, Y - 0.45, 1), ke: [10, 48] })
      if (oksigen > 0.5) label.push({ teks: 'Katode: oksigen', di: v3(2.7, Y + 0.5, 0.8), ke: [-6, -72] })
      if (jadi > 0.4) label.push({ teks: 'Karat', di: v3(-1.75, Y + 0.3, 0.8), ke: [-40, -84] })
      return label
    },
  }
}
function buatGoresan() {
  const grup = new THREE.Group()
  const Y = -0.6
  const pelat = (['Zn', 'Sn'] as const).map((m, i) => {
    const di = new THREE.Group()
    di.position.x = i ? 2.35 : -2.35
    const besi = gambar([[balok(4.1, 1.5, 1.9, 0, Y - 0.95, -0.2, 0.08), '#8b93a6']])
    const warna = m === 'Zn' ? '#c3cde4' : '#f1e6bd'
    const lapis = [-1, 1].map((s) => {
      const l = gambar([[balok(1.72, 0.24, 1.92, s * 0.86, 0, 0, 0.05), warna]])
      l.position.set(s * 0.33, Y - 0.06, -0.2)
      return l
    })
    const tutup = gambar([[balok(0.72, 0.24, 1.92, 0, 0, 0, 0.05), warna]])
    tutup.position.set(0, Y - 0.06, -0.2)
    const tetes = buatTetes(1.35, 1.05)
    tetes.position.set(0, Y + 0.05, 0)
    const lubang = gambar([[bola(0.42, 0, 0, 0, 1.1, 0.95, 0.6), '#4a4f60']])
    lubang.position.set(0, Y - 0.25, 0.7)
    const k = buatEndapan(50, 0.75, 0.5, 0.8, KARAT, 0.13)
    k.mesh.position.set(0, Y - 0.02, 0.45)
    const [e, ion] = [buatElektron(4, 0.14), buatIon(m === 'Zn' ? WARNA_ION.Zn : WARNA_ION.Fe, 1, 4, 0.17)]
    di.add(besi, ...lapis, tutup, lubang, k.mesh, e, ion, tetes)
    grup.add(di)
    return { m, lapis, tutup, tetes, lubang, k, e, ion }
  })
  return {
    grup,
    atur(t: number, waktu: number): Label[] {
      const [gores, basah, kikis] = [naik(t, 0.3, 0.8), naik(t, 0.8, 1.2), naik(t, 1.2, 3)]
      for (const p of pelat) {
        const seng = p.m === 'Zn'
        p.tutup.visible = gores < 0.5
        p.tetes.scale.setScalar(Math.max(0.01, basah))
        p.tetes.visible = basah > 0.02
        // Seng yang terkikis mundur dari goresannya. Timahnya utuh, dan besinya yang berlubang.
        p.lapis.forEach((l, i) => (l.scale.x = seng ? 1 - 0.34 * kikis : 1) && (l.position.x = (i ? 1 : -1) * (seng ? 0.33 + 1.72 * 0.34 * kikis : 0.33)))
        p.lubang.visible = !seng && kikis > 0.03
        p.lubang.scale.setScalar(Math.max(0.05, kikis))
        p.k.mesh.visible = !seng && kikis > 0.02
        p.k.atur(kikis)
        const [dalam, luar] = [[v3(-0.15, Y - 0.45, 0.85), v3(0.15, Y - 0.45, 0.85)], [v3(-1.15, Y - 0.42, 0.85), v3(1.15, Y - 0.42, 0.85)]]
        arus(p.e, seng ? luar : dalam, seng ? dalam : luar, waktu, basah, 0.24)
        arus(p.ion, seng ? [v3(-0.75, Y + 0.1, 0.85), v3(0.75, Y + 0.1, 0.85)] : [v3(-0.1, Y, 0.9), v3(0.1, Y, 0.9)], seng ? [v3(-0.35, Y + 0.65, 0.7), v3(0.35, Y + 0.65, 0.7)] : [v3(-0.4, Y + 0.65, 0.7), v3(0.4, Y + 0.65, 0.7)], waktu, basah, 0.16)
      }
      const label: Label[] = [
        { teks: 'Berlapis seng', di: v3(-3.6, Y, 0.7), ke: [18, -120] },
        { teks: 'Berlapis timah', di: v3(3.6, Y, 0.7), ke: [-18, -120] },
      ]
      if (kikis > 0.25) label.push({ teks: 'Seng terkikis', di: v3(-3.1, Y - 0.1, 0.9), ke: [0, 92] }, { teks: 'Besi berkarat', di: v3(2.35, Y - 0.2, 0.9), ke: [0, 96] })
      else if (gores > 0.5) label.push({ teks: 'Besi terbuka', di: v3(-2.35, Y - 0.3, 0.8), ke: [0, 92] }, { teks: 'Besi terbuka', di: v3(2.35, Y - 0.3, 0.8), ke: [0, 92] })
      return label
    },
  }
}
function adeganKorosi(): Adegan {
  const grup = new THREE.Group()
  const rak = buatRakTabung()
  const [tetes, gores] = [buatTetesan(), buatGoresan()]
  grup.add(rak.grup, tetes.grup, gores.grup)
  let lihat = 'tabung'
  return rangkaAdegan([10.4, 5.6, -0.5], [0.13, 0], grup, 3, (t, waktu) => {
    rak.grup.visible = lihat === 'tabung'
    tetes.grup.visible = lihat === 'tetes'
    gores.grup.visible = lihat === 'gores'
    if (lihat === 'tetes') return tetes.atur(t, waktu)
    if (lihat === 'gores') return gores.atur(t, waktu)
    rak.atur((t / 3) * HARI)
    return TABUNG.map(([, teks], i) => ({ teks, di: v3(rak.x(i), -2.1, 0.8), ke: [i ? (i === 5 ? -16 : 0) : 8, i % 2 ? 48 : 22] }))
  }, (a) => {
    const lama = lihat
    if (a.lihat) lihat = String(a.lihat)
    return lama !== lihat
  })
}

const ADEGAN: Record<string, () => Adegan> = { redoks: adeganRedoks, volta: adeganVolta, potensial: adeganPotensial, baterai: adeganBaterai, elektrolisis: adeganElektrolisis, faraday: adeganFaraday, korosi: adeganKorosi }
export const buatAdegan = (bagian: string): Adegan => ADEGAN[bagian]()
