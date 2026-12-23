import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING, MERAH, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cat, gambar, panah, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini, type RuangIsi } from '../../jelajah/aturan.ts'
import { sebar, tabur, type Alat, type Ruang, type Titik } from '../../jelajah/ruang.ts'
import { ATOM, arahkan, atom, batang, buatAwan, buatBusur, buatRangka, cocokkan, ke3, muatanNegatif } from '../benda.ts'
import { KUAT, MOLEKUL, TETRAHEDRAL, arahDomain, banyakDomain, empatDomain, molekul, sudut, tenang, tolak, type Arah } from '../susunan.ts'
import { RUANG, TIRU } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
export const lunak = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1)
/** Sedikit melewati tujuannya, lalu kembali. */
export const pegas = (u: number) => 1 + 2.3 * (u - 1) ** 3 + 1.3 * (u - 1) ** 2
const sebut = (s: number) => (Math.abs(s - TETRAHEDRAL) < 0.35 ? '109,5°' : Math.abs(s - 104.5) < 0.35 ? '104,5°' : `${Math.round(s)}°`)
const HADAP = v3(0, 0, 1)
const TAMU = '#ff8a7a'

// ================================================================ Menyeret keping
type Tempat = { id: number; di: THREE.Vector3 }
/** Keping yang diseret ke tempat kosong, atau cukup diketuk. `tempat`: yang masih kosong sekarang. */
export function buatSeret(alat: Alat, benda: { m: THREE.Object3D; rumah: THREE.Vector3 }[], r: number, tempat: () => Tempat[], pasang: (keping: number, tempat: number) => void) {
  const isi = benda.map((b) => ({ ...b, kirim: null as Tempat | null, habis: false, besar: 1 }))
  type Keping = (typeof isi)[number]
  let pegang: Keping | null = null
  const [selisih, tuju] = [v3(0, 0), v3(0, 0)]
  const jauh = (a: THREE.Vector3, p: Titik) => {
    const q = alat.keLayar(a)
    return Math.hypot(q.x - p.x, q.y - p.y)
  }
  const dekat = <T>(calon: T[], di: (t: T) => THREE.Vector3, p: Titik) => calon.map((t) => ({ t, d: jauh(di(t), p) })).sort((a, b) => a.d - b.d)[0]
  const kosong = () => tempat().filter((t) => !isi.some((x) => x.kirim?.id === t.id))
  const siap = () => isi.filter((x) => !x.habis && !x.kirim)
  const tujuan = () => (pegang ? dekat(kosong(), (t) => t.di, alat.keLayar(pegang.m.position)) : undefined)
  const ulang = () => {
    pegang = null
    for (const x of isi) {
      Object.assign(x, { kirim: null, habis: false })
      x.m.position.copy(x.rumah)
      x.m.visible = true
    }
  }
  ulang()
  return {
    isi,
    ulang,
    get pegang() {
      return !!pegang
    },
    tekan(p: Titik) {
      const x = dekat(siap(), (k) => k.m.position, p)
      if (!x || x.d > 90) return
      pegang = x.t
      selisih.copy(pegang.m.position).sub(alat.keBidang(p, pegang.m.position.z))
      tuju.copy(pegang.m.position)
    },
    gerak: (p: Titik) => pegang && tuju.copy(alat.keBidang(p, pegang.m.position.z)).add(selisih),
    lepas(_p: Titik, ketuk: boolean) {
      const t = tujuan()
      if (!pegang) return
      if (t && (ketuk || t.d < 110)) pegang.kirim = t.t
      else if (pegang.m.position.distanceTo(pegang.rumah) > 0.8) alat.tindak('luar')
      pegang = null
    },
    /** Mengirim satu keping tanpa menyeretnya. */
    bantu() {
      const [x, t] = [siap()[0], kosong()[0]]
      if (x && t) x.kirim = t
    },
    bidik() {
      const t = tujuan()
      if (t) return { di: t.t.di, r: r * 1.25, kena: t.d < 110 }
      const x = siap()[0]
      return x && kosong().length ? { di: x.m.position, r: r * 1.5, kena: false } : null
    },
    detak(nyata: number, waktu: number) {
      isi.forEach((x, i) => {
        if (x.habis) return
        const kirim = x.kirim && (tempat().find((t) => t.id === x.kirim!.id) ?? x.kirim).di
        const ke = x === pegang ? tuju : (kirim ?? x.rumah)
        const cepat = x === pegang ? 26 : kirim ? 9 : 8
        const p = x.m.position
        for (const s of ['x', 'y', 'z'] as const) p[s] = alat.still && x !== pegang ? ke[s] : damp(p[s], ke[s], cepat, nyata)
        if (!kirim && x !== pegang) p.y += Math.sin(waktu * 1.8 + i * 1.4) * 0.004
        x.besar = damp(x.besar, x === pegang ? 1.14 : 1, 14, nyata)
        x.m.scale.setScalar(x.besar)
        if (!kirim || p.distanceTo(kirim) > 0.14) return
        x.habis = true
        x.m.visible = false
        pasang(i, x.kirim!.id)
        x.kirim = null
      })
    },
  }
}

// ================================================================ 2. Awan elektron
const INTI = 0.84
const SILANG: Arah[] = [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]]
type Pengusir = { arah: THREE.Vector3; kuat: number }

