import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING, datar } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { bola, gambar, pipa, v3, type Bagian } from '../../scenes/tinta.ts'
import { buatBanyak, buatKerumunanAir } from '../bentuk-molekul/benda.ts'
import { air, bakteri, buatAtp, buatKanal, buatLipid, buatMembran, buatPembawa, buatPompa, buatSelDarah, buatSelTumbuhan, glukosa, kalium, kolesterol, natrium, oksigen, petak, rantaiGula } from './benda.ts'
import { BUTIR, NORMAL, diKanan, kadar, nasib, volume, type JenisSel } from './hitung.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const halus = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1)
const angka = (a: unknown) => Number(a)
/** Angka acak yang selalu sama, supaya tampilannya tidak berubah tiap kali dibuka. */
export const acak = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}
const taruh = new THREE.Object3D()
const letakkan = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, besar: number, putar = 0) => {
  taruh.position.set(x, y, z)
  taruh.rotation.set(putar * 0.7, putar, putar * 1.3)
  taruh.scale.setScalar(Math.max(besar, 1e-4))
  taruh.updateMatrix()
  m.setMatrixAt(i, taruh.matrix)
}

// ================================================================ 1. Membran
type Uji = 'O2' | 'air' | 'glukosa' | 'Na'
function adeganMembran(): Adegan {
  const grup = new THREE.Group()
  const [NX, NZ, J] = [14, 4, 0.44]
  const DEPAN = ((NZ - 1) / 2) * J * 0.88
  const [xKanal, xPembawa] = [-1.95, 1.95]
  const lipid = petak(NX, NZ, J).flatMap(([x, z], i) =>
    [0, 1].map((bawah) => {
      const n = i * 2 + bawah
      const a = acak(n) * 6.28
      const r = Math.sqrt(acak(n + 300))
      return { x, z, bawah, asal: [Math.cos(a) * r * 2.9, Math.sin(a) * r * 1.95, (acak(n + 90) - 0.5) * 1.5] as const, miring: acak(n + 500) * 6.28, jeda: acak(n + 700) * 0.35, tersisih: Math.hypot(x - xKanal, z) < 0.74 || Math.hypot(x - xPembawa, z) < 0.98 }
    }),
  )
  const l = buatLipid(lipid.length)
  const kanal = buatKanal()
  const pembawa = buatPembawa()
  pembawa.balik(-1)
  kanal.grup.position.x = xKanal
  pembawa.grup.position.x = xPembawa
  const steroid = [[-0.86, 1], [0.7, 1], [-0.3, -1], [3, 1]].map(([x, s]) => {
    const k = kolesterol()
    k.position.set(x, 0, DEPAN + 0.2)
    k.rotation.z = s > 0 ? 0 : Math.PI
    return k
  })
  const gula = [[xPembawa - 0.25, 1.22], [xKanal, 1.2], [0.42, 1.02]].map(([x, y]) => {
    const r = rantaiGula()
    r.position.set(x, y, 0.1)
    return r
  })
  const kerumunan = buatKerumunanAir(34)
  grup.add(l.mesh, kanal.grup, pembawa.grup, ...steroid, ...gula, kerumunan)

  const zat: Record<Uji, THREE.Object3D> = { O2: oksigen(1.25), air: air(1.25), glukosa: glukosa(1.15), Na: natrium(0.3) }
  // Ion di dalam air selalu dikelilingi molekul air. Selubung inilah yang membuatnya sulit masuk ke lapisan lemak.
  for (const a of [0.5, 2, 3.6, 5.2]) {
    const w = air(0.62)
    w.position.set(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0)
    w.rotation.z = a - Math.PI / 2
    zat.Na.add(w)
  }
  grup.add(...Object.values(zat))
  let uji: Uji = 'O2'
  let [t, tuju, lepas, jalan] = [0, 0, 0, 1]
  const LAMA: Record<Uji, number> = { O2: 3, air: 6.5, glukosa: 3.4, Na: 3.4 }
  const tembus = () => uji === 'O2' || uji === 'air'
  const [kepala, ekor] = [v3(0, 0), v3(0, 0)]
  // Fosfolipid di baris depan yang ditunjuk labelnya.
  const tunjuk = lipid.findIndex((p) => !p.bawah && p.z > DEPAN - 0.01 && Math.abs(p.x + 0.44) < 0.25)
  function letak(waktu: number) {
    const [susun, protein, lengkap] = [clamp(t, 0, 1), halus(clamp(t - 1, 0, 1)), halus(clamp(t - 2, 0, 1))]
    const m = zat[uji]
    const y = tembus() ? lerp(2.5, -2.5, jalan) : 2.35 - 0.92 * Math.abs(Math.sin(Math.min(1, jalan * 1.02) * Math.PI * 2))
    for (const k of Object.values(zat)) k.visible = k === m && lepas > 0 && t > 0.9
    m.position.set(Math.sin(jalan * 9) * 0.05, y, DEPAN)
    m.rotation.z = jalan * (uji === 'Na' ? 1 : 5)
    lipid.forEach((p, i) => {
      const u = halus(clamp((susun - p.jeda) / 0.65, 0, 1))
      const goyang = 1 - u * 0.85
      // Fosfolipid menyingkir saat ada yang menembus.
      const dx = p.x - m.position.x
      const sibak = m.visible && tembus() ? Math.sign(dx || 1) * 0.26 * Math.exp(-dx * dx * 4 - (p.z - DEPAN) ** 2 * 2) * halus(clamp(1.7 - Math.abs(y), 0, 1)) : 0
      const x = lerp(p.asal[0] + Math.sin(waktu * 0.6 + i) * 0.12, p.x + sibak, u)
      const yy = lerp(p.asal[1] + Math.cos(waktu * 0.5 + i * 1.7) * 0.12, 0.03 * Math.sin(p.x * 1.3 + waktu), u)
      const z = lerp(p.asal[2], p.z, u)
      // Berputar lewat jalan terdekat ke arah berdirinya.
      const akhir = p.bawah ? Math.PI : 0
      const awal = akhir + (((p.miring - akhir + Math.PI) % (Math.PI * 2)) - Math.PI)
      const putar = lerp(awal + Math.sin(waktu * 0.7 + i * 2) * 0.3 * goyang, akhir + 0.05 * Math.sin(waktu * 1.6 + i), u)
      l.taruh(i, x, yy, z, putar, p.tersisih ? 1 - protein : 1)
      if (i === tunjuk) {
        kepala.set(x - Math.sin(putar) * 0.86, yy + Math.cos(putar) * 0.86, z)
        ekor.set(x - Math.sin(putar) * 0.2, yy + Math.cos(putar) * 0.2, z)
      }
    })
    l.segarkan()
    for (const g of [kanal.grup, pembawa.grup]) {
      g.visible = protein > 0.01
      g.scale.setScalar(Math.max(0.01, protein))
    }
    for (const g of [...steroid, ...gula]) {
      g.visible = lengkap > 0.01
      g.scale.setScalar(Math.max(0.01, lengkap))
    }
    for (let i = 0; i < 34; i++) {
      const atas = i % 2 ? 1 : -1
      letakkan(kerumunan, i, (acak(i + 40) - 0.5) * 6.4 + Math.sin(waktu * 0.4 + i) * 0.15, atas * (1.55 + acak(i + 80) * 0.95) + Math.cos(waktu * 0.5 + i * 2) * 0.08, (acak(i + 120) - 0.5) * 1.6 - 0.3, 0.42, waktu * 0.3 + i)
    }
    kerumunan.instanceMatrix.needsUpdate = true
    const label: Label[] = []
    if (t < 1.4) label.push({ teks: 'Kepala, suka air', di: kepala.clone(), ke: [-92, -44] }, { teks: 'Ekor, menghindari air', di: ekor.clone(), ke: [96, 58] })
    else if (t < 2.6) label.push({ teks: 'Protein kanal', di: v3(xKanal, 1.1, 0.2), ke: [-24, -52] }, { teks: 'Protein pembawa', di: v3(xPembawa, 1.2, 0.2), ke: [16, -52] }, { teks: 'Fosfolipid', di: kepala.clone(), ke: [0, 128] })
    else label.push({ teks: 'Rantai gula', di: v3(xPembawa + 0.05, 2.05, 0.1), ke: [-104, -16] }, { teks: 'Kolesterol', di: v3(0.7, 0.35, DEPAN + 0.3), ke: [14, 116] }, { teks: 'Protein kanal', di: v3(xKanal, -1.05, 0.2), ke: [-10, 52] })
    if (m.visible && (jalan < 1 ? jalan > 0.25 : true) && t < 2.6) label.push({ teks: tembus() ? (jalan > 0.72 ? 'Lewat' : 'Menembus lapisan lemak') : 'Terpental', di: m.position.clone(), ke: [m.position.y < -1.2 ? 84 : 118, m.position.y < -1.2 ? 6 : -10] })
    adegan.label = label
  }
  const adegan: Adegan = {
    grup,
    kotak: [6.9, 5.7, 0],
    awal: [0.2, -0.24],
    tetap: true,
    label: [],
    atur(a, langsung) {
      tuju = clamp(angka(a.t), 0, 3)
      const baru = angka(a.lepas ?? 0)
      if (a.uji !== uji || baru !== lepas) jalan = 0
      uji = a.uji as Uji
      lepas = baru
      if (langsung) [t, jalan] = [tuju, 1]
      letak(0)
    },
    detak(dt, waktu) {
      if (!dt) return
      t = damp(t, tuju, 9, dt)
      if (lepas) jalan = Math.min(1, jalan + dt / LAMA[uji])
      letak(waktu)
    },
  }
  return adegan
}

