import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatLatihan, buatPutar, bungkus, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { tulis } from '../../kendali.tsx'
import { buatPanah } from '../../medan-listrik/benda.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatFusi, buatPapanLaju, buatPemercepat } from '../adegan.ts'
import { BESI, CAHAYA, GELAP, KACA, KERETA, KERTAS, LANTAI, PERON, balok, buatGerbong, buatLampu, buatRel, buatWarga } from '../benda.ts'
import { C_KOTA, jumlah, kinetikLama, lajuDari } from '../hitung.ts'
import { ANGKA, MASSA, PACU, PASANG_ANGKA } from './aturan.ts'
import { buatEngkol, buatTuas } from './benda.ts'
import { kmj } from './gerbong.ts'
import { buatKerja, buatRak, buatSetel, latihAyun, latihPutar, latihSeret, pegangSetel, type Pegang } from './kerangka.ts'

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils

// ================================================================ Engkol dan pemercepat elektron
const POROS = v3(-0.2, -3.5, 0.7)
/** Banyak putaran sampai tiap tahap selesai, dan energi kinetik untuk banyak putaran `n`. */
const TAHAP = PACU.map((_, i) => PACU.slice(0, i + 1).reduce((a, p) => a + p.putar, 0))
const energi = (n: number) => (n <= TAHAP[0] ? (n / TAHAP[0]) * PACU[0].energi : lerp(PACU[0].energi, PACU[1].energi, (n - TAHAP[0]) / PACU[1].putar))
function buatPacu() {
  const grup = new THREE.Group()
  const [mesin, engkol] = [buatPemercepat(), buatEngkol()]
  mesin.grup.position.y = 0.55
  engkol.grup.position.copy(POROS)
  const kabel = gambar([[pipa([v3(-0.95, -3.7, 0.1), v3(-2.6, -3.5, 0), v3(-2.5, -2.4, 0), v3(-1.9, -1.4, 0)], 0.09, 30, 8), KERETA]])
  grup.add(mesin.grup, engkol.grup, kabel)
  let jarak = 0
  return {
    grup,
    detak(putar: number, nyata: number, diam: boolean): Label[] {
      const E = energi(putar)
      const b = lajuDari(1 + E)
      if (!diam) jarak += b * 5.2 * nyata
      mesin.atur(b, jarak)
      engkol.putar(putar)
      const y = mesin.grup.position.y
      return [
        { teks: `Laju ${tulis(b * C_KOTA, 1)}\u00a0km/jam`, di: v3(-1.7, y + 2.35, 0.3), ke: [0, 0], jenis: 'judul' },
        { teks: `Energi ${tulis(E, 1)} mc²`, di: mesin.puncak(0).setY(mesin.puncak(0).y + y), ke: [-6, -26] },
        { teks: `Newton ${tulis(kinetikLama(b), 1)} mc²`, di: v3(mesin.puncak(1).x, y - 2.3, 0.4), ke: [-4, 32] },
      ]
    },
  }
}

