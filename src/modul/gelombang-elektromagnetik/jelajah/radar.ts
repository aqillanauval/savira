import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { buatLatihan, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { BESI, GELAP, KERTAS, acak, balok, buatPercik, buatPiring, buatSinar, buatSuar } from '../benda.ts'
import { BAHAN_OVEN, GEMA, JARAK, JARAK_KM, PASANG_OVEN, SASARAN_RADAR } from './aturan.ts'
import { buatGeser, buatKerja, buatModel, buatRak, latihAyun, latihSeret, titik, type Pegang } from './kerangka.ts'

const { clamp, damp, degToRad } = THREE.MathUtils

// ================================================================ Layar radar yang menyapu kabut
/** Pusat dan jari-jari layar, letak piringannya, dan setengah lebar sapuannya dalam derajat. */
const [YL, RL, PIRING, LEBAR] = [0.1, 3.7, v3(0, -2.95, 0.6), 66]
/** Benda di balik kabut: arah (derajat dari depan) dan jaraknya di layar. */
const BENDA = [{ a: -44, r: 0.62 }, { a: 4, r: 0.86 }, { a: 47, r: 0.5 }]
const NAMA_BENDA = ['Perahu nelayan', 'Karang', 'Mercusuar']
const diLayar = (a: number, r: number, z = 0) => v3(Math.sin(degToRad(a)) * r * RL, YL - 1.5 + Math.cos(degToRad(a)) * r * RL, z)
/** Satuan ruang tiap derajat: menggeser tangan selebar layar memutar radarnya dari ujung ke ujung. */
const TIAP = 0.05
function buatLayarRadar(alat: Alat) {
  const grup = new THREE.Group()
  const kipas = (r: number, z: number, warna: string, a0 = LEBAR) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48, Math.PI / 2 - degToRad(a0), degToRad(a0 * 2)), datar(warna))
    m.position.set(0, YL - 1.5, z)
    return m
  }
  const busur = [0.33, 0.66, 1].map((k): Bagian => [new THREE.TorusGeometry(RL * k, 0.026, 6, 60, degToRad(LEBAR * 2)).rotateZ(Math.PI / 2 - degToRad(LEBAR)).translate(0, YL - 1.5, 0.05), '#59b98a'])
  const jari = [-LEBAR, -LEBAR / 2, 0, LEBAR / 2, LEBAR].map((a): Bagian => [balok(0.03, RL, 0.02, 0, RL / 2, 0, 0.005).rotateZ(-degToRad(a)).translate(0, YL - 1.5, 0.05), '#59b98a'])
  // Berkas sapuan: tepi depannya terang dan ekornya memudar.
  const sapu = new THREE.Group()
  sapu.position.set(0, YL - 1.5, 0.12)
  sapu.add(...Array.from({ length: 6 }, (_, i) => new THREE.Mesh(new THREE.CircleGeometry(RL * 0.985, 14, Math.PI / 2 - degToRad(9), degToRad(18 - i * 2.4)), datar('#9dffcf', 0.12))), gambar([[balok(0.07, RL * 0.98, 0.04, 0, RL * 0.49, 0, 0.02), '#d8ffec']]))
  const titikGema = BENDA.map((b) => {
    const m = gambar([[bola(0.24), KUNING], [new THREE.TorusGeometry(0.42, 0.045, 8, 28), KUNING]])
    m.position.copy(diLayar(b.a, b.r, 0.3))
    grup.add(m)
    return m
  })
  const piring = new THREE.Group()
  piring.position.copy(PIRING)
  piring.add(buatPiring(0.85))
  const N = 26
  const kabut = buatBanyak([[bola(1, 0, 0, 0, 1.5, 0.62, 0.5), '#ffffff']], N)
  grup.add(papan(9, 6.2, 0, YL + 0.5, GELAP, -0.35), kipas(RL + 0.12, -0.1, '#0f2f2a'), kipas(RL, 0, '#17493d'), gambar([...busur, ...jari]), sapu, piring, kabut, gambar([[balok(3, 0.5, 1.3, 0, PIRING.y - 0.95, 0.3, 0.12), '#e8604f'], [balok(3.02, 0.14, 1.32, 0, PIRING.y - 0.72, 0.3, 0.04), KERTAS]]))
  const p = v3(0, 0)
  return {
    grup,
    /** `sudut` sapuannya. `ketemu`: benda yang sudah terlihat, menurut urutan ditemukannya. */
    detak(sudut: number, ketemu: number[], waktu: number) {
      sapu.rotation.z = -degToRad(sudut)
      piring.rotation.set(0, 0, Math.PI / 2 - degToRad(sudut))
      titikGema.forEach((m, i) => {
        m.visible = ketemu.includes(i)
        m.scale.setScalar(1 + (alat.still ? 0 : Math.sin(waktu * 4 + i) * 0.07))
      })
      // Kabut di sekitar layar, supaya jelas bahwa mata tidak bisa melihat lautnya.
      for (let i = 0; i < N; i++) {
        const sisi = i % 2 ? 1 : -1
        taruh(kabut, i, p.set(sisi * (2.2 + acak(i) * 2.9) + Math.sin(waktu * 0.4 + i) * 0.14, PIRING.y - 0.9 + acak(i + 30) * 0.9, 0.2 + acak(i + 60)), 0.55 + acak(i + 90) * 0.4)
      }
    },
    label: (ketemu: number[]): Label[] => ketemu.map((i, n) => ({ teks: NAMA_BENDA[n], di: diLayar(BENDA[i].a, BENDA[i].r, 0.4), ke: [BENDA[i].a > 20 ? 14 : BENDA[i].a < -20 ? -14 : 0, 44] })),
  }
}

