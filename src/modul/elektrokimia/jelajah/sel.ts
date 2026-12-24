import * as THREE from 'three'
import { KUNING, MERAH, buatBohlam } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, pipa, v3 } from '../../../scenes/tinta.ts'
import { buatLatihan, bungkus, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatKejar, papan } from '../../metabolisme/adegan.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { arus, buatTangga } from '../adegan.ts'
import { ANION, GELAP, KALIUM, KERTAS, TEMBAGA, WARNA_ION, WARNA_LARUTAN, WARNA_LOGAM, acak, balok, buatAliran, buatElektron, buatEndapan, buatGelas, buatIon, buatJembatan, buatMeter, buatPolos, kawat } from '../benda.ts'
import { LOGAM, eSel, volt, type Logam } from '../hitung.ts'
import { BAGIAN_SEL, PASANG_SEL, TANGGA, TEMPAT } from './aturan.ts'
import { KAYU, buatCincin, buatKepala } from './benda.ts'
import { buatKerja, buatRak, buatSetel, latihAyun, latihSeret, pegangSetel, type Pegang } from './kerangka.ts'

const { damp, lerp } = THREE.MathUtils
const h0 = v3(0, 0)

// ================================================================ Dua gelas
const [XG, YG, YK] = [2.25, -2.35, 3]
/** Letak lempeng, tempat kawat, dan tempat jembatan garam. */
const X = XG + 0.55
const SLOT = [v3(0, YK, 0.3), v3(0, 0.35, 0.5)]
const jalurKawat = (z: number) => [v3(-X, 1.15, z), v3(-X, YK - 0.45, z), v3(-X + 0.35, YK, z), v3(X - 0.35, YK, z), v3(X, YK - 0.45, z), v3(X, 1.15, z)]
const bentukKawat = (w = 1) => gambar([[pipa([v3(-1.1 * w, -0.35), v3(-1.02 * w, 0.12), v3(-0.6 * w, 0.28), v3(0.6 * w, 0.28), v3(1.02 * w, 0.12), v3(1.1 * w, -0.35)], 0.1, 40, 10), TEMBAGA], [cakram(0.13, 0.34).translate(-1.1 * w, -0.42, 0), MERAH], [cakram(0.13, 0.34).translate(1.1 * w, -0.42, 0), MERAH]])
const bentukSedotan = () => gambar([[pipa([v3(-1, -0.4), v3(-0.95, 0.1), v3(-0.55, 0.32), v3(1.05, 0.32)], 0.13, 40, 12), '#ff9fb8'], ...[0, 1, 2, 3].map((i): [THREE.BufferGeometry, string] => [cakram(0.145, 0.16).rotateZ(Math.PI / 2).translate(-0.3 + i * 0.38, 0.32, 0), KERTAS])])
const bentukBagian = (a: string) => {
  if (a === 'kawat') return bentukKawat()
  if (a === 'sedotan') return bentukSedotan()
  const j = buatJembatan(0.85, 0.62, 0.34, 0.17)
  j.grup.position.y = -0.2
  return j.grup
}
const RAK = BAGIAN_SEL.map((_, i) => v3(-3 + i * 3, -3.95, 0.6))
const NAMA_RAK: Label[] = BAGIAN_SEL.map((b, i) => ({ teks: b.pendek, di: RAK[i].clone().setY(-4.85), ke: [0, 12], jenis: 'judul' }))
type Pasang = { kawat: string | null; sambung: string | null }
function buatSel() {
  const grup = new THREE.Group()
  const gelas = [-1, 1].map((s) => {
    const g = buatGelas(1.5, 2.5, s < 0 ? WARNA_LARUTAN.Zn : WARNA_LARUTAN.Cu)
    g.grup.position.set(s * XG, YG, 0)
    return g
  })
  const lempeng = (['Zn', 'Cu'] as const).map((m, i) => {
    const p = buatPolos([balok(0.62, 2.9, 0.3, 0, 0, 0, 0.05)], WARNA_LOGAM[m])
    p.mesh.position.set((i ? 1 : -1) * X, -0.25, 0)
    return p.mesh
  })
  const lapis = buatEndapan(46, 0.62, 1.2, 0.3, TEMBAGA, 0.1)
  lapis.mesh.position.set(X, -1, 0)
  const bohlam = buatBohlam()
  bohlam.grup.position.set(0, YK + 0.06, 0)
  bohlam.grup.scale.setScalar(1.35)
  const kabel = gambar([kawat(jalurKawat(0), 0.06, GELAP)])
  const pipaPlastik = gambar([[pipa(jalurKawat(0), 0.12, 70, 12), '#ff9fb8']])
  const garam = buatJembatan(1.32, 0.95, 0.85)
  const sedotan = gambar([[pipa(garam.titik, 0.16, 70, 12), '#ff9fb8']])
  const tembaga = gambar([[pipa(garam.titik, 0.08, 70, 10), TEMBAGA]])
  const isiJembatan: Record<string, THREE.Object3D> = { jembatan: garam.grup, sedotan, kawat: tembaga }
  for (const m of Object.values(isiJembatan)) m.position.y = 0.05
  const isiKawat: Record<string, THREE.Object3D> = { kawat: kabel, sedotan: pipaPlastik, jembatan: (() => {
    const j = buatJembatan(X, 1.3, 0.1, 0.2)
    j.grup.position.y = 1.55
    return j.grup
  })() }
  const e = buatAliran(jalurKawat(0.14), buatElektron(15, 0.16))
  const [zn, cu, no, ka] = [buatIon(WARNA_ION.Zn, 1, 4, 0.2), buatIon(WARNA_ION.Cu, 1, 4, 0.2), buatIon(ANION, -1, 4, 0.18), buatIon(KALIUM, 1, 4, 0.18)]
  const tumpuk = [buatIon(WARNA_ION.Zn, 1, 7, 0.2), buatIon(ANION, -1, 7, 0.2)]
  const cincin = SLOT.map((s, i) => {
    const m = buatCincin(i ? 0.72 : 0.6)
    m.position.copy(s)
    return m
  })
  grup.add(...gelas.map((g) => g.grup), ...lempeng, lapis.mesh, bohlam.grup, ...Object.values(isiJembatan), ...Object.values(isiKawat), e.mesh, zn, cu, no, ka, ...tumpuk, ...cincin, gambar([[balok(8.4, 0.24, 3, 0, YG - 0.12, 0, 0.08), KAYU], ...[-1, 1].map((s): [THREE.BufferGeometry, string] => [cakram(0.1, 0.5).translate(s * X, 1.3, 0), GELAP])]))
  const nyala = buatKejar(7)
  // Mulainya jauh dari nol, jadi menggeser mundur pun tidak pernah sampai ke nilai negatif.
  let [fase, waktu, sejak] = [50, 0, 9]
  return {
    grup,
    /** `maju`: tambahan jalan elektronnya. `pakai`: sejauh mana selnya sudah bekerja. */
    detak(p: Pasang, maju: number, pakai: number, nyata: number, diam: boolean, buka = false): Label[] {
      if (!diam) waktu += nyata
      const [ada, garamnya] = [p.kawat === 'kawat', p.sambung === 'jembatan']
      for (const [k, m] of Object.entries(isiKawat)) m.visible = k === p.kawat
      for (const [k, m] of Object.entries(isiJembatan)) m.visible = k === p.sambung
      cincin[0].visible = buka && !p.kawat
      cincin[1].visible = buka && ada && !p.sambung
      const terang = nyala.ke(+(ada && garamnya), waktu)
      // Tanpa jembatan garam, arusnya hanya sempat lewat sekejap.
      sejak = ada ? sejak + nyata : 0
      const kedip = diam || !ada || garamnya ? 0 : 0.6 * Math.max(0, 1 - sejak * 1.6)
      bohlam.nyalakan(Math.max(terang, kedip))
      fase += maju
      e.jalan(1, maju * 8, ada ? 1 : 0)
      arus(zn, [v3(-X, -0.8, 0.35), v3(-X, -1.4, 0.35)], [v3(-XG + 0.35, -1.7, 0.6), v3(-XG - 0.1, -1.1, 0.9)], fase, terang, 1)
      arus(cu, [v3(XG - 0.4, -1.75, 0.6), v3(XG - 0.2, -0.9, 0.9)], [v3(X, -1.3, 0.35), v3(X, -0.8, 0.35)], fase, terang, 1)
      arus(no, [v3(0.3, 1.0, 0.25), v3(-1.32, -0.6, 0.1)], [v3(-1.2, 0.2, 0.25), v3(-1.8, -1.8, 0.5)], fase * 0.8, terang, 1)
      arus(ka, [v3(-0.1, 1.0, 0.3), v3(1.32, -0.6, 0.1)], [v3(1.2, 0.2, 0.25), v3(1.8, -1.8, 0.5)], fase * 0.8 + 0.2, terang, 1)
      const macet = ada && !garamnya
      tumpuk.forEach((m, i) => {
        m.visible = macet
        if (macet) for (let j = 0; j < 7; j++) taruh(m, j, h0.set((i ? 1 : -1) * XG + (acak(j + i * 9) - 0.5) * 1.9, -1.9 + 0.2 * j, 0.5 + 0.5 * acak(j + 20)), 1 + 0.05 * Math.sin(waktu * 4 + j))
      })
      lempeng[0].scale.x = lerp(1, 0.55, pakai)
      lempeng[1].scale.x = lerp(1, 1.2, pakai)
      lapis.mesh.visible = pakai > 0.01
      lapis.atur(pakai)
      gelas[1].warnai(WARNA_LARUTAN.Cu, WARNA_LARUTAN.Zn, pakai * 0.55)
      return [
        { teks: 'Seng', di: v3(-X, 0.7, 0.2), ke: [-32, -22] },
        { teks: 'Tembaga', di: v3(X, 0.7, 0.2), ke: [28, -22] },
      ]
    },
  }
}

