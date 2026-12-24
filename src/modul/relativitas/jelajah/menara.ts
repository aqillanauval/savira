import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatLatihan, buatPutar, bungkus, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret } from '../../jelajah/seret.ts'
import { tulis } from '../../kendali.tsx'
import { buatPohon, buatRumah } from '../../medan-listrik/benda.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { CAHAYA, GELAP, KERETA, KERTAS, PERON, balok, buatJamJarum, buatLampu, buatWarga } from '../benda.ts'
import { C_KOTA, gamma } from '../hitung.ts'
import { KELILING, LENTERA, RUMUS, UKUR } from './aturan.ts'
import { DEKAT_TUAS, buatEngkol, buatMenaraJam, buatTuas, dariTuas, keTuas } from './benda.ts'
import { buatKerja, buatModel, buatSetel, latihAyun, latihPutar, latihSeret, pegangSetel, type Pegang } from './kerangka.ts'

const { clamp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2
const km = (x: number) => `${tulis(x, 1)}\u00a0km`

// ================================================================ Lentera yang terbang ke menara
/** Tempat lepas landas, panjang satu kilometer di layar, dan tinggi tanahnya. */
const [X0, KM, YG] = [-3.55, 2.2, -1.7]
const [XT, YT, ZT] = [3.1, -3.35, 0.6]
/** Jarak yang ditempuh lentera sampai lilinnya padam, menurut orang di kota. */
const jangkau = (b: number, g = gamma(b)) => (LENTERA.menit * g * b * C_KOTA) / 60
const lintasan = (x: number) => 0.55 + 0.95 * Math.sin((clamp((x - X0) / (KM * LENTERA.km), 0, 1) * Math.PI) / 1.7)
function buatBukit() {
  const grup = new THREE.Group()
  const menara = buatMenaraJam()
  menara.grup.scale.setScalar(0.43)
  menara.grup.position.set(X0 + KM * LENTERA.km + 0.35, YG, -0.7)
  menara.atur(217)
  const lampu = buatLampu(0.3)
  lampu.grup.position.set(menara.grup.position.x, YG + 9.2 * 0.43, 0.1)
  const orang = buatWarga('#4fb48c', { angkat: true })
  orang.position.set(X0 - 0.75, YG + 0.92, 0.2)
  orang.scale.setScalar(0.72)
  const letak = (m: THREE.Object3D, x: number, z: number, s: number) => {
    m.position.set(x, YG, z)
    m.scale.setScalar(s)
    return m
  }
  const lentera = new THREE.Group()
  const kertas = gambar([[cakram(0.27, 0.56, 0.34).translate(0, 0.08, 0), '#ff9a4d'], [cakram(0.24, 0.08).translate(0, -0.24, 0), GELAP], [bola(0.13, 0, -0.1, 0.24, 1, 1.4, 0.5), CAHAYA]])
  const padam = gambar([[cakram(0.27, 0.56, 0.34).translate(0, 0.08, 0), '#8f9bb8'], [cakram(0.24, 0.08).translate(0, -0.24, 0), GELAP]])
  lentera.add(kertas, padam)
  const jejak = new Tali(70, 7)
  const kuning = new THREE.Color(CAHAYA)
  const tuas = buatTuas(-XT, XT, KERETA)
  tuas.grup.position.set(0, YT, ZT)
  // Tonggak tanpa pemuaian waktu: sejauh ini saja kalau lilinnya memakai jam kota.
  const tonggak = gambar([[cakram(0.045, 1.5).translate(0, 0.75, 0), KERTAS], [balok(0.5, 0.3, 0.06, 0.24, 1.32, 0, 0.03), KERETA]])
  const patok = [1, 2, 3].map((n) => {
    const g = new THREE.Group()
    const t = cetak(`${n} km`, 0.26)
    t.position.set(0, 0.5, 0.08)
    g.add(gambar([[balok(0.92, 0.42, 0.1, 0, 0.5, 0, 0.05), KERTAS], [cakram(0.04, 0.4).translate(0, 0.15, -0.02), GELAP]]), t)
    g.position.set(X0 + KM * n - (n === 3 ? 0.5 : 0), YG - 0.1, 1.05)
    return g
  })
  grup.add(
    papan(9.7, 6.1, 0, 0.55, '#33406f', -1.9), menara.grup, lampu.grup, orang, lentera, jejak.mesh, tuas.grup, tonggak, ...patok,
    letak(buatRumah(1.7, 1, '#f2b04a'), -1.5, -1.1, 0.78), letak(buatPohon(0.8), -0.2, -1, 0.9), letak(buatRumah(1.7, 1.1, '#8a7fd6'), 1.2, -1.1, 0.8),
    gambar([[balok(9.7, 0.5, 3.2, 0, YG - 0.26, 0, 0.08), '#5fae78'], [bola(1.5, X0 - 0.75, YG - 0.1, 0, 1, 0.7, 0.8), '#6fbf86'], [balok(0.24, 0.9, 0.4, XT + 0.28, YT, ZT - 0.05, 0.05), KERETA]]),
  )
  let p = 0.55
  return {
    grup,
    detak(b: number, sampai: boolean, nyata: number, diam: boolean): Label[] {
      const d = jangkau(b)
      const cukup = d >= LENTERA.km
      const ujung = X0 + KM * Math.min(d, LENTERA.km)
      if (!diam) p = sampai ? Math.min(0.72, p + nyata * 0.4) : (p + nyata / 3.4) % 1
      else p = 0.72
      // Terbang, lalu padam dan turun kalau lilinnya habis sebelum menara.
      const terbang = clamp(p / 0.7, 0, 1)
      const jatuh = cukup ? 0 : clamp((p - 0.72) / 0.22, 0, 1)
      const x = lerp(X0, ujung, terbang)
      const y = lerp(lintasan(x), YG + 0.35, jatuh * jatuh)
      lentera.position.set(x, y, 0.4)
      lentera.scale.setScalar(clamp(Math.min(p * 14 + 0.3, (1 - p) * 14), 0.01, 1))
      kertas.visible = jatuh === 0
      padam.visible = jatuh > 0
      jejak.mesh.visible = x - X0 > 0.1
      if (jejak.mesh.visible) jejak.bentuk((u, h) => {
        const xx = lerp(X0, x, u)
        h.set(xx, lintasan(xx) - 0.16, 0.2)
      }, () => 0.035, () => kuning)
      lampu.nyala(cukup && terbang === 1 ? 1 : 0)
      tonggak.position.set(X0 + KM * jangkau(b, 1), YG, 0.75)
      tuas.ke(-XT + keTuas(b) * XT * 2)
      return [
        { teks: cukup ? 'Sampai di menara' : `Padam di ${km(d)}`, di: v3(ujung, lintasan(ujung) + 0.3, 0.4), ke: [cukup ? -34 : 0, -40] },
        { teks: 'Tanpa pemuaian waktu', di: v3(X0 + KM * jangkau(b, 1) + 0.2, YG + 1.35, 0.8), ke: [22, -26] },
        { teks: `Lentera ${tulis(b * C_KOTA, 1)}\u00a0km/jam`, di: v3(-XT + keTuas(b) * XT * 2, YT + 0.3, ZT + 0.2), ke: [0, -26] },
      ]
    },
  }
}

// ================================================================ Jam keliling yang tertinggal
const KENOP = v3(-2.3, -2.35, 0.8)
/** Menit yang ditambahkan oleh satu putaran kenop. */
const PER_PUTAR = 8
function buatSelaras() {
  const grup = new THREE.Group()
  const jam = [KERETA, PERON].map((w, i) => {
    const j = buatJamJarum(1.45, w)
    j.grup.position.set(i ? 2.3 : -2.3, 1.55, 0)
    grup.add(j.grup)
    return j
  })
  jam[1].atur(KELILING.menara)
  const kenop = buatEngkol(0.62, KERETA)
  kenop.grup.position.copy(KENOP)
  grup.add(
    kenop.grup,
    gambar([
      // Jam keliling berdiri di gerobak, jam menara menempel di temboknya.
      [balok(3.4, 0.24, 1.2, -2.3, -0.28, -0.1, 0.08), '#c98a5a'],
      ...[-3.3, -1.3].map((x): Bagian => [cakram(0.36, 0.3).rotateX(Math.PI / 2).translate(x, -0.62, 0.3), GELAP]),
      [balok(3.7, 6.2, 0.3, 2.3, 0.4, -0.7, 0.08), '#f7e3bf'],
      ...[-1, 1].map((s): Bagian => [balok(0.4, 6.2, 0.5, 2.3 + s * 1.75, 0.4, -0.6, 0.08), '#e2bc8c']),
      [balok(4.3, 0.34, 0.8, 2.3, -0.55, -0.5, 0.08), '#e2bc8c'],
      [balok(0.9, 1.7, 0.16, 2.3, -1.8, -0.45, 0.08), '#8a5a3c'],
      [balok(9.4, 0.3, 2.6, 0, -3.35, 0, 0.1), '#e6dccb'],
    ]),
  )
  return {
    grup,
    /** `menit`: yang ditunjukkan jam keliling. */
    detak(menit: number): Label[] {
      jam[0].atur(menit)
      kenop.putar((menit - KELILING.jam) / PER_PUTAR)
      return [
        { teks: 'Jam keliling', di: v3(-2.3, 3.45, 0), ke: [0, 0], jenis: 'judul' },
        { teks: 'Jam menara', di: v3(2.3, 3.45, 0), ke: [0, 0], jenis: 'judul' },
        ...[menit, KELILING.menara].map((m, i): Label => ({ teks: `${tulis(m, 0)}\u00a0menit`, di: v3(i ? 2.3 : -2.3, 0.02, 0.2), ke: [0, 0] })),
        { teks: 'Kenop jam', di: KENOP.clone().setX(KENOP.x + 0.75), ke: [44, 26] },
      ]
    },
  }
}

// ================================================================ Mesin menara dengan empat keping rumus
/** Tempat tiap rumus, urut seperti `RUMUS`, dan urutan kepingnya di rak. */
const SLOT = RUMUS.map((_, i) => v3(i % 2 ? 2.25 : -2.25, i < 2 ? 0.35 : -1.75, 0.5))
const ACAK = [2, 0, 3, 1]
const RAK = ACAK.map((_, i) => v3(-3.3 + i * 2.2, -3.75, 0.7))
const buatKeping = (teks: string) => {
  const g = new THREE.Group()
  const t = cetak(teks, 0.5)
  t.position.z = 0.17
  g.add(gambar([[balok(1.78, 0.86, 0.28, 0, 0, 0, 0.12), KERETA], [balok(1.58, 0.66, 0.1, 0, 0, 0.1, 0.05), KERTAS]]), t)
  return g
}
const roda = (r: number, gigi: number, warna: string): Bagian[] => [[cakram(r, 0.24).rotateX(Math.PI / 2), warna], ...Array.from({ length: gigi }, (_, i): Bagian => [balok(0.3, 0.26, 0.22, r + 0.08, 0, 0, 0.05).rotateZ((i / gigi) * TAU), warna]), [cakram(r * 0.72, 0.1).rotateX(Math.PI / 2).translate(0, 0, 0.1), '#fff3d9']]
function buatMesin() {
  const grup = new THREE.Group()
  const jam = buatJamJarum(1.3, PERON)
  jam.grup.position.set(0, 3.1, 0.1)
  const gir = SLOT.map((s, i) => {
    const m = gambar(roda(1.02, 12, ['#f2b04a', '#8a7fd6', '#4fb48c', '#4fa8d8'][i]))
    m.position.copy(s).setZ(-0.1)
    grup.add(m)
    return m
  })
  const tengah = gambar(roda(0.8, 10, '#c9d6ea'))
  tengah.position.set(0, -0.7, -0.2)
  const isi = RUMUS.map((r, i) => {
    const m = buatKeping(r.keping)
    m.position.copy(SLOT[i]).setZ(0.25)
    grup.add(m)
    return m
  })
  const kosong = SLOT.map((s) => {
    const m = gambar([[balok(1.86, 0.94, 0.08, 0, 0, 0, 0.1), '#c9d6ea']])
    m.position.copy(s).setZ(0.12)
    grup.add(m)
    return m
  })
  grup.add(jam.grup, tengah, papan(8.9, 8.2, 0, 0.75, '#f7e3bf', -0.8), gambar([...[-1, 1].map((s): Bagian => [balok(0.4, 8.2, 0.5, s * 4.35, 0.75, -0.6, 0.08), '#e2bc8c']), [balok(9.4, 0.26, 1.4, 0, -4.45, 0.4, 0.1), '#d9a066']]))
  let bebas = 0
  return {
    grup,
    /** `u`: sejauh mana jamnya dijalankan. `selesai`: jamnya sudah berjalan sendiri. */
    detak(ada: Set<number>, u: number, selesai: boolean, nyata: number, diam: boolean): Label[] {
      if (selesai && !diam) bebas += nyata * 6
      const m = u * 180 + bebas
      jam.atur(217 + m)
      isi.forEach((x, i) => (x.visible = ada.has(i)))
      kosong.forEach((x, i) => (x.visible = !ada.has(i)))
      gir.forEach((g, i) => (g.rotation.z = ((i % 3 ? 1 : -1) * m) / 60))
      tengah.rotation.z = m / 46
      return RUMUS.map((r, i) => ({ teks: r.untuk, di: SLOT[i].clone().setY(SLOT[i].y + 0.98), ke: [0, 0] as [number, number], jenis: 'judul' as const }))
    },
  }
}

// ================================================================ Panggung
const [BUKIT, SELARAS, MESIN, TANYA] = [0, 24, 48, 72]
const KOTAK_BUKIT: Kotak = [9.4, 7.9, 0, -0.2]
const KOTAK_SELARAS: Kotak = [9.2, 7.6, 0, 0.1]
const KOTAK_MESIN: Kotak = [9.2, 9.7, 0, -0.05]
const di = (k: Kotak, x: number): Kotak => [k[0], k[1], x, k[3]]
const KOTAK: Record<number, Kotak> = { [BUKIT]: KOTAK_BUKIT, [SELARAS]: di(KOTAK_SELARAS, SELARAS), [MESIN]: di(KOTAK_MESIN, MESIN), [TANYA]: [9.8, 7, TANYA, 0.05] }
/** Keadaan tiap model saat keretanya diam dan saat melaju 24 km/jam. */
const KEADAAN: Record<string, (v: number) => Record<string, string | number>> = {
  waktu: (v) => ({ lihat: 'peron', v }),
  panjang: (v) => ({ lihat: 'peron', v, dari: v ? -2.2 : 0 }),
  postulat: (v) => ({ kirim: 'cahaya', lihat: 'peron', v }),
  energi: (v) => ({ lihat: 'laju', v }),
}

export function ruangMenara(alat: Alat): Ruang {
  return buatKerja(alat, 'menara', { kotak: KOTAK, di: { lentera: BUKIT, selaras: SELARAS, susun: MESIN, jalan: MESIN, ukur: TANYA }, jeda: { lentera: 2.8, selaras: 2.2, susun: 1.6, jalan: 2.4 } }, (k) => {
    const grup = new THREE.Group()
    const [bukit, selaras, mesin] = [buatBukit(), buatSelaras(), buatMesin()]
    selaras.grup.position.x = SELARAS
    mesin.grup.position.x = MESIN
    const model = Object.fromEntries(Object.keys(KEADAAN).map((id) => [id, buatModel(alat, id, TANYA)]))
    const garis = gambar([[balok(9, 0.07, 0.07, 0, 0, 0, 0.02), PERON]])
    garis.position.set(TANYA, 1.34, 0.9)
    const keping = ACAK.map((i, j) => ({ m: bungkus(buatKeping(RUMUS[i].keping)), rumah: RAK[j].clone().setX(RAK[j].x + MESIN) }))
    grup.add(bukit.grup, selaras.grup, mesin.grup, garis, ...Object.values(model).map((m) => m.grup), ...keping.map((x) => x.m))

    const laju = buatSetel(alat, { awal: keTuas(LENTERA.awal), dari: 0.1, sampai: 0.97, sasaran: keTuas(LENTERA.sasaran), dekat: DEKAT_TUAS, laju: 0.28, selesai: () => alat.tindak('lentera') })
    const kenop = buatPutar(alat, () => KENOP.clone().setX(KENOP.x + SELARAS))
    // Kenopnya mentok tepat setelah jam menara, jadi tangan yang memutar terlalu jauh tidak melewatinya.
    const menit = buatSetel(alat, { awal: KELILING.jam, dari: 36, sampai: KELILING.menara + 0.5, sasaran: KELILING.menara, dekat: 0.7, laju: 5, selesai: () => alat.tindak('selaras') })
    const memutar: Pegang = {
      bidik: () => ({ di: KENOP.clone().setX(KENOP.x + SELARAS), r: 1, kena: menit.dipegang }),
      tekan(p) {
        kenop.tekan(p)
        menit.pegang(true)
      },
      gerak: (p) => void (menit.dipegang && menit.geser(kenop.gerak(p) * PER_PUTAR)),
      lepas() {
        kenop.lepas()
        menit.pegang(false)
      },
      maju: menit.maju,
    }

    const isi = new Set<number>()
    let dibantu = -1
    const slot = (i: number) => ({ id: i, di: SLOT[i].clone().setX(SLOT[i].x + MESIN) })
    const seret = buatSeret(alat, keping, 0.8, (n) => (n === dibantu ? [slot(ACAK[n])] : RUMUS.flatMap((_, i) => (isi.has(i) ? [] : [slot(i)]))), (n, tempat) => {
      dibantu = -1
      if (ACAK[n] === tempat) {
        isi.add(tempat)
        alat.tindak('susun')
      } else {
        seret.kembali(n, true)
        alat.tindak('tukar')
      }
    })
    const susun: Pegang = {
      // Memilih tempat tiap rumus adalah tugas siswa, jadi tandanya baru muncul saat menyeret.
      bidik: () => (seret.pegang ? seret.bidik() : null),
      tekan: seret.tekan,
      gerak: seret.gerak,
      lepas: seret.lepas,
      maju: () => 0,
      bantu() {
        dibantu = ACAK.findIndex((i) => !isi.has(i))
        if (dibantu >= 0) seret.bantu(dibantu)
      },
    }
    return {
      grup,
      pegang: { lentera: pegangSetel(laju, (p) => alat.keBidang(p, ZT).x / (XT * 2), () => v3(-XT + laju.kini * XT * 2, YT, ZT + 0.2), 0.6), selaras: memutar, susun },
      masuk() {
        if (!k.mulai) return
        if (k.lewat('lentera')) laju.langsung(keTuas(LENTERA.sasaran))
        if (k.lewat('selaras')) menit.langsung(KELILING.menara)
        for (const i of ACAK.slice(0, k.lewat('susun') ? ACAK.length : k.langkah === 'susun' ? k.sudah : 0)) isi.add(i)
      },
      detak(nyata, waktu) {
        laju.detak(nyata, k.siap('lentera'), k.jalan)
        bukit.grup.visible = k.tampak(BUKIT)
        const lb = bukit.grup.visible ? bukit.detak(dariTuas(laju.kini), k.lewat('lentera'), nyata, alat.still) : []

        menit.detak(nyata, k.siap('selaras'), k.jalan)
        selaras.grup.visible = k.tampak(SELARAS)
        const ls = selaras.grup.visible ? selaras.detak(menit.kini) : []

        const u = k.tahan('jalan', nyata)
        mesin.grup.visible = k.tampak(MESIN)
        if (k.langkah === 'susun') seret.detak(nyata, waktu)
        keping.forEach(({ m }, j) => (m.visible = mesin.grup.visible && k.langkah === 'susun' && !seret.isi[j].habis && !isi.has(ACAK[j])))
        const lm = mesin.grup.visible ? mesin.detak(isi, u, k.lewat('jalan'), nyata, alat.still) : []

        const soal = UKUR[k.soal]
        const tinggi = soal.tugas.startsWith('Tinggi')
        for (const [id, m] of Object.entries(model)) {
          m.grup.visible = k.tampak(TANYA) && soal.model === id
          // Sebelum dijawab keretanya diam. Setelah dijawab ia melaju, jadi perubahannya terlihat.
          if (m.grup.visible) m.detak(KEADAAN[id](k.u ? 0.8 : 0), nyata, waktu, k.goyang)
        }
        garis.visible = k.tampak(TANYA) && tinggi

        if (k.panggung === BUKIT) return lb
        if (k.panggung === SELARAS) return geserLabel(ls, SELARAS)
        if (k.panggung === MESIN) return geserLabel(lm, MESIN)
        const label = model[soal.model].label()
        return tinggi ? [{ teks: k.u ? 'Tingginya sama' : 'Tinggi kereta', di: v3(TANYA - 3.4, 1.34, 0.9), ke: [0, -30] }] : label
      },
    }
  })
}

export function latihanMenara(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [bukit, selaras, mesin, model] = [buatBukit(), buatSelaras(), buatMesin(), buatModel(alat, 'panjang', 0)]
  const keping = bungkus(buatKeping(RUMUS[0].keping))
  grup.add(bukit.grup, selaras.grup, mesin.grup, model.grup, keping)
  const ayun = latihAyun(alat, 'x', 2.2, 5, (x) => v3(x, YT, ZT + 0.2), 0.6, () => latihan.beres())
  const kenop = latihPutar(alat, KENOP.clone(), 1, 0.8, () => latihan.beres())
  const seret = latihSeret(alat, keping, v3(0, -3.75, 0.7), 0.8, SLOT[0].clone(), () => latihan.beres())
  const semua = new Set(RUMUS.map((_, i) => i))
  const kurang = new Set([1, 2, 3])
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.6, 9.7, 0, -0.05],
    ganti() {
      ayun.ulang()
      kenop.ulang()
      seret.ulang()
    },
    detak(p, u, nyata, waktu) {
      bukit.grup.visible = p === 'telapak'
      selaras.grup.visible = p === 'kepal'
      mesin.grup.visible = p === 'cubit' || p === 'dua'
      model.grup.visible = p === 'tunjuk'
      seret.detak(nyata, waktu, p === 'cubit')
      const putar = kenop.detak(nyata)
      if (p === 'telapak') return bukit.detak(dariTuas((ayun.kini + XT) / (XT * 2)), false, nyata, alat.still)
      if (p === 'kepal') return selaras.detak(KELILING.jam + putar * PER_PUTAR)
      if (mesin.grup.visible) return mesin.detak(p === 'dua' || seret.terisi ? semua : kurang, p === 'dua' ? u : 0, false, nyata, alat.still)
      if (!model.grup.visible) return []
      model.detak({ lihat: 'peron', v: u > 0.25 ? 0.8 : 0 }, nyata, alat.still ? 0 : waktu)
      return model.label()
    },
    pegang: { telapak: ayun.pegang, kepal: kenop.pegang, cubit: seret.pegang },
  })
  return latihan.ruang
}
