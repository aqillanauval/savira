import * as THREE from 'three'
import { MERAH, datar } from '../../../scenes/benda.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, gambar, v3 } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { acak, buatUkur } from '../../gelombang-elektromagnetik/benda.ts'
import type { Ruang, Sasaran } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { buatPohon, buatRumah } from '../../medan-listrik/benda.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { CAHAYA, GELAP, KERTAS, PERON, balok, buatJamCahaya, buatKeretaKota, buatLingkar, buatRel, buatTiang, buatWarga } from '../benda.ts'
import { gamma } from '../hitung.ts'
import { bentukGerbang, buatMenaraJam, buatRambu, buatSepeda } from './benda.ts'

const { clamp, smoothstep } = THREE.MathUtils
const TAU = Math.PI * 2
/** Jari-jari kota dan tinggi tanahnya. */
const [R, A] = [36, -5]
/** Laju cahaya di layar, dalam satuan ruang tiap detik. Sepeda dan gerbongnya 0,6 kali itu. */
const [CV, B] = [3.4, 0.6]
/** Letak lampu alun-alun, dan sejauh mana cahayanya digambar. */
const [XL, ZL, RC] = [-15, 7.5, 5.6]
/** Lintasan gerbong datar, dan jarak cermin jam cahayanya. */
const [XG0, XG1, ZG, HG] = [-15, -4.4, -4.6, 2.5]
/** Pusat lingkaran sepeda dan jari-jarinya. */
const [SP, RS] = [v3(-3, A, 6.2), 3.3]
/** Kereta kota: 100 m = 10,5 satuan, jadi terowongannya 6,3 satuan. */
const [XK, LK, SK, ZK] = [6.4, 10.5, 1.55, -2]
const XT = XK + LK / 2 + 2.1
const LT = LK * 0.6

