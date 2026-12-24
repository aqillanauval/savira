import * as THREE from 'three'
import { KUNING, buatBohlam, datar } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, v3, type Bagian } from '../../scenes/tinta.ts'
import { Tali } from '../../scenes/tali.ts'
import { buatBanyak } from '../bentuk-molekul/benda.ts'
import { tulis } from '../kendali.tsx'
import { UNGU, buatMobil, buatMuatan, buatOrang, buatPanah } from '../medan-listrik/benda.ts'
import { buatKejar, papan } from '../metabolisme/adegan.ts'
import { taruh } from '../metabolisme/benda.ts'
import { rangkaAdegan } from '../rangka.ts'
import { buatSelMerah, naik } from '../sintesis-protein/benda.ts'
import { buatJam } from '../termodinamika/benda.ts'
import { ARAH, BESI, GELAP, KERTAS, LISTRIK, TEMBAGA, acak, balok, bentukPercik, buatAtom, buatBakteri, buatBerkas, buatCangkir, buatFilter, buatGelombang, buatInti, buatKapal, buatLaut, buatMenara, buatMikrofon, buatPercik, buatRadio, buatSinar, buatUkur, buatVirus, lonceng } from './benda.ts'
import { BAHAN, SPEKTRUM, lambda, malus, sebar, waktuGema, type Bahan, type Jenis } from './hitung.ts'

const { clamp, lerp, degToRad } = THREE.MathUtils
const TAU = Math.PI * 2

// ================================================================ 1. Muatan yang bergetar
const LANGKAH = 1 / 60
/** Riwayat letak muatan. Medan di jarak `r` baru tahu letak muatannya pada saat `r / laju` yang lalu. */
function buatRiwayat(n: number) {
  const isi = new Float32Array(n)
  let [kepala, sisa] = [0, 0]
  return {
    maju(dt: number, y: () => number) {
      sisa += dt
      while (sisa >= LANGKAH) {
        sisa -= LANGKAH
        kepala = (kepala + 1) % n
        isi[kepala] = y()
      }
    },
    penuhi(y: (lalu: number) => number) {
      for (let i = 0; i < n; i++) isi[(kepala - i + n) % n] = y(i * LANGKAH)
    },
    baca(lalu: number) {
      const i = clamp(lalu / LANGKAH, 0, n - 2)
      const a = Math.floor(i)
      return lerp(isi[(kepala - a + n) % n], isi[(kepala - a - 1 + n) % n], i - a)
    },
  }
}
export const LAJU_MEDAN = 2.3
/** Muatan dengan garis medan yang lentur. `getar`: seberapa besar getarannya, dari 0 sampai 1. */
export function buatPemancar(panjang: number, n = 12, tebal = 0.032) {
  const grup = new THREE.Group()
  const muatan = buatMuatan(0.36)
  muatan.atur(-1)
  const garis = Array.from({ length: n }, () => new Tali(58, 6))
  grup.add(muatan.grup, ...garis.map((g) => g.mesh))
  const riwayat = buatRiwayat(240)
  const [tenang, guncang, w] = [new THREE.Color(UNGU), new THREE.Color(KUNING), new THREE.Color()]
  let [fasa, kuat] = [0, 0]
  const y = () => 0.4 * kuat * Math.sin(fasa)
  return {
    grup,
    muatan: muatan.grup,
    /** Letak muatan `lalu` detik yang lalu, dibagi simpangan terbesarnya. */
    tiba: (jarak: number) => riwayat.baca(jarak / LAJU_MEDAN) / 0.4,
    langsung(f: number, u: number) {
      kuat = u
      fasa = 0.9
      riwayat.penuhi((lalu) => 0.4 * u * Math.sin(fasa - lalu * f * 2.6))
    },
    /** `letak`: muatannya digerakkan tangan siswa, bukan bergetar sendiri. */
    detak(dt: number, f: number, getar: number, x = 0, besar = 1, letak?: number) {
      kuat = THREE.MathUtils.damp(kuat, getar, 5, dt)
      if (getar < 0.02 && kuat < 0.02) fasa = kuat = 0
      riwayat.maju(dt, () => {
        fasa += LANGKAH * f * 2.6
        return letak ?? y()
      })
      muatan.grup.position.set(x, riwayat.baca(0), 0)
      muatan.grup.scale.setScalar(besar)
      garis.forEach((g, i) => {
        const a = ((i + 0.5) / n) * TAU
        const [c, s] = [Math.cos(a), Math.sin(a)]
        g.mesh.visible = besar > 0.3
        if (!g.mesh.visible) return
        g.bentuk(
          (u, h) => {
            const r = 0.3 + u * (panjang - 0.3) * besar
            h.set(x + c * r, s * r + riwayat.baca(r / LAJU_MEDAN), 0)
          },
          (u) => tebal * (u > 0.94 ? Math.max(0.02, (1 - u) / 0.06) : 1),
          (u) => {
            const r = 0.3 + u * (panjang - 0.3)
            // Bagian yang tertekuk paling tajam berwarna kuning: di situlah gelombangnya.
            const lekuk = Math.abs(riwayat.baca(r / LAJU_MEDAN) - riwayat.baca((r + 0.12) / LAJU_MEDAN)) * 7
            return w.lerpColors(tenang, guncang, clamp(lekuk * Math.abs(c), 0, 1))
          },
        )
      })
    },
  }
}
function adeganLahir(): Adegan {
  const grup = new THREE.Group()
  const X = -1.3
  const pancar = buatPemancar(2.8)
  pancar.grup.position.x = X
  // Cincin Hertz: kawat dengan celah kecil di sisi kanan.
  const cincin = new THREE.Group()
  cincin.position.set(3.05, 0, 0)
  const R = 0.72
  const celah = 0.2
  cincin.add(
    gambar([
      [new THREE.TorusGeometry(R, 0.07, 10, 52, TAU - celah * 2).rotateZ(celah), TEMBAGA],
      ...[-1, 1].map((s): Bagian => [bola(0.13, Math.cos(celah) * R, s * Math.sin(celah) * R, 0), KUNING]),
      [cakram(0.06, 1.1).translate(0, -R - 0.55, 0), BESI],
      [cakram(0.42, 0.12).translate(0, -R - 1.1, 0), GELAP],
    ]),
  )
  const api = buatPercik(0.3)
  api.position.set(R, 0, 0.12)
  cincin.add(api)
  grup.add(pancar.grup, cincin)
  let [gerak, f] = ['diam', 1]
  let geser = 0
  const jam = buatJam()
  const jarak = cincin.position.x - X
  return rangkaAdegan([8.5, 6, 0], [0.04, -0.1], grup, 0, (_, waktu) => {
    const dt = jam(waktu)
    geser = gerak === 'tetap' ? (geser + dt * 0.34) % 2 : THREE.MathUtils.damp(geser, 1, 6, dt)
    // Dengan laju tetap, garis medannya ikut bergeser utuh. Di ujung lintasan muatannya mengecil lalu mulai lagi.
    const tepi = gerak === 'tetap' ? Math.min(1, geser * 5, (2 - geser) * 5) : 1
    pancar.detak(dt, f, +(gerak === 'getar'), (geser - 1) * 0.85, Math.max(0.02, tepi))
    const kuat = Math.abs(pancar.tiba(jarak - 0.7))
    api.visible = gerak === 'getar' && kuat > 0.45
    api.scale.setScalar(0.7 + kuat * 0.5)
    api.rotation.z = Math.round(waktu * 14) * 0.7
    const label: Label[] = [{ teks: 'Elektron', di: v3(X + pancar.muatan.position.x, pancar.muatan.position.y - 0.2, 0.3), ke: [-6, 70] }]
    label.push({ teks: api.visible || (gerak === 'getar' && kuat > 0.2) ? 'Celah memercik' : 'Cincin penerima', di: v3(3.05 + R * 0.1, R * 0.98, 0), ke: [-26, -50] })
    if (gerak === 'getar') label.push({ teks: 'Gelombang merambat', di: v3(X + 1.9, 0.35, 0), ke: [-20, -96] })
    return label
  }, (a, langsung) => {
    if (a.gerak !== undefined) gerak = String(a.gerak)
    if (a.f !== undefined) f = Number(a.f)
    if (langsung) {
      geser = 1
      pancar.langsung(f, +(gerak === 'getar'))
    }
  })
}

