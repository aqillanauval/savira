import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING, MERAH, buatBohlam, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, cat, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import type { Alat, Ruang, Titik } from '../../jelajah/ruang.ts'
import { buatGenerator } from '../adegan.ts'
import { INTI, buatArus, intiBesi, lilitanKaki } from '../benda.ts'
import { gglGenerator } from '../gerak.ts'
import { NAIK, TURUN, volt } from './aturan.ts'
import { ruangIsi } from './meja.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const acak = (n: number) => ((Math.sin(n * 127.1) * 43758.5453) % 1 + 1) % 1

// ---------------------------------------------------------------- Bagian-bagiannya
/** Generator dengan engkol di depannya. Gagangnya di atas saat putarannya nol, lalu berputar searah jarum jam. */
function buatEngkol() {
  const grup = new THREE.Group()
  const miring = new THREE.Group()
  miring.rotation.set(0.2, -0.36, 0)
  grup.add(miring)
  const g = buatGenerator()
  g.cincin('geser')
  const Z = g.depan + 1.95
  const LENGAN = 1.45
  const engkol = new THREE.Group()
  engkol.add(gambar([[cakram(0.42, 0.24).rotateX(Math.PI / 2).translate(0, 0, Z), '#c9d1e0'], [new RoundedBoxGeometry(0.34, LENGAN, 0.2, 3, 0.08).translate(0, LENGAN / 2, Z), '#c9d1e0'], [cakram(0.2, 0.7).rotateX(Math.PI / 2).translate(0, LENGAN, Z + 0.4), KUNING], [bola(0.3, 0, LENGAN, Z + 0.72), KUNING]]))
  miring.add(g.grup, engkol)
  const gagang = v3(0, 0)
  const pusat = v3(0, 0)
  return {
    grup,
    putar(putaran: number, dt: number, kuat: number) {
      engkol.rotation.z = -putaran * Math.PI * 2
      g.putar(putaran, dt, kuat)
    },
    gagang: () => engkol.localToWorld(gagang.set(0, LENGAN, Z + 0.6)),
    pusat: () => engkol.localToWorld(pusat.set(0, 0, Z + 0.6)),
  }
}
type Engkol = ReturnType<typeof buatEngkol>
/** Memutar engkol dengan kursor: yang dihitung perubahan sudutnya di sekitar porosnya, di layar. */
function pegangEngkol(alat: Alat, e: Engkol) {
  let sudut: number | null = null
  const arah = (p: Titik) => {
    const c = alat.keLayar(e.pusat())
    return Math.atan2(c.y - p.y, p.x - c.x)
  }
  return {
    tekan: (p: Titik) => (sudut = arah(p)),
    /** Bagian putaran sejak panggilan sebelumnya, positif searah jarum jam. */
    gerak(p: Titik) {
      if (sudut === null) return 0
      const kini = arah(p)
      const d = Math.atan2(Math.sin(sudut - kini), Math.cos(sudut - kini))
      sudut = kini
      return d / (Math.PI * 2)
    },
    lepas: () => (sudut = null),
    dipegang: () => sudut !== null,
  }
}

/** Papan yang merekam ggl dua setengah detik terakhir. */
function buatGrafik(w = 4.4, h = 2.3) {
  const grup = new THREE.Group()
  const N = 110
  const nilai = new Float32Array(N + 1)
  const garis = new Tali(N, 7)
  const warna = new THREE.Color('#1967d6')
  grup.add(gambar([[new RoundedBoxGeometry(w + 0.5, h + 0.5, 0.2, 4, 0.12), '#fffcf4'], [new RoundedBoxGeometry(w, 0.035, 0.05, 1, 0.01).translate(0, 0, 0.1), '#8b94a8'], [new RoundedBoxGeometry(0.035, h, 0.05, 1, 0.01).translate(-w / 2, 0, 0.1), '#8b94a8']]), garis.mesh)
  let sisa = 0
  const gambarUlang = () =>
    garis.bentuk(
      (u, p) => p.set(-w / 2 + u * w, (nilai[Math.round(u * N)] * h) / 2.3, 0.2),
      () => 0.055,
      () => warna,
    )
  gambarUlang()
  return {
    grup,
    catat(v: number, dt: number) {
      sisa += dt
      const n = Math.min(N, Math.floor(sisa / 0.023))
      if (!n) return
      sisa -= n * 0.023
      nilai.copyWithin(0, n)
      nilai.fill(v, N + 1 - n)
      gambarUlang()
    },
  }
}