/** Alun-alun kota yang cahayanya hanya berlari 30 km/jam. */
export function ruangKota(): Ruang {
  const grup = new THREE.Group()
  const polos = (g: THREE.BufferGeometry, warna: string, side: THREE.Side = THREE.FrontSide) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warna, side }))
  grup.add(
    polos(new THREE.CylinderGeometry(R, R, 60, 64, 1, true).translate(0, A + 28, 0), '#cfe6fb', THREE.BackSide),
    polos(new THREE.CircleGeometry(R, 72).rotateX(-Math.PI / 2).translate(0, A - 0.02, 0), '#a6d694'),
    polos(new THREE.CircleGeometry(12.5, 72).rotateX(-Math.PI / 2).translate(0, A, 3), '#f1dfbd'),
    polos(new THREE.RingGeometry(RS - 0.55, RS + 0.55, 64).rotateX(-Math.PI / 2).translate(SP.x, A + 0.02, SP.z), '#d9bd90'),
  )
  const awan = buatBanyak([[bola(1, 0, 0, 0, 1.5, 0.72, 0.8), '#ffffff'], [bola(0.72, 1.25, -0.12, 0, 1.2, 0.7, 0.8), '#ffffff'], [bola(0.66, -1.3, -0.16, 0, 1.2, 0.66, 0.8), '#ffffff']], 10)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.2
    taruh(awan, i, v3(Math.cos(a) * (R - 5), 11 + acak(i) * 8, Math.sin(a) * (R - 5)), 1.8 + acak(i + 20) * 1.4)
  }
  grup.add(awan)
  const letak = (m: THREE.Object3D, x: number, z: number, s: number, putar = 0) => {
    m.position.set(x, A, z)
    m.scale.setScalar(s)
    m.rotation.y = putar
    grup.add(m)
    return m
  }
  // Rumah berjajar di sekeliling alun-alun, menghadap ke tengah.
  const ATAP = ['#f0785f', '#4fa8d8', '#f2b04a', '#8a7fd6']
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * 1.13 + (i / 12) * Math.PI * 1.26
    const r = 23 + (i % 3) * 1.8
    letak(buatRumah(2.2, 1.3 + (i % 2) * 0.35, ATAP[i % 4]), Math.cos(a) * r, Math.sin(a) * r, 2, -a - Math.PI / 2 + Math.PI)
  }
  ;([[-19, -8, 2], [-21, 6, 1.7], [18, 8.5, 1.9], [-7.6, -14.5, 1.9], [7.4, -14, 2.1], [14, 12.5, 1.6], [-20.5, 12.5, 1.5], [21, -3, 2]] as const).forEach(([x, z, s]) => letak(buatPohon(1), x, z, s))
  ;([[5.4, 6.6, '#a48bf0', 0.3], [6.9, 7.4, '#ff9a4d', -0.5], [-9.4, 10.4, '#4fb48c', 0.6], [9.6, 1.3, PERON, -0.2]] as const).forEach(([x, z, w, p]) => letak(buatWarga(w), x, z, 1.25, p))

  // ---------- Menara jam yang berhenti
  const menara = buatMenaraJam()
  menara.grup.position.set(0, A, -13)
  menara.grup.scale.setScalar(1.22)
  menara.atur(217)

  // ---------- Lampu alun-alun: cahayanya terlihat menyebar
  const tiang = buatTiang(3.2)
  tiang.position.set(XL, A, ZL)
  tiang.scale.setScalar(1.5)
  const YL = A + 3.32 * 1.5
  const cincin = [0, 1, 2].map(() => buatLingkar())
  const gelembung = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), datar(CAHAYA, 0.13))
  gelembung.position.set(XL, YL, ZL)

  // ---------- Rambu, sepeda yang diparkir, dan sepeda yang melaju
  const rambu = buatRambu('30', 0.95, 3.4)
  rambu.position.set(3.2, A, 11)
  const diam = buatSepeda('#8a7fd6', false)
  diam.grup.position.set(SP.x, A + 0.3, SP.z)
  diam.grup.scale.setScalar(1.5)
  const alas = gambar([[cakram(1.6, 0.3).translate(SP.x, A + 0.15, SP.z), KERTAS]])
  const laju = buatSepeda(MERAH)
  const [ukurDiam, ukurLaju] = [buatUkur(), buatUkur()]
  const PS = 2.16 * 1.5
  grup.add(menara.grup, tiang, ...cincin.map((c) => c.mesh), gelembung, rambu, diam.grup, alas, laju.grup, ukurDiam.grup, ukurLaju.grup)

  // ---------- Gerbong datar yang membawa jam cahaya, dan kembarannya yang diam di tepi rel
  const relG = buatRel(XG1 - XG0 + 5)
  relG.grup.position.set((XG0 + XG1) / 2, A + 0.26, ZG)
  const gerbong = new THREE.Group()
  const jam = buatJamCahaya(HG, MERAH, 0.62)
  jam.grup.position.y = 1.2
  const penumpang = buatWarga('#4fb48c')
  penumpang.position.set(-1.25, 0.86, 0)
  const roda = [-1.2, 1.2].map((x) => {
    const m = gambar([[cakram(0.34, 1.5).rotateX(Math.PI / 2), GELAP], [balok(0.5, 0.08, 1.54, 0, 0, 0, 0.02), KERTAS]])
    m.position.set(x, 0.34, 0)
    return m
  })
  gerbong.add(gambar([[balok(4, 0.3, 1.9, 0, 0.72, 0, 0.08), MERAH], [cakram(0.3, 0.3).translate(0, 0.98, 0), GELAP]]), jam.grup, penumpang, ...roda)
  const jejak = new Tali(220, 7)
  const wKuning = new THREE.Color(CAHAYA)
  const jamDiam = buatJamCahaya(HG, PERON, 0.62)
  jamDiam.grup.position.set(XG0 - 2.6, A + 1.46, ZG)
  grup.add(relG.grup, gerbong, jejak.mesh, jamDiam.grup, gambar([[cakram(0.42, 1.3).translate(XG0 - 2.6, A + 0.65, ZG), PERON]]))
  // Cahaya selalu melaju `CV`. Di gerbong yang bergerak, sebagian lajunya terpakai untuk maju.
  const T0 = (2 * (HG - 0.26)) / CV
  const T1 = T0 * gamma(B)

  // ---------- Kereta kota di depan terowongan
  const kereta = buatKeretaKota(LK / SK, PERON)
  kereta.grup.position.set(XK, A + 0.26, ZK)
  kereta.grup.scale.setScalar(SK)
  const rel = buatRel(26)
  rel.grup.position.set(XK + 4.6, A + 0.26, ZK)
  rel.grup.scale.z = 1.3
  const xt = XT + LT / 2
  const terowongan = gambar([
    ...bentukGerbang(XT, 3.5, 4.3),
    ...bentukGerbang(XT + LT, 3.5, 4.3),
    [balok(LT - 0.3, 5.4, 6.4, xt, 2, 0, 0.9), '#8fcf86'],
    [balok(LT - 0.2, 3.7, 3.2, xt, 1.85, 0, 0.05), GELAP],
    [bola(3.4, xt, 3.6, 0, 0.98, 0.62, 1), '#8fcf86'],
  ])
  terowongan.position.set(0, A, ZK)
  const [ukurKereta, ukurTerowongan] = [buatUkur(), buatUkur()]
  grup.add(kereta.grup, rel.grup, terowongan, ukurKereta.grup, ukurTerowongan.grup)

  let [sinar, batas, dekat, tegak, muat, detik] = [0, 0, 0, 0, 0, 0]
  const [diSepeda, diJam] = [v3(0, 0), v3(0, 0)]
  const susun = (waktu: number) => {
    // Lampu: tiga gelombang cahaya yang menyebar dengan laju yang sama. Saat diperiksa, hanya satu.
    cincin.forEach((c, i) => {
      const r = sinar ? (i ? 0 : RC * sinar) : ((waktu * CV * 0.5 + (i * RC) / 3) % RC) || i * 1.7 + 1.3
      c.atur(XL, YL, r, 0.07 * clamp((RC - r) / 2.4, 0, 1) * (sinar ? 1.7 : 1), [A + 0.05, 99], ZL)
    })
    const rg = sinar ? RC * sinar : ((waktu * CV * 0.5) % RC) || 1.3
    gelembung.scale.setScalar(Math.max(0.01, rg))
    gelembung.material.opacity = 0.16 * clamp((RC - rg) / 5, 0, 1)
    rambu.scale.setScalar(1 + 0.16 * Math.sin(batas * Math.PI) * (1 + 0.3 * Math.sin(batas * 30)))

    // Sepeda berkeliling. Saat diperiksa, ia lewat pelan di depan yang diparkir supaya bisa dibandingkan.
    const dekatkan = dekat ? smoothstep(Math.min(dekat, 1 - dekat), 0, 0.22) : 0
    const jarak = waktu * CV * B
    const a = -jarak / RS + 0.9
    const depan = -Math.PI / 2 - (dekat - 0.5) * 0.5
    const kini = dekat ? depan : a
    laju.grup.position.set(SP.x + Math.cos(kini) * RS, A + 0.03, SP.z - Math.sin(kini) * RS)
    // Searah garis singgungnya. Hanya sumbu geraknya yang memendek.
    laju.grup.rotation.y = kini - Math.PI / 2
    laju.grup.scale.set(1.5 / gamma(B), 1.5, 1.5)
    laju.putar(jarak)
    diSepeda.copy(laju.grup.position).setY(A + 2)
    ukurDiam.grup.visible = ukurLaju.grup.visible = dekatkan > 0.02
    if (dekatkan) {
      ukurDiam.atur(SP.x - PS / 2, PS * dekatkan, A + 0.12, SP.z + RS + 1.9)
      ukurLaju.atur(laju.grup.position.x - (PS * 0.8) / 2, PS * 0.8 * dekatkan, A + 0.12, SP.z + RS + 1.1)
    }

    // Gerbong datar: jejak kilatnya miring, sedangkan di jam yang diam tegak lurus.
    const panjang = XG1 - XG0
    const s = waktu * CV * B
    const maju = waktu ? s % panjang : panjang * 0.62
    const besar = clamp(Math.min(maju, panjang - maju) * 1.4, 0.01, 1)
    const xg = XG0 + maju
    gerbong.position.set(xg, A + 0.26, ZG)
    gerbong.scale.set(besar / gamma(B), besar, besar)
    for (const m of roda) m.rotation.z = -s / 0.34
    const t = maju / (CV * B)
    jam.atur(t / T1)
    jamDiam.atur(waktu / T0)
    const lama = Math.min(t, T1 * 2.1)
    jejak.mesh.visible = besar > 0.6 && lama > 0.05
    if (jejak.mesh.visible) jejak.bentuk((u, h) => {
      const lalu = (1 - u) * lama
      h.set(xg - lalu * CV * B, A + 1.46 + jam.y((t - lalu) / T1), ZG + 0.2)
    }, (u) => (0.05 + 0.05 * Math.sin(tegak * Math.PI)) * clamp(u * 6, 0.1, 1), () => wKuning)
    diJam.set(clamp(xg, XG0 + 1.4, XG1 - 1.4), A + 1.4 + HG / 2, ZG)

    // Kereta dan terowongan: garis ukurnya muncul saat diperiksa.
    const m = lunak(clamp(muat * 1.8, 0, 1))
    ukurKereta.grup.visible = ukurTerowongan.grup.visible = muat > 0.01
    if (muat) {
      ukurKereta.atur(XK - LK / 2, LK * m, A + 4.35, ZK + 1.4)
      ukurTerowongan.atur(XT, LT * m, A + 6.4, ZK + 2)
    }
    // Menara: jarumnya mencoba maju, lalu tersangkut lagi.
    menara.atur(217 + (detik ? Math.abs(Math.sin(detik * Math.PI * 3)) * 4 * (1 - detik) : 0))
    menara.dentang(detik ? Math.sin(detik * 30) * 0.1 * (1 - detik) : 0)
  }
  susun(0)

  // Titik pandangnya harus kurang dari 13 satuan dari tepi bendanya, juga saat bendanya sedang di tempat terjauh.
  const sasaran: Sasaran[] = [
    { id: 'lampu', di: v3(XL, YL, ZL + 0.2), r: 1.5, dari: v3(XL + 1.6, YL + 1.2, ZL + 13), peraga: (u) => (sinar = u) },
    { id: 'rambu', di: v3(3.2, A + 3.4, 11.2), r: 1.4, dari: v3(2.2, A + 4.1, 20.5), peraga: (u) => (batas = u) },
    { id: 'sepeda', di: diSepeda, r: 1.8, dari: v3(SP.x + 0.6, A + 6.4, SP.z + 10.6), peraga: (u) => (dekat = u) },
    { id: 'jamcahaya', di: diJam, r: 1.8, dari: v3(-10.4, A + 4.6, ZG + 13), peraga: (u) => (tegak = u) },
    { id: 'kereta', di: v3(XK, A + 2.2, ZK + 1.2), r: 3, dari: v3(XK + 2.6, A + 5.8, ZK + 15.8), peraga: (u) => (muat = u) },
    { id: 'menara', di: v3(0, A + menara.muka.y * 1.22, -13 + menara.muka.z * 1.22), r: 1.8, dari: v3(0.8, 3.6, 2.4), peraga: (u) => (detik = u) },
  ]
  return {
    grup,
    kabut: [36, 96],
    label: [],
    terapkan() {},
    detak: (_dt, waktu) => susun(waktu),
    terbang: {
      awal: v3(0, 3.6, 27),
      laju: 9,
      halang: 0.01,
      luar: R - 7,
      sasaran,
      batas(q) {
        q.y = clamp(q.y, A + 1.6, 14)
        // Tidak menembus menara, kereta, dan terowongannya.
        for (const [x, z, r, atas] of [[0, -13, 4.4, 9], [xt, ZK, 5.6, A + 6.5], [XK - 2, ZK, 3, A + 3.6], [XK + 2, ZK, 3, A + 3.6]] as const) {
          const d = Math.hypot(q.x - x, q.z - z)
          if (q.y < atas && d < r) [q.x, q.z] = [x + ((q.x - x) / (d || 1)) * r, z + ((q.z - z) / (d || 1)) * r]
        }
      },
    },
  }
}