// ================================================================ 2. Bentuk gelombang
/** Panjang gelombang di udara untuk 100 MHz, dalam satuan adegan. Tiga meter digambar sepanjang ini. */
const LAMBDA1 = 3.7
function adeganBentuk(): Adegan {
  const grup = new THREE.Group()
  const L = 4.1
  const g = buatGelombang(46, 0.032, 190)
  const sumbu = gambar([[cakram(0.025, 2 * L + 0.5).rotateZ(Math.PI / 2), GELAP]])
  const arah = buatPanah(ARAH, 0.075)
  arah.atur(v3(L + 0.1, 0), v3(1, 0), 0.85)
  const balokBahan = new THREE.Mesh(new THREE.BoxGeometry(1, 3.5, 3.1), datar('#8fd0ff', 0.3))
  const rangka = new THREE.LineSegments(new THREE.EdgesGeometry(balokBahan.geometry), new THREE.LineBasicMaterial({ color: TINTA }))
  balokBahan.scale.x = L
  balokBahan.position.x = L / 2
  balokBahan.renderOrder = 3
  balokBahan.add(rangka)
  const [ukur, ukur2] = [buatUkur(), buatUkur()]
  const isi = new THREE.Group()
  isi.position.x = -0.45
  isi.add(g.grup, sumbu, arah.grup, balokBahan, ukur.grup, ukur2.grup)
  grup.add(isi)
  let [lihat, f, bahan, fasa] = ['dua', 1, 'hampa' as Bahan, 0]
  const [kf, kn] = [buatKejar(5), buatKejar(5)]
  kf.langsung(1)
  kn.langsung(1)
  const jam = buatJam()
  return rangkaAdegan([10.6, 5.1, 0.1], [0.36, -0.42], grup, 0, (_, waktu) => {
    const [ff, n] = [kf.ke(f, waktu), kn.ke(BAHAN[bahan].n, waktu)]
    const k = (TAU / LAMBDA1) * ff
    fasa = (fasa + jam(waktu) * k * 1.15) % TAU
    // Frekuensinya sama di kedua sisi. Di dalam bahan lajunya turun, jadi gelombangnya merapat.
    g.atur({ dari: -L, ke: L }, (x) => 1.25 * Math.sin((x < 0 ? k * x : k * n * x) - fasa), { E: lihat !== 'B', B: lihat !== 'E' })
    balokBahan.visible = n > 1.02
    ;(balokBahan.material as THREE.MeshBasicMaterial).color.set(bahan === 'air' ? '#5bb8e0' : '#a5e0ea')
    const lam = LAMBDA1 / ff
    ukur.atur(-L + 0.1, lam, -1.85, 0)
    ukur2.grup.visible = balokBahan.visible
    ukur2.atur(0.15, lam / n, -1.85, 0)
    const label: Label[] = [{ teks: `λ ${tulis(lambda(f * 1e8), 2)} m`, di: v3(-L + 0.1 + lam / 2, -1.85, 0), ke: [0, 34] }]
    if (lihat !== 'B') label.push({ teks: 'Medan listrik', di: v3(-2.6, 1.1, 0), ke: [-6, -52] })
    if (lihat !== 'E') label.push({ teks: 'Medan magnet', di: v3(-3.35, 0, 1.1), ke: [14, 46] })
    label.push({ teks: 'Arah rambat', di: v3(L + 0.6, 0.05, 0), ke: [-30, -50] })
    if (bahan !== 'hampa') label.push({ teks: `Di ${BAHAN[bahan].nama.toLowerCase()} ${tulis(lambda(f * 1e8, BAHAN[bahan].n), 2)} m`, di: v3(0.15 + lam / n / 2, -1.85, 0), ke: [40, 36] })
    for (const l of label) l.di.x -= 0.45
    return label
  }, (a, langsung) => {
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.f !== undefined) f = Number(a.f)
    if (a.bahan !== undefined) bahan = a.bahan as Bahan
    if (langsung) {
      kf.langsung(f)
      kn.langsung(BAHAN[bahan].n)
    }
  })
}

