import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, gambar, panah, pipa, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { putarKe, sebar, type Alat, type Ruang, type Titik } from '../../jelajah/ruang.ts'
import { buatSeret, lunak, pegas } from '../../jelajah/seret.ts'
import { buatPelat, panahIkatan } from '../adegan.ts'
import { ATOM, buatBanyak, buatKerumunanAir, buatRangka, ke3, lambang, muatanNegatif, tongkat } from '../benda.ts'
import { MOLEKUL, arahDomain, banyakDomain, jumlahTarikan, molekul } from '../susunan.ts'
import { KUTUB, polar } from './aturan.ts'
import { buatMeja, ruangIsi } from './meja.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const ATAS = v3(0, 1)
const HADAP = v3(0, 0, 1)
const UNGU = '#8a63d2'
const EKOR = '#ffd25e'

// ================================================================ Timbangan tarikan
/** Sepotong rantai minyak: enam karbon berselang-seling, semuanya terikat hidrogen. */
function buatRantai() {
  const grup = new THREE.Group()
  const karbon = Array.from({ length: 6 }, (_, i) => v3((i - 2.5) * 0.84, i % 2 ? 0.26 : -0.26))
  const hidrogen = karbon.flatMap((c, i) => {
    const y = i % 2 ? 1 : -1
    const arah = [v3(0, y * 0.56, 0.42), v3(0, y * 0.56, -0.42), ...(i === 0 || i === 5 ? [v3(i ? 0.66 : -0.66, y * -0.22)] : [])]
    return arah.map((a) => ({ c, h: a.add(c) }))
  })
  const [rc, rh] = [0.41, 0.28]
  grup.add(
    gambar([
      ...karbon.map((c): Bagian => [bola(rc, c.x, c.y, c.z), ATOM.C[0]]),
      ...hidrogen.map(({ h }): Bagian => [bola(rh, h.x, h.y, h.z), ATOM.H[0]]),
      ...karbon.slice(1).map((c, i): Bagian => [tongkat(karbon[i], c, 0.1), '#c9d3e6']),
      ...hidrogen.map(({ c, h }): Bagian => [tongkat(c, h, 0.08), '#c9d3e6']),
    ]),
  )
  for (const [u, r, di] of [...karbon.map((c) => ['C', rc, c] as const), ...hidrogen.map(({ h }) => ['H', rh, h] as const)]) {
    const l = lambang(u, r)
    l.position.copy(di)
    grup.add(l)
  }
  return grup
}

/** Molekul di antara dua pelat. Setelah dijawab, pelatnya bermuatan dan molekul yang polar berputar. */
function buatTimbangan(id: (typeof KUTUB)[number]) {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  grup.add(isi)
  if (id === 'minyak') {
    const rantai = buatRantai()
    rantai.scale.setScalar(0.88)
    rantai.rotation.x = 0.25
    isi.add(rantai)
    return { grup, isi, nama: 'Rantai minyak', tuju: 0, jumlah: null, ujung: v3(0, 0) }
  }
  const x = molekul(id)
  const JEDA = 0.82
  const r = buatRangka(x, JEDA)
  r.letak(arahDomain(banyakDomain(x), x.bebas))
  panahIkatan(x, r, JEDA)
  r.grup.scale.setScalar(Math.min(1, 2.3 / r.luas))
  if (id === 'CHCl3') r.grup.rotation.y = 0.35
  isi.add(r.grup)
  const total = ke3(jumlahTarikan(x))
  const jumlah = polar(id) ? panah(1.5, UNGU, 0.15) : null
  if (jumlah) {
    jumlah.quaternion.setFromUnitVectors(v3(1, 0), total.normalize())
    jumlah.position.copy(total).multiplyScalar(0.8).setZ(0.5)
    isi.add(jumlah)
  }
  // Ujung negatifnya menghadap pelat positif di kanan.
  return { grup, isi, nama: x.rumus, tuju: jumlah ? -Math.atan2(total.y, total.x) : 0, jumlah, ujung: total.clone().multiplyScalar(1.7) }
}

