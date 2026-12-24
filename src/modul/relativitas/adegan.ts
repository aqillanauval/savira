import * as THREE from 'three'
import { KUNING, datar } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { bola, cakram, gambar, v3, type Bagian } from '../../scenes/tinta.ts'
import { Tali } from '../../scenes/tali.ts'
import { bentukPercik, buatUkur } from '../gelombang-elektromagnetik/benda.ts'
import { tulis } from '../kendali.tsx'
import { buatPanah, buatPohon, buatRumah, buatTanah } from '../medan-listrik/benda.ts'
import { buatKejar } from '../metabolisme/adegan.ts'
import { taruh } from '../metabolisme/benda.ts'
import { rangkaAdegan } from '../rangka.ts'
import { cetak, naik } from '../sintesis-protein/benda.ts'
import { buatJam } from '../termodinamika/benda.ts'
import { ATAP, CAHAYA, GELAP, KERETA, KERTAS, LANTAI, PERON, balok, buatElektron, buatGerbong, buatGulir, buatJamCahaya, buatJamJarum, buatKeretaKota, buatLampu, buatLingkar, buatNeutron, buatNukleon, buatPapanNama, buatPeron, buatProton, buatRel, buatSpido, buatTiang, buatWarga, kerumun } from './benda.ts'
import { LEBUR, U, gamma, jumlah, kinetik, kinetikLama, tiba } from './hitung.ts'

const { clamp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2
/** Laju dalam satuan c, ditulis pendek: 0,6c. */
export const kaliC = (b: number, n = 2) => (Math.abs(b - 1) < 1e-9 ? 'c' : b === 0 ? 'diam' : `${tulis(Math.floor(b * 10 ** n + 0.5) / 10 ** n, n)}c`)
const bungkus = (x: number, w: number) => ((((x + w / 2) % w) + w) % w) - w / 2

// ================================================================ 1. Kerangka acuan
/** Jarak ulang pemandangan. Sama dengan lebar lintasan keretanya, jadi pindah kerangka tidak pernah tersentak. */
const W1 = 14.4
const pemandangan = () => {
  const g = new THREE.Group()
  const taruhDi = (m: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
    m.position.set(x, y, z)
    m.scale.setScalar(s)
    g.add(m)
  }
  taruhDi(buatPohon(0.9), -4.6, 0, -2.6)
  taruhDi(buatRumah(2, 1.1), -2, 0, -3)
  taruhDi(buatPohon(1.1), 0.9, 0, -2.8)
  taruhDi(buatRumah(1.8, 1.2, '#5aa9e6'), 3.6, 0, -3.1)
  taruhDi(buatPohon(0.85), 5.9, 0, -2.5)
  return g
}
function adeganKerangka(): Adegan {
  const grup = new THREE.Group()
  const [YR, YP] = [-1.15, -1.72]
  const dunia = buatGulir(() => {
    const g = new THREE.Group()
    const latar = pemandangan()
    latar.position.y = YR - 0.1
    const orang = buatWarga(PERON)
    orang.position.set(-2.4, YP, 1.75)
    orang.scale.setScalar(0.92)
    const nama = buatPapanNama('PERON')
    nama.position.set(2.7, YP, 1.75)
    nama.scale.setScalar(0.85)
    g.add(latar, orang, nama)
    return g
  }, W1, 3)
  const rel = buatRel(26)
  rel.grup.position.y = YR
  const peron = buatPeron(26)
  peron.position.set(0, YP, 1.75)
  const rumput = buatTanah(26, 3.4, YR - 0.16, 1.4)
  rumput.position.z = -1.3
  const kereta = new THREE.Group()
  const L = 4.8
  const gerbong = buatGerbong(L)
  const meja = gambar([[balok(0.7, 0.08, 0.5, 0, LANTAI + 0.62, 0.1), '#c98a5a'], [cakram(0.06, 0.6).translate(0, LANTAI + 0.3, 0.1), GELAP]])
  kereta.add(gerbong.grup, meja)
  for (const s of [-1, 1]) {
    const o = buatWarga(s < 0 ? '#4fb48c' : '#a48bf0', { angkat: s < 0, rambut: s < 0 ? '#4a3a3a' : '#7a4a2a' })
    o.position.set(s * 2, LANTAI, 0)
    kereta.add(o)
  }
  kereta.position.y = YR
  const bolanya = gambar([[bola(0.2), KUNING], [new THREE.TorusGeometry(0.2, 0.03, 8, 30), '#e08a35']])
  const [pk, pb, pp] = [buatPanah(KERETA, 0.08), buatPanah(KUNING, 0.075), buatPanah(PERON, 0.08)]
  grup.add(rumput, rel.grup, peron, dunia.grup, kereta, bolanya, pk.grup, pb.grup, pp.grup)
  let [lihat, v, u] = ['peron', 0, 0]
  let [x, p] = [0, 0.5]
  const [ikut, kv, ku] = [buatKejar(5), buatKejar(5), buatKejar(6)]
  const jam = buatJam()
  const SKALA = 0.08
  return rangkaAdegan([9, 5.7, 0], [0.1, -0.05], grup, 0, (_, waktu) => {
    const dt = jam(waktu)
    const [m, vv, uu] = [ikut.ke(+(lihat === 'kereta'), waktu), kv.ke(v, waktu), ku.ke(u, waktu)]
    x = bungkus(x + vv * SKALA * dt, W1)
    // `m` = 1: kita ikut di dalam kereta, jadi dunianya yang bergerak ke belakang.
    const geser = m * x
    dunia.grup.position.x = -geser
    rel.gulir(geser)
    kereta.position.x = x - geser
    gerbong.putar(x)
    if (u) p = (p + (Math.abs(u) * SKALA * dt) / 3.2) % 1
    else p = THREE.MathUtils.damp(p, 0.5, 5, dt)
    const terbang = clamp(Math.abs(uu) / 4, 0, 1)
    const arah = u < 0 ? -1 : 1
    const yb = YR + LANTAI + lerp(0.86, 1.16, terbang)
    bolanya.position.set(x - geser + arah * (p - 0.5) * 3.2, yb, 0.15)
    bolanya.scale.setScalar(u ? clamp(Math.min(p, 1 - p) * 14, 0.01, 1) : 1)
    bolanya.rotation.z = -bolanya.position.x * 3
    const ub = uu + vv * (1 - m)
    const vp = vv * m
    const tampak = Math.abs(x - geser) < 4.3
    pk.atur(v3(x - geser - 0.6, YR + ATAP + 0.5), v3(1, 0), tampak ? vv * (1 - m) * 0.08 : 0)
    pb.atur(v3(bolanya.position.x, yb + 0.02, 0.45), v3(Math.sign(ub) || 1, 0), Math.abs(ub) * 0.075)
    pp.atur(v3(1.2, YP - 0.27, 2.45), v3(-1, 0), vp * 0.1)
    const label: Label[] = []
    if (tampak) label.push({ teks: lihat === 'peron' && v ? `Kereta ${v} m/s` : 'Kereta diam', di: v3(x - geser + (v && lihat === 'peron' ? 0 : -1.4), YR + ATAP + (v && lihat === 'peron' ? 0.5 : 0.2)), ke: [-10, -30] })
    const w = u + (lihat === 'peron' ? v : 0)
    if (tampak) label.push({ teks: w ? `Bola ${tulis(Math.abs(w), 0)} m/s` : 'Bola diam', di: v3(bolanya.position.x, yb + 0.15, 0.2), ke: [16, -46] })
    label.push({ teks: lihat === 'kereta' && v ? `Peron ${v} m/s ke belakang` : 'Peron diam', di: v3(0.2, YP - 0.1, 2.3), ke: [40, 34] })
    return label
  }, (a, langsung) => {
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.v !== undefined) v = Number(a.v)
    if (a.bola !== undefined) u = Number(a.bola)
    if (langsung) {
      ikut.langsung(+(lihat === 'kereta'))
      kv.langsung(v)
      ku.langsung(u)
    }
  })
}