/** Atom pusat dengan paling banyak enam pasang elektron yang saling menolak. */
function buatElektron(alat: Alat) {
  const grup = new THREE.Group()
  /** Sudut pandangnya. Susunan yang tidak datar berayun pelan, supaya kedalamannya terbaca. */
  const pandang = new THREE.Group()
  const isi = new THREE.Group()
  pandang.add(isi)
  grup.add(pandang)
  const awan = Array.from({ length: 6 }, () => {
    const a = buatAwan(INTI, '#2fa4ff', 0.6)
    isi.add(a.grup)
    return { ...a, besar: 0 }
  })
  const [busur, busurLain] = [buatBusur(), buatBusur('#8fd0ff')]
  // Kertas bening yang menunjukkan bidang datarnya.
  const kertas = new THREE.Mesh(new THREE.CircleGeometry(2.3, 72), datar('#ffffff', 0))
  kertas.material.side = THREE.DoubleSide
  const pinggir = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.03, 8, 96), datar('#1967d6', 0))
  isi.add(gambar([[bola(INTI), '#dfe6f3']]), busur.grup, busurLain.grup, kertas, pinggir)

  const P = Array.from({ length: 6 }, (): Arah => [0.3, 0.95, 0])
  const tuju = new THREE.Quaternion()
  const balik = new THREE.Quaternion()
  let n = 0
  let sebidang = true
  let [pas, siap] = [true, false]
  let tunda = 0
  let lembar = 0
  let ruangKah = 0
  let catat = 1
  let pilih = [0, 1]
  const label: Label[] = []
  /** Arah di layar, dilihat dari kerangka atomnya. */
  const lokal = (a: THREE.Vector3): Arah => {
    const p = a.clone().applyQuaternion(isi.getWorldQuaternion(balik).invert())
    if (sebidang) p.z = 0
    p.normalize()
    return [p.x, p.y, p.z]
  }
  /** Pasangan baru datang dari kanan atas. Awan yang tepat berimpit tidak tahu harus pergi ke mana, jadi digeser dulu. */
  function siapkan() {
    const a = v3(0.8, 0.6, sebidang ? 0 : 0.5)
    for (let i = 0; i < 20 && P.slice(0, n).some((p) => sudut(p, lokal(a)) < 14); i++) a.applyAxisAngle(HADAP, 0.2)
    P[n] = lokal(a)
    siap = true
  }
  const satu = () => Array<number>(n).fill(1)
  const hadap = (p: Arah[]) => n > 1 && tuju.copy(cocokkan(p, sebidang && n === 4 ? SILANG : arahDomain(n, 0), isi.quaternion))

  /** Seberapa jelas busur di antara dua awan terlihat: paling jelas di samping, paling sulit dibaca tepat di depan atau di belakang pusatnya. */
  const jelas = (i: number, j: number) => {
    const t = ke3(P[i]).add(ke3(P[j])).normalize().applyQuaternion(balik)
    return Math.hypot(t.x, t.y) + t.z * 0.3
  }
  function ukur(nyata: number) {
    busur.grup.visible = n > 1
    busurLain.grup.visible = false
    if (n < 2) return void (label.length = 0)
    isi.getWorldQuaternion(balik)
    const pasangan = P.slice(0, n).flatMap((a, i) => P.slice(0, i).map((b, j) => ({ i: j, j: i, s: sudut(a, b), jelas: 0 })))
    const kecil = Math.min(...pasangan.map((x) => x.s))
    const cari = (cocok: (s: number) => boolean) => {
      const calon = pasangan.filter((x) => cocok(x.s))
      for (const x of calon) x.jelas = n > 2 ? jelas(x.i, x.j) : 0
      return calon.sort((x, y) => y.jelas - x.jelas)[0]
    }
    const terbaik = cari((s) => s < kecil + 3)
    // Busurnya tidak berpindah-pindah selama yang lama masih cukup jelas.
    const lama = pasangan.find((x) => x.i === pilih[0] && x.j === pilih[1])
    if (!lama || lama.s > kecil + 4 || terbaik.jelas > jelas(lama.i, lama.j) + 0.3) pilih = [terbaik.i, terbaik.j]
    const [a, b] = pilih
    // Angkanya dibaca beberapa kali sedetik. Lebih sering dari itu tidak terbaca.
    const sabuk = n === 5 && pas && !siap ? cari((s) => Math.abs(s - 120) < 6) : undefined
    const dua = !!sabuk
    if ((catat += nyata) > 0.16 || label.length !== (dua ? 2 : 1)) {
      catat = 0
      label.length = 0
      label.push({ teks: sebut(sudut(P[a], P[b])), di: v3(0, 0), ke: [0, 0], jenis: 'gen' })
      if (dua) label.push({ teks: '120°', di: v3(0, 0), ke: [0, 0], jenis: 'gen' })
    }
    isi.updateWorldMatrix(true, false)
    busur.letak(P[a], P[b], INTI * 1.36, [0, 1, 0], 0.03)
    isi.localToWorld(label[0].di.copy(busur.tengah(1.5)))
    if (!sabuk) return
    busurLain.grup.visible = true
    busurLain.letak(P[sabuk.i], P[sabuk.j], INTI * 1.5, [0, 1, 0], 0.03)
    isi.localToWorld(label[1].di.copy(busurLain.tengah(1.36)))
  }

  return {
    grup,
    label,
    get banyak() {
      return n
    },
    atur(banyak: number, datarKah: boolean, langsung = false) {
      if (banyak === n && datarKah === sebidang) return
      for (; n < banyak; n++) {
        if (!siap && n) siapkan()
        siap = false
      }
      n = banyak
      siap = false
      if (datarKah !== sebidang) {
        sebidang = datarKah
        // Didorong bergantian ke depan dan ke belakang. Susunan yang datar sempurna tidak akan keluar sendiri dari bidangnya.
        const urut = P.slice(0, n).sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]))
        urut.forEach((p, i) => (p[2] = datarKah ? 0 : i % 2 ? -0.18 : 0.18))
        tunda = datarKah ? 0 : 2.4
      }
      pas = false
      if (!langsung && !alat.still) return
      tenang(P.slice(0, n), satu(), 5000).forEach((a, i) => (P[i] = a))
      awan.forEach((a, i) => (a.besar = i < n ? 1 : 0))
      hadap(P.slice(0, n))
      isi.quaternion.copy(tuju)
      pas = true
    },
    /** Susunannya baru saja lepas dari bidang datar. */
    get lepas() {
      return tunda > 0
    },
    /** `u`: seberapa jauh pasangan berikutnya sudah masuk. Mengembalikan jauhnya awan bergerak, dalam radian. */
    detak(nyata: number, waktu: number, u: number, usir: Pengusir | null, tampakLembar: boolean) {
      if (u > 0 && !siap && n < 6) siapkan()
      awan.forEach((a, i) => {
        const besar = i < n ? 1 : i === n && siap ? lunak(u) * 0.5 : 0
        a.besar = alat.still ? besar : damp(a.besar, besar, 6, nyata)
      })
      const k = n + (siap ? 1 : 0)
      const aktif = P.slice(0, k)
      const bobot = awan.slice(0, k).map((a) => Math.max(0.04, a.besar))
      const gerak = usir ? tolak([...aktif, lokal(usir.arah)], [...bobot, usir.kuat], nyata * 3, k) : tolak(aktif, bobot, nyata * 3)
      tunda = Math.max(0, tunda - nyata)
      if (!pas && !siap && !usir && !tunda && gerak < 0.0015) {
        pas = true
        hadap(aktif)
      }
      if (!tunda && !usir) isi.quaternion.slerp(tuju, 1 - Math.exp(-3.4 * nyata))
      const tegak = Number(!sebidang && !tunda)
      ruangKah = alat.still ? tegak : damp(ruangKah, tegak, 4, nyata)
      pandang.rotation.set(ruangKah * 0.3, ruangKah * (0.5 + Math.sin(waktu * 0.7) * 0.42), 0)
      awan.forEach((a, i) => {
        if (i < k) arahkan(a.grup, P[i])
        a.muncul(a.besar, 1.16)
      })
      lembar = alat.still ? (tampakLembar ? 1 : 0) : damp(lembar, tampakLembar || tunda ? 1 : 0, 5, nyata)
      kertas.visible = pinggir.visible = lembar > 0.02
      kertas.material.opacity = lembar * 0.5
      pinggir.material.opacity = lembar
      ukur(nyata)
      return gerak
    },
  }
}