// ================================================================ Piring, minyak, air, dan sabun
/** Permukaan piringnya. */
const DASAR = -2.15
const [RX, RY, RZ] = [1.95, 1.4, 1.45]
const PUSAT = v3(0, DASAR, -0.3)
/** Tiga arah pertama untuk sabun yang dipasang siswa, sisanya untuk sabun yang ikut berdatangan. */
const UTAMA = [v3(-0.78, 0.5, 0.42), v3(0.02, 0.86, 0.5), v3(0.8, 0.46, 0.42)].map((a) => a.normalize())
const LAIN = Array.from({ length: 44 }, (_, i) => sebar(i, 44)).filter((a) => a.y > 0.14 && a.z > -0.5 && UTAMA.every((b) => a.angleTo(b) > 0.42))

const geoEkor = (r: number, panjang: number, awal: number) => pipa(Array.from({ length: 8 }, (_, i) => v3((i % 2 ? 1 : -1) * 0.075, -awal - (i / 7) * panjang)), r, 28, 7)
/** Kepala di titik nol, ekor ke bawah. */
function buatSabun() {
  const g = muatanNegatif(0.29)
  g.add(gambar([[geoEkor(0.062, 1.25, 0.24), EKOR]]))
  return g
}

function buatMisel(r: number) {
  const g = new THREE.Group()
  const arah = Array.from({ length: 26 }, (_, i) => sebar(i, 26))
  g.add(
    gambar([
      ...arah.map((a): Bagian => [bola(r * 0.25, a.x * r * 1.28, a.y * r * 1.28, a.z * r * 1.28), BIRU]),
      ...arah.map((a): Bagian => [tongkat(a.clone().multiplyScalar(r * 0.45), a.clone().multiplyScalar(r * 1.1), r * 0.055), EKOR]),
    ]),
  )
  const minyak = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), selaput('#f5b83d', 0.8, 0.72))
  minyak.renderOrder = 2
  g.add(minyak)
  return g
}

function buatSpons() {
  const lubang = Array.from({ length: 13 }, (_, i): Bagian => [bola(0.055 + (i % 3) * 0.022, -0.78 + ((i * 7) % 13) * 0.13, 0.02 + ((i * 5) % 7) * 0.085, 0.61, 1, 0.8, 0.35), '#d9a521'])
  return gambar([[new RoundedBoxGeometry(1.9, 0.72, 1.2, 4, 0.14).translate(0, 0.28, 0), '#ffd95e'], [new RoundedBoxGeometry(1.92, 0.24, 1.22, 3, 0.08).translate(0, -0.14, 0), '#3fa77d'], ...lubang])
}

function bintang(r: number) {
  const s = new THREE.Shape(Array.from({ length: 8 }, (_, i) => new THREE.Vector2(Math.sin((i / 4) * Math.PI) * (i % 2 ? r * 0.3 : r), Math.cos((i / 4) * Math.PI) * (i % 2 ? r * 0.3 : r))))
  return gambar([[new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), KUNING]])
}
const KILAU = [v3(-2.1, -1.5, 1), v3(-0.7, -1.85, 1.6), v3(1.1, -1.7, 1.4), v3(2.3, -1.2, 0.6), v3(0.2, -0.75, 0.2)]

/** Lima jalur air: tinggi di atas minyaknya, dan letaknya ke depan atau ke belakang. */
const JALUR = [[0, 1.25], [0, -0.7], [0.86, 0.35], [0.86, -1.3], [1.72, -0.4]] as const
const [PER_JALUR, SETENGAH] = [11, 6.2]

