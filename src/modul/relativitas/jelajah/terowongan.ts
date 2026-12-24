import * as THREE from 'three'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatUkur } from '../../gelombang-elektromagnetik/benda.ts'
import { buatLatihan, bungkus, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { tulis } from '../../kendali.tsx'
import { papan } from '../../metabolisme/adegan.ts'
import { GELAP, KACA, KERETA, KERTAS, PERON, balok, buatGulir, buatJamJarum, buatKeretaKota, buatRel, buatWarga } from '../benda.ts'
import { gamma } from '../hitung.ts'
import { BENTUK, MUAT, PANJANG, PASANG_BENTUK } from './aturan.ts'
import { DEKAT_TUAS, buatTuas, dariTuas, keTuas } from './benda.ts'
import { kmj } from './gerbong.ts'
import { buatKerja, buatModel, buatRak, buatSetel, latihAyun, latihSeret, pegangSetel } from './kerangka.ts'

const { clamp, damp, lerp, smoothstep } = THREE.MathUtils
/** Panjang 100 meter di layar. */
const S = 7
const [LK, LT] = [S, (S * MUAT.terowongan) / MUAT.kereta]
const meter = (b: number) => `${tulis(Math.round(b), 0)}\u00a0m`

// ================================================================ Terowongan yang sisi depannya terbuka
/** `tutup`: pintu masuk di kiri dan pintu keluar di kanan, 0 terbuka sampai 1 tertutup. */
function buatTerowongan() {
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [balok(LT, 2.5, 0.2, 0, 1.25, -1.05, 0.04), '#6d7898'],
      [balok(LT + 0.2, 0.36, 2.5, 0, 2.66, -0.05, 0.12), '#8fcf86'],
      [new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(LT * 0.42, 0.62, 1).translate(0, 2.8, -0.1), '#8fcf86'],
      ...[-1, 1].map((s): Bagian => [balok(0.24, 2.6, 0.24, s * (LT / 2 - 0.02), 1.3, -1.02, 0.05), '#c99f6e']),
    ]),
  )
  const pintu = [-1, 1].map((s) => {
    // Pintu gulung: turun dari atap.
    const m = gambar([[balok(0.3, 2.46, 2, 0, -1.23, 0, 0.04), s < 0 ? '#a48bf0' : '#4fb48c'], ...[-0.6, -1.2, -1.8].map((y): Bagian => [balok(0.34, 0.08, 2.04, 0, y, 0, 0.02), KERTAS])])
    m.position.set(s * (LT / 2 + 0.1), 2.5, 0.05)
    grup.add(m)
    return m
  })
  return { grup, tutup: (u: readonly [number, number]) => pintu.forEach((m, i) => (m.scale.y = Math.max(0.05, u[i]))) }
}
const tanah = (y: number) => gambar([[balok(26, 0.4, 3.4, 0, y - 0.38, 0, 0.06), '#9bd08a']])

// ================================================================ Mencocokkan panjang kereta
const [YA, YB, YT] = [0.55, -2.55, -3.95]
const [XL, ZL] = [3.1, 0.5]
const xLaju = (b: number) => -XL + keTuas(b) * XL * 2
function buatCocok() {
  const grup = new THREE.Group()
  const terowongan = buatTerowongan()
  terowongan.grup.position.y = YA
  terowongan.tutup([0, 0])
  const kereta = buatKeretaKota(LK)
  kereta.grup.position.y = YB
  const [relA, relB] = [buatRel(26), buatRel(26)]
  relA.grup.position.y = YA
  relB.grup.position.y = YB
  const tuas = buatTuas(-XL, XL, KERETA)
  tuas.grup.position.set(0, YT, ZL)
  const ukur = buatUkur()
  // Dua patok yang meneruskan lebar terowongan sampai ke keretanya.
  const patok = gambar([-1, 1].flatMap((s) => Array.from({ length: 7 }, (_, i): Bagian => [balok(0.07, 0.3, 0.07, s * (LT / 2), YB + 0.25 + i * 0.46, 1.15, 0.02), PERON])))
  grup.add(terowongan.grup, kereta.grup, relA.grup, relB.grup, tuas.grup, ukur.grup, patok, tanah(YA), tanah(YB), gambar([[balok(0.24, 0.9, 0.4, XL + 0.28, YT, ZL - 0.05, 0.05), KERETA]]))
  let jauh = 0
  return {
    grup,
    detak(b: number, nyata: number, diam: boolean): Label[] {
      if (!diam) jauh += nyata * b * 5
      const susut = 1 / gamma(b)
      kereta.grup.scale.x = susut
      kereta.putar(jauh)
      relB.gulir(jauh)
      tuas.ke(xLaju(b))
      const w = LK * susut
      ukur.atur(-w / 2, w, YB + 2.5, 1)
      return [
        { teks: `Terowongan ${meter(MUAT.terowongan)}`, di: v3(0, YA + 1.3, 0.4), ke: [0, 0], jenis: 'judul' },
        { teks: `Kereta ${meter(MUAT.kereta * susut)}`, di: v3(0, YB + 2.5, 1), ke: [0, 0], jenis: 'judul' },
        { teks: kmj(b), di: v3(xLaju(b), YT + 0.3, ZL + 0.2), ke: [0, -26] },
      ]
    },
  }
}

