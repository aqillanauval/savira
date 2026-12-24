import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak, tulisan } from '../../bentuk-molekul/benda.ts'
import { buatGelembung } from '../../elektrokimia/benda.ts'
import { buatLatihan, buatPutar, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { naik } from '../../sintesis-protein/benda.ts'
import { buatApi } from '../../termodinamika/benda.ts'
import { BATANG, GELAP, JARI, KERTAS, KUNING, acak, balok, buatReaksi, taruh, tongkat } from '../benda.ts'
import { ALKOHOL, REAKSI } from '../hitung.ts'
import { susun } from '../struktur.ts'
import { BOTOL, REAKSI_APA, RESEP, TUANG } from './aturan.ts'
import { KAYU, RASA, bentukEsLilin, buatCincin, buatPotongan } from './benda.ts'
import { buatKerja, buatRak, latihPutar, latihSeret, type Pegang } from './kerangka.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2
const h0 = v3(0, 0)

// ================================================================ Labu di atas api
const RB = 1.62
/** Mulut labunya. Botol dilepas di sini. */
const MULUT = v3(0, 3.35, 0.5)
const WARNA_BOTOL: Record<string, string> = { butanoat: '#ef8a3c', isoamil: '#5b8def', etanoat: '#e0594a', etanol: '#4fb48c' }
const RUMAH = BOTOL.map((_, i) => v3(-3.15 + i * 2.1, -3.2, 0.6))
const NAMA_BOTOL: Label[] = BOTOL.map((b, i) => ({ teks: b.pendek, di: RUMAH[i].clone().setY(-4.35), ke: [0, i % 2 ? 44 : 6], jenis: 'judul' }))
const buatBotol = (aksi: string) =>
  gambar([
    [balok(1.05, 1.3, 0.8, 0, -0.2, 0, 0.18), WARNA_BOTOL[aksi]],
    [cakram(0.24, 0.4).translate(0, 0.6, 0), KERTAS],
    [cakram(0.31, 0.24).translate(0, 0.9, 0), GELAP],
    [balok(0.78, 0.58, 0.06, 0, -0.25, 0.41, 0.05), KERTAS],
  ])
function buatLabu() {
  const grup = new THREE.Group()
  const YB = 0.3
  // Permukaan cairannya dibuat bertingkat, lalu dipilih yang paling dekat.
  const tingkat = Array.from({ length: 13 }, (_, i) => {
    const h = lerp(-1.38, 0.25, i / 12)
    const r = RB * 0.94
    const g = new THREE.Group()
    const bahan = (opacity: number, warna: string) => new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity, depthWrite: false })
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20, 0, TAU, Math.acos(h / r), Math.PI - Math.acos(h / r)), bahan(0.75, '#ffd98a')), new THREE.Mesh(new THREE.CircleGeometry(Math.sqrt(r * r - h * h), 40).rotateX(-Math.PI / 2).translate(0, h, 0), bahan(0.9, '#ffe9bd')))
    g.position.y = YB
    g.children.forEach((m) => (m.renderOrder = 1))
    grup.add(g)
    return g
  })
  const kaca = new THREE.Mesh(new THREE.LatheGeometry([...Array.from({ length: 22 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 21) * (Math.PI - 0.32)
    return new THREE.Vector2(Math.cos(a) * RB, Math.sin(a) * RB)
  }), new THREE.Vector2(0.48, 1.75), new THREE.Vector2(0.48, 2.7)], 44), selaput('#eef6ff', 0.88, 0.14))
  kaca.position.y = YB
  kaca.renderOrder = 4
  const api = buatApi(0.5, 3)
  api.grup.position.set(0, -2.35, 0.2)
  const gelembung = buatGelembung(26, { x: [-1, 1], y: [YB - 1.2, YB + 0.2], z: [-0.3, 0.9] }, 0.1)
  const uap = buatBanyak([[new THREE.SphereGeometry(0.17, 12, 9), '#ffffff']], 16)
  const curah = gambar([[cakram(0.09, 2.2), '#ffd98a']])
  const miring = Object.fromEntries(BOTOL.map((b) => {
    const m = buatBotol(b.aksi)
    grup.add(m)
    return [b.aksi, m]
  }))
  const pipet = gambar([[cakram(0.1, 1.5).translate(0, 0.75, 0), '#dfeaff'], [new THREE.CapsuleGeometry(0.2, 0.34, 5, 12).translate(0, 1.75, 0), '#c0392b'], [new THREE.SphereGeometry(0.11, 12, 9).translate(0, -0.2, 0), '#fff3a8']])
  const cincin = buatCincin(0.72)
  cincin.position.copy(MULUT)
  grup.add(
    kaca, api.grup, gelembung.mesh, uap, curah, pipet, cincin,
    gambar([
      [new THREE.TorusGeometry(0.5, 0.07, 10, 36).rotateX(Math.PI / 2).translate(0, YB + 2.7, 0), KERTAS],
      [new THREE.TorusGeometry(1.05, 0.08, 10, 40).rotateX(Math.PI / 2).translate(0, YB - 1.34, 0), GELAP],
      ...[-1, 1].map((s): Bagian => [cakram(0.07, 1.5).translate(s * 1.05, YB - 2.05, 0), GELAP]),
      [cakram(0.55, 0.3).translate(0, -2.45, 0), '#8f9bb8'],
    ]),
  )
  return {
    grup,
    /** `n`: banyaknya bahan di labu. `coba`: botol yang sedang dituang. `u`: lamanya dipanaskan. */
    detak(n: number, coba: { aksi: string; benar: boolean; u: number } | null, u: number, panas: boolean, tanda: boolean, waktu: number): Label[] {
      const isi = n + (coba ? coba.u : 0)
      const kini = Math.round(clamp(isi / 2, 0, 1) * 12)
      tingkat.forEach((g, i) => (g.visible = isi > 0.02 && i === kini))
      Object.entries(miring).forEach(([a, m]) => {
        m.visible = coba?.aksi === a
        m.position.set(-1.35, 4.15, 0.3)
        m.rotation.z = -1.9 * lunak(clamp((coba?.u ?? 0) * 3, 0, 1))
      })
      curah.visible = !!coba && coba.u > 0.3 && coba.u < 0.98
      curah.position.set(-0.05, 2.5, 0.2)
      cincin.visible = tanda
      cincin.scale.setScalar(1 + 0.05 * Math.sin(waktu * 5))
      api.nyala(panas ? clamp(0.3 + u * 1.2, 0, 1) : 0, waktu)
      gelembung.atur(panas ? naik(u, 0.12, 0.6) : 0, waktu)
      uap.visible = panas && u > 0.35
      if (uap.visible) for (let i = 0; i < 16; i++) {
        const t = (waktu * 0.3 + acak(i)) % 1
        taruh(uap, i, h0.set(Math.sin(t * 5 + i) * (0.2 + t * 0.6), YB + 1.6 + t * 2.7, 0.2), Math.sin(t * Math.PI) * naik(u, 0.35, 0.7) * 1.1)
      }
      pipet.visible = panas && u < 0.35
      pipet.position.set(0, 3.5 - naik(u, 0, 0.2) * 0.4, 0.5)
      if (!panas) return []
      return u < 0.35 ? [{ teks: 'Asam sulfat pekat', di: v3(0.2, 4.2, 0.6), ke: [92, -6] }] : [{ teks: 'Molekulnya makin sering bertemu', di: v3(0, -3.3), ke: [0, 0], jenis: 'judul' }]
    },
  }
}

