import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, pipa, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { BESI } from '../../induksi-magnet/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { buatAdegan } from '../adegan.ts'
import { GELAP, balok, buatApi, buatGas, buatPengukur, buatTermo, suhuPartikel, type Wadah } from '../benda.ts'
import { KAYU, KETEL, TEKANAN, ruangIsi, tekananKetel } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const BATA = ['#d97a5e', '#c9664d']
/** Pusat tabung ketel, setengah lebar, dan jari-jarinya. */
const [XK, YK, LK, RK] = [-0.5, 0.9, 2.1, 1.25]
const [MULUT, X_TERMO] = [v3(XK, -2.35, 1.1), -4]
const UKUR = v3(3.25, 1.6, 0)
/** Awal dan akhir tiap kejadian di soal, untuk model gas di pelajaran. */
const KEJADIAN = [
  [{ T: 300, V: 4, n: 1 }, { T: 340, V: 4, n: 1 }],
  [{ T: 300, V: 2, n: 1 }, { T: 300, V: 4, n: 1 }],
  [{ T: 300, V: 4, n: 1 }, { T: 278, V: 4, n: 1 }],
  [{ T: 300, V: 4, n: 0.8 }, { T: 300, V: 4, n: 1.8 }],
  [{ T: 300, V: 5, n: 1 }, { T: 300, V: 2.5, n: 1 }],
]

/** Batang kayu bakar. */
const batangKayu = () => gambar([[cakram(0.3, 1.5).rotateZ(Math.PI / 2), '#a8683f'], ...[-0.76, 0.76].map((x): Bagian => [cakram(0.23, 0.05).rotateZ(Math.PI / 2).translate(x, 0, 0), '#f0cd97']), [bola(0.13, 0.2, 0.26, 0.1), '#8c5330']])