// ================================================================ 3. Spektrum
const SEUKUR: Record<Jenis, () => { grup: THREE.Object3D; putar?: (waktu: number) => void }> = {
  radio: () => {
    const m = buatMobil()
    m.position.y = -0.95
    const g = new THREE.Group()
    g.add(m)
    g.scale.setScalar(0.98)
    return { grup: g }
  },
  mikro: () => ({ grup: buatCangkir() }),
  inframerah: () => {
    const g = new THREE.Group()
    const m = buatSelMerah()
    m.scale.setScalar(1.25)
    m.rotation.set(0.5, 0.35, 0)
    g.add(m)
    return { grup: g }
  },
  tampak: () => ({ grup: buatBakteri() }),
  ultraviolet: () => {
    const m = buatVirus()
    m.scale.setScalar(1.1)
    const g = new THREE.Group()
    g.add(m)
    return { grup: g, putar: (w) => void (m.rotation.y = w * 0.3) }
  },
  sinarx: buatAtom,
  gamma: () => {
    const m = buatInti(0.36)
    const g = new THREE.Group()
    g.add(m)
    return { grup: g, putar: (w) => m.rotation.set(w * 0.2, w * 0.35, 0) }
  },
}
/** Benda seukuran tiap gelombang, lebarnya disamakan sekitar 2,8. */
export function buatSeukur(id: Jenis) {
  const b = SEUKUR[id]()
  const kotak = new THREE.Box3().setFromObject(b.grup)
  const luar = new THREE.Group()
  const isi = new THREE.Group()
  isi.add(b.grup)
  isi.scale.setScalar(2.7 / Math.max(kotak.max.x - kotak.min.x, (kotak.max.y - kotak.min.y) * 1.25))
  luar.add(isi)
  return { grup: luar, putar: b.putar }
}
/** Pita tujuh warna dengan gelombang yang makin rapat. `x(t)` memberi letak jenis ke-t. */
export function buatPita(lebar: number, tinggi = 0.62) {
  const grup = new THREE.Group()
  const n = SPEKTRUM.length
  const x = (t: number) => ((t + 0.5) / n - 0.5) * lebar
  grup.add(gambar(SPEKTRUM.map((p, i): Bagian => [balok(lebar / n - 0.05, tinggi, 0.3, x(i), 0, 0, 0.09), p.warna])))
  const garis = new Tali(420, 6)
  const putih = new THREE.Color('#ffffff')
  // Panjang gelombangnya mengecil terus dari kiri ke kanan, tanpa meloncat.
  garis.bentuk((u, h) => h.set((u - 0.5) * (lebar - 0.2), Math.sin(TAU * 1.1 * (Math.exp(u * 3.5) - 1) / 1.35) * tinggi * 0.27, 0.2), () => 0.026, () => putih)
  grup.add(garis.mesh)
  return { grup, x }
}
function adeganSpektrum(): Adegan {
  const grup = new THREE.Group()
  const benda = SPEKTRUM.map((p) => buatSeukur(p.id))
  const pita = buatPita(8.2)
  pita.grup.position.y = -2.15
  const penunjuk = gambar([[new THREE.ConeGeometry(0.2, 0.34, 18).rotateX(Math.PI), KUNING]])
  const ombak = buatSinar(SPEKTRUM[0].warna, 0.09, 190)
  const ukur = buatUkur()
  grup.add(...benda.map((b) => b.grup), pita.grup, penunjuk, ombak.mesh, ukur.grup)
  return rangkaAdegan([8.7, 5.7, 0.2], [0.05, -0.06], grup, 6, (t, waktu) => {
    const i = Math.round(t)
    const d = t - i
    // Di antara dua perhentian, benda yang lama membesar keluar dan yang baru tumbuh dari titik kecil: kita sedang memperbesar.
    benda.forEach((b, k) => {
      const e = t - k
      b.grup.visible = Math.abs(e) < 0.52
      b.grup.scale.setScalar(e > 0 ? 1 + e * 1.1 : Math.max(0.02, 1 + e * 1.9))
      b.grup.position.set(0, 1.45, 0)
      b.putar?.(waktu)
    })
    const lam = 2.7 * (d > 0 ? 1 + d * 1.1 : 1 + d * 1.1)
    ombak.warna.set(SPEKTRUM[i].warna)
    ombak.atur(v3(-4, -0.8), v3(4, -0.8), (u) => 0.4 * Math.cos(((u - 0.5) * 8 * TAU) / lam - waktu * 2.6), (u) => Math.min(1, u * 14, (1 - u) * 14))
    ukur.atur(-lam / 2, lam, 0.02)
    penunjuk.position.set(pita.x(t), -1.62, 0.1)
    return [
      { teks: SPEKTRUM[i].nama, di: v3(0, 2.85, 0), ke: [0, -16], jenis: 'judul' },
      { teks: `Seukuran ${SPEKTRUM[i].seukur}`, di: v3(lam / 2, 0.02, 0), ke: [46, -36] },
    ]
  })
}