/** Transformator yang lilitan sekundernya bisa diganti. */
function buatTrafo(primer: number, sekunder: number[]) {
  const grup = new THREE.Group()
  const [cx, cy] = [(INTI.w - INTI.t) / 2, (INTI.h - INTI.t) / 2]
  const fluks = buatArus([v3(-cx, cy), v3(0, cy), v3(cx, cy), v3(cx, 0), v3(cx, -cy), v3(0, -cy), v3(-cx, -cy), v3(-cx, 0)].map((p) => p.setZ(0.34)), 14, 0.2, '#7cc9f7', true)
  const isi = sekunder.map((n) => lilitanKaki(n, 1, BIRU))
  grup.add(intiBesi(), lilitanKaki(primer, -1, MERAH), ...isi, fluks.mesh)
  const pilih = (k: number) => isi.forEach((m, i) => (m.visible = i === k))
  pilih(0)
  return { grup, pilih, denyut: (kuat: number) => fluks.jalan(0, kuat, 0) }
}

/** Menara dan kabel di antara titik-titik `x`. Kabelnya sedikit melengkung ke bawah. */
function buatMenara(x: number[], tinggi: number, dasar: number, dari: THREE.Vector3, ke: THREE.Vector3) {
  const grup = new THREE.Group()
  const kaki = (a: THREE.Vector3, b: THREE.Vector3, r = 0.075): Bagian => [pipa([a, a.clone().lerp(b, 0.5), b], r, 6, 6), '#5d6885']
  const puncak = dasar + tinggi
  grup.add(
    gambar(
      x.flatMap((mx) => {
        const lebar = (y: number) => lerp(1, 0.22, (y - dasar) / tinggi)
        const tingkat = [0, 0.3, 0.55, 0.78, 1].map((k) => dasar + k * tinggi)
        return [
          kaki(v3(mx - 1, dasar), v3(mx - 0.22, puncak), 0.1),
          kaki(v3(mx + 1, dasar), v3(mx + 0.22, puncak), 0.1),
          ...tingkat.slice(1).flatMap((y, i) => [kaki(v3(mx - lebar(tingkat[i]), tingkat[i]), v3(mx + lebar(y), y)), kaki(v3(mx + lebar(tingkat[i]), tingkat[i]), v3(mx - lebar(y), y))]),
          kaki(v3(mx, puncak - 0.5, -1.5), v3(mx, puncak - 0.5, 1.5), 0.1),
          ...[-1.3, 1.3].map((z): Bagian => [cakram(0.12, 0.55).translate(mx, puncak - 0.85, z), '#fffcf4']),
        ]
      }),
    ),
  )
  const kabel = [-1.3, 1.3].map((z) => {
    const tiang = [dari.clone().setZ(z * 0.25), ...x.map((mx) => v3(mx, puncak - 1.15, z)), ke.clone().setZ(z * 0.25)]
    return tiang.flatMap((p, i) => (i ? [0.25, 0.5, 0.75, 1].map((u) => tiang[i - 1].clone().lerp(p, u).add(v3(0, -Math.sin(u * Math.PI) * 0.7))) : [p]))
  })
  const arus = kabel.map((k) => buatArus(k, 22, 0.3))
  grup.add(gambar(kabel.map((k): Bagian => [pipa(k, 0.055, 90, 6), '#5d6885'])), ...arus.map((a) => a.mesh))
  return { grup, jalan: (dt: number, kuat: number) => arus.forEach((a) => a.jalan(dt, kuat, 5)) }
}