// ================================================================ 2. Dua postulat
/** Laju cahaya di layar, dalam satuan adegan tiap detik, dan jarak antargerbong. */
const [C2, D2] = [2.3, 4.4]
/** Gerbong datar dengan lampu di tengahnya. */
const gerbongLampu = () => {
  const grup = new THREE.Group()
  const g = buatGerbong(3.7, KERETA, false)
  const lampu = buatLampu(0.19)
  lampu.grup.position.set(0, 1.86, 0)
  const orang = buatWarga('#4fb48c')
  orang.position.set(-0.95, LANTAI, -0.2)
  grup.add(g.grup, gambar([[cakram(0.05, 0.98).translate(0, LANTAI + 0.45, 0), GELAP], [cakram(0.16, 0.1).translate(0, 1.7, 0), GELAP]]), lampu.grup, orang)
  return { grup, lampu, putar: g.putar }
}
function adeganPostulat(): Adegan {
  const grup = new THREE.Group()
  const YR = -1.35
  const YL = YR + 1.86
  const rel = buatRel(26)
  rel.grup.position.y = YR
  const rumput = buatTanah(26, 3.4, YR - 0.16, 1.4)
  rumput.position.z = -1.3
  const dunia = buatGulir(() => {
    const g = new THREE.Group()
    const [a, b] = [buatPohon(0.8), buatTiang(1.9)]
    a.position.set(1.5, YR - 0.1, -2.6)
    b.position.set(-0.9, YR - 0.1, -1.7)
    g.add(a, b)
    return g
  }, D2, 5)
  const semua = [-1, 0, 1].map((i) => {
    const g = gerbongLampu()
    g.grup.position.y = YR
    grup.add(g.grup)
    return { ...g, i }
  })
  const lingkar = buatLingkar()
  const pusat = gambar([[bola(0.09), CAHAYA]])
  const peluru = [-1, 1].map(() => gambar([[bola(0.17), KUNING]]))
  const panahnya = [-1, 1].map(() => buatPanah(KUNING, 0.06))
  const alat = [-1, 1].map((s) => {
    const a = buatSpido(0.72)
    a.grup.position.set(s * 3.45, 2.02, 0)
    return a
  })
  const orang = buatWarga(PERON)
  orang.position.set(0.7, -2.72, 1.9)
  const peron = buatPeron(26)
  peron.position.set(0, -2.72, 1.9)
  grup.add(rel.grup, rumput, dunia.grup, lingkar.mesh, pusat, ...peluru, ...panahnya.map((p) => p.grup), ...alat.map((a) => a.grup), orang, peron)
  let [kirim, lihat, v, p] = ['bola', 'peron', 0, 0.3]
  const jam = buatJam()
  const jarum = [buatKejar(5), buatKejar(5)]
  const laju = (s: number) => (kirim === 'cahaya' ? s : lihat === 'peron' ? jumlah(s * 0.3, v) : s * 0.3)
  return rangkaAdegan([9.4, 5.9, 0.15], [0.06, -0.04], grup, 0, (_, waktu) => {
    const T = v ? D2 / (v * C2) : 3
    p = (p + jam(waktu) / T) % 1
    const tau = p * T
    const maju = v ? D2 * p : 0
    const [xk, xd] = lihat === 'peron' ? [maju, 0] : [0, maju]
    dunia.atur(xd)
    rel.gulir(xd)
    for (const g of semua) {
      g.grup.position.x = xk + g.i * D2
      g.putar(maju)
      // Lampu di gerbong berikutnya menyala tepat saat ia tiba di tempat yang sama.
      g.lampu.nyala(clamp(g.i === 0 ? 1 - tau / 0.45 : g.i === -1 && v ? 1 - (T - tau) / 0.12 : 0, 0, 1))
    }
    const r = C2 * tau
    lingkar.atur(0, YL, kirim === 'cahaya' ? r : 0, 0.062 * clamp((6.4 - r) / 1.6, 0, 1), [YR - 0.05, 2.75], -0.15)
    pusat.visible = kirim === 'cahaya' && r < 6 && lihat === 'peron'
    pusat.position.set(0, YL, 0.32)
    ;[-1, 1].forEach((s, i) => {
      const w = laju(s)
      const x = w * r
      const m = peluru[i]
      m.visible = kirim === 'bola'
      const besar = clamp(Math.min(tau * 6, (T - tau) * 4), 0.01, 1)
      m.scale.setScalar(besar)
      m.position.set(s * 0.25 * besar + x, YL, 0.3)
      panahnya[i].atur(m.position, v3(Math.sign(w), 0), m.visible && besar > 0.9 ? Math.abs(w) * 1.5 + 0.12 : 0)
      alat[i].baca(jarum[i].ke(Math.abs(w), waktu))
    })
    orang.visible = lihat === 'peron'
    const [b, d] = [laju(-1), laju(1)]
    const benda = kirim === 'bola' ? 'Bola' : 'Cahaya'
    const label: Label[] = [
      { teks: `${benda} belakang ${kaliC(Math.abs(b))}`, di: v3(-3.35, 1.05, 0), ke: [0, 0], jenis: 'judul' },
      { teks: `${benda} depan ${kaliC(d)}`, di: v3(3.35, 1.05, 0), ke: [0, 0], jenis: 'judul' },
    ]
    if (Math.abs(xk) < 3.6) label.push({ teks: v && lihat === 'peron' ? `Kereta ${kaliC(v)}` : 'Kereta diam', di: v3(xk + 1, YR + LANTAI - 0.3, 0.8), ke: [20, 42] })
    if (kirim === 'cahaya' && lihat === 'peron' && v && r < 5.5) label.push({ teks: 'Lampu menyala di sini', di: v3(0, YL, 0.3), ke: [-70, -64] })
    if (lihat === 'peron') label.push({ teks: 'Pengamat', di: v3(0.7, -1.4, 1.9), ke: [-70, 14] })
    return label
  }, (a, langsung) => {
    if (a.kirim !== undefined) kirim = String(a.kirim)
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.v !== undefined) v = Number(a.v)
    p = langsung ? 0.3 : 0
    if (langsung) jarum.forEach((j, i) => j.langsung(Math.abs(laju(i ? 1 : -1))))
  })
}