// ================================================================ Satu kejadian menurut dua pengamat
const [YP, YM] = [0.75, -3.35]
const [V, G] = [MUAT.sasaran, gamma(MUAT.sasaran)]
/** Jarak dalam meter, dan waktu dalam meter cahaya. Kedua pintu menutup pada t = 0 menurut penjaga. */
const [AKHIR, X] = [112, MUAT.terowongan / 2]
const pintuTutup = (t: number, saat: number) => smoothstep(20 - Math.abs(t - saat), 0, 11)
function buatLewat() {
  const grup = new THREE.Group()
  const baris = [YP, YM].map((y) => {
    const g = new THREE.Group()
    g.position.y = y
    const [terowongan, kereta, rel] = [buatTerowongan(), buatKeretaKota(LK), buatRel(26)]
    g.add(terowongan.grup, kereta.grup, rel.grup, tanah(0))
    grup.add(g)
    return { terowongan, kereta, rel }
  })
  const [penjaga, masinis] = baris
  penjaga.kereta.grup.scale.x = 1 / G
  masinis.terowongan.grup.scale.x = 1 / G
  return {
    grup,
    detak(u: number): Label[] {
      const t = lerp(-AKHIR, AKHIR, u)
      const m = S / MUAT.kereta
      penjaga.kereta.grup.position.x = V * t * m
      penjaga.kereta.putar(V * t * m)
      const p = pintuTutup(t, 0)
      penjaga.terowongan.tutup([p, p])
      // Menurut masinis, terowongannya yang datang, dan kedua pintunya tidak menutup bersamaan.
      masinis.terowongan.grup.position.x = -V * t * m
      masinis.kereta.putar(V * t * m)
      masinis.rel.gulir(V * t * m, 1 / G)
      const [masuk, keluar] = [pintuTutup(t, G * V * X), pintuTutup(t, -G * V * X)]
      masinis.terowongan.tutup([masuk, keluar])
      const kabar = keluar > 0.5 ? ': pintu keluar menutup' : masuk > 0.5 ? ': pintu masuk menutup' : ''
      return [
        { teks: `Menurut penjaga${p > 0.5 ? ': menutup serentak' : ''}`, di: v3(-2.4, YP + 3.95, 0), ke: [0, 0], jenis: 'judul' },
        { teks: `Menurut masinis${kabar}`, di: v3(-2.4, YM + 3.75, 0), ke: [0, 0], jenis: 'judul' },
      ]
    },
  }
}