// ================================================================ 4. Energi dan intensitas
/** Letak layar untuk jarak `r` meter. */
const layarX = (r: number) => -3.3 + r * 2.05
const PETAK = 0.86
/** Lampu, layar berpetak, dan foton yang menyebar. */
export function buatSebaran() {
  const grup = new THREE.Group()
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(1.5)
  const kaki = gambar([[cakram(0.09, 1.6).translate(0, -1.05, 0), GELAP], [cakram(0.5, 0.14).translate(0, -1.9, 0), GELAP]])
  const lampu = new THREE.Group()
  lampu.position.set(-3.3, 0, 0)
  bohlam.grup.position.y = -0.42
  lampu.add(bohlam.grup, kaki)
  const layar = new THREE.Group()
  const n = 3
  layar.add(
    gambar([
      [balok(0.12, n * PETAK + 0.3, n * PETAK + 0.3, 0.1, 0, 0, 0.05), KERTAS],
      [balok(0.16, 0.5, 0.3, 0.12, -n * PETAK * 0.5 - 0.38, 0, 0.04), GELAP],
    ]),
  )
  const terang = new THREE.Mesh(new THREE.PlaneGeometry(PETAK, PETAK).rotateY(-Math.PI / 2), datar(KUNING, 0.85))
  terang.position.x = -0.01
  terang.renderOrder = 1
  layar.add(terang)
  // Garis petaknya selalu pas dengan luas yang disinari: 1, 4, lalu 9 petak.
  const kisi = [1, 2, 3].map((k) => {
    const g = Array.from({ length: k + 1 }, (_, i) => (i - k / 2) * PETAK)
    const m = gambar(g.flatMap((d): Bagian[] => [[balok(0.05, 0.04, k * PETAK, -0.03, d, 0, 0.01), '#c98a12'], [balok(0.05, k * PETAK, 0.04, -0.03, 0, d, 0.01), '#c98a12']]))
    layar.add(m)
    return m
  })
  // Berkas berbentuk limas: ujungnya di lampu, alasnya di layar.
  const limas = new THREE.Mesh(new THREE.CylinderGeometry(Math.SQRT1_2, 0.02, 1, 4, 1, true).rotateY(Math.PI / 4).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), datar('#ffe58a', 0.32))
  limas.material.side = THREE.DoubleSide
  limas.renderOrder = 2
  limas.position.x = -3.3
  const N = 70
  const foton = buatBanyak([[new THREE.SphereGeometry(0.062, 10, 8), '#ffb400']], N)
  grup.add(lampu, layar, limas, foton)
  const [cerah, redup, p] = [new THREE.Color('#ffc21a'), new THREE.Color('#fff1c4'), v3(0, 0)]
  return {
    grup,
    /** Bagian tiap petak dibanding intensitas pada 1 m dengan 100 W. */
    atur(r: number, P: number, waktu: number) {
      const x = layarX(r)
      layar.position.x = x
      const panjang = x + 3.3
      const sisi = PETAK * r
      limas.scale.set(panjang, sisi, sisi)
      terang.scale.set(1, r, r)
      kisi.forEach((m, i) => (m.visible = Math.abs(r - i - 1) < 0.04))
      const kuat = P / 100 / (r * r)
      ;(terang.material as THREE.MeshBasicMaterial).color.lerpColors(redup, cerah, Math.min(1, Math.sqrt(kuat)))
      bohlam.nyalakan(0.35 + (P / 100) * 0.75)
      const banyak = Math.round((P / 100) * N)
      for (let i = 0; i < N; i++) {
        // Lajunya sama, jadi foton yang menempuh jarak lebih jauh tersebar lebih renggang.
        const u = (((acak(i) * 6.15 + waktu * 1.5) % 6.15) / panjang) % 6.15
        p.set(-3.3 + u * panjang, (acak(i + 200) - 0.5) * sisi * u, (acak(i + 400) - 0.5) * sisi * u)
        taruh(foton, i, p, i < banyak && u < 0.985 && u > 0.06 ? 1 : 0)
      }
    },
  }
}
function adeganEnergi(): Adegan {
  const grup = new THREE.Group()
  const s = buatSebaran()
  const ukur = buatUkur()
  s.grup.position.set(0.05, 0.25, 0)
  grup.add(s.grup, ukur.grup)
  const [kr, kp] = [buatKejar(5), buatKejar(6)]
  kr.langsung(1)
  kp.langsung(60)
  let [r, P] = [1, 60]
  return rangkaAdegan([8.8, 5.5, 0], [0.24, 0.56], grup, 0, (_, waktu) => {
    const [rr, pp] = [kr.ke(r, waktu), kp.ke(P, waktu)]
    s.atur(rr, pp, waktu)
    const x = layarX(rr) + 0.05
    ukur.atur(-3.25, x + 3.25, -1.65, 1)
    const petak = Math.round(r * r * 100) / 100
    return [
      { teks: `${tulis(r)} m`, di: v3((x - 3.25) / 2, -1.65, 1), ke: [0, 32] },
      { teks: `Menutupi ${tulis(petak, 2)} petak`, di: v3(x, 1.7, 0), ke: [-24, -36] },
      { teks: `${tulis(sebar(P, r), 1)} W/m²`, di: v3(x, 0.35, 0.2), ke: [50, 88] },
    ]
  }, (a, langsung) => {
    if (a.r !== undefined) r = Number(a.r)
    if (a.P !== undefined) P = Number(a.P)
    if (langsung) {
      kr.langsung(r)
      kp.langsung(P)
    }
  })
}

