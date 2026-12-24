import * as THREE from 'three'
import { KUNING, MERAH, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, panah, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { BESI } from '../../induksi-magnet/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, geserLabel, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatAdegan } from '../adegan.ts'
import { GELAP, balok, buatEsKrim, buatGas, buatTermo, kelok, warnaSuhu } from '../benda.ts'
import { ARAH, DINGIN, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const [HIJAU, TUA, MUDA] = ['#2fa37a', '#1f7c5c', '#cfe3f7']
const tidur = (r: number, p: number, x: number, y: number, z = 0) => cakram(r, p).rotateX(Math.PI / 2).translate(x, y, z)
const baring = (r: number, p: number, x: number, y: number, z = 0) => cakram(r, p).rotateZ(Math.PI / 2).translate(x, y, z)
const c = new THREE.Color()

// ================================================================ Gerbong es yang dibelah, dan mesin pendinginnya
/** Pusat gagang pompa dan jarak ayunnya ke atas atau ke bawah. */
const [XP, YG, AYUN] = [3.2, -0.75, 0.55]
/** Panjang ayunan seluruhnya sampai gerbongnya cukup dingin. */
const JAUH = 7.6
function buatGerbong(alat: Alat) {
  const grup = new THREE.Group()
  const jalur = [...kelok(-3.9, 0.7, 2.15, 1.6, 1, 0.1), v3(1.9, 0.7, 0.1), v3(1.9, -1.4, 0.1), v3(2.5, -2.5, 0.1), v3(XP, -2.7, 0.1), v3(4, -2.4, 0.1), v3(4.55, -1.2, 0.1), ...kelok(4.35, 2.35, 0.25, 2.2, 4, 0.1).slice(0, -1), v3(1.9, 2.95, 0.1), v3(-1, 3, 0), v3(-3.6, 2.95, 0)]
  const kurva = new THREE.CatmullRomCurve3(jalur, true)
  const letak = kurva.getSpacedPoints(400)
  const dekat = (x: number, y: number) => letak.reduce((a, p, i) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(letak[a].x - x, letak[a].y - y) ? i : a), 0) / 400
  const [POMPA, KATUP] = [dekat(XP, -2.7), dekat(1.5, 2.98)]
  const pipanya = new THREE.Mesh(new THREE.TubeGeometry(kurva, 420, 0.13, 8, true), datar('#8fa3c4', 0.5))
  const NT = 44
  const tetes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.105, 12, 9), new THREE.MeshBasicMaterial(), NT)
  tetes.frustumCulled = false
  const roda = [-3.1, 0.1].map((x) => {
    const m = gambar([[new THREE.TorusGeometry(0.5, 0.12, 10, 36), MERAH], [cakram(0.16, 0.3).rotateX(Math.PI / 2), GELAP], ...[0, 1, 2].map((i): Bagian => [balok(0.96, 0.1, 0.1).rotateZ((i * Math.PI) / 3), '#ff8f7e'])])
    m.position.set(x, -2.82, 0.9)
    return m
  })
  const krim = [-3.5, -2.45, -1.4].map((x, i) => {
    const m = buatEsKrim([['#ff9fc0', '#fff3d6'], ['#9be08a', '#ffd9a8'], ['#c9a2ff', '#ffe58a']][i])
    m.position.set(x, 0.02, 0.35)
    grup.add(m)
    return m
  })
  const lelehan = gambar([-3.5, -2.45, -1.4].map((x, i): Bagian => [bola(0.32, x, -1.02, 0.45, 1.1, 0.16, 0.8), ['#ff9fc0', '#9be08a', '#c9a2ff'][i]]))
  const beku = buatBanyak([[new THREE.SphereGeometry(0.1, 10, 8), '#ffffff']], 40)
  const udara = buatGas(28, undefined, 0.11)
  const termo = buatTermo(2, DINGIN.akhir - 2, DINGIN.awal, 10)
  termo.grup.position.set(0.55, -0.95, 0.5)
  const gagang = gambar([[cakram(0.12, 1.7).translate(0, -0.85, 0), '#dfe5f0'], [balok(1.5, 0.3, 0.34, 0, 0, 0, 0.12), KUNING]])
  const masuk = [0, 1, 2].map(() => panah(0.55, '#4aa5f5', 0.06))
  const keluar = [0, 1, 2].map(() => panah(0.6, '#ff7b2e', 0.07))
  grup.add(
    gambar([
      // Dinding gerbongnya tebal karena berisi penyekat.
      [balok(6, 0.36, 2, -1.5, 2.62), MUDA], [balok(6, 0.36, 2, -1.5, -1.98), MUDA], [balok(0.36, 4.6, 2, -4.42, 0.3), MUDA], [balok(0.36, 4.6, 2, 1.42, 0.3), MUDA], [balok(5.6, 4.4, 0.12, -1.5, 0.3, -0.95), '#eaf4fd'],
      [balok(6.6, 0.34, 1.7, -1.5, -2.32), '#3f4761'], [balok(3.5, 0.12, 1.2, -2.45, -1.1, 0.1), '#9fc4e6'],
      [balok(10.2, 0.2, 0.4, 0.1, -3.55, 0.9, 0.05), BESI], ...Array.from({ length: 9 }, (_, i): Bagian => [balok(0.5, 0.2, 1.5, -4.4 + i * 1.13, -3.74, 0.6, 0.05), '#a8683f']),
      // Rumah pompa dan papan kondensornya.
      [cakram(0.62, 1.5).translate(XP, -2.35, 0), '#3c4560'], [new THREE.TorusGeometry(0.6, 0.09, 8, 36).rotateX(Math.PI / 2).translate(XP, -1.62, 0), KUNING], [balok(1.7, 0.2, 1.3, XP, -3.16, 0), GELAP],
      [balok(2.5, 2.5, 0.1, 3.35, 1.25, -0.3, 0.05), '#ffe0c4'], ...[2.3, 4.4].map((x): Bagian => [balok(0.1, 2.6, 0.24, x, 1.25, -0.2, 0.04), GELAP]),
      [new THREE.ConeGeometry(0.26, 0.4, 16).rotateZ(Math.PI / 2).translate(1.7, 2.98, 0.1), '#2fbf8f'], [new THREE.ConeGeometry(0.26, 0.4, 16).rotateZ(-Math.PI / 2).translate(1.34, 2.98, 0.1), '#2fbf8f'],
    ]),
    pipanya, tetes, ...roda, lelehan, beku, udara.mesh, termo.grup, gagang, ...masuk, ...keluar,
  )
  const p = v3(0, 0)
  let alir = 0
  return {
    grup,
    yT: (d: number) => -0.95 + termo.y(d),
    /** `u`: sejauh mana gerbongnya sudah dingin. `gerak`: seberapa kencang pompanya. */
    detak(u: number, y: number, gerak: number, nyata: number, waktu: number) {
      const d = lerp(DINGIN.awal, DINGIN.akhir, u)
      if (!alat.still) alir = (alir + nyata * (0.012 + 0.16 * gerak)) % 1
      for (let i = 0; i < NT; i++) {
        const v = (i / NT + alir) % 1
        taruh(tetes, i, letak[Math.floor(v * 400)])
        // Sebelum dipompa, seluruh cairannya masih bersuhu udara.
        const T = v > POMPA && v < KATUP ? lerp(760, 380, (v - POMPA) / (KATUP - POMPA)) : 200
        tetes.setColorAt(i, warnaSuhu(lerp(330, T, clamp(u * 5, 0, 1)), c))
      }
      tetes.instanceColor!.needsUpdate = true
      gagang.position.set(XP, YG + y, 0.1)
      termo.baca(d)
      // Warna udaranya dilebihkan supaya selisih 38 derajat terlihat jelas.
      const T = lerp(560, 190, u)
      udara.jalan(alat.still ? 0 : nyata, lerp(1.5, 0.75, u), { x: [-4.1, 1.15], y: [-1.7, 1.4], z: [-0.8, -0.1] })
      udara.warnai(T)
      krim.forEach((m) => m.scale.set(1.12, lerp(0.86, 1.12, u), 1.12))
      lelehan.scale.setScalar(1)
      lelehan.visible = u < 0.7
      for (let i = 0; i < 40; i++) {
        const q = letak[Math.floor((i / 40) * POMPA * 0.62 * 400)]
        p.set(q.x, q.y + (i % 2 ? 0.15 : -0.13), q.z + 0.12)
        taruh(beku, i, p, clamp(u * 3 - 0.6 - (i % 7) * 0.2, 0.001, 1) * (0.8 + (i % 3) * 0.4))
      }
      const denyut = (waktu * 0.8) % 1
      const s = clamp(u * 6, 0, 1) * (u < 1 ? 0.35 + gerak : 0.6)
      masuk.forEach((m, i) => {
        m.position.set(-3 + i * 1.35, lerp(0.95, 1.3, (denyut + i * 0.3) % 1), 0.75)
        m.rotation.z = Math.PI / 2
        m.scale.setScalar(Math.max(0.001, Math.min(1, s)))
      })
      keluar.forEach((m, i) => {
        m.position.set(4.6 + 0.25 * ((denyut + i * 0.3) % 1), 0.45 + i * 0.75, 0.5)
        // Yang dibuang selalu lebih banyak daripada yang diambil.
        m.scale.setScalar(Math.max(0.001, Math.min(1.25, s * 1.25)))
      })
    },
  }
}