const sepasang = () => gambar([[bola(0.17, -0.23), KUNING], [bola(0.17, 0.23), KUNING]])
const ANTRE = v3(3.35, 1.55)
/** Tempat pasangan baru masuk ke atomnya. */
const MASUK = v3(1.35, 1, 0.2)

/** Awan elektron, sepasang elektron yang menunggu, dan muatan yang mengikuti tangan. Dipakai di misinya dan di latihannya. */
function buatMejaAwan(alat: Alat) {
  const grup = new THREE.Group()
  const e = buatElektron(alat)
  e.grup.scale.setScalar(1.24)
  const antre = sepasang()
  const muatan = muatanNegatif(0.46)
  // Bulatan kertas jauh di belakang. Warnanya dekat dengan latarnya, supaya tidak mirip bintang di mode gelap.
  const debu: THREE.Mesh = tabur(new THREE.CircleGeometry(1, 20), 60, (i) => ({ di: sebar(i, 60).multiply(v3(10, 7, 1.5)).add(v3(0, 0, -5 - (i % 4))), besar: 0.1 + (i % 5) * 0.07 }))
  debu.material = datar('#8a7fe0', 0.2)
  grup.add(e.grup, antre, muatan, debu)
  const RUMAH = v3(3.35, -0.9, 0.3)
  muatan.position.copy(RUMAH)
  const di = RUMAH.clone()
  let [pegang, oto, dorong, fase] = [false, false, 0, NaN]
  let [muncul, tampakMuatan, condong] = [0, 0, 0]
  return {
    grup,
    e,
    muatan,
    get pegang() {
      return pegang
    },
    tekan(p: Titik) {
      pegang = true
      oto = false
      di.copy(alat.keBidang(p))
    },
    gerak: (p: Titik) => pegang && di.copy(alat.keBidang(p)),
    lepas: () => (pegang = false),
    dorong: () => (dorong = 0.12),
    otomatis: (ya: boolean) => (oto = ya),
    /** `usir`: langkah mendorong sedang berjalan. Mengembalikan jauhnya awan terdorong. */
    detak(nyata: number, waktu: number, a: { u: number; menunggu: boolean; usir: boolean; bidang: boolean; miring: boolean }) {
      debu.rotation.z = waktu * 0.03
      dorong = Math.max(0, dorong - nyata)
      if (!a.usir) pegang = oto = false
      const jalan = a.usir && (pegang || oto || dorong > 0)
      if (jalan && !pegang) {
        fase = Number.isNaN(fase) ? Math.atan2(muatan.position.y, muatan.position.x) : fase + nyata * 2.3
        di.set(Math.cos(fase) * 2.2, Math.sin(fase) * 2.2, 0)
      } else fase = NaN
      if (!jalan) di.copy(RUMAH)
      else if (di.length() < 1.9) di.setLength(1.9)
      di.z = 0.3
      for (const s of ['x', 'y', 'z'] as const) muatan.position[s] = damp(muatan.position[s], di[s], 20, nyata)
      tampakMuatan = alat.still ? Number(a.usir) : damp(tampakMuatan, Number(a.usir), 9, nyata)
      muatan.visible = tampakMuatan > 0.02
      muatan.scale.setScalar(Math.max(0.01, tampakMuatan) * (pegang ? 1.12 : 1))

      const kuat = jalan ? 2.6 * clamp(1 - (muatan.position.length() - 1.9) / 2.2, 0, 1) : 0
      const gerak = e.detak(nyata, waktu, a.u, kuat > 0.02 ? { arah: muatan.position, kuat } : null, a.bidang)

      muncul = alat.still ? Number(a.menunggu) : damp(muncul, Number(a.menunggu), 9, nyata)
      const w = lunak(a.u)
      antre.position.lerpVectors(ANTRE, MASUK, w)
      antre.position.y += Math.sin(w * Math.PI) * 0.5 + Math.sin(waktu * 2) * 0.05
      antre.rotation.z = waktu * 0.8
      antre.scale.setScalar(Math.max(0.01, muncul * (1 - lunak((a.u - 0.7) / 0.3))))
      antre.visible = antre.scale.x > 0.02
      const miring = Number(a.miring || e.lepas)
      condong = alat.still ? miring : damp(condong, miring, 4, nyata)
      e.grup.rotation.x = condong * -1.02
      return kuat > 0.02 ? gerak : 0
    },
    label(teks: { menunggu: boolean; usir: boolean }): Label[] {
      return [
        ...e.label,
        ...(teks.menunggu ? [{ teks: 'Sepasang elektron', di: antre.position, ke: [10, 40] } as Label] : []),
        ...(teks.usir ? [{ teks: 'Muatan negatif', di: muatan.position, ke: [12, 52] } as Label] : []),
      ]
    },
  }
}