// ================================================================ Benda yang diukur jaraknya
/** Benda di tiap soal jarak, menurut urutan `JARAK`. Benda di langkah pulsa pertama adalah mercusuar. */
const SASARAN = ['perahu', 'kapal', 'karang', 'suar', 'pelampung'] as const
/** Mengganti kapal kedua di model radar dengan benda yang ditanyakan. */
function buatSasaran(model: THREE.Object3D) {
  const induk = model.getObjectByName('sasaran')!
  const kapal = [...induk.children]
  const badan = new THREE.Shape([[-1.7, 0.75], [1.8, 0.95], [1.25, -0.4], [-1.35, -0.4]].map(([x, y]) => new THREE.Vector2(x, y)))
  const suar = new THREE.Group()
  const menara = buatSuar().grup
  menara.scale.setScalar(1.05)
  menara.position.y = 0.25
  suar.add(menara, gambar([[bola(1.7, 0, 0, 0, 1, 0.26, 0.7), '#e9cf98']]))
  const benda: Record<string, THREE.Object3D> = {
    perahu: gambar([[new THREE.ExtrudeGeometry(badan, { depth: 0.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.45), '#f2a03d'], [balok(1, 0.8, 0.7, 0.6, 1.2, 0, 0.08), KERTAS], [cakram(0.06, 2.2).translate(-0.5, 1.8, 0), BESI], [cakram(0.045, 1.7).rotateZ(1).translate(-1.15, 2.1, 0), BESI]]),
    karang: gambar([[bola(1.1, -0.2, 0.2, 0, 1.1, 0.95, 0.8), '#7d879f'], [bola(0.8, 0.9, 0.05, 0.1, 1, 0.9, 0.8), '#6d7898'], [bola(0.55, -1.2, 0, 0.2, 1, 0.9, 0.8), '#8f9ab3']]),
    suar,
    pelampung: gambar([[cakram(0.75, 0.7).translate(0, 0.25, 0), '#e8604f'], [cakram(0.78, 0.2).translate(0, 0.28, 0), KERTAS], [cakram(0.1, 1.4, 0.3).translate(0, 1.2, 0), GELAP], [bola(0.24, 0, 2, 0), KUNING]]),
  }
  induk.add(...Object.values(benda))
  return (nama: string) => {
    for (const m of kapal) m.visible = nama === 'kapal'
    for (const [a, m] of Object.entries(benda)) m.visible = a === nama
  }
}

// ================================================================ Oven di dapur kapal
const [XJ, YJ] = [-0.85, 1.15]
const [LJ, TJ] = [4.3, 2.7]
const RAK = BAHAN_OVEN.map((_, i) => v3(-2.9 + i * 2.9, -2.75, 0.6))
const NAMA_RAK: Label[] = BAHAN_OVEN.map((b, i) => ({ teks: b.pendek, di: RAK[i].clone().setY(-3.75), ke: [0, 14], jenis: 'judul' }))
const alasRak = () => gambar([[balok(9, 0.26, 1.4, 0, -3.72, 0.3, 0.1), '#d9a066']])
/** Lembaran bahan selebar `w` dan setinggi `h`. */
function buatLembar(aksi: string, w: number, h: number) {
  const g = new THREE.Group()
  const bingkai = (warna: string): Bagian[] => [[balok(w, 0.12, 0.14, 0, h / 2, 0, 0.04), warna], [balok(w, 0.12, 0.14, 0, -h / 2, 0, 0.04), warna], [balok(0.12, h, 0.14, w / 2, 0, 0, 0.04), warna], [balok(0.12, h, 0.14, -w / 2, 0, 0, 0.04), warna]]
  if (aksi === 'pelat') g.add(gambar([[balok(w, h, 0.14, 0, 0, 0, 0.05), '#9aa5bd'], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]): Bagian => [bola(0.08, (x * (w - 0.4)) / 2, (y * (h - 0.4)) / 2, 0.08), '#e4e9f3'])]))
  else if (aksi === 'jaring') {
    const [nx, ny] = [Math.round(w / 0.27), Math.round(h / 0.27)]
    g.add(gambar([...bingkai('#5d6888'), ...Array.from({ length: nx - 1 }, (_, i): Bagian => [balok(0.045, h, 0.05, ((i + 1) / nx - 0.5) * w, 0, 0, 0.01), '#5d6888']), ...Array.from({ length: ny - 1 }, (_, i): Bagian => [balok(w, 0.045, 0.05, 0, ((i + 1) / ny - 0.5) * h, 0, 0.01), '#5d6888'])]))
  } else {
    const kaca = new THREE.Mesh(new THREE.PlaneGeometry(w, h), datar('#8fdcf0', 0.38))
    kaca.renderOrder = 3
    g.add(kaca, gambar([...bingkai('#4fb0c8'), [balok(0.07, h * 0.42, 0.03, -w * 0.28, h * 0.1, 0.05, 0.02).rotateZ(-0.35), '#ffffff'], [balok(0.07, h * 0.24, 0.03, -w * 0.12, h * 0.1, 0.05, 0.02).rotateZ(-0.35), '#ffffff']]))
  }
  return g
}
/** Mangkuk sup dari tiap bahan. */
function buatMangkuk(aksi: string) {
  const warna = { kaca: '#a9e2ee', jaring: '#5d6888', pelat: '#9aa5bd' }[aksi]!
  const bentuk = new THREE.LatheGeometry([[0, -0.42], [0.5, -0.42], [0.86, 0.1], [0.94, 0.42], [0.84, 0.42], [0.74, 0.12], [0, -0.3]].map(([x, y]) => new THREE.Vector2(x, y)), 34)
  const garis = aksi === 'jaring' ? Array.from({ length: 12 }, (_, i): Bagian => [bola(0.075, Math.cos((i / 12) * 6.28) * 0.8, -0.02 - (i % 2) * 0.16, Math.sin((i / 12) * 6.28) * 0.8), '#17493d']) : []
  return gambar([[bentuk, warna], [cakram(0.82, 0.08).translate(0, 0.3, 0), '#f2a03d'], [bola(0.14, 0.3, 0.36, 0.2), '#e8604f'], [bola(0.12, -0.25, 0.36, 0.3), '#5cb86a'], [bola(0.13, -0.1, 0.36, -0.2), '#fff1c4'], ...garis])
}
function buatOven(alat: Alat) {
  const grup = new THREE.Group()
  const pintu = Object.fromEntries(BAHAN_OVEN.map((b) => {
    const m = buatLembar(b.aksi, LJ, TJ)
    m.position.set(XJ, YJ, 0.75)
    grup.add(m)
    return [b.aksi, m]
  }))
  const mangkuk = Object.fromEntries(BAHAN_OVEN.map((b) => {
    const m = buatMangkuk(b.aksi)
    m.position.set(XJ, YJ - 0.62, 0.1)
    grup.add(m)
    return [b.aksi, m]
  }))
  const dalam = [-0.85, -0.05, 0.75].map((y) => ({ y, s: buatSinar('#ff8a3d', 0.065, 90) }))
  const keluar = [-1, 0, 1].map((i) => ({ i, s: buatSinar('#ff8a3d', 0.07, 70) }))
  const uap = Array.from({ length: 3 }, () => buatSinar('#ffffff', 0.06, 40))
  const api = [-1, 1].map((s) => {
    const m = buatPercik(0.34)
    m.position.set(XJ + s * 0.95, YJ - 0.18, 0.5)
    grup.add(m)
    return m
  })
  const NT = 6
  const tetes = buatBanyak([[bola(0.1, 0, 0, 0, 0.8, 1.2, 0.8), '#f2a03d']], NT)
  grup.add(
    ...dalam.map((d) => d.s.mesh), ...keluar.map((d) => d.s.mesh), ...uap.map((u) => u.mesh), tetes,
    papan(LJ, TJ, XJ, YJ, '#ffe9bd', -0.55),
    gambar([
      // Badan ovennya berupa bingkai, supaya bagian dalamnya terlihat.
      [balok(7.6, 0.55, 1.5, 0, YJ + TJ / 2 + 0.26, 0, 0.1), KERTAS],
      [balok(7.6, 0.55, 1.5, 0, YJ - TJ / 2 - 0.26, 0, 0.1), KERTAS],
      [balok(0.8, TJ + 0.2, 1.5, -3.4, YJ, 0, 0.08), KERTAS],
      [balok(2.5, TJ + 0.2, 1.5, 2.55, YJ, 0, 0.08), KERTAS],
      [balok(1.5, 0.5, 0.1, 2.6, YJ + 0.9, 0.76, 0.05), '#17493d'],
      [cakram(0.42, 0.24).rotateX(Math.PI / 2).translate(2.6, YJ - 0.05, 0.82), '#e8604f'],
      [balok(0.09, 0.34, 0.1, 2.6, YJ + 0.1, 0.96, 0.02), KERTAS],
      [balok(1.3, 0.36, 0.14, 2.6, YJ - 0.95, 0.78, 0.06), KUNING],
      [cakram(1.35, 0.1).translate(XJ, YJ - 1.12, 0), '#cfe4ee'],
    ]),
  )
  const p = v3(0, 0)
  return {
    grup,
    /** `pasangPintu` dan `isi`: bahan yang terpasang. `u`: sejauh mana ovennya sudah menyala. */
    detak(pasangPintu: string | null, isi: string | null, u: number, waktu: number) {
      for (const [a, m] of Object.entries(pintu)) m.visible = a === pasangPintu
      for (const [a, m] of Object.entries(mangkuk)) m.visible = a === (isi ?? 'kaca') && (isi !== null || pasangPintu !== null)
      const nyala = u > 0.05
      const tutup = pasangPintu === 'pelat'
      const w = waktu * 7
      dalam.forEach(({ y, s }) => {
        s.mesh.visible = nyala && !tutup
        if (s.mesh.visible) s.atur(v3(XJ - LJ / 2 + 0.1, YJ + y, -0.35), v3(XJ + LJ / 2 - 0.1, YJ + y, -0.35), (v) => 0.24 * u * Math.sin(v * 22 - w))
      })
      keluar.forEach(({ i, s }) => {
        s.mesh.visible = nyala && pasangPintu === 'kaca' && isi === null
        if (s.mesh.visible) s.atur(v3(XJ + i * 1.1, YJ, 0.9), v3(XJ + i * 3.1, YJ - 2.9 + Math.abs(i) * 1.3, 2.6), (v) => 0.2 * Math.sin(v * 24 - w) * Math.min(1, v * 5))
      })
      const hangat = isi === 'kaca' && nyala
      uap.forEach((s, i) => {
        s.mesh.visible = hangat
        if (hangat) s.atur(v3(XJ - 0.4 + i * 0.4, YJ - 0.1, 0.3), v3(XJ - 0.25 + i * 0.4, YJ + 0.95, 0.3), (v) => 0.03 * Math.sin(v * 9), (v) => Math.min(1, v * 5, (1 - v) * 3) * u * (0.7 + 0.3 * Math.sin(waktu * 3 + i)))
      })
      api.forEach((m, i) => {
        m.visible = isi === 'pelat' && nyala && (alat.still || Math.sin(waktu * 21 + i * 2.4) > -0.2)
        m.rotation.z = Math.round(waktu * 12) * 0.8
      })
      for (let i = 0; i < NT; i++) {
        const v = (waktu * 0.9 + i / NT) % 1
        taruh(tetes, i, p.set(XJ - 0.6 + (i % 4) * 0.4, YJ - 0.85 - v * 0.5, 0.8), isi === 'jaring' && nyala ? 1 - v * 0.6 : 0)
      }
    },
  }
}
const [PINTU, ISI] = [v3(XJ, YJ, 1), v3(XJ, YJ - 0.5, 0.6)]
/** Keterangan di oven setelah sebuah bahan dipasang. */
const KATA_OVEN: Record<string, string>[] = [
  { kaca: 'Gelombangnya keluar', jaring: 'Terlihat dan tertahan', pelat: 'Isinya tidak terlihat' },
  { kaca: 'Supnya beruap', jaring: 'Supnya bocor', pelat: 'Memercik!' },
]