// ================================================================ Dari dekat: air keluar
const SK = 0.8
/** Karbon asam, oksigen alkohol, dan tempat airnya. */
const [KARBONIL, OKSIGEN, AIR] = [v3(-1.95, 1.1, 0), v3(1.1, 1.1, 0), v3(-0.3, -1.6, 0.3)]
/** Letak OH dan H saat masih menempel, dan saat sudah menjadi air. */
const DARI = [KARBONIL.clone().add(v3(1.36 * SK, 0, 0.2)), OKSIGEN.clone().add(v3(-0.97 * SK, 0, 0.2))]
const KE = [AIR.clone().add(v3(-0.05, 0.05)), AIR.clone().add(v3(0.86, 0.3, 0.1))]
const NOTASI_ASAM = 'OC(=O)C'
function buatMikro() {
  const grup = new THREE.Group()
  const asam = buatPotongan(NOTASI_ASAM, (i) => i === 0 || susun(NOTASI_ASAM).h[0].includes(i), 1, 0, 1)
  const notasi = ALKOHOL[RESEP.alkohol][1]
  const s = susun(notasi)
  const o = s.u.findIndex((u, i) => i < s.utama && u === 'O')
  const alkohol = buatPotongan(notasi, (i) => i === s.h[o][0], o, s.h[o][0], -1)
  for (const x of [asam, alkohol]) x.grup.scale.setScalar(SK)
  asam.grup.position.copy(KARBONIL)
  const ikat = gambar([[tongkat(v3(0, 0), v3(1.36 * SK, 0), 0.11), KUNING]])
  ikat.position.copy(KARBONIL)
  const [oh, h] = [buatOH(), buatH()]
  const cincin = buatCincin(0.85)
  const kolam = gambar([[cakram(1.6, 0.1).rotateX(Math.PI / 2).translate(AIR.x + 0.2, AIR.y + 0.1, -0.9), '#c9e8fb']])
  grup.add(asam.grup, alkohol.grup, ikat, oh, h, cincin, kolam)
  return {
    grup,
    /** `n`: bagian yang sudah dilepas. `gabung`: sejauh mana kedua molekulnya bersatu. */
    detak(n: number, gabung: number, tanda: boolean, waktu: number): Label[] {
      const y = Math.sin(waktu * 1.3) * 0.05
      asam.grup.position.y = KARBONIL.y + y
      alkohol.grup.position.set(lerp(OKSIGEN.x, KARBONIL.x + 1.36 * SK, gabung), OKSIGEN.y + y, 0)
      asam.lengan.visible = n > 0 && gabung < 0.95
      alkohol.lengan.visible = n > 1 && gabung < 0.95
      ikat.visible = gabung >= 0.95
      ikat.position.y = KARBONIL.y + y
      // Air yang sudah lengkap menjauh pelan-pelan.
      const turun = gabung * 0.35
      oh.visible = n > 0
      oh.position.copy(KE[0]).y -= turun
      h.visible = n > 1
      h.position.copy(KE[1]).y -= turun
      cincin.visible = tanda
      cincin.position.copy(KE[Math.min(n, 1)])
      cincin.scale.setScalar(1 + 0.05 * Math.sin(waktu * 5))
      if (gabung > 0.9) return [
        { teks: 'Ikatan ester', di: v3(KARBONIL.x + 0.65, KARBONIL.y + 0.1, 0.2), ke: [-34, -118] },
        { teks: 'Air', di: v3(AIR.x + 0.2, AIR.y - 1.3), ke: [0, 10], jenis: 'judul' },
      ]
      return [
        { teks: 'Asam etanoat', di: v3(-2.6, 5.35), ke: [0, 0], jenis: 'judul' },
        { teks: '3-metil-1-butanol', di: v3(2.7, 5.35), ke: [0, 0], jenis: 'judul' },
        { teks: 'Tempat air', di: v3(AIR.x + 0.2, AIR.y - 1.35), ke: [0, 10], jenis: 'judul' },
      ]
    },
  }
}
/** Gugus -OH yang tangan kosongnya menghadap ke kiri. */
function buatOH() {
  const g = buatPotongan(NOTASI_ASAM, (i) => i !== 0 && !susun(NOTASI_ASAM).h[0].includes(i), 0, 1, -1)
  g.lengan.visible = false
  g.grup.scale.setScalar(SK)
  return bungkus(g.grup)
}
function buatH() {
  const g = new THREE.Group()
  g.add(gambar([[new THREE.SphereGeometry(JARI.H * SK * 1.15, 18, 13), '#ffffff'], [tongkat(v3(0, 0), v3(-0.62, -0.22), 0.075), BATANG]]), tulisan('H', '#4a5066', JARI.H * SK * 1.15))
  return g
}

