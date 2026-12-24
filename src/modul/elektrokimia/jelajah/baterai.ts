import * as THREE from 'three'
import { BIRU, KUNING, MERAH, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatLatihan, buatPutar, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { buatKejar, papan } from '../../metabolisme/adegan.ts'
import { buatEngkol, buatTuas } from '../../relativitas/jelajah/benda.ts'
import { buatJamJarum } from '../../relativitas/benda.ts'
import { cetak, naik } from '../../sintesis-protein/benda.ts'
import { buatAki, buatLitium } from '../adegan.ts'
import { GELAP, KARBON, KERTAS, WARNA_LOGAM, balok, buatMeter } from '../benda.ts'
import { tetap } from '../hitung.ts'
import { ENGKOL, JENIS, SERI } from './aturan.ts'
import { buatKerja, buatSetel, latihAyun, latihPutar, latihSeret, pegangSetel, type Pegang } from './kerangka.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2

// ================================================================ Radio dan wadah baterainya
const XS = [-2.76, -0.92, 0.92, 2.76]
const SLOT = XS.map((x) => v3(x, -0.35, 0.45))
const RAK = XS.map((x) => v3(x, -3.05, 0.6))
/** Sel kering rebah, kutub positifnya di kanan. */
const buatSelKering = () => gambar([[cakram(0.44, 1.02).rotateZ(Math.PI / 2).translate(-0.24, 0, 0), '#f2a03d'], [cakram(0.44, 0.52).rotateZ(Math.PI / 2).translate(0.5, 0, 0), '#3b3f4e'], [cakram(0.17, 0.16).rotateZ(-Math.PI / 2).translate(0.8, 0, 0), '#cdd6e6'], [balok(0.24, 0.07, 0.05, -0.5, 0, 0.44, 0.02), KERTAS], [balok(0.22, 0.07, 0.05, 0.5, 0, 0.44, 0.02), KERTAS], [balok(0.07, 0.22, 0.05, 0.5, 0, 0.44, 0.02), KERTAS]])
function buatRadio() {
  const grup = new THREE.Group()
  const sel = SLOT.map((s) => {
    const m = buatSelKering()
    m.position.copy(s)
    return m
  })
  const cincin = SLOT.map((s) => {
    const m = gambar([[balok(1.72, 0.07, 0.07, 0, 0.5, 0, 0.02), KUNING], [balok(1.72, 0.07, 0.07, 0, -0.5, 0, 0.02), KUNING], [balok(0.07, 1.07, 0.07, -0.84, 0, 0, 0.02), KUNING], [balok(0.07, 1.07, 0.07, 0.84, 0, 0, 0.02), KUNING]])
    m.position.copy(s).setZ(0.3)
    return m
  })
  const meter = buatMeter(2.3, 1.1)
  meter.grup.position.set(1.95, 2.1, 0.35)
  const corong = gambar([[cakram(0.95, 0.16).rotateX(Math.PI / 2), GELAP], ...[0.74, 0.5, 0.26].map((r): Bagian => [new THREE.TorusGeometry(r, 0.05, 8, 40).translate(0, 0, 0.1), KERTAS])])
  corong.position.set(-1.95, 2.05, 0.52)
  const suara = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 48), datar(MERAH, 0.8))
    m.position.set(-1.95, 2.05, 0.8)
    return m
  })
  const lampu = [datar('#c3cadb'), datar('#c3cadb')]
  const mata = lampu.map((b, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), b)
    m.position.set(0.1, 2.4 - i * 0.55, 0.55)
    return m
  })
  grup.add(
    gambar([
      [balok(8, 2.5, 1, 0, 2.05, 0, 0.3), '#5b8def'],
      [balok(7.8, 1.6, 0.9, 0, -0.35, -0.35, 0.2), '#dfe6f5'],
      [balok(0.16, 1.1, 0.7, -3.78, -0.35, 0.2, 0.04), WARNA_LOGAM.Cu],
      [balok(0.16, 1.1, 0.7, 3.78, -0.35, 0.2, 0.04), WARNA_LOGAM.Cu],
      [cakram(0.05, 1.7).rotateZ(0.5).translate(-3.7, 3.9, 0), GELAP],
      [bola(0.13, -4.12, 4.65, 0), MERAH],
      [balok(8.6, 0.24, 1.6, 0, -3.62, 0.2, 0.08), '#d9a066'],
    ]),
    corong, meter.grup, ...sel, ...cincin, ...suara, ...mata,
  )
  return {
    grup,
    detak(isi: Set<number>, waktu: number, buka: boolean): Label[] {
      const penuh = isi.size === SERI.banyak
      sel.forEach((m, i) => (m.visible = isi.has(i)))
      cincin.forEach((m, i) => (m.visible = buka && !isi.has(i)))
      meter.baca(`${tetap(isi.size * SERI.sel, 1)} V`)
      suara.forEach((m, i) => {
        const u = (waktu * 0.6 + i / 3) % 1
        m.visible = penuh
        m.scale.setScalar(0.95 + u * 0.75)
        m.material.opacity = 0.85 * (1 - u)
      })
      lampu.forEach((b) => b.color.set(penuh ? '#4fc36b' : '#c3cadb'))
      corong.scale.setScalar(penuh ? 1 + 0.03 * Math.sin(waktu * 14) : 1)
      return [{ teks: penuh ? 'Radionya hidup' : 'Butuh 6 V', di: v3(0, 3.75, 0), ke: [0, 0], jenis: 'judul' }]
    },
  }
}