// ================================================================ Sendiri atau dipaksa
/** Lima peristiwa. `dari` dan `ke` menunjuk sisi kalornya: 0 kiri, 1 kanan. */
const [XK, YA] = [2.55, -1.15]
function buatArah(alat: Alat) {
  const grup = new THREE.Group()
  const matahari = () => gambar([[bola(0.62), KUNING], ...Array.from({ length: 8 }, (_, i): Bagian => [balok(0.42, 0.16, 0.16, 0.98, 0, 0, 0.06).rotateZ((i * Math.PI) / 4), '#ffb02e'])])
  const awan = () => gambar([[bola(0.62, -0.55, 0, 0), '#ffffff'], [bola(0.8, 0.1, 0.2, 0), '#ffffff'], [bola(0.55, 0.8, 0, 0), '#ffffff']])
  const krim = buatEsKrim()
  krim.position.y = 0.95
  krim.scale.setScalar(1.35)
  const bangku = gambar([[balok(2.3, 0.18, 1, 0, 0.36), '#c9743f'], [balok(2.3, 0.6, 0.14, 0, 1, -0.45), '#c9743f'], ...[-0.9, 0.9].map((x): Bagian => [balok(0.16, 0.4, 0.8, x, 0.16), GELAP])])
  const leleh = gambar([[bola(0.7, 0, 0.48, 0.3, 1.2, 0.12, 0.7), '#ff9fc0']])
  const esKrim = new THREE.Group().add(krim, bangku, leleh)
  const krim2 = [-0.55, 0.55].map((x, i) => {
    const m = buatEsKrim(i ? ['#9be08a', '#ffd9a8'] : undefined)
    m.position.set(x, 0.92, 0.2)
    return m
  })
  const gerbong = new THREE.Group().add(gambar([[balok(2.5, 0.2, 1.4, 0, 0.2), MUDA], [balok(2.5, 0.2, 1.4, 0, 2.15), MUDA], [balok(0.2, 1.8, 1.4, -1.2, 1.18), MUDA], [balok(0.2, 1.8, 1.4, 1.2, 1.18), MUDA], [balok(2.3, 1.8, 0.1, 0, 1.18, -0.6), '#eaf4fd']]), ...krim2)
  const kaca = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.62, 1.7, 40, 1, true).translate(0, 0.95, 0), datar('#bfe3ff', 0.4))
  const air = gambar([[cakram(0.6, 1.05, 0.68).translate(0, 0.65, 0), '#57b4f5']])
  const es = gambar([[balok(0.62, 0.62, 0.62, 0, 0, 0, 0.1).rotateY(0.5).translate(-0.22, 0.5, 0.1), '#c9ecff'], [balok(0.6, 0.6, 0.6, 0, 0, 0, 0.1).rotateY(1).rotateZ(0.3).translate(0.24, 0.62, -0.05), '#a9ddfb'], [balok(0.56, 0.56, 0.56, 0, 0, 0, 0.1).rotateY(0.2).rotateZ(-0.2).translate(-0.06, 1.12, 0.05), '#dff4ff']])
  const gelas = new THREE.Group().add(air, es, kaca)
  const cerobong = gambar([[cakram(0.5, 1.3).translate(0, 0.65, 0), '#48506b'], [cakram(0.56, 0.45, 0.8).translate(0, 1.5, 0), '#5d6885'], [new THREE.TorusGeometry(0.78, 0.09, 8, 36).rotateX(Math.PI / 2).translate(0, 1.74, 0), KUNING]])
  const kerangka = gambar([[new THREE.TorusGeometry(0.86, 0.15, 12, 44).translate(0, 1.05, 0), GELAP], ...[0, 1, 2].map((i): Bagian => [balok(1.6, 0.14, 0.14).rotateZ((i * Math.PI) / 3).translate(0, 1.05, 0), GELAP]), [tidur(0.2, 0.36, 0, 1.05), KUNING]])
  const kampas = new THREE.Mesh(balok(0.4, 0.95, 0.5, 1.12, 1.05, 0.05, 0.12), new THREE.MeshToonMaterial({ color: '#ea4335' }))
  const rem = new THREE.Group().add(kerangka, kampas)
  const sinar = matahari()
  sinar.position.y = 1.35
  const angin = awan()
  angin.position.y = 1.25
  type Kasus = { benda: [THREE.Object3D | null, THREE.Object3D | null]; nama: [string, string]; T: [number, number]; dari: 0 | 1 }
  const KASUS: Kasus[] = [
    { benda: [sinar, esKrim], nama: ['Udara hangat', 'Es krim'], T: [600, 200], dari: 0 },
    { benda: [gerbong, angin], nama: ['Gerbong es', 'Udara luar'], T: [200, 520], dari: 0 },
    { benda: [gelas, sinar], nama: ['Air', 'Udara siang'], T: [280, 560], dari: 0 },
    { benda: [cerobong, null], nama: ['Cerobong', 'Langit'], T: [480, 330], dari: 0 },
    { benda: [rem, angin], nama: ['Rem panas', 'Udara'], T: [860, 330], dari: 0 },
  ]
  const alas = [0, 1].map((i) => {
    const m = new THREE.Mesh(balok(3, 0.6, 1.9, 0, 0, 0, 0.16), new THREE.MeshToonMaterial())
    m.position.set(i ? XK : -XK, YA - 0.32, 0)
    grup.add(m)
    return m
  })
  const rak = [0, 1].map((i) => {
    const g = new THREE.Group()
    g.position.set(i ? XK : -XK, YA, 0)
    grup.add(g)
    return g
  })
  // Pompa di tengah: hanya bekerja kalau arahnya melawan aliran alaminya.
  const kincir = gambar([[tidur(0.6, 0.5, 0, 0), '#3c4560'], ...[0, 1, 2].map((i): Bagian => [balok(0.98, 0.16, 0.12, 0, 0, 0.3, 0.05).rotateZ((i * Math.PI) / 3), KUNING])])
  kincir.position.set(0, YA + 0.35, 0)
  const petir = gambar([[new THREE.ExtrudeGeometry(new THREE.Shape([[0.1, 0.5], [-0.22, -0.06], [0, -0.06], [-0.1, -0.5], [0.24, 0.1], [0.02, 0.1]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.12, bevelEnabled: false }).scale(1.5, 1.5, 1), KUNING]])
  petir.position.set(0, YA + 1.75, 0.2)
  const N = 16
  const kalor = buatBanyak([[new THREE.SphereGeometry(0.15, 14, 10), '#ff7b2e']], N)
  const NA = 30
  const asap = buatBanyak([[new THREE.SphereGeometry(0.34, 14, 10), '#ffffff']], NA)
  const isi = gambar([[balok(1, 0.36, 0.2, 0.5, 0, 0, 0.06), KUNING]])
  isi.position.set(-1.3, -3, 0.3)
  const tulisan = cetak('Entropi total', 0.34, '#ffffff')
  tulisan.position.set(-2.6, -3, 0.26)
  grup.add(kincir, petir, kalor, asap, isi, tulisan, gambar([[balok(7.6, 0.66, 0.3, 0, -3, 0, 0.12), GELAP]]))
  const p = v3(0, 0)
  let [putar, lama] = [0, -1]
  return {
    grup,
    /** `n`: peristiwa ke berapa. `u`: sejauh mana peristiwanya sudah terjadi. */
    detak(n: number, u: number, nyata: number) {
      const k = KASUS[n]
      const dipaksa = ARAH[n].aksi === 'usaha'
      if (n !== lama) {
        lama = n
        rak.forEach((g, i) => {
          g.clear()
          if (k.benda[i]) g.add(k.benda[i])
        })
      }
      // Tanpa usaha, suhunya mendekat. Dengan usaha, suhunya malah menjauh.
      const [a, b] = k.T
      const s = lunak(u)
      const tengah = (a + b) / 2
      const suhu = dipaksa ? [a - 60 * s, b + 90 * s] : [lerp(a, tengah, s * 0.8), lerp(b, tengah, s * 0.8)]
      alas.forEach((m, i) => (m.material as THREE.MeshToonMaterial).color.copy(warnaSuhu(suhu[i], c)))
      krim.scale.set(1.35 + 0.25 * s, 1.35 * (1 - 0.45 * s), 1.35 + 0.1 * s)
      krim.position.y = 0.95 - 0.12 * s
      leleh.scale.setScalar(Math.max(0.001, s))
      es.scale.setScalar(Math.max(0.001, n === 2 ? s : 0.001))
      air.scale.y = Math.max(0.05, 1 - 0.9 * s)
      ;(kampas.material as THREE.MeshToonMaterial).color.copy(warnaSuhu(suhu[0], c))
      kincir.visible = petir.visible = dipaksa && u > 0.02
      const muncul = Math.max(0.001, Math.min(1, u * 5))
      kincir.scale.setScalar(muncul)
      petir.scale.setScalar(muncul)
      if (!alat.still) putar -= nyata * 7
      kincir.rotation.z = putar
      const jalan = n !== 3 && u > 0.02 && u < 1
      for (let i = 0; i < N; i++) {
        const v = clamp(u * 1.9 - (i / N) * 0.9, 0, 1)
        const turun = dipaksa ? 0.35 : 1
        p.set(lerp(-XK + 1.1, XK - 1.1, v), YA + turun + Math.sin(v * Math.PI) * (dipaksa ? 0 : 0.7) + Math.sin(i * 2.4) * 0.28, 0.75)
        taruh(kalor, i, p, jalan ? Math.min(1, v * 8, (1 - v) * 8) : 0.0001)
      }
      asap.visible = n === 3
      if (asap.visible)
        for (let i = 0; i < NA; i++) {
          const [x, y] = [((i * 0.618) % 1) * 2 - 1, ((i * 0.754) % 1) * 2 - 1]
          p.set(lerp(-XK + x * 0.62 * Math.sqrt(1 - y * y), x * 4, s), lerp(YA + 2.35 + y * 0.6, 1.4 + y * 1.9, s), Math.sin(i * 1.9) * lerp(0.4, 0.9, s))
          taruh(asap, i, p, lerp(0.8, 1.15, s))
        }
      isi.scale.x = lerp(0.7, 4.7, s)
    },
    label: (x: number, n: number): Label[] => KASUS[n].nama.map((teks, i): Label => ({ teks, di: v3(x + (i ? XK : -XK), YA - 0.62, 0.9), ke: [0, 30] })),
  }
}