// ================================================================ Mengaduk adonan
const RP = 2.5
const YA = 0.1
function buatPanci() {
  const grup = new THREE.Group()
  // Panci dilihat dari atas.
  grup.add(gambar([[cakram(RP + 0.28, 0.7).rotateX(Math.PI / 2).translate(0, YA, -0.6), '#8f9bb8'], [balok(1.1, 0.5, 0.3, RP + 0.7, YA, -0.6, 0.12), GELAP], [balok(1.1, 0.5, 0.3, -RP - 0.7, YA, -0.6, 0.12), GELAP]]))
  const adonan = new THREE.Mesh(new THREE.CircleGeometry(RP, 60).translate(0, YA, -0.2), new THREE.MeshBasicMaterial())
  const pusaran = new THREE.Group()
  const garis = new THREE.MeshBasicMaterial({ color: '#ffc21a', transparent: true })
  for (let i = 0; i < 3; i++) {
    const titik = Array.from({ length: 22 }, (_, j) => {
      const [a, r] = [(i / 3) * TAU - j * 0.2, 0.3 + (j / 21) * (RP - 0.6)]
      return v3(Math.cos(a) * r, Math.sin(a) * r)
    })
    pusaran.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 50, 0.1, 6).scale(1, 1, 0.2), garis))
  }
  pusaran.position.set(0, YA, -0.1)
  const sendok = gambar([[new THREE.SphereGeometry(0.46, 20, 14).scale(0.8, 1.15, 0.45), KAYU], [balok(0.24, 2.6, 0.2, 0, 1.7, 0.3, 0.08).rotateX(0.35), KAYU]])
  // Molekul ester yang menguap dari adonannya.
  const harum = buatBanyak([[new THREE.SphereGeometry(0.13, 12, 9), KUNING], [new THREE.SphereGeometry(0.1, 10, 8).translate(0.2, 0.08, 0), '#ea4335']], 22)
  const es = RASA.map((_, i) => {
    const m = gambar(bentukEsLilin(i % 2 ? '#ffe58a' : '#ffd23f'))
    grup.add(m)
    return m
  })
  grup.add(adonan, pusaran, sendok, harum)
  const [putih, kuning] = [new THREE.Color('#fffaf0'), new THREE.Color('#ffe27a')]
  return {
    grup,
    /** `putaran`: sudah berapa kali diaduk. `u`: sejauh mana aromanya rata. `jadi`: es lilinnya muncul. */
    detak(putaran: number, u: number, jadi: number, waktu: number): Label[] {
      ;(adonan.material as THREE.MeshBasicMaterial).color.copy(putih).lerp(kuning, u)
      garis.opacity = 0.95 * (1 - u * 0.75)
      pusaran.rotation.z = -putaran * TAU
      const a = Math.PI / 2 - putaran * TAU
      sendok.position.set(Math.cos(a) * 1.35, YA + Math.sin(a) * 1.35, 0.4)
      sendok.visible = jadi < 0.5
      const n = Math.round(4 + u * 18)
      for (let i = 0; i < 22; i++) {
        const t = (waktu * 0.22 + acak(i)) % 1
        const b = acak(i + 30) * TAU
        taruh(harum, i, h0.set(Math.cos(b) * (0.6 + t * 1.5), YA + Math.sin(b) * 1 + t * 3.4, 0.6 + t), i < n && u > 0.05 ? Math.sin(t * Math.PI) * 1.2 : 0)
      }
      es.forEach((m, i) => {
        const t = lunak(clamp(jadi * 2 - i * 0.2, 0, 1))
        m.visible = t > 0.01
        m.position.set(-3 + i * 1.5, lerp(-5.4, -1.9, t), 1.3)
        m.scale.setScalar(1.35 * Math.max(t, 0.01))
      })
      return jadi > 0.6 ? [{ teks: 'Es lilin pisang', di: v3(0, 3.7), ke: [0, 0], jenis: 'judul' }] : [{ teks: 'Aroma pisang', di: v3(-1, YA - 0.9, 0.2), ke: [-64, 96] }]
    },
  }
}
const diSendok = (putaran: number) => v3(Math.cos(Math.PI / 2 - putaran * TAU) * 1.35, YA + Math.sin(Math.PI / 2 - putaran * TAU) * 1.35, 0.5)