export function ruangTolak(alat: Alat): Ruang {
  const m3 = buatMejaAwan(alat)
  let langkah = ''
  let u = 0
  let kerja = 0
  let tunggu = 0
  let goyang = 0
  let mulai = true
  const ruang: Ruang = {
    grup: m3.grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('tolak'), m)
      const banyak = [1 + sudah, 3, 3, 4, 4 + sudah, 6][ke]
      if (m.pesan?.nada === 'keliru' && ke === 3) goyang = 1
      if (!mulai && (banyak !== m3.e.banyak || langkah === 'ruang') && m.pesan?.nada !== 'keliru') tunggu = ke === 4 && !sudah ? 3 : 1.1
      m3.e.atur(banyak, ke < 4, mulai)
      mulai = false
      u = 0
      if (l?.id !== langkah) kerja = 0
      langkah = l?.id ?? ''
    },
    detak(_dt, waktu, nyata) {
      tunggu = Math.max(0, tunggu - nyata)
      goyang = Math.max(0, goyang - nyata * 2)
      const usir = langkah === 'usir'
      const menunggu = ['tambah', 'empat', 'enam'].includes(langkah) && !tunggu
      const gerak = m3.detak(nyata, waktu, { u, menunggu, usir, bidang: langkah === 'ruang' && !tunggu, miring: langkah === 'ruang' && !tunggu })
      m3.grup.position.x = alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.14
      ruang.label = m3.label({ menunggu: menunggu && u < 0.6, usir })
      if (!usir || kerja >= 1) return
      kerja += gerak / 4.2
      if (kerja >= 1) alat.tindak('usir')
    },
    kerja: {
      kotak: [8.4, 6.2, 0.55, 0],
      bidik: () => (langkah === 'usir' ? { di: m3.muatan.position, r: 0.62, kena: m3.pegang } : null),
      tekan: (p) => langkah === 'usir' && m3.tekan(p),
      gerak: m3.gerak,
      lepas: m3.lepas,
      alirkan: (baru) => (u = baru),
      bantu() {
        if (langkah !== 'usir') return
        if (!alat.still) return void m3.otomatis(true)
        kerja = 1
        alat.tindak('usir')
      },
      maju: () => clamp(kerja, 0, 1),
      dorong: m3.dorong,
      sibuk: () => tunggu > 0,
    },
  }
  return ruang
}

export function latihanTolak(alat: Alat): Ruang {
  const m3 = buatMejaAwan(alat)
  let peraga = ''
  let [u, kini, kerja] = [0, 0, 0]
  let selesai = false
  const ruang: Ruang = {
    grup: m3.grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan() {},
    detak(_dt, waktu, nyata) {
      kini = alat.still ? u : damp(kini, u, 10, nyata)
      const usir = peraga === 'telapak'
      const datarKah = peraga === 'kepal'
      const gerak = m3.detak(nyata, waktu, { u: peraga === 'dua' ? kini : 0, menunggu: peraga === 'dua', usir, bidang: datarKah, miring: datarKah })
      // Kepalan menahan: selama belum dikepal, awannya masih naik turun.
      m3.e.grup.position.y = datarKah && !alat.still ? Math.sin(waktu * 5) * 0.16 * (1 - lunak(kini)) : 0
      m3.e.grup.rotation.y = peraga === 'jempol' ? lunak(kini) * Math.PI * 2 : 0
      ruang.label = m3.label({ menunggu: peraga === 'dua' && kini < 0.6, usir })
      if (!usir || selesai || (kerja += gerak / 2.6) < 1) return
      selesai = true
      alat.tindak('seret')
    },
    kerja: {
      kotak: [8.4, 6.2, 0.55, 0],
      bidik: () => (peraga === 'telapak' && !selesai ? { di: m3.muatan.position, r: 0.62, kena: m3.pegang } : null),
      tekan: (p) => peraga === 'telapak' && m3.tekan(p),
      gerak: m3.gerak,
      lepas: m3.lepas,
      alirkan(baru, latih) {
        const p = latih ? (latih.peraga ?? (latih.id === 'seret' ? 'telapak' : latih.id)) : peraga
        if (p !== peraga) {
          peraga = p
          kini = kerja = 0
          selesai = false
          m3.e.atur({ dua: 2, telapak: 3 }[p] ?? 4, p !== 'jempol')
        }
        u = baru
      },
      bantu() {
        if (peraga !== 'telapak' || selesai) return
        selesai = true
        m3.otomatis(true)
        alat.tindak('seret')
      },
      maju: () => clamp(kerja, 0, 1),
    },
  }
  return ruang
}