// ================================================================ Tanjakan terakhir
const REL = [v3(-16, -3.1), v3(-6, -3.1), v3(-3.6, -2.75), v3(-0.8, -1.15), v3(1.1, 0.25), v3(2.5, 0.7), v3(14, 0.7)]
/** Letak lokomotif di relnya (x), dari peron bawah sampai desa. */
const [MULAI, TIBA] = [-1.7, 2.75]
/** Kendaraan kecil yang rodanya menyentuh y nol dan menghadap ke kanan. */
function kendaraan(bagian: Bagian[], roda: number[], r: number) {
  const g = new THREE.Group()
  const putar = roda.map((x) => {
    const m = gambar([[new THREE.TorusGeometry(r - 0.05, 0.06, 8, 28), MERAH], ...[0, 1].map((i): Bagian => [balok(r * 1.7, 0.07, 0.07).rotateZ((i * Math.PI) / 2), '#ff8f7e'])])
    m.position.set(x, r, 0.42)
    g.add(m)
    return m
  })
  g.add(gambar(bagian))
  return { g, putar, r }
}
function buatGunung(alat: Alat) {
  const grup = new THREE.Group()
  const kurva = new THREE.CatmullRomCurve3(REL, false, 'centripetal')
  const PJ = kurva.getLength()
  const letak = kurva.getSpacedPoints(400)
  const [awal, akhir] = [MULAI, TIBA].map((x) => letak.findIndex((t) => t.x >= x) / 400)
  const bentuk = (titik: [number, number][], z: number, warna: string) => {
    const s = new THREE.Shape()
    s.moveTo(...titik[0])
    s.splineThru(titik.slice(1).map(([a, b]) => new THREE.Vector2(a, b)))
    // Dalam sekali, supaya kakinya tidak terlihat terpotong di layar ponsel yang tinggi.
    s.lineTo(titik[titik.length - 1][0], -24)
    s.lineTo(titik[0][0], -24)
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), new THREE.MeshBasicMaterial({ color: warna }))
    m.position.z = z
    return m
  }
  const lereng = kurva.getSpacedPoints(90).map((t): [number, number] => [t.x, t.y - 0.16])
  grup.add(
    bentuk([[-26, 0.4], [-19, 2.2], [-14, -0.6], [-9, 1.6], [-5.6, 0.2], [-1.6, 3], [2.4, 1.6], [6, 3.6], [10, 1.4], [14, 2], [20, 0.6], [26, 2]], -7, '#bfe3cf'),
    bentuk([[-26, -1.4], [-18, -0.4], [-13, -2.2], [-7.4, -0.6], [-3, -1.5], [1.4, 1.3], [5, 1.9], [9, 0.8], [13, 1], [19, 0.2], [26, 1.2]], -4, '#92cfae'),
    bentuk(lereng, -0.75, '#5cb488'),
  )
  // Rel bergerigi seperti di Ambarawa: giginya di tengah, supaya rodanya tidak tergelincir di tanjakan.
  const relnya: Bagian[] = [[pipa(kurva.getSpacedPoints(80), 0.07, 300, 6), BESI]]
  for (let i = 0; i < 125; i++) {
    const [d, t] = [kurva.getPointAt(i / 124), kurva.getTangentAt(i / 124)]
    relnya.push([balok(0.12, 0.13, 0.7, 0, -0.12, 0, 0.03).rotateZ(Math.atan2(t.y, t.x)).translate(d.x, d.y, 0), i % 2 ? '#a8683f' : '#8f5633'])
  }
  const pohon = (x: number, y: number, s: number, z = -0.5): Bagian[] => [[cakram(0.09 * s, 0.6 * s).translate(x, y + 0.3 * s, z), '#a8683f'], [new THREE.ConeGeometry(0.46 * s, 0.95 * s, 14).translate(x, y + 0.95 * s, z), TUA], [new THREE.ConeGeometry(0.36 * s, 0.75 * s, 14).translate(x, y + 1.4 * s, z), HIJAU]]
  const rumah = (x: number, w: string, s = 1): Bagian[] => [[balok(1.15 * s, 0.9 * s, 0.7, x, 0.55 + 0.45 * s, -0.95), '#fff3dc'], [new THREE.ConeGeometry(0.98 * s, 0.62 * s, 4).rotateY(Math.PI / 4).scale(1, 1, 0.6).translate(x, 0.55 + 1.2 * s, -0.95), w], [balok(0.26 * s, 0.5 * s, 0.1, x - 0.2 * s, 0.55 + 0.27 * s, -0.56, 0.03), '#c9743f'], [balok(0.26 * s, 0.26 * s, 0.1, x + 0.26 * s, 0.55 + 0.5 * s, -0.56, 0.03), '#8fd0ff']]
  grup.add(gambar([...relnya, ...pohon(-5.4, -3, 1), ...pohon(-2.6, -2.35, 1.15), ...pohon(-0.3, -0.8, 0.9), ...pohon(0.75, -0.05, 1.05), ...rumah(3.35, MERAH), ...rumah(4.55, '#2f7fe0', 1.15), ...rumah(5.7, '#ff9a4d', 0.9)]))
  // Warga desa di peron. Mereka melompat saat keretanya tiba.
  const warga = [4.1, 4.6, 5.15].map((x, i) => {
    const m = gambar([[new THREE.CapsuleGeometry(0.15, 0.26, 6, 14).translate(0, 0.3, 0), ['#ff9fc0', KUNING, '#7cc4ff'][i]], [bola(0.15, 0, 0.66, 0), ['#c98a5e', '#e0a878', '#a86f48'][i]], [bola(0.16, 0, 0.71, -0.03, 1, 0.8, 1), '#3d2b22']])
    m.position.set(x, 0.72, 0.62)
    grup.add(m)
    return m
  })
  const loko = kendaraan([[baring(0.34, 1.2, 0.25, 0.86), HIJAU], [baring(0.36, 0.3, 0.92, 0.86), '#48506b'], [bola(0.09, 1.1, 0.86, 0), KUNING], [new THREE.TorusGeometry(0.35, 0.035, 8, 28).rotateY(Math.PI / 2).translate(0.3, 0.86, 0), KUNING], [cakram(0.1, 0.42, 0.15).translate(0.86, 1.36, 0), '#48506b'], [bola(0.16, 0.2, 1.2, 0), KUNING], [balok(0.72, 0.86, 0.74, -0.62, 0.98), HIJAU], [balok(0.4, 0.34, 0.78, -0.62, 1.12), '#d7efe6'], [balok(0.96, 0.12, 0.92, -0.62, 1.46, 0, 0.05), MERAH], [balok(2.1, 0.18, 0.72, 0.02, 0.46), '#3f4761'], [balok(0.14, 0.34, 0.86, 1.1, 0.32), MERAH]], [-0.62, 0.05, 0.68], 0.28)
  const es = kendaraan([[balok(1.75, 0.95, 0.8, 0, 0.98), MUDA], [balok(1.9, 0.14, 0.92, 0, 1.5, 0, 0.06), '#2f7fe0'], [balok(1.85, 0.16, 0.7, 0, 0.44), '#3f4761']], [-0.52, 0.52], 0.22)
  const gambarKrim = buatEsKrim()
  gambarKrim.scale.setScalar(0.4)
  gambarKrim.position.set(0, 0.94, 0.46)
  es.g.add(gambarKrim)
  const kursi = kendaraan([[balok(1.75, 0.95, 0.8, 0, 0.98), '#ffd08a'], [balok(1.9, 0.14, 0.92, 0, 1.5, 0, 0.06), MERAH], [balok(1.85, 0.16, 0.7, 0, 0.44), '#3f4761'], ...[-0.52, 0, 0.52].map((x): Bagian => [balok(0.36, 0.4, 0.84, x, 1.08, 0, 0.05), '#8fd0ff'])], [-0.52, 0.52], 0.22)
  const NA = 26
  const asap = buatBanyak([[new THREE.SphereGeometry(0.24, 14, 10), '#fffdf6']], NA)
  const NK = 40
  const kertas = buatBanyak([[balok(0.15, 0.09, 0.03, 0, 0, 0, 0.01), '#ffffff']], NK)
  const WARNA = ['#ea4335', KUNING, '#2fbf8f', '#4aa5f5', '#ff9fc0'].map((w) => new THREE.Color(w))
  for (let i = 0; i < NK; i++) kertas.setColorAt(i, WARNA[i % 5])
  grup.add(loko.g, es.g, kursi.g, asap, kertas)
  const [p, q] = [v3(0, 0), v3(0, 0)]
  const rangkaian = [[loko, 0], [es, 2.02], [kursi, 4.02]] as const
  return {
    grup,
    /** `u`: sejauh mana tanjakannya. `pesta`: lamanya sejak keretanya tiba. */
    detak(u: number, pesta: number, waktu: number) {
      const s = lerp(awal, akhir, u) * PJ
      for (const [k, mundur] of rangkaian) {
        const f = clamp((s - mundur) / PJ, 0, 1)
        kurva.getPointAt(f, k.g.position)
        kurva.getTangentAt(f, q)
        k.g.rotation.z = Math.atan2(q.y, q.x)
        k.g.position.y += 0.05 + (u > 0.01 && u < 0.99 && waktu ? Math.sin(waktu * 22 + mundur) * 0.012 : 0)
        for (const m of k.putar) m.rotation.z = -s / k.r
      }
      // Asapnya tertinggal di belakang dan makin tersebar.
      for (let i = 0; i < NA; i++) {
        const umur = ((i + (waktu * 5) % 1) / NA) * 1
        const f = clamp((s - umur * 4.6 * clamp(u * 6, 0.12, 1)) / PJ, 0, 1)
        kurva.getPointAt(f, p)
        p.x += 0.62 + Math.sin(i * 2.3) * umur * 0.7
        p.y += 1.85 + umur * 2.5 + Math.cos(i * 1.7) * umur * 0.4
        p.z = Math.sin(i * 3.1) * umur * 0.8
        taruh(asap, i, p, (0.45 + umur * 1.7) * Math.min(1, (1 - umur) * 3) * (u > 0.02 || waktu ? 1 : 0.6))
      }
      warga.forEach((m, i) => (m.position.y = 0.72 + (pesta > 0 && !alat.still ? Math.abs(Math.sin(pesta * 6 + i * 1.1)) * 0.3 : 0)))
      kertas.visible = pesta > 0
      if (kertas.visible)
        for (let i = 0; i < NK; i++) {
          const v = alat.still ? 0.35 + ((i * 0.618) % 1) * 0.5 : clamp(pesta / 3.2 - ((i * 0.754) % 1) * 1.1, 0, 1)
          p.set(1.2 + ((i * 0.618) % 1) * 5.4 + Math.sin(v * 9 + i) * 0.2, 4.4 - v * 3.7, 0.9)
          taruh(kertas, i, p, v > 0 && v < 1 ? 1 : 0.0001)
        }
    },
  }
}

