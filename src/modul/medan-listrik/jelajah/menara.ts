import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, pegas } from '../../jelajah/seret.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { cetak, naik } from '../../sintesis-protein/benda.ts'
import { BESI, GELAP, KERTAS, TEMBAGA, acak, balok, buatAwan, buatKilat, buatLidah, buatMobil, buatOrang, buatPenangkal, buatPohon, buatRumah, buatTanah, buatTitik, patah } from '../benda.ts'
import { AMAN, BAGIAN, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Orang-orangan yang bisa berjalan
/** Berdiri di y = 0, tingginya kira-kira 1,1. */
function buatAnak(baju: string) {
  const grup = new THREE.Group()
  const orang = buatOrang(0.25, baju)
  orang.position.y = 0.78
  const badan = gambar([[cakram(0.2, 0.34, 0.24).translate(0, 0.4, 0), baju]])
  const kaki = [-1, 1].map((s) => {
    const k = gambar([[cakram(0.065, 0.3).translate(0, -0.14, 0), '#3f5f9f'], [balok(0.15, 0.08, 0.22, 0, -0.27, 0.04, 0.03), GELAP]])
    k.position.set(s * 0.1, 0.3, 0)
    grup.add(k)
    return k
  })
  grup.add(orang, badan)
  return {
    grup,
    /** Bagian perjalanan dari `a` ke `b`, dengan kaki yang melangkah. */
    jalan(a: THREE.Vector3, b: THREE.Vector3, u: number) {
      const x = clamp(u, 0, 1)
      const langkah = x > 0 && x < 1 ? Math.sin(x * a.distanceTo(b) * 7) : 0
      grup.position.lerpVectors(a, b, x)
      grup.position.y += Math.abs(langkah) * 0.07
      grup.rotation.y = x > 0 && x < 1 ? Math.atan2(b.x - a.x, b.z - a.z) * 0.6 : 0
      kaki.forEach((k, i) => (k.rotation.x = langkah * (i ? -0.6 : 0.6)))
    },
  }
}

// ================================================================ Sekolah, menara, dan loncengnya
/** Permukaan tanah, lalu ukuran sekolahnya. */
const [GY, W, H] = [-2.6, 3.8, 1.7]
const PUNCAK = v3(0, GY + H * 1.8, 0)
const TIANG = 0.85
const TIP = PUNCAK.clone().setY(PUNCAK.y + TIANG + 0.08)
/** Muka tanah di depan, tempat batang pentanahan kelihatan. */
const MUKA = 1.68
const JALUR = [v3(0, PUNCAK.y, 0.84), v3(1.05, GY + H * 1.8 - (H * 0.8 * 1.05) / (W / 2 + 0.22) + 0.05, 0.86), v3(W / 2 + 0.2, GY + H + 0.03, 0.86), v3(W / 2 + 0.2, GY + 0.75, 0.86), v3(W / 2 + 0.28, GY + 0.05, 1.05), v3(W / 2 + 0.4, GY - 0.05, MUKA)]
const UJUNG = JALUR.at(-1)!
const LONCENG = v3(3.45, GY + 2.15, 0.7)
const RUMPUT = [v3(-3.9, GY, 0.9), v3(-2.55, GY, 1.3), v3(2.8, GY, 1.3), v3(-3.25, GY, 1.3)]
const DALAM = [v3(-0.95, GY + 0.1, 0.05), v3(-0.32, GY + 0.1, -0.1), v3(0.95, GY + 0.1, 0.05), v3(0.32, GY + 0.1, -0.1)]
/** Tiga bagian penangkal, tempat memasangnya, dan namanya. */
const PASANG = [
  { nama: 'Penerima', di: v3(0, PUNCAK.y + 0.42, 0.9) },
  { nama: 'Kabel', di: v3(W / 2 + 0.2, GY + 1.05, 0.95) },
  { nama: 'Pentanahan', di: v3(UJUNG.x, GY - 0.45, 1.7) },
]
const RAK = [-3.3, -1.2, 1.2].map((x) => v3(x, GY - 0.92, 1.95))
const buatBagian = (i: number) =>
  gambar(
    [
      [[cakram(0.075, 0.95, 0.045), BESI], [bola(0.13, 0, 0.5, 0), KUNING], [cakram(0.17, 0.12).translate(0, -0.45, 0), GELAP]] as Bagian[],
      [-0.2, -0.07, 0.07, 0.2].map((y): Bagian => [new THREE.TorusGeometry(0.36, 0.075, 10, 32).rotateX(Math.PI / 2 - 0.35).translate(0, y, 0), TEMBAGA]),
      [[cakram(0.1, 0.8), '#c98a4a'], [new THREE.ConeGeometry(0.1, 0.24, 14).rotateX(Math.PI).translate(0, -0.5, 0), '#c98a4a'], [cakram(0.15, 0.1).translate(0, 0.4, 0), GELAP]] as Bagian[],
    ][i],
  )

type Keadaan = { ada: readonly boolean[]; masuk: number; tali: number; sambar: number; cerah: number }
function buatSekolah(alat: Alat) {
  const grup = new THREE.Group()
  const atap = new THREE.Shape([new THREE.Vector2(-W / 2 - 0.22, 0), new THREE.Vector2(W / 2 + 0.22, 0), new THREE.Vector2(0, H * 0.8)])
  const gedung = gambar([
    [balok(W, 0.14, 1.4, 0, 0.07, 0, 0.04), '#e0b98a'],
    [balok(W, H, 0.12, 0, H / 2, -0.62, 0.03), '#fff3d9'],
    ...[-1, 1].map((s): Bagian => [balok(0.18, H, 1.42, s * (W / 2 - 0.05), H / 2, 0, 0.04), '#ffe3b0']),
    [balok(W, 0.36, 0.12, 0, H - 0.16, 0.66, 0.04), '#ffe3b0'],
    [new THREE.ExtrudeGeometry(atap, { depth: 1.6, bevelEnabled: false }).translate(0, H, -0.8), '#f0785f'],
    // Isi kelasnya: papan tulis dan dua lemari buku.
    [balok(1.5, 0.66, 0.07, 0, 0.98, -0.53, 0.03), '#3f7d5f'],
    [balok(1.64, 0.8, 0.05, 0, 0.98, -0.56, 0.03), '#a9714b'],
    ...[-1, 1].flatMap((s): Bagian[] => [[balok(0.5, 0.8, 0.26, s * 1.45, 0.54, -0.42, 0.04), '#b98250'], ...['#f66554', '#33a4f8', '#2fbf8f'].map((c, i): Bagian => [balok(0.11, 0.26, 0.1, s * 1.45 - 0.13 + i * 0.13, 0.7, -0.27, 0.02), c])]),
  ])
  gedung.position.y = GY
  const nama = cetak('SEKOLAH', 0.24)
  nama.position.set(0, GY + H - 0.16, 0.74)
  // Pemandangan di belakangnya. Semua lebih rendah daripada batang penerima.
  const pohon = [[-4.6, -1.6, 0.95], [5.3, -1.5, 1.05], [-7, -1, 1.1], [7.6, -1.2, 0.9]].map(([x, z, s]) => {
    const p = buatPohon(s)
    p.position.set(x, GY, z)
    return p
  })
  const bukit = gambar([[-6.5, 2.6, '#86c79a'], [-1.5, 2.3, '#93d2a4'], [4.8, 2.9, '#86c79a'], [10.5, 2.4, '#93d2a4'], [-11.5, 2.5, '#93d2a4'], [15.5, 2.8, '#86c79a'], [-16.5, 2.7, '#86c79a'], [21, 2.4, '#93d2a4'], [-22, 2.5, '#93d2a4']].map(([x, r, w]): Bagian => [bola(r as number, x as number, GY - 0.5, -4.5, 1.5, 0.72, 0.4), w as string]))
  grup.add(buatTanah(64, 3.2, GY, 9), bukit, ...pohon, gedung, nama)

  const penangkal = buatPenangkal(JALUR, PUNCAK, TIANG)
  const kabelNyala = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(JALUR), 50, 0.1, 8), datar('#fff3a8'))
  grup.add(penangkal.grup, kabelNyala)
  const bagian = [penangkal.terima, penangkal.kabel, penangkal.tanah]

  // Lonceng di tiangnya, dengan tali yang ditarik.
  const genta = new THREE.Group()
  genta.position.copy(LONCENG)
  genta.add(gambar([[cakram(0.36, 0.44, 0.18).translate(0, -0.34, 0), KUNING], [cakram(0.41, 0.09).translate(0, -0.56, 0), '#e0a92e'], [bola(0.1, 0, -0.66, 0), GELAP], [cakram(0.05, 0.16).translate(0, -0.06, 0), GELAP]]))
  const tali = gambar([[cakram(0.03, 1), '#a9714b']])
  const gagang = gambar([[cakram(0.1, 0.3), '#f66554'], [bola(0.09, 0, -0.2, 0), '#a9714b']])
  grup.add(genta, tali, gagang, gambar([[cakram(0.09, 2.4).translate(LONCENG.x + 0.62, GY + 1.2, LONCENG.z), '#a9714b'], [balok(1, 0.15, 0.17, LONCENG.x + 0.24, LONCENG.y + 0.08, LONCENG.z, 0.05), '#a9714b'], [cakram(0.24, 0.1).translate(LONCENG.x + 0.62, GY + 0.05, LONCENG.z), GELAP]]))

  const anak = ['#4fb48c', '#8a6bd1', '#fe9d54', '#33a4f8'].map((w) => buatAnak(w))
  grup.add(...anak.map((a) => a.grup))

  // Awan, lidah petir, sambutan, lalu sambaran baliknya.
  const awan = buatAwan(1.02)
  awan.position.set(0, 4.45, -0.2)
  const minus = buatTitik(-1, 9, 0.15)
  const plus = buatTitik(1, 7, 0.12)
  const temu = TIP.clone().add(v3(0.12, 0.62, 0))
  const lidah = buatLidah(v3(-0.2, 3.65, 0.3), temu, 0.05)
  const sambut = buatKilat(patah(TIP, temu, 3, 0.09, 3), 0.055, '#ffb3a1')
  const balik = buatKilat([TIP, ...lidah.titik.toReversed()], 0.12, '#fff3a8')
  const kilau = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), datar('#fff8cf', 0.55))
  kilau.position.copy(TIP).setZ(-0.4)
  const N = 26
  const arus = buatTitik(-1, N, 0.1)
  const kurva = new THREE.CatmullRomCurve3([...JALUR, v3(UJUNG.x, GY - 0.85, MUKA + 0.1)])
  grup.add(awan, minus, plus, lidah.grup, sambut.mesh, balik.mesh, kilau, arus)

  // Cuaca cerah di akhir: matahari dan pelangi.
  const surya = gambar([[bola(0.62, 0, 0, 0, 1, 1, 0.4), KUNING], ...Array.from({ length: 10 }, (_, i): Bagian => [balok(0.13, 0.36, 0.1, 0, 0.98, 0, 0.05).rotateZ((i / 10) * Math.PI * 2), '#fe9d54'])])
  const pelangi = new THREE.Group()
  ;['#f66554', '#fe9d54', '#fecb45', '#2fbf8f', '#33a4f8', '#8a6bd1'].forEach((w, i) => pelangi.add(new THREE.Mesh(new THREE.TorusGeometry(5.6 - i * 0.24, 0.125, 8, 60, Math.PI), datar(w))))
  pelangi.position.set(0, GY - 0.3, -3.2)
  grup.add(surya, pelangi)

  const p = v3(0, 0)
  return {
    grup,
    /** Tinggi pegangan talinya, bergantung pada tarikannya. */
    gagang: (tali: number) => v3(LONCENG.x, GY + 0.95 + tali, LONCENG.z + 0.1),
    detak({ ada, masuk, tali: t, sambar: u, cerah }: Keadaan, waktu: number) {
      bagian.forEach((b, i) => (b.visible = ada[i]))
      const w = alat.still ? 0 : waktu
      genta.rotation.z = t * 1.1
      const g = GY + 0.95 + t
      gagang.position.set(LONCENG.x, g, LONCENG.z + 0.1)
      const atas = LONCENG.y - 0.62
      tali.position.set(LONCENG.x, (atas + g) / 2, LONCENG.z + 0.05)
      tali.scale.y = atas - g
      anak.forEach((a, i) => {
        // Berurutan masuk, supaya tidak bertabrakan di pintu. Setelah badainya lewat, mereka keluar lagi.
        const x = masuk * (1 - naik(cerah, 0.45 + i * 0.05, 0.95))
        a.jalan(RUMPUT[i], DALAM[i], clamp(x * 1.72 - i * 0.2, 0, 1))
        if (cerah > 0.97) a.grup.position.y += Math.abs(Math.sin(w * 4 + i * 1.3)) * 0.16
      })

      const badai = 1 - naik(cerah, 0, 0.55)
      awan.visible = badai > 0.02
      awan.scale.setScalar(Math.max(0.01, badai))
      awan.position.x = (1 - badai) * 4 + Math.sin(w * 0.5) * 0.05
      for (let i = 0; i < 9; i++) taruh(minus, i, p.set(awan.position.x - 1.9 + i * 0.47, 3.72 + Math.abs(i - 4) * 0.07 + Math.sin(w * 1.6 + i) * 0.03, 1), badai > 0.95 ? 1 : 0)

      // 0 sampai 0,5 lidahnya turun, lalu sambutan naik, dan sambaran balik lewat kabel.
      const [turun, naikkan, kena, usai] = [clamp(u / 0.5, 0, 1), naik(u, 0.42, 0.58), u >= 0.6, naik(u, 0.86, 1)]
      lidah.tumbuh(usai < 0.5 ? turun : 0)
      sambut.tumbuh(kena ? 0 : naikkan)
      balik.tumbuh(kena && usai < 0.5 ? clamp((u - 0.6) / 0.05, 0, 1) : 0)
      kilau.visible = kena && usai < 0.5
      kilau.scale.setScalar(kena ? 0.6 + 0.5 * clamp((u - 0.6) / 0.08, 0, 1) : 0.6)
      kabelNyala.visible = kena && usai < 0.5
      // Elektron di logam terdorong menjauhi awan, jadi ujungnya positif.
      for (let i = 0; i < 7; i++) {
        const muncul = ada.every(Boolean) && !kena ? naik(u, 0.06 + i * 0.04, 0.16 + i * 0.04) : 0
        const y = i < 4 ? TIP.y - 0.08 - i * 0.25 : PUNCAK.y - 0.12 - (i - 4) * 0.2
        taruh(plus, i, p.set(i < 4 ? (i % 2 ? 0.15 : -0.15) : (i - 5) * 0.4, y, 0.95), muncul)
      }
      for (let i = 0; i < N; i++) {
        const mulai = 0.6 + (i / N) * 0.16
        const x = (u - mulai) / 0.11
        const s = kena ? clamp(x * 6, 0, 1) * (1 - naik(cerah, 0, 0.3)) : 0
        if (x < 1) kurva.getPointAt(clamp(x, 0, 1), p).setZ(p.z + 0.12)
        else {
          // Sampai di tanah, arusnya menyebar ke segala arah.
          const a = Math.PI + (i / (N - 1)) * Math.PI
          const d = Math.min(1, (x - 1) * 0.7) * (0.5 + acak(i) * 0.9)
          p.set(UJUNG.x + Math.cos(a) * d * 1.3, GY - 0.75 + Math.sin(a) * d * 0.75, MUKA + 0.15)
        }
        taruh(arus, i, p, s)
      }
      surya.visible = pelangi.visible = cerah > 0.05
      surya.position.set(-2.9, lerp(7, 4.1, naik(cerah, 0.2, 0.8)), -1)
      surya.rotation.z = w * 0.15
      pelangi.scale.setScalar(Math.max(0.01, naik(cerah, 0.35, 1)))
    },
    label(u: number): Label[] {
      if (u < 0.02) return []
      if (u < 0.44) return [{ teks: 'Lidah petir turun', di: lidah.titik[4].clone(), ke: [84, -12] }, { teks: 'Ujungnya positif', di: TIP.clone(), ke: [-100, -6] }]
      if (u < 0.6) return [{ teks: 'Sambutan naik', di: TIP.clone().add(v3(0.05, 0.3, 0)), ke: [96, -16] }]
      return [{ teks: 'Lewat kabel', di: JALUR[2].clone(), ke: [76, -26] }, ...(u > 0.76 ? [{ teks: 'Menyebar di tanah', di: v3(UJUNG.x + 0.4, GY - 0.9, 1.7), ke: [76, 26] as [number, number] }] : [])]
    },
  }
}
const alasRak = () => gambar([[balok(5.8, 0.2, 0.9, -1.05, GY - 1.56, 1.95, 0.08), '#ffe08a']])

