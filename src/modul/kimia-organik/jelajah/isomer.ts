import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, selaput, v3 } from '../../../scenes/tinta.ts'
import { tulisan } from '../../bentuk-molekul/benda.ts'
import { buatLatihan, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { naik } from '../../sintesis-protein/benda.ts'
import { buatTermo } from '../../termodinamika/benda.ts'
import { GELAP, KUNING, balok, buatBatang, buatMolekul, ke3 } from '../benda.ts'
import { tulisSuhu } from '../hitung.ts'
import { rumus, susun, type P3, type Struktur } from '../struktur.ts'
import { BANDING, KARVON, PINDAH } from './aturan.ts'
import { KARBON, buatCincin } from './benda.ts'
import { buatKerja, buatSetel, latihAyun, latihSeret, pegangSetel } from './kerangka.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Memindahkan cabang
const J = 1.55
/** Rantai lurus lima karbon. Nomor 2 menjadi pusat cabangnya. */
const LURUS = Array.from({ length: 5 }, (_, i) => v3((i - 2) * J * 0.95, i % 2 ? 0.45 : -0.35))
/** Tempat cabang pertama di atas, dan yang kedua di bawah karbon nomor 2. */
const CABANG = [LURUS[1].clone().add(v3(0, J)), LURUS[1].clone().add(v3(0, -J))]
const YK = 1.5
/** Geseran ke kanan supaya molekulnya tetap di tengah setelah rantainya memendek. */
const TENGAH = [0, 0.45, 1.45]
const rBola = 0.52
const buatC = (warna = KARBON) => {
  const g = new THREE.Group()
  g.add(gambar([[new THREE.SphereGeometry(rBola, 26, 18), warna]]), tulisan('C', warna === KUNING ? '#1f1c1d' : '#ffffff', rBola))
  return g
}
const yT = (T: number, panjang: number) => (T / 40) * panjang
function buatCabang() {
  const grup = new THREE.Group()
  const bola = Array.from({ length: 5 }, () => buatC())
  const batang = buatBatang(4, 0.12)
  const cincin = buatCincin(0.72)
  const termo = buatTermo(6, 0, 40, 10)
  termo.grup.rotation.z = -Math.PI / 2
  termo.grup.position.set(-2.8, -3, 0)
  grup.add(...bola, batang.mesh, cincin, termo.grup)
  const p = LURUS.map(() => v3(0, 0))
  let [dx, T] = [0, PINDAH[0].didih as number]
  return {
    grup,
    p,
    /** Tempat berikutnya untuk karbon yang dipindah. */
    tuju: CABANG.map((x) => x.clone()),
    detak(n: number, waktu: number, nyata: number, diam: boolean, tanda: boolean, lepas: boolean): Label[] {
      dx = diam ? TENGAH[n] : damp(dx, TENGAH[n], 5, nyata)
      T = diam ? PINDAH[n].didih : damp(T, PINDAH[n].didih, 4, nyata)
      termo.baca(T)
      this.tuju.forEach((t, i) => t.copy(CABANG[i]).add(v3(dx, YK, 0)))
      p.forEach((x, i) => {
        // Karbon kelima pindah lebih dulu, lalu karbon keempat.
        const pindah = i === 4 ? n > 0 : i === 3 ? n > 1 : false
        x.copy(pindah ? CABANG[4 - i] : LURUS[i]).add(v3(dx, YK + Math.sin(waktu * 1.4) * 0.05, 0))
        bola[i].position.copy(x)
        bola[i].visible = !(i === 4 - n && tanda)
        const ke = pindah ? 1 : i - 1
        if (i) batang.letak(i - 1, p[ke], x, i === 4 - n && lepas ? 0 : 1)
      })
      cincin.visible = tanda
      if (tanda) cincin.position.copy(this.tuju[Math.min(n, 1)])
      cincin.scale.setScalar(1 + 0.05 * Math.sin(waktu * 5))
      return [
        { teks: `${PINDAH[n].nama}, C₅H₁₂`, di: v3(0, 4.7), ke: [0, 0], jenis: 'judul' },
        { teks: `Mendidih di ${tulisSuhu(Math.round(T * 10) / 10)}`, di: v3(-2.8 + yT(T, 6), -3, 0.2), ke: [T > 30 ? -34 : 0, -48] },
      ]
    },
  }
}

// ================================================================ Memutar sampai cocok
/** Molekul dengan cabang kuning, dalam skala yang sama untuk kedua sisi. */
const berwarna = (notasi: string, kuning: number[], w: number) => {
  const m = buatMolekul(notasi, { warna: (i) => (kuning.includes(i) ? KUNING : undefined) })
  m.grup.scale.setScalar(Math.min(1.15, w / 2 / m.lebar))
  return m.grup
}
const XP = 2.35
function buatCocok() {
  const grup = new THREE.Group()
  const [kiri, kanan] = [berwarna('CC(C)CC', [2], 4.1), berwarna('CC(C)CC', [2], 4.1)]
  kiri.position.x = -XP
  kanan.position.x = XP
  const pas = gambar([[new THREE.TorusGeometry(2.1, 0.07, 10, 60), '#2f9e5b']])
  pas.position.set(XP, 0, -1)
  grup.add(papan(4.4, 5.2, -XP, 0, '#e8f1ff', -2), papan(4.4, 5.2, XP, 0, '#fff3d9', -2), kiri, kanan, pas)
  return {
    grup,
    detak(sudut: number): Label[] {
      const rad = (sudut * Math.PI) / 180
      kiri.rotation.set(0.2, 0.35, 0)
      kanan.rotation.set(0.2, 0.35 + rad, 0)
      const cocok = Math.abs(Math.sin(rad / 2)) < 0.08
      pas.visible = cocok
      return [
        { teks: 'Kiri', di: v3(-XP, -2.9, 0), ke: [0, 0], jenis: 'judul' },
        { teks: cocok ? 'Cocok' : 'Belum cocok', di: v3(XP, -2.9, 0), ke: [0, 0], jenis: 'judul' },
      ]
    },
  }
}

// ================================================================ Karvon dan cerminnya
/** Cincinnya direbahkan rata, lalu cabang dan hidrogen di karbon kiralnya dihadapkan ke dua sisi. Cerminnya lalu berbeda hanya di sana. */
function strukturKarvon(): Struktur {
  const s = susun(KARVON)
  const cincin = s.cincin[0]
  const [KIRAL, RATA] = [4, [...cincin, 0, 7]]
  const p = s.p.map(ke3)
  for (const i of RATA) p[i].z = 0
  const pusat = cincin.reduce((c, i) => c.add(p[i]), v3(0, 0)).multiplyScalar(1 / 6)
  const luar = p[KIRAL].clone().sub(pusat).normalize()
  const arah = (naik: 1 | -1) => luar.clone().multiplyScalar(0.62).add(v3(0, 0, naik * 0.78)).normalize()
  const asal = ke3(s.p[KIRAL])
  const q = new THREE.Quaternion().setFromUnitVectors(ke3(s.p[8]).sub(asal).normalize(), arah(1))
  for (const i of [8, 9, 10]) for (const j of [i, ...s.h[i]]) p[j] = ke3(s.p[j]).sub(asal).applyQuaternion(q).add(p[KIRAL])
  p[s.h[KIRAL][0]] = p[KIRAL].clone().addScaledVector(arah(-1), 1.09)
  return { ...s, p: p.map((x) => x.toArray() as P3) }
}
const [REBAH, SK] = [-1.02, 0.54]
function buatCermin() {
  const grup = new THREE.Group()
  const s = strukturKarvon()
  const cabang = [8, 9, 10]
  /** Ujung cabang kuningnya setelah ditumpuk. `sisi`: di atas atau di bawah cincinnya. */
  const ujung = (sisi: 1 | -1) => ke3(s.p[10]).multiply(v3(1, 1, sisi)).multiplyScalar(SK).applyAxisAngle(v3(1, 0), REBAH)
  const warna = (i: number) => (cabang.includes(i) ? KUNING : undefined)
  const [kiri, kanan] = [false, true].map((cermin) => {
    const luar = new THREE.Group()
    const m = buatMolekul(s, { cermin, warna, huruf: false })
    m.grup.scale.setScalar(SK)
    luar.add(m.grup)
    luar.rotation.x = REBAH
    grup.add(luar)
    return { luar, isi: m.grup }
  })
  const kaca = new THREE.Mesh(balok(0.1, 4.6, 3), selaput('#9fd0ff', 0.9, 0.42))
  kaca.renderOrder = 2
  grup.add(kaca)
  return {
    grup,
    detak(u: number, waktu: number): Label[] {
      const [balik, dekat] = [lunak(clamp(u * 2, 0, 1)), lunak(clamp(u * 2 - 1, 0, 1))]
      const x = lerp(2.3, 0, dekat)
      const y = Math.sin(waktu * 1.2) * 0.05
      kiri.luar.position.set(-x, y, 0)
      kanan.luar.position.set(x, y, 0)
      // Dibalik dulu seperti membalik telapak tangan, supaya cincinnya menghadap arah yang sama.
      kanan.isi.rotation.y = balik * Math.PI
      kaca.visible = u < 0.03
      if (dekat > 0.9) return [
        { teks: 'Cabang ke atas', di: ujung(1), ke: [44, -56] },
        { teks: 'Cabang ke bawah', di: ujung(-1), ke: [36, 56] },
      ]
      return dekat > 0.05 ? [] : [
        { teks: 'Karvon', di: v3(-x, -2.6, 0), ke: [0, 0], jenis: 'judul' },
        { teks: balik > 0.5 ? 'Sudah dibalik' : 'Cerminnya', di: v3(x, -2.6, 0), ke: [0, 0], jenis: 'judul' },
      ]
    },
  }
}

// ================================================================ Membandingkan dua molekul
function buatBanding() {
  const grup = new THREE.Group()
  const isi = BANDING.map((x) => {
    const g = new THREE.Group()
    const dua = [x.a, x.b].map((n) => buatMolekul(n, { huruf: x.aksi !== 'sama' }))
    // Skala keduanya disamakan supaya ukurannya jujur.
    const skala = Math.min(1.2, 1.72 / Math.max(...dua.map((m) => m.lebar)))
    dua.forEach((m, i) => {
      m.grup.scale.setScalar(skala)
      m.grup.position.set(i ? XP : -XP, 0.2, 0)
      g.add(m.grup)
    })
    grup.add(g)
    return { g, dua: dua.map((m) => m.grup) }
  })
  grup.add(papan(4.4, 4.9, -XP, 0.1, '#e8f1ff', -2), papan(4.4, 4.9, XP, 0.1, '#fff3d9', -2))
  const tanda = { sama: '=', isomer: '≈', bukan: '≠' } as const
  const lambang = Object.fromEntries(Object.entries(tanda).map(([a, t]) => {
    const g = new THREE.Group()
    const huruf = tulisan(t, '#ffffff', 0.62)
    huruf.position.z = 0.3
    g.add(gambar([[cakram(0.62, 0.3).rotateX(Math.PI / 2), GELAP]]), huruf)
    g.position.set(0, -1.75, 0.6)
    grup.add(g)
    return [a, g]
  }))
  return {
    grup,
    detak(i: number, u: number, waktu: number): Label[] {
      const x = BANDING[i]
      isi.forEach((m, j) => (m.g.visible = i === j))
      const goyang = Math.sin(waktu * 0.8) * 0.22
      isi[i].dua[0].rotation.set(0.12, goyang, 0)
      // Molekul yang sama diputar setengah lingkaran sampai kembar.
      isi[i].dua[1].rotation.set(0.12, goyang, x.aksi === 'sama' ? naik(u, 0, 0.8) * Math.PI : 0)
      Object.entries(lambang).forEach(([a, m]) => {
        m.visible = a === x.aksi && u > 0.5
        m.scale.setScalar(clamp((u - 0.5) * 3, 0.01, 1))
      })
      const [a, b] = [rumus(x.a), rumus(x.b)]
      return [
        { teks: u > 0.5 ? a : 'Kiri', di: v3(-XP, -2.75, 0), ke: [0, 0], jenis: 'judul' },
        { teks: u > 0.5 ? b : 'Kanan', di: v3(XP, -2.75, 0), ke: [0, 0], jenis: 'judul' },
      ]
    },
  }
}

// ================================================================ Panggung
const [PINDAHAN, PUTAR, CERMIN, TANYA] = [0, 24, 48, 72]
const KOTAK: Record<number, Kotak> = { [PINDAHAN]: [8.8, 9, 0, 0.7], [PUTAR]: [9.4, 6.8, PUTAR, -0.2], [CERMIN]: [9.6, 6.6, CERMIN - 0.2, -0.1], [TANYA]: [9.4, 6.6, TANYA, -0.2] }
/** Derajat tiap satuan geseran tangan. */
const PER_X = 62
const geser = (l: Label[], x: number) => l.map((a) => ({ ...a, di: a.di.clone().setX(a.di.x + x) }))

export function ruangIsomer(alat: Alat): Ruang {
  return buatKerja(alat, 'isomer', { kotak: KOTAK, di: { cabang: PINDAHAN, putar: PUTAR, cermin: CERMIN, banding: TANYA }, jeda: { cabang: 2.6, putar: 2.2, cermin: 3 } }, (k) => {
    const grup = new THREE.Group()
    const [cabang, cocok, cermin, banding] = [buatCabang(), buatCocok(), buatCermin(), buatBanding()]
    ;[cocok, cermin].forEach((x, i) => (x.grup.position.x = [PUTAR, CERMIN][i]))
    const keping = [0, 1].map(() => ({ m: bungkus(buatC(KUNING)), rumah: v3(0, 0) }))
    grup.add(cabang.grup, cocok.grup, cermin.grup, banding.grup, ...keping.map((x) => x.m))
    const seret = buatSeret(alat, keping, 0.75, (i) => (k.langkah === 'cabang' && i === k.sudah ? [{ id: i, di: cabang.tuju[i] }] : []), () => void alat.tindak('cabang'))
    /** Karbon yang boleh dipegang sekarang: selalu yang di ujung rantainya. */
    let giliran = -1
    const sudut = buatSetel(alat, { awal: -165, dari: -1080, sampai: 1080, sasaran: 0, ulang: 360, dekat: 15, laju: 70, selesai: () => alat.tindak('putar') })
    return {
      grup,
      pegang: {
        cabang: { bidik: seret.bidik, tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => 0, bantu: () => seret.bantu(k.sudah) },
        putar: pegangSetel(sudut, (p) => alat.keBidang(p).x * PER_X, () => v3(PUTAR + XP, 0), 1.9),
      },
      masuk: () => void (k.mulai && k.lewat('putar') && sudut.langsung(0)),
      detak(nyata, waktu) {
        const w = alat.still ? 0 : waktu
        const buka = k.langkah === 'cabang'
        const n = k.lewat('cabang') ? 2 : buka ? k.sudah : 0
        const tanda = buka && n < 2 && !seret.isi[n].habis
        cabang.grup.visible = k.tampak(PINDAHAN)
        // Karbon yang bisa dipindah selalu yang di ujung rantainya sekarang.
        if (n < 2) keping[n].rumah.copy(cabang.p[4 - n])
        const jauh = n < 2 && keping[n].m.position.distanceTo(cabang.p[4 - n]) > 0.6
        const lc = cabang.grup.visible ? cabang.detak(n, w, nyata, alat.still || k.mulai, tanda, tanda && jauh) : []
        if (buka) {
          if (giliran !== n) {
            giliran = n
            seret.isi.forEach((x, i) => (x.habis = i !== n))
            if (n < 2) keping[n].m.position.copy(cabang.p[4 - n])
          }
          seret.detak(nyata, waktu)
        }
        keping.forEach(({ m }, i) => (m.visible = buka && i === n && !seret.isi[i].habis))

        sudut.detak(nyata, k.siap('putar'), k.jalan)
        cocok.grup.visible = k.tampak(PUTAR)
        const lp = cocok.grup.visible ? cocok.detak(sudut.kini) : []
        cermin.grup.visible = k.tampak(CERMIN)
        const lk = cermin.grup.visible ? cermin.detak(k.tahan('cermin', nyata), w) : []
        banding.grup.visible = k.tampak(TANYA)
        banding.grup.position.x = TANYA + k.goyang
        const lb = banding.grup.visible ? banding.detak(k.soal, k.u, w) : []
        if (k.panggung === TANYA) return geser(lb, TANYA)
        if (k.panggung === CERMIN) return geser(lk, CERMIN)
        if (k.panggung === PUTAR) return geser(lp, PUTAR)
        return k.siap('cabang') && n < 2 ? [...lc, { teks: seret.pegang ? 'Lepaskan di sini' : 'Pindahkan ke sini', di: cabang.tuju[n].clone(), ke: n ? [-20, 62] : [112, 6] }] : lc
      },
    }
  })
}

export function latihanIsomer(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [cabang, cocok, cermin, banding] = [buatCabang(), buatCocok(), buatCermin(), buatBanding()]
  const m = bungkus(buatC(KUNING))
  grup.add(cabang.grup, cocok.grup, cermin.grup, banding.grup, m)
  cabang.detak(0, 0, 0, true, true, false)
  const seret = latihSeret(alat, m, cabang.p[4].clone(), 0.75, cabang.tuju[0].clone(), () => latihan.beres())
  const putar = latihAyun(alat, 'x', 1.4, 5, () => v3(XP, 0), 1.9, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.4, 9, 0, 0.7],
    ganti() {
      seret.ulang()
      putar.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      cabang.grup.visible = p === 'cubit'
      cocok.grup.visible = p === 'kepal'
      cermin.grup.visible = p === 'dua'
      banding.grup.visible = p === 'tunjuk' || p === 'telapak'
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'cubit') return cabang.detak(+seret.terisi, 0, nyata, true, !seret.terisi, !seret.terisi && m.position.distanceTo(cabang.p[4]) > 0.6)
      if (p === 'kepal') return cocok.detak(putar.kini * PER_X - 100)
      if (p === 'dua') return cermin.detak(u, w)
      return banding.detak(p === 'tunjuk' ? 1 : 2, u, w)
    },
    pegang: { cubit: seret.pegang, kepal: putar.pegang },
  })
  return latihan.ruang
}