function buatKetel(alat: Alat) {
  const grup = new THREE.Group()
  const kaca = new THREE.Mesh(new THREE.CapsuleGeometry(RK + 0.06, LK * 2 - RK * 2 + 0.9, 14, 40).rotateZ(Math.PI / 2).translate(XK, YK, 0), selaput('#e8f4ff', 0.88, 0.16))
  kaca.renderOrder = 2
  const bata: Bagian[] = []
  for (let b = 0; b < 5; b++)
    for (let k = 0; k < 5; k++) {
      const x = XK - 2.2 + k * 1.1 + (b % 2 ? 0.28 : -0.28)
      if (Math.abs(x - XK) < 1.35 && b < 4) continue
      bata.push([balok(1, 0.44, 1.7, x, -3.25 + b * 0.5, 0, 0.09), BATA[(b + k) % 2]])
    }
  const api = buatApi(0.75, 3)
  api.grup.position.set(XK, -3.2, 0.5)
  const kayu = Array.from({ length: KAYU }, (_, i) => {
    const m = batangKayu()
    m.position.set(XK + [-0.35, 0.4, 0][i], -3.15 + [0, 0, 0.42][i], 0.5)
    m.rotation.z = [0.08, -0.1, 0.05][i]
    grup.add(m)
    return m
  })
  const gas = buatGas(56, undefined, 0.12)
  gas.mesh.position.set(XK, YK, 0)
  const ukur = buatPengukur(1.08, 300)
  ukur.grup.position.copy(UKUR)
  // Penanda 200 kPa di tepi pengukurnya.
  const a = (225 - 270 * (200 / 300)) * (Math.PI / 180)
  const tanda = gambar([[new THREE.ConeGeometry(0.17, 0.34, 3).rotateZ(a + Math.PI / 2).translate(UKUR.x + Math.cos(a) * 1.3, UKUR.y + Math.sin(a) * 1.3, 0.15), '#2fbf8f']])
  const termo = buatTermo(4.3, KETEL.awal, KETEL.maks, 100)
  termo.grup.position.set(X_TERMO, -2, 0)
  const kenop = gambar([[new THREE.TorusGeometry(0.42, 0.15, 12, 36), KUNING], [balok(0.7, 0.2, 0.2, -0.72, 0, 0), KUNING]])
  // Katup utama dan pipa menuju silinder.
  const X_KATUP = 2.85
  const roda = gambar([[new THREE.TorusGeometry(0.52, 0.12, 10, 36), MERAH], ...[0, 1].map((i): Bagian => [balok(1, 0.13, 0.1).rotateZ((i * Math.PI) / 2), MERAH]), [cakram(0.15, 0.3).rotateX(Math.PI / 2), GELAP]])
  roda.position.set(X_KATUP, -1.05, 0.6)
  const pengaman = gambar([[cakram(0.34, 0.24), MERAH], [cakram(0.12, 0.6).translate(0, 0.3, 0), MERAH]])
  const NS = 14
  const semprot = buatBanyak([[new THREE.SphereGeometry(0.22, 14, 10), '#ffffff']], NS)
  const alir = buatBanyak([[new THREE.SphereGeometry(0.12, 12, 9), '#ffb35c']], NS)
  grup.add(
    gambar([
      ...bata,
      [balok(5.8, 0.3, 2.2, XK, -3.65), '#a5523d'], [balok(5.4, 0.34, 1.9, XK, -0.72), '#a5523d'], [new THREE.TorusGeometry(1.42, 0.17, 10, 40, Math.PI).scale(1, 0.9, 1).translate(XK, -2.75, 0.85), '#8c4534'],
      ...[-1.55, 1.55].map((x): Bagian => [new THREE.TorusGeometry(RK + 0.08, 0.1, 10, 48).rotateY(Math.PI / 2).translate(XK + x, YK, 0), GELAP]),
      [cakram(0.3, 0.7).translate(XK - 1, YK + RK + 0.3, 0), BESI], [cakram(0.24, 0.4).translate(UKUR.x, UKUR.y - 1.2, 0), BESI],
      [pipa([v3(XK + LK + 0.2, YK, 0), v3(2.5, YK - 0.3, 0), v3(X_KATUP, 0, 0), v3(UKUR.x, 0.3, 0), v3(UKUR.x, 0.6, 0)], 0.13, 40, 10), BESI],
      [pipa([v3(X_KATUP - 0.02, 0.1, 0), v3(X_KATUP, -0.6, 0), v3(X_KATUP, -1.6, 0), v3(3.3, -2.2, 0), v3(4.8, -2.3, 0)], 0.2, 40, 10), BESI], [bola(0.38, X_KATUP, -1.05, 0.1), GELAP],
    ]),
    kaca, api.grup, gas.mesh, ukur.grup, tanda, termo.grup, kenop, roda, pengaman, semprot, alir,
  )
  const wadah: Wadah = { x: [-LK + 0.2, LK - 0.2], y: [-RK * 0.82, RK * 0.82], z: [-RK * 0.6, RK * 0.6] }
  const p = v3(0, 0)
  const yT = (T: number) => -2 + termo.y(T)
  return {
    grup,
    kenop,
    Ty: (y: number) => KETEL.awal + clamp((y + 2) / 4.3, 0, 1) * (KETEL.maks - KETEL.awal),
    yT,
    /** `isi`: banyak kayu. `lepas`: katup pengamannya terbuka. `buka`: katup utamanya. */
    detak(T: number, isi: number, lepas: number, buka: number, nyata: number, waktu: number) {
      kayu.forEach((m, i) => (m.visible = i < isi))
      api.nyala(isi ? (isi / KAYU) * lerp(0.75, 2, clamp((T - KETEL.awal) / 400, 0, 1)) : 0, waktu)
      gas.jalan(alat.still ? 0 : nyata, 1.7 * Math.sqrt(T / 300), wadah)
      gas.warnai((i) => suhuPartikel(T, gas.isi[i].laju))
      termo.baca(T)
      ukur.baca(tekananKetel(T) * (1 - buka * 0.25), waktu)
      kenop.position.set(X_TERMO, yT(T), 0.25)
      roda.rotation.z = -buka * Math.PI * 1.5
      pengaman.position.set(XK - 1, YK + RK + 0.72 + lepas * 0.3, 0)
      for (let i = 0; i < NS; i++) {
        const u = (waktu * 1.6 + i / NS) % 1
        p.set(XK - 1 + Math.sin(i * 2.1) * u * 0.8, YK + RK + 0.9 + u * 1.5, Math.cos(i * 2.1) * u * 0.5)
        taruh(semprot, i, p, lepas * (0.4 + u) * Math.min(1, (1 - u) * 4))
        const v = (waktu * 0.8 + i / NS) % 1
        if (v < 0.5) p.set(X_KATUP, lerp(-0.2, -2.1, v * 2), 0.32)
        else p.set(lerp(X_KATUP + 0.2, 4.7, v * 2 - 1), -2.28, 0.32)
        taruh(alir, i, p, buka)
      }
    },
  }
}