// ================================================================ Aki dan engkolnya
const POROS = v3(0, -3.05, 0.9)
function buatIsiAki() {
  const grup = new THREE.Group()
  const [aki, engkol] = [buatAki(), buatEngkol(1.05)]
  aki.grup.position.y = 1.55
  engkol.grup.position.copy(POROS)
  grup.add(aki.grup, engkol.grup)
  let lalu = 0
  return {
    grup,
    /** `putar`: banyaknya putaran engkol. */
    detak(putar: number, waktu: number, nyata: number): Label[] {
      const u = clamp(putar / ENGKOL, 0, 1)
      engkol.putar(putar)
      // Arusnya hanya mengalir selama engkolnya berputar.
      const jalan = Math.abs(putar - lalu) > 0.0005 ? nyata : 0
      lalu = putar
      const label = aki.atur(3 + 3 * u, waktu, jalan)
      label[3] = { ...label[3], teks: u > 0.99 ? 'Penuh' : u < 0.02 ? 'Kosong' : 'Sedang diisi' }
      return label.map((l) => ({ ...l, di: l.di.clone().setY(l.di.y + 1.55) }))
    },
  }
}

// ================================================================ Baterai lengan
const [XL, YL] = [2.25, -3.75]
function buatLengan() {
  const grup = new THREE.Group()
  const [sel, tuas] = [buatLitium(), buatTuas(-XL, XL, '#8a5cf0')]
  tuas.grup.position.set(0, YL, 0.4)
  const lengan = new THREE.Group()
  lengan.position.set(-3.35, 3.55, 0)
  lengan.add(gambar([[bola(0.4), MERAH], [cakram(0.2, 1.5).rotateZ(Math.PI / 2).translate(0.85, 0, 0), GELAP], [bola(0.32, 1.65, 0, 0), KERTAS], ...[-1, 1].map((d): Bagian => [balok(0.5, 0.14, 0.26, 2.0, d * 0.2, 0, 0.05), KERTAS])]))
  grup.add(sel.grup, tuas.grup, lengan)
  const gerak = buatKejar(6)
  return {
    grup,
    /** `x`: letak ionnya, 0 di grafit dan 1 di oksida. `pakai`: baterainya sedang dipakai. */
    detak(x: number, pakai: boolean, waktu: number, nyata: number): Label[] {
      tuas.ke(lerp(-XL, XL, x))
      lengan.rotation.z = gerak.ke(pakai ? 0.24 + 0.26 * Math.sin(x * TAU * 2) : -0.2, waktu)
      const label = sel.atur(pakai ? 3 * x : 6 - 3 * x, waktu, nyata)
      label[2] = { ...label[2], teks: 'Ion Li⁺' }
      label[3] = { ...label[3], teks: pakai ? (x > 0.97 ? 'Kosong' : x < 0.03 ? 'Penuh' : 'Sedang dipakai') : x > 0.97 ? 'Kosong' : x < 0.03 ? 'Penuh' : 'Sedang diisi' }
      return label
    },
  }
}

