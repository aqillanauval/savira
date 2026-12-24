import * as THREE from 'three'
import { KUNING, buatBohlam } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { buatAyunan, buatLatihan, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { tulis } from '../../kendali.tsx'
import { bolaTanda, buatOrang } from '../../medan-listrik/benda.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatPemancar, suara } from '../adegan.ts'
import { BESI, GELAP, KERTAS, acak, balok, buatSinar, buatUkur } from '../benda.ts'
import { lambda } from '../hitung.ts'
import { ANTENA, PASANG_ANTENA, TALA, UBAH_LAMBDA } from './aturan.ts'
import { buatKerja, buatModel, buatRak, buatSetel, latihAyun, latihSeret, pegangSetel, titik, type Pegang } from './kerangka.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2

// ================================================================ Muatan yang digoyang siswa
const [XM, XP, LUAS] = [-1.75, 3.15, 0.62]
function buatPancaran(alat: Alat) {
  const grup = new THREE.Group()
  const pancar = buatPemancar(3)
  pancar.grup.position.x = XM
  // Antena penerima: elektronnya baru bergoyang setelah gelombangnya sampai.
  const lampu = buatBohlam()
  lampu.grup.position.set(XP, 1.72, 0)
  lampu.grup.scale.setScalar(1.25)
  const N = 3
  const elektron = buatBanyak(bolaTanda(-1, 0.21), N)
  grup.add(
    pancar.grup, lampu.grup, elektron,
    gambar([[cakram(0.13, 3.1), BESI], [cakram(0.34, 0.16).translate(0, -1.62, 0), GELAP], [balok(1.6, 0.9, 0.9, 0, -2.1, 0, 0.1), '#e8604f'], [balok(1.62, 0.16, 0.92, 0, -1.84, 0, 0.05), KERTAS]]).translateX(XP),
  )
  const p = v3(0, 0)
  let terang = 0
  return {
    grup,
    /** `y`: letak elektron di tangan siswa. */
    detak(y: number, nyata: number) {
      pancar.detak(Math.min(nyata, 0.05), 1, 0, 0, 1, y)
      const tiba = pancar.tiba(XP - XM) * 0.4
      const laju = Math.abs(tiba - pancar.tiba(XP - XM - 0.25) * 0.4) * 9
      terang = damp(terang, clamp(laju, 0, 1), laju > terang ? 9 : 1.6, nyata)
      lampu.nyalakan(terang)
      for (let i = 0; i < N; i++) taruh(elektron, i, p.set(XP, (i - 1) * 0.86 + tiba * 0.75, 0.26))
      if (alat.still) lampu.nyalakan(y ? 1 : 0)
    },
    di: (y: number) => titik(XM, y, 0.4),
    label: (y: number): Label[] => [
      { teks: 'Elektronmu', di: v3(XM, y - 0.25, 0.3), ke: [-8, 78] },
      { teks: terang > 0.25 ? 'Ikut bergoyang' : 'Antena penerima', di: v3(XP - 0.1, 0.9, 0.2), ke: [-58, -84] },
    ],
  }
}

// ================================================================ Atap ruang radio: gelombang dan antenanya berskala sama
/** Satuan ruang tiap meter. Gelombang 3 meter dan antena 75 cm digambar dengan skala yang sama. */
const S = 2.55
const DUDUK = v3(-1.5, -1.05, 0.3)
const batang = (p: number, tegak: boolean) => {
  const L = p * S
  const b: Bagian[] = [[cakram(0.085, L).translate(0, L / 2, 0), BESI], [bola(0.15, 0, L, 0), KUNING], [cakram(0.15, 0.16).translate(0, 0.05, 0), '#e8604f']]
  return gambar(tegak ? b : b.map(([g, w]): Bagian => [g.rotateZ(-Math.PI / 2).translate(-L / 2, 0, 0), w]))
}
const RAK = [v3(-3.2, -3.75, 0.5), v3(-0.75, -3.75, 0.5), v3(2.5, -3.75, 0.5)]
const NAMA_RAK: Label[] = ANTENA.map((a, i) => ({ teks: a.nama, di: RAK[i].clone().setY(-4.05), ke: [0, 18], jenis: 'judul' }))
const alasRak = () => gambar([[balok(9, 0.26, 1.3, 0, -4.2, 0.3, 0.1), '#d9a066']])
function buatAtap() {
  const grup = new THREE.Group()
  const orang = buatOrang(0.36, '#4fb48c')
  orang.position.set(-2.35, -2.02, 0.72)
  const tegak = ANTENA.map((a) => {
    const m = batang(a.p, true)
    m.position.copy(DUDUK)
    grup.add(m)
    return m
  })
  const ombak = buatSinar('#e2643f', 0.075, 200)
  const ukur = buatUkur()
  const NB = 4
  const [nyala, padam] = ['#2fbf6b', '#cfd6e6'].map((w) => Array.from({ length: NB }, (_, i) => {
    const h = 0.3 + i * 0.24
    const m = gambar([[balok(0.3, h, 0.16, 1.35 + i * 0.46, -2.72 + h / 2, 0.86, 0.04), w]])
    grup.add(m)
    return m
  }))
  const NE = 4
  const elektron = buatBanyak(bolaTanda(-1, 0.13), NE)
  grup.add(
    orang, ombak.mesh, ukur.grup, elektron,
    gambar([
      [balok(6.8, 1.9, 1.5, 0, -2.2, 0, 0.12), KERTAS],
      [balok(7.4, 0.24, 1.9, 0, -1.22, 0, 0.09), '#e8604f'],
      [balok(1.7, 1.06, 0.1, -2.35, -2.12, 0.74, 0.08), '#bfe3ff'],
      [balok(2.3, 1.34, 0.08, 2.04, -2.2, 0.76, 0.08), '#5d6888'],
      [cakram(0.34, 0.22, 0.24).translate(DUDUK.x, DUDUK.y, DUDUK.z), GELAP],
    ]),
  )
  const p = v3(0, 0)
  let kuat = 0
  return {
    grup,
    /** `f` dalam MHz. `pasang`: antena yang terpasang, atau null. */
    detak(f: number, pasang: number | null, nyata: number, waktu: number, still: boolean) {
      const L = lambda(f * 1e6) * S
      const K = TAU / L
      const y = 3.3
      ombak.atur(v3(-4.4, y), v3(4.4, y), (u) => 0.52 * Math.cos((u * 8.8 - 4.4 + L / 2) * K), (u) => Math.min(1, u * 12, (1 - u) * 12))
      ukur.atur(-L / 2, L, 2.42)
      tegak.forEach((m, i) => (m.visible = pasang === i))
      const a = pasang === null ? null : ANTENA[pasang]
      // Batang yang panjangnya seperempat gelombang bergoyang paling kuat.
      const cocok = a ? Math.exp(-((((a.p * 4) / lambda(f * 1e6) - 1) / 0.28) ** 2)) : 0
      kuat = still ? cocok : damp(kuat, cocok, 4, nyata)
      for (let i = 0; i < NE; i++) {
        const l = a ? a.p * S : 0
        taruh(elektron, i, p.set(DUDUK.x, DUDUK.y + 0.16 + l * ((i + 0.6) / NE) + Math.sin(waktu * 9) * 0.2 * kuat * (1 - i / NE), DUDUK.z + 0.14), a && (i + 0.6) / NE < 1 ? (l > 1 || i % 2 ? 1 : 0) : 0)
      }
      const n = a ? Math.max(1, Math.round(kuat * NB)) : 0
      for (let i = 0; i < NB; i++) {
        nyala[i].visible = i < n
        padam[i].visible = i >= n
      }
    },
    label: (f: number): Label[] => [
      { teks: `Satu gelombang ${tulis(lambda(f * 1e6), 0)} m`, di: v3(0, 2.42, 0.1), ke: [0, 26] },
      { teks: 'Kuat sinyal', di: v3(2.3, -1.62, 0.86), ke: [16, -56] },
    ],
  }
}

// ================================================================ Penala radio
const LP = 7.8
const xf = (f: number) => ((f - TALA.dari) / (TALA.sampai - TALA.dari) - 0.5) * LP
const YJ = -1.15
function buatPenala() {
  const grup = new THREE.Group()
  const jarum = gambar([[balok(0.1, 1.5, 0.1, 0, 0.2, 0, 0.03), '#ea4335'], [bola(0.36, 0, -0.72, 0.06), KUNING], [bola(0.13, 0, -0.72, 0.4), TINTA]])
  const garis = buatSinar('#8b93a8', 0.06, 260)
  grup.add(
    papan(9, 5.9, 0, 0, '#f28b6b', -0.45),
    papan(8.5, 2.3, 0, 1.45, '#fffdf6', -0.34),
    papan(8.5, 1.5, 0, YJ + 0.35, '#fffdf6', -0.34),
    jarum, garis.mesh,
    gambar([
      ...Array.from({ length: 21 }, (_, i): Bagian => [balok(i % 4 ? 0.035 : 0.06, i % 4 ? 0.2 : 0.36, 0.05, xf(88 + i), YJ + 0.42, -0.24, 0.01), TINTA]),
      ...Array.from({ length: 9 }, (_, i): Bagian => [balok(0.62, 0.12, 0.08, -3.2 + i * 0.8, -2.55, -0.34, 0.04), '#c9603f']),
    ]),
  )
  for (let f = 88; f <= 108; f += 4) {
    const m = cetak(String(f), 0.34)
    m.position.set(xf(f), YJ + 0.84, -0.2)
    grup.add(m)
  }
  const [abu, jingga, hijau] = ['#8b93a8', '#f2a03d', '#2fa866'].map((w) => new THREE.Color(w))
  const dekat = (f: number, ke: number) => clamp(1.6 - Math.abs(f - ke) / 0.9, 0, 1)
  return {
    grup,
    detak(f: number, waktu: number) {
      jarum.position.set(xf(f), YJ + 0.2, 0.1)
      const [m, s] = [dekat(f, TALA.musik), dekat(f, TALA.sasaran)]
      garis.warna.copy(abu).lerp(jingga, m).lerp(hijau, s)
      const detik = Math.floor(waktu * 14)
      garis.atur(v3(-3.95, 1.45, -0.1), v3(3.95, 1.45, -0.1), (u) => {
        // Desis: nilainya meloncat acak tiap saat.
        const desis = (acak(Math.floor(u * 130) + detik * 7) - 0.5) * 0.9
        const musik = Math.sin(u * 38 - waktu * 6) * (0.45 + 0.4 * Math.sin(u * 9 - waktu * 2))
        return (desis * (1 - Math.max(m, s)) + musik * m + suara(u * 13 - waktu * 3.4) * 0.85 * s) * Math.min(1, u * 14, (1 - u) * 14)
      })
    },
    di: (f: number) => titik(xf(f), YJ - 0.52, 0.3),
    label: (f: number): Label[] => {
      const nama = dekat(f, TALA.sasaran) > 0.6 ? 'Suara dari Pulau Lentera' : dekat(f, TALA.musik) > 0.6 ? 'Siaran musik' : 'Hanya desis'
      return [{ teks: nama, di: v3(0, 2.62, 0), ke: [0, -18], jenis: 'judul' }, { teks: `${tulis(f, 1)} MHz`, di: v3(xf(f), YJ - 0.8, 0.3), ke: [clamp(-xf(f) * 14, -40, 40), 44] }]
    },
  }
}

const [PANCAR, ATAP, DIAL, RAMAL] = [0, 24, 48, 72]
const KOTAK_ATAP: Kotak = [9.3, 9.2, 0, -0.3]
const KOTAK: Record<number, Kotak> = { [PANCAR]: [8.9, 6.8, 0.1, 0], [ATAP]: [KOTAK_ATAP[0], KOTAK_ATAP[1], ATAP, KOTAK_ATAP[3]], [DIAL]: [9.2, 6.6, DIAL, 0], [RAMAL]: [9.8, 6, RAMAL, 0] }
/** Tempuh elektron yang diminta, dalam satuan ruang. */
const TEMPUH = 9

export function ruangRadio(alat: Alat): Ruang {
  return buatKerja(alat, 'radio', { kotak: KOTAK, di: { goyang: PANCAR, antena: ATAP, tala: DIAL, lambda: RAMAL }, jeda: { goyang: 2.6, antena: 2.6, tala: 2.6 } }, (k) => {
    const grup = new THREE.Group()
    const [pancar, atap, dial, model, alas] = [buatPancaran(alat), buatAtap(), buatPenala(), buatModel(alat, 'bentuk', RAMAL), alasRak()]
    const taruhDi = (x: number, ...m: THREE.Object3D[]) => {
      const g = new THREE.Group()
      g.position.x = x
      g.add(...m)
      grup.add(g)
      return g
    }
    const [gp, ga, gd] = [taruhDi(PANCAR, pancar.grup), taruhDi(ATAP, atap.grup, alas), taruhDi(DIAL, dial.grup)]
    const geser = (l: Label[], x: number) => l.map((a) => ({ ...a, di: a.di.clone().setX(a.di.x + x) }))
    const keping = ANTENA.map((a, i) => ({ aksi: a.aksi, m: bungkus(batang(a.p, false)), rumah: RAK[i].clone().setX(RAK[i].x + ATAP) }))
    grup.add(model.grup, ...keping.map((x) => x.m))
    const TUJU = v3(DUDUK.x + ATAP, DUDUK.y + 0.35, 0.6)
    const rak = buatRak(alat, keping, 0.75, () => TUJU, () => PASANG_ANTENA[Math.min(k.sudah, 1)].aksi)

    let tempuh = 0
    const ayun = buatAyunan(alat, 'y', LUAS, (d) => {
      if (!k.siap('goyang')) return
      tempuh += d
      if (tempuh >= TEMPUH) alat.tindak('goyang')
    })
    let musik = 0
    const setel = buatSetel(alat, { awal: TALA.awal, dari: TALA.dari, sampai: TALA.sampai, sasaran: TALA.sasaran, dekat: TALA.dekat, laju: 4.5, selesai: () => alat.tindak('tala') })
    const goyang: Pegang = { bidik: () => ({ di: pancar.di(ayun.kini), r: 0.8, kena: ayun.dipegang }), tekan: ayun.tekan, gerak: ayun.gerak, lepas: ayun.lepas, maju: () => clamp(tempuh / TEMPUH, 0, 1) }
    return {
      grup,
      pegang: {
        goyang,
        antena: rak.pegang,
        tala: pegangSetel(setel, (p) => ((alat.keBidang(p).x - DIAL) / LP + 0.5) * (TALA.sampai - TALA.dari) + TALA.dari, () => dial.di(setel.kini).setX(DIAL + xf(setel.kini)), 0.75),
      },
      masuk: () => k.mulai && k.lewat('tala') && setel.langsung(TALA.sasaran),
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        gp.visible = k.tampak(PANCAR)
        if (gp.visible) {
          ayun.sendiri(nyata, k.siap('goyang') && k.jalan)
          pancar.detak(ayun.kini, nyata)
        }
        ga.visible = k.tampak(ATAP)
        const coba = rak.coba
        const buka = k.langkah === 'antena'
        rak.detak(nyata, waktu, k.sudah, buka)
        const n = coba ? coba.ke : k.lewat('antena') ? 1 : k.sudah
        const f = PASANG_ANTENA[Math.min(n, 1)].f
        if (ga.visible) atap.detak(f, coba ? ANTENA.findIndex((a) => a.aksi === coba.aksi) : k.lewat('antena') ? 1 : null, nyata, waktu, alat.still)
        ga.position.x = ATAP + (k.panggung === ATAP ? k.goyang : 0)

        const aktif = k.siap('tala')
        setel.detak(nyata, aktif, k.jalan)
        // Berhenti di siaran lain dijelaskan sekali saja.
        if (aktif && !k.jalan && Math.abs(setel.kini - TALA.musik) < TALA.dekat) {
          if ((musik += nyata) > 0.7 && musik < 90) {
            musik = 99
            alat.tindak('musik')
          }
        } else if (musik < 90) musik = 0
        gd.visible = k.tampak(DIAL)
        if (gd.visible) dial.detak(setel.kini, waktu)

        model.grup.visible = k.tampak(RAMAL)
        const s = UBAH_LAMBDA[k.soal]
        if (model.grup.visible) {
          model.detak({ lihat: 'dua', ...(k.u ? s.ke : s.dari) }, nyata, waktu, k.goyang)
          // Dua soal terakhir mengubah kuat medannya saja.
          model.grup.scale.y = lerp(1, [1, 1, 1, 1.4, 0.7][k.soal], k.u)
        }
        if (k.panggung === PANCAR) return pancar.label(ayun.kini)
        if (k.panggung === DIAL) return geser(dial.label(setel.kini), DIAL)
        if (k.panggung === RAMAL) return model.label()
        return [...geser(atap.label(f), ATAP), ...(buka || coba ? geser(NAMA_RAK, ATAP) : []), ...rak.label(k.siap('antena'), 'Dudukan antena', [70, -40])]
      },
    }
  })
}