// ================================================================ Papan laju
const YP = 2.35
const SLOT = v3(3.05, YP - 0.72, 0.4)
const RAK = ANGKA.map((_, i) => v3(-2.75 + i * 2.75, -3.35, 0.6))
const buatAngka = (nama: string) => {
  const g = new THREE.Group()
  const t = cetak(nama.split('\u00a0')[0], 0.56)
  t.position.z = 0.17
  g.add(gambar([[balok(1.5, 0.92, 0.28, 0, 0, 0, 0.12), KUNING], [balok(1.3, 0.72, 0.1, 0, 0, 0.1, 0.05), KERTAS]]), t)
  return g
}
function buatGabung() {
  const grup = new THREE.Group()
  const p = buatPapanLaju()
  p.grup.position.y = YP
  const slot = gambar([[balok(1.62, 1.04, 0.1, 0, 0, 0, 0.1), '#c9d6ea']])
  slot.position.copy(SLOT).setZ(0.02)
  const isi = ANGKA.map((a) => {
    const m = buatAngka(a.nama)
    m.position.copy(SLOT).setZ(0.2)
    grup.add(m)
    return m
  })
  const YR = -1.75
  const rel = buatRel(26)
  rel.grup.position.y = YR
  const kereta = buatGerbong(2.3, KERETA, false)
  const orang = buatWarga('#4fb48c', { angkat: true })
  orang.position.set(0.3, LANTAI, 0)
  kereta.grup.add(orang)
  const bolanya = gambar([[bola(0.18), KUNING]])
  const cahaya = gambar([[bola(0.16), CAHAYA], ...Array.from({ length: 4 }, (_, i): Bagian => [balok(0.5 - i * 0.09, 0.05, 0.05, -0.42 - i * 0.05, (i - 1.5) * 0.1, 0, 0.015), CAHAYA])])
  grup.add(p.grup, slot, rel.grup, kereta.grup, bolanya, cahaya, gambar([[balok(26, 0.4, 3, 0, YR - 0.38, 0, 0.06), '#9bd08a'], [balok(9, 0.26, 1.4, 0, -4.05, 0.3, 0.1), '#d9a066']]))
  let [w, fase] = [0, 0.4]
  return {
    grup,
    /** `n`: soal ke berapa. `ada`: angka yang terpasang, atau null. */
    detak(n: number, ada: string | null, nyata: number, diam: boolean): Label[] {
      const { v, u } = PASANG_ANGKA[n]
      const pilih = ANGKA.find((a) => a.aksi === ada)
      isi.forEach((m, i) => (m.visible = ANGKA[i].aksi === ada))
      const tuju = pilih ? pilih.b : v
      w = diam ? tuju : damp(w || v, tuju, 6, nyata)
      p.atur(v, u, w)
      if (!diam) fase = (fase + nyata / 3.4) % 1
      const s = fase * 7.6
      const besar = clamp(Math.min(fase * 12, (1 - fase) * 12), 0.01, 1)
      kereta.grup.position.set(-3.9 + v * s, YR, 0)
      kereta.grup.scale.setScalar(0.72 * besar)
      kereta.putar(v * s * 1.4)
      const lepas = u < 1 ? bolanya : cahaya
      ;[bolanya, cahaya].forEach((m) => (m.visible = m === lepas))
      lepas.position.set(-3.4 + jumlah(u, v) * s, YR + 1.25, 0.4)
      lepas.scale.setScalar(besar)
      return [
        { teks: `Menjumlah biasa ${kmj(v + u)}`, di: v3(-2.6, YP + 1.02, 0), ke: [0, 0] },
        { teks: ada ? 'Terukur dari peron' : 'Terukur dari peron: ?', di: v3(-2.9, YP - 0.18, 0), ke: [0, 0] },
        ...(besar > 0.95 ? [{ teks: u < 1 ? 'Bola' : 'Cahaya', di: lepas.position.clone(), ke: [10, -34] } as Label] : []),
      ]
    },
  }
}

// ================================================================ Peleburan
const [XT, YT, ZT] = [2.7, -2.9, 0.6]
/** Letak penekan saat keempat hidrogennya bertemu. Sisanya berjalan sendiri. */
const TEMU = 1.55
function buatPeleburan() {
  const grup = new THREE.Group()
  const fusi = buatFusi()
  fusi.grup.position.y = -0.1
  const tuas = buatTuas(-XT, XT, '#8a6bd1')
  tuas.grup.position.set(0, YT, ZT)
  // Deretan lampu kota yang menyala saat energinya keluar.
  const lampu = [-3.4, -1.7, 0, 1.7, 3.4].map((x, i) => {
    const l = buatLampu(0.24)
    l.grup.position.set(x, 3.13 - (i % 2 ? 0.02 : 0.1), 0)
    grup.add(l.grup)
    return l
  })
  grup.add(papan(9.4, 5, 0, 0.35, '#2d3560', -1.6), fusi.grup, tuas.grup, gambar([[pipa([-4.3, -3.4, -1.7, 0, 1.7, 3.4, 4.3].map((x, i) => v3(x, 3.42 + (i % 2 ? -0.1 : 0.05), 0)), 0.045, 60, 6), GELAP]]))
  return {
    grup,
    detak(t: number, waktu: number): Label[] {
      fusi.atur(t, waktu)
      tuas.ke(-XT + clamp(t / TEMU, 0, 1) * XT * 2)
      const nyala = smoothstep(t, 2, 2.8)
      lampu.forEach((l) => l.nyala(nyala))
      const jadi = t > 1.8
      return [
        { teks: jadi ? 'Helium, 0,7% lebih ringan' : 'Hidrogen', di: jadi ? v3(0, -0.7, 0.3) : fusi.letak(0).clone().setY(fusi.letak(0).y - 0.1), ke: jadi ? [0, 60] : [6, -50] },
        ...(jadi ? [{ teks: 'Energi keluar', di: fusi.energi.clone(), ke: [-12, -40] } as Label] : []),
      ]
    },
  }
}

