import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatLatihan, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatOrang } from '../../medan-listrik/benda.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatLengan } from '../adegan.ts'
import { BESI, GELAP, KERTAS, acak, balok, buatBakteri, buatSinar } from '../benda.ts'
import { SPEKTRUM, mengion, pita, type Jenis } from '../hitung.ts'
import { MENGION, PASANG_PELINDUNG, PELINDUNG } from './aturan.ts'
import { buatKerja, buatRak, buatSetel, latihAyun, latihSeret, pegangSetel, titik } from './kerangka.ts'

const { clamp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2
const KULIT = '#f4c39a'

// ================================================================ Tangki air dengan lampu UV
const NK = 9
function buatTangki(alat: Alat) {
  const grup = new THREE.Group()
  const air = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.3), datar('#7fd0ee', 0.75))
  air.position.set(0, -0.35, -0.5)
  const kaca = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.9), datar('#ffffff', 0.12))
  kaca.position.set(0, -0.1, 0.9)
  const lampu = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 2.1, 8, 18), datar('#d9cdf7'))
  lampu.position.set(0, -0.2, 0.1)
  const pendar = [0.75, 1.5, 2.5].map((r) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1.4, 8, 26).scale(1, 0.72, 0.05), datar('#9a6bff', 0))
    m.position.set(0, -0.3, -0.2)
    grup.add(m)
    return m
  })
  const [hidup, mati] = ['#4fbf6a', '#aab3bf'].map((w) => Array.from({ length: NK }, () => {
    const m = buatBakteri(w)
    m.scale.setScalar(0.36)
    grup.add(m)
    return m
  }))
  grup.add(
    air, kaca, lampu,
    gambar([
      // Rangka tangki yang tertutup rapat, dengan pipa keluar di kanan.
      [balok(6.7, 0.5, 2, 0, 2, 0, 0.12), '#5d6888'], [balok(6.7, 0.44, 2, 0, -2.25, 0, 0.12), '#5d6888'],
      [balok(0.3, 4, 0.3, -3.2, -0.1, 0.8, 0.08), KERTAS], [balok(0.3, 4, 0.3, 3.2, -0.1, 0.8, 0.08), KERTAS],
      [cakram(0.3, 0.44).translate(0, 1.55, 0.1), GELAP], [cakram(0.24, 0.2).translate(0, -1.72, 0.1), GELAP],
      [balok(1.4, 0.2, 0.5, 0, 2.36, 0, 0.07), KUNING], ...[-2.6, 2.6].map((x): Bagian => [cakram(0.16, 0.3).translate(x, 2.36, 0.4), '#e8604f']),
      [cakram(0.24, 1).rotateZ(Math.PI / 2).translate(3.75, -1.5, 0.2), BESI], [cakram(0.24, 0.6).translate(4.15, -1.75, 0.2), BESI],
    ]),
  )
  return {
    grup,
    detak(u: number, waktu: number) {
      ;(lampu.material as THREE.MeshBasicMaterial).color.set('#d9cdf7').lerp(new THREE.Color('#7a3cff'), Math.min(1, u * 5))
      pendar.forEach((m, i) => (m.material.opacity = Math.min(1, u * 5) * (0.3 - i * 0.07) * (alat.still ? 1 : 0.92 + 0.08 * Math.sin(waktu * 5))))
      for (let i = 0; i < NK; i++) {
        // Kuman yang dekat dengan lampunya rusak lebih dulu.
        const [sisi, jauh] = [i % 2 ? 1 : -1, 0.75 + acak(i) * 1.7]
        const rusak = clamp((u - 0.2 - jauh * 0.17) * 4, 0, 1)
        const t = waktu * (1 - rusak)
        const y = lerp(-1.5 + acak(i + 20) * 2.6 + Math.sin(t * 1.4 + i) * 0.16, -1.72 + acak(i + 40) * 0.12, rusak * rusak)
        for (const m of [hidup[i], mati[i]]) {
          m.position.set(sisi * jauh + Math.sin(t * 0.9 + i * 2) * 0.16, y, 0.3 + acak(i + 60) * 0.3)
          m.rotation.z = lerp(Math.sin(t * 1.1 + i) * 0.7 + i, acak(i) * 0.4, rusak)
        }
        hidup[i].visible = rusak < 0.5
        mati[i].visible = !hidup[i].visible
      }
    },
    label: (u: number): Label[] => [
      { teks: 'Lampu UV-C', di: v3(0.1, 0.7, 0.2), ke: [84, -30] },
      { teks: 'Tutup yang rapat', di: v3(-2, 2.2, 0.8), ke: [0, -34] },
      { teks: u > 0.9 ? 'Kumannya mati' : 'Kuman', di: v3(-1.5, u > 0.9 ? -1.7 : -0.9, 0.5), ke: [-30, 66] },
    ],
  }
}