/** Semua yang ada di piring. Nilai di `s` adalah tujuannya, dan bendanya menyusul pelan-pelan. */
function buatDapur(alat: Alat, x0: number) {
  const grup = new THREE.Group()
  grup.position.x = x0
  const profil = [[0, -0.1], [2.55, -0.06], [3.44, 0.38], [3.42, 0.46], [3.25, 0.42], [2.5, 0.08], [2.05, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y))
  const piring = gambar([
    [new THREE.LatheGeometry(profil, 72), '#ffffff'],
    [new THREE.TorusGeometry(3.4, 0.07, 8, 96).rotateX(Math.PI / 2).translate(0, 0.45, 0), '#1967d6'],
    [new THREE.TorusGeometry(2.42, 0.03, 6, 96).rotateX(Math.PI / 2).translate(0, 0.075, 0), '#7cb8ff'],
  ])
  piring.position.set(0, DASAR, -0.6)
  piring.rotation.x = 0.1

  const kulit = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 24, 0, Math.PI * 2, 0, Math.PI / 2), selaput('#f5b83d', 0.84, 0.62))
  kulit.renderOrder = 2
  const rantai = gambar(
    Array.from({ length: 7 }, (_, i): Bagian => {
      const a = sebar(i, 7)
      return [geoEkor(0.05, 0.95, -0.47).rotateZ(i * 1.3).translate(a.x * 0.95, 0.42 + Math.abs(a.y) * 0.3, a.z * 0.5), '#b87d10']
    }),
  )
  const minyak = new THREE.Group()
  minyak.position.copy(PUSAT)
  kulit.scale.set(RX, RY, RZ)
  minyak.add(kulit, rantai)

  const tempel = UTAMA.map(buatSabun)
  const ramai = buatBanyak([[new THREE.SphereGeometry(0.27, 18, 13), BIRU], [geoEkor(0.062, 1.05, 0.22), EKOR]], LAIN.length)
  const misel = [0.66, 0.56, 0.5].map(buatMisel)
  const spons = buatSpons()
  const air = buatKerumunanAir(JALUR.length * PER_JALUR)
  const manik = buatBanyak([[new THREE.SphereGeometry(0.05, 8, 6), '#ffffff']], JALUR.length * PER_JALUR * 2)
  const BUSA = 26
  const busa = buatBanyak([[new THREE.SphereGeometry(1, 16, 12), '#ffffff']], BUSA)
  const kilau = KILAU.map((p, i) => {
    const b = bintang(0.46 - (i % 3) * 0.1)
    b.position.copy(p)
    return b
  })
  grup.add(piring, minyak, ...tempel, ramai, ...misel, spons, air, manik, busa, ...kilau)

  /** `lepas`: bagian minyak yang sudah terangkat. `hanyut`: seberapa jauh misel terbawa air. */
  const s = { banjir: 0, lepas: 0, sabun: [false, false, false], ramai: 0, hanyut: 0, spons: false, busa: 0, kilau: 0 }
  const k = { banjir: 0, lepas: 0, ramai: 0, hanyut: 0, spons: 0, busa: 0, kilau: 0, jalan: 0 }
  const muncul = misel.map(() => 0)
  const sponsX = { kini: 2.2, tuju: 2.2 }
  const [m, q, p, z, besar] = [new THREE.Matrix4(), new THREE.Quaternion(), v3(0, 0), v3(0, 0), v3(1, 1, 1)]
  const letakkan = (mesh: THREE.InstancedMesh, i: number, di: THREE.Vector3, putar: THREE.Quaternion, r: number) => mesh.setMatrixAt(i, m.compose(di, putar, besar.setScalar(Math.max(0.001, r))))
  /** Skala kubah minyaknya sekarang. */
  const kubah = () => Math.sqrt(Math.max(0, 1 - k.lepas))
  /** Titik di permukaan minyak ke arah `a`, dan arah keluarnya. */
  function permukaan(a: THREE.Vector3, di: THREE.Vector3, keluar: THREE.Vector3) {
    const r = kubah()
    keluar.set(a.x / RX, a.y / RY, a.z / RZ).normalize()
    return di.set(a.x * RX * r, a.y * RY * r, a.z * RZ * r).add(PUSAT).addScaledVector(keluar, 0.2)
  }
  const puncak = (x: number) => DASAR + RY * kubah() * Math.sqrt(Math.max(0, 1 - (x / (RX * kubah() + 1e-3)) ** 2))
  const lurus = new THREE.Quaternion()

  return {
    grup,
    s,
    sponsX,
    misel,
    /** Letak sabun utama ke-i di ruang, dan arah kepalanya. */
    tempat(i: number) {
      const keluar = v3(0, 0)
      const di = permukaan(UTAMA[i], v3(0, 0), keluar)
      di.x += x0
      return { di, keluar }
    },
    spons: () => spons.position.clone().setX(spons.position.x + x0).setY(spons.position.y + 0.2),
    detak(nyata: number, waktu: number) {
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))
      k.banjir = kejar(k.banjir, s.banjir, 5)
      k.lepas = kejar(k.lepas, s.lepas, 6)
      k.ramai = kejar(k.ramai, s.ramai, 1.7)
      k.hanyut = kejar(k.hanyut, s.hanyut, 7)
      k.busa = kejar(k.busa, s.busa, 4)
      k.kilau = kejar(k.kilau, s.kilau, 5)
      k.spons = kejar(k.spons, Number(s.spons), 8)
      if (!alat.still) k.jalan += nyata * (0.012 + k.banjir * 0.2)

      // Minyaknya bergetar diterpa air, tetapi tidak pergi.
      const r = kubah()
      minyak.visible = r > 0.04
      minyak.scale.setScalar(Math.max(0.01, r))
      kulit.material.uniforms.uWaktu.value = waktu * 6
      kulit.material.uniforms.uGoyang.value = alat.still ? 0 : k.banjir * 0.022
      tempel.forEach((g, i) => {
        const ada = s.sabun[i] && r > 0.3
        g.visible = ada
        if (!ada) return
        permukaan(UTAMA[i], g.position, z)
        g.quaternion.setFromUnitVectors(ATAS, z)
      })
      LAIN.forEach((a, i) => {
        const u = lunak(k.ramai * 1.7 - (i / LAIN.length) * 0.68)
        permukaan(a, p, z)
        q.setFromUnitVectors(ATAS, z)
        p.set(lerp(6.5, p.x, u), lerp(1 + (i % 5) * 0.5, p.y, u) + Math.sin(u * Math.PI) * 0.5, lerp(1.5, p.z, u))
        letakkan(ramai, i, p, q, i + 1 < LAIN.length * r ? u : 0)
      })
      ramai.instanceMatrix.needsUpdate = true

      misel.forEach((g, i) => {
        muncul[i] = kejar(muncul[i], clamp(s.lepas * 3 - i, 0, 1) >= 0.99 ? 1 : 0, 5)
        g.visible = muncul[i] > 0.02
        if (!g.visible) return
        const u = pegas(clamp(muncul[i], 0, 1))
        const ayun = alat.still ? 0 : 1
        const pergi = lunak(k.hanyut * 1.35 - i * 0.14) * 17
        g.position.set([-2.5, 0.15, 2.7][i] * u + pergi, lerp(DASAR + 1.2, [-0.05, 1.15, 0.35][i], u) + Math.sin(waktu * 1.4 + i * 2) * 0.09 * ayun, 0.9)
        g.rotation.set(waktu * 0.25 * ayun, waktu * 0.35 * ayun + i, 0)
        g.scale.setScalar(Math.max(0.01, u))
      })

      sponsX.kini = alat.still ? sponsX.tuju : damp(sponsX.kini, sponsX.tuju, 22, nyata)
      spons.visible = k.spons > 0.02
      spons.scale.setScalar(Math.max(0.01, k.spons))
      spons.position.set(sponsX.kini, Math.max(puncak(sponsX.kini), DASAR + 0.1) + 0.42, 1)
      spons.rotation.z = clamp((sponsX.tuju - sponsX.kini) * -0.35 - sponsX.kini * 0.12, -0.4, 0.4)

      let n = 0
      for (const [tinggi, dalam] of JALUR)
        for (let i = 0; i < PER_JALUR; i++, n++) {
          const u = (i / PER_JALUR + tinggi * 0.37 + dalam * 0.11 + k.jalan + 10) % 1
          const x = (u * 2 - 1) * SETENGAH
          const naik = lunak(1 - Math.abs(x) / (RX * r + 1.15)) * (RY * r + 0.25)
          const goyang = alat.still ? 0 : Math.sin(waktu * 2.1 + n * 1.7) * 0.06
          p.set(x, DASAR + 0.62 + tinggi + naik + goyang, dalam)
          // Saat tidak disiram, hanya tersisa beberapa molekul di kedua sisi piring.
          const sisa = dalam < 0 ? THREE.MathUtils.smoothstep(Math.abs(x), 2.9, 3.7) : 0
          const r2 = Math.max(k.banjir, sisa) * THREE.MathUtils.smoothstep(SETENGAH - Math.abs(x), 0.1, 0.9)
          // Hidrogennya menghadap ke oksigen tetangganya.
          q.setFromAxisAngle(HADAP, 0.66 + goyang * 3)
          letakkan(air, n, p, q, r2 * 0.66)
          for (const [j, geser] of [0.62, 0.79].entries()) {
            p.x = x + geser
            letakkan(manik, n * 2 + j, p, lurus, r2 * k.banjir)
          }
        }
      air.instanceMatrix.needsUpdate = manik.instanceMatrix.needsUpdate = true

      for (let i = 0; i < BUSA; i++) {
        const a = sebar(i, BUSA)
        const naik = alat.still ? 0.5 : (waktu * 0.22 + i * 0.37) % 1
        p.set(a.x * 2.5, DASAR + 0.3 + Math.abs(a.y) * 1.2 + naik * 0.9, 0.9 + a.z * 0.7)
        letakkan(busa, i, p, lurus, k.busa * (0.1 + (i % 4) * 0.045) * (alat.still ? 1 : Math.sin(naik * Math.PI)))
      }
      busa.instanceMatrix.needsUpdate = true

      kilau.forEach((b, i) => {
        const u = k.kilau * (alat.still ? 1 : 0.55 + 0.45 * Math.sin(waktu * 2.4 + i * 1.9))
        b.visible = u > 0.02
        b.scale.setScalar(Math.max(0.01, u))
        b.rotation.z = alat.still ? 0 : Math.sin(waktu + i) * 0.3
      })
    },
  }
}

