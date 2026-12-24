import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, geserLabel, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { buatAdegan, buatBalonMuatan } from '../adegan.ts'
import { GELAP, acak, balok, bolaTanda, buatKepala, buatPanah, buatTitik } from '../benda.ts'
import { ELEKTRON, TANDA, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Balon dan rambut
/** Pusat kepala, tinggi balon saat menggosok, luas ayunannya, dan panjang gosokan seluruhnya. */
const [YK, YB, LUAS, JAUH] = [-1.5, 0.45, 1.35, 15]
function buatGosok() {
  const grup = new THREE.Group()
  const kepala = buatKepala(1.45)
  kepala.grup.position.set(-0.4, YK, 0)
  const balon = buatBalonMuatan()
  const N = balon.di.length
  const [min, plus] = [buatTitik(-1, N, 0.15), buatTitik(1, N, 0.15)]
  grup.add(kepala.grup, balon.grup, min, plus)
  const asal = Array.from({ length: N }, (_, i) => v3(-1.5 + (i % 4) * 0.72, YK + 1.02 + (i > 3 ? 0.4 : 0) - Math.abs((i % 4) - 1.5) * 0.16, 1.32 - (i > 3 ? 0.4 : 0)))
  const p = v3(0, 0)
  return {
    grup,
    pusat: (x: number) => v3(-0.4 + x, YB, 0.6),
    /** `x`: geseran balon. `u`: sejauh mana gosokannya. `lepas`: balonnya sudah menjauh. */
    detak(x: number, u: number, lepas: number, waktu: number) {
      const l = lunak(lepas)
      balon.grup.position.set(lerp(-1.6 + x, 2.5, l), lerp(YB - 0.1, 0.1, l), lerp(0.55, 0.2, l))
      balon.grup.rotation.z = lerp(-Math.PI / 2 + x * 0.12, -0.1, l)
      // Saat balonnya masih dekat, rambutnya baru setengah berdiri dan ikut tertarik.
      kepala.rambut(u * 0.45 + l * 0.55, waktu)
      balon.grup.updateMatrix()
      for (let i = 0; i < N; i++) {
        const v = clamp(u * N - i, 0, 1)
        p.copy(balon.di[i]).applyMatrix4(balon.grup.matrix)
        p.lerpVectors(asal[i], p, lunak(v))
        p.y += Math.sin(v * Math.PI) * 0.3
        taruh(min, i, p)
        taruh(plus, i, p.copy(asal[i]), v > 0.5 ? 1 : 0)
      }
      return Math.floor(u * N + 0.001)
    },
    label: (lepas: number, u: number): Label[] =>
      lepas > 0.6
        ? [{ teks: 'Rambut positif', di: v3(-1.5, YK + 2.1, 0.6), ke: [-60, -70] }, { teks: 'Balon negatif', di: v3(2.9, 1.7, 0.8), ke: [20, -80] }]
        : u > 0.05
          ? [{ teks: 'Elektron berpindah', di: v3(-0.4, YK + 1.6, 1.3), ke: [130, 60] }]
          : [{ teks: 'Rambut netral', di: v3(-1.5, YK + 0.9, 1), ke: [-70, 40] }],
  }
}

// ================================================================ Kaca dan kain sutra
const [KACA, KAIN] = [v3(-2.25, 0.3, 0), v3(2.35, 0.1, 0)]
const NQ = 6
/** Letak pasangan muatan di kaca. Tiga elektron pertama adalah yang diseret siswa. */
const DI_KACA = Array.from({ length: NQ }, (_, i) => v3(KACA.x - 0.66 + (i % 2) * 1.05, KACA.y + 1.25 - Math.floor(i / 2) * 1.2, 0.5))
const RUMAH_E = [0, 1, 2].map((i) => DI_KACA[i * 2 + 1].clone().add(v3(0.42, -0.34, 0.35)))
const DI_KAIN = Array.from({ length: 9 }, (_, i) => v3(KAIN.x - 0.78 + (i % 3) * 0.78, KAIN.y + 0.95 - Math.floor(i / 3) * 0.85, 0.62))
const TERIMA = KAIN.clone().setZ(0.9)
function buatKaca() {
  const grup = new THREE.Group()
  const batang = new THREE.Mesh(new THREE.CapsuleGeometry(1.32, 2, 10, 32).translate(KACA.x, KACA.y, -0.55), datar('#8fdcea', 0.62))
  // Kain yang bergelombang di tiang jemuran kecil.
  const kain = new THREE.PlaneGeometry(2.9, 3.3, 28, 20)
  const pos = kain.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 4.2) * 0.13 * (1.2 - pos.getY(i) / 3.3))
  kain.computeVertexNormals()
  const sutra = new THREE.Mesh(kain.translate(KAIN.x, KAIN.y - 0.1, 0.1), new THREE.MeshToonMaterial({ color: '#c9a2ff', side: THREE.DoubleSide }))
  grup.add(
    batang,
    sutra,
    gambar([
      [pipa([v3(KAIN.x - 1.7, KAIN.y + 1.62, 0.1), v3(KAIN.x, KAIN.y + 1.6, 0.1), v3(KAIN.x + 1.7, KAIN.y + 1.62, 0.1)], 0.07, 20, 8), GELAP],
      ...[-1, 1].map((s): Bagian => [cakram(0.08, 4.1).translate(KAIN.x + s * 1.7, KAIN.y - 0.4, 0.1), GELAP]),
      ...[-0.9, 0.9].map((x): Bagian => [balok(0.16, 0.42, 0.24, KAIN.x + x, KAIN.y + 1.6, 0.16, 0.05), KUNING]),
      [balok(8.6, 0.36, 2.2, 0, -2.62, 0, 0.12), '#d9a066'],
      [balok(2.6, 0.3, 1.2, KACA.x, -2.32, -0.3, 0.1), '#8a6bd1'],
    ]),
  )
  const [plus, min] = [buatTitik(1, NQ, 0.27), buatTitik(-1, NQ - ELEKTRON, 0.27)]
  const [kPlus, kMin] = [buatTitik(1, 3, 0.27), buatTitik(-1, 3 + ELEKTRON, 0.27)]
  DI_KACA.forEach((d, i) => taruh(plus, i, d))
  DI_KACA.filter((_, i) => i % 2 === 0).forEach((d, i) => taruh(min, i, d.clone().add(v3(0.42, -0.34, 0.12))))
  ;[0, 4, 8].forEach((k, i) => taruh(kPlus, i, DI_KAIN[k]))
  grup.add(plus, min, kPlus, kMin)
  const tempat = [2, 3, 7, 1, 5, 6]
  return {
    grup,
    /** `n`: banyak elektron yang sudah pindah ke kain. */
    detak(n: number) {
      tempat.forEach((k, i) => taruh(kMin, i, DI_KAIN[k], i < 3 + n ? 1 : 0))
    },
    label: (n: number, x: number): Label[] => [
      { teks: n ? `Kaca +${n}e` : 'Kaca netral', di: v3(x + KACA.x, KACA.y + 2.45, 0.3), ke: [-30, -24], jenis: 'judul' },
      { teks: n ? `Sutra \u2212${n}e` : 'Sutra netral', di: v3(x + KAIN.x, KAIN.y + 2.35, 0.3), ke: [20, -24], jenis: 'judul' },
    ],
  }
}
const buatElektron = () => gambar(bolaTanda(-1, 0.34))