// ================================================================ Pelindung di antara sumber dan petugas
/** Bagian sinar yang tembus. Disederhanakan untuk ketebalan yang lazim dipakai. */
const TEMBUS: Record<string, Record<string, number>> = { sinarx: { kaca: 0.9, baju: 1, timbal: 0 }, ultraviolet: { kaca: 0.5, baju: 0, timbal: 0 } }
const XT = -0.15
const PELINDUNG_DI = v3(XT, 0.75, 0.5)
const RAK = PELINDUNG.map((_, i) => v3(-2.9 + i * 2.9, -3, 0.6))
const NAMA_RAK: Label[] = PELINDUNG.map((b, i) => ({ teks: b.pendek, di: RAK[i].clone().setY(-4.05), ke: [0, 14], jenis: 'judul' }))
const alasRak = () => gambar([[balok(9, 0.26, 1.4, 0, -4, 0.3, 0.1), '#d9a066']])
function buatPelindung(aksi: string) {
  const g = new THREE.Group()
  if (aksi === 'kaca') {
    const kaca = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), datar('#8fdcf0', 0.45))
    g.add(kaca, gambar([[balok(1.2, 0.1, 0.12, 0, 0.75, 0, 0.03), '#4fb0c8'], [balok(1.2, 0.1, 0.12, 0, -0.75, 0, 0.03), '#4fb0c8'], [balok(0.1, 1.5, 0.12, 0.55, 0, 0, 0.03), '#4fb0c8'], [balok(0.1, 1.5, 0.12, -0.55, 0, 0, 0.03), '#4fb0c8'], [balok(0.06, 0.6, 0.03, -0.2, 0.2, 0.04, 0.02).rotateZ(-0.3), '#ffffff']]))
  } else if (aksi === 'baju') {
    const s = new THREE.Shape([[-0.24, 0.72], [-0.5, 0.64], [-1.02, -0.36], [-0.78, -0.5], [-0.46, 0.06], [-0.46, -0.78], [0.46, -0.78], [0.46, 0.06], [0.78, -0.5], [1.02, -0.36], [0.5, 0.64], [0.24, 0.72], [0, 0.56]].map(([x, y]) => new THREE.Vector2(x, y)))
    g.add(gambar([[new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }).translate(0, 0, -0.08), '#4f8fe6'], ...[0.2, -0.1, -0.4].map((y): Bagian => [bola(0.05, 0, y, 0.14), KERTAS])]))
  } else {
    const t = cetak('Pb', 0.6, '#ffffff')
    t.position.set(0, 0.05, 0.22)
    g.add(gambar([[balok(1.1, 1.55, 0.34, 0, 0, 0, 0.09), '#66708a'], [balok(0.8, 0.1, 0.05, 0, 0.6, 0.18, 0.02), '#8b95ad'], [balok(0.8, 0.1, 0.05, 0, -0.6, 0.18, 0.02), '#8b95ad']]), t)
  }
  return g
}
const BARIS = [1.75, 1.25, 0.75, 0.25, -0.25]
function buatJaga() {
  const grup = new THREE.Group()
  const tabung = gambar([[balok(1.5, 1.5, 1, -3.7, 0.75, 0, 0.16), '#5d6888'], [cakram(0.5, 0.5, 0.72).rotateZ(Math.PI / 2).translate(-2.8, 0.75, 0), KERTAS], [cakram(0.09, 1.7).translate(-3.7, -0.75, 0), BESI], [cakram(0.6, 0.14).translate(-3.7, -1.6, 0), GELAP], [balok(0.7, 0.36, 0.08, -3.75, 0.95, 0.52, 0.05), KUNING]])
  const surya = gambar([[bola(0.95, -3.5, 0.95, 0, 1, 1, 0.5), KUNING], ...Array.from({ length: 12 }, (_, i): Bagian => [balok(0.5, 0.14, 0.12, 1.36, 0, 0, 0.05).rotateZ((i * TAU) / 12).translate(-3.5, 0.95, 0), '#ffb52e'])])
  const petugas = ['#4fb48c', '#e8604f'].map((baju) => {
    const m = buatOrang(0.84, baju)
    m.position.set(3.15, 0.95, 0)
    grup.add(m)
    return m
  })
  const topi = gambar([[cakram(0.98, 0.1).translate(3.15, 1.86, 0), '#e9cf98'], [cakram(0.6, 0.42, 0.48).translate(3.15, 2.08, 0), '#e9cf98']])
  const lembar = Object.fromEntries(PELINDUNG.map((x) => {
    const m = buatPelindung(x.aksi)
    m.scale.setScalar(1.55)
    m.position.copy(PELINDUNG_DI)
    grup.add(m)
    return [x.aksi, m]
  }))
  const sinar = BARIS.map(() => [buatSinar('#3d8fe0', 0.055, 80), buatSinar('#3d8fe0', 0.055, 80)] as const)
  grup.add(tabung, surya, topi, ...sinar.flat().map((s) => s.mesh), gambar([[balok(9.2, 0.3, 2.2, 0, -1.78, 0, 0.1), '#cfe4ee']]))
  const tempat = gambar([[new THREE.TorusGeometry(0.9, 0.035, 8, 44), '#5d6888']])
  tempat.position.copy(PELINDUNG_DI)
  grup.add(tempat)
  return {
    grup,
    detak(dari: Jenis, pasang: string | null, u: number, waktu: number) {
      const ix = dari === 'sinarx'
      tabung.visible = petugas[0].visible = ix
      surya.visible = petugas[1].visible = !ix
      topi.visible = !ix && pasang === 'baju' && u > 0.5
      tempat.visible = !pasang
      for (const [a, m] of Object.entries(lembar)) m.visible = a === pasang
      const sisa = pasang ? lerp(1, TEMBUS[dari][pasang], u) : 1
      const k = ix ? 34 : 20
      sinar.forEach(([masuk, lolos], i) => {
        for (const s of [masuk, lolos]) s.warna.set(pita(dari).warna)
        masuk.atur(v3(-2.35, lerp(0.85, BARIS[i], 0.5), 0.2), v3(XT - 0.1, BARIS[i], 0.2), (v) => 0.1 * Math.sin(v * k - waktu * 7))
        lolos.mesh.visible = sisa > 0.03
        if (lolos.mesh.visible) lolos.atur(v3(XT + 0.1, BARIS[i], 0.2), v3(2.3, BARIS[i], 0.2), (v) => 0.1 * Math.sqrt(sisa) * Math.sin(v * k - waktu * 7), () => 0.3 + 0.7 * sisa)
      })
      return sisa
    },
    label: (dari: Jenis, pasang: string | null, u: number, sisa: number): Label[] => [
      { teks: dari === 'sinarx' ? 'Tabung sinar-X' : 'Matahari siang', di: v3(-3.6, 2, 0.3), ke: [6, -30] },
      ...(pasang && u > 0.6 ? [{ teks: sisa > 0.7 ? 'Masih tembus' : sisa > 0.03 ? 'Sebagian tembus' : 'Tertahan', di: v3(1.4, 1.9, 0.3), ke: [0, -40] as [number, number] }] : []),
    ],
  }
}