// ================================================================ 2. Difusi
type Zat = 'O2' | 'glukosa' | 'Na'
type Butir = { p: THREE.Vector3; laju: THREE.Vector3; kanan: boolean; lintas: number; dari: THREE.Vector3; pintu: number }
const BAK = [3.05, 1.72, 0.55] as const
const PINTU = [0.92, -0.92]
function adeganDifusi(): Adegan {
  const grup = new THREE.Group()
  const dinding = [-1, 1].map((s): Bagian => [new RoundedBoxGeometry(0.16, 3.9, 1.7, 3, 0.07).translate(s * 3.36, 0, 0), '#dfe6f3'])
  const cairan = new THREE.Mesh(new THREE.BoxGeometry(6.56, 3.62, 1.5).translate(0, -0.02, 0), datar('#5cc4ff', 0.16))
  cairan.renderOrder = 3
  grup.add(gambar([...dinding, [new RoundedBoxGeometry(6.88, 0.18, 1.7, 3, 0.07).translate(0, -1.95, 0), '#dfe6f3']]), cairan)
  const tegak = new THREE.Group()
  tegak.rotation.z = -Math.PI / 2
  grup.add(tegak)
  const SKALA = 0.62
  const polos = buatMembran(14, 4, [], 0.43, true)
  const berpintu = { glukosa: buatMembran(14, 4, PINTU.map((y) => [-y / SKALA, 0.98] as const), 0.43, true), Na: buatMembran(14, 4, PINTU.map((y) => [-y / SKALA, 0.8] as const), 0.43, true) }
  tegak.scale.setScalar(SKALA)
  tegak.add(polos.mesh, berpintu.glukosa.mesh, berpintu.Na.mesh)
  const pembawa = PINTU.map((y) => {
    const p = buatPembawa()
    p.grup.position.x = -y / SKALA
    tegak.add(p.grup)
    return { ...p, u: 1 }
  })
  const kanal = PINTU.map((y) => {
    const k = buatKanal()
    k.grup.position.x = -y / SKALA
    tegak.add(k.grup)
    return k
  })
  const bentuk: Record<Zat, () => THREE.Object3D> = { O2: () => oksigen(0.8), glukosa: () => glukosa(0.72), Na: () => natrium(0.2) }
  const badan = Object.fromEntries((['O2', 'glukosa', 'Na'] as const).map((z) => [z, Array.from({ length: BUTIR }, bentuk[z])])) as Record<Zat, THREE.Object3D[]>
  for (const b of Object.values(badan)) grup.add(...b)
  /** Tersebar di 4 kolom dan 5 baris dengan sedikit goyangan, jadi tidak ada yang bertumpuk. */
  const acakDi = (kanan: boolean, i: number) => v3((kanan ? 1 : -1) * (1.2 + (i % 4) * 0.54 + (acak(i * 3 + 1) - 0.5) * 0.3), -1.35 + Math.floor(i / 4) * 0.68 + (acak(i * 3 + 2) - 0.5) * 0.3, lerp(-BAK[2], BAK[2], acak(i * 3 + 3)))
  const butir: Butir[] = Array.from({ length: BUTIR }, (_, i) => {
    const a = acak(i + 900) * 6.28
    return { p: acakDi(false, i), laju: v3(Math.cos(a), Math.sin(a), (acak(i + 77) - 0.5) * 0.6), kanan: false, lintas: -1, dari: v3(0, 0), pintu: 0 }
  })
  let [zat, protein, panas, t, tukar]: [Zat, boolean, boolean, number, number] = ['O2', false, false, 0, 0]
  const boleh = () => zat === 'O2' || protein
  const hitungKanan = () => butir.filter((b) => b.kanan).length
  function sebrangkan(kanan: boolean) {
    // Yang paling dekat ke membran yang menyeberang lebih dulu.
    const calon = butir.filter((b) => b.kanan !== kanan && b.lintas < 0).sort((a, b) => Math.abs(a.p.x) - Math.abs(b.p.x))[0]
    if (!calon) return
    calon.kanan = kanan
    calon.lintas = 0
    calon.dari.copy(calon.p)
    calon.pintu = zat === 'O2' ? clamp(calon.p.y, -1.5, 1.5) : PINTU[Math.abs(calon.p.y - PINTU[0]) < Math.abs(calon.p.y - PINTU[1]) ? 0 : 1]
  }
  function gambarkan() {
    for (const [z, b] of Object.entries(badan)) b.forEach((m, i) => ((m.visible = z === zat), m.visible && (m.position.copy(butir[i].p), (m.rotation.z = zat === 'Na' ? 0 : butir[i].p.x * 2 + i))))
    polos.mesh.visible = zat === 'O2' || !protein
    berpintu.glukosa.mesh.visible = zat === 'glukosa' && protein
    berpintu.Na.mesh.visible = zat === 'Na' && protein
    pembawa.forEach((p) => (p.grup.visible = zat === 'glukosa' && protein))
    kanal.forEach((k) => (k.grup.visible = zat === 'Na' && protein))
    const kanan = hitungKanan()
    adegan.label = [
      { teks: `Kiri: ${BUTIR - kanan}`, di: v3(-2, 2.32), ke: [0, 0], jenis: 'judul' },
      { teks: `Kanan: ${kanan}`, di: v3(2, 2.32), ke: [0, 0], jenis: 'judul' },
      protein && zat !== 'O2' ? { teks: zat === 'Na' ? 'Protein kanal' : 'Protein pembawa', di: v3(0, PINTU[1] - 0.3, 0.5), ke: [92, 66] } : { teks: 'Membran', di: v3(0, -1.5, 0.6), ke: [84, 40] },
    ]
  }
  const adegan: Adegan = {
    grup,
    kotak: [7.3, 5.2, 0.12],
    awal: [0.14, -0.2],
    tetap: true,
    label: [],
    atur(a, langsung) {
      if (a.zat !== zat) for (const b of butir) if (b.lintas >= 0) ((b.lintas = -1), b.p.copy(acakDi(b.kanan, butir.indexOf(b))))
      zat = a.zat as Zat
      protein = a.protein === true
      panas = a.panas === true
      t = angka(a.t)
      if (langsung)
        butir.forEach((b, i) => {
          b.kanan = (i * 7) % BUTIR < diKanan(t, boleh(), panas)
          b.lintas = -1
          b.p.copy(acakDi(b.kanan, i))
        })
      gambarkan()
    },
    detak(dt, waktu) {
      if (!dt) return
      const tuju = diKanan(t, boleh(), panas)
      const kini = hitungKanan()
      const sibuk = butir.filter((b) => b.lintas >= 0).length
      if (kini !== tuju && sibuk < 4) sebrangkan(kini < tuju)
      // Setelah seimbang pun molekulnya tetap bertukar sisi, satu ke kanan dan satu ke kiri.
      tukar += dt * (panas ? 1.7 : 1)
      if (boleh() && t > 0.6 && kini === tuju && tukar > 1.5 && !sibuk) {
        tukar = 0
        sebrangkan(true)
        sebrangkan(false)
      }
      const cepat = (panas ? 1.7 : 1) * 0.95
      for (const b of butir) {
        const s = b.kanan ? 1 : -1
        if (b.lintas >= 0) {
          b.lintas += dt * (panas ? 1.5 : 1) * 0.95
          const u = b.lintas
          const [masuk, keluar] = [-s * 0.86, s * 0.95]
          if (u < 0.4) b.p.set(lerp(b.dari.x, masuk, halus(u / 0.4)), lerp(b.dari.y, b.pintu, halus(u / 0.4)), lerp(b.dari.z, 0.1, u / 0.4))
          else b.p.set(lerp(masuk, keluar, halus((u - 0.4) / 0.6)), b.pintu, 0.1)
          if (u >= 1) {
            b.lintas = -1
            b.laju.set(s * 0.9, acak(waktu) - 0.5, 0.2)
          }
          continue
        }
        // Gerak acak: arahnya sedikit berbelok tiap saat, dan memantul di dinding dan membran.
        const belok = (Math.sin(waktu * 1.3 + b.dari.y * 9 + butir.indexOf(b) * 2.1) * 1.4 + (acak(waktu + butir.indexOf(b)) - 0.5) * 5) * dt
        b.laju.applyAxisAngle(Z, belok)
        b.p.addScaledVector(b.laju, dt * cepat)
        const x = b.p.x * s
        if (x < 0.98) ((b.p.x = s * 0.98), (b.laju.x = s * Math.abs(b.laju.x)))
        if (x > BAK[0]) ((b.p.x = s * BAK[0]), (b.laju.x = -s * Math.abs(b.laju.x)))
        for (const k of ['y', 'z'] as const) {
          const batas = k === 'y' ? BAK[1] - 0.1 : BAK[2]
          if (Math.abs(b.p[k]) > batas) ((b.laju[k] = -Math.sign(b.p[k]) * Math.abs(b.laju[k])), (b.p[k] = Math.sign(b.p[k]) * batas))
        }
      }
      if (zat === 'glukosa')
        pembawa.forEach((p, i) => {
          const lewat = butir.find((b) => b.lintas >= 0 && b.pintu === PINTU[i])
          // Kantongnya terbuka ke sisi asal molekulnya, lalu berbalik membawanya. Di bak ini kiri adalah bagian bawah membran.
          const arah = lewat ? (lewat.kanan ? 1 : -1) * (lewat.lintas < 0.62 ? 1 : -1) : p.u > 0 ? 1 : -1
          p.u = damp(p.u, arah, 9, dt)
          p.balik(p.u)
        })
      for (const m of [polos, berpintu.glukosa, berpintu.Na]) if (m.mesh.visible) m.ombak(waktu)
      gambarkan()
    },
  }
  return adegan
}
const Z = v3(0, 0, 1)