type Rumah = { x: number; z: number; w: number; h: number; d: number; warna: string; atap?: string; kampung: number }
const DINDING = ['#4a5684', '#5b6899', '#3f4a75', '#66739f']
/** Rumah dan gedung yang jendelanya bisa dinyalakan sekampung demi sekampung. */
function buatPermukiman(rumah: Rumah[], dasar: number) {
  const grup = new THREE.Group()
  grup.add(
    gambar(
      rumah.flatMap(({ x, z, w, h, d, warna, atap }): Bagian[] => [
        [new RoundedBoxGeometry(w, h, d, 2, 0.06).translate(x, dasar + h / 2, z), warna],
        atap ? [new THREE.ConeGeometry(w * 0.82, 0.95, 4).rotateY(Math.PI / 4).scale(1, 1, d / w).translate(x, dasar + h + 0.45, z), atap] : [new RoundedBoxGeometry(w + 0.16, 0.2, d + 0.16, 2, 0.05).translate(x, dasar + h, z), '#8791b8'],
      ]),
    ),
  )
  const jendela = rumah.flatMap(({ x, z, w, h, d, kampung }, r) => {
    const [kolom, baris] = [Math.max(1, Math.round((w - 0.3) / 0.52)), Math.max(1, Math.floor((h - 0.35) / 0.68))]
    return Array.from({ length: kolom * baris }, (_, i) => ({ kampung, ambang: acak(r * 31 + i) * 0.92, p: v3(x + ((i % kolom) - (kolom - 1) / 2) * 0.52, dasar + h - 0.55 - Math.floor(i / kolom) * 0.68, z + d / 2 + 0.03) }))
  })
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.38), datar('#ffffff'), jendela.length)
  mesh.frustumCulled = false
  jendela.forEach((j, i) => mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(j.p.x, j.p.y, j.p.z)))
  grup.add(mesh)
  const [GELAP, NYALA] = [new THREE.Color('#232a48'), new THREE.Color('#ffd23d')]
  return {
    grup,
    /** `terang`: 0 sampai 1 untuk tiap kampung. */
    nyalakan(terang: number[]) {
      jendela.forEach((j, i) => mesh.setColorAt(i, terang[j.kampung] > j.ambang ? NYALA : GELAP))
      mesh.instanceColor!.needsUpdate = true
    },
  }
}

// ================================================================ 5. Dari generator sampai ke rumah
const DASAR = -3.4
/** Letak mendatar tiap perhentian: generator, trafo penaik, menara, trafo penurun, dan kota. */
const X = { trafo: 14, menara: [22.5, 30.5, 38.5], gardu: 47, kota: 63 }
const LEBAR = 6.6