/** Letak sabun yang belum dipakai, dihitung dari tengah piringnya. */
const RAK_SABUN = [v3(3.1, 2.45, 1), v3(4.5, 2, 1), v3(3.5, 0.95, 1)]
/** Sabun yang diseret siswa. Ekornya berputar menghadap minyak begitu mendekat. */
function buatSabunSeret(alat: Alat, dapur: ReturnType<typeof buatDapur>, x0: number, banyak: number, pasang: (ke: number) => void) {
  const keping = RAK_SABUN.slice(0, banyak).map((r) => ({ m: buatSabun(), rumah: r.clone().setX(r.x + x0) }))
  const kosong = () => UTAMA.slice(0, banyak).flatMap((_, id) => (dapur.s.sabun[id] ? [] : [{ id, di: dapur.tempat(id).di }]))
  const seret = buatSeret(alat, keping, 0.34, kosong, (_, ke) => {
    dapur.s.sabun[ke] = true
    pasang(ke)
  })
  const [miring, q] = [new THREE.Quaternion().setFromAxisAngle(HADAP, -0.5), new THREE.Quaternion()]
  return {
    ...seret,
    keping,
    detak(nyata: number, waktu: number) {
      seret.detak(nyata, waktu)
      for (const { m } of keping) {
        const dekat = kosong().sort((a, b) => a.di.distanceTo(m.position) - b.di.distanceTo(m.position))[0]
        q.copy(dekat && dekat.di.distanceTo(m.position) < 2.6 ? putarKe(ATAS, dapur.tempat(dekat.id).keluar) : miring)
        m.quaternion.slerp(q, alat.still ? 1 : 1 - Math.exp(-9 * nyata))
      }
    },
  }
}

