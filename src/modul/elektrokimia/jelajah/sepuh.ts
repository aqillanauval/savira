import * as THREE from 'three'
import { BIRU, KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, v3 } from '../../../scenes/tinta.ts'
import { buatLatihan, buatPutar, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatJamJarum } from '../../relativitas/benda.ts'
import { naik } from '../../sintesis-protein/benda.ts'
import { arus } from '../adegan.ts'
import { ANION, GELAP, KARBON, KERTAS, WARNA_LARUTAN, WARNA_LOGAM, balok, buatAliran, buatElektron, buatGelas, buatIon, buatMeter, buatPolos, buatSumber, kawat } from '../benda.ts'
import { massa, tetap } from '../hitung.ts'
import { HASIL, ISI_BAK, LAPIS, PASANG_BAK } from './aturan.ts'
import { KAYU, bentukGir, buatCincin } from './benda.ts'
import { buatKerja, buatModel, buatRak, buatSetel, latihPutar, latihSeret, type Pegang } from './kerangka.ts'

const { lerp } = THREE.MathUtils
const TAU = Math.PI * 2
const JAM = LAPIS.jam * 3600

// ================================================================ Bak pelapis
const [X, YB] = [1.55, -0.35]
/** Kiri kutub negatif, kanan kutub positif. */
const KAIT = [v3(-X, YB, 0.2), v3(X, YB, 0.2)]
const PERUNGGU = '#b98352'
const RAK = ISI_BAK.map((_, i) => v3(-3 + i * 3, -4.1, 0.6))
const NAMA_RAK: Label[] = ISI_BAK.map((b, i) => ({ teks: b.pendek, di: RAK[i].clone().setY(-5.3), ke: [0, 4], jenis: 'judul' }))
const KENOP = v3(-2.95, -4.1, 0.6)
/** Ampere tiap satu putaran kenop. */
const PER_PUTAR = 1.2
const isiBak = (a: string) => buatPolos(a === 'gir' ? bentukGir(0.72) : a === 'perak' ? [balok(1, 1.75, 0.26, 0, 0, 0, 0.06)] : [cakram(0.3, 1.9)], a === 'gir' ? PERUNGGU : a === 'perak' ? WARNA_LOGAM.Ag : KARBON)
function buatBak() {
  const grup = new THREE.Group()
  const gelas = buatGelas(2.75, 3.3, WARNA_LARUTAN.Zn)
  gelas.grup.position.y = -2.35
  const sumber = buatSumber(1.15)
  sumber.position.set(0, 2.75, 0)
  const jalur = (s: number, z: number) => [v3(s * 0.69, 3.4, z), v3(s * 0.95, 3.75, z), v3(s * 1.75, 3.7, z), v3(s * 2, 3.2, z), v3(s * 1.95, 2.3, z), v3(s * 1.4, 1.9, z), v3(s * X, 1.2, z), v3(s * X, 0.6, z)]
  const aliran = [buatAliran(jalur(-1, 0.14), buatElektron(9, 0.15)), buatAliran(jalur(1, 0.14).reverse(), buatElektron(9, 0.15))]
  const ion = buatIon('#93a5c9', 1, 7, 0.21)
  const lawan = buatIon(ANION, -1, 4, 0.17)
  const isi = KAIT.map((p) => Object.fromEntries(ISI_BAK.map((b) => {
    const m = isiBak(b.aksi)
    m.mesh.position.copy(p).setZ(0)
    grup.add(m.mesh)
    return [b.aksi, m]
  })))
  const cincin = KAIT.map((p) => {
    const m = buatCincin(0.95)
    m.position.copy(p).setZ(0.5)
    return m
  })
  grup.add(
    gelas.grup, sumber, ion, lawan, ...aliran.map((a) => a.mesh), ...cincin,
    gambar([kawat(jalur(-1, 0), 0.06, GELAP), kawat(jalur(1, 0), 0.06, GELAP), ...[-1, 1].map((s): [THREE.BufferGeometry, string] => [cakram(0.07, 0.7).translate(s * X, 0.55, 0), GELAP]), [balok(9, 0.24, 3, 0, -2.48, 0, 0.08), KAYU]]),
  )
  return {
    grup,
    /** `u`: sejauh mana pelapisannya sudah berjalan. */
    detak(pasang: (string | null)[], jalan: boolean, u: number, waktu: number, nyata: number, tanda: number): Label[] {
      isi.forEach((s, i) => Object.entries(s).forEach(([a, m]) => (m.mesh.visible = pasang[i] === a)))
      cincin.forEach((m, i) => (m.visible = tanda === i))
      isi[0].gir.campur(PERUNGGU, '#f4f7ff', naik(u, 0, 0.75))
      isi[0].gir.mesh.scale.setScalar(1 + 0.07 * u)
      isi[1].perak.mesh.scale.x = lerp(1, 0.5, u)
      aliran.forEach((a) => a.jalan(nyata, 1.6, jalan ? 1 : 0))
      const [kiri, kanan] = [-X + 0.55, X - 0.5]
      arus(ion, [v3(kanan, -1.15, 0.5), v3(kanan, 0.35, 0.4), v3(kanan, -0.4, 0.6), v3(kanan, -1.5, 0.6), v3(kanan, 0, 0.7)], [v3(kiri, -0.95, 0.45), v3(kiri, 0.25, 0.5), v3(kiri, -0.4, 0.4), v3(kiri - 0.2, -1.3, 0.5), v3(kiri, -0.1, 0.6)], waktu, 1, jalan ? 0.32 : 0.02)
      arus(lawan, [v3(-0.9, -1.8, 0.8), v3(-0.3, -1.6, 0.9)], [v3(0.8, -1.7, 0.8), v3(1.5, -1.85, 0.7)], waktu, 1, 0.03)
      return [
        { teks: 'Kutub −', di: v3(-1.95, 2.6, 0), ke: [-48, 0] },
        { teks: 'Kutub +', di: v3(1.95, 2.6, 0), ke: [48, 0] },
        { teks: 'Ion Ag⁺', di: v3(0, -1.2, 0.6), ke: [0, 46] },
      ]
    },
  }
}
/** Kenop arus, timbangan, dan jam di bawah baknya. */
function buatPengatur() {
  const grup = new THREE.Group()
  const kenop = gambar([[cakram(0.86, 0.34).rotateX(Math.PI / 2), KUNING], [balok(0.17, 0.62, 0.16, 0, 0.42, 0.2, 0.05), GELAP], [cakram(0.3, 0.44).rotateX(Math.PI / 2), KERTAS]])
  kenop.position.copy(KENOP)
  const [timbang, jam] = [buatMeter(2.9, 1.4, '#4fb48c'), buatJamJarum(0.85, BIRU)]
  timbang.grup.position.set(0.05, -4.1, 0.4)
  jam.grup.position.set(3.1, -4.1, 0.4)
  const garis = gambar(Array.from({ length: 5 }, (_, i): [THREE.BufferGeometry, string] => [balok(0.07, 0.2, 0.08, 0, 1.08, 0, 0.02).rotateZ(-(i * 0.25 * TAU) / PER_PUTAR), GELAP]))
  garis.position.copy(KENOP).setZ(0.4)
  grup.add(kenop, garis, timbang.grup, jam.grup, gambar([[balok(9.4, 0.24, 2, 0, -5.45, 0.2, 0.08), KAYU]]))
  return {
    grup,
    detak(I: number, u: number, menyala: boolean): Label[] {
      kenop.rotation.z = -(I / PER_PUTAR) * TAU
      const m = massa(LAPIS.logam, I, JAM)
      timbang.baca(`${tetap(menyala ? m * u : m, 1)} g`)
      jam.atur(u * 60)
      return [
        { teks: `${tetap(I, 1)} A`, di: KENOP.clone().setY(-5.3), ke: [0, 4], jenis: 'judul' },
        { teks: menyala ? 'Perak menempel' : 'Dalam 1 jam', di: v3(0.4, -5.3, 0.6), ke: [0, 4], jenis: 'judul' },
      ]
    },
  }
}