// ================================================================ 3. Osmosis
export function adeganOsmosis(): Adegan {
  const grup = new THREE.Group()
  const darah = buatSelDarah()
  const daun = buatSelTumbuhan()
  darah.grup.rotation.set(0.82, 0, -0.14)
  grup.add(darah.grup, daun.grup)
  const GARAM = 40
  const garam = buatBanyak([[new RoundedBoxGeometry(0.17, 0.17, 0.17, 2, 0.04), '#ffffff']], GARAM)
  const NAIR = 26
  const kerumunan = buatKerumunanAir(NAIR)
  grup.add(garam, kerumunan)
  let [t, tuju] = [1, 1]
  let sel: JenisSel = 'darah'
  function letak(waktu: number) {
    const c = kadar(t)
    const v = volume(c)
    darah.grup.visible = sel === 'darah'
    daun.grup.visible = sel === 'tumbuhan'
    if (sel === 'darah') (darah.atur(v), darah.detak(waktu))
    else daun.atur(v)
    // Banyaknya butir garam di luar sebanding dengan kepekatannya.
    const banyak = Math.min(GARAM, Math.round((13 * c) / NORMAL))
    const [rx, ry] = sel === 'darah' ? [2.45, 1.75] : [2.95, 2.15]
    for (let i = 0; i < GARAM; i++) {
      const a = i * 2.39996
      const r = 1 + acak(i + 5) * 0.34
      letakkan(garam, i, Math.cos(a) * rx * r + Math.sin(waktu * 0.5 + i) * 0.06, Math.sin(a) * ry * r + Math.cos(waktu * 0.4 + i) * 0.06, (acak(i + 20) - 0.5) * 1.3, i < banyak ? 1 : 0, i + waktu * 0.2)
    }
    garam.instanceMatrix.needsUpdate = true
    // Di larutan encer hampir semua airnya masuk, di larutan pekat hampir semua keluar.
    const masuk = c < NORMAL ? lerp(0.5, 0.95, 1 - t) : lerp(0.5, 0.05, t - 1)
    const [ax, ay] = sel === 'darah' ? [darah.jari() * 0.92, darah.jari() * 0.72] : daun.membran()
    for (let i = 0; i < NAIR; i++) {
      const a = (i / NAIR) * Math.PI * 2 + 0.12
      const u = (waktu * 0.24 + ((i * 11) % NAIR) / NAIR) % 1
      const ke = (i * 0.618) % 1 < masuk ? 1 - u : u
      const r = lerp(0.78, 1.5, ke)
      letakkan(kerumunan, i, Math.cos(a) * ax * r, Math.sin(a) * ay * r, sel === 'darah' ? 0.7 : 0.62, 0.4 * Math.sin(Math.PI * u) ** 0.6, i + waktu)
    }
    kerumunan.instanceMatrix.needsUpdate = true
    const n = nasib(sel, c)
    const arah = n === 'tetap' || n === 'flasid' ? 'Air keluar masuk sama banyak' : v > 1 ? 'Air masuk' : 'Air keluar'
    const label: Label[] = [{ teks: arah, di: v3(0, sel === 'darah' ? 2.45 : 2.78), ke: [0, 0], jenis: 'judul' }]
    if (sel === 'tumbuhan') {
      const [mx, my] = daun.membran()
      label.push({ teks: 'Dinding sel', di: v3(-2.45, 1.2, 0.5), ke: [-8, -62] }, { teks: 'Membran sel', di: v3(mx * 0.62, -my * 0.97, 0.4), ke: [72, 66] }, { teks: 'Vakuola', di: v3(0.2, 0.1, 0.5), ke: [-60, 122] })
    } else if (n === 'pecah') label.push({ teks: 'Isi selnya tumpah', di: v3(1.6, 1.7, 0.4), ke: [44, 70] })
    adegan.label = label
  }
  const adegan: Adegan = {
    grup,
    kotak: [6.9, 5.7, 0.1],
    awal: [0.12, -0.22],
    tetap: true,
    label: [],
    atur(a, langsung) {
      // Penggeser di pelajaran hanya 0 sampai 2. Air suling dan air laut di permainan sedikit melewatinya.
      tuju = clamp(angka(a.t), -2, 2.3)
      sel = a.sel as JenisSel
      if (langsung) t = tuju
      letak(0)
    },
    detak(dt, waktu) {
      if (!dt) return
      t = damp(t, tuju, 5, dt)
      letak(waktu)
    },
  }
  return adegan
}