// ================================================================ Tarik atau tolak
/** Dua benda yang digantung. Setelah dijawab, tandanya muncul dan keduanya bergerak. */
function buatPasangan(alat: Alat) {
  const grup = new THREE.Group()
  const tanda = (jenis: 1 | -1, titik: [number, number, number][], r = 0.17) => gambar(titik.flatMap(([x, y, z]) => bolaTanda(jenis, r).map(([g, w]): Bagian => [g.translate(x, y, z), w])))
  const balon = () => {
    const g = new THREE.Group()
    const b = buatBalonMuatan()
    b.grup.scale.setScalar(0.8)
    b.grup.position.y = -1
    const m = tanda(-1, [[-0.3, 0.1, 0.62], [0.3, 0.1, 0.62], [0, 0.5, 0.6], [0, -0.3, 0.66]])
    g.add(b.grup, m)
    return { g, muatan: [m] }
  }
  const kepala = () => {
    const g = new THREE.Group()
    const k = buatKepala(0.82)
    k.rambut(1, 0)
    k.grup.position.y = -0.2
    const m = tanda(1, [[-0.5, 0.85, 0.5], [0, 1.02, 0.55], [0.5, 0.85, 0.5]])
    g.add(k.grup, m)
    return { g, muatan: [m] }
  }
  const dinding = () => {
    const g = new THREE.Group()
    const [p, m] = [tanda(1, [-1.2, -0.4, 0.4, 1.2].map((y) => [-0.46, y, 0.52])), tanda(-1, [-0.8, 0, 0.8].map((y) => [0.34, y, 0.52]))]
    g.add(gambar([[balok(1.3, 3.6, 0.9, 0, 0, 0, 0.1), '#f0dfc4'], ...[-1.1, -0.35, 0.4, 1.15].map((y): Bagian => [balok(1.32, 0.05, 0.92, 0, y, 0, 0.02), '#cbb48c'])]), p, m)
    return { g, muatan: [p, m] }
  }
  const helai = () => {
    const g = new THREE.Group()
    const m = tanda(1, [-0.9, -0.1, 0.7].map((y) => [0.02, y, 0.26]))
    g.add(gambar([[pipa([v3(0.1, 1.8), v3(-0.1, 0.8), v3(0.1, -0.2), v3(0, -1.5)], 0.17, 40, 12), '#5b4237']]), m)
    return { g, muatan: [m] }
  }
  const sisir = () => {
    const g = new THREE.Group()
    const m = tanda(-1, [-0.9, -0.3, 0.3, 0.9].map((y) => [-0.26, y, 0.24]))
    g.add(gambar([[balok(0.5, 3, 0.26, -0.26, 0, 0, 0.1), '#5fb0e8'], ...Array.from({ length: 13 }, (_, i): Bagian => [balok(0.72, 0.1, 0.16, 0.3, -1.32 + i * 0.22, 0, 0.04), '#5fb0e8'])]), m)
    return { g, muatan: [m] }
  }
  const kertas = () => {
    const g = new THREE.Group()
    const isi = Array.from({ length: 7 }, (_, i): Bagian => [balok(0.5, 0.36, 0.05, 0, 0, 0, 0.02).rotateZ(acak(i) * 3).rotateY(0.3).translate(-0.3 + (i % 3) * 0.42, -0.9 + i * 0.32, (i % 2) * 0.2), i % 2 ? '#ffffff' : '#fff1c9'])
    const [p, m] = [tanda(1, [[-0.5, -0.5, 0.34], [-0.4, 0.5, 0.34]], 0.14), tanda(-1, [[0.45, -0.1, 0.34], [0.5, 0.9, 0.34]], 0.14)]
    g.add(gambar(isi), p, m)
    return { g, muatan: [p, m] }
  }
  const KASUS = [
    { isi: [balon(), balon()], nama: ['Balon digosok', 'Balon digosok'] },
    { isi: [kepala(), balon()], nama: ['Rambut', 'Balon'] },
    { isi: [balon(), dinding()], nama: ['Balon negatif', 'Dinding netral'] },
    { isi: [helai(), helai()], nama: ['Helai rambut', 'Helai rambut'] },
    { isi: [sisir(), kertas()], nama: ['Sisir bermuatan', 'Kertas netral'] },
  ]
  /** Benda yang berat atau tertanam tidak ikut bergerak. */
  const DIAM = [[0, 0], [1, 0], [0, 1], [0, 0], [1, 0]]
  for (const k of KASUS) for (const b of k.isi) grup.add(b.g)
  const panah = [buatPanah(KUNING, 0.13), buatPanah(KUNING, 0.13)]
  grup.add(...panah.map((x) => x.grup))
  const arah = v3(1, 0)
  return {
    grup,
    /** `n`: pasangan ke berapa. `u`: sejauh mana jawabannya sudah diperagakan. */
    detak(n: number, u: number, waktu: number) {
      const tolak = TANDA[n].aksi === 'tolak'
      const s = lunak(clamp(u * 1.6 - 0.15, 0, 1))
      KASUS.forEach((k, i) => k.isi.forEach((b) => (b.g.visible = i === n)))
      KASUS[n].isi.forEach(({ g, muatan }, i) => {
        const sisi = i ? 1 : -1
        const gerak = DIAM[n][i] ? 0 : tolak ? 0.95 * s : -(DIAM[n][1 - i] ? 1.05 : 0.5) * s
        g.position.set(sisi * (1.75 + gerak), alat.still ? 0 : Math.sin(waktu * 1.5 + i * 2) * 0.05, 0)
        for (const m of muatan) {
          m.visible = u > 0.02
          m.scale.setScalar(Math.max(0.001, Math.min(1, u * 6)))
        }
        const sempit = !tolak
        panah[i].atur(v3(sisi * (sempit ? 1.75 + gerak + 0.5 : 1.75 + gerak + 0.2), 2.15, 0.6), arah.set(tolak ? sisi : -sisi, 0, 0), u > 0.05 ? 1.15 * Math.min(1, u * 5) : 0)
      })
    },
    label: (x: number, n: number): Label[] => KASUS[n].nama.map((teks, i): Label => ({ teks, di: v3(x + (i ? 1.75 : -1.75), -2.15, 0.6), ke: [0, 26], jenis: 'judul' })),
  }
}