// ================================================================ Jam bundar di dinding kereta
const SLOT = v3(0, 0.95, 0.5)
const RAK = BENTUK.map((_, i) => v3(-2.75 + i * 2.75, -3.2, 0.6))
const NAMA_RAK: Label[] = BENTUK.map((b, i) => ({ teks: b.pendek, di: RAK[i].clone().setY(-4.25), ke: [0, 14], jenis: 'judul' }))
const SKALA: Record<string, [number, number]> = { pipih: [1, 1 / G], bundar: [1, 1], ramping: [1 / G, 1] }
function buatBentuk(a: string, r = 0.82) {
  const g = new THREE.Group()
  const jam = buatJamJarum(r, PERON)
  jam.atur(130)
  jam.grup.scale.set(...SKALA[a], 1)
  g.add(jam.grup)
  return g
}
function buatDinding() {
  const grup = new THREE.Group()
  const badan = new THREE.Group()
  const L = 8.4
  // Jendelanya juga bundar, jadi bisa dibandingkan dengan bentuk jam yang dipasang.
  const rangka = (warna: string): Bagian[] => [
    [balok(L, 3.7, 0.4, 0, 0.75, -0.3, 0.2), warna],
    [balok(L * 0.98, 0.24, 0.8, 0, 2.7, -0.3, 0.1), GELAP],
    ...[-2.75, 2.75].flatMap((x): Bagian[] => [[cakram(0.98, 0.12).rotateX(Math.PI / 2).translate(x, 0.95, -0.08), KERTAS], [cakram(0.78, 0.1).rotateX(Math.PI / 2).translate(x, 0.95, 0), KACA]]),
  ]
  const bagianLuar = gambar([...rangka(KERETA), [balok(L, 0.3, 0.46, 0, -0.75, -0.28, 0.08), KERTAS], ...[-3, -1.6, 1.6, 3].map((x): Bagian => [cakram(0.44, 0.4).rotateX(Math.PI / 2).translate(x, -1.3, -0.2), GELAP])])
  const bagianDalam = gambar([...rangka('#ffe9cf'), [balok(L + 0.4, 0.3, 2.4, 0, -1.2, 0.6, 0.08), '#c98a5a'], [balok(L, 0.14, 0.2, 0, -0.55, 0, 0.04), KERETA]])
  badan.add(bagianLuar, bagianDalam)
  const isi = BENTUK.map((b) => {
    const m = buatBentuk(b.aksi)
    m.position.copy(SLOT).setZ(0)
    grup.add(m)
    return m
  })
  const sudut = gambar([[-1, 1], [1, 1], [1, -1], [-1, -1]].flatMap(([a, b]): Bagian[] => [[balok(0.4, 0.09, 0.09, a * 0.85, b * 1.05, 0, 0.03), KUNING], [balok(0.09, 0.4, 0.09, a * 1.05, b * 0.85, 0, 0.03), KUNING]]))
  sudut.position.copy(SLOT)
  const rel = buatGulir(() => gambar([[balok(0.24, 0.14, 1.6, 0, -1.9, 0.1, 0.03), '#b98252']]), 0.62, 22)
  const [tepi, dalam] = [buatWarga(PERON, { angkat: true }), buatWarga('#4fb48c', { angkat: true })]
  tepi.position.set(-3.9, -2, 1.7)
  dalam.position.set(-1.55, -1.05, 1)
  dalam.scale.setScalar(1.2)
  // Garis gerak di belakang kereta.
  const angin = buatGulir(() => gambar([[balok(0.9, 0.05, 0.05, 0, 1.6, -1.2, 0.02), '#ffffff'], [balok(0.6, 0.05, 0.05, 1.1, 0.2, -1.2, 0.02), '#ffffff']]), 2.6, 7)
  const lintasan = new THREE.Group()
  lintasan.add(rel.grup, angin.grup, gambar([[balok(26, 0.12, 0.14, 0, -1.76, 0.66, 0.02), '#8f9bb8']]), papan(26, 0.5, 0, -2.2, '#9bd08a', 0))
  grup.add(badan, sudut, lintasan, tepi, dalam, gambar([[balok(9, 0.26, 1.4, 0, -4.15, 0.3, 0.1), '#d9a066']]))
  let [susut, jauh] = [1 / G, 0]
  return {
    grup,
    /** `luar`: dilihat dari tepi rel. `ada`: bentuk yang terpasang, atau null. */
    detak(luar: boolean, ada: string | null, nyata: number, diam: boolean): Label[] {
      if (!diam) jauh += nyata * 5
      susut = diam ? (luar ? 1 / G : 1) : damp(susut, luar ? 1 / G : 1, 6, nyata)
      badan.scale.x = susut
      rel.atur(jauh)
      angin.atur(jauh * 1.6)
      tepi.visible = lintasan.visible = bagianLuar.visible = luar
      dalam.visible = bagianDalam.visible = !luar
      isi.forEach((m, i) => (m.visible = BENTUK[i].aksi === ada))
      sudut.visible = !ada
      return [{ teks: luar ? 'Dilihat dari tepi rel' : 'Dilihat penumpang', di: v3(0, 3.3, 0), ke: [0, 0], jenis: 'judul' }]
    },
  }
}

// ================================================================ Panggung
const [COCOK, LEWAT, DINDING, HITUNG] = [0, 24, 48, 72]
const KOTAK_COCOK: Kotak = [9.4, 9, 0, -0.55]
const KOTAK_LEWAT: Kotak = [10.4, 9, 0, 0.7]
const KOTAK_DINDING: Kotak = [9.2, 8.6, 0, -0.55]
const di = (k: Kotak, x: number): Kotak => [k[0], k[1], x, k[3]]
const KOTAK: Record<number, Kotak> = { [COCOK]: KOTAK_COCOK, [LEWAT]: di(KOTAK_LEWAT, LEWAT), [DINDING]: di(KOTAK_DINDING, DINDING), [HITUNG]: [9.4, 5.9, HITUNG, 0] }

