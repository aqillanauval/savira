import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING, MERAH, batangMagnet, buatBohlam, datar, garisMedan } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, gambar, panah, v3 } from '../../../scenes/tinta.ts'
import { langkahKini, type RuangIsi } from '../../jelajah/aturan.ts'
import type { Alat, Ruang, Titik } from '../../jelajah/ruang.ts'
import { TEMBAGA, buatArus, buatGalvanometer, kawat, kepingKutub, lilitan } from '../benda.ts'
import { JAUH, ggl, jatuh, lenz, terang } from '../gerak.ts'
import { BABAK, LILITAN, RUANG } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
const lunak = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1)

/** Kumparan yang banyak lilitannya bisa diganti, lengkap dengan panah arusnya. */
export function buatKumparan(banyak: number[], r: number, panjang: number) {
  const grup = new THREE.Group()
  const isi = banyak.map((n) => {
    const titik = lilitan(n, r, panjang)
    const arus = buatArus(titik, Math.min(n * 3, 30), 0.14)
    const g = new THREE.Group()
    g.add(gambar([kawat(titik, n > 10 ? 0.042 : 0.058)]), arus.mesh)
    grup.add(g)
    return { g, arus }
  })
  let ke = 0
  const pilih = (i: number) => {
    ke = i
    isi.forEach((x, j) => (x.g.visible = j === i))
  }
  pilih(0)
  return { grup, pilih, jalan: (dt: number, kuat: number) => isi[ke].arus.jalan(dt, kuat) }
}

// ================================================================ 2. Kumparan dan magnet di genggaman
/** Lilitan yang digambar mewakili 100, 200, 300, dan 400 lilitan. */
const GAMBAR = [4, 8, 12, 16]
/** Magnet yang ditaruh di luar kumparan saat tidak dipakai. */
const PARKIR = 2.4
/** Laju terbesar magnetnya. Dengan 100 lilitan, dorongan secepat ini pun belum cukup untuk lampu besar. */
const LAJU_MAKS = 9
/** Lampu besar mulai menyala di 3 volt, dan penuh di 5,5 volt. */
const lampuBesar = (volt: number) => clamp((Math.abs(volt) - 3) / 2.5, 0, 1)