const [LAUT, JAUH, DAPUR] = [0, 24, 48]
const KOTAK_LAUT: Kotak = [9.1, 8.4, 0, -0.3]
const KOTAK_DAPUR: Kotak = [9.1, 8.4, 0, -0.55]
const KOTAK: Record<number, Kotak> = { [LAUT]: KOTAK_LAUT, [JAUH]: [10.3, 5.6, JAUH, 0], [DAPUR]: [KOTAK_DAPUR[0], KOTAK_DAPUR[1], DAPUR, KOTAK_DAPUR[3]] }

export function ruangRadar(alat: Alat): Ruang {
  return buatKerja(alat, 'radar', { kotak: KOTAK, di: { sapu: LAUT, gema: JAUH, jarak: JAUH, oven: DAPUR }, jeda: { sapu: 2.4, gema: 2.2, oven: 2.6 } }, (k) => {
    const grup = new THREE.Group()
    const [layar, model, dapur, alas] = [buatLayarRadar(alat), buatModel(alat, 'sinyal', JAUH, 0), buatOven(alat), alasRak()]
    const sasaran = buatSasaran(model.grup)
    const gd = new THREE.Group()
    gd.add(dapur.grup, alas)
    const keping = BAHAN_OVEN.map((b, i) => ({ aksi: b.aksi, m: bungkus(buatLembar(b.aksi, 1.7, 1.35)), rumah: RAK[i].clone().setX(RAK[i].x + DAPUR) }))
    grup.add(layar.grup, model.grup, gd, ...keping.map((x) => x.m))
    const tempat = () => (k.sudah ? ISI : PINTU).clone().setX(XJ + DAPUR)
    const rak = buatRak(alat, keping, 0.95, tempat, () => PASANG_OVEN[Math.min(k.sudah, 1)].aksi)
    let [sudut, tuju, diam] = [-20, -20, 0]
    let ketemu: number[] = []
    const ruas = () => titik(PIRING.x + sudut * TIAP * 0.5, PIRING.y, 1)
    const geser = buatGeser((p) => alat.keBidang(p).x / TIAP, (d) => void (tuju = clamp(tuju + d, -LEBAR, LEBAR)))
    const sapu: Pegang = { bidik: () => ({ di: ruas(), r: 0.95, kena: geser.dipegang() }), tekan: geser.tekan, gerak: geser.gerak, lepas: geser.lepas, maju: () => clamp(diam / 0.3, 0, 1) }
    return {
      grup,
      pegang: { sapu, oven: rak.pegang },
      masuk() {
        if (k.mulai) ketemu = BENDA.map((_, i) => i).slice(0, k.lewat('sapu') ? SASARAN_RADAR : k.sudah)
      },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        layar.grup.visible = k.tampak(LAUT)
        const aktif = k.siap('sapu')
        const belum = BENDA.map((_, i) => i).filter((i) => !ketemu.includes(i))
        if (aktif && k.jalan && !geser.dipegang() && belum.length) {
          const ke = BENDA[belum.toSorted((a, b) => Math.abs(BENDA[a].a - tuju) - Math.abs(BENDA[b].a - tuju))[0]].a
          tuju += clamp(ke - tuju, -nyata * 34, nyata * 34)
        }
        sudut = alat.still ? tuju : damp(sudut, tuju, 9, nyata)
        const kena = aktif ? belum.find((i) => Math.abs(BENDA[i].a - sudut) < 6.5) : undefined
        diam = kena === undefined ? 0 : diam + nyata
        if (kena !== undefined && diam > 0.3) {
          diam = 0
          ketemu.push(kena)
          alat.tindak('sapu')
        }
        if (layar.grup.visible) layar.detak(sudut, ketemu, waktu)

        model.grup.visible = k.tampak(JAUH)
        const s = JARAK[k.soal]
        const gema = !k.lewat('gema') || (k.langkah === 'jarak' && !k.siap('jarak') && !k.sudah && !k.u)
        const u = gema ? k.tahan('gema', nyata) : k.u * (s.sekali ? 0.5 : 1)
        const r = gema ? GEMA.km : JARAK_KM[s.aksi]
        if (model.grup.visible) {
          model.detak({ lihat: 'radar', r, t: 0.4 + u * 2.5 }, nyata, waktu, k.goyang, true)
          sasaran(gema ? 'suar' : SASARAN[k.soal])
        }

        gd.visible = k.tampak(DAPUR)
        const buka = k.langkah === 'oven'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        const n = coba ? coba.ke : k.lewat('oven') ? 1 : k.sudah
        if (gd.visible) {
          if (n === 0) dapur.detak(coba?.aksi ?? null, null, coba ? coba.u : 0, waktu)
          else dapur.detak(coba || k.lewat('oven') ? 'jaring' : null, coba?.aksi ?? (k.lewat('oven') ? 'kaca' : null), coba ? coba.u : +k.lewat('oven'), waktu)
          gd.position.x = DAPUR + k.goyang
        }
        if (k.panggung === LAUT) return [...layar.label(ketemu), { teks: 'Antena radar', di: v3(PIRING.x + 0.5, PIRING.y - 0.2, 0.8), ke: [86, 6] }]
        if (k.panggung === JAUH) {
          // Nama bawaan modelnya selalu kapal, padahal soalnya bisa tentang karang atau perahu.
          const label = model.label().filter((l) => !l.teks.startsWith('Kapal'))
          if (!gema && s.sekali && k.u === 1) label.push({ teks: `Jaraknya ${r} km`, di: v3(JAUH, -1.5, 1.35), ke: [0, 36] })
          return label
        }
        return [
          ...(buka || coba ? NAMA_RAK.map((l) => ({ ...l, di: l.di.clone().setX(l.di.x + DAPUR) })) : []),
          ...rak.label(k.siap('oven'), n ? 'Mangkuk sup' : 'Pintu oven', [0, -6]),
          ...(coba && coba.u > 0.4 ? [{ teks: KATA_OVEN[coba.ke][coba.aksi], di: v3(DAPUR + XJ, YJ + TJ / 2 + 0.5, 0.9), ke: [0, -26] as [number, number] }] : []),
        ]
      },
    }
  })
}