// ================================================================ Tangga potensial
const XT = 2.35
/** Logam yang bisa menjadi katode, dan tingginya di tangga. */
const CALON: Logam[] = ['Zn', 'Fe', 'Ni', 'Pb', 'H', 'Cu', 'Ag']
function buatNaik() {
  const grup = new THREE.Group()
  const tangga = buatTangga()
  tangga.grup.position.x = XT
  const kepala = buatKepala()
  kepala.grup.position.set(-2.55, 0.55, 0)
  kepala.grup.scale.setScalar(1.15)
  const meter = buatMeter(2.6, 1.25)
  meter.grup.position.set(-2.55, -1.75, 0)
  const tuas = gambar([[bola(0.32), KUNING], [bola(0.17, 0, 0, 0.22), KERTAS]])
  const kabel = [v3(-2.55, -2.3, -0.1), v3(-2.4, -3.1, -0.1), v3(0, -3.35, -0.1), v3(XT, -3.2, -0.1)]
  grup.add(papan(9.8, 8.2, 0, 0, '#f3f0ff', -1.8), tangga.grup, kepala.grup, meter.grup, tuas, gambar([kawat(kabel, 0.055, GELAP), kawat([v3(-2.55, -1.2, -0.1), v3(-2.55, 0.6, -0.1)], 0.12, GELAP), [balok(1.1, 0.24, 0.8, -2.55, 0.5, -0.1, 0.08), GELAP]]))
  let toleh = 0
  return {
    grup,
    y: tangga.y,
    /** `y`: tinggi penunjuknya. `target`: voltase yang diminta. */
    detak(y: number, target: number, hidup: number, waktu: number, nyata: number, diam: boolean): Label[] {
      const m = CALON.reduce((a, b) => (Math.abs(tangga.y(b) - y) < Math.abs(tangga.y(a) - y) ? b : a))
      const E = eSel(m, 'Zn')
      tangga.atur('Zn', m, waktu)
      tuas.position.set(XT, y, 0.35)
      meter.baca(volt(E))
      kepala.mata(E >= 1.1 ? 1 : E / 2.2)
      toleh = diam ? 0 : damp(toleh, hidup > 1 ? Math.sin(waktu * 1.6) * 0.55 : 0, 6, nyata)
      kepala.grup.rotation.y = toleh
      return [
        { teks: `Butuh ${volt(target)}`, di: v3(-2.55, -2.6, 0.2), ke: [0, 16], jenis: 'judul' },
        m === 'Zn' ? { teks: 'Naikkan', di: v3(XT, y, 0.6), ke: [-64, 20] } : { teks: `Katode: ${LOGAM[m].nama.toLowerCase()}`, di: v3(-2.55, 3.3, 0.2), ke: [0, 0], jenis: 'judul' },
      ]
    },
  }
}