// ================================================================ 3. Meja rakit
const RJ = 0.78
const RH = ATOM.H[2]
const PANJANG = RJ + 0.46 + RH
const LURUS = arahDomain(4, 0, false)

/** Atom pusat yang diberi hidrogen, lalu berganti menjadi nitrogen (`tahap` 1) dan oksigen (`tahap` 2). */
function buatRakitan(alat: Alat) {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  grup.rotation.x = 0.2
  grup.add(isi)
  const pusat = (['C', 'N', 'O'] as const).map((u) => {
    const g = atom(u, RJ)
    isi.add(g)
    return g
  })
  const P = LURUS.map((a): Arah => [...a])
  const lengan = P.map((_, i) => {
    const g = new THREE.Group()
    const stik = gambar(batang(0.76))
    stik.position.y = RJ - 0.15
    const h = atom('H')
    const [milik, tamu] = [KUNING, TAMU].map((w) => gambar([[bola(0.12), w]]))
    const kosong = new THREE.Mesh(new THREE.SphereGeometry(RH, 28, 20), selaput('#ffffff', 0.7, 0.25))
    kosong.position.y = PANJANG
    kosong.renderOrder = 2
    const awan = i > 1 ? buatAwan(RJ) : null
    g.add(stik, h, milik, tamu, kosong)
    if (awan) g.add(awan.grup)
    isi.add(g)
    return { g, stik, h, milik, tamu, kosong, awan, isi: false, ikat: 0 }
  })
  const busur = buatBusur()
  isi.add(busur.grup)
  // Dorongan pasangan bebas ke ikatan di bawahnya, terlihat selama sudutnya menutup.
  const dorongan = [-1, 1].map((x) => {
    const p = panah(0.72, MERAH, 0.075)
    p.position.set(x * 0.66, 1.5, 0.35)
    p.rotation.z = x > 0 ? -1.02 : Math.PI + 1.02
    grup.add(p)
    return p
  })
  let dorongT = 0

  let [t, tuju] = [0, 0]
  let [kuat, tujuKuat] = [1, 1]
  const putar = new THREE.Quaternion()
  let catat = 1
  const angka: Label = { teks: '109,5°', di: v3(0, 0), ke: [0, 0], jenis: 'gen' }
  const lepasDi = (i: number) => clamp(i === 3 ? t : i === 2 ? t - 1 : 0, 0, 1)
  const mekar = (i: number) => lunak((lepasDi(i) - 0.5) / 0.5)
  const bobot = () => [1, 1, lerp(1, KUAT, mekar(2)), kuat]
  const lengkap = () => lengan.every((x) => x.isi)

  function letak(nyata: number) {
    lengan.forEach((x, i) => {
      arahkan(x.g, P[i])
      const v = lepasDi(i)
      const pergi = lunak((v - 0.2) / 0.6)
      const ikat = x.ikat * (1 - lunak(v / 0.35))
      x.stik.visible = ikat > 0.02
      x.stik.scale.set(1, Math.max(0.01, ikat), 1)
      x.h.visible = x.tamu.visible = x.isi && pergi < 0.98
      x.h.position.y = lerp(PANJANG + 0.3, PANJANG, x.ikat) + pergi * 1.5
      x.h.scale.setScalar(Math.max(0.01, 1 - pergi))
      // Saat berikatan, kedua elektronnya bertemu di tengah dan menjadi milik bersama.
      x.milik.visible = mekar(i) < 0.5
      x.milik.position.set(-0.17 * ikat, lerp(RJ + 0.17, RJ + 0.25, ikat), 0.15 * ikat)
      x.tamu.position.set(0.17 * ikat, lerp(x.h.position.y - RH * (1 - pergi) - 0.13, RJ + 0.25, ikat), 0.15 * ikat)
      x.tamu.scale.setScalar(Math.max(0.01, 1 - pergi))
      x.kosong.visible = !x.isi
      x.awan?.muncul(mekar(i), 1 + (bobot()[i] - 1) * 0.55)
    })
    pusat.forEach((g, i) => {
      const besar = (i ? pegas(clamp((t - i + 0.7) / 0.45, 0, 1)) : 1) * (1 - lunak((t - i) / 0.4))
      g.visible = besar > 0.02
      g.scale.setScalar(Math.max(0.01, besar))
    })
    const s = sudut(P[0], P[1])
    busur.grup.visible = lengkap()
    busur.letak(P[0], P[1], RJ * 1.36, [0, -1, 0], 0.03)
    if ((catat += nyata) > 0.16) {
      catat = 0
      angka.teks = sebut(s)
    }
    isi.updateWorldMatrix(true, false)
    isi.localToWorld(angka.di.copy(busur.tengah(1.42)))
  }
  letak(1)

  return {
    grup,
    lengan,
    /** Titik di lengan ke-i, sejauh `y` dari pusatnya. */
    di(i: number, y = PANJANG) {
      lengan[i].g.updateWorldMatrix(true, false)
      return lengan[i].g.localToWorld(v3(0, y, 0))
    },
    kosong: () => lengan.flatMap((x, id) => (x.isi ? [] : [{ id, di: v3(0, 0) }])).map((x) => ({ id: x.id, di: lengan[x.id].g.localToWorld(x.di.set(0, PANJANG, 0)) })),
    isikan(i: number, ya = true) {
      lengan[i].isi = ya
      if (!ya || alat.still) lengan[i].ikat = Number(ya)
    },
    lengkap,
    /** `n`: 0 karbon, 1 nitrogen, 2 oksigen. Pecahannya berarti sedang berganti. */
    atur(n: number, dorong: number) {
      if (dorong > tujuKuat && n === 1) dorongT = 2.4
      if (n >= 1.99 && tuju < 1.99) putar.copy(cocokkan(tenang(P, [1, 1, KUAT, KUAT]), empatDomain(2, KUAT), isi.quaternion))
      if (n < 1.99) putar.identity()
      tuju = n
      tujuKuat = dorong
    },
    /** Mengembalikan molekulnya ke `n` tanpa animasi. */
    pulihkan(n: number, dorong: number) {
      t = tuju = n
      kuat = tujuKuat = dorong
      LURUS.forEach((a, i) => (P[i] = [...a]))
      isi.quaternion.identity()
      putar.identity()
    },
    detak(nyata: number) {
      t = alat.still ? tuju : damp(t, tuju, 10, nyata)
      kuat = alat.still ? tujuKuat : damp(kuat, tujuKuat, 5, nyata)
      dorongT = Math.max(0, dorongT - nyata)
      for (const p of dorongan) {
        p.visible = dorongT > 0 && t < 1.2
        p.scale.setScalar(Math.max(0.01, lunak(Math.min(dorongT, 2.4 - dorongT) / 0.25)))
      }
      for (const x of lengan) x.ikat = x.isi ? (alat.still ? 1 : damp(x.ikat, 1, 9, nyata)) : 0
      if (alat.still) tenang(P, bobot()).forEach((a, i) => (P[i] = a))
      else for (let i = 0; i < 5; i++) tolak(P, bobot(), 0.05)
      if (alat.still) isi.quaternion.copy(putar)
      else isi.quaternion.slerp(putar, 1 - Math.exp(-3 * nyata))
      letak(nyata)
    },
    angka,
  }
}