// ================================================================ 5. Polarisasi
const [X0, X1, X2, X3, X4] = [-4, -2.15, 0, 2.15, 4]
function adeganPolarisasi(): Adegan {
  const grup = new THREE.Group()
  const senter = gambar([[cakram(0.34, 0.9, 0.52).rotateZ(-Math.PI / 2).translate(-0.3, 0, 0), '#5b7bd6'], [cakram(0.5, 0.14).rotateZ(Math.PI / 2).translate(0.2, 0, 0), KUNING]])
  senter.position.x = X0 - 0.15
  const acakan = [0, 45, 90, 135].map(() => buatSinar(KUNING, 0.032, 60))
  const alur = Array.from({ length: 3 }, () => buatGelombang(13, 0.03, 70, 0.05))
  const saring = [X1, X2, X3].map((x) => {
    const f = buatFilter(0.98)
    f.grup.position.x = x
    return f
  })
  const layar = gambar([[balok(0.14, 2.4, 2.4, 0, 0, 0, 0.06), GELAP]])
  layar.position.x = X4 + 0.1
  const cahaya = new THREE.Mesh(new THREE.CircleGeometry(0.86, 40).rotateY(-Math.PI / 2), datar('#fff3b0'))
  cahaya.position.x = X4 + 0.01
  grup.add(senter, layar, cahaya, ...acakan.map((a) => a.mesh), ...alur.map((a) => a.grup), ...saring.map((s) => s.grup))
  let [susun, sudut] = ['satu', 0]
  const [ks, k2, k3] = [buatKejar(6), buatKejar(6), buatKejar(6)]
  const [gelap, terang] = [new THREE.Color('#3c435c'), new THREE.Color('#ffe27a')]
  const K = TAU / 0.98
  return rangkaAdegan([10.2, 4.6, 0], [0.2, 0.5], grup, 0, (_, waktu) => {
    const [a, dua, tiga] = [ks.ke(sudut, waktu), k2.ke(+(susun !== 'satu'), waktu), k3.ke(+(susun === 'tiga'), waktu)]
    const f = waktu * 3.2
    acakan.forEach((s, i) => {
      const t = (i * Math.PI) / 4
      s.atur(v3(X0 + 0.1, 0), v3(X1, 0), (u) => 0.72 * Math.sin(u * (X1 - X0) * K - f + i))
      s.mesh.rotation.x = t
    })
    saring[0].putar(0)
    saring[1].putar(degToRad(a))
    saring[2].putar(Math.PI / 2)
    saring[1].grup.scale.setScalar(Math.max(0.001, dua))
    saring[2].grup.scale.setScalar(Math.max(0.001, tiga))
    const r = degToRad(a)
    const [A1, A2] = [1, lerp(1, Math.cos(r), dua)]
    const A3 = lerp(A2, Math.cos(r) * Math.sin(r), tiga)
    // Yang lolos hanya bagian medan yang searah sumbu filternya.
    const ruas: [number, number, number, number][] = [[X1, X2, A1, 0], [X2, X3, A2, r * dua], [X3, X4, A3, lerp(r * dua, Math.PI / 2, tiga)]]
    ruas.forEach(([dari, ke, A, arah], i) => {
      alur[i].grup.visible = Math.abs(A) > 0.03
      alur[i].atur({ dari: dari + 0.06, ke: ke - 0.04 }, (x) => 0.78 * A * Math.sin((x - X1) * K - f), { E: true, B: false }, arah)
    })
    const lolos = 0.5 * A3 * A3
    ;(cahaya.material as THREE.MeshBasicMaterial).color.lerpColors(gelap, terang, Math.sqrt(lolos * 2))
    const persen = susun === 'satu' ? 50 : susun === 'dua' ? 50 * malus(sudut) : 50 * malus(sudut) * malus(90 - sudut)
    const label: Label[] = [{ teks: 'Semua arah', di: v3((X0 + X1) / 2, 0.65, 0), ke: [-6, -56] }, { teks: `Layar ${tulis(persen, 1)}%`, di: v3(X4, 0.95, 0), ke: [-14, -38] }]
    if (susun === 'satu') label.push({ teks: 'Satu arah', di: v3(X2, 0.75, 0), ke: [0, -44] })
    else label.push({ teks: `Filter ${tulis(sudut, 0)}°`, di: v3(X2, 1.05, 0), ke: [0, -40] })
    if (susun === 'tiga') label.push({ teks: 'Filter 90°', di: v3(X3, -1.05, 0), ke: [0, 42] })
    return label
  }, (a, langsung) => {
    if (a.susun !== undefined) susun = String(a.susun)
    if (a.sudut !== undefined) sudut = Number(a.sudut)
    if (langsung) {
      ks.langsung(sudut)
      k2.langsung(+(susun !== 'satu'))
      k3.langsung(+(susun === 'tiga'))
    }
  })
}