// ================================================================ Latihan
/** Gerakan jawaban, dan soal yang memperagakan artinya. */
const ARTI: Record<string, number> = { telapak: 1, dua: 3 }
export function latihanRadio(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [pancar, atap, dial, model, alas] = [buatPancaran(alat), buatAtap(), buatPenala(), buatModel(alat, 'bentuk', 0), alasRak()]
  const keping = bungkus(batang(0.5, false))
  grup.add(pancar.grup, atap.grup, dial.grup, model.grup, alas, keping)
  const seret = latihSeret(alat, keping, RAK[1], 0.75, v3(DUDUK.x, DUDUK.y + 0.35, 0.6), () => latihan.beres())
  const ayun = latihAyun(alat, 'y', LUAS, 3, (y) => pancar.di(y), 0.8, () => latihan.beres())
  const F0 = 96
  const jarum = latihAyun(alat, 'x', 2.6, 4, (x) => dial.di(F0).add(v3(x, 0)), 0.75, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: KOTAK_ATAP,
    ganti() {
      seret.ulang()
      ayun.ulang()
      jarum.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      pancar.grup.visible = p === 'kepal'
      atap.grup.visible = alas.visible = p === 'cubit'
      dial.grup.visible = p === 'tunjuk'
      model.grup.visible = p in ARTI
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'kepal') {
        pancar.detak(ayun.kini, nyata)
        return pancar.label(ayun.kini)
      }
      if (p === 'cubit') {
        atap.detak(150, seret.terisi ? 1 : null, nyata, w, alat.still)
        return [...atap.label(150), ...(seret.terisi ? [] : [{ teks: 'Dudukan antena', di: v3(DUDUK.x, DUDUK.y + 0.35, 0.6), ke: [70, -40] as [number, number] }])]
      }
      if (p === 'tunjuk') {
        const f = F0 + (jarum.kini / LP) * (TALA.sampai - TALA.dari)
        dial.detak(f, w)
        return dial.label(f)
      }
      if (!model.grup.visible) return []
      const s = UBAH_LAMBDA[ARTI[p]]
      model.detak({ lihat: 'dua', ...(u > 0.35 ? s.ke : s.dari) }, nyata, w)
      model.grup.scale.y = p === 'dua' ? lerp(1, 1.4, u) : 1
      return model.label()
    },
    pegang: { kepal: ayun.pegang, cubit: seret.pegang, tunjuk: jarum.pegang },
  })
  return latihan.ruang
}