// ================================================================ Alat dan jenis baterainya
const roda = (x: number, y: number, r: number, z = 0): Bagian[] => [[cakram(r, 0.42).rotateX(Math.PI / 2).translate(x, y, z), GELAP], [cakram(r * 0.48, 0.5).rotateX(Math.PI / 2).translate(x, y, z), KERTAS]]
const ALAT: Record<string, () => THREE.Object3D> = {
  remote: () => gambar([[balok(1.4, 4, 0.5, 0, 0, 0, 0.2), '#3b3f4e'], [cakram(0.26, 0.16).rotateX(Math.PI / 2).translate(0, 1.45, 0.26), MERAH], ...Array.from({ length: 9 }, (_, i): Bagian => [cakram(0.16, 0.14).rotateX(Math.PI / 2).translate((i % 3) * 0.42 - 0.42, 0.75 - Math.floor(i / 3) * 0.46, 0.26), KERTAS]), [balok(0.9, 0.34, 0.14, 0, -1, 0.25, 0.1), BIRU]]),
  motor: () => gambar([...roda(-1.25, -0.95, 0.72), ...roda(1.25, -0.95, 0.72), [balok(1.7, 0.36, 0.5, 0.1, -0.75, 0, 0.12), GELAP], [balok(1.5, 0.75, 0.62, -0.8, 0.05, 0, 0.26), MERAH], [balok(1.35, 0.24, 0.6, -0.75, 0.52, 0, 0.1), '#3b3f4e'], [cakram(0.1, 2.1).rotateZ(0.32).translate(0.98, 0.1, 0), '#9aa3b8'], [balok(0.4, 1.1, 0.7, 0.62, -0.05, 0, 0.14), MERAH], [cakram(0.09, 1.1).rotateX(Math.PI / 2).translate(0.66, 1.12, 0), GELAP], [bola(0.24, 0.92, 0.8, 0), KUNING]]),
  ponsel: () => gambar([[balok(1.9, 3.7, 0.3, 0, 0, 0, 0.2), '#3b3f4e'], [balok(1.66, 3.2, 0.1, 0, 0, 0.13, 0.1), '#bfe6ff'], [balok(0.7, 1.1, 0.1, 0, 0.1, 0.2, 0.08), KERTAS], [balok(0.3, 0.14, 0.1, 0, 0.74, 0.2, 0.04), KERTAS], [balok(0.52, 0.7, 0.1, 0, 0, 0.23, 0.05), '#4fc36b'], [cakram(0.1, 0.1).rotateX(Math.PI / 2).translate(0, -1.72, 0.14), KERTAS]]),
  bus: () => gambar([[balok(3.8, 1.9, 1.3, 0, 0.1, 0, 0.24), '#4fb48c'], ...[-1.25, -0.35, 0.55].map((x): Bagian => [balok(0.74, 0.72, 0.1, x, 0.42, 0.63, 0.08), '#d6f0ff']), [balok(0.62, 1.3, 0.1, 1.42, 0.12, 0.63, 0.08), '#d6f0ff'], ...roda(-1.1, -0.95, 0.42, 0.45), ...roda(1.05, -0.95, 0.42, 0.45), ...[-0.85, 0.75].map((x): Bagian => [new THREE.CapsuleGeometry(0.3, 0.95, 8, 18).rotateZ(Math.PI / 2).translate(x, 1.3, 0), KERTAS])]),
  jam: () => {
    const j = buatJamJarum(1.6, '#8a7fd6')
    j.atur(130)
    return j.grup
  },
}
/** Panah melengkung dari sudut `a` sepanjang `s`, berjari-jari `r`. */
const lengkung = (r: number, a: number, s: number, warna: string): Bagian[] => [
  [new THREE.TorusGeometry(r, 0.12, 10, 40, s).rotateZ(a), warna],
  [new THREE.ConeGeometry(0.3, 0.52, 20).translate(0, 0.16, 0).rotateZ(a + s).translate(Math.cos(a + s) * r, Math.sin(a + s) * r, 0), warna],
]
const lurus = (x0: number, x1: number, y: number, warna: string): Bagian[] => [[cakram(0.11, x1 - x0 - 0.4).rotateZ(-Math.PI / 2).translate((x0 + x1 - 0.4) / 2, y, 0), warna], [new THREE.ConeGeometry(0.28, 0.5, 20).rotateZ(-Math.PI / 2).translate(x1 - 0.25, y, 0), warna]]
function buatJenis() {
  const grup = new THREE.Group()
  const alat = JENIS.map((j) => {
    const m = ALAT[j.alat]()
    m.position.set(-2.25, 0.35, 0.2)
    m.rotation.y = 0.28
    m.scale.setScalar(0.86)
    return m
  })
  const K = v3(2.2, 0.35, 0.1)
  const [tanya, putar] = [cetak('?', 2), new THREE.Group()]
  const sel = gambar([[balok(1, 1.5, 0.5, 0, -0.1, 0, 0.12), '#f2a03d'], [balok(0.4, 0.24, 0.4, 0, 0.74, 0, 0.06), KARBON]])
  const sekali = gambar(lurus(-1.45, 1.45, -1.35, MERAH))
  putar.add(gambar([...lengkung(1.35, 0.25, 2.5, '#2f9e6b'), ...lengkung(1.35, Math.PI + 0.25, 2.5, '#2f9e6b')]))
  const aliran = gambar([...lurus(-1.75, -0.6, 0.55, BIRU), ...lurus(-1.75, -0.6, -0.55, MERAH), ...lurus(0.65, 1.8, 0, '#5aa9e6')])
  const tulis = [['H₂', -1.2, 1.12], ['O₂', -1.2, -1.12], ['H₂O', 1.2, 0.62]].map(([t, x, y]) => {
    const m = cetak(t as string, 0.56)
    m.position.set(x as number, y as number, 0.2)
    return m
  })
  aliran.add(...tulis)
  const semua: Record<string, THREE.Object3D> = { primer: sekali, sekunder: putar, bakar: aliran }
  for (const m of [tanya, sel, ...Object.values(semua)]) {
    m.position.copy(K)
    grup.add(m)
  }
  grup.add(papan(4.2, 4.8, 2.2, 0.2, '#eef4ff', -0.8), papan(4.2, 4.8, -2.25, 0.2, '#eef4ff', -0.8), ...alat)
  return {
    grup,
    detak(i: number, u: number, waktu: number): Label[] {
      const { aksi } = JENIS[i]
      alat.forEach((m, j) => (m.visible = i === j))
      tanya.visible = u < 0.12
      sel.visible = !tanya.visible
      const m = lunak(naik(u, 0.12, 0.5))
      for (const [k, x] of Object.entries(semua)) {
        x.visible = k === aksi && m > 0.01
        x.scale.setScalar(Math.max(0.01, m))
      }
      sel.scale.setScalar(aksi === 'sekunder' ? 0.8 : aksi === 'bakar' ? 0.62 : 1)
      putar.rotation.z = -waktu * 0.9
      sekali.position.x = K.x
      const nama = { primer: 'Sekali jalan', sekunder: 'Bisa bolak-balik', bakar: 'Terus dialiri' }[aksi]
      return u > 0.4 ? [{ teks: nama, di: v3(2.2, 2.95, 0), ke: [0, 0], jenis: 'judul' }] : []
    },
  }
}