const [POMPA, SEKAT, KELUAR, GUNUNG] = [0, 22, 44, 68]
const KOTAK: Record<number, Kotak> = { [POMPA]: [10.5, 8, 0.3, -0.3], [SEKAT]: [8.6, 6.8, SEKAT, -0.1], [KELUAR]: [8.6, 6.6, KELUAR, -0.45], [GUNUNG]: [11.6, 7.8, GUNUNG + 0.8, -0.5] }

export function ruangGerbong(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [gerbong, campur, arah, gunung] = [buatGerbong(alat), buatAdegan('entropi'), buatArah(alat), buatGunung(alat)]
  campur.grup.position.x = SEKAT
  arah.grup.position.x = KELUAR
  gunung.grup.position.x = GUNUNG
  grup.add(gerbong.grup, campur.grup, arah.grup, gunung.grup)
  const panggung = buatPanggung(alat, KOTAK, POMPA)
  let [dingin, lihat, kencang, sebar, sebarTuju, tanjak, tanjakTuju, pesta] = [0, 0, 0, 0, 0, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  const memompa = () => langkah === 'pompa' && !tunggu && !panggung.pindah()
  const gagang = buatAyunan(alat, 'y', AYUN, (jauh) => {
    if (!memompa()) return
    dingin = Math.min(1, dingin + jauh / JAUH)
    kencang = 1
    if (dingin >= 1) alat.tindak('pompa')
  })

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('gerbong'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 2 ? ARAH.length : ke === 2 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      if (ke > 0) dingin = 1
      if (ke > 1) sebarTuju = 1
      if (ke > 3) tanjakTuju = 1
      if ((l?.id ?? 'usai') === langkah) return
      if (!mulai) tunggu = { pompa: 1.8, sekat: 1.4, puncak: 3 }[langkah] ?? 0
      langkah = l?.id ?? 'usai'
      if (mulai) [lihat, sebar, tanjak] = [dingin, sebarTuju, tanjakTuju]
      panggung.ke(ke > 2 ? GUNUNG : ke > 1 ? KELUAR : ke > 0 ? SEKAT : POMPA)
      gagang.lepas()
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 3) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const w = alat.still ? 0 : waktu

      gagang.sendiri(nyata, memompa() && (oto || dorong > 0))
      kencang = damp(kencang, 0, 2.2, nyata)
      lihat = alat.still ? dingin : damp(lihat, dingin, 6, nyata)
      gerbong.grup.visible = panggung.tampak(POMPA)
      if (gerbong.grup.visible) gerbong.detak(lihat, gagang.kini, kencang, nyata, w)

      sebar = alat.still ? sebarTuju : damp(sebar, sebarTuju, 5, nyata)
      campur.grup.visible = panggung.tampak(SEKAT)
      if (campur.grup.visible) taruhAdegan(alat, campur, { lihat: 'campur', t: sebar > 0.995 ? 3 : sebar * 3 }, nyata, waktu)

      arah.grup.visible = panggung.tampak(KELUAR)
      const ke = jawab ? jawab.ke : Math.min(hitung, ARAH.length - 1)
      if (arah.grup.visible) {
        arah.detak(ke, jawab ? clamp(jawab.u * 1.35, 0, 1) : hitung >= ARAH.length ? 1 : 0, nyata)
        arah.grup.position.x = KELUAR + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      tanjak = alat.still ? tanjakTuju : damp(tanjak, tanjakTuju, 5, nyata)
      if (langkah === 'usai' && tanjak > 0.97) pesta += nyata
      gunung.grup.visible = panggung.tampak(GUNUNG)
      if (gunung.grup.visible) gunung.detak(tanjak, pesta, w)

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === POMPA) {
        const d = lerp(DINGIN.awal, DINGIN.akhir, lihat)
        label.push({ teks: `${Math.round(d) < 0 ? '−' : ''}${Math.abs(Math.round(d))} °C`, di: v3(0.3, gerbong.yT(d), 0.8), ke: [-50, -6] })
        if (langkah === 'pompa') label.push({ teks: 'Kompresor', di: v3(XP - 0.5, -2.4, 0.6), ke: [-46, 34] })
        label.push({ teks: 'Kondensor', di: v3(3.35, 2.5, 0.2), ke: [6, -34] })
      } else if (panggung.kini === SEKAT) label.push(...geserLabel(campur.label, SEKAT))
      else if (panggung.kini === KELUAR) label.push(...arah.label(KELUAR, ke))
      else label.push({ teks: 'Desa di puncak', di: v3(GUNUNG + 4.75, 2.25, -0.9), ke: [0, -46] })
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik: () => (jawab || tunggu || !memompa() ? null : { di: v3(XP, YG + gagang.kini, 0.3), r: 0.75, kena: gagang.dipegang }),
      tekan(p) {
        if (!memompa()) return
        oto = false
        gagang.tekan(p)
      },
      gerak: (p) => void gagang.gerak(p),
      lepas: () => gagang.lepas(),
      alirkan(u) {
        // Udara yang sudah bercampur tidak memisah lagi walaupun tangannya dilepas.
        if (langkah === 'sekat') sebarTuju = Math.max(sebarTuju, u)
        if (langkah === 'puncak') tanjakTuju = u
      },
      bantu: () => void (oto = memompa()),
      maju: () => dingin,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const LATIH = 3
export function latihanGerbong(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [gerbong, campur, arah] = [buatGerbong(alat), buatAdegan('entropi'), buatArah(alat)]
  let [tempuh, kencang, sebar] = [0, 0, 0]
  const gagang = buatAyunan(alat, 'y', AYUN, (jauh) => {
    tempuh += jauh
    kencang = 1
    if (tempuh >= LATIH) latihan.beres()
  })
  grup.add(gerbong.grup, campur.grup, arah.grup)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [10, 8, 0.15, -0.3],
    ganti() {
      ;[tempuh, sebar] = [0, 0]
      gagang.lepas()
    },
    detak(p, u, nyata, waktu) {
      gerbong.grup.visible = p === 'kepal'
      campur.grup.visible = p === 'telapak'
      arah.grup.visible = p === 'tunjuk' || p === 'dua'
      if (p === 'kepal') {
        kencang = damp(kencang, 0, 2.2, nyata)
        // Baru latihan, jadi gerbongnya hanya sedikit lebih dingin.
        const s = clamp(tempuh / LATIH, 0, 1) * 0.35
        gerbong.detak(s, gagang.kini, kencang, nyata, alat.still ? 0 : waktu)
        const d = lerp(DINGIN.awal, DINGIN.akhir, s)
        return [{ teks: `${Math.round(d)} °C`, di: v3(0.3, gerbong.yT(d), 0.8), ke: [-50, -6] }]
      }
      if (p === 'telapak') {
        sebar = Math.max(sebar, u)
        taruhAdegan(alat, campur, { lihat: 'campur', t: sebar * 3 }, nyata, waktu)
        return campur.label
      }
      if (!arah.grup.visible) return []
      const n = p === 'dua' ? 1 : 0
      arah.detak(n, u, nyata)
      return arah.label(0, n)
    },
    pegang: {
      kepal: {
        bidik: () => ({ di: v3(XP, YG + gagang.kini, 0.3), r: 0.75, kena: gagang.dipegang }),
        tekan: gagang.tekan,
        gerak: gagang.gerak,
        lepas: gagang.lepas,
        maju: () => clamp(tempuh / LATIH, 0, 1),
        bantu() {
          tempuh = LATIH
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