// ================================================================ 6. Siaran dan radar
/** Suara penyiar yang dibuat-buat: jumlah dua gelombang supaya tidak terlalu rapi. Nilainya antara −1 dan 1. */
export const suara = (x: number) => 0.68 * Math.sin(x) + 0.32 * Math.sin(2 * x + 0.8)
/** Integral `suara`, untuk mengubah kerapatan pembawanya tanpa patahan. */
const jumlahSuara = (x: number) => -0.68 * Math.cos(x) - 0.16 * Math.cos(2 * x + 0.8)
function buatSiaran() {
  const grup = new THREE.Group()
  const Y0 = -2.1
  const penyiar = buatOrang(0.46, '#8a6bd1')
  penyiar.position.set(-3.55, Y0 + 0.95, 0)
  const mik = buatMikrofon()
  mik.scale.setScalar(0.62)
  mik.position.set(-2.95, Y0 + 0.62, 0.42)
  const menara = buatMenara(2.7)
  menara.position.set(-1.65, Y0, 0)
  const radio = buatRadio(0.78)
  radio.grup.position.set(2.9, Y0 + 0.5, 0.1)
  const lantai = gambar([[balok(8.6, 0.3, 2.2, 0, Y0 - 0.15, 0, 0.1), '#d9cff5']])
  const papanGelombang = papan(8.2, 2.1, 0, 1.75, KERTAS, -0.12)
  const garis = buatSinar('#2fa866', 0.052, 330)
  const [sampul1, sampul2] = [buatSinar('#8a7fe0', 0.026, 120), buatSinar('#8a7fe0', 0.026, 120)]
  const cincin = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 7, 44), datar('#e2643f', 0.9))
    m.position.set(-1.65, Y0 + 2.7, 0)
    return m
  })
  const bunyi = Array.from({ length: 3 }, () => new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 7, 26, Math.PI * 0.7).rotateZ(Math.PI * 0.65), datar('#2fa866', 0.95)))
  grup.add(penyiar, mik, menara, radio.grup, lantai, papanGelombang, garis.mesh, sampul1.mesh, sampul2.mesh, ...cincin, ...bunyi)
  const [hijau, jingga, w] = [new THREE.Color('#2fa866'), new THREE.Color('#e2643f'), garis.warna]
  return {
    grup,
    lukis(t: number, waktu: number, fm: boolean): Label[] {
      const geser = waktu * 1.1
      const pembawa = naik(t, 0.35, 0.95)
      const tumpang = naik(t, 1.3, 1.9)
      const pulang = naik(t, 2.35, 2.9)
      const s = (u: number) => suara(u * 8.5 - geser)
      const KP = 88
      const isi = (u: number) => {
        const x = u * 8.5 - geser
        const dalam = fm ? 3.6 * tumpang * -jumlahSuara(x) : 0
        const besar = fm ? 0.62 : lerp(0.62, 0.42 + 0.4 * s(u), tumpang)
        return besar * Math.sin(u * KP - geser * 4 + dalam)
      }
      const murni = Math.max(1 - pembawa, pulang)
      w.lerpColors(jingga, hijau, murni)
      garis.atur(v3(-3.85, 1.75, 0.16), v3(3.85, 1.75, 0.16), (u) => lerp(isi(u), 0.72 * s(u), murni))
      const tampak = !fm && tumpang > 0.05 && pulang < 0.6
      sampul1.mesh.visible = sampul2.mesh.visible = tampak
      if (tampak)
        for (const [k, a] of [[1, sampul1], [-1, sampul2]] as const) a.atur(v3(-3.85, 1.75, 0.12), v3(3.85, 1.75, 0.12), (u) => k * lerp(0.62, 0.42 + 0.4 * s(u), tumpang) + k * 0.06)
      cincin.forEach((c, i) => {
        const u = (waktu * 0.5 + i / 4) % 1
        c.visible = t > 1.9
        c.scale.setScalar(0.2 + u * 4.4)
        ;(c.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.8
      })
      bunyi.forEach((b, i) => {
        const u = (waktu * 0.8 + i / 3) % 1
        const kiri = t < 0.6
        b.visible = kiri || t > 2.6
        b.position.set(kiri ? -3.3 : 2.3, kiri ? Y0 + 0.98 : Y0 + 0.4, 0.5)
        b.rotation.z = kiri ? Math.PI : 0
        b.scale.setScalar(kiri ? 0.08 + u * 0.3 : 0.25 + u * 0.6)
      })
      radio.suara.scale.setScalar(t > 2.6 ? 1 + 0.07 * Math.sin(waktu * 19) : 1)
      radio.jarum(fm ? 0.52 : 0.3)
      const tahap = Math.min(3, Math.round(t))
      const nama = ['Sinyal suara', 'Gelombang pembawa', fm ? 'Kerapatannya berubah' : 'Tingginya berubah', 'Suara kembali'][tahap]
      const label: Label[] = [{ teks: nama, di: v3(-2.4, 2.7, 0), ke: [0, -22] }]
      if (tahap < 2) label.push({ teks: 'Mikrofon', di: v3(-2.95, Y0 + 1.1, 0.4), ke: [34, -44] })
      label.push({ teks: 'Pemancar', di: v3(-1.65, Y0 + 1.4, 0), ke: [70, 0] })
      label.push({ teks: 'Radio', di: v3(2.9, Y0 + 0.1, 0.4), ke: [-70, 22] })
      return label
    },
  }
}
/** Kapal radar di kiri dan sasarannya di sebelah kanan. `jarak` dalam kilometer. */
function buatPemindai() {
  const grup = new THREE.Group()
  const Y0 = -1.25
  const laut = buatLaut(9.6, 2.6, Y0, 1, 14)
  const kapal = buatKapal()
  kapal.grup.scale.setScalar(0.6)
  kapal.grup.position.set(-3.35, Y0 - 0.02, 0)
  const lawan = buatKapal('#5b7bd6', false)
  lawan.grup.scale.set(0.5, 0.5, 0.5)
  // Permainannya mengganti kapal ini dengan karang, perahu, atau mercusuar.
  lawan.grup.name = 'sasaran'
  lawan.grup.rotation.y = Math.PI
  const pergi = buatSinar('#f2a03d', 0.06, 150)
  const kabut = Array.from({ length: 5 }, (_, i) => {
    const g = new THREE.Mesh(bola(0.8, 0, 0, 0, 1.5, 0.5, 0.6), datar('#ffffff', 0.62))
    g.position.set(-0.8 + i * 0.9, Y0 + 0.75 + (i % 2) * 0.55, 0.75)
    g.renderOrder = 2
    return g
  })
  const ukur = buatUkur()
  grup.add(laut.grup, kapal.grup, lawan.grup, pergi.mesh, ukur.grup, ...kabut)
  const ASAL = v3(-3.35 + 0.28, Y0 + 1.98, 0)
  const xLawan = (r: number) => lerp(0.2, 2.85, (r - 3) / 6)
  return {
    grup,
    lukis(t: number, waktu: number, r: number): Label[] {
      laut.detak(waktu)
      const goyang = Math.sin(waktu * 1.1) * 0.02
      kapal.grup.rotation.z = goyang
      const x = xLawan(r)
      lawan.grup.position.set(x + 0.6, Y0 - 0.02, 0)
      lawan.grup.rotation.z = -goyang
      // Pulsanya sampai di sasaran tepat di tengah perjalanan.
      const jalan = clamp((t - 0.4) / 2.5, 0, 1)
      const pulang = jalan > 0.5
      const u = pulang ? 2 - jalan * 2 : jalan * 2
      const [a, b] = [ASAL, v3(x - 0.2, Y0 + 0.62, 0)]
      const tampak = jalan > 0.001 && jalan < 0.995
      pergi.mesh.visible = tampak
      if (tampak) {
        // Hanya paketnya yang digambar, bukan seluruh lintasannya.
        const [v0, v1] = [Math.max(0, u - 0.17), Math.min(1, u + 0.17)]
        const di = (w: number) => lerp(v0, v1, w) - u
        pergi.atur(a.clone().lerp(b, v0), a.clone().lerp(b, v1), (w) => (pulang ? 0.22 : 0.44) * lonceng(di(w), 0.09) * Math.sin(di(w) * 85 - waktu * 9), (w) => (pulang ? 0.75 : 1) * Math.min(1, w * 6, (1 - w) * 6))
      }
      ukur.atur(ASAL.x, b.x - ASAL.x, Y0 - 0.55, 1.35)
      kabut.forEach((k, i) => (k.position.x = lerp(-1.4, x - 0.2, i / 4) + Math.sin(waktu * 0.5 + i) * 0.12))
      const us = waktuGema(r * 1000) * 1e6
      return [
        { teks: `${tulis(us * jalan, 0)} µs`, di: ASAL.clone(), ke: [6, -48] },
        ...(jalan >= 0.995 ? [{ teks: `Jaraknya ${tulis(r)} km`, di: v3((ASAL.x + b.x) / 2, Y0 - 0.55, 1.35), ke: [0, 36] as [number, number] }] : []),
        ...(tampak ? [] : [{ teks: 'Kapal di balik kabut', di: v3(x + 0.5, Y0 + 0.8, 0), ke: [-34, -84] as [number, number] }]),
        ...(tampak ? [{ teks: pulang ? 'Gema pulang' : 'Pulsa berangkat', di: a.clone().lerp(b, u), ke: [10, -58] as [number, number] }] : []),
      ]
    },
  }
}
function adeganSinyal(): Adegan {
  const grup = new THREE.Group()
  const [siar, radar] = [buatSiaran(), buatPemindai()]
  radar.grup.position.y = 0.35
  grup.add(siar.grup, radar.grup)
  let [lihat, r] = ['am', 6]
  const kr = buatKejar(6)
  kr.langsung(6)
  return rangkaAdegan([9, 6, 0.3], [0.1, -0.08], grup, 3, (t, waktu) => {
    siar.grup.visible = lihat !== 'radar'
    radar.grup.visible = !siar.grup.visible
    if (siar.grup.visible) return siar.lukis(t, waktu, lihat === 'fm')
    const label = radar.lukis(t, waktu, kr.ke(r, waktu) || r)
    for (const l of label) l.di.y += 0.35
    return label
  }, (a, langsung) => {
    if (a.r !== undefined) r = Number(a.r)
    if (langsung) kr.langsung(r)
    if (a.lihat !== undefined && a.lihat !== lihat) {
      lihat = String(a.lihat)
      return true
    }
  })
}