const [TUNGKU, GAS] = [0, 22]
const KOTAK: Record<number, Kotak> = { [TUNGKU]: [9.7, 8, 0.1, -0.15], [GAS]: [7.9, 6.9, GAS, -0.1] }
const RUMAH = [v3(2.1, -3.2, 1.2), v3(3.9, -3.2, 1.1), v3(3, -2.72, 0.9)]

export function ruangKetel(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [ketel, gas] = [buatKetel(alat), buatAdegan('gas')]
  gas.grup.position.x = GAS
  const batang = RUMAH.map((rumah) => ({ m: bungkus(batangKayu()), rumah }))
  const seret = buatSeret(alat, batang, 0.8, () => [{ id: 0, di: MULUT }], () => {
    alat.tindak('kayu')
  })
  grup.add(ketel.grup, gas.grup, ...batang.map((b) => b.m))
  const panggung = buatPanggung(alat, KOTAK, TUNGKU)
  let [T, tujuT, isi, lepas, buka, bukaTuju, diam] = [300, 300, 0, 0, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let pegang: number | null = null
  let [mulai, oto, lewat] = [true, false, false]
  const mengatur = () => langkah === 'suhu' && !tunggu && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('ketel'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? TEKANAN.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      isi = ke > 0 ? KAYU : sudah
      if (mulai && !ke) for (let i = 0; i < sudah; i++) Object.assign(seret.isi[i], { habis: true })
      bukaTuju = ke > 2 ? 1 : 0
      if (l?.id === langkah) return
      if (!mulai) tunggu = { kayu: 0.9, suhu: 1.4, klep: 1.4 }[langkah] ?? 0
      langkah = l?.id ?? ''
      if (ke > 1) tujuT = 600
      if (mulai) [T, buka] = [tujuT, bukaTuju]
      panggung.ke(ke > 2 ? GAS : TUNGKU)
      ;[pegang, oto, mulai] = [null, false, false]
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.8) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)

      if (mengatur()) {
        if ((oto || dorong > 0) && pegang === null) tujuT = tujuT < 600 ? Math.min(600, tujuT + nyata * 130) : Math.max(600, tujuT - nyata * 130)
        const pas = T >= KETEL.dari && T <= KETEL.sampai
        diam = pas ? diam + nyata : Math.max(0, diam - nyata * 2)
        if (T > KETEL.lepas && !lewat) {
          lewat = true
          alat.tindak('lewat')
        } else if (T < KETEL.sampai) lewat = false
        if (diam > 1.4) alat.tindak('suhu')
      }
      // Ketelnya besar, jadi suhunya menyusul tuasnya dengan sedikit terlambat.
      T = alat.still ? tujuT : damp(T, tujuT, 7, nyata)
      lepas = damp(lepas, T > KETEL.lepas ? 1 : 0, 9, nyata)
      buka = alat.still ? bukaTuju : damp(buka, bukaTuju, 8, nyata)
      ketel.grup.visible = panggung.tampak(TUNGKU)
      if (langkah === 'kayu') seret.detak(nyata, waktu)
      batang.forEach(({ m }, i) => (m.visible = ketel.grup.visible && langkah === 'kayu' && !seret.isi[i].habis))
      if (ketel.grup.visible) ketel.detak(T, isi, lepas, buka, nyata, alat.still ? 0 : waktu)

      gas.grup.visible = panggung.tampak(GAS)
      if (gas.grup.visible) {
        const [a, b] = KEJADIAN[jawab ? jawab.ke : Math.min(hitung, KEJADIAN.length - 1)]
        const u = jawab ? lunak(clamp(jawab.u * 1.9 - 0.1, 0, 1)) : 0
        taruhAdegan(alat, gas, { T: lerp(a.T, b.T, u), V: lerp(a.V, b.V, u), n: lerp(a.n, b.n, u) }, nyata, waktu)
        gas.grup.position.x = GAS + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === GAS) label.push(...gas.label.map((l) => ({ ...l, di: l.di.clone().add(gas.grup.position) })))
      else {
        if (langkah === 'kayu') label.push(seret.pegang ? { teks: 'Lepaskan di sini', di: MULUT.clone(), ke: [0, -70] } : { teks: 'Mulut tungku', di: MULUT.clone(), ke: [-30, 74] })
        else label.push({ teks: `${Math.round(T)} K`, di: v3(X_TERMO + 0.4, ketel.yT(T), 0.3), ke: [58, 0] })
        label.push({ teks: `${Math.round(tekananKetel(T) * (1 - buka * 0.25))} kPa`, di: v3(UKUR.x, UKUR.y - 1, 0.3), ke: [40, 40] })
        if (lepas > 0.5) label.push({ teks: 'Katup pengaman', di: v3(XK - 0.7, YK + RK + 1, 0.3), ke: [86, -20] })
        if (langkah === 'klep') label.push({ teks: 'Katup utama', di: v3(2.4, -1.2, 0.7), ke: [-50, 54] })
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu) return null
        if (langkah === 'kayu') return seret.bidik()
        return mengatur() ? { di: v3(X_TERMO, ketel.yT(T), 0.2), r: 0.7, kena: pegang !== null } : null
      },
      tekan(p) {
        if (langkah === 'kayu') seret.tekan(p)
        else if (mengatur()) ((oto = false), (pegang = alat.keBidang(p).y - ketel.yT(T)))
      },
      gerak(p) {
        seret.gerak(p)
        if (pegang !== null && mengatur()) tujuT = ketel.Ty(alat.keBidang(p).y - pegang)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        pegang = null
      },
      alirkan: (u) => void (langkah === 'klep' && (bukaTuju = u)),
      bantu() {
        if (langkah === 'kayu') seret.bantu()
        else oto = mengatur()
      },
      maju: () => clamp((T - KETEL.awal) / (KETEL.dari - KETEL.awal), 0, 1) * 0.5 * Number(T <= KETEL.sampai) + clamp(diam / 1.4, 0, 1) * 0.5,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.3, 3.4]