// ================================================================ Panggung
const [RADIO, AKI, LITIUM, TANYA] = [0, 24, 48, 72]
const KOTAK: Record<number, Kotak> = { [RADIO]: [9, 9.6, 0, 0.1], [AKI]: [8, 9.6, AKI, 0.1], [LITIUM]: [8.6, 9, LITIUM, -0.05], [TANYA]: [9.1, 6, TANYA, 0.35] }

export function ruangBaterai(alat: Alat): Ruang {
  return buatKerja(alat, 'baterai', { kotak: KOTAK, di: { seri: RADIO, isi: AKI, litium: LITIUM, jenis: TANYA }, jeda: { seri: 2.6, isi: 2, litium: 2.4 } }, (k) => {
    const grup = new THREE.Group()
    const [radio, aki, lengan, jenis] = [buatRadio(), buatIsiAki(), buatLengan(), buatJenis()]
    aki.grup.position.x = AKI
    lengan.grup.position.x = LITIUM
    jenis.grup.position.x = TANYA
    const keping = RAK.map((r) => ({ m: buatSelKering(), rumah: r.clone() }))
    grup.add(radio.grup, aki.grup, lengan.grup, jenis.grup, ...keping.map((x) => x.m))
    const isi = new Set<number>()
    const seret = buatSeret(alat, keping, 0.75, () => SLOT.flatMap((s, id) => (isi.has(id) ? [] : [{ id, di: s.clone().setZ(0.6) }])), (_, id) => {
      isi.add(id)
      alat.tindak('seri')
    })
    const memasang: Pegang = { bidik: seret.bidik, tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => 0, bantu: () => seret.bantu() }

    const poros = POROS.clone().setX(AKI + POROS.x)
    const engkol = buatPutar(alat, () => poros)
    let [putar, tuju] = [0, 0]
    const memutar: Pegang = {
      bidik: () => ({ di: poros, r: 1.25, kena: engkol.dipegang() }),
      tekan: engkol.tekan,
      gerak: (p) => void (tuju = Math.min(ENGKOL, tuju + Math.max(0, engkol.gerak(p)))),
      lepas: engkol.lepas,
      maju: () => tuju / ENGKOL,
    }

    // Dua kali geser: ke kiri saat diisi, lalu ke kanan saat dipakai.
    const ion = [1, 0].map((awal) => buatSetel(alat, { awal, dari: 0, sampai: 1, sasaran: 1 - awal, dekat: 0.04, laju: 0.34, selesai: () => alat.tindak('litium') }))
    const pegangIon = ion.map((s) => pegangSetel(s, (p) => clamp((alat.keBidang(p, 0.5).x - LITIUM + XL) / (XL * 2), 0, 1), () => v3(LITIUM + lerp(-XL, XL, s.kini), YL, 0.7), 0.6))
    const pi = () => pegangIon[Math.min(k.sudah, 1)]
    const menggeser: Pegang = { bidik: () => pi().bidik(), tekan: (p) => pi().tekan(p), gerak: (p) => pi().gerak(p), lepas: (p, t) => pegangIon.forEach((x) => x.lepas(p, t)), maju: () => pi().maju() }
    return {
      grup,
      pegang: { seri: memasang, isi: memutar, litium: menggeser },
      masuk() {
        if (!k.mulai) return
        for (let i = 0; i < (k.lewat('seri') ? SERI.banyak : k.langkah === 'seri' ? k.sudah : 0); i++) {
          isi.add(i)
          Object.assign(seret.isi[i], { habis: true })
        }
        putar = tuju = k.lewat('isi') ? ENGKOL : 0
        ion.forEach((s, i) => (k.lewat('litium') || (k.langkah === 'litium' && k.sudah > i)) && s.langsung(i))
      },
      detak(nyata, waktu) {
        const buka = k.langkah === 'seri'
        radio.grup.visible = k.tampak(RADIO)
        if (buka) seret.detak(nyata, waktu)
        keping.forEach(({ m }, i) => (m.visible = buka && !seret.isi[i].habis))
        const lr = radio.grup.visible ? radio.detak(isi, alat.still ? 0.4 : waktu, buka) : []

        if (k.siap('isi') && k.jalan && !engkol.dipegang()) tuju = Math.min(ENGKOL, tuju + nyata * 0.55)
        putar = alat.still ? tuju : damp(putar, tuju, 10, nyata)
        if (k.siap('isi') && tuju >= ENGKOL && ENGKOL - putar < 0.02) alat.tindak('isi')
        aki.grup.visible = k.tampak(AKI)
        const la = aki.grup.visible ? aki.detak(putar, waktu, nyata) : []

        const n = k.lewat('litium') ? 1 : Math.min(k.sudah, 1)
        const pakai = k.lewat('litium') || (k.langkah === 'litium' && n === 1)
        ion.forEach((s, i) => s.detak(nyata, k.siap('litium') && k.sudah === i, k.jalan))
        lengan.grup.visible = k.tampak(LITIUM)
        const ll = lengan.grup.visible ? lengan.detak(ion[pakai ? 1 : 0].kini, pakai, waktu, alat.still ? 0 : nyata) : []

        jenis.grup.visible = k.tampak(TANYA)
        jenis.grup.position.x = TANYA + k.goyang
        const lj = jenis.grup.visible ? jenis.detak(k.soal, k.u, alat.still ? 0 : waktu) : []
        const sisa = keping.findIndex((x) => x.m.visible)
        if (k.panggung === RADIO) return [...lr, ...(k.siap('seri') && sisa >= 0 ? [{ teks: 'Sel 1,5 V', di: RAK[sisa].clone().setY(-3.75), ke: [sisa > 2 ? -14 : 14, 14] } as Label] : [])]
        if (k.panggung === AKI) return geserLabel([...la, ...(k.siap('isi') && !engkol.dipegang() ? [{ teks: 'Engkol', di: POROS.clone().setY(POROS.y - 0.5), ke: [96, 12] } as Label] : [])], AKI)
        return geserLabel(k.panggung === LITIUM ? ll : lj, k.panggung)
      },
    }
  })
}