// ================================================================ 4. Transpor aktif
/** Tempat menempel ion di kantong pompa. */
export const SLOT_NA = [[-0.27, -0.62], [0.27, -0.62], [0, -0.16]] as const
export const SLOT_K = [[-0.24, 0.5], [0.24, 0.42]] as const
/** `lebar`: banyaknya fosfolipid di satu baris membrannya. */
export function adeganAktif(lebar = 16) {
  const grup = new THREE.Group()
  const K = 1.28
  const membran = buatMembran(lebar, 4, [[0, 1.32]], 0.42)
  grup.add(membran.mesh)
  const mesin = { pompa: new THREE.Group(), gandeng: new THREE.Group() }
  grup.add(mesin.pompa, mesin.gandeng)

  const pompa = buatPompa()
  pompa.grup.scale.setScalar(K)
  const na = Array.from({ length: 3 }, () => natrium(0.23))
  const k = Array.from({ length: 2 }, () => kalium(0.27))
  const atp = buatAtp()
  mesin.pompa.add(pompa.grup, ...na, ...k, atp.grup)
  // Kerumunan ion yang menunjukkan sisi mana yang pekat.
  const latar = (buat: () => THREE.Object3D, n: number, atas: number, benih: number, induk: THREE.Group) =>
    Array.from({ length: n }, (_, i) => {
      const m = buat()
      const s = i % 2 ? 1 : -1
      m.position.set(s * lerp(1.5, 3.2, acak(i + benih)), atas * lerp(1.55, 2.35, acak(i + benih + 30)), lerp(-0.6, 0.5, acak(i + benih + 60)))
      induk.add(m)
      return { m, y: m.position.y }
    })
  const tetangga = [...latar(() => natrium(0.17), 9, 1, 3, mesin.pompa), ...latar(() => kalium(0.19), 9, -1, 8, mesin.pompa), ...latar(() => kalium(0.19), 1, 1, 15, mesin.pompa), ...latar(() => natrium(0.17), 1, -1, 22, mesin.pompa)]

  const pembawa = buatPembawa()
  pembawa.grup.scale.setScalar(K)
  const naG = [natrium(0.23), natrium(0.23)]
  const gula = glukosa(1.05)
  const AIR = 7
  const susul = Array.from({ length: AIR }, () => air(0.95))
  mesin.gandeng.add(pembawa.grup, ...naG, gula, ...susul)
  tetangga.push(...latar(() => natrium(0.17), 10, 1, 40, mesin.gandeng), ...latar(() => glukosa(0.55), 2, 1, 52, mesin.gandeng), ...latar(() => glukosa(0.55), 8, -1, 61, mesin.gandeng), ...latar(() => natrium(0.17), 1, -1, 70, mesin.gandeng))

  let [t, tuju, macet] = [0, 0, 0]
  let [jenis, ada]: ['pompa' | 'gandeng', boolean] = ['pompa', true]
  const pindah = (m: THREE.Object3D, a: readonly number[], b: readonly number[], u: number, z = 0.35) => m.position.set(lerp(a[0], b[0], halus(u)), lerp(a[1], b[1], halus(u)), z)
  function letak(waktu: number) {
    mesin.pompa.visible = jenis === 'pompa'
    mesin.gandeng.visible = jenis === 'gandeng'
    tetangga.forEach(({ m, y }, i) => (m.position.y = y + Math.sin(waktu * 0.8 + i * 1.9) * 0.07))
    const label: Label[] = [
      { teks: 'Luar sel', di: v3(-2.75, 2.55), ke: [0, 0], jenis: 'judul' },
      { teks: 'Dalam sel', di: v3(-2.7, -2.55), ke: [0, 0], jenis: 'judul' },
    ]
    if (jenis === 'pompa') {
      const s = ada ? t : 0
      const u = (a: number, b: number) => clamp((s - a) / (b - a), 0, 1)
      // 1: terbuka ke dalam sel, -1: terbuka ke luar.
      const balik = lerp(lerp(1, -1, halus(u(1.05, 1.6))), 1, halus(u(3.45, 4)))
      pompa.balik(balik + (macet ? Math.sin(waktu * 26) * 0.05 * macet : 0))
      const tempel = u(0.1, 0.75)
      const lepasP = u(3.1, 3.6)
      atp.grup.visible = ada && s < 1.15
      atp.grup.position.set(lerp(1.7, -0.35, halus(tempel)) + u(0.8, 1.15) * 2.6, lerp(-2.45, -2.2, halus(tempel)) - u(0.8, 1.15) * 0.5, 0.75)
      atp.akhir.visible = s < 0.76
      pompa.fosfat.visible = s >= 0.76 && s < 3.7
      pompa.fosfat.position.set(-0.3 - lepasP * 0.9, -1.52 - lepasP * 0.5, 0.5)
      na.forEach((m, i) => {
        const [x, y] = SLOT_NA[i]
        const naik = u(1.5 + i * 0.1, 1.95)
        pindah(m, [x, lerp(y, y + 0.62, halus(u(1.1, 1.6)))], [(i - 1) * 0.85, 2.05 + (i % 2) * 0.35], naik)
        m.visible = s < 2.95
        m.scale.setScalar(1 - u(2.6, 2.95))
      })
      k.forEach((m, i) => {
        const [x, y] = SLOT_K[i]
        const datang = u(2.2 + i * 0.15, 2.95)
        const turun = u(4.2 + i * 0.1, 4.95)
        pindah(m, [(i ? 1 : -1) * 1.1, 2.4], [x, y], datang)
        if (s > 3.3) m.position.y = lerp(y, y - 0.75, halus(u(3.4, 4)))
        if (turun > 0) pindah(m, [x, y - 0.75], [(i ? 1 : -1) * 0.55, -2.15], turun)
        m.visible = s > 2.05
        m.scale.setScalar(Math.max(0.01, u(2.05, 2.3)))
      })
      if (!ada) label.push({ teks: tuju > 0.3 ? 'Macet: tidak ada ATP' : 'Tidak ada ATP', di: v3(-0.6, -2, 0.6), ke: [104, 22] })
      else if (atp.grup.visible) label.push({ teks: atp.akhir.visible ? 'ATP' : 'ADP', di: atp.grup.position.clone().add(v3(0.8, -0.1)), ke: [48, 26] })
      else if (pompa.fosfat.visible) {
        pompa.fosfat.updateWorldMatrix(true, false)
        label.push({ teks: 'Fosfat', di: grup.worldToLocal(pompa.fosfat.getWorldPosition(v3(0, 0))), ke: [84, 18] })
      }
      if (na[0].visible && s < 1.4) label.push({ teks: 'Tiga Na⁺', di: v3(0.4, -0.75, 0.5), ke: [108, 4] })
      else if (na[0].visible) label.push({ teks: 'Na⁺ lepas ke luar', di: na[2].position.clone(), ke: [70, -26] })
      if (s > 2.5) label.push({ teks: s > 4.4 ? 'K⁺ lepas ke dalam' : 'Dua K⁺', di: k[1].position.clone(), ke: [108, s > 4.4 ? 18 : -30] })
    } else {
      const u = (a: number, b: number) => clamp((t - a) / (b - a), 0, 1)
      pembawa.balik(lerp(-1, 1, halus(u(1.15, 1.85))))
      const turun = 0.8 * halus(u(1.15, 1.85))
      naG.forEach((m, i) => {
        const s = i ? 1 : -1
        pindah(m, [s * 0.95, 2.3], [s * 0.27, 0.72], u(0.1 + i * 0.1, 0.8))
        if (t > 1) m.position.y = 0.72 - turun
        if (t > 2) pindah(m, [s * 0.27, -0.08], [s * 0.95, -2.05], u(2.1, 2.9))
      })
      pindah(gula, [0, 2.45], [0, 0.28], u(0.35, 0.95))
      if (t > 1) gula.position.y = 0.28 - turun
      if (t > 2) pindah(gula, [0, -0.52], [0, -2.25], u(2, 2.8))
      // Air menyusul lewat lapisan lemak dan akuaporin di sekitarnya.
      susul.forEach((m, i) => {
        const j = clamp(u(2.35, 3) * 1.6 - i * 0.08, 0, 1)
        const x = (i % 2 ? 1 : -1) * (1.55 + (i % 4) * 0.42)
        m.visible = j > 0.01
        m.position.set(x, lerp(1.9, -1.75 - (i % 3) * 0.25, halus(j)), 0.85)
      })
      label.push({ teks: 'Glukosa', di: gula.position.clone(), ke: [112, -14] })
      if (t > 2.6) label.push({ teks: 'Air menyusul', di: susul[2].position.clone(), ke: [-20, 46] })
    }
    adegan.label = label
  }
  const adegan: Adegan = {
    grup,
    kotak: [6.9, 6, 0],
    awal: [0.08, -0.16],
    tetap: true,
    label: [],
    atur(a, langsung) {
      const lama = jenis
      jenis = a.mesin === 'gandeng' ? 'gandeng' : 'pompa'
      ada = a.atp !== false
      tuju = angka(a.t)
      if (langsung || lama !== jenis) t = tuju
      letak(0)
    },
    detak(dt, waktu) {
      if (!dt) return
      t = damp(t, tuju, 9, dt)
      macet = damp(macet, jenis === 'pompa' && !ada && tuju > 0.3 ? 1 : 0, 6, dt)
      membran.ombak(waktu)
      letak(waktu)
    },
  }
  return Object.assign(adegan, { na, k })
}