// ================================================================ Meja rontgen
const [XA, YR] = [1.35, 2.35]
const buatTulang = (warna: string, retak: string | null): Bagian[] => {
  const ruas = (y: number, r: number): Bagian[] => [[cakram(r, 1.9).rotateZ(Math.PI / 2).translate(0, y, 0), warna], [bola(r * 1.5, -0.95, y, 0), warna], [bola(r * 1.5, 0.95, y, 0), warna]]
  return [
    ...ruas(0.2, 0.13), ...ruas(-0.2, 0.1),
    ...[-0.24, -0.08, 0.08, 0.24].flatMap((y, i): Bagian[] => [[cakram(0.05, 0.5).rotateZ(Math.PI / 2).translate(-1.42, y * 1.15, 0), warna], [cakram(0.045, 0.34).rotateZ(Math.PI / 2).translate(-1.92 + Math.abs(i - 1.5) * 0.05, y * 1.3, 0), warna]]),
    ...(retak ? [[pipa([v3(0.2, 0.42), v3(0.32, 0.27), v3(0.22, 0.14), v3(0.34, 0)], 0.045, 16, 6).translate(0, 0, 0.16), retak] as Bagian] : []),
  ]
}
function buatMeja(alat: Alat) {
  const grup = new THREE.Group()
  const tabung = new THREE.Group()
  tabung.add(gambar([[balok(1.5, 0.95, 1, 0, 0, 0, 0.16), '#5d6888'], [cakram(0.36, 0.42, 0.24).translate(0, -0.62, 0), KERTAS], [balok(0.36, 0.5, 0.4, 0, 0.62, 0, 0.06), BESI], [balok(0.9, 0.22, 0.08, 0, 0.08, 0.52, 0.04), KUNING]]))
  const cahaya = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.95, 2.5, 4, 1, true).rotateY(Math.PI / 4).scale(1, 1, 0.4), datar('#ffe58a', 0.45))
  cahaya.position.y = -2.02
  tabung.add(cahaya)
  const sinar = [-0.62, -0.31, 0, 0.31, 0.62].map((x) => ({ x, s: buatSinar('#3d8fe0', 0.05, 70) }))
  const pasien = buatOrang(0.62, '#f2b04a')
  pasien.position.set(3.75, 0.25, 0)
  const film = new THREE.Group()
  film.add(papan(4.3, 2.7, 0, 0, KERTAS, -0.06), papan(3.96, 2.36, 0, 0, '#141b2d', 0.02), gambar(buatTulang('#e8eefb', '#141b2d')).translateZ(0.2).translateX(0.35))
  film.position.set(-2.1, 0.85, 1)
  grup.add(
    tabung, pasien, film, ...sinar.map((s) => s.s.mesh),
    gambar([
      [balok(9.2, 0.2, 0.5, 0, YR + 0.95, -0.2, 0.07), BESI],
      // Lengan pasien menjulur ke atas kaset film.
      [new THREE.CapsuleGeometry(0.3, 2.2, 8, 20).rotateZ(Math.PI / 2).translate(1.95, -0.85, 0.2), KULIT],
      [bola(0.4, 0.42, -0.85, 0.2, 1.1, 0.7, 1), KULIT],
      ...[-0.18, 0.02, 0.22].map((z): Bagian => [new THREE.CapsuleGeometry(0.085, 0.42, 6, 10).rotateZ(Math.PI / 2).translate(-0.12, -0.88, 0.2 + z), KULIT]),
      [balok(3.1, 0.18, 1.5, 1.15, -1.28, 0.2, 0.05), '#3a4a7a'],
      [balok(8.6, 0.3, 2.2, 0.2, -1.55, 0, 0.1), KERTAS],
      ...[-3.4, 3.8].map((x): Bagian => [cakram(0.12, 1.2).translate(x, -2.25, 0), GELAP]),
    ]),
  )
  return {
    grup,
    /** `x`: letak tabung. `u`: kemajuan foto. */
    detak(x: number, u: number, waktu: number) {
      tabung.position.set(x, YR, 0.2)
      cahaya.visible = u < 0.02 || u > 0.98
      const nyala = u > 0.02 && u < 0.72
      sinar.forEach(({ x: dx, s }, i) => {
        s.mesh.visible = nyala
        const ujung = lerp(YR - 0.9, -1.15, clamp(u * 4, 0, 1))
        // Tali gelombangnya digambar tegak: simpangannya ke samping lewat putaran grup.
        if (nyala) s.atur(v3(YR - 0.9, 0), v3(ujung, 0), (v) => 0.07 * Math.sin(v * 40 - waktu * 9 + i), () => 0.9)
        s.mesh.rotation.z = Math.PI / 2
        s.mesh.position.set(x + dx, 0, 0.7)
      })
      const besar = clamp((u - 0.62) / 0.3, 0, 1)
      film.visible = besar > 0.01
      film.scale.setScalar(Math.max(0.01, alat.still ? 1 : besar * (1.12 - 0.12 * besar)))
    },
    di: (x: number) => titik(x, YR, 0.8),
    label: (x: number, u: number): Label[] => [
      ...(u < 0.6 ? [{ teks: 'Tabung sinar-X', di: v3(x, YR + 0.1, 0.8), ke: [x > 0 ? -96 : 96, 4] as [number, number] }] : []),
      { teks: 'Lengan yang diperiksa', di: v3(XA + 0.2, -0.85, 0.6), ke: [-20, 70] },
      ...(u > 0.95 ? [{ teks: 'Retakan', di: v3(-1.5, 1.1, 1.3), ke: [40, -84] as [number, number] }] : []),
    ],
  }
}