export function ruangKota(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const engkol = buatEngkol()
  engkol.grup.position.set(-0.6, 0, 0)
  const grafik = buatGrafik()
  grafik.grup.position.set(4.9, 1.35, -0.4)
  grafik.grup.rotation.y = -0.14
  const bohlam = buatBohlam()
  bohlam.grup.scale.setScalar(2.2)
  bohlam.grup.position.set(4.9, -2.5, 0)
  const penaik = buatTrafo(4, [4, 8, 12, 17])
  penaik.grup.position.set(X.trafo, 0.2, 0)
  const penurun = buatTrafo(17, [17, 7, 2])
  penurun.grup.position.set(X.gardu, 0.2, 0)
  for (const t of [penaik, penurun]) t.grup.scale.setScalar(1.3)
  const [KAKI, ATAS] = [2.45, 1.3]
  const menara = buatMenara(X.menara, 7, DASAR, v3(X.trafo + KAKI + 0.1, ATAS), v3(X.gardu - KAKI - 0.1, ATAS))

  const rumah: Rumah[] = [0, 1, 2].flatMap((k) => {
    const x0 = X.kota + (k - 1) * LEBAR
    const gedung = [-2.3, -0.5, 1.4].map((dx, i): Rumah => {
      const n = k * 3 + i
      return { x: x0 + dx + acak(n) * 0.4, z: -2.4 - (i % 2) * 1.5, w: 1.35 + acak(n + 9) * 0.55, h: 3.8 + acak(n + 20) * 4.6, d: 1.3, warna: DINDING[n % 4], kampung: k }
    })
    const depan = [-2.2, 0, 2.1].map((dx, i): Rumah => ({ x: x0 + dx, z: 0.4 + (i % 2) * 0.5, w: 1.5, h: 1.25, d: 1.2, warna: DINDING[(k + i + 2) % 4], atap: (k + i) % 2 ? '#c2564c' : '#a8483f', kampung: k }))
    return [...gedung, ...depan]
  })
  const kota = buatPermukiman(rumah, DASAR)
  const jalan = [0, 1, 2].map((k) => {
    const b = buatBohlam()
    b.grup.scale.setScalar(1.5)
    b.grup.position.set(X.kota + (k - 1) * LEBAR + 1.05, DASAR + 1.9, 1.7)
    return b
  })
  const kabelRumah = [v3(X.gardu + KAKI + 0.1, ATAS), v3(X.gardu + 5, 2.6), v3(X.kota - LEBAR, 2.3, 1.2), v3(X.kota, 2.3, 1.2), v3(X.kota + LEBAR + 2, 2.3, 1.2)]
  const keRumah = buatArus(kabelRumah, 16, 0.2)
  const keTrafo = [v3(1.5, -2.7, 0.4), v3(5, -3, 0.6), v3(9, -2.6, 0.4), v3(X.trafo - KAKI - 1.2, -0.6), v3(X.trafo - KAKI, ATAS - 0.4)]
  const arusTrafo = buatArus(keTrafo, 9, 0.22)
  const tiang = (x: number, tinggi: number): Bagian => [cakram(0.1, tinggi).translate(x, DASAR + tinggi / 2, 1.2), '#6b5a4c']
  grup.add(
    engkol.grup, grafik.grup, bohlam.grup, penaik.grup, menara.grup, penurun.grup, kota.grup, ...jalan.map((b) => b.grup), keRumah.mesh, arusTrafo.mesh,
    gambar([
      [pipa(kabelRumah, 0.055, 60, 7), '#5d6885'],
      [pipa(keTrafo, 0.07, 50, 7), '#5d6885'],
      tiang(X.kota - LEBAR, 5.8), tiang(X.kota, 5.8), tiang(X.kota + LEBAR + 2, 5.8),
      ...[0, 1, 2].map((k): Bagian => [cakram(0.09, 1.9).translate(X.kota + (k - 1) * LEBAR + 1.05, DASAR + 0.95, 1.7), '#5d6885']),
      ...[[0.1, 3.4], [X.trafo, 5.4], [X.gardu, 5.4]].map(([x, w]): Bagian => [new RoundedBoxGeometry(w + 1.4, 0.9, 3, 3, 0.1).translate(x, DASAR + 0.5, 0), '#8f9bb5']),
      ...[-1.7, 1.7].flatMap((s) => [X.trafo, X.gardu].map((x): Bagian => [new RoundedBoxGeometry(0.4, 1.1, 1, 2, 0.06).translate(x + s, DASAR + 1.1, 0), '#8f9bb5'])),
    ]),
  )
  // Tanah dan bukit: warnanya redup, supaya jendela yang menyala paling menonjol. Di tema gelap ikut malam.
  const tanah = gambar([
    [new RoundedBoxGeometry(150, 60, 16, 3, 0.4).translate(34, DASAR - 30, -2), '#86a6a6'],
    ...[[-9, 9], [9, 7], [20, 10], [35, 8], [50, 10], [76, 9]].map(([x, r]): Bagian => [bola(r, x, DASAR - r * 0.52, -15, 1.35, 1, 0.5), '#a3bcc9']),
  ])
  const warnaTanah = (tanah.material = cat.clone()).color
  grup.add(tanah)

  const KOTAK: Record<string, [number, number, number, number]> = {
    putar: [11, 7.4, 1.9, -0.15],
    naik: [8.4, 7, X.trafo, 0.2],
    kirim: [12, 9.6, X.menara[0], 0.6],
    turun: [8.4, 7, X.gardu, 0.2],
    nyala: [20, 10.5, X.kota, 1],
    '': [19.5, 11, X.kota, 1.2],
  }
  const kotak: [number, number, number, number] = [...KOTAK.putar]
  let langkah = 'putar'
  let mulai = true
  let u = 0
  let sudah = 0
  let ke = 0
  let putaran = 0
  let laju = 0
  let tempuh = 0
  let usai = false
  let oto = false
  let dorong = 0
  let tertunda = 0
  const pegang = pegangEngkol(alat, engkol)
  const terang = [0, 0, 0]
  let lama = ''
  /** Lampu hanya digambar ulang saat ada yang berubah. */
  function lampuKota() {
    const kunci = terang.map((t) => t.toFixed(2)).join()
    if (kunci === lama) return
    lama = kunci
    kota.nyalakan(terang)
    jalan.forEach((b, i) => b.nyalakan(terang[i]))
  }
  lampuKota()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const k = langkahKini(ruangIsi('kota'), m)
      ;({ ke, sudah } = k)
      u = 0
      langkah = k.langkah?.id ?? ''
      if (langkah !== 'putar') {
        pegang.lepas()
        oto = false
      }
      penaik.pilih(ke > 1 ? 3 : ke === 1 ? sudah : 0)
      penurun.pilih(ke > 3 ? 2 : ke === 3 ? sudah : 0)
      if (mulai || alat.still) kotak.splice(0, 4, ...KOTAK[langkah])
      mulai = false
    },
    detak(dt, waktu, nyata) {
      warnaTanah.set(document.documentElement.dataset.theme === 'dark' ? '#5d6c9c' : '#ffffff')
      // Selama belum selesai, engkolnya hanya berputar karena siswa. Setelah itu turbin yang meneruskan.
      dorong = Math.max(0, dorong - nyata)
      const lalu = putaran
      if (langkah === 'putar') {
        putaran += tertunda
        if ((oto || dorong > 0) && !pegang.dipegang()) putaran += nyata * 1.15
      } else putaran += dt * 0.9
      tertunda = 0
      const kini = nyata ? (putaran - lalu) / nyata : 0
      laju = damp(laju, kini, 5, nyata)
      tempuh += Math.abs(putaran - lalu)
      if (alat.still && oto) tempuh = 5
      const kuat = clamp(Math.abs(laju) / 1.1, 0, 1)
      const e = gglGenerator(putaran) * kuat * Math.sign(laju || 1)
      engkol.putar(putaran, nyata, kuat)
      grafik.catat(e, nyata)
      bohlam.nyalakan(Math.abs(e))
      if (langkah === 'putar' && !usai && tempuh >= 5) {
        usai = true
        alat.tindak('putar')
      }

      // Setiap bagian hanya hidup setelah gilirannya.
      const ayun = alat.still ? 0.9 : Math.sin(waktu * 3.4)
      arusTrafo.jalan(dt, ke > 0 ? ayun : 0, 2.6)
      penaik.denyut(ke > 0 ? ayun : 0)
      const kirim = ke > 2 ? 1 : ke === 2 ? u : 0
      menara.jalan(dt, kirim)
      penurun.denyut(ke > 2 ? ayun : 0)
      keRumah.jalan(dt, ke > 3 ? 0.9 : 0, 3)
      terang.forEach((_, i) => (terang[i] = ke > 4 || (ke === 4 && i < sudah) ? 1 : ke === 4 && i === sudah ? u : 0))
      lampuKota()

      const tuju = KOTAK[langkah]
      kotak.forEach((n, i) => {
        // Kamera ikut berjalan bersama listrik yang dikirim.
        const t = langkah === 'kirim' && i === 2 ? lerp(X.menara[0], X.gardu - 5, u) : tuju[i]
        kotak[i] = alat.still ? t : damp(n, t, langkah === 'kirim' ? 5 : 2.6, nyata)
      })
      const dekat = (x: number) => Math.abs(kotak[2] - x) < 7
      const label: Label[] = []
      if (langkah === 'putar') label.push({ teks: 'GGL', di: v3(3, 2.75, 0), ke: [-26, -26] })
      if (langkah === 'naik' && dekat(X.trafo)) label.push({ teks: volt(NAIK[0]), di: v3(X.trafo - KAKI, ATAS - 1.2, 0.5), ke: [-40, 78] }, { teks: volt(NAIK[sudah]), di: v3(X.trafo + KAKI, ATAS - 1.2, 0.5), ke: [40, 78] })
      if (langkah === 'kirim') label.push({ teks: volt(NAIK[3]), di: v3(kotak[2], DASAR + 5.1, 1.3), ke: [0, -56] })
      if (langkah === 'turun' && dekat(X.gardu)) label.push({ teks: volt(TURUN[0]), di: v3(X.gardu - KAKI, ATAS - 1.2, 0.5), ke: [-40, 78] }, { teks: volt(TURUN[sudah]), di: v3(X.gardu + KAKI, ATAS - 1.2, 0.5), ke: [40, 78] })
      ruang.label = label
    },
    kerja: {
      kotak,
      bidik: () => (langkah === 'putar' ? { di: engkol.gagang(), r: 0.6, kena: pegang.dipegang() } : null),
      tekan(p) {
        if (langkah !== 'putar') return
        oto = false
        pegang.tekan(p)
      },
      gerak: (p) => (tertunda += pegang.gerak(p)),
      lepas: () => pegang.lepas(),
      alirkan: (k) => (u = k),
      bantu: () => (oto = langkah === 'putar'),
      maju: () => clamp(tempuh / 5, 0, 1),
      dorong: () => (dorong = 0.12),
    },
  }
  return ruang
}

