import * as THREE from 'three'
import { BIRU, KUNING, MERAH, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { BESI } from '../../induksi-magnet/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang, Titik } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { buatAdegan } from '../adegan.ts'
import { GELAP, JINGGA, balok, buatApi, buatEnergi, buatGas, buatPapan, suhuPartikel, type Wadah } from '../benda.ts'
import { AWAL } from '../hitung.ts'
import { DORONG, KIRIM, PROSES, TUJUAN, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const baring = (r: number, p: number, x: number, y = 0, z = 0) => cakram(r, p).rotateZ(Math.PI / 2).translate(x, y, z)

/** Silinder mendatar dari `x0`. Pistonnya didorong ke kanan, dan `ujung` adalah batas kanannya. */
function buatMendatar(x0: number, ujung: number, r: number, batang: number) {
  const grup = new THREE.Group()
  const piston = gambar([[baring(r - 0.04, 0.34, 0.17), BESI], [baring(0.14, batang, 0.34 + batang / 2), '#dfe5f0'], [balok(0.3, 1.1, 0.5, 0.34 + batang, 0, 0, 0.1), KUNING]])
  const kaca = new THREE.Mesh(new THREE.BoxGeometry(ujung - x0, r * 2, r * 1.6).translate((x0 + ujung) / 2, 0, 0), datar('#ffffff', 0.12))
  kaca.renderOrder = 2
  grup.add(gambar([[balok(0.28, r * 2 + 0.5, r * 1.7, x0 - 0.14, 0), BESI], [balok(ujung - x0 + 0.2, 0.24, r * 1.7, (x0 + ujung) / 2, -r - 0.12), BESI], [balok(ujung - x0 + 0.2, 0.24, r * 1.7, (x0 + ujung) / 2, r + 0.12), BESI]]), piston, kaca)
  return { grup, piston, wadah: (x: number): Wadah => ({ x: [x0, x], y: [-r, r], z: [-r * 0.7, r * 0.7] }) }
}

// ================================================================ Meja pembagian energi
const [XA, R1] = [-3.9, 1.35]
/** Letak piston saat awal dan saat sudah terdorong 100 J. */
const [DIAM, MAJU] = [0.35, 1.25]
const Y1 = 0.75
const TEMPAT = [v3(-2.1, Y1 + 0.45, 1.25), v3(3.35, -2.15, 0.9)]
const [LUAR, GASNYA] = [v3(-2.1, -2.35, 1.2), v3(-0.55, Y1 - 0.7, 1.25)]
function buatMeja(alat: Alat) {
  const grup = new THREE.Group()
  const sil = buatMendatar(XA, 1.75, R1, 1.9)
  sil.grup.position.y = Y1
  const gas = buatGas(34, undefined, 0.12)
  gas.mesh.position.y = Y1
  const isi = Array.from({ length: 5 }, (_, i) => {
    const b = buatEnergi(KUNING, 0.6)
    b.position.set(XA + 0.42 + (i % 4) * 0.66, Y1 - R1 + 0.34 + Math.floor(i / 4) * 0.64, 0.85)
    grup.add(b)
    return b
  })
  const jadi = Array.from({ length: 2 }, (_, i) => {
    const b = buatEnergi('#7cc4ff', 0.6)
    b.position.set(2.75 + i * 0.78, -2.55, 0.5)
    grup.add(b)
    return b
  })
  const gembok = gambar([[balok(0.9, 0.7, 0.5, 0, 0, 0, 0.12), KUNING], [new THREE.TorusGeometry(0.28, 0.09, 10, 28, Math.PI).translate(0, 0.35, 0), GELAP], [cakram(0.1, 0.1).rotateX(Math.PI / 2).translate(0, 0.02, 0.27), GELAP]])
  gembok.position.set(1.35, Y1 + R1 + 0.72, 0.4)
  const bak = new THREE.Mesh(new THREE.BoxGeometry(5.9, 1.9, 2.8).translate(-1.05, Y1 - 0.95, 0), datar(BIRU, 0.34))
  bak.renderOrder = 3
  const selimut = gambar(Array.from({ length: 9 }, (_, i): Bagian => [balok(0.6, 0.42, 2.7, XA + 0.3 + i * 0.64, Y1 + R1 + 0.42, 0, 0.18), i % 2 ? '#f3d9b1' : '#e9c48f']).concat(Array.from({ length: 9 }, (_, i): Bagian => [balok(0.6, 0.42, 2.7, XA + 0.3 + i * 0.64, Y1 - R1 - 0.42, 0, 0.18), i % 2 ? '#e9c48f' : '#f3d9b1'])))
  const api = buatApi(0.6, 3)
  api.grup.position.set(-2.1, -3.7, 0.4)
  api.grup.scale.setScalar(0.85)
  // Talam untuk usaha yang sudah dikerjakan piston.
  grup.add(sil.grup, gas.mesh, gembok, bak, selimut, api.grup, gambar([[balok(2.3, 0.26, 1.4, 3.15, -3, 0.3, 0.1), GELAP], ...[2.05, 4.25].map((x): Bagian => [balok(0.16, 0.9, 1.4, x, -2.7, 0.3, 0.06), GELAP])]))
  return {
    grup,
    /** `n`: putaran ke berapa. `u`: sejauh mana baloknya sudah bekerja. `dalam` dan `usaha`: banyaknya balok di kedua tempat. */
    detak(n: number, u: number, dalam: number, usaha: number, nyata: number, waktu: number) {
      const k = KIRIM[clamp(n, 0, KIRIM.length - 1)].proses
      const x = k === 'isokhor' ? DIAM : lerp(DIAM, MAJU, u)
      sil.piston.position.x = x
      const T = k === 'isoterm' ? 300 : k === 'isokhor' ? lerp(300, 520, u) : lerp(420, 230, u)
      gas.jalan(alat.still ? 0 : nyata, 1.6 * Math.sqrt(T / 300), sil.wadah(x))
      gas.warnai((i) => suhuPartikel(T, gas.isi[i].laju))
      isi.forEach((b, i) => b.scale.setScalar(clamp(dalam - i, 0.001, 1)))
      jadi.forEach((b, i) => b.scale.setScalar(clamp(usaha - i, 0.001, 1)))
      gembok.visible = k === 'isokhor'
      bak.visible = k === 'isoterm'
      selimut.visible = k === 'adiabat'
      api.nyala(k === 'adiabat' ? 0 : 1.1, waktu)
    },
  }
}
type Meja = ReturnType<typeof buatMeja>
const syarat = (n: number): Label => [{ teks: 'Piston dikunci', di: v3(1.35, Y1 + R1 + 1, 0.4), ke: [62, -14] as [number, number] }, { teks: 'Suhu dijaga 300 K', di: v3(1.6, Y1 - 0.7, 1.3), ke: [84, 18] as [number, number] }, { teks: 'Dibungkus rapat', di: v3(0.9, Y1 + R1 + 0.55, 1), ke: [70, -26] as [number, number] }][clamp(n, 0, 2)]
const DUA_TEMPAT: Label[] = [{ teks: 'Energi dalam', di: v3(-2.6, Y1 + R1 + 0.2, 0.6), ke: [-40, -50] }, { teks: 'Usaha piston', di: v3(3.2, -2.1, 0.6), ke: [0, -40] }]

// ================================================================ Piston dan grafiknya, sumbu volumenya sejajar
function buatGrafik(alat: Alat) {
  const grup = new THREE.Group()
  const papan = buatPapan(8.6, 3.7, [5, 150])
  papan.grup.position.set(0, -1.75, 0)
  const x0 = papan.di(0, 0).x
  const S = (papan.di(5, 0).x - x0) / 5
  const sil = buatMendatar(x0, x0 + 4.45 * S, 1.02, 0.7)
  sil.grup.position.y = 2
  const gas = buatGas(44, undefined, 0.115)
  gas.mesh.position.y = 2
  const api = buatApi(0.7, 5)
  api.grup.position.set(x0 + S, 0.18, 0.5)
  api.grup.scale.setScalar(0.52)
  const tali = gambar([[balok(0.045, 1, 0.045, 0, 0.5, 0, 0.02), MERAH]])
  grup.add(papan.grup, sil.grup, gas.mesh, api.grup, tali)
  return {
    grup,
    x: (V: number) => x0 + V * S,
    V: (x: number) => (x - x0) / S,
    detak(V: number, nyata: number, waktu: number) {
      const T = (AWAL.T * V) / AWAL.V
      sil.piston.position.x = x0 + V * S
      gas.jalan(alat.still ? 0 : nyata, 1.6 * Math.sqrt(T / 300), sil.wadah(x0 + V * S))
      gas.warnai((i) => suhuPartikel(T, gas.isi[i].laju))
      api.nyala(1, waktu)
      // Garis tegak dari piston ke titiknya di grafik.
      const y = papan.di(0, DORONG.P).y - 1.75
      tali.position.set(x0 + V * S, y, 0.22)
      tali.scale.y = 0.98 - y
      papan.lukis(V.toFixed(2), (g) => {
        ;[1, 2, 3, 4].forEach((v) => g.tulis(`${v} L`, g.X(v), g.Y(0) + 29, 40, 'center'))
        g.tulis('100 kPa', g.X(0) + 16, g.Y(DORONG.P) - 32, 40)
        g.garis([[0, DORONG.P], [5, DORONG.P]], '#c9c4e2', 5, [4, 15])
        if (V > DORONG.dari + 0.01) {
          g.isi([[DORONG.dari, 0], [DORONG.dari, DORONG.P], [V, DORONG.P], [V, 0]], '#ffe08a')
          g.garis([[DORONG.dari, DORONG.P], [V, DORONG.P]], '#e8590c', 12)
          if (V > 2.7) g.tulis(`${Math.round(DORONG.P * (V - DORONG.dari))} J`, g.X((DORONG.dari + V) / 2), g.Y(48), 56, 'center')
        }
        g.titik(V, DORONG.P, 16)
      })
    },
  }
}

const [MEJA, GRAFIK, KENALI] = [0, 22, 44]
const KOTAK: Record<number, Kotak> = { [MEJA]: [9.6, 8.1, 0.15, -0.25], [GRAFIK]: [9.6, 7.8, GRAFIK, -0.2], [KENALI]: [8.7, 6.6, KENALI, -0.1] }

export function ruangSilinder(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [meja, grafik, kenali]: [Meja, ReturnType<typeof buatGrafik>, ReturnType<typeof buatAdegan>] = [buatMeja(alat), buatGrafik(alat), buatAdegan('proses')]
  grafik.grup.position.x = GRAFIK
  kenali.grup.position.x = KENALI
  const kirim = bungkus(buatEnergi(JINGGA, 0.74))
  const tabung = bungkus(buatEnergi(KUNING, 0.74))
  const rumah = LUAR.clone()
  const wadah = new THREE.Group()
  wadah.add(kirim, tabung)
  let pilih: number | null = null
  const semua = TEMPAT.map((di, id) => ({ id, di }))
  const seret = buatSeret(alat, [{ m: wadah, rumah }], 0.7, () => (pilih === null ? semua : [semua[pilih]]), (_, tempat) => {
    pilih = null
    const lama = n
    alat.tindak(TUJUAN[tempat].aksi)
    // Balok yang keliru kembali ke tempatnya. Yang tepat diganti balok berikutnya.
    seret.kembali(0, n !== lama)
  })
  grup.add(meja.grup, grafik.grup, kenali.grup, wadah)
  const panggung = buatPanggung(alat, KOTAK, MEJA)
  let [n, dalam, usaha, kerja, V, tujuV] = [0, 3, 0, 0, DORONG.dari as number, DORONG.dari as number]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let pegang: number | null = null
  let [mulai, oto] = [true, false]
  const memilih = () => langkah === 'kirim' && !tunggu
  const menarik = () => langkah === 'dorong' && !tunggu && !panggung.pindah()
  /** Balok di kedua tempat sesudah `k` kiriman. */
  const isi = (k: number) => {
    let [d, w] = [3, 0]
    for (const x of KIRIM.slice(0, k)) {
      if (x.ke === 'dalam') d++
      else w++
      if (x.proses === 'adiabat') d--
    }
    return [d, w]
  }

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('silinder'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 2 ? PROSES.length : ke === 2 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      const baru = ke > 0 ? KIRIM.length : sudah
      if (baru > n && !mulai) {
        kerja = 0
        tunggu = 2.4
      }
      n = baru
      rumah.copy(n === 2 ? GASNYA : LUAR)
      if (l?.id === langkah) return
      if (langkah === 'dorong') tunggu = 1.6
      langkah = l?.id ?? ''
      if (ke > 1) tujuV = DORONG.ke
      if (mulai) {
        V = tujuV
        ;[dalam, usaha] = isi(n)
      }
      panggung.ke(ke > 1 ? KENALI : ke > 0 ? GRAFIK : MEJA)
      ;[pegang, oto, mulai] = [null, false, false]
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 3) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const w = alat.still ? 0 : waktu

      meja.grup.visible = panggung.tampak(MEJA)
      // Selama menunggu, silinder yang baru diisi masih bekerja di meja.
      const bekerja = n > 0 && (tunggu > 0 || langkah !== 'kirim')
      if (bekerja) kerja = Math.min(1, kerja + nyata / 1.5)
      if (meja.grup.visible) {
        const [d, k] = isi(n)
        dalam = damp(dalam, d, 7, nyata)
        usaha = damp(usaha, k, 7, nyata)
        // Di putaran ketiga, balok yang diseret diambil dari dalam gasnya.
        meja.detak(bekerja ? n - 1 : n, bekerja ? lunak(kerja) : 0, langkah === 'kirim' && n === 2 && !tunggu ? dalam - 1 : dalam, usaha, nyata, w)
        meja.grup.position.x = goyang && !alat.still && langkah === 'kirim' ? Math.sin(goyang * 26) * goyang * 0.06 : 0
      }
      if (memilih()) seret.detak(nyata, waktu)
      wadah.visible = memilih() && !seret.isi[0].habis
      kirim.visible = n < 2
      tabung.visible = n === 2

      if (menarik() && (oto || dorong > 0) && pegang === null) tujuV = Math.min(DORONG.ke, tujuV + nyata * 0.85)
      V = alat.still ? tujuV : damp(V, tujuV, 14, nyata)
      if (menarik() && V > DORONG.ke - 0.02) {
        V = tujuV = DORONG.ke
        pegang = null
        alat.tindak('dorong')
      }
      grafik.grup.visible = panggung.tampak(GRAFIK)
      if (grafik.grup.visible) grafik.detak(V, nyata, w)

      kenali.grup.visible = panggung.tampak(KENALI)
      if (kenali.grup.visible) {
        taruhAdegan(alat, kenali, { p: jawab ? PROSES[jawab.ke].aksi : 'isobar', polos: jawab ? 0 : 1, t: jawab ? lunak(Math.min(1, jawab.u * 1.6)) * 2 : 0 }, nyata, waktu)
        kenali.grup.position.x = KENALI + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === KENALI) {
        label.push(...kenali.label.map((l) => ({ ...l, di: l.di.clone().add(kenali.grup.position) })))
      } else if (panggung.kini === GRAFIK) {
        label.push({ teks: `${V.toFixed(1).replace('.', ',')} liter`, di: v3(GRAFIK + grafik.x(V), 3, 0.4), ke: [0, -44] })
        if (V > 3.95) label.push({ teks: 'Luasnya usaha', di: v3(GRAFIK + grafik.x(3), -2, 0.3), ke: [-150, 10] })
      } else {
        label.push(...DUA_TEMPAT, syarat(bekerja ? n - 1 : n))
        if (memilih() && !seret.pegang) label.push({ teks: n === 2 ? 'Dari dalam gas' : 'Kalor dari api', di: rumah.clone(), ke: n === 2 ? [74, 60] : [-96, 0] })
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu) return null
        // Memilih tempatnya adalah tugas siswa, jadi yang ditandai hanya baloknya.
        if (memilih()) return seret.pegang ? seret.bidik() : { di: rumah, r: 0.8, kena: false }
        return menarik() ? { di: v3(GRAFIK + grafik.x(V) + 1.04, 2, 0.4), r: 0.75, kena: pegang !== null } : null
      },
      tekan(p) {
        if (memilih()) {
          // Tempatnya sendiri juga bisa diketuk.
          const ke = ketuk(alat, p)
          if (ke !== null) {
            pilih = ke
            seret.bantu(0)
          } else seret.tekan(p)
        } else if (menarik()) ((oto = false), (pegang = alat.keBidang(p).x - grafik.x(V)))
      },
      gerak(p) {
        seret.gerak(p)
        if (pegang !== null && menarik()) tujuV = clamp(grafik.V(alat.keBidang(p).x - pegang), DORONG.dari, DORONG.ke)
      },
      lepas(p) {
        // Diketuk saja belum memilih apa pun, karena ada dua tempat.
        seret.lepas(p, false)
        pegang = null
      },
      alirkan() {},
      bantu(aksi) {
        if (memilih()) {
          const i = TUJUAN.findIndex((t) => t.aksi === aksi)
          pilih = i < 0 ? TUJUAN.findIndex((t) => t.aksi === KIRIM[n].ke) : i
          seret.bantu(0)
        } else oto = menarik()
      },
      maju: () => (V - DORONG.dari) / (DORONG.ke - DORONG.dari),
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}
/** Tempat yang diketuk, atau null. Balok yang sedang di atasnya tetap bisa diambil. */
const ketuk = (alat: Alat, p: Titik) => {
  const jauh = (v: THREE.Vector3) => {
    const q = alat.keLayar(v)
    return Math.hypot(q.x - p.x, q.y - p.y)
  }
  return jauh(TEMPAT[1]) < 60 ? 1 : jauh(TEMPAT[0]) < 34 ? 0 : null
}

// ================================================================ Latihan
const [LUAS, JAUH] = [0.95, 2.8]
export function latihanSilinder(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [meja, grafik, kenali] = [buatMeja(alat), buatGrafik(alat), buatAdegan('proses')]
  let [tempuh, terisi] = [0, 0]
  const kirim = bungkus(buatEnergi(JINGGA, 0.74))
  const seret = buatSeret(alat, [{ m: kirim, rumah: LUAR }], 0.7, () => [{ id: 0, di: TEMPAT[0] }], () => {
    terisi = 1
    latihan.beres()
  })
  const batang = buatAyunan(alat, 'x', LUAS * grafik.x(1) - LUAS * grafik.x(0), (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  const V = () => 3 + batang.kini / (grafik.x(1) - grafik.x(0))
  grup.add(meja.grup, grafik.grup, kenali.grup, kirim)
  const NAMA: Record<string, 'isobar' | 'isokhor' | 'isoterm'> = { tunjuk: 'isobar', dua: 'isokhor', telapak: 'isoterm' }
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.6, 8, 0.05, -0.2],
    ganti() {
      ;[tempuh, terisi] = [0, 0]
      seret.ulang()
      batang.lepas()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      meja.grup.visible = p === 'cubit'
      grafik.grup.visible = p === 'kepal'
      kenali.grup.visible = p in NAMA
      kirim.visible = p === 'cubit' && !seret.isi[0].habis
      if (p in NAMA) {
        taruhAdegan(alat, kenali, { p: NAMA[p], t: u * 1.4 }, nyata, waktu)
        return u > 0.05 ? kenali.label : []
      }
      if (p === 'kepal') {
        grafik.detak(V(), nyata, w)
        return [{ teks: `${V().toFixed(1).replace('.', ',')} liter`, di: v3(grafik.x(V()), 3, 0.4), ke: [0, -44] }]
      }
      seret.detak(nyata, waktu)
      meja.detak(0, terisi, 3 + terisi, 0, nyata, w)
      return [DUA_TEMPAT[0]]
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: v3(grafik.x(V()) + 1.04, 2, 0.4), r: 0.75, kena: batang.dipegang }),
        tekan: batang.tekan,
        gerak: batang.gerak,
        lepas: batang.lepas,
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