// ================================================================ Panggung
const [SEL, NAIK] = [0, 24]
const KOTAK_SEL: Kotak = [9, 10.3, 0, -0.8]
const KOTAK_TANYA: Kotak = [9, 7.4, 0, 0.75]
const KOTAK: Record<number, Kotak> = { [SEL]: KOTAK_SEL, [NAIK]: [9.6, 7.6, NAIK, 0] }

export function ruangSel(alat: Alat): Ruang {
  // Kotaknya mengecil setelah raknya tidak dipakai lagi.
  const kotak = { ...KOTAK, [SEL]: [...KOTAK_SEL] as Kotak }
  return buatKerja(alat, 'sel', { kotak, di: { rakit: SEL, alir: SEL, tangga: NAIK, tempat: SEL }, jeda: { rakit: 3, alir: 2.4, tangga: 2.4 } }, (k) => {
    const grup = new THREE.Group()
    const [sel, naik] = [buatSel(), buatNaik()]
    naik.grup.position.x = NAIK
    const keping = BAGIAN_SEL.map((b, i) => ({ aksi: b.aksi, m: bungkus(bentukBagian(b.aksi)), rumah: RAK[i].clone() }))
    const alas = gambar([[balok(9.2, 0.26, 1.4, 0, -4.7, 0.2, 0.1), KAYU]])
    const sorot = buatCincin(1)
    grup.add(sel.grup, naik.grup, alas, sorot, ...keping.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.95, () => SLOT[Math.min(k.sudah, 1)].clone().setZ(0.6), () => PASANG_SEL[Math.min(k.sudah, 1)].aksi)
    const alir = buatSetel(alat, { awal: 0, dari: 0, sampai: 1, sasaran: 1, dekat: 0.03, laju: 0.3, selesai: () => alat.tindak('alir') })
    const [y0, ...yy] = (['Zn', ...TANGGA.map((t) => t.logam)] as Logam[]).map(naik.y)
    // Setengah jarak tembaga ke perak: begitu namanya terbaca di label, penunjuknya juga diterima.
    const dekat = (yy[1] - yy[0]) / 2
    const tangga = yy.map((y, i) => buatSetel(alat, { awal: i ? yy[0] : y0, dari: y0, sampai: yy[1] + 0.05, sasaran: y, dekat, laju: 1.4, selesai: () => alat.tindak('tangga') }))
    const kini = () => tangga[Math.min(k.sudah, 1)]
    const pegangTangga = tangga.map((s) => pegangSetel(s, (p) => alat.keBidang(p, 0.35).y, () => v3(NAIK + XT, s.kini, 0.5), 0.5))
    const pt = () => pegangTangga[Math.min(k.sudah, 1)]
    const menaiki: Pegang = { bidik: () => pt().bidik(), tekan: (p) => pt().tekan(p), gerak: (p) => pt().gerak(p), lepas: (p, t) => pegangTangga.forEach((x) => x.lepas(p, t)), maju: () => kini().maju() }
    let lalu = 0
    return {
      grup,
      pegang: {
        rakit: rak.pegang,
        alir: pegangSetel(alir, (p) => alat.keBidang(p).x / (X * 2), () => v3(lerp(-X + 0.35, X - 0.35, alir.kini), YK, 0.3), 0.6),
        tangga: menaiki,
      },
      masuk() {
        const rapat = k.lewat('rakit')
        ;[kotak[SEL][1], kotak[SEL][3]] = rapat ? [KOTAK_TANYA[1], KOTAK_TANYA[3]] : [KOTAK_SEL[1], KOTAK_SEL[3]]
        if (!k.mulai) return
        if (k.lewat('alir')) alir.langsung(1)
        lalu = alir.kini
        tangga.forEach((s, i) => (k.lewat('tangga') || (k.langkah === 'tangga' && k.sudah > i)) && s.langsung(yy[i]))
      },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        const buka = k.langkah === 'rakit'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        alir.detak(nyata, k.siap('alir'), k.jalan)
        alas.visible = k.tampak(SEL) && (buka || !!coba)
        sel.grup.visible = k.tampak(SEL)
        sel.grup.position.x = k.goyang
        const n = coba ? coba.ke : k.lewat('rakit') ? 2 : k.sudah
        const p: Pasang = { kawat: n > 0 ? 'kawat' : coba ? coba.aksi : null, sambung: n > 1 ? 'jembatan' : n === 1 && coba ? coba.aksi : null }
        const lengkap = p.kawat === 'kawat' && p.sambung === 'jembatan'
        // Saat elektronnya diantar, jalannya mengikuti tangan. Selain itu berjalan sendiri selama selnya lengkap.
        const maju = k.langkah === 'alir' ? (alir.kini - lalu) * 0.9 : lengkap && !alat.still ? nyata * 0.16 : 0
        lalu = alir.kini
        const ls = sel.grup.visible ? sel.detak(p, maju, k.lewat('rakit') ? alir.kini : 0, nyata, alat.still, buka && !coba) : []

        const s = TEMPAT[k.soal]
        const di = { anode: v3(-X, 0.1, 0.4), katode: v3(X, 0.1, 0.4), jembatan: v3(0, 0.55, 0.5) }[s.aksi]
        const tanya = k.langkah === 'tempat' || k.langkah === 'usai'
        sorot.visible = tanya && k.panggung === SEL && k.u > 0.3 && k.langkah === 'tempat'
        sorot.position.copy(di)
        sorot.scale.setScalar((s.aksi === 'jembatan' ? 1.25 : 1) * (alat.still ? 1 : 1 + 0.05 * Math.sin(waktu * 6)))

        tangga.forEach((t, i) => t.detak(nyata, k.siap('tangga') && k.sudah === i, k.jalan))
        naik.grup.visible = k.tampak(NAIK)
        const usai = k.lewat('tangga')
        const i = usai ? 1 : k.langkah === 'tangga' ? Math.min(k.sudah, 1) : 0
        const ln = naik.grup.visible ? naik.detak(tangga[i].kini, TANGGA[i].V, usai ? 2 : i, waktu, nyata, alat.still) : []

        if (k.panggung === NAIK) return geserLabel(ln, NAIK)
        if (tanya) return ls
        if (k.langkah === 'alir' || k.lewat('rakit')) return [...ls, ...(k.siap('alir') ? [{ teks: 'Elektron', di: v3(lerp(-X + 0.35, X - 0.35, alir.kini), YK, 0.3), ke: [0, 40] } as Label] : [])]
        return [...ls, ...(buka || coba ? NAMA_RAK : []), ...rak.label(k.siap('rakit'), 'Pasang di sini', k.sudah ? [0, 54] : [0, 46])]
      },
    }
  })
}

