import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang, Titik } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { garisSusun, kepingPlat } from '../adegan.ts'
import { GELAP, PLUS, UNGU, acak, balok, bolaTanda, buatGarisMedan, buatMuatan, buatPanah, putarGaris } from '../benda.ts'
import { garisMedan, medan, pangkalGaris } from '../hitung.ts'
import { ARAH, MUATAN, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Papan muatan dan garis medannya
/** Setengah jarak kedua lingkaran, dan tinggi papannya. */
const [XM, YP, JARI] = [1.6, 0.75, 0.37]
const LINGKAR = [v3(-XM, YP, 0.1), v3(XM, YP, 0.1)]
const RAK = MUATAN.map((_, i) => v3(-2.3 + i * 2.3, -3.15, 0.5))
const BATAS = { x: 3.7, y: 2.75 }
/** Jalur yang ditelusuri siswa: satu garis lengkung di atas dipol. */
const DIPOL = [{ q: 1, x: -XM, y: 0 }, { q: -1, x: XM, y: 0 }]
export const JALUR = garisMedan(DIPOL, pangkalGaris(DIPOL, 14, JARI)[2].dari, 1, { x: 9, y: 9 }, 0.05, JARI).map(([x, y]) => v3(x, y + YP, 0.45))
const titikJalur = (s: number, hasil = v3(0, 0)) => {
  const k = clamp(s, 0, 1) * (JALUR.length - 1)
  const i = Math.min(JALUR.length - 2, Math.floor(k))
  return hasil.lerpVectors(JALUR[i], JALUR[i + 1], k - i)
}
type Isi = -1 | 0 | 1 | null
function buatPeta() {
  const grup = new THREE.Group()
  const satu = (arah: 1 | -1) => {
    const m = [{ q: arah, x: -XM, y: 0 }]
    const bidang = pangkalGaris(m, 16, JARI).map((g) => garisMedan(m, g.dari, arah, BATAS, 0.05, JARI))
    return putarGaris(arah > 0 ? bidang : bidang.map((g) => g.toReversed()), [0])
  }
  const jenis = { p: [satu(1)], m: [satu(-1)], pm: [garisSusun('dipol', true), garisSusun('dipol', false)], pp: [garisSusun('sejenis', true), garisSusun('sejenis', false)] }
  const garis = Object.entries(jenis).map(([id, semua]) => {
    const g = semua.map((x, i) => buatGarisMedan(x, i ? '#a9a0ef' : UNGU, i ? 0.018 : 0.028))
    for (const x of g) {
      x.grup.position.y = YP
      grup.add(x.grup)
    }
    return { id, g }
  })
  const muatan = LINGKAR.map((d) => {
    const m = buatMuatan(0.42)
    m.grup.position.copy(d)
    grup.add(m.grup)
    return m
  })
  const slot = LINGKAR.map((d) => {
    const m = gambar([[new THREE.TorusGeometry(0.52, 0.07, 10, 40), '#ffffff'], [cakram(0.46, 0.05).rotateX(Math.PI / 2).translate(0, 0, -0.06), '#d8d3f5']])
    m.position.copy(d)
    grup.add(m)
    return m
  })
  let geser = 0
  return {
    grup,
    detak(kiri: Isi, kanan: Isi, nyata: number) {
      geser += nyata * 0.8
      const id = kiri === 1 ? (kanan === -1 ? 'pm' : kanan === 1 ? 'pp' : 'p') : kiri === -1 ? 'm' : ''
      for (const x of garis) for (const g of x.g) if ((g.grup.visible = x.id === id)) g.jalan(geser)
      ;[kiri, kanan].forEach((q, i) => {
        muatan[i].grup.visible = q !== null
        slot[i].visible = q === null
        if (q !== null) muatan[i].atur(q)
      })
    },
  }
}
/** Bola yang ditelusurkan di jalurnya, dengan panah arah medan di titik itu. */
function buatPenelusur() {
  const grup = new THREE.Group()
  const kurva = new THREE.CatmullRomCurve3(JALUR.filter((_, i) => i % 3 === 0 || i === JALUR.length - 1))
  const N = 60
  const jejak = buatBanyak([[new THREE.SphereGeometry(0.1, 12, 9), KUNING]], N)
  const alas = new THREE.Mesh(new THREE.TubeGeometry(kurva, 90, 0.055, 8), datar('#ffffff'))
  alas.renderOrder = 1
  const pena = gambar([[bola(0.27), KUNING]])
  const panah = buatPanah('#2fa36b', 0.095)
  grup.add(alas, jejak, pena, panah.grup)
  const [a, arah] = [v3(0, 0), v3(0, 0)]
  return {
    grup,
    detak(s: number) {
      titikJalur(s, a)
      pena.position.copy(a)
      const [ex, ey] = medan(DIPOL, a.x, a.y - YP)
      // Panahnya sedikit lebih panjang di tempat yang medannya kuat.
      panah.atur(a.clone().setZ(0.75), arah.set(ex, ey, 0), clamp(0.85 + 0.35 * Math.log10(Math.hypot(ex, ey) * 3), 0.8, 1.6))
      for (let i = 0; i < N; i++) taruh(jejak, i, titikJalur(i / (N - 1), a), i / (N - 1) <= s ? 1 : 0)
    },
  }
}
/** Titik di jalur yang paling dekat dengan kursor, hanya di sekitar tempat bolanya sekarang. */
function ikuti(alat: Alat, p: Titik, s: number) {
  const q = alat.keBidang(p, 0.45)
  let [baik, jauh] = [s, 1.25]
  for (let k = s; k <= Math.min(1, s + 0.16); k += 0.008) {
    const d = titikJalur(k).distanceTo(q)
    if (d < jauh) [baik, jauh] = [k, d]
  }
  return baik > 0.97 ? 1 : baik
}
const alasRak = () => gambar([[balok(7.4, 0.26, 1.3, 0, -3.85, 0.3, 0.1), '#d9a066'], ...RAK.map((p): Bagian => [cakram(0.42, 0.12, 0.34).translate(p.x, -3.66, 0.5), '#b98250'])])
const buatKeping = (q: number) => {
  const m = buatMuatan(0.42)
  m.atur(q)
  return m.grup
}

// ================================================================ Cerobong dengan penangkap debu
const [LEBAR, BAWAH, ATAS] = [1.62, -3.1, 2.1]
function buatCerobong(alat: Alat) {
  const grup = new THREE.Group()
  const bata: Bagian[] = []
  for (let b = 0; b < 13; b++) for (const s of [-1, 1]) bata.push([balok(0.62, 0.38, 1.9, s * (LEBAR + 0.55 + (b % 2 ? 0.05 : 0)), BAWAH + 0.2 + b * 0.41, 0, 0.07), (b + (s > 0 ? 1 : 0)) % 2 ? '#d97a5e' : '#c9664d'])
  const kawat = gambar([-0.55, 0, 0.55].map((z): Bagian => [cakram(0.05, 4.5).translate(0, -0.45, z), '#3f8fd0']).concat([[balok(1, 0.16, 1.5, 0, 1.86, 0, 0.05), GELAP]]))
  const tanda = gambar([-2.2, -1.1, 0, 1.1].flatMap((y) => bolaTanda(-1, 0.17).map(([g, w]): Bagian => [g.translate(0, y, 0.72), w])))
  const keping = [-1, 1].map((s) => {
    const m = gambar([[balok(0.18, 4.5, 1.7, 0, 0, 0, 0.05), PLUS], ...[-1.6, -0.55, 0.55, 1.6].flatMap((y) => bolaTanda(1, 0.17, '#ffffff').map(([g, w], k): Bagian => [g.translate(0, y, 0.92), k ? '#c2331f' : w]))])
    m.position.set(s * (LEBAR + 0.02), -0.45, 0)
    return m
  })
  // Lapisan debu yang makin tebal di kedua keping.
  const lapis = [-1, 1].map((s) => {
    const m = gambar([[balok(1, 4.2, 1.5, -s * 0.5, 0, 0, 0.1), '#6f748c']])
    m.position.set(s * (LEBAR - 0.08), -0.45, 0.02)
    return m
  })
  const N = 90
  const [debu, negatif] = [buatBanyak([[new THREE.IcosahedronGeometry(0.13, 1), '#5c6178']], N), buatBanyak(bolaTanda(-1, 0.13, '#5c6178').map(([g, w], i): Bagian => [g, i ? '#bfe3ff' : w]), N)]
  const NP = 22
  const kepul = buatBanyak([[new THREE.SphereGeometry(0.62, 16, 12), '#7a8099']], NP)
  const bersih = buatBanyak([[new THREE.SphereGeometry(0.4, 14, 10), '#ffffff']], NP)
  grup.add(gambar([...bata, [balok(5.4, 0.34, 2.2, 0, BAWAH - 0.15, 0, 0.1), GELAP], ...[-1, 1].map((s): Bagian => [balok(0.86, 0.26, 2.1, s * (LEBAR + 0.55), ATAS + 0.24, 0, 0.08), GELAP])]), kawat, tanda, ...keping, ...lapis, debu, negatif, kepul, bersih)
  const p = v3(0, 0)
  let alir = 0
  return {
    grup,
    /** `u`: sejauh mana medannya sudah menyala. */
    detak(u: number, nyata: number) {
      if (!alat.still) alir = (alir + nyata * 0.16) % 1
      const kuat = lunak(clamp(u * 2.2, 0, 1))
      tanda.visible = u > 0.03
      for (let i = 0; i < N; i++) {
        const v = (i / N + alir) % 1
        const sisi = i % 2 ? 1 : -1
        const x0 = sisi * (0.25 + acak(i) * 1.05)
        // Setelah melewati kawat, debunya bermuatan negatif lalu ditarik ke keping.
        const bermuatan = kuat > 0.05 && v > 0.14 + acak(i + 5) * 0.12
        const tarik = clamp((v - 0.2) * 2.6 * kuat * (0.8 + acak(i + 9) * 0.5), 0, 1)
        p.set(lerp(x0, sisi * (LEBAR - 0.28), tarik), lerp(BAWAH + 0.1, ATAS + 0.3, v), (acak(i + 3) - 0.5) * 1.1 + 0.2)
        const s = tarik >= 1 ? 0 : Math.min(1, v * 8, (1 - v) * 9)
        taruh(debu, i, p, bermuatan ? 0 : s)
        taruh(negatif, i, p, bermuatan ? s : 0)
      }
      lapis.forEach((m) => {
        m.visible = u > 0.12
        m.scale.x = Math.max(0.001, clamp(u - 0.1, 0, 0.9) * 0.36)
      })
      for (let i = 0; i < NP; i++) {
        const v = (i / NP + alir * 1.4) % 1
        p.set(Math.sin(i * 2.4) * 0.8 + v * v * 2.2, ATAS + 0.4 + v * 2.5, Math.cos(i * 1.7) * 0.5 - 0.3)
        const s = Math.min(1, v * 6, (1 - v) * 3) * (0.6 + v)
        taruh(kepul, i, p, s * (1 - kuat * 0.999))
        taruh(bersih, i, p, i % 3 ? 0 : s * kuat * 0.7)
      }
    },
    label: (x: number, u: number): Label[] =>
      u < 0.05
        ? [{ teks: 'Asap penuh debu', di: v3(x + 0.8, ATAS + 1.3, 0.4), ke: [90, -10] }]
        : [{ teks: 'Keping positif', di: v3(x + LEBAR, 0.6, 0.9), ke: [96, -30] }, { teks: 'Kawat negatif', di: v3(x, 1.1, 0.8), ke: [-150, -40] }, ...(u > 0.75 ? [{ teks: 'Asapnya bersih', di: v3(x + 0.8, ATAS + 1.3, 0.4), ke: [90, -10] as [number, number] }] : [])],
  }
}

// ================================================================ Muatan yang dilepas di dalam medan
function buatUji(alat: Alat) {
  const grup = new THREE.Group()
  const [plat, dua] = [new THREE.Group(), new THREE.Group()]
  const garis = [buatGarisMedan(garisSusun('keping', true)), buatGarisMedan(garisSusun('keping', false), '#a9a0ef', 0.018)]
  const garis2 = [buatGarisMedan(garisSusun('sejenis', true)), buatGarisMedan(garisSusun('sejenis', false), '#a9a0ef', 0.018)]
  const [a, b] = [kepingPlat(1), kepingPlat(-1)]
  a.position.x = -1.62
  b.position.x = 1.62
  plat.add(a, b, ...garis.map((g) => g.grup))
  for (const x of [-1.6, 1.6]) {
    const m = buatMuatan(0.38)
    m.atur(1)
    m.grup.position.x = x
    dua.add(m.grup)
  }
  dua.add(...garis2.map((g) => g.grup))
  dua.scale.setScalar(0.92)
  const isi: Record<string, THREE.Object3D> = {
    proton: gambar(bolaTanda(1, 0.32)),
    elektron: gambar(bolaTanda(-1, 0.26)),
    debu: gambar([[new THREE.IcosahedronGeometry(0.36, 1), '#5c6178'], ...[[-0.14, 0.1], [0.16, -0.08]].flatMap(([x, y]) => bolaTanda(-1, 0.13).map(([g, w]): Bagian => [g.translate(x, y, 0.32), w]))]),
    neutron: gambar([[bola(0.32), '#c3cbdc']]),
    tengah: gambar(bolaTanda(1, 0.24, KUNING).map(([g, w], i): Bagian => [g, i ? TINTA : w])),
  }
  const panah = [buatPanah('#2fa36b', 0.1), buatPanah('#2fa36b', 0.1)]
  const arahE = buatPanah(UNGU, 0.12)
  grup.add(plat, dua, ...Object.values(isi), ...panah.map((x) => x.grup), arahE.grup)
  const [KANAN, KIRI] = [v3(1, 0), v3(-1, 0)]
  let geser = 0
  return {
    grup,
    /** `n`: soal ke berapa. `u`: sejauh mana jawabannya sudah diperagakan. */
    detak(n: number, u: number, nyata: number, waktu: number) {
      geser += nyata * 0.8
      const x = ARAH[n]
      const tengah = x.isi === 'tengah'
      plat.visible = !tengah
      dua.visible = tengah
      for (const g of tengah ? garis2 : garis) g.jalan(geser)
      const muncul = clamp(u * 5, 0, 1)
      const lari = clamp(u * 1.5 - 0.35, 0, 1) ** 2
      const sisi = x.aksi === 'searah' ? 1 : x.aksi === 'lawan' ? -1 : 0
      const goyang = !alat.still && u < 0.02 ? Math.sin(waktu * 2) * 0.03 : 0
      const px = sisi * lari * 1.12
      for (const [id, m] of Object.entries(isi)) {
        m.visible = id === x.isi
        m.position.set(px, goyang, 0.75)
      }
      arahE.atur(v3(-0.85, 2.15, 0.3), KANAN, tengah ? 0 : 1.7)
      if (tengah) {
        // Dua dorongan yang sama besar dari kiri dan kanan.
        panah[0].atur(v3(0.3, 0, 0.9), KANAN, 0.85 * muncul)
        panah[1].atur(v3(-0.3, 0, 0.9), KIRI, 0.85 * muncul)
      } else {
        panah[0].atur(v3(px + sisi * 0.34, goyang, 0.95), sisi < 0 ? KIRI : KANAN, sisi ? 0.95 * muncul * (1 - lari * 0.75) : 0)
        panah[1].atur(v3(0, 0), KANAN, 0)
      }
    },
    label(x: number, n: number, u: number): Label[] {
      const tengah = ARAH[n].isi === 'tengah'
      const nama = { proton: 'Proton', elektron: 'Elektron', debu: 'Debu bermuatan', neutron: 'Neutron', tengah: 'Muatan uji' }[ARAH[n].isi]
      return [
        ...(u < 0.3 || ARAH[n].aksi === 'diam' ? [{ teks: nama, di: v3(x, -0.25, 0.9), ke: [0, 60] as [number, number] }] : []),
        ...(tengah ? [] : [{ teks: 'Arah medan', di: v3(x, 2.25, 0.3), ke: [0, -28] as [number, number] }]),
        ...(u > 0.1 && ARAH[n].aksi === 'diam' ? [{ teks: tengah ? 'Saling meniadakan' : 'Gayanya nol', di: v3(x, 0.3, 0.9), ke: [0, -76] as [number, number] }] : []),
      ]
    },
  }
}

const [PAPAN, ASAP, UJI] = [0, 24, 48]
const KOTAK: Record<number, Kotak> = { [PAPAN]: [8.4, 7.9, 0, -0.1], [ASAP]: [7.6, 8.9, ASAP + 0.2, 0.55], [UJI]: [6.4, 5.4, UJI, 0.25] }

export function ruangPeta(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [peta, telusur, asap, uji, alas] = [buatPeta(), buatPenelusur(), buatCerobong(alat), buatUji(alat), alasRak()]
  asap.grup.position.x = ASAP
  uji.grup.position.x = UJI
  const keping = MUATAN.map((m, i) => ({ m: bungkus(buatKeping(m.q)), rumah: RAK[i] }))
  grup.add(peta.grup, telusur.grup, asap.grup, uji.grup, alas, ...keping.map((k) => k.m))
  const panggung = buatPanggung(alat, KOTAK, PAPAN)
  let [n, s, lihat, nyala, nyalaTuju] = [0, 0, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  /** Muatan yang baru dipasang: garisnya diperlihatkan dulu, juga kalau belum tepat. */
  let coba: { k: number; sisa: number; di: number } | null = null
  let [mulai, oto, pegang] = [true, false, false]
  const seret = buatSeret(alat, keping, 0.75, () => (coba ? [] : [{ id: 0, di: LINGKAR[Math.min(n, 1)] }]), (k) => {
    coba = { k, sisa: 2.1, di: Math.min(n, 1) }
    alat.tindak(MUATAN[k].aksi)
  })
  const memasang = () => langkah === 'muatan' && !coba && !tunggu
  const menelusuri = () => langkah === 'telusur' && !coba && !tunggu

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('peta'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? ARAH.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      n = ke > 0 ? 2 : sudah
      if ((l?.id ?? 'usai') === langkah) return
      if (!mulai) tunggu = { telusur: 1.8, asap: 2 }[langkah] ?? 0
      langkah = l?.id ?? 'usai'
      if (ke > 1) s = 1
      if (ke > 2) nyalaTuju = 1
      if (mulai) [lihat, nyala] = [s, nyalaTuju]
      panggung.ke(ke > 2 ? UJI : ke > 1 ? ASAP : PAPAN)
      oto = pegang = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.8) >= 1) jawab = null
      if (coba && (coba.sisa -= nyata) <= 0) {
        seret.kembali(coba.k, true)
        coba = null
      }
      panggung.detak(nyata, !jawab && !tunggu)
      const jalan = alat.still ? 0 : nyata

      peta.grup.visible = panggung.tampak(PAPAN)
      const memilih = langkah === 'muatan' || !!coba
      alas.visible = peta.grup.visible && memilih
      if (memilih) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = alas.visible && !seret.isi[i].habis))
      if (peta.grup.visible) {
        const isi: Isi[] = [n > 0 ? 1 : null, n > 1 ? -1 : null]
        if (coba) isi[coba.di] = MUATAN[coba.k].q
        peta.detak(isi[0], isi[1], jalan)
        peta.grup.position.x = goyang && !alat.still && memilih ? Math.sin(goyang * 26) * goyang * 0.06 : 0
      }
      telusur.grup.visible = peta.grup.visible && !memilih
      if (menelusuri() && (oto || dorong > 0) && !pegang) s = Math.min(1, s + nyata * 0.34)
      lihat = alat.still ? s : damp(lihat, s, 16, nyata)
      if (telusur.grup.visible) telusur.detak(s >= 1 && lihat > 0.985 ? 1 : lihat)
      if (menelusuri() && s >= 1 && lihat > 0.98) alat.tindak('telusur')

      asap.grup.visible = panggung.tampak(ASAP)
      nyala = alat.still ? nyalaTuju : damp(nyala, nyalaTuju, 6, nyata)
      if (asap.grup.visible) asap.detak(nyala, nyata)

      uji.grup.visible = panggung.tampak(UJI)
      const ke = jawab ? jawab.ke : Math.min(hitung, ARAH.length - 1)
      const u = jawab ? jawab.u : hitung >= ARAH.length ? 1 : 0
      if (uji.grup.visible) {
        uji.detak(ke, u, jalan, waktu)
        uji.grup.position.x = UJI + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      if (panggung.bergeser()) ruang.label = []
      else if (panggung.kini === ASAP) ruang.label = asap.label(ASAP, nyala)
      else if (panggung.kini === UJI) ruang.label = uji.label(UJI, ke, u)
      else if (memilih) ruang.label = memasang() ? [{ teks: seret.pegang ? 'Lepaskan di sini' : n ? 'Garisnya masuk ke sini' : 'Garisnya keluar dari sini', di: LINGKAR[Math.min(n, 1)].clone(), ke: [n ? 10 : -10, -84] }] : []
      else ruang.label = [{ teks: lihat > 0.985 ? 'Berakhir di negatif' : lihat < 0.04 ? 'Mulai dari positif' : 'Arah medan', di: titikJalur(lihat).add(v3(0, 0.1, 0.4)), ke: [lihat > 0.5 ? 70 : -30, -74] }]
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu || panggung.pindah()) return null
        // Memilih muatannya adalah tugas siswa, jadi yang ditandai lingkarannya.
        if (memasang()) return seret.pegang ? seret.bidik() : { di: LINGKAR[Math.min(n, 1)], r: 1, kena: false }
        return menelusuri() ? { di: titikJalur(lihat), r: 0.62, kena: pegang } : null
      },
      tekan(p) {
        if (memasang()) seret.tekan(p)
        else if (menelusuri()) ((oto = false), (pegang = true), (s = ikuti(alat, p, s)))
      },
      gerak(p) {
        seret.gerak(p)
        if (pegang && menelusuri()) s = ikuti(alat, p, s)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        pegang = false
      },
      // Debu yang sudah menempel tidak lepas lagi.
      alirkan: (u) => void (langkah === 'asap' && (nyalaTuju = Math.max(nyalaTuju, u))),
      bantu(aksi) {
        if (memasang()) {
          const i = MUATAN.findIndex((m) => m.aksi === aksi)
          seret.bantu(i < 0 ? (n ? 2 : 0) : i)
        } else oto = menelusuri()
      },
      maju: () => s,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || !!coba || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