// ================================================================ 5. Vesikel
type Cara = 'fagositosis' | 'reseptor' | 'eksositosis'
/** Jari-jari vesikelnya, dan tinggi lengan membran saat memeluk. */
const VESIKEL: Record<Cara, readonly [jari: number, lengan: number]> = { fagositosis: [1.3, 0.95], reseptor: [1.18, 0], eksositosis: [0.98, 0] }
const RAPAT = 0.235
/** Banyaknya fosfolipid di kiri dan di kanan lekukannya. */
const SISI = 40
const BESAR = 0.4
/**
 * Garis tengah membran. `s` 0: datar, 2: menutup jadi lingkaran, 3: vesikelnya sudah terlepas ke dalam.
 * Lekukannya selalu sepanjang keliling vesikel, jadi luas membrannya tidak pernah bertambah atau hilang.
 */
export function garisMembran(s: number, r: number, lengan: number) {
  const L = 2 * Math.PI * r
  const phi = Math.PI * clamp(s / 2, 0.001, 1)
  const R = L / 2 / phi
  const h = lengan * Math.sin((Math.PI * clamp(s, 0, 2.4)) / 2.4)
  const n = Math.round(L / RAPAT)
  const mulut = R * Math.sin(phi)
  const lekuk = Array.from({ length: n }, (_, i) => {
    const a = -phi + ((i + 0.5) / n) * 2 * phi
    return v3(R * Math.sin(a), h + R * Math.cos(phi) - R * Math.cos(a))
  })
  const sisi = (arah: number) => Array.from({ length: SISI }, (_, i) => v3(arah * (mulut + (i + 0.5) * RAPAT), h * Math.exp(-(((i * RAPAT) / 0.75) ** 2))))
  const lepas = clamp(s - 2, 0, 1)
  lekuk.forEach((p) => (p.y -= halus(lepas) * 1.15))
  const semua = [...sisi(-1).reverse(), ...lekuk, ...sisi(1)]
  // Sudut di mulut lekukannya dihaluskan, selama masih menyambung.
  if (lepas === 0)
    for (let ulang = 0; ulang < 5; ulang++)
      for (let i = 1; i < semua.length - 1; i++) {
        if (s > 1.96 && (i === SISI - 1 || i === SISI || i === SISI - 1 + n || i === SISI + n)) continue
        semua[i].x = (semua[i - 1].x + semua[i].x * 2 + semua[i + 1].x) / 4
        semua[i].y = (semua[i - 1].y + semua[i].y * 2 + semua[i + 1].y) / 4
      }
  const pusat = v3(0, h + R * Math.cos(phi) - R + r - halus(lepas) * 1.15)
  return { semua, n, terlepas: lepas > 0 || s > 1.96, pusat }
}
export function adeganVesikel() {
  const grup = new THREE.Group()
  const BARIS = 3
  const PALING = 2 * SISI + Math.round((2 * Math.PI * 1.3) / RAPAT) + 1
  const KUMAN = 0.8
  const l = buatLipid(PALING * 2 * BARIS, true)
  grup.add(l.mesh)
  const kuman = bakteri()
  const ldl = [0, 1, 2].map(() => gambar([[bola(0.24), KUNING], [bola(0.08, 0.1, 0.12, 0.18), '#fff6d6'], [bola(0.08, -0.1, -0.05, 0.2), '#fff6d6']]))
  const reseptor = Array.from({ length: 7 }, () => gambar([[pipa([v3(0, 0), v3(0, 0.26)], 0.05, 4, 7), '#8a63d2'], [pipa([v3(-0.15, 0.46), v3(-0.1, 0.3), v3(0, 0.24), v3(0.1, 0.3), v3(0.15, 0.46)], 0.05, 14, 7), '#8a63d2']]))
  const klatrin = Array.from({ length: 11 }, () => gambar([[bola(0.12), '#45bcc8']]))
  const PESAN = 12
  const pesan = Array.from({ length: PESAN }, () => gambar([[bola(0.15), '#8a63d2']]))
  const lisosom = new THREE.Group()
  lisosom.add(gambar([[bola(0.52), '#ff8a3d'], ...[[0.2, 0.2], [-0.22, 0.08], [0.02, -0.24], [-0.05, 0.3]].map(([x, y]): Bagian => [bola(0.09, x, y, 0.45), '#ffd9b0'])]))
  grup.add(kuman.grup, ...ldl, ...reseptor, ...klatrin, ...pesan, lisosom)
  let cara: Cara = 'fagositosis'
  let [t, tuju] = [0, 0]
  const tengahnya = v3(0, 0)
  function letak(waktu: number) {
    const keluar = cara === 'eksositosis'
    const s = keluar ? 3 - t : t
    const [r, lengan] = VESIKEL[cara]
    const { semua, n, terlepas, pusat } = garisMembran(s, r, lengan)
    tengahnya.copy(pusat)
    const bagianPutus = (i: number) => terlepas && (i === SISI - 1 || i === SISI - 1 + n)
    let j = 0
    const normal: [number, number][] = []
    for (let i = 0; i < semua.length; i++) {
      // Di vesikel yang sudah lepas, tetangga titik pertama adalah titik terakhirnya.
      const diVesikel = i >= SISI && i < SISI + n
      const a = bagianPutus(i - 1) || i === 0 ? (terlepas && diVesikel ? semua[SISI - 1 + n] : terlepas && i === SISI + n ? semua[SISI - 1] : semua[i]) : semua[i - 1]
      const b = bagianPutus(i) || i === semua.length - 1 ? (terlepas && diVesikel ? semua[SISI] : terlepas && i === SISI - 1 ? semua[SISI + n] : semua[i]) : semua[i + 1]
      const sudut = Math.atan2(b.y - a.y, b.x - a.x)
      normal[i] = [-Math.sin(sudut), Math.cos(sudut)]
      const gelombang = Math.sin(waktu * 1.4 + i * 0.5) * 0.02
      for (let k = 0; k < BARIS; k++) {
        const z = (k - 1) * 0.36
        l.taruh(j++, semua[i].x, semua[i].y + gelombang, z, sudut, BESAR)
        l.taruh(j++, semua[i].x, semua[i].y + gelombang, z, sudut + Math.PI, BESAR)
      }
    }
    for (; j < PALING * 2 * BARIS; j++) l.taruh(j, 0, 0, 0, 0, 0)
    l.segarkan()

    const fago = cara === 'fagositosis'
    const res = cara === 'reseptor'
    kuman.grup.visible = fago
    kuman.cambuk.rotation.x = waktu * 5
    const cerna = clamp(t - 2.75, 0, 0.25) * 4
    // Mula-mula tergeletak di atas membran, lalu ikut ke tengah vesikelnya.
    kuman.grup.position.set(0, lerp(semua[SISI + Math.floor(n / 2)].y + 0.78, pusat.y, halus(clamp(t - 1, 0, 1))), 0)
    kuman.grup.scale.setScalar(KUMAN - cerna * 0.12)
    kuman.cambuk.visible = t < 1.7
    lisosom.visible = fago && t > 2.05
    lisosom.position.set(lerp(3.2, r + 0.72, halus(clamp((t - 2.05) / 0.9, 0, 1))), pusat.y - 0.2, 0.1)
    const tengah = SISI + (n - 1) / 2
    reseptor.forEach((m, i) => {
      m.visible = res
      const p = Math.round(tengah + (i - 3) * (n / 7.6))
      const [nx, ny] = normal[p]
      m.position.set(semua[p].x + nx * 0.4, semua[p].y + ny * 0.4, 0.15)
      m.rotation.z = Math.atan2(ny, nx) - Math.PI / 2
    })
    ldl.forEach((m, i) => {
      m.visible = res
      const di = reseptor[1 + i * 2]
      const [c, d] = [-Math.sin(di.rotation.z), Math.cos(di.rotation.z)]
      const datang = halus(clamp(t / 0.7 - i * 0.2, 0, 1))
      m.position.set(lerp((i - 1) * 1.1 + Math.sin(waktu + i) * 0.08, di.position.x + c * 0.5, datang), lerp(1.75 + (i % 2) * 0.3, di.position.y + d * 0.5, datang), 0.15)
    })
    klatrin.forEach((m, i) => {
      const p = clamp(Math.round(SISI + ((i + 0.5) / 11) * n), SISI, SISI - 1 + n)
      const [nx, ny] = normal[p]
      const ada = res ? halus(clamp(t / 0.8, 0, 1)) * (1 - halus(clamp((t - 2.6) / 0.4, 0, 1))) : 0
      m.visible = ada > 0.02
      m.scale.setScalar(Math.max(0.01, ada))
      m.position.set(semua[p].x - nx * 0.52, semua[p].y - ny * 0.52, 0.1)
    })
    pesan.forEach((m, i) => {
      m.visible = keluar
      const a = i * 2.39996
      const d = Math.sqrt((i + 0.5) / PESAN) * (r - 0.62)
      const pergi = halus(clamp((t - 1.75 - acak(i) * 0.35) / 0.9, 0, 1))
      const sebar = lerp(d, 1.2 + acak(i + 9) * 1.5, pergi)
      m.position.set(Math.cos(a) * lerp(d, sebar, pergi) + Math.sin(waktu + i) * 0.03, lerp(pusat.y + Math.sin(a) * d, 0.75 + acak(i + 30) * 1.6, pergi), 0.1)
    })
    const label: Label[] = [
      { teks: 'Luar sel', di: v3(-2.65, 2.4), ke: [0, 0], jenis: 'judul' },
      { teks: 'Dalam sel', di: v3(-2.6, -3.1), ke: [0, 0], jenis: 'judul' },
    ]
    if (fago) {
      label.push({ teks: 'Bakteri', di: kuman.grup.position.clone().add(v3(0.2, 0.1, 0.4)), ke: t < 1.6 ? [104, -46] : [-20, 106] })
      if (lisosom.visible) label.push({ teks: 'Lisosom', di: lisosom.position.clone(), ke: [26, -74] })
      else if (t > 0.4 && t < 1.8) label.push({ teks: 'Membran memeluk', di: semua[SISI].clone(), ke: [-70, -56] })
    } else if (res) {
      label.push({ teks: 'LDL', di: ldl[1].position.clone(), ke: [92, -44] })
      if (t < 1.8) label.push({ teks: 'Reseptor', di: reseptor[0].position.clone(), ke: [-74, -48] })
      if (t > 0.6 && t < 2.5) label.push({ teks: 'Klatrin', di: klatrin[7].position.clone(), ke: [84, 48] })
    } else label.push(t > 2.1 ? { teks: 'Isinya keluar', di: pesan[4].position.clone(), ke: [84, -40] } : { teks: 'Hormon atau pesan saraf', di: pesan[2].position.clone(), ke: [96, 86] })
    if (terlepas && !(fago && lisosom.visible && t < 2.3)) label.push({ teks: 'Vesikel', di: v3(pusat.x - r * 1.05, pusat.y - 0.1, 0.3), ke: [-66, -22] })
    adegan.label = label
  }
  const adegan: Adegan = {
    grup,
    kotak: [6.7, 6.6, -0.42],
    awal: [0.1, -0.2],
    tetap: true,
    label: [],
    atur(a, langsung) {
      const lama = cara
      cara = (a.cara as Cara) in VESIKEL ? (a.cara as Cara) : 'fagositosis'
      tuju = clamp(angka(a.t), 0, 3)
      if (langsung || lama !== cara) t = tuju
      letak(0)
    },
    detak(dt, waktu) {
      if (!dt) return
      t = damp(t, tuju, 9, dt)
      letak(waktu)
    },
  }
  return Object.assign(adegan, { kuman, lisosom, /** Tengah vesikelnya sekarang. */ pusat: tengahnya, jari: VESIKEL.fagositosis[0] })
}

const BUAT: Record<string, () => Adegan> = { membran: adeganMembran, difusi: adeganDifusi, osmosis: adeganOsmosis, aktif: adeganAktif, vesikel: adeganVesikel }
export const buatAdegan = (bagian: string): Adegan => BUAT[bagian]()