export function ruangTerowongan(alat: Alat): Ruang {
  return buatKerja(alat, 'terowongan', { kotak: KOTAK, di: { muat: COCOK, tutup: LEWAT, bentuk: DINDING, panjang: HITUNG }, jeda: { muat: 2.4, tutup: 1.6, bentuk: 2.8 } }, (k) => {
    const grup = new THREE.Group()
    const [cocok, lewat, dinding, model] = [buatCocok(), buatLewat(), buatDinding(), buatModel(alat, 'panjang', HITUNG)]
    lewat.grup.position.x = LEWAT
    const keping = BENTUK.map((b, i) => ({ aksi: b.aksi, m: bungkus(buatBentuk(b.aksi, 0.72)), rumah: RAK[i].clone().setX(RAK[i].x + DINDING) }))
    grup.add(cocok.grup, lewat.grup, dinding.grup, model.grup, ...keping.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.9, () => SLOT.clone().setX(DINDING), () => PASANG_BENTUK[Math.min(k.sudah, 1)].aksi)
    const muat = buatSetel(alat, { awal: keTuas(MUAT.awal), dari: 0, sampai: 0.95, sasaran: keTuas(MUAT.sasaran), dekat: DEKAT_TUAS, laju: 0.28, selesai: () => alat.tindak('muat') })
    return {
      grup,
      pegang: { muat: pegangSetel(muat, (p) => alat.keBidang(p, ZL).x / (XL * 2), () => v3(-XL + muat.kini * XL * 2, YT, ZL + 0.2), 0.6), bentuk: rak.pegang },
      masuk() {
        if (k.mulai && k.lewat('muat')) muat.langsung(keTuas(MUAT.sasaran))
      },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        muat.detak(nyata, k.siap('muat'), k.jalan)
        cocok.grup.visible = k.tampak(COCOK)
        const lc = cocok.grup.visible ? cocok.detak(dariTuas(muat.kini), nyata, alat.still) : []

        const u = k.tahan('tutup', nyata)
        lewat.grup.visible = k.tampak(LEWAT)
        const ll = lewat.grup.visible ? lewat.detak(u) : []

        const buka = k.langkah === 'bentuk'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        dinding.grup.visible = k.tampak(DINDING)
        dinding.grup.position.x = DINDING + k.goyang
        const n = coba ? coba.ke : k.lewat('bentuk') ? 1 : k.sudah
        const ld = dinding.grup.visible ? dinding.detak(n === 0, coba ? coba.aksi : k.lewat('bentuk') ? 'bundar' : null, nyata, alat.still) : []

        model.grup.visible = k.tampak(HITUNG)
        // Sebelum dijawab, modelnya masih di soal sebelumnya, supaya panjangnya tidak terbaca dulu.
        const s = k.u ? PANJANG[k.soal] : k.soal ? PANJANG[k.soal - 1] : null
        if (model.grup.visible) model.detak(s ? { lihat: s.lihat, v: s.v, dari: -2.2 } : { lihat: 'peron', v: 0 }, nyata, waktu, k.goyang)

        if (k.panggung === COCOK) return lc
        if (k.panggung === LEWAT) return geserLabel(ll, LEWAT)
        if (k.panggung === HITUNG) return model.label()
        return [...geserLabel([...ld, ...(buka || coba ? NAMA_RAK : [])], DINDING), ...rak.label(k.siap('bentuk'), 'Pasang di sini', [0, 0])]
      },
    }
  })
}

export function latihanTerowongan(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [cocok, lewat, dinding, model] = [buatCocok(), buatLewat(), buatDinding(), buatModel(alat, 'panjang', 0)]
  const keping = bungkus(buatBentuk('bundar', 0.72))
  grup.add(cocok.grup, lewat.grup, dinding.grup, model.grup, keping)
  const seret = latihSeret(alat, keping, v3(0, -3.2, 0.6), 0.9, SLOT.clone(), () => latihan.beres())
  const ayun = latihAyun(alat, 'x', 2.6, 6, (x) => v3(x, YT, ZL + 0.2), 0.6, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [10, 9.3, 0, -0.3],
    ganti() {
      seret.ulang()
      ayun.ulang()
    },
    detak(p, u, nyata, waktu) {
      cocok.grup.visible = p === 'kepal'
      lewat.grup.visible = p === 'dua'
      dinding.grup.visible = p === 'cubit'
      model.grup.visible = p === 'tunjuk' || p === 'telapak'
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'kepal') return cocok.detak(dariTuas(clamp((ayun.kini + XL) / (XL * 2), 0, 0.95)), nyata, alat.still)
      if (p === 'dua') return lewat.detak(u)
      if (p === 'cubit') return dinding.detak(false, seret.terisi ? 'bundar' : null, nyata, alat.still)
      if (!model.grup.visible) return []
      model.detak({ lihat: p === 'telapak' ? 'kereta' : 'peron', v: u > 0.25 ? 0.8 : 0 }, nyata, alat.still ? 0 : waktu)
      return model.label()
    },
    pegang: { kepal: ayun.pegang, cubit: seret.pegang },
  })
  return latihan.ruang
}