const [GOSOK, GELAS, BOLA, PASANGAN] = [0, 22, 44, 66]
const KOTAK: Record<number, Kotak> = { [GOSOK]: [8.4, 7.2, 0.35, -0.55], [GELAS]: [9.2, 6.8, GELAS, 0], [BOLA]: [8.8, 6.9, BOLA, 0], [PASANGAN]: [8.3, 5.5, PASANGAN, -0.05] }
/** Batangnya mendekat dulu, lalu elektron mengalir selama ditahan, lalu batangnya dijauhkan. */
const [DEKAT, HABIS] = [1, 2.15]

export function ruangBengkel(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [gosok, kaca, induksi, pasangan] = [buatGosok(), buatKaca(), buatAdegan('muatan'), buatPasangan(alat)]
  kaca.grup.position.x = GELAS
  induksi.grup.position.x = BOLA
  pasangan.grup.position.x = PASANGAN
  const geser = (p: THREE.Vector3) => p.clone().setX(p.x + GELAS)
  const elektron = RUMAH_E.map((r) => ({ m: bungkus(buatElektron()), rumah: geser(r) }))
  const seret = buatSeret(alat, elektron, 0.6, () => [{ id: 0, di: geser(TERIMA) }], () => void alat.tindak('elektron'))
  grup.add(gosok.grup, kaca.grup, induksi.grup, pasangan.grup, ...elektron.map((e) => e.m))
  const panggung = buatPanggung(alat, KOTAK, GOSOK)
  let [u, lihat, lepas, pindah, t, alir] = [0, 0, 0, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  const menggosok = () => langkah === 'gosok' && !tunggu
  const balon = buatAyunan(alat, 'x', LUAS, (jauh) => {
    if (!menggosok()) return
    u = Math.min(1, u + jauh / JAUH)
    if (u >= 1) alat.tindak('gosok')
  })

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('bengkel'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? TANDA.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      pindah = ke > 1 ? ELEKTRON : ke === 1 ? sudah : 0
      if (mulai && ke === 1) for (let i = 0; i < sudah; i++) Object.assign(seret.isi[i], { habis: true })
      if ((l?.id ?? 'usai') === langkah) return
      if (!mulai) tunggu = { gosok: 2.2, elektron: 1.1, induksi: 1.9 }[langkah] ?? 0
      langkah = l?.id ?? 'usai'
      if (ke > 0) u = 1
      if (ke > 2) alir = 1
      if (mulai) [lihat, lepas, t] = [u, ke > 0 ? 1 : 0, ke > 2 ? 3 : 0]
      panggung.ke(ke > 2 ? PASANGAN : ke > 1 ? BOLA : ke > 0 ? GELAS : GOSOK)
      balon.lepas()
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.6) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const w = alat.still ? 0 : waktu

      balon.sendiri(nyata, menggosok() && (oto || dorong > 0))
      lihat = alat.still ? u : damp(lihat, u, 9, nyata)
      lepas = alat.still ? Number(u >= 1) : damp(lepas, u >= 1 ? 1 : 0, 3.4, nyata)
      gosok.grup.visible = panggung.tampak(GOSOK)
      if (gosok.grup.visible) gosok.detak(balon.kini, u >= 1 ? 1 : lihat, lepas, w)

      kaca.grup.visible = panggung.tampak(GELAS)
      if (langkah === 'elektron' && !panggung.pindah()) seret.detak(nyata, waktu)
      elektron.forEach(({ m }, i) => (m.visible = kaca.grup.visible && !seret.isi[i].habis && pindah < ELEKTRON))
      if (kaca.grup.visible) kaca.detak(pindah)

      induksi.grup.visible = panggung.tampak(BOLA)
      if (induksi.grup.visible) {
        const tuju = langkah === 'induksi' ? (panggung.kini === BOLA ? DEKAT + 0.12 + alir * (HABIS - DEKAT - 0.12) : 0) : 3
        t = alat.still ? tuju : tuju > t ? Math.min(tuju, t + nyata * 1.1) : damp(t, tuju, 5, nyata)
        taruhAdegan(alat, induksi, { lihat: 'induksi', t }, nyata, waktu)
      }

      pasangan.grup.visible = panggung.tampak(PASANGAN)
      const ke = jawab ? jawab.ke : Math.min(hitung, TANDA.length - 1)
      if (pasangan.grup.visible) {
        pasangan.detak(ke, jawab ? jawab.u : hitung >= TANDA.length ? 1 : 0, w)
        pasangan.grup.position.x = PASANGAN + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      if (panggung.bergeser()) ruang.label = []
      else if (panggung.kini === GOSOK) ruang.label = gosok.label(lepas, u)
      else if (panggung.kini === GELAS) ruang.label = [...kaca.label(pindah, GELAS), ...(seret.pegang ? [{ teks: 'Lepaskan di sini', di: geser(TERIMA), ke: [0, 90] as [number, number] }] : [])]
      else if (panggung.kini === BOLA) ruang.label = geserLabel(induksi.label, BOLA)
      else ruang.label = pasangan.label(PASANGAN, ke)
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu || panggung.pindah()) return null
        if (langkah === 'elektron') return seret.bidik()
        return menggosok() ? { di: gosok.pusat(balon.kini), r: 1.05, kena: balon.dipegang } : null
      },
      tekan(p) {
        if (langkah === 'elektron') seret.tekan(p)
        else if (menggosok()) ((oto = false), balon.tekan(p))
      },
      gerak(p) {
        seret.gerak(p)
        balon.gerak(p)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        balon.lepas()
      },
      // Elektron yang sudah sampai di tanah tidak kembali walaupun tangannya dilepas.
      alirkan: (x) => void (langkah === 'induksi' && (alir = Math.max(alir, x))),
      bantu() {
        if (langkah === 'elektron') seret.bantu()
        else oto = menggosok()
      },
      maju: () => u,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const LATIH = 5
export function latihanBengkel(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [gosok, kaca, induksi, pasangan] = [buatGosok(), buatKaca(), buatAdegan('muatan'), buatPasangan(alat)]
  let [tempuh, terisi, alir] = [0, 0, 0]
  const elektron = bungkus(buatElektron())
  const seret = buatSeret(alat, [{ m: elektron, rumah: RUMAH_E[1] }], 0.6, () => [{ id: 0, di: TERIMA }], () => {
    terisi = 1
    latihan.beres()
  })
  const balon = buatAyunan(alat, 'x', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= LATIH) latihan.beres()
  })
  grup.add(gosok.grup, kaca.grup, induksi.grup, pasangan.grup, elektron)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.2, 7.2, 0.1, -0.35],
    ganti() {
      ;[tempuh, terisi, alir] = [0, 0, 0]
      seret.ulang()
      balon.lepas()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      gosok.grup.visible = p === 'kepal'
      kaca.grup.visible = p === 'cubit'
      induksi.grup.visible = p === 'telapak'
      pasangan.grup.visible = p === 'tunjuk' || p === 'dua'
      elektron.visible = p === 'cubit' && !seret.isi[0].habis
      if (p === 'kepal') {
        // Baru latihan, jadi hanya tiga elektron yang berpindah.
        const s = clamp(tempuh / LATIH, 0, 1) * 0.38
        gosok.detak(balon.kini, s, 0, w)
        return gosok.label(0, s)
      }
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        kaca.detak(terisi)
        return kaca.label(terisi, 0)
      }
      if (p === 'telapak') {
        alir = Math.max(alir, u)
        taruhAdegan(alat, induksi, { lihat: 'induksi', t: DEKAT + 0.12 + alir * (HABIS - DEKAT - 0.12) }, nyata, waktu)
        return induksi.label
      }
      if (!pasangan.grup.visible) return []
      const n = p === 'dua' ? 1 : 0
      pasangan.detak(n, u, w)
      return pasangan.label(0, n)
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: gosok.pusat(balon.kini), r: 1.05, kena: balon.dipegang }),
        tekan: balon.tekan,
        gerak: balon.gerak,
        lepas: balon.lepas,
        maju: () => clamp(tempuh / LATIH, 0, 1),
        bantu() {
          tempuh = LATIH
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