// ================================================================ 3. Keserentakan
/** Setengah panjang gerbong menurut penumpangnya. Satuan waktunya: lama cahaya menempuh jarak ini. */
const A3 = 2.3
/** Gerbong dengan lampu di tengah dan pintu di kedua ujung. `atur(nyala, pintu belakang, pintu depan)`. */
export function buatGerbongPintu() {
  const grup = new THREE.Group()
  const g = buatGerbong(A3 * 2 + 0.2)
  const lampu = buatLampu(0.2)
  lampu.grup.position.set(0, LANTAI + 1.2, 0.1)
  const orang = buatWarga('#4fb48c')
  orang.position.set(-0.62, LANTAI, -0.2)
  grup.add(g.grup, lampu.grup, gambar([[cakram(0.05, 1).translate(0, LANTAI + 0.5, 0.1), GELAP]]), orang)
  const pintu = [-1, 1].map((s) => {
    const daun = gambar([[balok(0.14, 1.72, 1.5, 0, 0, 0, 0.04), s < 0 ? '#a48bf0' : '#4fb48c'], [bola(0.07, 0.02, -0.1, 0.78), KUNING]])
    const bendera = gambar([[cakram(0.035, 0.8).translate(0, 0.4, 0), GELAP], [balok(0.5, 0.32, 0.05, 0.26, 0.64, 0, 0.03), s < 0 ? '#a48bf0' : '#4fb48c']])
    grup.add(daun, bendera)
    return { s, daun, bendera }
  })
  return {
    grup,
    putar: g.putar,
    atur(nyala: number, buka: readonly [number, number]) {
      lampu.nyala(nyala)
      pintu.forEach(({ s, daun, bendera }, i) => {
        daun.position.set(s * (A3 + 0.02), LANTAI + 0.88 + buka[i] * 1.62, 0)
        bendera.position.set(s * (A3 - 0.45), ATAP + 0.15, 0.3)
        bendera.scale.setScalar(Math.max(0.001, buka[i]))
      })
    },
  }
}
/** Waktu di model untuk letak penggeser `t`, dalam satuan waktu tiba menurut penumpang. */
const waktuPintu = (t: number, b: number) => {
  const { belakang, depan } = tiba(b)
  // Keretanya boleh mundur: yang tiba lebih dulu adalah ujung yang menyongsong cahayanya.
  const [awal, akhir] = [Math.min(belakang, depan), Math.max(belakang, depan)]
  if (akhir - awal < 0.01) return (t / 2.75) * 1
  return t < 1.85 ? (t / 1.85) * awal : awal + ((t - 1.85) / 0.98) * (akhir - awal)
}
function adeganSerentak(): Adegan {
  const grup = new THREE.Group()
  const YR = -1.35
  const YL = YR + LANTAI + 1.2
  const kereta = buatGerbongPintu()
  kereta.grup.position.y = YR
  const rel = buatRel(26)
  rel.grup.position.y = YR
  const rumput = buatTanah(26, 3.4, YR - 0.16, 1.4)
  rumput.position.z = -1.3
  const latar = pemandangan()
  latar.position.y = YR - 0.1
  const sinar = [-1, 1].map(() => {
    const t = new Tali(20, 7)
    grup.add(t.mesh)
    return t
  })
  const muka = [-1, 1].map(() => gambar([[bola(0.15), CAHAYA]]))
  const tanda = gambar([[new THREE.ConeGeometry(0.16, 0.34, 16).rotateX(Math.PI).translate(0, 0.17, 0), CAHAYA], [cakram(0.035, 0.3).translate(0, 0.42, 0), GELAP]])
  const peron = buatPeron(26)
  peron.position.set(0, -2.6, 1.9)
  const orang = buatWarga(PERON)
  orang.position.set(0.9, -2.6, 1.9)
  grup.add(kereta.grup, rel.grup, rumput, latar, ...muka, tanda, peron, orang)
  let [lihat, v] = ['kereta', 0.6]
  const kuning = new THREE.Color(CAHAYA)
  const ikut = buatKejar(6)
  return rangkaAdegan([9.2, 5.7, 0.05], [0.07, -0.05], grup, 3, (t, waktu) => {
    const m = ikut.ke(+(lihat === 'peron'), waktu)
    // Menurut penumpang, keretanya diam. Menurut peron, keretanya bergerak dan memendek.
    const b = lihat === 'peron' ? v : 0
    const susut = lerp(1, 1 / gamma(v), m)
    const s = waktuPintu(t, b)
    const xf = b ? -1.55 * Math.sign(b) : 0
    const x = xf + b * s * A3
    kereta.grup.position.x = x
    kereta.grup.scale.x = susut
    kereta.putar(b * s * A3)
    const dunia = lihat === 'kereta' ? -v * s * A3 : 0
    latar.position.x = dunia
    rel.gulir(-dunia)
    const datang = tiba(b)
    const buka = [datang.belakang, datang.depan].map((d) => clamp((s - d) / 0.1, 0, 1)) as [number, number]
    kereta.atur(t < 0.05 ? 0 : clamp(1 - (t - 0.05) / 0.9, 0, 1), buka)
    ;[-1, 1].forEach((arah, i) => {
      const sampai = Math.min(s, i ? datang.depan : datang.belakang)
      const ujung = xf + arah * sampai * A3
      // Cahaya yang sudah diserap pintunya memudar.
      const pudar = 1 - clamp((s - (i ? datang.depan : datang.belakang) - 0.35) / 0.3, 0, 1)
      const ada = t > 0.03 && pudar > 0.02
      sinar[i].mesh.visible = muka[i].visible = ada
      if (!ada) return
      sinar[i].bentuk((u, h) => void h.set(lerp(xf, ujung, u), YL, 0.42), () => 0.05 * pudar, () => kuning)
      muka[i].scale.setScalar(pudar)
      muka[i].position.set(ujung, YL, 0.42)
    })
    tanda.visible = b !== 0 && t > 0.03
    tanda.position.set(xf, YR + 0.02, 1.02)
    peron.visible = orang.visible = lihat === 'peron'
    // Pengamatnya berdiri di sisi lain kalau keretanya mundur, supaya tidak menutupi tandanya.
    orang.position.x = b < 0 ? -1.4 : 0.9
    const label: Label[] = [
      { teks: buka[0] > 0.5 ? 'Pintu belakang terbuka' : 'Pintu belakang', di: v3(x - A3 * susut, YR + ATAP * (buka[0] > 0.5 ? 1.12 : 0.78), 0.3), ke: [buka[0] > 0.5 ? -6 : -20, buka[0] > 0.5 ? -40 : -86] },
      { teks: buka[1] > 0.5 ? 'Pintu depan terbuka' : 'Pintu depan', di: v3(x + A3 * susut, YR + ATAP * (buka[1] > 0.5 ? 1.12 : 0.78), 0.3), ke: [buka[1] > 0.5 ? 10 : 24, buka[1] > 0.5 ? -40 : -86] },
    ]
    if (tanda.visible) label.push({ teks: 'Tempat lampu menyala', di: v3(xf, YR, 1.02), ke: [-24, 46] })
    if (lihat === 'peron') label.push({ teks: 'Pengamat', di: v3(orang.position.x, -1.3, 1.9), ke: [70, 14] })
    else label.push({ teks: 'Lampu tepat di tengah', di: v3(0, YL, 0.2), ke: [70, 104] })
    return label
  }, (a, langsung) => {
    const lama = lihat
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.v !== undefined) v = Number(a.v)
    if (langsung) ikut.langsung(+(lihat === 'peron'))
    return lama !== lihat
  })
}