/** Molekul yang domainnya masih terurai. `letak(1)`: sudah merakit dirinya sendiri. */
function buatTebakan(id: string) {
  const x = molekul(id)
  const r = buatRangka(x, 0.5)
  const arah = arahDomain(banyakDomain(x), x.bebas)
  const n = arah.length
  const lengan = [...r.ikatan, ...r.awan.map((a) => a.grup)]
  const busur = buatBusur()
  busur.letak(arah[0], arah[1], r.jari * 1.32, [0, -1, 0], 0.03)
  r.grup.add(busur.grup)
  const d = v3(0, 0)
  const angka = x.sudut.replace('sekitar ', '')
  return {
    grup: r.grup,
    /** Seluruh domainnya mula-mula berdesakan, lalu saling menjauh. */
    letak(u: number) {
      const datang = lunak(u / 0.3)
      const buka = pegas(clamp((u - 0.28) / 0.34, 0, 1))
      r.grup.children[0].position.y = lerp(1.35, 0, datang)
      lengan.forEach((g, i) => {
        const s = i - (n - 1) / 2
        g.position.set(lerp(s * Math.min(1.75, 7 / n), 0, datang), lerp(i < x.tepi.length ? -2.85 : -2.55, 0, datang), 0)
        d.set(s * 0.3 * datang, 1, (i % 2 ? 0.16 : -0.16) * datang)
          .normalize()
          .lerp(ke3(arah[i]), buka)
          .normalize()
        arahkan(g, [d.x, d.y, d.z])
      })
      // Dilihat agak menyamping, ketiga pasangan bebasnya tampak sekaligus.
      if (x.bebas === 3) r.grup.rotation.y = -0.62 * lunak((u - 0.3) / 0.3)
      busur.grup.visible = u > 0.62
    },
    label(u: number): Label[] {
      if (u > 0.62) return [{ teks: angka, di: r.grup.localToWorld(busur.tengah(1.42)), ke: [0, 0], jenis: 'gen' }]
      if (u > 0.05) return []
      const di = (i: number, y: number) => r.grup.localToWorld(lengan[i].position.clone().setY(lengan[i].position.y + y))
      return [
        { teks: x.rangkap ? 'Ikatan rangkap' : 'Ikatan', di: di(0, 0.5), ke: [-20, 44] },
        ...(x.bebas ? [{ teks: 'Pasangan bebas', di: di(n - 1, 0.9), ke: [20, 60] } as Label] : []),
      ]
    },
  }
}

const TIGA = ['CH4', 'NH3', 'H2O'] as const
/** Tiga molekul berdampingan: makin banyak pasangan bebasnya, makin sempit sudutnya. */
function buatDeret() {
  const grup = new THREE.Group()
  const isi = TIGA.map((id, i) => {
    const r = buatRangka(MOLEKUL[id])
    const P = arahDomain(4, MOLEKUL[id].bebas)
    r.letak(P)
    r.grup.scale.setScalar(0.72)
    r.grup.position.set((i - 1) * 3.25, 0.2, 0)
    r.grup.rotation.set(0.2, i === 2 ? 0.45 : 0.4, 0)
    const busur = buatBusur()
    busur.letak(P[0], P[1], r.jari * 1.36, [0, -1, 0], 0.03)
    r.grup.add(busur.grup)
    grup.add(r.grup)
    return { r, busur, teks: `${MOLEKUL[id].nama} ${MOLEKUL[id].sudut.replace('sekitar ', '')}` }
  })
  return { grup, label: (): Label[] => isi.map(({ r, teks }) => ({ teks, di: grup.localToWorld(r.grup.position.clone().setY(-1.75)), ke: [0, 0] })) }
}

