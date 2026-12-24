import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import { bola, cakram, gambar, pipa, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { BESI } from '../../induksi-magnet/benda.ts'
import type { Ruang, Sasaran } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { GELAP, JINGGA, balok, buatApi, buatEsKrim } from '../benda.ts'

const { clamp, lerp } = THREE.MathUtils
/** Jari-jari bengkel, tinggi lantainya, dan jari-jari ketel serta roda. */
const [R, LANTAI, RK, RR] = [27, -5.2, 2.05, 1.62]
const [HIJAU, TUA] = ['#2fa37a', '#1f7c5c']
/** Pusat roda, dan engkolnya. */
const [YR, ZR, ENGKOL] = [LANTAI + 0.25 + RR, 2.35, 0.82]
const X_RODA = [-3.4, 0.1, 3.6]
const X_SIL = 7.2

const baring = (r: number, p: number, x: number, y: number, z = 0) => cakram(r, p).rotateZ(Math.PI / 2).translate(x, y, z)
const tegak = (r: number, h: number, x: number, y: number, z = 0) => cakram(r, h).translate(x, y, z)

/** Roda berjeruji dengan pemberat di seberang engkolnya. */
const roda = (): Bagian[] => [
  [new THREE.TorusGeometry(RR - 0.16, 0.2, 12, 56), MERAH],
  [cakram(0.36, 0.44).rotateX(Math.PI / 2), GELAP],
  ...Array.from({ length: 5 }, (_, i): Bagian => [balok(RR * 2 - 0.4, 0.17, 0.16).rotateZ((i * Math.PI) / 5), '#ff8f7e']),
  [balok(ENGKOL + 0.5, 0.42, 0.22, ENGKOL / 2, 0, 0.16), GELAP],
  [cakram(0.2, 0.6).rotateX(Math.PI / 2).translate(ENGKOL, 0, 0.36), KUNING],
]

/** Bengkel kereta. Lokomotifnya dibelah di sisi depan, jadi isinya terlihat. */
export function ruangLokomotif(): Ruang {
  const grup = new THREE.Group()

  // ---------- Bengkel: lantai, dinding melingkar, jendela, dan balok atap
  const polos = (g: THREE.BufferGeometry, warna: string, side: THREE.Side = THREE.FrontSide) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warna, side }))
  grup.add(
    polos(new THREE.CylinderGeometry(R, R, 26, 72, 1, true).translate(0, LANTAI + 13, 0), '#ffe2bd', THREE.BackSide),
    polos(new THREE.CylinderGeometry(R - 0.1, R - 0.1, 4.4, 72, 1, true).translate(0, LANTAI + 2.2, 0), '#f3b98a', THREE.BackSide),
    polos(new THREE.CircleGeometry(R, 72).rotateX(-Math.PI / 2).translate(0, LANTAI - 0.4, 0), '#e9cfa8'),
    polos(new THREE.ConeGeometry(R + 0.5, 8, 72, 1, true).translate(0, LANTAI + 30, 0), '#f6c79a', THREE.BackSide),
  )
  const JENDELA = 12
  const hias: Bagian[] = []
  for (let i = 0; i < JENDELA; i++) {
    const a = (i / JENDELA) * Math.PI * 2 + 0.26
    const ke = (g: THREE.BufferGeometry, x: number, y: number, r = R - 0.5) => g.translate(x, y, 0).rotateY(-a - Math.PI / 2).translate(Math.cos(a) * r, 0, Math.sin(a) * r)
    const kaca = polos(ke(new THREE.PlaneGeometry(5.4, 7), 0, 5, R - 0.4), i % 3 ? '#a9dcff' : '#c6e9ff', THREE.DoubleSide)
    grup.add(kaca)
    hias.push([ke(balok(6, 0.5, 0.5), 0, 1.4), '#c9743f'], [ke(balok(6, 0.5, 0.5), 0, 8.7), '#c9743f'], [ke(balok(0.5, 7.4, 0.5), -2.8, 5), '#c9743f'], [ke(balok(0.5, 7.4, 0.5), 2.8, 5), '#c9743f'], [ke(balok(0.24, 7, 0.3), 0, 5), '#c9743f'], [ke(balok(5.4, 0.24, 0.3), 0, 5.4), '#c9743f'])
    const b = a + Math.PI / JENDELA
    hias.push([tegak(0.55, 24, Math.cos(b) * (R - 0.7), LANTAI + 12, Math.sin(b) * (R - 0.7)), '#d98a55'])
  }
  grup.add(gambar(hias))

  // ---------- Rel dan bantalannya
  grup.add(
    gambar([
      ...[-1, 1].map((s): Bagian => [balok(44, 0.34, 0.34, 0, LANTAI, s * ZR, 0.05), BESI]),
      ...Array.from({ length: 27 }, (_, i): Bagian => [balok(0.72, 0.3, 6.6, -20.8 + i * 1.6, LANTAI - 0.28, 0, 0.06), '#a8683f']),
    ]),
  )

  // ---------- Badan lokomotif
  const loko = new THREE.Group()
  grup.add(loko)
  const YK = 1.1
  // Kulit ketelnya hanya setengah: sisi depannya terbuka.
  const kulit = new THREE.CylinderGeometry(RK, RK, 8.8, 48, 1, true, Math.PI * 0.28, Math.PI * 1.1).rotateZ(Math.PI / 2).rotateX(-Math.PI * 0.16)
  const dalam = new THREE.Mesh(kulit.clone(), new THREE.MeshBasicMaterial({ color: '#d7efe6', side: THREE.BackSide }))
  const luar = new THREE.Mesh(kulit, new THREE.MeshToonMaterial({ color: HIJAU }))
  for (const m of [dalam, luar]) m.position.set(1, YK, 0)
  const cincin = (x: number, w = KUNING, r = RK + 0.04): Bagian => [new THREE.TorusGeometry(r, 0.12, 10, 56).rotateY(Math.PI / 2).translate(x, YK, 0), w]
  loko.add(
    dalam,
    luar,
    gambar([
      cincin(-3.4), cincin(5.4), cincin(1, '#ffd873', RK + 0.02),
      // Kotak asap dan muka lokomotif.
      [baring(RK + 0.06, 2.3, 6.7, YK), '#48506b'], [baring(1.5, 0.3, 7.95, YK), '#5d6885'], [bola(0.26, 8.15, YK, 0), KUNING],
      [baring(0.62, 0.5, 8.2, YK + 2.5), KUNING], [baring(0.46, 0.2, 8.48, YK + 2.5), '#fffbe2'],
      // Rangka, bemper, dan pijakan.
      [balok(18.4, 0.6, 3.5, -0.3, LANTAI + 3, 0, 0.12), '#3f4761'], [balok(0.6, 1, 5.2, 9, LANTAI + 2.2, 0, 0.14), MERAH], [balok(15.6, 0.18, 0.9, 0.5, YK - 2.35, -2.3), TUA], [balok(8.6, 0.18, 0.9, 4.3, YK - 2.35, 2.35), TUA],
      // Kubah uap dan pipa ke silinder.
      [tegak(0.8, 1, 2.9, YK + 2.4), KUNING], [bola(0.8, 2.9, YK + 2.9, 0, 1, 0.7, 1), KUNING],
      [pipa([v3(6.4, YK + 0.9, 1.7), v3(7, YK + 0.4, 2.5), v3(7.2, YK - 1, 2.8), v3(X_SIL, LANTAI + 2.8, 2.85)], 0.2, 40, 10), JINGGA],
      // Kabin masinis.
      [balok(0.34, 4.8, 4.6, -8.6, 1.3), HIJAU], [balok(0.34, 2.1, 4.6, -4.9, 3.2), HIJAU], [balok(4, 2.1, 0.3, -6.75, 0, -2.2), HIJAU], [balok(0.4, 4.8, 0.4, -6.75, 1.3, -2.2), TUA], [balok(5, 0.4, 5.4, -6.75, 3.9, 0, 0.18), MERAH], [balok(4, 0.3, 4.4, -6.75, LANTAI + 3.4), '#7f8ba8'],
    ]),
  )

  // ---------- Isi ketel: air, pipa api, dan gelembung uap
  const air = new THREE.Mesh(new THREE.CylinderGeometry(RK - 0.12, RK - 0.12, 8.5, 48, 1, false, Math.PI, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).translate(1, YK + 0.35, 0), new THREE.MeshBasicMaterial({ color: '#7cc8f5' }))
  const muka = new THREE.Mesh(new THREE.PlaneGeometry(8.5, (RK - 0.12) * 2).rotateX(-Math.PI / 2).translate(1, YK + 0.36, 0), new THREE.MeshBasicMaterial({ color: '#b7e3fb', side: THREE.DoubleSide }))
  const belah = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2).translate(1, YK - 0.65, 0.96), selaput('#4aa9e8', 2, 0.42))
  belah.renderOrder = 2
  loko.add(muka, belah, gambar([-0.2, -0.72, -1.24].flatMap((y, j) => [0.5, 1.25].map((z): Bagian => [baring(0.17, 8.6, 1, YK + y, z - j * 0.16), '#ff9d5c']))))
  air.visible = false
  const N = 34
  const gelembung = buatBanyak([[new THREE.SphereGeometry(0.17, 12, 9), '#ffffff']], N)
  loko.add(gelembung)

  // ---------- Tungku yang terbuka di depan
  loko.add(
    gambar([
      [balok(3, 0.36, 3.4, -4.9, LANTAI + 2.9), '#b5553f'], [balok(0.36, 4.3, 3.4, -6.3, YK - 1.5), '#c9664d'], [balok(3, 0.36, 3.4, -4.9, YK + 0.8), '#c9664d'], [balok(3, 4.1, 0.3, -4.9, YK - 1.5, -1.6), '#d97a5e'],
      ...[0, 1, 2, 3].map((i): Bagian => [balok(0.14, 0.2, 3, -5.8 + i * 0.6, LANTAI + 3.25), GELAP]),
      ...[-0.7, 0, 0.7].map((x, i): Bagian => [cakram(0.24, 1.9).rotateZ(Math.PI / 2 + (i - 1) * 0.3).rotateY(i * 0.7).translate(-4.9 + x * 0.6, LANTAI + 3.6 + (i % 2) * 0.32, 0.6), '#a8683f']),
    ]),
  )
  const api = buatApi(0.72, 3)
  api.grup.position.set(-4.9, LANTAI + 3.6, 0.9)
  loko.add(api.grup)

  // ---------- Roda, silinder, dan batang engkol di kedua sisi
  const sisi = [1, -1].map((s) => {
    const g = new THREE.Group()
    g.position.z = s * ZR
    const semua = X_RODA.map((x) => {
      const m = gambar(roda())
      m.position.set(x, YR, 0)
      if (s < 0) m.rotation.y = Math.PI
      g.add(m)
      return m
    })
    const gandeng = gambar([[balok(7.4, 0.34, 0.18, 0, 0, 0, 0.08), '#dfe5f0'], ...[-3.5, 0, 3.5].map((x): Bagian => [cakram(0.3, 0.24).rotateX(Math.PI / 2).translate(x, 0, 0), '#dfe5f0'])])
    const batang = gambar([[balok(1, 0.26, 0.16, 0.5, 0, 0, 0.06), '#c3cbdc']])
    const piston = gambar([[baring(0.72, 0.42, 0, 0), BESI], [baring(0.13, 2.4, -1.35, 0), '#dfe5f0'], [balok(0.46, 0.52, 0.4, -2.5, 0), KUNING]])
    g.add(gandeng, batang, piston)
    // Rumah silinder: di sisi depan dibelah supaya pistonnya terlihat.
    const rumah = new THREE.CylinderGeometry(0.98, 0.98, 3.1, 40, 1, true, ...((s > 0 ? [Math.PI * 0.62, Math.PI * 1.05] : [0, Math.PI * 2]) as [number, number])).rotateZ(Math.PI / 2)
    const m = new THREE.Mesh(rumah, new THREE.MeshToonMaterial({ color: '#ffb35c', side: THREE.DoubleSide }))
    m.position.set(X_SIL, YR, 0.55 * s)
    g.add(m, gambar([-1.55, 1.55].map((x): Bagian => [new THREE.TorusGeometry(0.98, 0.13, 10, 40).rotateY(Math.PI / 2).translate(X_SIL + x, YR, 0.55 * s), '#e08a35'])))
    piston.position.set(X_SIL, YR, 0.55 * s)
    const NP = 18
    const uap = buatBanyak([[new THREE.SphereGeometry(0.13, 12, 9), '#ffffff']], NP)
    if (s > 0) g.add(uap)
    loko.add(g)
    return { s, semua, gandeng, batang, piston, uap: s > 0 ? uap : null, NP }
  })

  // ---------- Cerobong dan katup pengaman
  loko.add(gambar([[tegak(0.62, 2.1, 6.8, YK + 2.9), '#48506b'], [cakram(0.72, 0.6, 1.02).translate(6.8, YK + 4.1, 0), '#5d6885'], [new THREE.TorusGeometry(1, 0.1, 8, 40).rotateX(Math.PI / 2).translate(6.8, YK + 4.4, 0), KUNING], [tegak(0.42, 0.9, -1.7, YK + 2.4), KUNING], [new THREE.TorusGeometry(0.44, 0.1, 8, 32).rotateX(Math.PI / 2).translate(-1.7, YK + 2.86, 0), '#e08a35']]))
  const tutup = gambar([[tegak(0.36, 0.3, 0, 0), MERAH], [tegak(0.12, 0.7, 0, 0.4), MERAH]])
  loko.add(tutup)
  const NA = 16
  const asap = buatBanyak([[new THREE.SphereGeometry(0.62, 16, 12), '#fffdf6']], NA)
  const semprot = buatBanyak([[new THREE.SphereGeometry(0.3, 14, 10), '#ffffff']], NA)
  loko.add(asap, semprot)

  // ---------- Isi bengkel: peti es krim, tong, dan lampu gantung
  const peti = (x: number, y: number, z: number, w = '#ffd08a'): Bagian[] => [[balok(2.6, 2, 2, x, y + 1, z, 0.1), w], ...[-0.7, 0.7].map((d): Bagian => [balok(0.24, 2.06, 2.08, x + d, y + 1, z, 0.04), '#c9743f'])]
  const L = LANTAI - 0.4
  grup.add(
    gambar([
      ...peti(-12, L, 9), ...peti(-13.4, L, 11.6, '#bfe6ff'), ...peti(-12.4, L + 2, 9.8, '#bfe6ff'), ...peti(13, L, 9.6), ...peti(13.6, L, -9),
      ...[[-14, -8], [-11.8, -9.4], [11.4, 12.4]].flatMap(([x, z]): Bagian[] => [[tegak(1, 2.4, x, L + 1.2, z), '#5fb0e8'], [new THREE.TorusGeometry(1, 0.1, 8, 36).rotateX(Math.PI / 2).translate(x, L + 1.8, z), GELAP], [new THREE.TorusGeometry(1, 0.1, 8, 36).rotateX(Math.PI / 2).translate(x, L + 0.6, z), GELAP]]),
      ...[-13, 0, 13].flatMap((x): Bagian[] => [[tegak(0.06, 9, x, 17, 7), GELAP], [cakram(1.5, 0.9, 0.4).translate(x, 12.4, 7), '#2f7fe0'], [bola(0.5, x, 11.9, 7), '#fff3a8']]),
    ]),
  )
  ;[[-12.6, 9.4], [13, 9.6]].forEach(([x, z], i) => {
    const e = buatEsKrim(i ? ['#9be08a', '#ffd9a8'] : undefined)
    e.scale.setScalar(1.5)
    e.position.set(x, L + (i ? 3.1 : 5.1), z)
    grup.add(e)
  })

  let [bakar, didih, kerja, putar, buang, semburan] = [0, 0, 0, 0, 0, 0]
  const [p, a, b] = [v3(0, 0), v3(0, 0), v3(0, 0)]
  const puncak = (u: number) => Math.sin(clamp(u, 0, 1) * Math.PI) ** 0.6
  function susun(waktu: number) {
    api.nyala(bakar ? puncak(bakar) * 1.7 : 0, waktu)
    for (let i = 0; i < N; i++) {
      const u = didih ? (didih * 3.2 + i * 0.37) % 1 : 0
      p.set(-3 + ((i * 0.618) % 1) * 8, YK - 1.4 + u * 2.9, 0.55 + ((i * 0.37) % 1) * 0.8)
      taruh(gelembung, i, p, didih ? puncak(didih) * (0.5 + u * 0.9) * Math.min(1, (1 - u) * 5) : 0)
    }
    // Satu putaran roda sama dengan satu langkah maju dan mundur piston.
    const sudut = -(lunak(kerja) * 3 + lunak(putar) * 2) * Math.PI * 2
    for (const { s, semua, gandeng, batang, piston, uap, NP } of sisi) {
      semua.forEach((m) => (m.rotation.z = s > 0 ? sudut : -sudut))
      const [cx, cy] = [Math.cos(sudut) * ENGKOL, Math.sin(sudut) * ENGKOL]
      gandeng.position.set(X_RODA[1] + cx, YR + cy, s * 0.56)
      // Panjang batang engkolnya tetap, jadi letak pistonnya ditentukan sudut rodanya.
      a.set(X_RODA[2] + cx, YR + cy, s * 0.62)
      const PJ = 1.6
      const kepala = a.x + Math.sqrt(PJ * PJ - cy * cy)
      b.set(kepala, YR, s * 0.62)
      batang.position.copy(a)
      batang.scale.x = PJ
      batang.rotation.z = Math.atan2(b.y - a.y, b.x - a.x)
      piston.position.x = X_SIL + clamp(kepala - (X_RODA[2] + PJ), -0.9, 0.9)
      if (uap)
        for (let i = 0; i < NP; i++) {
          const maju = Math.sin(sudut) > 0
          const [x0, x1] = maju ? [X_SIL - 1.4, piston.position.x - 0.3] : [piston.position.x + 0.3, X_SIL + 1.4]
          p.set(lerp(x0, x1, ((i * 0.618 + waktu * 0.13) % 1)), YR + Math.sin(i * 2.3 + waktu) * 0.5, 0.75 + Math.cos(i * 1.7) * 0.2)
          taruh(uap, i, p, kerja ? puncak(kerja) * Math.min(1, Math.abs(x1 - x0) * 2) : 0)
        }
    }
    for (let i = 0; i < NA; i++) {
      const u = (buang * 2 + i / NA) % 1
      p.set(6.8 - u * u * 4.5, YK + 4.6 + u * 5, Math.sin(i * 2.4) * 0.5)
      taruh(asap, i, p, buang ? puncak(buang) * (0.35 + u * 1.5) * Math.min(1, (1 - u) * 4) : 0)
      const v = (semburan * 3 + i / NA) % 1
      p.set(-1.7 + Math.sin(i * 2.1) * v * 0.9, YK + 3.2 + v * 4, Math.cos(i * 2.1) * v * 0.9)
      taruh(semprot, i, p, semburan ? puncak(semburan) * (0.3 + v * 1.1) * Math.min(1, (1 - v) * 4) : 0)
    }
    tutup.position.set(-1.7, YK + 2.95 + (semburan ? puncak(semburan) * 0.45 : 0), 0)
  }
  susun(0)

  const sasaran: Sasaran[] = [
    { id: 'tungku', di: v3(-4.9, YK - 1.4, 1.9), r: 2, dari: v3(-5.6, 0.9, 11.2), peraga: (u) => (bakar = u) },
    { id: 'ketel', di: v3(1, YK + 0.4, 1.7), r: 2.6, dari: v3(0.6, 3, 12), peraga: (u) => (didih = u) },
    { id: 'silinder', di: v3(X_SIL, YR, ZR + 0.9), r: 1.8, dari: v3(8, -1.9, 11.4), peraga: (u) => (kerja = u) },
    { id: 'roda', di: v3(X_RODA[1], YR, ZR + 0.4), r: 2, dari: v3(-1.4, -2.2, 11.4), peraga: (u) => (putar = u) },
    { id: 'cerobong', di: v3(6.8, YK + 3.8, 0), r: 1.6, dari: v3(9.4, 6, 10), peraga: (u) => (buang = u) },
    { id: 'katup', di: v3(-1.7, YK + 3, 0), r: 1.3, dari: v3(-3, 6.4, 8.8), peraga: (u) => (semburan = u) },
  ]
  return {
    grup,
    kabut: [30, 74],
    label: [],
    terapkan() {},
    detak: (_dt, waktu) => susun(waktu),
    terbang: {
      awal: v3(1, 1.6, 22),
      laju: 8,
      halang: 1.6,
      luar: R - 3.5,
      sasaran,
      batas(q) {
        q.y = Math.max(q.y, LANTAI + 1.6)
        // Badan lokomotifnya dianggap lonjong, jadi penjelajah meluncur di sepanjang sisinya.
        const [x, y, z] = [q.x / 12.4, (q.y - 0.4) / 7, q.z / 6.6]
        const d = Math.hypot(x, y, z)
        if (d < 1) q.set((x / d) * 12.4, (y / d) * 7 + 0.4, (z / d) * 6.6)
      },
    },
  }
}