// ================================================================ 4. Jam cahaya
/** Jarak cermin, lama satu detak jam yang diam, dan laju cahaya yang sesuai keduanya. */
export const [H4, P4] = [1.42, 1.7]
export const C4 = (2 * H4) / P4
/** Satu lajur: jam cahaya di atas kereta atau di peron, jejak cahayanya, dan jam jarum. */
export function buatLajur(warna: string, kereta: boolean) {
  const grup = new THREE.Group()
  const Y0 = -0.86
  const latar = gambar([[balok(12, 3.02, 0.14, 0, 0.02, -1.5, 0.06), kereta ? '#ffe3dc' : '#dcedff']])
  const lantai = gambar([[balok(12, 0.3, 1.5, 0, -1.38, -0.5, 0.05), kereta ? '#e9c9a2' : '#e6dccb']])
  const garis = buatGulir(() => gambar([[balok(0.09, 0.05, 1.3, 0, -1.215, -0.45, 0.02), GELAP]]), 0.9, 12)
  const jam = buatJamCahaya(H4, warna)
  jam.grup.position.y = Y0
  const badan = new THREE.Group()
  badan.add(jam.grup)
  const roda = [-0.75, 0.75].map((x) => {
    const m = gambar([[cakram(0.15, 0.9).rotateX(Math.PI / 2), GELAP], [balok(0.24, 0.05, 0.94, 0, 0, 0, 0.02), KERTAS]])
    m.position.set(x, -1.12, -0.1)
    return m
  })
  const orang = buatWarga(warna)
  orang.scale.setScalar(0.92)
  if (kereta) {
    badan.add(gambar([[balok(2.7, 0.13, 1, -0.15, -1, -0.1, 0.05), warna]]), ...roda)
    orang.position.set(-1.05, -0.94, -0.1)
  } else orang.position.set(-1.15, -1.23, 0)
  badan.add(orang)
  const jejak = new Tali(170, 6)
  const kuning = new THREE.Color(CAHAYA)
  const jarum = buatJamJarum(0.52, warna)
  jarum.grup.position.set(3.75, 0.55, -1.2)
  grup.add(latar, lantai, garis.grup, badan, jejak.mesh, jarum.grup)
  return {
    grup,
    jam,
    badan,
    /** `fasa`: detak yang sudah lewat. `b`: laju jam ini, negatif kalau bergerak ke kiri. `geser`: jarak yang sudah ditempuhnya. */
    atur(fasa: number, b: number, geser: number) {
      jam.atur(fasa)
      garis.atur(geser)
      const g = gamma(Math.abs(b))
      badan.scale.x = 1 / g
      for (const m of roda) m.rotation.z = -geser / 0.15
      jarum.atur(fasa * 5)
      // Jejaknya menempel di tanah, jadi tertinggal di belakang jam yang bergerak.
      const lama = Math.min(fasa, 2.2, Math.abs(b) > 0.01 ? 4.7 / (Math.abs(b) * C4 * P4 * g) : 2.2)
      jejak.mesh.visible = lama > 0.01
      if (jejak.mesh.visible)
        jejak.bentuk((u, h) => {
          const lalu = (1 - u) * lama
          h.set(-b * C4 * P4 * g * lalu, Y0 + jam.y(fasa - lalu), 0.1)
        }, (u) => 0.034 * clamp(u * 8, 0.1, 1), () => kuning)
    },
  }
}
function adeganWaktu(): Adegan {
  const grup = new THREE.Group()
  const [atas, bawah] = [buatLajur(KERETA, true), buatLajur(PERON, false)]
  atas.grup.position.y = 1.62
  bawah.grup.position.y = -1.62
  grup.add(atas.grup, bawah.grup)
  let [lihat, v] = ['peron', 0]
  let [n, geser] = [0, 0]
  const jam = buatJam()
  return rangkaAdegan([9.7, 6.7, 0], [0.03, -0.03], grup, 0, (_, waktu) => {
    const dt = jam(waktu)
    n += dt / P4
    geser += v * C4 * dt
    const g = gamma(v)
    const [k, p] = lihat === 'peron' ? [n / g, n] : [n, n / g]
    atas.atur(k, lihat === 'peron' ? v : 0, lihat === 'peron' ? geser : 0)
    bawah.atur(p, lihat === 'kereta' ? -v : 0, lihat === 'kereta' ? -geser : 0)
    const gerak = (ini: boolean) => (ini && v ? `, bergerak ${kaliC(v)}` : ', diam')
    return [
      { teks: `Jam kereta${gerak(lihat === 'peron')}`, di: v3(-2.6, 2.78, 0), ke: [0, 0], jenis: 'judul' },
      { teks: `Jam peron${gerak(lihat === 'kereta')}`, di: v3(-2.6, -0.46, 0), ke: [0, 0], jenis: 'judul' },
      { teks: `${Math.floor(k + 1e-6)} detak`, di: v3(3.75, 1.35, 0), ke: [0, 0], jenis: 'judul' },
      { teks: `${Math.floor(p + 1e-6)} detak`, di: v3(3.75, -1.89, 0), ke: [0, 0], jenis: 'judul' },
    ]
  }, (a, langsung) => {
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.v !== undefined) v = Number(a.v)
    // Kedua jam disamakan lagi tiap kali pengaturannya berganti.
    n = langsung ? 6.3 : 0
    geser = n * P4 * v * C4
  })
}