/** Meja panjang yang melewati ketiga panggungnya, dengan bayangan di bawah tiap benda. */
export function buatMeja(bayangan: [x: number, r: number][]) {
  const kayu = gambar([
    [new RoundedBoxGeometry(80, 0.5, 11, 3, 0.1), '#ffdfae'],
    ...[-2.6, 0.4, 3].map((z): Bagian => [new RoundedBoxGeometry(80, 0.02, 0.06, 1, 0.01).translate(0, 0.25, z), '#e9b56c']),
  ])
  const bahan = (kayu.material = cat.clone())
  const grup = new THREE.Group()
  grup.add(kayu, ...bayangan.map(([x, r]) => {
    const b = new THREE.Mesh(new THREE.CircleGeometry(r, 48).scale(1, 0.62, 1).rotateX(-Math.PI / 2), datar('#1f1c1d', 0.13))
    b.position.set(x - 18, 0.28, 0)
    return b
  }))
  grup.position.set(18, -3.3, -0.6)
  return { grup, sesuaikan: () => bahan.color.set(document.documentElement.dataset.theme === 'dark' ? '#8f93ad' : '#ffffff') }
}

/** Letak keempat hidrogen yang belum dipasang. */
const RAK = [v3(3.1, 1.75, 0.4), v3(4.1, 0.6, 0.4), v3(4.1, -0.75, 0.4), v3(3.1, -1.9, 0.4)]
function hidrogenLepas() {
  const g = atom('H')
  const e = gambar([[bola(0.12, -RH - 0.13), TAMU]])
  g.add(e)
  return g
}
const [MEJA, TEBAK, DERET] = [0, 18, 36]
const KOTAK: Record<number, [number, number, number, number]> = { [MEJA]: [8.4, 6.2, 0.95, -0.1], [TEBAK]: [7.8, 6.6, TEBAK, -0.35], [DERET]: [9.9, 5.4, DERET, -0.15] }

export function ruangRakit(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const rakitan = buatRakitan(alat)
  rakitan.grup.rotation.y = 0.42
  rakitan.grup.scale.setScalar(1.22)
  const lepasan = RAK.map((rumah) => ({ m: hidrogenLepas(), rumah }))
  const seret = buatSeret(alat, lepasan, RH, rakitan.kosong, (_, ke) => {
    rakitan.isikan(ke)
    alat.tindak('pasang')
  })
  const tebakan = TIRU.map(buatTebakan)
  const deret = buatDeret()
  deret.grup.position.x = DERET
  tebakan.forEach((x) => (x.grup.position.x = TEBAK))
  const meja = buatMeja([[0, 1.9], [TEBAK, 2.6], ...[-1, 0, 1].map((i): [number, number] => [DERET + i * 3.25, 1.25])])
  grup.add(meja.grup, rakitan.grup, deret.grup, ...tebakan.map((x) => x.grup), ...lepasan.map((x) => x.m))

  let langkah = ''
  let [tahap, u, tunggu, goyang] = [0, 0, 0, 0]
  let tebak = 0
  let jawab: { u: number; ke: number } | null = null
  let masuk = 0
  let tuju = MEJA
  let panggung = MEJA
  const kotak: [number, number, number, number] = [...KOTAK[MEJA]]
  let mulai = true
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('rakit'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      if (!mulai && l?.id !== langkah) tunggu = { pasang: 1.5, nitrogen: 1, jepit: 2.2, oksigen: 2.4 }[langkah] ?? 0
      mulai = false
      langkah = l?.id ?? ''
      u = 0
      tahap = ke < 2 ? 0 : ke < 4 ? 1 : 2
      rakitan.atur(tahap, ke < 3 ? 1 : KUAT)
      const kini = ke < 4 ? 0 : ke === 4 ? sudah : TIRU.length
      if (kini > tebak) jawab = { u: 0, ke: tebak }
      tebak = kini
      tuju = ke < 4 ? MEJA : ke === 4 ? TEBAK : DERET
    },
    detak(_dt, waktu, nyata) {
      tunggu = Math.max(0, tunggu - nyata)
      goyang = Math.max(0, goyang - nyata * 2)
      meja.sesuaikan()
      if (jawab && (jawab.u += nyata / 3.4) >= 1) {
        jawab = null
        masuk = 0
      }
      if (!tunggu && !jawab) panggung = tuju
      KOTAK[panggung].forEach((x, i) => (kotak[i] = alat.still ? x : damp(kotak[i], x, 4.5, nyata)))
      const getar = alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.14

      rakitan.grup.visible = kotak[2] < 12
      if (rakitan.grup.visible) {
        rakitan.grup.position.x = getar
        rakitan.atur(tahap + (['nitrogen', 'oksigen'].includes(langkah) && !tunggu ? u * 0.96 : 0), langkah === 'pasang' || langkah === 'nitrogen' || langkah === 'jepit' ? 1 : KUAT)
        rakitan.detak(nyata)
        seret.detak(nyata, waktu)
      }
      const nomor = jawab ? jawab.ke : tebak
      masuk = alat.still ? 1 : damp(masuk, 1, 7, nyata)
      tebakan.forEach((x, i) => {
        x.grup.visible = i === nomor && kotak[2] > 6 && kotak[2] < 32
        if (!x.grup.visible) return
        x.grup.scale.setScalar(jawab ? 1 : Math.max(0.01, masuk))
        x.grup.position.x = TEBAK + getar
        x.letak(jawab ? (alat.still ? 1 : jawab.u) : 0)
      })
      deret.grup.visible = kotak[2] > 24

      const label: Label[] = []
      if (panggung === MEJA) {
        if (rakitan.lengkap()) label.push(rakitan.angka)
        if (langkah === 'pasang') {
          const ada = rakitan.lengan.findLastIndex((x) => x.isi)
          if (ada >= 0) label.push({ teks: 'Pasangan ikatan', di: rakitan.di(ada, RJ + 0.25), ke: [-108, ada === 3 ? -20 : -64] })
          else label.push({ teks: 'Elektron karbon', di: rakitan.di(3, RJ + 0.17), ke: [-108, -20] }, { teks: 'Elektron hidrogen', di: lepasan[0].m.position.clone().add(v3(-RH - 0.13, 0)), ke: [-62, -46] })
        } else if (tahap > 0) label.push({ teks: 'Pasangan bebas', di: rakitan.di(3, RJ + 0.8), ke: [96, -22] })
      } else if (panggung === TEBAK && nomor < TIRU.length) label.push(...tebakan[nomor].label(jawab ? (alat.still ? 1 : jawab.u) : 0))
      else if (panggung === DERET) label.push(...deret.label())
      ruang.label = label
    },
    kerja: {
      kotak,
      bidik: () => (langkah === 'pasang' ? seret.bidik() : null),
      tekan: (p) => langkah === 'pasang' && seret.tekan(p),
      gerak: seret.gerak,
      lepas: seret.lepas,
      alirkan: (baru) => (u = baru),
      bantu: () => langkah === 'pasang' && seret.bantu(),
      sibuk: () => !!jawab || tunggu > 0 || panggung !== tuju || Math.abs(kotak[2] - tuju) > 1.5,
    },
  }
  return ruang
}