// ================================================================ 7. Tubuh dan pelindung
export type Lindung = 'tanpa' | 'kain' | 'timbal'
const KULIT = [-1.75, -1.42] as const
const TULANG_R = 0.62
/** Kuat sinar di kedalaman `x` lengan, di baris setinggi `y`. Disederhanakan: hanya untuk menunjukkan di mana tiap gelombang berhenti. */
export function sisaSinar(id: Jenis, x: number, y: number, lindung: Lindung) {
  const tembus: Record<Jenis, Record<Lindung, number>> = {
    radio: { tanpa: 1, kain: 1, timbal: 0 },
    mikro: { tanpa: 1, kain: 1, timbal: 0 },
    inframerah: { tanpa: 1, kain: 0.25, timbal: 0 },
    tampak: { tanpa: 1, kain: 0.12, timbal: 0 },
    ultraviolet: { tanpa: 1, kain: 0.06, timbal: 0 },
    sinarx: { tanpa: 1, kain: 1, timbal: 0.03 },
    gamma: { tanpa: 1, kain: 1, timbal: 0.4 },
  }
  let s = x > -2.35 ? tembus[id][lindung] : 1
  const kulit = clamp((x - KULIT[0]) / (KULIT[1] - KULIT[0]), 0, 1)
  const daging = Math.max(0, x - KULIT[1])
  if (id === 'inframerah') return s * (1 - kulit)
  if (id === 'ultraviolet') return s * (1 - kulit)
  if (id === 'tampak') return s * (1 - kulit * 0.8) * Math.max(0, 1 - daging * 4)
  if (id === 'mikro') return s * Math.max(0, 1 - daging * 0.75)
  const separuh = Math.sqrt(Math.max(0, TULANG_R ** 2 - y * y))
  const tulang = separuh ? clamp((x + separuh) / (separuh * 2), 0, 1) : 0
  if (id === 'sinarx') s *= (1 - 0.14 * clamp(daging / 3, 0, 1)) * (1 - 0.82 * tulang)
  if (id === 'gamma') s *= 1 - 0.12 * tulang
  return s
}
const BARIS = [1.15, 0.72, 0.24, -0.24, -0.72, -1.15]
export function buatLengan() {
  const grup = new THREE.Group()
  const tinggi = 3.1
  const potong = (x0: number, x1: number, warna: string, z: number): Bagian => [balok(x1 - x0, tinggi, 0.5, (x0 + x1) / 2, 0, z, 0.06), warna]
  grup.add(
    gambar([
      potong(KULIT[0], KULIT[1], '#f4c39a', -0.3),
      potong(KULIT[1], -KULIT[1], '#f08a86', -0.3),
      potong(-KULIT[1], -KULIT[0], '#f4c39a', -0.3),
      [new THREE.CylinderGeometry(TULANG_R, TULANG_R, 0.1, 40).rotateX(Math.PI / 2), '#fff6e2'],
      [new THREE.CylinderGeometry(TULANG_R * 0.45, TULANG_R * 0.45, 0.12, 30).rotateX(Math.PI / 2).translate(0, 0, 0.01), '#f7c9a8'],
    ]),
  )
  const [kain, timbal] = [gambar([[balok(0.2, 3.2, 0.7, 0, 0, 0, 0.06), '#7fb4f2'], ...Array.from({ length: 7 }, (_, i): Bagian => [balok(0.22, 0.05, 0.72, 0, (i - 3) * 0.44, 0, 0.02), '#ffffff'])]), gambar([[balok(0.42, 3.2, 0.7, 0, 0, 0, 0.06), '#6b7488']])]
  kain.position.x = timbal.position.x = -2.35
  const sinar = BARIS.map(() => buatSinar(LISTRIK, 0.05, 210))
  const detektor = gambar([[balok(0.18, 3.2, 1.5, 0, 0, 0, 0.06), GELAP]])
  detektor.position.x = 3.05
  const titik = BARIS.map((y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.44).rotateY(-Math.PI / 2), datar('#ffffff'))
    m.position.set(2.95, y, 0)
    return m
  })
  const ion = buatBanyak(bentukPercik(0.15), 14)
  grup.add(kain, timbal, detektor, ion, ...sinar.map((s) => s.mesh), ...titik)
  const [gelap, terang, p] = [new THREE.Color('#252a3c'), new THREE.Color('#f4f7ff'), v3(0, 0)]
  return {
    grup,
    atur(i: number, lindung: Lindung, waktu: number, nyala = 1) {
      const jenis = SPEKTRUM[i]
      kain.visible = lindung === 'kain'
      timbal.visible = lindung === 'timbal'
      const [A, B] = [-4.1, 2.92]
      // Gelombang yang lebih pendek digambar lebih rapat, tetapi tidak berskala.
      const k = 9 + i * 13
      BARIS.forEach((y, n) => {
        const s = sinar[n]
        s.warna.set(jenis.warna)
        // Sinarnya digambar hanya sampai tempat ia habis.
        let habis = B
        while (habis > A + 0.1 && sisaSinar(jenis.id, habis, y, lindung) < 0.02) habis -= 0.05
        s.mesh.visible = nyala > 0.05
        if (s.mesh.visible)
          s.atur(v3(A, y, 0.2), v3(habis, y, 0.2), (u) => {
            const x = lerp(A, habis, u)
            return lerp(0.17, 0.11, i / 6) * Math.sqrt(sisaSinar(jenis.id, x, y, lindung) * nyala) * Math.sin((x - A) * k * 0.242 - waktu * 7)
          }, (u) => 0.35 + 0.65 * sisaSinar(jenis.id, lerp(A, habis, u), y, lindung) * nyala)
        // Di foto rontgen, tempat yang banyak terkena sinar menjadi gelap.
        ;(titik[n].material as THREE.MeshBasicMaterial).color.lerpColors(terang, gelap, jenis.id === 'sinarx' || jenis.id === 'gamma' ? sisaSinar(jenis.id, B, y, lindung) * nyala : 0)
      })
      const merusak = jenis.id === 'ultraviolet' || jenis.id === 'sinarx' || jenis.id === 'gamma'
      for (let n = 0; n < 14; n++) {
        const y = BARIS[n % BARIS.length] + (acak(n) - 0.5) * 0.2
        const x = jenis.id === 'ultraviolet' ? lerp(KULIT[0], KULIT[1], 0.2 + acak(n + 9) * 0.6) : lerp(KULIT[0], -KULIT[0], (n + acak(n + 9)) / 14)
        const kuat = merusak ? sisaSinar(jenis.id, Math.max(-2.3, x - 0.2), y, lindung) * nyala : 0
        const denyut = waktu ? Math.max(0, Math.sin(waktu * 3 + n * 1.7)) : 1
        taruh(ion, n, p.set(x, y, 0.36), kuat > 0.15 && (jenis.id !== 'ultraviolet' || n < 6) ? (0.5 + 0.5 * kuat) * (0.35 + 0.65 * denyut) : 0)
      }
    },
  }
}
function adeganAman(): Adegan {
  const grup = new THREE.Group()
  const lengan = buatLengan()
  lengan.grup.position.x = 0.3
  grup.add(lengan.grup)
  let lindung: Lindung = 'tanpa'
  return rangkaAdegan([8.6, 5.6, 0.25], [0.1, 0.36], grup, 6, (t, waktu) => {
    const i = Math.round(t)
    lengan.atur(i, lindung, waktu, 1 - Math.min(1, Math.abs(t - i) * 2.2))
    const id = SPEKTRUM[i].id
    const label: Label[] = [
      { teks: 'Kulit', di: v3(0.3 - 1.58, -1.55, 0), ke: [-20, 34] },
      { teks: SPEKTRUM[i].nama, di: v3(0.3, 2.45, 0), ke: [0, -10], jenis: 'judul' },
      { teks: 'Daging', di: v3(0.3 + 1.05, -1.55, 0), ke: [16, 34] },
      { teks: 'Tulang', di: v3(0.3, -0.5, 0), ke: [0, 100] },
      { teks: 'Detektor', di: v3(3.35, 1.6, 0), ke: [-6, -28] },
    ]
    if (lindung !== 'tanpa') label.push({ teks: lindung === 'kain' ? 'Kain' : 'Timbal', di: v3(-2.05, -1.6, 0.2), ke: [-40, 34] })
    else if (id === 'sinarx' || id === 'gamma') label.push({ teks: 'Elektron terlepas', di: v3(-0.55, 1.15, 0.4), ke: [-70, -58] })
    else if (id === 'ultraviolet') label.push({ teks: 'DNA kulit bisa rusak', di: v3(-1.25, 1.15, 0.4), ke: [-20, -58] })
    return label
  }, (a) => {
    if (a.lindung !== undefined) lindung = a.lindung as Lindung
  })
}

const ADEGAN: Record<string, () => Adegan> = { lahir: adeganLahir, bentuk: adeganBentuk, spektrum: adeganSpektrum, energi: adeganEnergi, polarisasi: adeganPolarisasi, sinyal: adeganSinyal, aman: adeganAman }
export const buatAdegan = (bagian: string): Adegan => ADEGAN[bagian]()
export { buatBerkas }