// ================================================================ Panggung
const [BAK, TANYA] = [0, 24]
const KOTAK: Record<number, Kotak> = { [BAK]: [9.4, 10.2, 0, -0.85], [TANYA]: [8.6, 7, TANYA, 0] }

export function ruangSepuh(alat: Alat): Ruang {
  return buatKerja(alat, 'sepuh', { kotak: KOTAK, di: { gantung: BAK, arus: BAK, lapis: BAK, hasil: TANYA }, jeda: { gantung: 2.8, arus: 2, lapis: 2.6 } }, (k) => {
    const grup = new THREE.Group()
    const [bak, atur, model] = [buatBak(), buatPengatur(), buatModel(alat, 'elektrolisis', TANYA)]
    const keping = ISI_BAK.map((b, i) => ({ aksi: b.aksi, m: bungkus(isiBak(b.aksi).mesh), rumah: RAK[i].clone() }))
    const alas = gambar([[balok(9.4, 0.24, 1.6, 0, -5.2, 0.2, 0.08), KAYU]])
    const sorot = buatCincin(1)
    grup.add(bak.grup, atur.grup, model.grup, alas, sorot, ...keping.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.95, () => KAIT[Math.min(k.sudah, 1)].clone().setZ(0.6), () => PASANG_BAK[Math.min(k.sudah, 1)].aksi)
    const I = buatSetel(alat, { awal: LAPIS.awal, dari: LAPIS.dari, sampai: LAPIS.sampai, sasaran: LAPIS.sasaran, dekat: 0.06, laju: 0.4, selesai: () => alat.tindak('arus') })
    const kenop = buatPutar(alat, () => KENOP)
    const memutar: Pegang = {
      bidik: () => ({ di: KENOP, r: 1, kena: I.dipegang }),
      tekan(p) {
        kenop.tekan(p)
        I.pegang(true)
      },
      gerak: (p) => void (I.dipegang && I.geser(kenop.gerak(p) * PER_PUTAR)),
      lepas() {
        kenop.lepas()
        I.pegang(false)
      },
      maju: I.maju,
    }
    return {
      grup,
      pegang: { gantung: rak.pegang, arus: memutar },
      masuk: () => void (k.mulai && k.lewat('arus') && I.langsung(LAPIS.sasaran)),
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        const w = alat.still ? 0 : waktu
        const buka = k.langkah === 'gantung'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        I.detak(nyata, k.siap('arus'), k.jalan)
        const u = k.tahan('lapis', nyata)
        const n = coba ? coba.ke : k.lewat('gantung') ? 2 : k.sudah
        const pasang = [n > 0 ? 'gir' : coba?.aksi ?? null, n > 1 ? 'perak' : n === 1 && coba ? coba.aksi : null]
        const jalan = k.langkah === 'lapis' ? u > 0 && u < 1 : k.lewat('lapis') ? false : pasang[1] !== null || k.langkah === 'arus'
        const rakBuka = buka || !!coba
        bak.grup.visible = k.tampak(BAK)
        alas.visible = bak.grup.visible && rakBuka
        atur.grup.visible = bak.grup.visible && !rakBuka
        const lb = bak.grup.visible ? bak.detak(pasang, jalan, u, w, alat.still ? 0 : nyata, buka && !coba ? Math.min(k.sudah, 1) : -1) : []
        const la = atur.grup.visible ? atur.detak(I.kini, u, k.langkah === 'lapis' || k.lewat('lapis')) : []

        const s = HASIL[k.soal]
        model.grup.visible = k.tampak(TANYA)
        if (model.grup.visible) model.detak({ zat: s.wadah, t: 3 * k.u }, nyata, w, k.goyang, true)
        sorot.visible = model.grup.visible && k.langkah === 'hasil' && k.u < 0.1
        sorot.position.set(TANYA + (s.kutub === 'katode' ? -1.2 : 1.2) + k.goyang, -0.9, 0.4)
        const denyut = alat.still ? 1 : 1 + 0.05 * Math.sin(waktu * 5)
        sorot.scale.set(0.62 * denyut, 1.45 * denyut, 1)
        if (k.panggung === TANYA) return model.label()
        return [...lb.slice(0, rakBuka ? 3 : 2), ...(rakBuka ? NAMA_RAK : la), ...rak.label(k.siap('gantung'), 'Gantung di sini', [0, -64])]
      },
    }
  })
}