// ================================================================ 5. Piring berminyak
const [TIMBANG, CUCI] = [0, 18]
const KOTAK: Record<number, [number, number, number, number]> = { [TIMBANG]: [7.8, 5.8, TIMBANG, -0.15], [CUCI]: [9.3, 6.2, CUCI + 0.65, -0.25] }

export function ruangPiring(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const pelat = ([1, -1] as const).map((n) => {
    const x = buatPelat(4, n)
    x.g.position.x = n * 3.35
    grup.add(x.g)
    return x
  })
  const timbangan = KUTUB.map(buatTimbangan)
  const dapur = buatDapur(alat, CUCI)
  const sabun = buatSabunSeret(alat, dapur, CUCI, 3, () => alat.tindak('sabun'))
  const meja = buatMeja([[CUCI, 0.01]])
  meja.grup.position.set(CUCI, DASAR - 0.48, -0.6)
  grup.add(...timbangan.map((x) => x.grup), dapur.grup, meja.grup, ...sabun.keping.map((x) => x.m))

  let langkah = ''
  let hitung = 0
  let jawab: { u: number; ke: number } | null = null
  let [masuk, th, laju] = [0, 0, 0]
  let [tunggu, goyang, siramT, sisa, kerja] = [0, 0, 0, 0, 0]
  let [tuju, panggung] = [TIMBANG, TIMBANG]
  let pegang: number | null = null
  let [oto, dorong, fase] = [false, 0, NaN]
  const kotak: [number, number, number, number] = [...KOTAK[TIMBANG]]
  let mulai = true
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('piring'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke ? KUTUB.length : sudah
      if (kini > hitung) jawab = { u: 0, ke: hitung }
      hitung = kini
      tuju = ke ? CUCI : TIMBANG
      if (l?.id === langkah) return
      if (!mulai) {
        tunggu = { siram: 2, sabun: 2.2, gosok: 1.4 }[langkah] ?? 0
        if (langkah === 'siram' || langkah === 'bilas') sisa = 1.5
      }
      mulai = false
      langkah = l?.id ?? ''
      siramT = kerja = 0
      pegang = null
      oto = false
      const s = dapur.s
      if (ke > 2) Object.assign(s, { ramai: 1, sabun: [true, true, true] })
      if (ke > 3) s.lepas = 1
      if (ke > 4) s.hanyut = 1
      s.spons = langkah === 'gosok'
      s.busa = ke === 4 ? 0.7 : 0
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, siramT, sisa, dorong] = [tunggu - nyata, goyang - nyata * 2, siramT - nyata, sisa - nyata, dorong - nyata].map((x) => Math.max(0, x))
      meja.sesuaikan()
      if (jawab && (jawab.u += nyata / 3.4) >= 1) {
        jawab = null
        masuk = th = laju = 0
      }
      if (!jawab) panggung = tuju
      KOTAK[panggung].forEach((x, i) => (kotak[i] = alat.still ? x : damp(kotak[i], x, 4.5, nyata)))

      // Timbangan tarikan
      const nomor = jawab ? jawab.ke : hitung
      const nyala = !!jawab && (alat.still || jawab.u > 0.22)
      masuk = alat.still ? 1 : damp(masuk, 1, 7, nyata)
      pelat.forEach((x) => {
        x.g.visible = kotak[2] < 12
        x.nyala(nyala)
      })
      timbangan.forEach((x, i) => {
        x.grup.visible = i === nomor && kotak[2] < 12
        if (!x.grup.visible) return
        const ke = nyala ? x.tuju : 0
        laju += (-26 * Math.sin(th - ke) - 5.2 * laju) * nyata
        th = alat.still ? ke : th + laju * nyata
        x.isi.rotation.z = th
        x.grup.position.x = alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.14
        x.grup.scale.setScalar(Math.max(0.01, jawab ? 1 : masuk))
        if (x.jumlah) {
          x.jumlah.visible = !!jawab
          x.jumlah.scale.setScalar(jawab && !alat.still ? Math.max(0.01, pegas(clamp(jawab.u / 0.16, 0, 1))) : 1)
        }
      })

      // Mencuci piring
      const s = dapur.s
      s.banjir = siramT > 0 || sisa > 0 ? 1 : 0
      s.kilau = langkah || sisa > 0.3 ? 0 : 1
      if (langkah === 'gosok' && kerja < 1) {
        if (pegang === null && (oto || dorong > 0)) {
          fase = Number.isNaN(fase) ? Math.asin(clamp(dapur.sponsX.tuju / 2.1, -1, 1)) : fase + nyata * 4.4
          const ke = Math.sin(fase) * 2.1
          gosok(ke)
        } else fase = NaN
        s.lepas = kerja
        s.busa = Math.min(1, kerja * 3)
      }
      dapur.grup.visible = meja.grup.visible = kotak[2] > 6
      if (dapur.grup.visible) {
        dapur.detak(nyata, waktu)
        if (langkah === 'sabun' || langkah === 'siram') sabun.detak(nyata, waktu)
      }
      sabun.keping.forEach(({ m }, i) => (m.visible = dapur.grup.visible && langkah === 'sabun' && !tunggu && !habis(i)))

      const label: Label[] = []
      if (panggung === TIMBANG && nomor < KUTUB.length) {
        const x = timbangan[nomor]
        label.push({ teks: x.nama, di: v3(0, -2.35), ke: [0, 0], jenis: 'gen' })
        if (jawab) label.push(x.jumlah ? { teks: 'Jumlah tarikan', di: x.ujung.clone().applyAxisAngle(HADAP, th).setZ(0.5), ke: [4, -62] } : { teks: x.nama === 'CO₂' ? 'Jumlah tarikan nol' : 'Tanpa kutub', di: v3(0, 0.75, 0.5), ke: [0, -74] })
      } else if (panggung === CUCI && Math.abs(kotak[2] - KOTAK[CUCI][2]) < 1) {
        const di = (x: number, y: number, z = 0.6) => v3(CUCI + x, y, z)
        if (langkah === 'siram') {
          label.push({ teks: 'Minyak', di: di(-1.1, -1.1), ke: [-74, -40] })
          if (s.banjir) label.push({ teks: 'Air saling menarik', di: di(0.4, 1.7, -0.4), ke: [70, -40] })
        } else if (langkah === 'sabun' && !tunggu) {
          const x = sabun.keping.findIndex((_, i) => !habis(i))
          const g = sabun.keping[x]?.m
          if (g) label.push({ teks: 'Kepala bermuatan', di: g.localToWorld(v3(0, 0.1, 0.2)), ke: [30, -52] }, { teks: 'Ekor nonpolar', di: g.localToWorld(v3(0, -1.1, 0.1)), ke: [-78, 6] })
        } else if ((langkah === 'gosok' && s.lepas > 0.34) || langkah === 'bilas') {
          const g = dapur.misel[0].position
          if (g.x < 4) label.push({ teks: 'Misel', di: di(g.x, g.y + 0.7, 0.9), ke: [-20, -46] })
        }
      }
      ruang.label = label
    },
    kerja: {
      kotak,
      bidik: () => (langkah === 'sabun' && !tunggu ? sabun.bidik() : langkah === 'gosok' && !tunggu ? { di: dapur.spons(), r: 1.05, kena: pegang !== null } : null),
      tekan(p: Titik) {
        if (langkah === 'sabun' && !tunggu) sabun.tekan(p)
        // Menggenggam boleh di mana saja: yang dihitung geseran tangannya.
        if (langkah === 'gosok') pegang = alat.keBidang(p, 1).x - dapur.sponsX.tuju
        oto = false
      },
      gerak(p: Titik) {
        sabun.gerak(p)
        if (pegang !== null) gosok(clamp(alat.keBidang(p, 1).x - pegang, -2.6, 2.6))
      },
      lepas(p: Titik, ketuk: boolean) {
        sabun.lepas(p, ketuk)
        pegang = null
      },
      alirkan(u) {
        if (u > 0) siramT = 0.22
        if (langkah === 'bilas') dapur.s.hanyut = u * 0.8
      },
      bantu() {
        if (langkah === 'sabun') sabun.bantu()
        else if (langkah === 'gosok') {
          if (alat.still) tambah(1)
          else oto = true
        }
      },
      maju: () => clamp(kerja, 0, 1),
      dorong: () => (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung !== tuju || Math.abs(kotak[2] - KOTAK[tuju][2]) > 1.2,
    },
  }
  const habis = (i: number) => sabun.isi[i].habis
  function tambah(n: number) {
    if (kerja >= 1) return
    kerja += n
    if (kerja >= 1) alat.tindak('gosok')
  }
  function gosok(ke: number) {
    const jauh = Math.abs(ke - dapur.sponsX.tuju)
    dapur.sponsX.tuju = ke
    tambah(jauh / 15)
  }
  return ruang
}