export function latihanKetel(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [ketel, gas] = [buatKetel(alat), buatAdegan('gas')]
  let [tempuh, terisi] = [0, false]
  const kayu = bungkus(batangKayu())
  const seret = buatSeret(alat, [{ m: kayu, rumah: RUMAH[0] }], 0.8, () => [{ id: 0, di: MULUT }], () => {
    terisi = true
    latihan.beres()
  })
  const tuas = buatAyunan(alat, 'y', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  grup.add(ketel.grup, gas.grup, kayu)
  // Selama latihan, suhunya dijaga di bawah batas katup pengaman.
  const T = () => 470 + (tuas.kini / LUAS) * 140
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.7, 8, 0.1, -0.15],
    ganti() {
      ;[tempuh, terisi] = [0, false]
      seret.ulang()
      tuas.lepas()
    },
    detak(p, u, nyata, waktu) {
      const turun = p === 'kepal'
      gas.grup.visible = turun
      ketel.grup.visible = !turun
      kayu.visible = p === 'cubit' && !seret.isi[0].habis
      if (turun) {
        taruhAdegan(alat, gas, { T: 300, V: lerp(2.5, 4.6, u), n: 1 }, nyata, waktu)
        return gas.label
      }
      if (p === 'cubit') seret.detak(nyata, waktu)
      const t = p === 'telapak' ? T() : p === 'dua' ? 600 : 300
      ketel.detak(t, p === 'cubit' ? Number(terisi) : KAYU, 0, p === 'dua' ? u : 0, nyata, alat.still ? 0 : waktu)
      if (p === 'cubit') return [{ teks: 'Mulut tungku', di: MULUT.clone(), ke: [-30, 74] }]
      return p === 'dua' ? [{ teks: 'Katup utama', di: v3(2.4, -1.2, 0.7), ke: [-50, 54] }] : [{ teks: `${Math.round(tekananKetel(t))} kPa`, di: v3(UKUR.x, UKUR.y - 1, 0.3), ke: [40, 40] }]
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      telapak: {
        bidik: () => ({ di: v3(X_TERMO, ketel.yT(T()), 0.2), r: 0.7, kena: tuas.dipegang }),
        tekan: tuas.tekan,
        gerak: tuas.gerak,
        lepas: tuas.lepas,
        maju: () => clamp(tempuh / JAUH, 0, 1),
        bantu() {
          tempuh = JAUH
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