// ================================================================ Timbangan
const YS = -0.75
/** Panah energi tiap benda: pangkal dan arahnya. Kosong kalau tidak ada yang melewati dindingnya. */
const ENERGI: Record<string, { dari: [number, number]; arah: [number, number] }[]> = {
  pegas: [{ dari: [3.1, 2], arah: [-1, -0.35] }, { dari: [3.3, 1], arah: [-1, 0] }],
  kopi: [{ dari: [0.95, 0.9], arah: [1, 0.45] }, { dari: [-0.95, 0.9], arah: [-1, 0.45] }, { dari: [0, 1.85], arah: [0, 1] }],
  baterai: [{ dari: [1.75, 0.75], arah: [1, 0.4] }, { dari: [1.85, 0.35], arah: [1, 0] }, { dari: [1.75, -0.05], arah: [1, -0.4] }],
  kotak: [],
  panci: [{ dari: [-2.9, 0.1], arah: [1, 0.12] }, { dari: [2.9, 0.1], arah: [-1, 0.12] }],
}
const BENDA: Record<string, () => Bagian[]> = {
  pegas: () => [
    [cakram(1.05, 0.34).rotateX(Math.PI / 2).translate(0, 1.1, -0.1), KERTAS],
    [new THREE.TorusGeometry(1.05, 0.12, 10, 48).translate(0, 1.1, 0.05), KERETA],
    [pipa(Array.from({ length: 64 }, (_, i) => v3(Math.cos(i * 0.36) * (0.13 + i * 0.0118), 1.1 + Math.sin(i * 0.36) * (0.13 + i * 0.0118), 0.2)), 0.045, 200, 6), BESI],
    [balok(1.6, 0.24, 0.8, 0, 0.12, 0, 0.08), GELAP],
    [cakram(0.09, 0.4).rotateZ(Math.PI / 2).translate(1.3, 1.1, 0), GELAP],
    [new THREE.TorusGeometry(0.2, 0.08, 10, 24).translate(1.68, 1.1, 0), KUNING],
  ],
  kopi: () => [
    [cakram(0.5, 1.5, 0.66).translate(0, 0.77, 0), KERTAS],
    [cakram(0.58, 0.56, 0.62).translate(0, 0.72, 0), '#a9714b'],
    [cakram(0.72, 0.2).translate(0, 1.58, 0), TINTA],
    [cakram(0.52, 0.16).translate(0, 1.74, 0), GELAP],
  ],
  baterai: () => [
    [cakram(0.4, 1.7).rotateZ(Math.PI / 2).translate(-0.45, 0.42, 0), PERON],
    [cakram(0.42, 0.6, 0.66).rotateZ(-Math.PI / 2).translate(0.68, 0.42, 0), GELAP],
    [cakram(0.6, 0.1).rotateZ(Math.PI / 2).translate(1.02, 0.42, 0), '#fff3b8'],
    [balok(0.36, 0.14, 0.24, -0.2, 0.84, 0, 0.05), KERETA],
  ],
  kotak: () => [
    [balok(2.6, 0.18, 1.6, 0, 0.09, 0, 0.05), '#6d7898'],
    [balok(2.6, 0.18, 1.6, 0, 2.1, 0, 0.05), '#6d7898'],
    ...[-1, 1].flatMap((x) => [-1, 1].map((z): Bagian => [balok(0.18, 2, 0.18, x * 1.21, 1.1, z * 0.7, 0.04), '#6d7898'])),
    [balok(0.9, 0.5, 0.6, 0, 0.45, -0.1, 0.08), PERON],
    [balok(0.14, 0.12, 0.2, 0.2, 0.74, -0.1, 0.03), GELAP],
    [bola(0.3, 0, 1.16, -0.1), '#fff3b8'],
    [cakram(0.14, 0.2).translate(0, 0.84, -0.1), BESI],
  ],
  panci: () => [
    [cakram(1.05, 1.15).translate(0, 0.86, 0), BESI],
    [cakram(1.12, 0.16).translate(0, 1.5, 0), GELAP],
    [cakram(0.95, 0.14).translate(0, 1.62, 0), '#c9d6ea'],
    [bola(0.16, 0, 1.8, 0), KERETA],
    ...[-1, 1].map((s): Bagian => [balok(0.5, 0.16, 0.36, s * 1.3, 1.1, 0, 0.06), GELAP]),
    [cakram(1.25, 0.2).translate(0, 0.12, 0), KERETA],
  ],
}
const KATA: Record<string, string> = { tambah: 'Massanya bertambah sedikit', kurang: 'Massanya berkurang sedikit', tetap: 'Massanya tetap' }
function buatTimbangan() {
  const grup = new THREE.Group()
  const benda = Object.fromEntries(Object.entries(BENDA).map(([k, b]) => {
    const m = gambar(b())
    m.position.y = YS
    grup.add(m)
    return [k, m]
  }))
  const kaca = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.84, 1.4), datar(KACA, 0.3))
  kaca.position.y = YS + 1.1
  const panah = [0, 1, 2].map(() => buatPanah(CAHAYA, 0.1))
  const jarum = new THREE.Group()
  jarum.position.set(0, -1.95, 0.72)
  jarum.add(gambar([[new THREE.ConeGeometry(0.09, 0.62, 10).translate(0, 0.24, 0), KERETA], [cakram(0.14, 0.14).rotateX(Math.PI / 2), TINTA]]))
  grup.add(
    kaca, jarum, ...panah.map((p) => p.grup),
    gambar([
      [balok(3.4, 0.2, 2, 0, YS - 0.1, 0, 0.08), '#c9d6ea'],
      [cakram(0.24, 0.4).translate(0, YS - 0.36, 0), GELAP],
      [balok(3.8, 1.6, 1.2, 0, -2.1, 0, 0.2), '#8a6bd1'],
      [cakram(0.72, 0.12).rotateX(Math.PI / 2).translate(0, -1.95, 0.6), KERTAS],
      ...[-40, -20, 0, 20, 40].map((a): Bagian => [balok(0.05, a ? 0.12 : 0.2, 0.04, 0, 0.56, 0, 0.01).rotateZ((a * Math.PI) / 180).translate(0, -1.95, 0.68), TINTA]),
      [balok(9.4, 0.3, 2.6, 0, -3.05, 0, 0.1), '#d9a066'],
    ]),
  )
  return {
    grup,
    /** `u`: sejauh mana energinya sudah berpindah. */
    detak(i: number, u: number, waktu: number): Label[] {
      const { benda: nama, aksi } = MASSA[i]
      for (const [k, m] of Object.entries(benda)) m.visible = k === nama
      kaca.visible = nama === 'kotak'
      const arah = aksi === 'tambah' ? 1 : aksi === 'kurang' ? -1 : 0
      jarum.rotation.z = -arah * 0.55 * u + (u && !arah ? Math.sin(waktu * 3) * 0.02 : 0)
      panah.forEach((p, j) => {
        const e = ENERGI[nama][j]
        const jalan = u ? 0.5 + 0.5 * Math.sin((waktu || 1) * 3 + j) : 0
        if (!e) return p.atur(v3(0, 0), v3(1, 0), 0)
        const a = v3(e.arah[0], e.arah[1]).normalize()
        p.atur(v3(e.dari[0], YS + e.dari[1], 0.5).addScaledVector(a, jalan * 0.18), a, 1.15 * clamp(u * 1.6, 0, 1))
      })
      return u > 0.6 ? [{ teks: KATA[aksi], di: v3(0, 2.75, 0), ke: [0, 0], jenis: 'judul' }] : []
    },
  }
}