// ================================================================ Latihan
export function latihanPiring(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const dapur = buatDapur(alat, 0)
  const meja = buatMeja([[0, 0.01]])
  meja.grup.position.set(0, DASAR - 0.48, -0.6)
  let selesai = false
  const beres = () => {
    if (!selesai) alat.tindak('seret')
    selesai = true
  }
  const sabun = buatSabunSeret(alat, dapur, 0, 1, beres)
  const air = buatRangka(MOLEKUL.H2O, 0.82)
  air.letak(arahDomain(4, 2))
  air.grup.scale.setScalar(0.9)
  air.grup.position.y = 0.3
  grup.add(dapur.grup, meja.grup, air.grup, ...sabun.keping.map((x) => x.m))
  let peraga = ''
  let [u, kini, siramT, tempuh] = [0, 0, 0, 0]
  let pegang: number | null = null
  const JAUH = 6
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan() {},
    detak(_dt, waktu, nyata) {
      kini = alat.still ? u : damp(kini, u, 10, nyata)
      siramT = Math.max(0, siramT - nyata)
      meja.sesuaikan()
      const dua = peraga === 'dua'
      dapur.grup.visible = meja.grup.visible = !dua
      air.grup.visible = dua
      dapur.s.banjir = peraga === 'telapak' && siramT > 0 ? 1 : 0
      dapur.s.busa = peraga === 'kepal' ? Math.min(1, tempuh / JAUH) : 0
      dapur.s.kilau = peraga === 'jempol' ? kini : 0
      if (!dua) dapur.detak(nyata, waktu)
      if (peraga === 'cubit') sabun.detak(nyata, waktu)
      sabun.keping[0].m.visible = peraga === 'cubit' && !selesai
      ruang.label = dua && kini > 0.35 ? [{ teks: 'δ−', di: v3(0, 1.1, 0.3), ke: [0, -40], jenis: 'gen' }, { teks: 'δ+', di: v3(-1.75, -1.35, 0.3), ke: [-30, 26], jenis: 'gen' }, { teks: 'δ+', di: v3(1.75, -1.35, 0.3), ke: [30, 26], jenis: 'gen' }] : peraga === 'cubit' && sabun.pegang ? [{ teks: 'Lepaskan di sini', di: dapur.tempat(0).di, ke: [-80, -40] }] : []
    },
    kerja: {
      kotak: [9.3, 6.2, 0.65, -0.25],
      bidik: () => (selesai ? null : peraga === 'cubit' ? sabun.bidik() : peraga === 'kepal' ? { di: dapur.spons(), r: 1.05, kena: pegang !== null } : null),
      tekan(p) {
        if (peraga === 'cubit') sabun.tekan(p)
        if (peraga === 'kepal') pegang = alat.keBidang(p, 1).x - dapur.sponsX.tuju
      },
      gerak(p) {
        sabun.gerak(p)
        if (pegang === null) return
        const ke = clamp(alat.keBidang(p, 1).x - pegang, -2.6, 2.6)
        tempuh += Math.abs(ke - dapur.sponsX.tuju)
        dapur.sponsX.tuju = ke
        if (tempuh >= JAUH) beres()
      },
      lepas(p, ketuk) {
        sabun.lepas(p, ketuk)
        pegang = null
      },
      alirkan(baru, latih) {
        const p = latih ? (latih.peraga ?? (latih.id === 'seret' ? 'cubit' : latih.id)) : peraga
        if (p !== peraga) {
          peraga = p
          kini = tempuh = 0
          selesai = false
          pegang = null
          Object.assign(dapur.s, { spons: p === 'kepal', sabun: [false, false, false], lepas: p === 'jempol' ? 1 : 0 })
          if (p === 'cubit') sabun.ulang()
        }
        u = baru
        if (baru > 0) siramT = 0.22
      },
      bantu() {
        if (selesai) return
        if (peraga === 'cubit') sabun.bantu()
        if (peraga === 'kepal') {
          tempuh = JAUH
          dapur.sponsX.tuju *= -1
          beres()
        }
      },
      maju: () => (selesai ? 1 : peraga === 'kepal' ? clamp(tempuh / JAUH, 0, 1) : sabun.pegang ? 0.5 : 0),
    },
  }
  return ruang
}