// ================================================================ 5. Panjang
/** Panjang kereta dan peron yang diam. Keduanya mewakili 100 meter. */
const L5 = 6.2
const W5 = L5 + 10.4
function adeganPanjang(): Adegan {
  const grup = new THREE.Group()
  const [YR, YP] = [-0.95, -1.62]
  const kereta = buatKeretaKota(L5)
  kereta.grup.position.y = YR
  const bumi = new THREE.Group()
  const peron = buatPeron(L5, 1.2, 10)
  peron.position.set(0, YP, 1.7)
  bumi.add(peron)
  for (const [i, teks] of ['0', '50', '100 m'].entries()) {
    const c = cetak(teks, 0.23)
    c.position.set((i / 2 - 0.5) * (L5 - 0.36) + [0.06, 0, -0.2][i], YP - 0.4, 2.33)
    bumi.add(c)
  }
  for (const s of [-1, 1]) {
    const t = buatTiang(1.5)
    t.position.set(s * (L5 / 2 - 0.12), YP, 1.5)
    bumi.add(t)
  }
  const orang = buatWarga(PERON)
  orang.position.set(0.9, YP, 1.8)
  const pohon = [-6.6, -4.6, 4.7, 6.8].map((x, i) => {
    const p = i % 2 ? buatPohon(1.1) : buatRumah(1.9, 1.1)
    p.position.set(x, YR - 0.1, -2.6)
    return p
  })
  bumi.add(orang, ...pohon)
  const rel = buatRel(26, 0.62, 150)
  rel.grup.position.y = YR
  const rumput = buatTanah(26, 3.4, YR - 0.16, 1.4)
  rumput.position.z = -1.3
  const ukur = buatUkur()
  grup.add(kereta.grup, bumi, rel.grup, rumput, ukur.grup)
  let [lihat, v, x] = ['peron', 0, 0]
  const [kk, kp] = [buatKejar(5), buatKejar(5)]
  kk.langsung(1)
  kp.langsung(1)
  const jam = buatJam()
  return rangkaAdegan([9.4, 5.7, 0], [0.1, -0.04], grup, 0, (_, waktu) => {
    const dt = jam(waktu)
    const g = 1 / gamma(v)
    const [sk, sp] = [kk.ke(lihat === 'peron' ? g : 1, waktu), kp.ke(lihat === 'kereta' ? g : 1, waktu)]
    // Lajunya diperlambat supaya sempat diukur. Yang sesuai hitungan adalah panjangnya.
    if (v) x = bungkus(x + (0.9 + v * 0.7) * dt, W5)
    else x = THREE.MathUtils.damp(x, 0, 3, dt)
    const [xk, xb] = lihat === 'peron' ? [x, 0] : [0, -x]
    kereta.grup.position.x = xk
    kereta.grup.scale.x = sk
    kereta.putar(x)
    bumi.position.x = xb
    bumi.scale.x = sp
    rel.gulir(-xb, sp)
    const yu = YR + kereta.tinggi + 0.5
    ukur.atur(xk - (L5 * sk) / 2, L5 * sk, yu, 0.8)
    const label: Label[] = []
    if (Math.abs(xk) < 4.4) label.push({ teks: `Kereta ${tulis(sk * 100, 0)} m`, di: v3(xk, yu, 0.8), ke: [0, -34] })
    if (Math.abs(xb) < 4.4) label.push({ teks: `Peron ${tulis(sp * 100, 0)} m`, di: v3(xb - 1.1 * sp, YP - 0.35, 2.32), ke: [-30, 46] })
    return label
  }, (a, langsung) => {
    const lama = lihat
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.v !== undefined) v = Number(a.v)
    if (lama !== lihat) x = v ? -1.5 : 0
    // Di permainan, kereta selalu masuk lagi dari kiri supaya sempat diukur.
    if (a.dari !== undefined) x = Number(a.dari)
    if (langsung) {
      x = 0
      const g = 1 / gamma(v)
      kk.langsung(lihat === 'peron' ? g : 1)
      kp.langsung(lihat === 'kereta' ? g : 1)
    }
  })
}