export function latihanSel(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [sel, naik] = [buatSel(), buatNaik()]
  const m = bungkus(bentukBagian('kawat'))
  grup.add(sel.grup, naik.grup, m)
  const seret = latihSeret(alat, m, RAK[1].clone(), 0.95, SLOT[0].clone().setZ(0.6), () => latihan.beres())
  const geser = latihAyun(alat, 'x', X - 0.4, 6.5, (x) => v3(x, YK, 0.3), 0.6, () => latihan.beres())
  const angkat = latihAyun(alat, 'y', 1.2, 4.6, (y) => v3(XT, y + 1.4, 0.5), 0.5, () => latihan.beres())
  const sorot = buatCincin(1)
  grup.add(sorot)
  let lalu = 0
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.6, 9.4, 0, -0.45],
    ganti() {
      seret.ulang()
      geser.ulang()
      angkat.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      naik.grup.visible = p === 'kepal'
      sel.grup.visible = p !== 'kepal'
      seret.detak(nyata, waktu, p === 'cubit')
      sorot.visible = (p === 'tunjuk' || p === 'dua') && u > 0.1
      sorot.position.set((p === 'dua' ? 1 : -1) * X, 0.1, 0.4)
      if (p === 'kepal') return naik.detak(angkat.kini + 1.4, TANGGA[0].V, 0, w, nyata, alat.still)
      const maju = p === 'telapak' ? (geser.kini - lalu) * 0.16 : alat.still ? 0 : nyata * 0.16
      lalu = geser.kini
      if (p === 'cubit') return sel.detak({ kawat: seret.terisi ? 'kawat' : null, sambung: null }, maju, 0, nyata, alat.still, !seret.terisi)
      return sel.detak({ kawat: 'kawat', sambung: 'jembatan' }, maju, 0.3, nyata, alat.still)
    },
    pegang: { cubit: seret.pegang, telapak: geser.pegang, kepal: angkat.pegang },
  })
  return latihan.ruang
}