// ================================================================ Jenis reaksi
function buatSoalReaksi() {
  const grup = new THREE.Group()
  const isi = REAKSI_APA.map((x) => {
    const m = buatReaksi(x.reaksi)
    grup.add(m.grup)
    return m
  })
  const besar = (x: string) => x[0].toUpperCase() + x.slice(1)
  return {
    grup,
    detak(i: number, u: number, waktu: number): Label[] {
      const x = REAKSI_APA[i]
      isi.forEach((m, j) => (m.grup.visible = i === j))
      const t = x.mundur ? 3 * (1 - u) : 3 * u
      isi[i].atur(t, waktu)
      const { awal, akhir } = REAKSI[x.reaksi]
      const nama = (pihak: 'awal' | 'akhir', daftar: typeof awal): Label[] =>
        daftar.map(([, n], m) => {
          const p = isi[i].pusat(pihak, m)
          return { teks: besar(n), di: v3(p.x, -2.55 - (m % 2) * 0.01), ke: [p.x * 5, 6 + (daftar.length > 1 && m ? 24 : 0)], jenis: 'judul' }
        })
      return t < 0.4 ? nama('awal', awal) : t > 2.6 ? nama('akhir', akhir) : []
    },
  }
}

// ================================================================ Panggung
const [LABU, MIKRO, ADUK, TANYA] = [0, 24, 48, 72]
const KOTAK: Record<number, Kotak> = { [LABU]: [9.6, 11.5, 0, -0.45], [MIKRO]: [10.6, 9.8, MIKRO + 0.4, 1.05], [ADUK]: [8.4, 8.4, ADUK, 0.1], [TANYA]: [9.8, 7, TANYA, -0.2] }
const PUTARAN = 2
const geser = (l: Label[], x: number) => l.map((a) => ({ ...a, di: a.di.clone().setX(a.di.x + x) }))