// ================================================================ Panggung
const [PUTAR, GABUNG, LEBUR, TIMBANG] = [0, 24, 48, 72]
const KOTAK_PUTAR: Kotak = [9, 8.5, 0, -0.65]
const KOTAK_GABUNG: Kotak = [9.3, 9, 0, -0.25]
const KOTAK_LEBUR: Kotak = [9.3, 7.8, 0, 0.1]
const KOTAK_TIMBANG: Kotak = [8.8, 6.8, 0, -0.2]
const di = (k: Kotak, x: number): Kotak => [k[0], k[1], x, k[3]]
const KOTAK: Record<number, Kotak> = { [PUTAR]: KOTAK_PUTAR, [GABUNG]: di(KOTAK_GABUNG, GABUNG), [LEBUR]: di(KOTAK_LEBUR, LEBUR), [TIMBANG]: di(KOTAK_TIMBANG, TIMBANG) }

export function ruangGardu(alat: Alat): Ruang {
  return buatKerja(alat, 'gardu', { kotak: KOTAK, di: { pacu: PUTAR, gabung: GABUNG, fusi: LEBUR, massa: TIMBANG }, jeda: { pacu: 2.6, gabung: 2.8, fusi: 3.4 } }, (k) => {
    const grup = new THREE.Group()
    const [pacu, gabung, lebur, timbang] = [buatPacu(), buatGabung(), buatPeleburan(), buatTimbangan()]
    gabung.grup.position.x = GABUNG
    lebur.grup.position.x = LEBUR
    timbang.grup.position.x = TIMBANG
    const keping = ANGKA.map((a, i) => ({ aksi: a.aksi, m: bungkus(buatAngka(a.nama)), rumah: RAK[i].clone().setX(RAK[i].x + GABUNG) }))
    grup.add(pacu.grup, gabung.grup, lebur.grup, timbang.grup, ...keping.map((x) => x.m))

    const engkol = buatPutar(alat, () => POROS.clone())
    let [putar, tuju] = [0, 0]
    const batas = () => TAHAP[Math.min(k.sudah, TAHAP.length - 1)]
    const memutar: Pegang = {
      bidik: () => ({ di: POROS.clone(), r: 1.1, kena: engkol.dipegang() }),
      tekan: engkol.tekan,
      gerak: (p) => void (tuju = Math.min(batas(), tuju + Math.max(0, engkol.gerak(p)))),
      lepas: engkol.lepas,
      maju: () => clamp(1 - (batas() - tuju) / PACU[Math.min(k.sudah, 1)].putar, 0, 1),
    }
    const rak = buatRak(alat, keping, 0.85, () => SLOT.clone().setX(SLOT.x + GABUNG), () => PASANG_ANGKA[Math.min(k.sudah, 1)].aksi)
    const tekan = buatSetel(alat, { awal: 0, dari: 0, sampai: TEMU, sasaran: TEMU, dekat: 0.1, laju: 0.5, selesai: () => alat.tindak('fusi') })
    let t = 0
    return {
      grup,
      pegang: { pacu: memutar, gabung: rak.pegang, fusi: pegangSetel(tekan, (p) => (alat.keBidang(p, ZT).x / (XT * 2)) * TEMU, () => v3(LEBUR - XT + (tekan.kini / TEMU) * XT * 2, YT, ZT + 0.2), 0.6) },
      masuk() {
        if (!k.mulai) return
        putar = tuju = k.lewat('pacu') ? TAHAP[1] : k.langkah === 'pacu' && k.sudah ? TAHAP[0] : 0
        if (k.lewat('fusi')) tekan.langsung((t = TEMU))
      },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        if (k.siap('pacu') && k.jalan && !engkol.dipegang()) tuju = Math.min(batas(), tuju + nyata * 0.5)
        putar = alat.still ? tuju : damp(putar, tuju, 10, nyata)
        if (k.siap('pacu') && tuju >= batas() && batas() - putar < 0.02) alat.tindak('pacu')
        pacu.grup.visible = k.tampak(PUTAR)
        const lp = pacu.grup.visible ? pacu.detak(putar, nyata, alat.still) : []

        const buka = k.langkah === 'gabung'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        gabung.grup.visible = k.tampak(GABUNG)
        gabung.grup.position.x = GABUNG + k.goyang
        const n = coba ? coba.ke : k.lewat('gabung') ? 1 : k.sudah
        const lg = gabung.grup.visible ? gabung.detak(n, coba ? coba.aksi : k.lewat('gabung') ? PASANG_ANGKA[1].aksi : null, nyata, alat.still) : []

        tekan.detak(nyata, k.siap('fusi'), k.jalan)
        t = k.lewat('fusi') ? (alat.still ? 3 : Math.min(3, t + nyata * 0.62)) : tekan.kini
        lebur.grup.visible = k.tampak(LEBUR)
        const ll = lebur.grup.visible ? lebur.detak(t, waktu) : []

        timbang.grup.visible = k.tampak(TIMBANG)
        timbang.grup.position.x = TIMBANG + k.goyang
        const lt = timbang.grup.visible ? timbang.detak(k.soal, k.u, waktu) : []

        if (k.panggung === PUTAR) return [...lp, ...(k.siap('pacu') && !engkol.dipegang() ? [{ teks: 'Engkol', di: POROS.clone().setY(POROS.y - 0.7), ke: [84, 10] as [number, number] }] : [])]
        if (k.panggung === GABUNG) return [...geserLabel(lg, GABUNG), ...rak.label(k.siap('gabung'), 'Pasang di sini', [0, 40])]
        return geserLabel(k.panggung === LEBUR ? ll : lt, k.panggung)
      },
    }
  })
}