// ================================================================ Panggung latihan
/** Engkol, trafo, kabel, dan rumah: satu benda untuk tiap gerakan. */
export function latihanKota(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const engkol = buatEngkol()
  engkol.grup.scale.setScalar(0.82)
  const trafo = buatTrafo(6, [3, 7, 14])
  trafo.grup.scale.setScalar(1.25)
  const kabel = [v3(-4, 0.4), v3(-2, -0.05), v3(0, 0.3), v3(2, -0.05), v3(4, 0.4)]
  const arus = buatArus(kabel, 9, 0.34)
  const saluran = new THREE.Group()
  saluran.add(gambar([[pipa(kabel, 0.09, 60, 8), '#5d6885'], ...[-2.9, 2.9].map((x): Bagian => [cakram(0.14, 3.4).translate(x, -1.4, 0), '#6b5a4c'])]), arus.mesh)
  const rumah = buatPermukiman([{ x: -1.5, z: 0, w: 1.7, h: 3.2, d: 1.3, warna: DINDING[0], kampung: 0 }, { x: 0.5, z: 0.2, w: 1.5, h: 1.6, d: 1.2, warna: DINDING[1], atap: '#c2564c', kampung: 0 }, { x: 2.1, z: -0.2, w: 1.3, h: 2.5, d: 1.2, warna: DINDING[3], kampung: 0 }], -1.7)
  rumah.grup.scale.setScalar(1.15)
  grup.add(engkol.grup, trafo.grup, saluran, rumah.grup)

  const pegang = pegangEngkol(alat, engkol)
  let peraga = ''
  let u = 0
  let kini = 0
  let putaran = 0
  let tertunda = 0
  let laju = 0
  let tempuh = 0
  let selesai = false
  const memutar = () => peraga === 'cubit'
  const beres = () => {
    if (selesai) return
    selesai = true
    alat.tindak('seret')
  }
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan() {},
    detak(dt, waktu, nyata) {
      kini = alat.still ? u : damp(kini, u, 9, nyata)
      engkol.grup.visible = memutar()
      trafo.grup.visible = peraga === 'dua' || peraga === 'kepal'
      saluran.visible = peraga === 'tunjuk'
      rumah.grup.visible = peraga === 'telapak' || peraga === 'jempol'
      const lalu = putaran
      putaran += tertunda
      tertunda = 0
      laju = damp(laju, nyata ? (putaran - lalu) / nyata : 0, 9, nyata)
      engkol.putar(putaran, nyata, clamp(Math.abs(laju), 0, 1))
      const tahap = Math.min(2, Math.floor(kini * 2.9))
      trafo.pilih(peraga === 'kepal' ? 2 - tahap : tahap)
      trafo.denyut(alat.still ? 0.9 : Math.sin(waktu * 3.4))
      arus.jalan(dt, kini, 4)
      rumah.nyalakan([kini])
      rumah.grup.position.y = peraga === 'jempol' && !alat.still ? Math.abs(Math.sin(kini * Math.PI * 2)) * 0.25 : 0
      ruang.label = memutar() ? [{ teks: 'Gagang engkol', di: engkol.gagang(), ke: [70, -40] }] : trafo.grup.visible ? [{ teks: 'Kumparan sekunder', di: v3(2.1, -1, 0.6), ke: [10, 66] }] : []
    },
    kerja: {
      kotak: [7.4, 5.6, 0, 0],
      bidik: () => (memutar() && !selesai ? { di: engkol.gagang(), r: 0.6, kena: pegang.dipegang() } : null),
      tekan: (p) => memutar() && pegang.tekan(p),
      gerak(p) {
        const d = pegang.gerak(p)
        tertunda += d
        tempuh += Math.abs(d)
        if (tempuh >= 1.5) beres()
      },
      lepas: () => pegang.lepas(),
      alirkan(baru, latih) {
        const p = latih ? (latih.peraga ?? (latih.id === 'seret' ? 'cubit' : latih.id)) : peraga
        if (p !== peraga) {
          peraga = p
          kini = tempuh = 0
          selesai = false
          pegang.lepas()
        }
        u = baru
      },
      bantu() {
        if (!memutar()) return
        tertunda += 0.5
        beres()
      },
      maju: () => clamp(tempuh / 1.5, 0, 1),
    },
  }
  return ruang
}