// ================================================================ 6. Menjumlahkan kecepatan
const SKALA6 = 4.15
/** Papan dengan dua batang laju dan tembok di c. `atur(v, u)`: laju kereta dan laju bola terhadap kereta. `hasil`: panjang batang bawahnya, kalau bukan jumlah menurut Einstein. */
export function buatPapanLaju() {
  const grup = new THREE.Group()
  const X0 = -4.05
  const xc = X0 + SKALA6
  grup.add(gambar([[balok(9, 2.9, 0.16, 0.05, 0, -0.2, 0.08), KERTAS]]))
  const tembok = gambar(Array.from({ length: 7 }, (_, i): Bagian => [balok(0.26, 0.34, 0.5, xc + 0.13, -1.08 + i * 0.36, 0, 0.05), i % 2 ? '#d97a5e' : '#c9664d']))
  const c = cetak('c', 0.42)
  c.position.set(xc + 0.13, 1.66, 0.08)
  grup.add(gambar([[cakram(0.32, 0.1).rotateX(Math.PI / 2).translate(xc + 0.13, 1.66, 0), KERTAS]]))
  const baris = [0.5, -0.72].map((y) =>
    [KERETA, KUNING].map((w) => {
      const m = gambar([[balok(1, 0.44, 0.3, 0.5, 0, 0, 0.05), w]])
      m.position.set(X0, y, 0.06)
      grup.add(m)
      return m
    }),
  )
  grup.add(tembok, c)
  return {
    grup,
    xc,
    X0,
    atur(v: number, u: number, hasil = jumlah(u, v)) {
      ;[u, hasil - v].forEach((tambah, i) => {
        const [a, b] = baris[i]
        a.scale.x = Math.max(0.001, v * SKALA6)
        b.position.x = X0 + v * SKALA6
        b.scale.x = Math.max(0.001, tambah * SKALA6)
      })
    },
  }
}
function adeganKecepatan(): Adegan {
  const grup = new THREE.Group()
  const papan = buatPapanLaju()
  papan.grup.position.y = 1.35
  const YR = -2.05
  const rel = buatRel(26)
  rel.grup.position.y = YR
  const rumput = buatTanah(26, 3.2, YR - 0.16, 0.6)
  rumput.position.z = -0.6
  const kereta = buatGerbong(2.3, KERETA, false)
  const orang = buatWarga('#4fb48c', { angkat: true })
  orang.position.set(0.3, LANTAI, 0)
  kereta.grup.add(orang)
  kereta.grup.scale.setScalar(0.72)
  const bolanya = gambar([[bola(0.17), KUNING]])
  const cahaya = gambar([[bola(0.15), CAHAYA], ...Array.from({ length: 4 }, (_, i): Bagian => [balok(0.5 - i * 0.09, 0.05, 0.05, -0.42 - i * 0.05, (i - 1.5) * 0.1, 0, 0.015), CAHAYA])])
  grup.add(papan.grup, rel.grup, rumput, kereta.grup, bolanya, cahaya)
  let [v, u, p] = [0.3, 0.3, 0.42]
  const [kv, ku] = [buatKejar(7), buatKejar(7)]
  const jam = buatJam()
  const [C6, T6, X] = [2.5, 3.2, -3.9]
  return rangkaAdegan([9.4, 6.1, 0.05], [0.04, -0.03], grup, 0, (_, waktu) => {
    p = (p + jam(waktu) / T6) % 1
    const [vv, uu] = [kv.ke(v, waktu), ku.ke(u, waktu)]
    papan.atur(vv, uu)
    const s = p * T6 * C6
    const besar = clamp(Math.min(p * 12, (1 - p) * 12), 0.01, 1)
    const w = jumlah(uu, vv)
    kereta.grup.position.set(X + vv * s, YR, 0)
    kereta.grup.scale.setScalar(0.72 * besar)
    kereta.putar(vv * s * 1.4)
    const lari = (m: THREE.Object3D, b: number, y: number) => {
      m.position.set(X + 0.5 + b * s, YR + y, 0.3)
      m.scale.setScalar(besar)
    }
    lari(bolanya, w, 1.2)
    lari(cahaya, 1, 1.66)
    bolanya.visible = u > 0
    const y = papan.grup.position.y
    const label: Label[] = [
      { teks: `Galileo ${kaliC(v + u)}`, di: v3(papan.X0 + 1.1, y + 1.02, 0), ke: [0, 0], jenis: 'judul' },
      { teks: `Einstein ${kaliC(jumlah(u, v), jumlah(u, v) > 0.99 ? 3 : 2)}`, di: v3(papan.X0 + 1.1, y - 0.2, 0), ke: [0, 0], jenis: 'judul' },
    ]
    if (v + u > 1) label.push({ teks: 'Tidak pernah terukur', di: v3(papan.X0 + (v + u) * SKALA6 - 0.2, y + 0.6, 0.2), ke: [-24, -30] })
    if (besar > 0.95) label.push({ teks: 'Cahaya', di: v3(X + 0.5 + s, YR + 1.66, 0.3), ke: [48, 6] })
    return label
  }, (a, langsung) => {
    if (a.v !== undefined) v = Number(a.v)
    if (a.u !== undefined) u = Number(a.u)
    if (langsung) {
      kv.langsung(v)
      ku.langsung(u)
    }
  })
}