const [TANGKI, JAGA, MEJA, ION] = [0, 24, 48, 72]
const KOTAK_JAGA: Kotak = [9.3, 8.4, 0, -0.85]
const KOTAK: Record<number, Kotak> = { [TANGKI]: [9, 6.4, 0.2, 0], [JAGA]: [KOTAK_JAGA[0], KOTAK_JAGA[1], JAGA, KOTAK_JAGA[3]], [MEJA]: [9.4, 7, MEJA, 0.35], [ION]: [8.8, 5.4, ION, 0.1] }
const geser = (l: Label[], x: number) => l.map((a) => ({ ...a, di: a.di.clone().setX(a.di.x + x) }))
/** Lengan yang disinari, seperti di pelajaran. Gelombangnya baru menyala setelah dijawab, supaya percikannya tidak membocorkan jawaban. */
function buatUji() {
  const lengan = buatLengan()
  const grup = new THREE.Group()
  grup.add(lengan.grup)
  grup.rotation.set(0.1, 0.36, 0)
  return {
    grup,
    detak: (jenis: Jenis, u: number, waktu: number) => lengan.atur(SPEKTRUM.findIndex((p) => p.id === jenis), 'tanpa', waktu, u),
    label(jenis: Jenis, u: number): Label[] {
      const l: Label[] = [{ teks: u > 0.05 ? pita(jenis).nama : 'Lengan', di: v3(0.3, 2.3, 0), ke: [0, -10], jenis: 'judul' }]
      if (u > 0.8) l.push(mengion(jenis) ? { teks: 'Elektron terlepas', di: v3(-0.4, 1.15, 0.4), ke: [-64, -48] } : { teks: 'Elektronnya tetap di atom', di: v3(0, -1.4, 0.4), ke: [0, 40] })
      return l
    },
  }
}