export function ruangKumparan(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  isi.position.set(-1.35, -1.1, 0)
  grup.add(isi)
  const [R, P, ATAS] = [1.08, 2.1, 2.5]
  const kumparan = buatKumparan(GAMBAR, R, P)
  const kecil = buatBohlam()
  kecil.grup.scale.setScalar(1.5)
  kecil.grup.position.set(-0.95, ATAS + 0.26, 0)
  const meter = buatGalvanometer()
  meter.grup.scale.setScalar(0.8)
  meter.grup.position.set(0.68, ATAS + 0.3, 0)
  const besar = buatBohlam()
  besar.grup.scale.setScalar(3.4)
  besar.grup.position.set(4.3, 1.55, -0.4)
  const magnet = batangMagnet()
  magnet.scale.setScalar(1.18)
  magnet.add(new THREE.Mesh(garisMedan(), datar('#1967d6', 0.55)))
  isi.add(
    kumparan.grup,
    kecil.grup,
    meter.grup,
    besar.grup,
    magnet,
    gambar([
      kawat([v3(-P / 2, R), v3(-P / 2, R + 0.4), v3(-1.1, ATAS - 0.25), v3(-0.95, ATAS)], 0.05),
      kawat([v3(P / 2, R), v3(P / 2, R + 0.4), v3(1, ATAS - 0.25), v3(0.7, ATAS)], 0.05),
      kawat([v3(1.2, ATAS + 0.05), v3(2.2, ATAS + 0.1), v3(3, 1.6, -0.2), v3(4.3, 1.35, -0.4)], 0.05, '#5d6885'),
      [bola(0.09, -P / 2, R), TEMBAGA],
      [bola(0.09, P / 2, R), TEMBAGA],
      [new RoundedBoxGeometry(3, 0.18, 0.8, 3, 0.05).translate(0, ATAS, 0), '#ffe0b8'],
    ]),
  )

  let langkah = ''
  let N = 0
  let x = JAUH
  let tuju = JAUH
  let seret: number | null = null
  /** Magnetnya digerakkan mesin: lewat tombol bantuan, atau selama spasi ditahan. */
  let oto = false
  let dorong = 0
  /** Setelah lampu besarnya menyala, magnetnya masih bergerak sebentar supaya lampunya sempat dilihat. */
  let rayakan = 0
  let fasa: number | null = null
  let kerja = 0
  let usai = false
  let cahaya = 0
  let cahayaBesar = 0
  let puncak = 0
  let catat = 0
  let denyut = 0
  const pusat = v3(0, 0)
  const bergerak = () => ['masuk', 'kocok', 'terang'].includes(langkah)
  const maju = () => (langkah === 'masuk' ? clamp((JAUH - x) / (JAUH - 0.35), 0, 1) : clamp(kerja, 0, 1))

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('kumparan'), m)
      const lilit = clamp(ke === 3 ? sudah : ke > 3 ? 3 : 0, 0, 3)
      if (lilit !== N) denyut = 1
      N = lilit
      kumparan.pilih(N)
      if ((l?.id ?? '') === langkah) return
      rayakan = langkah === 'terang' && !l ? 5 : 0
      langkah = l?.id ?? ''
      kerja = 0
      usai = oto = false
      seret = null
      if (langkah === 'diam') tuju = 0
      else if (!bergerak()) tuju = PARKIR
      if (langkah === 'terang') tuju = PARKIR
    },
    detak(_dt, _waktu, nyata) {
      dorong = Math.max(0, dorong - nyata)
      rayakan = Math.max(0, rayakan - nyata)
      if (((oto || dorong > 0) && seret === null && bergerak()) || (rayakan > 0 && !alat.still)) {
        if (alat.still && oto) kerja = 1
        if (langkah === 'masuk') tuju = alat.still ? 0 : Math.max(0, tuju - 2.8 * nyata)
        else {
          // Mulai dari letak terakhirnya, supaya magnetnya tidak melompat.
          fasa = fasa === null ? Math.acos(clamp(x / 1.9, -1, 1)) : fasa + nyata * 3.3
          tuju = Math.cos(fasa) * 1.9
        }
      } else fasa = null
      const lama = x
      x = lama + clamp(damp(x, tuju, 20, nyata) - lama, -LAJU_MAKS * nyata, LAJU_MAKS * nyata)
      const volt = nyata ? ggl((x + lama) / 2, (x - lama) / nyata, LILITAN[N]) : 0
      const kuat = terang(volt)
      // Nyala lampu dan jarum disimpan sebentar, supaya dorongan cepat sempat terlihat.
      cahaya = damp(cahaya, kuat, kuat > cahaya ? 30 : 3, nyata)
      kecil.nyalakan(Math.min(1, cahaya * 1.7))
      const nyala = lampuBesar(volt)
      cahayaBesar = damp(cahayaBesar, nyala, nyala > cahayaBesar ? 30 : 3, nyata)
      besar.nyalakan(alat.still && !langkah ? 1 : cahayaBesar)
      meter.tunjuk(Math.sign(volt) * Math.min(1, kuat * 1.5), nyata)
      kumparan.jalan(nyata, Math.sign(volt) * Math.min(1, kuat * 1.4))
      denyut = Math.max(0, denyut - nyata * 2.4)
      kumparan.grup.scale.setScalar(alat.still ? 1 : 1 + Math.sin(denyut * Math.PI) * 0.09)
      magnet.position.x = x
      if (langkah === 'kocok') kerja += Math.max(0, kuat - 0.1) * nyata * 1.8
      if (langkah === 'terang') kerja += nyala * nyata

      // Angka di alat ukur dibaca empat kali sedetik. Lebih sering dari itu tidak terbaca.
      puncak = Math.max(puncak, Math.abs(volt))
      if ((catat += nyata) > 0.25) {
        catat = 0
        const teks = puncak < 0.05 ? 'GGL 0 volt' : `GGL ${puncak.toFixed(1).replace('.', ',')} volt`
        puncak = 0
        const label: Label[] = [
          { teks, di: v3(isi.position.x + 0.68, isi.position.y + ATAS + 1, 0.3), ke: [30, -44] },
          { teks: `${LILITAN[N]} lilitan`, di: v3(isi.position.x - 0.7, isi.position.y - R, 0.4), ke: [-34, 42] },
        ]
        ruang.label = label
      }
      if (!usai && bergerak() && maju() >= 1) {
        usai = true
        alat.tindak(langkah)
      }
    },
    kerja: {
      kotak: [8.6, 6.6, 0.55, 0.35],
      bidik: () => (bergerak() ? { di: pusat.set(isi.position.x + x, isi.position.y, 0), r: 1.25, kena: seret !== null } : null),
      tekan(p) {
        // Menggenggam boleh di mana saja: yang dihitung geseran tangannya.
        if (bergerak()) seret = alat.keBidang(p).x - tuju
        oto = false
      },
      gerak(p) {
        if (seret !== null) tuju = clamp(alat.keBidang(p).x - seret, -2.3, JAUH + 0.4)
      },
      lepas: () => (seret = null),
      alirkan() {},
      bantu: () => (oto = bergerak()),
      maju,
      dorong: () => (dorong = 0.12),
    },
  }
  return ruang
}