export function latihanSepuh(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [bak, atur, model] = [buatBak(), buatPengatur(), buatModel(alat, 'elektrolisis', 0)]
  const m = bungkus(isiBak('gir').mesh)
  grup.add(bak.grup, atur.grup, model.grup, m)
  const seret = latihSeret(alat, m, RAK[0].clone(), 0.95, KAIT[0].clone().setZ(0.6), () => latihan.beres())
  const kenop = latihPutar(alat, KENOP.clone(), 1, 0.8, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.4, 10.2, 0, -0.85],
    ganti() {
      seret.ulang()
      kenop.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      const duga = p === 'tunjuk' || p === 'telapak'
      bak.grup.visible = !duga
      atur.grup.visible = p === 'kepal' || p === 'dua'
      model.grup.visible = duga
      seret.detak(nyata, waktu, p === 'cubit')
      const putar = kenop.detak(nyata)
      if (duga) {
        model.detak({ zat: p === 'telapak' ? 'garam' : 'tembaga', t: 3 * u }, nyata, w, 0, true)
        return model.label()
      }
      const lb = bak.detak([p === 'cubit' && !seret.terisi ? null : 'gir', 'perak'], p === 'dua' ? u > 0 : p === 'kepal', p === 'dua' ? u : 0, w, alat.still ? 0 : nyata, p === 'cubit' && !seret.terisi ? 0 : -1)
      return atur.grup.visible ? [...lb.slice(0, 2), ...atur.detak(p === 'kepal' ? Math.min(LAPIS.sampai, LAPIS.awal + putar * PER_PUTAR) : LAPIS.sasaran, p === 'dua' ? u : 0, p === 'dua')] : lb
    },
    pegang: { cubit: seret.pegang, kepal: kenop.pegang },
  })
  return latihan.ruang
}