export function ruangKlinik(alat: Alat): Ruang {
  return buatKerja(alat, 'klinik', { kotak: KOTAK, di: { uv: TANGKI, pelindung: JAGA, arah: MEJA, foto: MEJA, ion: ION }, jeda: { uv: 2.2, pelindung: 2.6, arah: 1.4, foto: 3 } }, (k) => {
    const grup = new THREE.Group()
    const [tangki, jaga, meja, uji, alas] = [buatTangki(alat), buatJaga(), buatMeja(alat), buatUji(), alasRak()]
    const [gj, gm] = [new THREE.Group(), new THREE.Group()]
    gj.add(jaga.grup, alas)
    gm.add(meja.grup)
    gm.position.x = MEJA
    const keping = PELINDUNG.map((b, i) => ({ aksi: b.aksi, m: bungkus(buatPelindung(b.aksi)), rumah: RAK[i].clone().setX(RAK[i].x + JAGA) }))
    grup.add(tangki.grup, gj, gm, uji.grup, ...keping.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.95, () => PELINDUNG_DI.clone().setX(XT + JAGA), () => PASANG_PELINDUNG[Math.min(k.sudah, 1)].aksi)
    const setel = buatSetel(alat, { awal: -3.2, dari: -3.6, sampai: 3.6, sasaran: XA, dekat: 0.8, laju: 1.9, selesai: () => alat.tindak('arah') })
    return {
      grup,
      pegang: { pelindung: rak.pegang, arah: pegangSetel(setel, (p) => alat.keBidang(p).x, () => meja.di(setel.kini + MEJA), 0.95) },
      masuk: () => k.mulai && k.lewat('arah') && setel.langsung(XA),
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        const u = k.tahan('uv', nyata)
        tangki.grup.visible = k.tampak(TANGKI)
        if (tangki.grup.visible) tangki.detak(u, waktu)

        gj.visible = k.tampak(JAGA)
        const buka = k.langkah === 'pelindung'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        const dari = PASANG_PELINDUNG[coba ? coba.ke : k.lewat('pelindung') ? 1 : k.sudah].dari
        const [pasang, up] = coba ? [coba.aksi, coba.u] : k.lewat('pelindung') ? ['baju', 1] : [null, 0]
        const sisa = gj.visible ? jaga.detak(dari, pasang, up, waktu) : 1
        gj.position.x = JAGA + k.goyang

        setel.detak(nyata, k.siap('arah'), k.jalan)
        const foto = k.tahan('foto', nyata)
        gm.visible = k.tampak(MEJA)
        if (gm.visible) meja.detak(setel.kini, foto, waktu)

        uji.grup.visible = k.tampak(ION)
        const { jenis } = MENGION[k.soal]
        if (uji.grup.visible) uji.detak(jenis, k.u, waktu)
        uji.grup.position.x = ION + k.goyang

        if (k.panggung === TANGKI) return tangki.label(u)
        if (k.panggung === JAGA) return [...geser(jaga.label(dari, pasang, up, sisa), JAGA), ...(buka || coba ? geser(NAMA_RAK, JAGA) : []), ...rak.label(k.siap('pelindung'), 'Pasang di sini', [0, 84])]
        if (k.panggung === MEJA) return geser(meja.label(setel.kini, foto), MEJA)
        return geser(uji.label(jenis, k.u), ION)
      },
    }
  })
}