// ================================================================ 3. Kumparan yang melawan
/** Pipa berdiri yang depannya terbuka, supaya magnet di dalamnya terlihat. */
function buatPipa(warna: string, tinggi: number) {
  const [luar, dalam, celah] = [0.86, 0.7, 0.85]
  const bawah = -Math.PI / 2
  const s = new THREE.Shape()
  s.absarc(0, 0, luar, bawah + celah, bawah + Math.PI * 2 - celah, false)
  s.absarc(0, 0, dalam, bawah + Math.PI * 2 - celah, bawah + celah, true)
  return gambar([[new THREE.ExtrudeGeometry(s, { depth: tinggi, bevelEnabled: false, curveSegments: 30 }).rotateX(-Math.PI / 2).translate(0, -tinggi / 2, 0), warna]])
}
/** Dua pipa dan dua magnet yang dijatuhkan bersamaan. */
function buatJatuh(tinggi = 5) {
  const grup = new THREE.Group()
  const ATAS = tinggi / 2 + 0.95
  const DASAR = -tinggi / 2 - 0.55
  const bahan = [['#dfe9ff', -1.55, 0], [TEMBAGA, 1.55, 5.2]] as const
  const isi = bahan.map(([warna, x, hambat]) => {
    const p = buatPipa(warna, tinggi)
    p.position.x = x
    const m = batangMagnet()
    m.scale.setScalar(0.72)
    m.rotation.z = Math.PI / 2
    // Arus di dinding tembaga: di atas dan di bawah magnet arahnya berlawanan.
    const pusar = hambat ? [0.75, -0.75].map((y) => ({ y, arus: buatArus(Array.from({ length: 24 }, (_, i) => v3(Math.sin((i / 24) * Math.PI * 2) * 0.72, 0, Math.cos((i / 24) * Math.PI * 2) * 0.72)), 7, 0.17, KUNING, true) })) : []
    grup.add(p, m, ...pusar.map((r) => r.arus.mesh))
    return { x, m, hambat, pusar, y: ATAS }
  })
  grup.add(gambar([[new RoundedBoxGeometry(5.6, 0.3, 2.2, 3, 0.08).translate(0, DASAR - 0.83, 0), '#ffe0b8']]))
  return {
    grup,
    /** Letak keduanya setelah `t` detik. Mengembalikan benar bila dua-duanya sudah sampai. */
    letak(t: number, dt: number) {
      for (const b of isi) {
        const lama = b.y
        b.y = Math.max(DASAR, ATAS - jatuh(t, b.hambat, 11))
        b.m.position.set(b.x, b.y, 0)
        const turun = b.y < lama && b.y > DASAR && Math.abs(b.y) < tinggi / 2 + 0.2
        for (const { y, arus } of b.pusar) {
          arus.mesh.position.set(b.x, clamp(b.y + y, -tinggi / 2, tinggi / 2), 0)
          arus.jalan(dt, turun ? Math.sign(y) * 0.8 : 0, 2.4)
        }
      }
      return isi.every((b) => b.y === DASAR)
    },
  }
}