export function ruangDapur(alat: Alat): Ruang {
  return buatKerja(alat, 'dapur', { kotak: KOTAK, di: { tuang: LABU, panas: LABU, air: MIKRO, aduk: ADUK, reaksi: TANYA }, jeda: { tuang: 2.6, panas: 1.6, air: 3.4, aduk: 3.6 } }, (k) => {
    const grup = new THREE.Group()
    const [labu, mikro, panci, reaksi] = [buatLabu(), buatMikro(), buatPanci(), buatSoalReaksi()]
    mikro.grup.position.x = MIKRO
    panci.grup.position.x = ADUK
    const alas = gambar([[balok(9.6, 0.24, 1.8, 0, -4.2, 0.2, 0.08), KAYU]])
    const keping = BOTOL.map((b, i) => ({ aksi: b.aksi, m: bungkus(buatBotol(b.aksi)), rumah: RUMAH[i].clone() }))
    const lepas = [buatOH(), buatH()].map((m, i) => ({ m, rumah: DARI[i].clone().setX(DARI[i].x + MIKRO) }))
    grup.add(labu.grup, mikro.grup, panci.grup, reaksi.grup, alas, ...keping.map((x) => x.m), ...lepas.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.95, () => MULUT, () => TUANG[Math.min(k.sudah, 1)].aksi)
    const tujuan = KE.map((p) => p.clone().setX(p.x + MIKRO))
    const seret = buatSeret(alat, lepas, 0.75, (i) => (k.langkah === 'air' && i === k.sudah ? [{ id: i, di: tujuan[i] }] : []), () => void alat.tindak('air'))

    const pusat = v3(ADUK, YA)
    const jari = buatPutar(alat, () => pusat)
    let [usaha, putaran, gabung, jadi] = [0, 0, 0, 0]
    /** Bagian yang boleh dipegang sekarang: -OH dulu, baru H. */
    let giliran = -1
    const tambah = (d: number) => {
      if (d <= 0 || !k.siap('aduk')) return
      usaha += d
      if (usaha >= PUTARAN) alat.tindak('aduk')
    }
    const mengaduk: Pegang = { bidik: () => ({ di: diSendok(putaran).setX(diSendok(putaran).x + ADUK), r: 0.9, kena: jari.dipegang() }), tekan: jari.tekan, gerak: (p) => tambah(jari.gerak(p)), lepas: jari.lepas, maju: () => clamp(usaha / PUTARAN, 0, 1) }
    return {
      grup,
      pegang: { tuang: rak.pegang, air: { bidik: seret.bidik, tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => 0, bantu: () => seret.bantu(k.sudah) }, aduk: mengaduk },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        const w = alat.still ? 0 : waktu
        const cepat = alat.still || k.mulai
        const buka = k.langkah === 'tuang'
        rak.detak(nyata, waktu, k.sudah, buka)
        const { coba } = rak
        labu.grup.visible = k.tampak(LABU)
        alas.visible = labu.grup.visible && (buka || !!coba)
        const n = coba ? coba.ke : k.lewat('tuang') ? 2 : buka ? k.sudah : 0
        const ll = labu.grup.visible ? labu.detak(n, coba, k.tahan('panas', nyata), !coba && k.lewat('tuang'), buka && !coba, w) : []

        const nA = k.lewat('air') ? 2 : k.langkah === 'air' ? k.sudah : 0
        if (k.langkah === 'air') {
          if (giliran !== nA) seret.isi.forEach((x, i) => (x.habis = i !== nA))
          giliran = nA
          seret.detak(nyata, waktu)
        }
        lepas.forEach(({ m }, i) => (m.visible = k.tampak(MIKRO) && (i > nA || (i === nA && (giliran !== nA || !seret.isi[i].habis)))))
        gabung = nA < 2 ? 0 : cepat ? 1 : damp(gabung, 1, 2.4, nyata)
        mikro.grup.visible = k.tampak(MIKRO)
        const lm = mikro.grup.visible ? mikro.detak(nA, lunak(clamp(gabung * 1.06, 0, 1)), k.langkah === 'air' && nA < 2, w) : []

        if (k.jalan && k.siap('aduk') && !jari.dipegang()) tambah(nyata * 0.6)
        const ke = k.lewat('aduk') ? PUTARAN : usaha
        putaran = cepat ? ke : damp(putaran, ke, 12, nyata)
        jadi = k.lewat('aduk') ? (cepat ? 1 : Math.min(1, jadi + nyata / 1.6)) : 0
        panci.grup.visible = k.tampak(ADUK)
        const lp = panci.grup.visible ? panci.detak(putaran, clamp(putaran / PUTARAN, 0, 1), jadi, w) : []

        reaksi.grup.visible = k.tampak(TANYA)
        reaksi.grup.position.x = TANYA + k.goyang
        const lr = reaksi.grup.visible ? reaksi.detak(k.soal, k.u, w) : []
        if (k.panggung === TANYA) return geser(lr, TANYA)
        if (k.panggung === ADUK) return geser(lp, ADUK)
        if (k.panggung === MIKRO) return geser(lm, MIKRO)
        return [...ll, ...(buka || coba ? NAMA_BOTOL : []), ...rak.label(k.siap('tuang'), 'Tuang di sini', [70, -22])]
      },
    }
  })
}