export function latihanBaterai(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [radio, aki, lengan, jenis] = [buatRadio(), buatIsiAki(), buatLengan(), buatJenis()]
  const m = buatSelKering()
  grup.add(radio.grup, aki.grup, lengan.grup, jenis.grup, m)
  const seret = latihSeret(alat, m, RAK[1].clone(), 0.75, SLOT[2].clone().setZ(0.6), () => latihan.beres())
  const engkol = latihPutar(alat, POROS.clone(), 1.25, 0.8, () => latihan.beres())
  const ayun = latihAyun(alat, 'x', XL, 6, (x) => v3(x, YL, 0.7), 0.6, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9, 9.6, 0, 0.1],
    ganti() {
      seret.ulang()
      engkol.ulang()
      ayun.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      radio.grup.visible = p === 'cubit'
      aki.grup.visible = p === 'kepal'
      lengan.grup.visible = p === 'telapak'
      jenis.grup.visible = p === 'tunjuk' || p === 'dua'
      seret.detak(nyata, waktu, p === 'cubit')
      const putar = engkol.detak(nyata)
      if (p === 'cubit') return radio.detak(new Set(seret.terisi ? [0, 1, 2, 3] : [0, 1, 3]), w || 0.4, !seret.terisi)
      if (p === 'kepal') return aki.detak(putar, w, nyata)
      if (p === 'telapak') return lengan.detak(clamp((ayun.kini + XL) / (XL * 2), 0, 1), true, w, alat.still ? 0 : nyata)
      return jenis.grup.visible ? jenis.detak(p === 'dua' ? 2 : 0, u, w) : []
    },
    pegang: { cubit: seret.pegang, kepal: engkol.pegang, telapak: ayun.pegang },
  })
  return latihan.ruang
}