export function ruangLenz(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const kiriLayar = new THREE.Group()
  kiriLayar.position.x = -1.1
  grup.add(kiriLayar)
  const titik = lilitan(7, 1.15, 2, -0.95)
  const arus = buatArus(titik, 26, 0.17)
  const kumparan = new THREE.Group()
  const kanan = kepingKutub(0.6)
  kanan.grup.position.x = 0.14
  const kiri = kepingKutub(0.6)
  kiri.grup.rotation.y = Math.PI
  kiri.grup.position.x = -2.04
  kumparan.rotation.y = 0.32
  kumparan.add(gambar([kawat(titik, 0.082), kawat([titik[0], v3(-1.95, 1.75, 0), v3(-0.95, 1.95, 0), v3(0.05, 1.75, 0), titik.at(-1)!], 0.065)]), arus.mesh, kanan.grup, kiri.grup)
  const magnet = new THREE.Group()
  const batang = batangMagnet()
  batang.scale.setScalar(1.3)
  magnet.add(batang)
  const [tolak, tarik, maju] = [panah(1.5, MERAH, 0.11), panah(1.5, '#2fa877', 0.11), panah(1.15, KUNING, 0.09)]
  tolak.position.set(-0.3, 1.02, 0)
  tarik.position.set(0.5, 1.02, 0)
  tarik.rotation.z = Math.PI
  magnet.add(tolak, tarik, maju)
  kiriLayar.add(kumparan, magnet)

  const PIPA = 17
  const pipa = buatJatuh()
  pipa.grup.position.set(PIPA, 0.35, 0)
  pipa.grup.rotation.y = 0
  grup.add(pipa.grup)

  const [DEKAT, JAUHNYA] = [1.75, 4.1]
  let babak = 0
  let tampilPipa = false
  let langkah = 'lawan'
  /** Peragaan jawaban yang baru saja benar, 0 sampai 1. */
  let jawab: { u: number; babak: number } | null = null
  let u = 0
  let goyang = 0
  let balik = 0
  let jatuhT = -1
  let selaTunggu = 0
  const kotak: [number, number, number, number] = [8.4, 5.4, 0.2, 0.15]
  let mulai = true

  function letak(nyata: number) {
    const { kutub, gerak } = BABAK[Math.min(jawab ? jawab.babak : babak, BABAK.length - 1)]
    balik = damp(balik, kutub === 'S' ? Math.PI : 0, 10, nyata)
    batang.rotation.y = balik
    const l = lenz(kutub, gerak)
    const mendekat = gerak === 'dekat'
    if (jawab) {
      // Terdorong balik saat ditolak, tertahan lalu tertarik kembali saat pergi.
      const w = clamp(jawab.u * 1.35, 0, 1)
      magnet.position.x = mendekat ? DEKAT + 0.9 - Math.sin(w * Math.PI) * 0.75 + w * 0.9 : DEKAT + 0.35 + Math.sin(w * Math.PI * 0.8) * 1.25
      magnet.scale.setScalar(clamp((1 - jawab.u) / 0.08, 0.001, 1))
    } else {
      const w = alat.still ? 0.5 : u
      magnet.position.x = lerp(mendekat ? JAUHNYA : DEKAT, mendekat ? DEKAT + 0.9 : JAUHNYA, lunak(clamp(w / 0.85, 0, 1)))
      // Di ujung lintasannya mengecil lalu muncul lagi, jadi baliknya tidak terbaca sebagai gerak lain.
      magnet.scale.setScalar(clamp(Math.min((1 - w) / 0.08, w / 0.06), 0.001, 1))
    }
    const hidup = !!jawab && jawab.u < 0.92
    kanan.pilih(hidup ? l.kutub : null)
    kiri.pilih(hidup ? (l.kutub === 'U' ? 'S' : 'U') : null)
    tolak.visible = hidup && l.gaya === 'tolak'
    tarik.visible = hidup && l.gaya === 'tarik'
    maju.position.set(mendekat ? 0.55 : -0.55, -1, 0)
    maju.rotation.z = mendekat ? Math.PI : 0
    arus.jalan(nyata, hidup ? (l.kutub === 'U' ? 0.9 : -0.9) : 0, alat.still ? 0 : 1.9)
    kumparan.position.x = alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.16
    const m = kiriLayar.position.x + magnet.position.x
    ruang.label = jawab
      ? hidup
        ? [
            { teks: l.gaya === 'tolak' ? 'Kumparan menolak' : 'Kumparan menahan', di: v3(m + 0.1, 1.1, 0.1), ke: [10, -48] },
            { teks: 'Arus induksi', di: v3(-2.3, -1.05, 0.5), ke: [-14, 46] },
          ]
        : []
      : [
          { teks: 'Kamu, kumparannya', di: v3(-2.1, 1.2, 0.4), ke: [-10, -62] },
          { teks: mendekat ? 'Magnet mendekat' : 'Magnet menjauh', di: v3(m, -1, 0.1), ke: [10, 44] },
        ]
  }

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('lenz'), m)
      const kini = ke > 0 ? BABAK.length : sudah
      if (!mulai && kini > babak) jawab = { u: 0, babak }
      else if (m.pesan?.nada === 'keliru' && ke === 0) goyang = 1
      babak = kini
      u = 0
      if (langkah === 'jatuh' && l?.id !== 'jatuh') jatuhT = 0
      langkah = l?.id ?? ''
      if (mulai) tampilPipa = ke > 0
      mulai = false
    },
    detak(_dt, _waktu, nyata) {
      goyang = Math.max(0, goyang - nyata * 2)
      if (jawab) {
        jawab.u += nyata / 2.6
        if (jawab.u >= 1) {
          jawab = null
          tampilPipa = babak >= BABAK.length
        }
      } else if (!tampilPipa) u = (u + nyata / 2.4) % 1
      const x = tampilPipa ? PIPA : 0.2
      const lama = kotak[2]
      kotak[2] = alat.still ? x : damp(lama, x, 4.5, nyata)
      const pindah = clamp(kotak[2] / PIPA, 0, 1)
      kotak[0] = lerp(8.4, 7, pindah)
      kotak[1] = lerp(5.4, 9.4, pindah)
      kotak[3] = lerp(0.15, 0.75, pindah)
      kiriLayar.visible = kotak[2] < 12
      pipa.grup.visible = kotak[2] > 2
      if (jatuhT < 0) pipa.letak(0, nyata)
      else if (alat.still) pipa.letak(1.4, 0)
      else {
        // Setelah keduanya sampai, dijatuhkan lagi supaya bisa diamati berulang kali.
        const sampai = pipa.letak((jatuhT += nyata), nyata)
        selaTunggu = sampai ? selaTunggu + nyata : 0
        if (selaTunggu > 1.6) jatuhT = selaTunggu = 0
      }
      if (!tampilPipa) return letak(nyata)
      ruang.label = [
        { teks: 'Pipa plastik', di: v3(PIPA - 2.2, 1.6, 0.2), ke: [-46, -40] },
        { teks: 'Pipa tembaga', di: v3(PIPA + 2.2, 1.6, 0.2), ke: [46, -40] },
      ]
    },
    kerja: {
      kotak,
      bidik: () => null,
      tekan() {},
      gerak() {},
      lepas() {},
      alirkan() {},
      bantu() {},
      sibuk: () => !!jawab || tampilPipa !== babak >= BABAK.length,
    },
  }
  return ruang
}