// ================================================================ Latihan
export function latihanKlinik(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [tangki, jaga, meja, uji, alas] = [buatTangki(alat), buatJaga(), buatMeja(alat), buatUji(), alasRak()]
  const keping = bungkus(buatPelindung('timbal'))
  grup.add(tangki.grup, jaga.grup, meja.grup, uji.grup, alas, keping)
  const seret = latihSeret(alat, keping, RAK[1], 0.95, PELINDUNG_DI, () => latihan.beres())
  const tabung = latihAyun(alat, 'x', 2.4, 4, meja.di, 0.95, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: KOTAK_JAGA,
    ganti() {
      seret.ulang()
      tabung.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      tangki.grup.visible = p === 'telapak'
      jaga.grup.visible = alas.visible = p === 'cubit'
      meja.grup.visible = p === 'kepal' || p === 'dua'
      uji.grup.visible = p === 'tunjuk'
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'telapak') {
        tangki.detak(u, w)
        return tangki.label(u)
      }
      if (p === 'cubit') {
        const pasang = seret.terisi ? 'timbal' : null
        const sisa = jaga.detak('sinarx', pasang, 1, w)
        return [...jaga.label('sinarx', pasang, 1, sisa), ...(pasang ? [] : [{ teks: 'Pasang di sini', di: PELINDUNG_DI.clone(), ke: [0, 84] as [number, number] }])]
      }
      if (meja.grup.visible) {
        const x = p === 'dua' ? XA : tabung.kini
        meja.detak(x, p === 'dua' ? u : 0, w)
        return meja.label(x, p === 'dua' ? u : 0)
      }
      if (!uji.grup.visible) return []
      uji.detak('sinarx', u, w)
      return uji.label('sinarx', u)
    },
    pegang: { cubit: seret.pegang, kepal: tabung.pegang },
  })
  return latihan.ruang
}