export function latihanRakit(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const rakitan = buatRakitan(alat)
  rakitan.grup.rotation.y = 0.42
  rakitan.grup.scale.setScalar(1.22)
  const lurus = buatRangka(MOLEKUL.CO2, 0.5)
  const kepingan = [{ m: hidrogenLepas(), rumah: v3(3.4, -0.6, 0.4) }]
  let selesai = false
  const seret = buatSeret(alat, kepingan, RH, rakitan.kosong, (_, ke) => {
    rakitan.isikan(ke)
    if (!selesai) alat.tindak('seret')
    selesai = true
  })
  const meja = buatMeja([[0, 1.9]])
  grup.add(meja.grup, rakitan.grup, lurus.grup, kepingan[0].m)
  let peraga = ''
  let [u, kini] = [0, 0]
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan() {},
    detak(_dt, waktu, nyata) {
      kini = alat.still ? u : damp(kini, u, 10, nyata)
      meja.sesuaikan()
      rakitan.grup.visible = peraga !== 'tunjuk'
      lurus.grup.visible = peraga === 'tunjuk'
      if (peraga === 'tunjuk') {
        const a = lerp(104.5, 180, lunak(kini)) * (Math.PI / 360)
        lurus.letak([[-Math.sin(a), -Math.cos(a), 0], [Math.sin(a), -Math.cos(a), 0]])
      } else {
        if (peraga === 'dua') rakitan.atur(kini, 1)
        else if (peraga === 'telapak') rakitan.atur(1, lerp(1.5, 0.45, lunak(kini)))
        else if (peraga === 'kepal') rakitan.atur(1, lerp(0.6, 2.4, lunak(kini)))
        rakitan.detak(nyata)
        rakitan.grup.position.y = peraga === 'jempol' && !alat.still ? Math.abs(Math.sin(kini * Math.PI * 2)) * 0.35 : 0
      }
      if (peraga === 'cubit') seret.detak(nyata, waktu)
      kepingan[0].m.visible = peraga === 'cubit' && !selesai
      ruang.label = peraga === 'cubit' ? (seret.pegang ? [{ teks: 'Lepaskan di sini', di: rakitan.di(3), ke: [92, -30] }] : []) : peraga === 'telapak' || peraga === 'kepal' ? [{ ...rakitan.angka, teks: peraga === 'kepal' ? 'Menutup' : 'Membuka' }] : peraga === 'dua' && kini > 0.6 ? [{ teks: 'Pasangan bebas', di: rakitan.di(3, RJ + 0.8), ke: [96, -22] }] : []
    },
    kerja: {
      kotak: [8.4, 6.2, 0.95, -0.1],
      bidik: () => (peraga === 'cubit' && !selesai ? seret.bidik() : null),
      tekan: (p) => peraga === 'cubit' && seret.tekan(p),
      gerak: seret.gerak,
      lepas: seret.lepas,
      alirkan(baru, latih) {
        const p = latih ? (latih.peraga ?? (latih.id === 'seret' ? 'cubit' : latih.id)) : peraga
        if (p !== peraga) {
          peraga = p
          kini = 0
          selesai = false
          rakitan.lengan.forEach((_, i) => rakitan.isikan(i, p !== 'cubit' || i < 3))
          rakitan.pulihkan({ telapak: 1, kepal: 1, jempol: 1 }[p] ?? 0, { telapak: 1.5, kepal: 0.6 }[p] ?? 1)
          if (p === 'cubit') seret.ulang()
        }
        u = baru
      },
      bantu: () => peraga === 'cubit' && !selesai && seret.bantu(),
      maju: () => (selesai ? 1 : seret.pegang ? 0.5 : 0),
    },
  }
  return ruang
}