// ================================================================ 7. Massa dan energi
/** Cincin pemercepat, spidometer, dan tangga energi. `atur(b, jarak)`. */
export function buatPemercepat() {
  const grup = new THREE.Group()
  const R = 1.75
  const cincin = new THREE.Group()
  cincin.position.set(-1.7, 0, 0)
  cincin.add(
    gambar([
      [new THREE.TorusGeometry(R, 0.24, 14, 72), '#c9d6ea'],
      ...Array.from({ length: 8 }, (_, i): Bagian => [balok(0.62, 0.72, 0.62, R, 0, 0, 0.1).rotateZ(((i + 0.5) / 8) * TAU), i % 2 ? '#8a7fd6' : '#a79eea']),
    ]),
  )
  const jalur = new THREE.Mesh(new THREE.TorusGeometry(R, 0.1, 8, 72), datar('#eef4fb'))
  jalur.position.z = 0.3
  const e = buatElektron(0.24)
  const ekor = [0.2, 0.36, 0.5].map((a, i) => ({ a, m: gambar([[bola(0.15 - i * 0.035), '#8fd0ff']]) }))
  const spido = buatSpido(1.02)
  cincin.add(jalur, e, spido.grup, ...ekor.map((k) => k.m))
  // Satu ruas tangga sama dengan satu kali energi diam.
  const [XT, Y0, S] = [2.1, -2.2, 0.66]
  const tangga = gambar([
    [balok(2.7, 0.16, 0.8, XT + 0.75, Y0 - 0.08, 0, 0.05), GELAP],
    ...Array.from({ length: 7 }, (_, i): Bagian => [balok(i ? 0.24 : 0.34, 0.05, 0.1, XT - 0.55, Y0 + i * S, 0.2, 0.015), '#c9d6ea']),
    [balok(0.06, S * 6 + 0.1, 0.1, XT - 0.55, Y0 + S * 3, 0.15, 0.02), '#c9d6ea'],
  ])
  const batang = [CAHAYA, '#aeb7c9'].map((w, i) => {
    const m = gambar([[balok(0.72, 1, 0.6, 0, 0.5, 0, 0.05), w]])
    m.position.set(XT + 0.18 + i * 1.12, Y0, 0)
    return m
  })
  grup.add(cincin, tangga, ...batang)
  return {
    grup,
    puncak: (i: 0 | 1) => v3(batang[i].position.x, Y0 + batang[i].scale.y, 0.2),
    elektron: () => e.position.clone().add(cincin.position),
    atur(b: number, jarak: number) {
      const a = -jarak / R + 2.2
      e.position.set(Math.cos(a) * R, Math.sin(a) * R, 0.42)
      ekor.forEach(({ a: d, m }) => {
        const k = a + d * (0.4 + b)
        m.position.set(Math.cos(k) * R, Math.sin(k) * R, 0.4)
        m.visible = b > 0.05
      })
      spido.baca(b)
      batang[0].scale.y = Math.max(0.03, kinetik(b) * S)
      batang[1].scale.y = Math.max(0.03, kinetikLama(b) * S)
    },
  }
}
/** Percikan energi yang memancar ke segala arah. */
export function buatLedakan(n = 9, r = 0.16) {
  const grup = new THREE.Group()
  const isi = Array.from({ length: n }, (_, i) => {
    const m = gambar(bentukPercik(r * (i % 2 ? 0.8 : 1.1), i % 3 ? KUNING : '#ff9a4d'))
    grup.add(m)
    return { m, a: (i / n) * TAU + 0.3 }
  })
  return {
    grup,
    isi,
    /** `u`: 0 di pusat, 1 sudah jauh. */
    atur(u: number, jauh: number, waktu = 0) {
      grup.visible = u > 0.01
      for (const { m, a } of isi) {
        m.position.set(Math.cos(a) * jauh * u, Math.sin(a) * jauh * u * 0.86, 0.2)
        m.rotation.z = a + waktu * 0.6
        m.scale.setScalar(clamp(Math.min(u * 5, (1.25 - u) * 2.4), 0.01, 1))
      }
    },
  }
}
/** Empat hidrogen yang melebur menjadi satu helium. `atur(t)`: 0 terpisah, sekitar 1,6 bertemu, 3 selesai. */
export function buatFusi() {
  const grup = new THREE.Group()
  const S = 1.5
  const asal = [v3(-2.8, 1.35), v3(2.8, 1.35), v3(-2.8, -1.05), v3(2.8, -1.05)]
  const inti = [v3(-0.27, 0.27, 0.12), v3(0.27, 0.27, -0.06), v3(-0.27, -0.27, -0.06), v3(0.27, -0.27, 0.12)]
  const p = asal.map(() => buatProton(0.26 * S))
  const n = [1, 2].map(() => buatNeutron(0.26 * S))
  const ledak = buatLedakan(9, 0.4)
  grup.add(...p, ...n, ledak.grup)
  return {
    grup,
    energi: ledak.isi[0].m.position,
    letak: (i: number) => p[i].position,
    atur(t: number, waktu: number) {
      const u = naik(t, 0.1, 1.6)
      // Dua dari empat proton berubah menjadi neutron saat inti terbentuk.
      const jadi = naik(t, 1.55, 1.85)
      asal.forEach((a, i) => {
        p[i].position.lerpVectors(a, inti[i], u ** 1.6).multiplyScalar(1)
        p[i].position.y += Math.sin(waktu * 1.7 + i * 2) * 0.08 * (1 - u)
        const lebur = i === 1 || i === 2
        p[i].scale.setScalar(lebur ? Math.max(0.001, 1 - jadi) : 1)
        if (lebur) {
          n[i - 1].position.copy(p[i].position)
          n[i - 1].scale.setScalar(Math.max(0.001, jadi))
        }
      })
      ledak.atur(naik(t, 1.6, 2.9), 3.1, waktu)
    },
  }
}
const [N7, NA] = [44, 26]
/** Inti uranium yang ditabrak neutron, menyempit, lalu terbelah. */
export function buatFisi() {
  const grup = new THREE.Group()
  const inti = buatNukleon(N7, 0.27)
  const [kecil, besar] = [kerumun(N7 - NA, 0.66), kerumun(NA, 0.78)]
  // Tiap nukleon dipasangkan dengan tujuan yang terdekat, supaya intinya merenggang tanpa saling menembus.
  const urut = kerumun(N7, 0.98).sort((a, b) => a.x - b.x)
  const pasang = (dari: THREE.Vector3[], ke: THREE.Vector3[], x: number) => ke.map((k) => dari.splice(dari.reduce((a, d, i) => (d.distanceTo(h.copy(k).setX(k.x + x)) < dari[a].distanceTo(h) ? i : a), 0), 1)[0])
  const h = v3(0, 0)
  const utuh = [...pasang(urut.slice(0, N7 - NA), kecil, -0.6), ...pasang(urut.slice(N7 - NA), besar, 0.4)]
  const datang = buatNeutron(0.26)
  const baru = [0, 1, 2].map(() => buatNeutron(0.24))
  const ledak = buatLedakan(7, 0.36)
  grup.add(inti, datang, ...baru, ledak.grup)
  return {
    grup,
    belahan: (s: number) => v3(s * 2.2, s * 0.35, 0.4),
    atur(t: number, waktu: number) {
      const masuk = naik(t, 0, 0.95)
      datang.position.set(lerp(-4.1, -0.9, masuk), 0, 0.2)
      datang.scale.setScalar(Math.max(0.001, 1 - naik(t, 0.9, 1.05)))
      const goyang = naik(t, 0.95, 1.2) * (1 - naik(t, 1.75, 2.05))
      const pisah = naik(t, 1.35, 2.05)
      const jauh = naik(t, 1.9, 3)
      for (let i = 0; i < N7; i++) {
        const kiri = i < N7 - NA
        const [s, tujuan] = kiri ? [-1, kecil[i]] : [1, besar[i - (N7 - NA)]]
        h.lerpVectors(utuh[i], tujuan, pisah)
        h.x += s * (pisah * 0.72 + jauh * 1.45)
        h.y += s * jauh * 0.35
        h.x *= 1 + 0.13 * goyang * Math.sin((waktu || 0.4) * 9)
        h.y *= 1 - 0.13 * goyang * Math.sin((waktu || 0.4) * 9)
        taruh(inti, i, h)
      }
      const lepas = naik(t, 1.95, 3)
      baru.forEach((m, i) => {
        const a = [1.45, -1.25, -1.95][i]
        m.position.set(Math.cos(a) * 2.5 * lepas, Math.sin(a) * 2.35 * lepas, 0.5)
        m.scale.setScalar(Math.max(0.001, naik(t, 1.95, 2.1)))
      })
      ledak.atur(naik(t, 1.9, 2.9), 2.4, waktu)
    },
  }
}
function adeganEnergi(): Adegan {
  const grup = new THREE.Group()
  const [laju, fusi, fisi] = [buatPemercepat(), buatFusi(), buatFisi()]
  grup.add(laju.grup, fusi.grup, fisi.grup)
  let [lihat, v, jarak] = ['laju', 0.5, 0]
  const kv = buatKejar(5)
  const jam = buatJam()
  return rangkaAdegan([8.9, 5.9, 0], [0.05, -0.12], grup, 3, (t, waktu) => {
    laju.grup.visible = lihat === 'laju'
    fusi.grup.visible = lihat === 'fusi'
    fisi.grup.visible = lihat === 'fisi'
    if (lihat === 'laju') {
      const b = kv.ke(v, waktu)
      jarak += b * 5.2 * jam(waktu)
      laju.atur(b, jarak)
      return [
        { teks: `Einstein ${tulis(kinetik(v), 2)} mc²`, di: laju.puncak(0), ke: [-6, -36] },
        { teks: `Newton ${tulis(kinetikLama(v), 2)} mc²`, di: v3(laju.puncak(1).x, -2.3, 0.4), ke: [-8, 34] },
        { teks: 'Elektron', di: laju.elektron(), ke: [-30, -40] },
      ]
    }
    if (lihat === 'fusi') {
      fusi.atur(t, waktu)
      const jadi = t > 1.8
      return [
        { teks: jadi ? `Helium ${tulis(U.helium, 4)} u` : 'Hidrogen', di: jadi ? v3(0, -0.6, 0.3) : fusi.letak(0).clone(), ke: jadi ? [0, 76] : [10, -54] },
        { teks: jadi ? `Massa berkurang ${tulis(LEBUR, 4)} u` : `Massa bersama ${tulis(4 * U.hidrogen, 4)} u`, di: v3(0, 2.5, 0), ke: [0, 0], jenis: 'judul' },
        ...(jadi ? [{ teks: 'Energi keluar', di: fusi.energi.clone(), ke: [-16, -44] } as Label] : []),
      ]
    }
    fisi.atur(t, waktu)
    if (t < 1.9) return [{ teks: 'Uranium-235', di: v3(0.3, 1, 0.3), ke: [50, -56] }, ...(t < 0.9 ? [{ teks: 'Neutron', di: v3(lerp(-4.1, -0.9, naik(t, 0, 0.95)), 0.1, 0.3), ke: [20, -60] } as Label] : [])]
    const j = naik(t, 1.9, 3)
    return [
      { teks: 'Dua inti yang lebih kecil', di: v3(0.72 + 1.45 * j + 0.2, 0.35 * j + 0.8, 0.3), ke: [-20, -70] },
      { teks: 'Neutron baru', di: v3(Math.cos(-1.25) * 2.5 * naik(t, 1.95, 3), Math.sin(-1.25) * 2.35 * naik(t, 1.95, 3), 0.5), ke: [60, 20] },
    ]
  }, (a, langsung) => {
    const lama = lihat
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.v !== undefined) v = Number(a.v)
    if (langsung) kv.langsung(v)
    return lama !== lihat
  })
}

const ADEGAN: Record<string, () => Adegan> = { kerangka: adeganKerangka, postulat: adeganPostulat, serentak: adeganSerentak, waktu: adeganWaktu, panjang: adeganPanjang, kecepatan: adeganKecepatan, energi: adeganEnergi }
export const buatAdegan = (bagian: string): Adegan => ADEGAN[bagian]()