export function latihanDapur(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [labu, panci, reaksi] = [buatLabu(), buatPanci(), buatSoalReaksi()]
  const m = bungkus(buatBotol('etanoat'))
  grup.add(labu.grup, panci.grup, reaksi.grup, m)
  const seret = latihSeret(alat, m, RUMAH[1].clone(), 0.95, MULUT.clone(), () => latihan.beres())
  const putar = latihPutar(alat, v3(0, YA), 2, 1, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.6, 10.8, 0, -0.1],
    ganti() {
      seret.ulang()
      putar.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      labu.grup.visible = p === 'cubit' || p === 'telapak'
      panci.grup.visible = p === 'kepal'
      reaksi.grup.visible = p === 'dua' || p === 'tunjuk'
      seret.detak(nyata, waktu, p === 'cubit')
      const v = putar.detak(nyata)
      if (p === 'cubit') return labu.detak(+seret.terisi, null, 0, false, !seret.terisi, w)
      if (p === 'telapak') return labu.detak(2, null, u, true, false, w)
      if (p === 'kepal') return panci.detak(v, clamp(v, 0, 1) * 0.6, 0, w)
      return reaksi.detak(p === 'dua' ? 1 : 0, u, w)
    },
    pegang: { cubit: seret.pegang, kepal: putar.pegang },
  })
  return latihan.ruang
}