// ================================================================ Lima keadaan di desa
const TY = -1.5
type Warga = { isi: THREE.Object3D[]; dari?: THREE.Vector3; ke?: THREE.Vector3; petir: THREE.Vector3[]; arus: (i: number, x: number, p: THREE.Vector3) => void; label: Label[] }
function buatWarga(alat: Alat) {
  const grup = new THREE.Group()
  const taruhDi = <T extends THREE.Object3D>(m: T, x: number, y: number, z: number, s = 1) => {
    m.position.set(x, y, z)
    m.scale.setScalar(s)
    return m
  }
  const awanDi = (x: number, s = 0.85) => taruhDi(buatAwan(s), x, 3.05, -0.3)
  const sebar = (x: number, y: number, z: number, lebar: number, pipih = 0.35) => (i: number, u: number, p: THREE.Vector3) => {
    const a = i * 2.39996
    const d = Math.min(1, u) * lebar * (0.35 + 0.65 * acak(i))
    p.set(x + Math.cos(a) * d, y + 0.04, z + Math.sin(a) * d * pipih)
  }
  const [mobil, sekolah] = [buatMobil(), buatRumah(2.6, 1.4)]
  const kabel = [v3(0, TY + 2.52, 0.85), v3(0.9, TY + 1.8, 0.86), v3(1.5, TY + 1.42, 0.86), v3(1.5, TY + 0.6, 0.86), v3(1.58, TY, 0.95)]
  const penangkal = buatPenangkal(kabel, v3(0, TY + 2.52, 0), 0.6)
  const kurva = new THREE.CatmullRomCurve3(kabel)
  // Bodi mobil: arusnya turun di sisi luar, lewat ban, ke tanah.
  const bodi = [-1, 1].map((s) => new THREE.CatmullRomCurve3([v3(-0.1, TY + 1.72, 0.62), v3(s * 0.85, TY + 1.66, 0.64), v3(s * 1.35, TY + 0.98, 0.66), v3(s * 0.95, TY + 0.6, 0.72), v3(s * 0.95, TY, 0.75)]))
  const gawang = gambar([[cakram(0.06, 1.5).translate(-0.7, 0.75, 0), KERTAS], [cakram(0.06, 1.5).translate(0.7, 0.75, 0), KERTAS], [cakram(0.06, 1.46).rotateZ(Math.PI / 2).translate(0, 1.5, 0), KERTAS]])
  const air = [balok(3.6, 0.5, 2.6, 0.9, TY - 0.42, 0, 0.05), '#6fc3f2'] as Bagian
  const riak = gambar([-0.4, 0.8, 1.9].flatMap((x, i): Bagian[] => [[pipa([v3(x - 0.3, TY - 0.13, 0.5 + (i % 2) * 0.4), v3(x, TY - 0.1, 0.55 + (i % 2) * 0.4), v3(x + 0.3, TY - 0.13, 0.5 + (i % 2) * 0.4)], 0.03, 12, 6), '#ffffff']]))
  const padi = gambar(Array.from({ length: 34 }, (_, i): Bagian => [new THREE.ConeGeometry(0.07, 0.42, 6).translate(-3 + (i % 17) * 0.375, TY + 0.2, i < 17 ? -0.8 : 1.05), i % 3 ? '#7cc36a' : '#e8c65a']))
  const kering = () => buatTanah(6.8, 2.7, TY, 0.7)
  const daftar: Warga[] = [
    {
      isi: [kering(), padi, awanDi(0), taruhDi(buatPohon(1.35), 0, TY, -0.15)],
      dari: v3(0.62, TY, 0.45),
      ke: v3(2.75, TY, 0.7),
      petir: [v3(0, 2.4, 0.2), v3(0, TY + 2.7, 0.35)],
      arus: sebar(0, TY, 0.3, 2),
      label: [{ teks: 'Arus menyebar di tanah', di: v3(-1.3, TY + 0.1, 0.6), ke: [-20, 60] }],
    },
    {
      isi: [kering(), awanDi(0), taruhDi(mobil, 0, TY, 0)],
      petir: [v3(0, 2.4, 0.2), v3(-0.1, TY + 1.7, 0.4)],
      arus: (i, u, p) => void bodi[i % 2].getPointAt(clamp(u * 1.3 - (i / 24) * 0.3, 0, 1), p),
      label: [{ teks: 'Arus lewat bodi logam', di: v3(1.35, TY + 1, 0.7), ke: [70, -40] }],
    },
    {
      isi: [kering(), awanDi(0), taruhDi(sekolah, 0, TY, 0), penangkal.grup],
      dari: v3(-2.6, TY, 0.9),
      ke: v3(0, TY + 0.02, 0.72),
      petir: [v3(0, 2.4, 0.2), v3(0, TY + 3.15, 0.1)],
      arus: (i, u, p) => {
        const x = u * 1.4 - (i / 24) * 0.4
        if (x < 1) kurva.getPointAt(clamp(x, 0, 1), p)
        else sebar(1.7, TY, 0.95, 0.9)(i, x - 0.6, p)
      },
      label: [{ teks: 'Arus lewat kabel', di: v3(1.5, TY + 0.9, 0.9), ke: [76, -20] }],
    },
    {
      isi: [kering(), awanDi(2.2, 0.7), taruhDi(gawang, 1.7, TY, -0.4), taruhDi(gambar([[bola(0.2), KERTAS], [bola(0.09, 0, 0.13, 0.12), TINTA], [bola(0.08, 0.13, -0.05, 0.13), TINTA]]), 0.4, TY + 0.2, 0.9), taruhDi(gambar([[bola(0.42, 0, 0, 0, 1, 1, 0.4), KUNING]]), -2.7, 3.05, -0.5)],
      dari: v3(-0.4, TY, 0.7),
      ke: v3(-2.8, TY, 0.7),
      petir: [v3(2.1, 2.5, 0.1), v3(1.75, TY + 1.55, -0.3)],
      arus: sebar(1.7, TY, 0, 1.3),
      label: [{ teks: 'Badai yang menjauh', di: v3(2.2, 3.1, 0.4), ke: [30, 74] }],
    },
    {
      isi: [gambar([[balok(1.9, 0.24, 2.7, -2.4, TY - 0.12, 0, 0.08), '#9bd08a'], [balok(0.8, 0.24, 2.7, 3, TY - 0.12, 0, 0.08), '#9bd08a'], air, [balok(6.7, 0.6, 2.6, 0, TY - 0.84, 0, 0.08), '#c99a6b']]), riak, awanDi(0.8), taruhDi(buatPohon(0.8), -2.8, TY, -0.8)],
      dari: v3(0.1, TY - 0.72, 0.5),
      ke: v3(-2.3, TY, 0.6),
      petir: [v3(0.9, 2.4, 0.2), v3(1.1, TY - 0.15, 0.4)],
      arus: sebar(1.1, TY - 0.14, 0.4, 1.5, 0.5),
      label: [{ teks: 'Arus menyebar di air', di: v3(1.6, TY - 0.1, 0.7), ke: [30, 64] }],
    },
  ]
  const orang = buatAnak('#fe9d54')
  const kilat = daftar.map((d, i) => buatKilat(patah(d.petir[0], d.petir[1], 5, 0.16, 60 + i * 19), 0.085, '#fff3a8'))
  const N = 24
  const arus = buatTitik(-1, N, 0.09)
  // Perisai untuk aman, segitiga peringatan untuk berbahaya. Bentuk dan tandanya berbeda, bukan hanya warnanya.
  const perisai = new THREE.Shape()
  perisai.moveTo(0, -0.62)
  perisai.bezierCurveTo(-0.5, -0.32, -0.52, 0.02, -0.5, 0.42)
  perisai.bezierCurveTo(-0.3, 0.44, -0.12, 0.5, 0, 0.62)
  perisai.bezierCurveTo(0.12, 0.5, 0.3, 0.44, 0.5, 0.42)
  perisai.bezierCurveTo(0.52, 0.02, 0.5, -0.32, 0, -0.62)
  const tebal = { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }
  const tanda = {
    aman: gambar([[new THREE.ExtrudeGeometry(perisai, tebal), '#2fbf8f'], [balok(0.12, 0.3, 0.08, 0, 0, 0, 0.03).rotateZ(0.8).translate(-0.17, -0.04, 0.2), '#ffffff'], [balok(0.12, 0.55, 0.08, 0, 0, 0, 0.03).rotateZ(-0.65).translate(0.1, 0.06, 0.2), '#ffffff']]),
    bahaya: gambar([[new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.66, -0.5), new THREE.Vector2(0.66, -0.5), new THREE.Vector2(0, 0.66)]), tebal), KUNING], [balok(0.13, 0.4, 0.08, 0, 0.05, 0.2, 0.04), TINTA], [bola(0.08, 0, -0.3, 0.2), TINTA]]),
  }
  grup.add(...daftar.flatMap((d) => d.isi), ...kilat.map((k) => k.mesh), orang.grup, arus, tanda.aman, tanda.bahaya)
  const p = v3(0, 0)
  const o = v3(0, 0)
  return {
    grup,
    /** `n`: keadaan ke berapa. `u`: sejauh mana jawabannya sudah diperagakan. Orangnya selalu pindah dulu, baru petirnya menyambar. */
    detak(n: number, u: number, waktu: number) {
      const x = daftar[n]
      daftar.forEach((d, i) => d.isi.forEach((m) => (m.visible = i === n)))
      orang.grup.visible = !!x.dari
      if (x.dari && x.ke) orang.jalan(x.dari, x.ke, clamp((u - 0.06) / 0.4, 0, 1))
      if (n === 4 && !alat.still && u < 0.06) orang.grup.position.y += Math.sin(waktu * 2) * 0.04
      const kena = u >= 0.5
      kilat.forEach((k, i) => k.tumbuh(i === n && kena && u < 0.86 ? clamp((u - 0.5) / 0.05, 0, 1) : 0))
      for (let i = 0; i < N; i++) {
        x.arus(i, clamp((u - 0.55) / 0.3, 0, 1), p)
        taruh(arus, i, p, kena ? clamp((u - 0.55) * 12, 0, 1) : 0)
      }
      const muncul = pegas(clamp((u - 0.12) / 0.16, 0, 1))
      for (const id of ['aman', 'bahaya'] as const) {
        tanda[id].visible = u > 0.12 && AMAN[n].aksi === id
        tanda[id].position.set(-2.55, 1.05, 0.6)
        tanda[id].scale.setScalar(Math.max(0.01, muncul) * 1.15)
      }
    },
    label: (x: number, n: number, u: number): Label[] => (u > 0.6 ? daftar[n].label.map((l) => ({ ...l, di: o.copy(l.di).add(v3(x, 0)).clone() })) : []),
  }
}