// ================================================================ Panggung latihan
/** Benda yang sama dengan di misinya, satu untuk tiap gerakan. `kini`: seberapa jauh gerakannya sudah ditahan. */
export function latihanMagnet(alat: Alat, untuk: string): Ruang {
  const grup = new THREE.Group()
  const lenzKah = untuk === 'lenz'
  const kumparan = buatKumparan([4, 9], 1, 1.9)
  kumparan.grup.position.set(-1.3, -0.5, 0)
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(2)
  bohlam.grup.position.set(-1.3, 1.2, 0)
  const magnet = batangMagnet()
  magnet.scale.setScalar(1.2)
  const [tolak, tarik] = [panah(1.3, MERAH, 0.1), panah(1.3, '#2fa877', 0.1)]
  tarik.rotation.z = Math.PI
  const pipa = buatJatuh(3.2)
  // Turun sedikit, supaya magnet di atasnya tidak tertutup judul latihan.
  pipa.grup.position.y = -0.4
  pipa.grup.scale.setScalar(0.76)
  const kawatLampu = gambar([kawat([v3(-2.25, 0.5), v3(-2.3, 0.95), v3(-1.6, 1.05), v3(-1.35, 1.1)], 0.05), kawat([v3(-0.35, 0.5), v3(-0.3, 0.95), v3(-1, 1.05), v3(-1.25, 1.1)], 0.05)])
  grup.add(kumparan.grup, bohlam.grup, kawatLampu, magnet, tolak, tarik, pipa.grup)

  let peraga = ''
  let u = 0
  let kini = 0
  let x = 2.6
  let tuju = 2.6
  let seret: number | null = null
  let tempuh = 0
  let selesai = false
  let cahaya = 0
  const geser = () => peraga === 'kepal' && !lenzKah
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan() {},
    detak(_dt, waktu, nyata) {
      kini = alat.still ? u : damp(kini, u, 9, nyata)
      const jatuhkan = peraga === 'dua' && lenzKah
      kumparan.grup.visible = bohlam.grup.visible = kawatLampu.visible = magnet.visible = !jatuhkan
      pipa.grup.visible = jatuhkan
      if (jatuhkan) pipa.letak(kini * 1.5, nyata)
      const lama = x
      if (geser()) x = damp(x, tuju, 20, nyata)
      else if (lenzKah && peraga === 'telapak') x = 0.95 + kini * 1.35
      else if (lenzKah && peraga === 'kepal') x = 2.3 - kini * 1.3
      else x = damp(x, peraga === 'telapak' ? -1.3 : 2.4, 8, nyata)
      const laju = nyata ? (x - lama) / nyata : 0
      const arus = lenzKah && (peraga === 'telapak' || peraga === 'kepal') ? (kini > 0.05 && kini < 0.97 ? (peraga === 'telapak' ? 0.8 : -0.8) : 0) : clamp(laju / 5, -1, 1)
      kumparan.jalan(nyata, arus)
      cahaya = damp(cahaya, Math.min(1, Math.abs(arus) * 1.6), Math.abs(arus) > cahaya ? 24 : 4, nyata)
      bohlam.nyalakan(peraga === 'jempol' ? kini : cahaya)
      const lompat = peraga === 'jempol' && !alat.still ? Math.abs(Math.sin(kini * Math.PI * 2)) * 0.25 : 0
      bohlam.grup.position.y = 1.2 + lompat
      // Magnet yang dilepas turun ke dasar kumparan, tidak ikut tangan lagi.
      const lepas = peraga === 'telapak' && !lenzKah
      magnet.position.set(x, -0.5 + (lepas ? 0.3 - kini * 0.75 : 0) + (alat.still || seret !== null ? 0 : Math.sin(waktu * 1.8) * 0.04), 0)
      if (peraga === 'dua' && !lenzKah) kumparan.pilih(kini > 0.55 ? 1 : 0)
      tolak.visible = lenzKah && peraga === 'telapak' && kini > 0.05
      tarik.visible = lenzKah && peraga === 'kepal' && kini > 0.05
      tolak.position.set(x - 0.2, 0.45, 0)
      tarik.position.set(x + 0.5, 0.45, 0)
      ruang.label = geser() ? [{ teks: 'Magnet', di: v3(x, -0.85, 0.2), ke: [16, 44] }] : peraga === 'dua' && !lenzKah ? [{ teks: kini > 0.55 ? 'Lilitannya bertambah' : 'Kumparan', di: v3(-1.6, -1.5, 0.3), ke: [-10, 42] }] : []
    },
    kerja: {
      kotak: [7, 5, 0.25, 0.1],
      bidik: () => (geser() && !selesai ? { di: magnet.position, r: 1.2, kena: seret !== null } : null),
      tekan: (p: Titik) => geser() && (seret = alat.keBidang(p).x - tuju),
      gerak(p) {
        if (seret === null) return
        const lama = tuju
        tuju = clamp(alat.keBidang(p).x - seret, -1.6, 3)
        tempuh += Math.abs(tuju - lama)
        if (tempuh < 6 || selesai) return
        selesai = true
        alat.tindak('seret')
      },
      lepas: () => (seret = null),
      alirkan(baru, latih) {
        const p = latih ? (latih.peraga ?? (latih.id === 'seret' ? 'kepal' : latih.id)) : peraga
        if (p !== peraga) {
          peraga = p
          kini = tempuh = 0
          selesai = false
          seret = null
          kumparan.pilih(0)
          if (p === 'telapak' && !lenzKah) x = tuju = 0.6
        }
        u = baru
      },
      bantu() {
        if (!geser() || selesai) return
        selesai = true
        tuju = -1.3
        alat.tindak('seret')
      },
      maju: () => clamp(tempuh / 6, 0, 1),
    },
  }
  return ruang
}