export function latihanGardu(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [pacu, gabung, lebur, timbang] = [buatPacu(), buatGabung(), buatPeleburan(), buatTimbangan()]
  const keping = bungkus(buatAngka(ANGKA[1].nama))
  grup.add(pacu.grup, gabung.grup, lebur.grup, timbang.grup, keping)
  const engkol = latihPutar(alat, POROS.clone(), 1.1, 0.8, () => latihan.beres())
  const seret = latihSeret(alat, keping, v3(0, -3.35, 0.6), 0.85, SLOT.clone(), () => latihan.beres())
  const ayun = latihAyun(alat, 'x', XT, 6, (x) => v3(x, YT, ZT + 0.2), 0.6, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.4, 9, 0, -0.35],
    ganti() {
      engkol.ulang()
      seret.ulang()
      ayun.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      pacu.grup.visible = p === 'kepal'
      gabung.grup.visible = p === 'cubit'
      lebur.grup.visible = p === 'telapak'
      timbang.grup.visible = p === 'tunjuk' || p === 'dua'
      seret.detak(nyata, waktu, p === 'cubit')
      const putar = engkol.detak(nyata)
      if (p === 'kepal') return pacu.detak(putar, nyata, alat.still)
      if (p === 'cubit') return gabung.detak(1, seret.terisi ? ANGKA[1].aksi : null, nyata, alat.still)
      if (p === 'telapak') return lebur.detak(((ayun.kini + XT) / (XT * 2)) * TEMU * 0.9, w)
      return timbang.grup.visible ? timbang.detak(MASSA.findIndex((m) => m.aksi === (p === 'dua' ? 'tetap' : 'kurang')), u, w) : []
    },
    pegang: { kepal: engkol.pegang, cubit: seret.pegang, telapak: ayun.pegang },
  })
  return latihan.ruang
}