const [SEKOLAH, DESA] = [0, 44]
const KOTAK: Record<number, Kotak> = { [SEKOLAH]: [9.2, 10.2, 0.1, 0.25], [DESA]: [6.9, 7, DESA, 0.9] }

export function ruangMenara(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [sekolah, warga, alas] = [buatSekolah(alat), buatWarga(alat), alasRak()]
  warga.grup.position.x = DESA
  const keping = PASANG.map((_, i) => ({ m: bungkus(buatBagian(i)), rumah: RAK[i] }))
  grup.add(sekolah.grup, warga.grup, alas, ...keping.map((k) => k.m))
  const panggung = buatPanggung(alat, KOTAK, SEKOLAH)
  const ada = [false, false, false]
  let [tempuh, masuk, sambar, sambarTuju, cerah, cerahTuju] = [0, 0, 0, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  /** Tarikan yang dibutuhkan sampai semuanya masuk. */
  const JAUH = 7
  const seret = buatSeret(alat, keping, 0.62, (k) => (ada[k] ? [] : [{ id: k, di: PASANG[k].di }]), (k) => {
    ada[k] = true
    alat.tindak('rakit')
  })
  const tali = buatAyunan(alat, 'y', 0.42, (jauh) => {
    if (!menarik()) return
    tempuh = Math.min(JAUH, tempuh + jauh)
  })
  const merakit = () => langkah === 'rakit' && !tunggu
  const menarik = () => langkah === 'lonceng' && !tunggu && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('menara'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? AMAN.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      if (ke > 0) ada.fill(true)
      // Kemajuan yang datang dari luar, misalnya saat ruangnya dibuka lagi.
      for (let i = 0; i < BAGIAN && ke === 0 && ada.filter(Boolean).length < sudah; i++) ada[i] = true
      seret.isi.forEach((x, i) => ada[i] && ((x.habis = true), (x.m.visible = false)))
      if ((l?.id ?? 'usai') === langkah) return
      if (!mulai) tunggu = { rakit: 1, lonceng: 1.4, sambar: 2.4 }[langkah] ?? 0
      langkah = l?.id ?? 'usai'
      if (ke > 1) tempuh = JAUH
      if (ke > 2) sambarTuju = 1
      if (ke > 3) cerahTuju = 1
      if (mulai) [masuk, sambar, cerah] = [tempuh / JAUH, sambarTuju, cerahTuju]
      panggung.ke(ke === 3 ? DESA : SEKOLAH)
      tali.lepas()
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 3.2) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const w = alat.still ? 0 : waktu

      if (langkah === 'rakit') seret.detak(nyata, waktu)
      tali.sendiri(nyata, menarik() && (oto || dorong > 0))
      masuk = alat.still ? tempuh / JAUH : damp(masuk, tempuh / JAUH, 5, nyata)
      if (langkah === 'lonceng' && tempuh >= JAUH && masuk > 0.97) alat.tindak('lonceng')
      sambar = alat.still ? sambarTuju : damp(sambar, sambarTuju, 9, nyata)
      if (cerahTuju && panggung.kini === SEKOLAH && !panggung.pindah()) cerah = alat.still ? 1 : Math.min(1, cerah + nyata / 3.2)

      sekolah.grup.visible = panggung.tampak(SEKOLAH)
      alas.visible = sekolah.grup.visible && langkah === 'rakit'
      keping.forEach(({ m }, i) => (m.visible = alas.visible && !seret.isi[i].habis))
      if (sekolah.grup.visible) sekolah.detak({ ada, masuk, tali: tali.kini, sambar: sambar > 0.992 ? 1 : sambar, cerah }, w)

      warga.grup.visible = panggung.tampak(DESA)
      const ke = jawab ? jawab.ke : Math.min(hitung, AMAN.length - 1)
      const u = jawab ? jawab.u : hitung >= AMAN.length ? 1 : 0
      if (warga.grup.visible) {
        warga.detak(ke, u, w)
        warga.grup.position.x = DESA + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      if (panggung.bergeser()) ruang.label = []
      else if (panggung.kini === DESA) ruang.label = warga.label(DESA, ke, u)
      else if (langkah === 'rakit') ruang.label = PASANG.flatMap((b, i) => (seret.isi[i].habis ? [] : [{ teks: b.nama, di: RAK[i].clone().setY(GY - 1.5), ke: [0, 22] as [number, number], jenis: 'judul' as const }]))
      else if (langkah === 'lonceng') ruang.label = [{ teks: masuk > 0.9 ? 'Semua di dalam' : 'Tarik talinya', di: masuk > 0.9 ? v3(0, GY + 0.9, 0.8) : sekolah.gagang(tali.kini), ke: masuk > 0.9 ? [-120, 74] : [10, 74] }]
      else if (langkah === 'usai') ruang.label = cerah > 0.9 ? [{ teks: '30 menit setelah guntur terakhir', di: v3(-2.9, 3.5, -0.6), ke: [70, 40] }] : []
      else ruang.label = sekolah.label(sambar)
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu || panggung.pindah()) return null
        if (merakit()) return seret.bidik()
        return menarik() ? { di: sekolah.gagang(tali.kini), r: 0.62, kena: tali.dipegang } : null
      },
      tekan(p) {
        if (merakit()) seret.tekan(p)
        else if (menarik()) ((oto = false), tali.tekan(p))
      },
      gerak(p) {
        seret.gerak(p)
        tali.gerak(p)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        tali.lepas()
      },
      // Lidah petir yang sudah turun tidak naik lagi.
      alirkan: (u) => void (langkah === 'sambar' && (sambarTuju = Math.max(sambarTuju, u))),
      bantu() {
        if (merakit()) seret.bantu()
        else oto = menarik()
      },
      maju: () => tempuh / JAUH,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const CUKUP = 2.2
export function latihanMenara(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [sekolah, warga, alas] = [buatSekolah(alat), buatWarga(alat), alasRak()]
  let [tempuh, terisi, sambar] = [0, false, 0]
  const keping = bungkus(buatBagian(0))
  const seret = buatSeret(alat, [{ m: keping, rumah: RAK[0] }], 0.62, () => [{ id: 0, di: PASANG[0].di }], () => {
    terisi = true
    latihan.beres()
  })
  const tali = buatAyunan(alat, 'y', 0.42, (jauh) => {
    tempuh += jauh
    if (tempuh >= CUKUP) latihan.beres()
  })
  grup.add(sekolah.grup, warga.grup, alas, keping)
  warga.grup.scale.setScalar(1.25)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.2, 10.2, 0.1, 0.25],
    ganti() {
      ;[tempuh, terisi, sambar] = [0, false, 0]
      seret.ulang()
      tali.lepas()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      const desa = p === 'dua' || p === 'telapak'
      warga.grup.visible = desa
      sekolah.grup.visible = !desa && p !== 'jempol'
      alas.visible = p === 'cubit'
      keping.visible = p === 'cubit' && !terisi
      if (desa) {
        const n = p === 'dua' ? 1 : 0
        warga.detak(n, u, w)
        return warga.label(0, n, u).map((l) => ({ ...l, di: l.di.multiplyScalar(1.25) }))
      }
      if (!sekolah.grup.visible) return []
      if (p === 'cubit') seret.detak(nyata, waktu)
      sambar = Math.max(sambar, u)
      const petir = p === 'tunjuk' ? sambar : 0
      sekolah.detak({ ada: p === 'tunjuk' ? [true, true, true] : [terisi, false, false], masuk: p === 'tunjuk' ? 1 : 0, tali: tali.kini, sambar: petir, cerah: 0 }, w)
      if (p === 'cubit') return terisi ? [] : [{ teks: 'Puncak atap', di: PUNCAK.clone().setZ(0.8), ke: [-70, -70] }]
      return p === 'kepal' ? [{ teks: 'Tali lonceng', di: sekolah.gagang(tali.kini), ke: [10, 74] }] : sekolah.label(petir)
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: sekolah.gagang(tali.kini), r: 0.62, kena: tali.dipegang }),
        tekan: tali.tekan,
        gerak: tali.gerak,
        lepas: tali.lepas,
        maju: () => clamp(tempuh / CUKUP, 0, 1),
        bantu() {
          tempuh = CUKUP
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