/** Latihan menelusuri berhenti di tengah jalan. */
const CUKUP = 0.4
export function latihanPeta(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [peta, telusur, asap, uji, alas] = [buatPeta(), buatPenelusur(), buatCerobong(alat), buatUji(alat), alasRak()]
  let [s, lihat, nyala, terisi, pegang] = [0, 0, 0, false, false]
  const keping = bungkus(buatKeping(1))
  const seret = buatSeret(alat, [{ m: keping, rumah: RAK[1] }], 0.75, () => [{ id: 0, di: LINGKAR[0] }], () => {
    terisi = true
    latihan.beres()
  })
  const maju = (p: Titik) => {
    s = Math.min(CUKUP, ikuti(alat, p, s))
    if (s >= CUKUP) latihan.beres()
  }
  grup.add(peta.grup, telusur.grup, asap.grup, uji.grup, alas, keping)
  // Cerobongnya tinggi, jadi dikecilkan supaya muat di bingkai latihan yang sama.
  asap.grup.scale.setScalar(0.86)
  asap.grup.position.y = -0.55
  uji.grup.scale.setScalar(1.2)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [8.4, 7.9, 0, -0.1],
    ganti() {
      ;[s, lihat, nyala, terisi, pegang] = [0, 0, 0, false, false]
      seret.ulang()
    },
    detak(p, u, nyata, waktu) {
      const jalan = alat.still ? 0 : nyata
      peta.grup.visible = p === 'cubit' || p === 'tunjuk'
      telusur.grup.visible = p === 'tunjuk'
      alas.visible = p === 'cubit'
      keping.visible = p === 'cubit' && !terisi
      asap.grup.visible = p === 'telapak'
      uji.grup.visible = p === 'kepal'
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        peta.detak(terisi ? 1 : null, null, jalan)
        return terisi ? [] : [{ teks: 'Lingkaran kosong', di: LINGKAR[0].clone(), ke: [-10, -84] }]
      }
      if (p === 'tunjuk') {
        peta.detak(1, -1, jalan)
        lihat = alat.still ? s : damp(lihat, s, 16, nyata)
        telusur.detak(lihat)
        return [{ teks: 'Arah medan', di: titikJalur(lihat).add(v3(0, 0.1, 0.4)), ke: [-30, -74] }]
      }
      if (p === 'telapak') {
        nyala = Math.max(nyala, u)
        asap.detak(nyala, nyata)
        return asap.label(0, nyala).map((l) => ({ ...l, di: l.di.multiplyScalar(0.86).setY(l.di.y - 0.55) }))
      }
      if (p !== 'kepal') return []
      uji.detak(1, u, jalan, waktu)
      return uji.label(0, 1, u).map((l) => ({ ...l, di: l.di.multiplyScalar(1.2) }))
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      tunjuk: {
        bidik: () => ({ di: titikJalur(lihat), r: 0.62, kena: pegang }),
        tekan(p) {
          pegang = true
          maju(p)
        },
        gerak: (p) => void (pegang && maju(p)),
        lepas: () => void (pegang = false),
        maju: () => s / CUKUP,
        bantu() {
          s = CUKUP
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