// ================================================================ Latihan
export function latihanRadar(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [layar, model, dapur, alas] = [buatLayarRadar(alat), buatModel(alat, 'sinyal', 0), buatOven(alat), alasRak()]
  const keping = bungkus(buatLembar('jaring', 1.7, 1.35))
  grup.add(layar.grup, model.grup, dapur.grup, alas, keping)
  const seret = latihSeret(alat, keping, RAK[1], 0.95, PINTU, () => latihan.beres())
  const sapu = latihAyun(alat, 'x', 2.4, 4, (x) => titik(PIRING.x + x * 0.5, PIRING.y, 1), 0.95, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [10.3, 8.6, 0, -0.4],
    ganti() {
      seret.ulang()
      sapu.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      layar.grup.visible = p === 'telapak'
      model.grup.visible = p === 'tunjuk' || p === 'dua'
      dapur.grup.visible = alas.visible = p === 'cubit'
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'telapak') {
        layar.detak(sapu.kini / TIAP, [], w)
        return [{ teks: 'Antena radar', di: v3(PIRING.x + 0.5, PIRING.y - 0.2, 0.8), ke: [86, 6] }]
      }
      if (p === 'cubit') {
        dapur.detak(seret.terisi ? 'jaring' : null, null, seret.terisi ? 1 : 0, w)
        return seret.terisi ? [] : [{ teks: 'Pintu oven', di: PINTU.clone(), ke: [0, -6] }]
      }
      if (!model.grup.visible) return []
      model.detak({ lihat: 'radar', r: p === 'dua' ? 6 : 3, t: 0.4 + u * 2.5 }, nyata, w, 0, true)
      return model.label().filter((l) => !l.teks.startsWith('Kapal'))
    },
    pegang: { telapak: sapu.pegang, cubit: seret.pegang },
  })
  return latihan.ruang
}
