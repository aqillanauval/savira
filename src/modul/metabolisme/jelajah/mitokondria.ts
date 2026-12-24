import * as THREE from 'three'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatLatihan, buatPanggung, buatPutar, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { naik } from '../../sintesis-protein/benda.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { buatAtp, buatFosfat, oksigen } from '../../transpor-membran/benda.ts'
import { buatRoda, papan } from '../adegan.ts'
import { buatKarbon, buatMitokondria, buatTruk, cincin, taruh, zigzag } from '../benda.ts'
import { KEJADIAN, PUTARAN, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const SISI = [-1, 1]
const FADH = ['FAD', 'FADH₂', '#8fd46a'] as const

// ================================================================ Sitosol, dan pintu ke matriks
const PINTU = v3(0, -0.64, 0.2)
const RUMAH = SISI.map((s) => v3(s * 1.5, 0.75, 0.2))
const S = 0.74
const URUT = [0, 1, 2, 3]

function buatSitosol() {
  const grup = new THREE.Group()
  grup.add(
    papan(9.4, 4.1, 0, 1.75, '#ffdcc2', -1.3),
    papan(9.4, 2.7, 0, -2.35, '#fff0cf', -1.3),
    gambar(
      SISI.flatMap((s): Bagian[] => [
        [pipa([v3(s * 4.45, -0.28), v3(s * 2.8, -0.28), v3(s * 0.95, -0.28)], 0.13, 20, 10), '#e8683f'],
        [pipa([v3(s * 4.45, -1), v3(s * 2.8, -1), v3(s * 0.95, -1)], 0.13, 20, 10), '#c9412c'],
        [bola(0.42, s * 0.98, -0.64, 0, 0.74, 1.45, 1), '#a58af0'],
      ]),
    ),
  )
  const karbon = buatKarbon(6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], 0.23)
  const lama = URUT.slice(2).map((i) => ({ atp: buatAtp(), di: v3(-3.05, 2.75 - (i - 2) * 0.7, 0.2) }))
  const baru = URUT.map((i) => ({ atp: buatAtp(), di: v3(3.05, 2.8 - i * 0.68, 0.2) }))
  const fosfat = URUT.map(() => buatFosfat(0.18 * S))
  const truk = [...SISI.map((_, i) => ({ t: buatTruk(), di: v3(-2.95, 0.95 - i * 0.72, 0.2) })), ...SISI.map((s) => ({ t: buatTruk(), di: v3(s * 3.1, -2.85, 0.2) }))]
  for (const x of [...lama, ...baru]) {
    x.atp.grup.scale.setScalar(S)
    x.atp.grup.position.copy(x.di)
    grup.add(x.atp.grup)
  }
  for (const x of truk) {
    x.t.grup.scale.setScalar(0.84)
    x.t.grup.position.copy(x.di)
    grup.add(x.t.grup)
  }
  grup.add(karbon.grup, ...fosfat)
  const [a, b, c, p, q] = [v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0)]
  /** Tempat fosfat ke-i di tubuh ATP. */
  const ujung = (hasil: THREE.Vector3, di: THREE.Vector3) => hasil.set(di.x - 0.51 * S, di.y, di.z)
  return {
    grup,
    karbon,
    /** `u`: glikolisisnya. `pusat`: letak tiap piruvat. `ox`: sejauh mana tiap piruvat sudah menjadi asetil-KoA. */
    detak(u: number, pusat: THREE.Vector3[], ox: number[], waktu: number) {
      const pisah = naik(u, 0.34, 0.62)
      for (let i = 0; i < 6; i++) {
        const k = i < 3 ? 0 : 1
        const s = SISI[k]
        const lepas = i === 2 || i === 3
        cincin(a, 0, 1.85, i + 2, 0.56)
        zigzag(b, pusat[k].x, pusat[k].y, i % 3, 3, 0.46).setZ(pusat[k].z)
        if (lepas) c.set(s * 2.4, -1.65 + Math.sin(waktu * 1.4 + i) * 0.05, 0.2)
        else zigzag(c, s * 1.15, -2.6, k ? (i % 3) - 1 : i % 3, 2, 0.46)
        karbon.di[i].copy(a).lerp(b, pisah).lerp(c, lunak(ox[k]))
        karbon.di[i].y += Math.sin(waktu * 1.4 + k * 1.5) * 0.04
      }
      karbon.segarkan(
        (k) => (k === 2 || k === 5 ? 1 - naik(u, 0.34, 0.46) : k === 1 ? 1 - naik(ox[0], 0.2, 0.45) : k === 3 ? 1 - naik(ox[1], 0.2, 0.45) : 1),
        (i) => (i === 2 ? naik(ox[0], 0.35, 0.8) : i === 3 ? naik(ox[1], 0.35, 0.8) : 0),
      )
      // Dua fosfat datang dari ATP yang dibayar, dua lagi dari sitosol. Keempatnya pindah ke ADP.
      fosfat.forEach((f, i) => {
        const inap = karbon.di[[0, 5, 1, 4][i]]
        q.copy(inap).add(b.set(i % 2 ? 0.1 : -0.1, 0.42, 0.1))
        if (i < 2) ujung(p, lama[i].di)
        else p.set(i === 2 ? -0.9 : 0.9, 3.4, 0.3)
        const [datang, pergi] = [i < 2 ? naik(u, 0.06, 0.3) : naik(u, 0.42, 0.62), naik(u, 0.72 + i * 0.03, 0.88 + i * 0.03)]
        p.lerp(q, datang).lerp(ujung(q, baru[i].di), pergi)
        f.position.copy(p)
        f.visible = u > 0.02 && pergi < 0.98 && (i < 2 || datang > 0.02)
        baru[i].atp.akhir.visible = pergi >= 0.98
      })
      for (const x of lama) x.atp.akhir.visible = u <= 0.02
      truk.forEach((x, i) => x.t.isi(i < 2 ? naik(u, 0.5, 0.8) : naik(ox[i - 2], 0.4, 0.9)))
    },
  }
}

// ================================================================ Roda siklus Krebs
const [PUSAT, JARI] = [v3(0, -0.2, 0), 1.6]
const LANGKAH_RANTAI = 0.29
function buatKrebs() {
  const grup = new THREE.Group()
  const roda = buatRoda(JARI)
  roda.position.copy(PUSAT).setZ(-0.25)
  // Karbon 0 sampai 3 tinggal di rodanya. Tiap putaran, dua karbon asetil-KoA menumpang lalu lepas.
  const karbon = buatKarbon(8, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [6, 7]], 0.23)
  const nadh = Array.from({ length: PUTARAN * 3 }, (_, i) => {
    const t = buatTruk()
    t.grup.scale.setScalar(0.82)
    t.grup.position.set(-3.2, 2.3 - i * 0.86, 0.2)
    return t
  })
  const fadh = Array.from({ length: PUTARAN }, (_, i) => {
    const t = buatTruk(...FADH)
    t.grup.scale.setScalar(0.82)
    t.grup.position.set(3.2, 1.55 - i * 0.86, 0.2)
    return t
  })
  const atp = Array.from({ length: PUTARAN }, (_, i) => {
    const x = buatAtp()
    x.grup.scale.setScalar(S)
    x.grup.position.set(3.1, -0.55 - i * 0.78, 0.2)
    return x
  })
  grup.add(papan(8.7, 7.3, 0, -0.2, '#fff0cf', -1.3), roda, karbon.grup, ...[...nadh, ...fadh, ...atp].map((x) => x.grup))
  const [p, q] = [v3(0, 0), v3(0, 0)]
  const tunggu = [[v3(0.35, 2.75), v3(0.8, 2.6)], [v3(-1.35, 2.75), v3(-0.9, 2.6)]]
  const di = (hasil: THREE.Vector3, j: number, putar: number) => {
    const a = Math.PI / 2 + (3 - j) * LANGKAH_RANTAI - putar * Math.PI * 2
    return hasil.set(PUSAT.x + Math.cos(a) * JARI, PUSAT.y + Math.sin(a) * JARI, 0.15)
  }
  return {
    grup,
    karbon,
    /** `putar`: banyaknya putaran yang sudah ditempuh. */
    detak(putar: number, waktu: number) {
      roda.rotation.z = -putar * Math.PI * 2
      const f = Array.from({ length: PUTARAN }, (_, k) => clamp(putar - k, 0, 1))
      for (let i = 0; i < 8; i++) {
        if (i < 4) {
          di(karbon.di[i], i, putar)
          continue
        }
        const [k, m] = [i < 6 ? 0 : 1, i % 2]
        const mulai = m ? 0.36 : 0.52
        p.copy(tunggu[k][m]).lerp(di(q, 4 + m, putar), naik(f[k], 0, 0.14))
        q.set((k * 2 + 1 - m - 1.5) * 1.25, -3.1 + Math.sin(waktu * 1.4 + i) * 0.05, 0.2)
        karbon.di[i].copy(p).lerp(q, naik(f[k], mulai, mulai + 0.2))
      }
      karbon.segarkan(
        (b) => {
          if (b < 3) return 1
          const u = f[b < 5 ? 0 : 1]
          return b % 2 ? naik(u, 0.08, 0.16) * (1 - naik(u, 0.5, 0.56)) : 1 - naik(u, 0.34, 0.4)
        },
        (i) => (i < 4 ? 0 : naik(f[i < 6 ? 0 : 1], (i % 2 ? 0.36 : 0.52) + 0.05, (i % 2 ? 0.36 : 0.52) + 0.18)),
      )
      nadh.forEach((t, i) => t.isi(naik(f[Math.floor(i / 3)], 0.3 + (i % 3) * 0.25, 0.42 + (i % 3) * 0.25)))
      fadh.forEach((t, k) => t.isi(naik(f[k], 0.68, 0.8)))
      atp.forEach((t, k) => (t.akhir.visible = f[k] > 0.62))
    },
    label(x: number, putar: number): Label[] {
      const f = putar >= PUTARAN ? 1 : putar % 1
      const [penuh, ke] = [Math.floor(Math.min(putar, PUTARAN - 1e-6)), (a: number) => Number(f > a)]
      const n = putar >= PUTARAN ? 1 : 0
      return [
        { teks: `${f < 0.12 ? 4 : f < 0.45 ? 6 : f < 0.62 ? 5 : 4} karbon`, di: PUSAT.clone().setX(x), ke: [0, 0], jenis: 'judul' },
        { teks: `${n ? 6 : penuh * 3 + ke(0.36) + ke(0.61) + ke(0.86)} NADH`, di: v3(x - 3.2, 2.62, 0.2), ke: [0, -26] },
        { teks: `${n ? 2 : penuh + ke(0.74)} FADH₂`, di: v3(x + 3.2, 1.9, 0.2), ke: [0, -30] },
        { teks: `${n ? 2 : penuh + ke(0.62)} ATP`, di: v3(x + 3.1, -1.5, 0.2), ke: [0, 34] },
        { teks: `${n ? 4 : penuh * 2 + ke(0.5) + ke(0.66)} CO₂`, di: v3(x + 2.4, -3.1, 0.2), ke: [46, 0] },
      ]
    },
  }
}

// ================================================================ Dua jalur piruvat
const [DENGAN, TANPA] = [30, 2]
function buatJalur(alat: Alat) {
  const grup = new THREE.Group()
  const [kiri, kanan] = [new THREE.Group(), new THREE.Group()]
  const mito = buatMitokondria()
  mito.grup.scale.setScalar(0.5)
  mito.grup.position.set(0, 0.45, -0.2)
  const o2 = oksigen(1.2)
  const truk = buatTruk()
  truk.grup.position.set(0, 1.05, 0)
  const laktat = buatKarbon(3, [[0, 1], [1, 2]], 0.22)
  const butir = [DENGAN, TANPA].map((n) => buatBanyak([[new THREE.SphereGeometry(0.12, 14, 10), KUNING]], n))
  kiri.add(mito.grup, o2, butir[0])
  kanan.add(truk.grup, laktat.grup, butir[1])
  kiri.position.x = -2.15
  kanan.position.x = 2.15
  const piruvat = buatKarbon(3, [[0, 1], [1, 2]], 0.23)
  grup.add(papan(4, 5.3, -2.15, -0.5, '#ffe3c9', -1.3), papan(4, 5.3, 2.15, -0.5, '#ffd0cf', -1.3), kiri, kanan, piruvat.grup)
  const [p, q] = [v3(0, 0), v3(0, 0)]
  return {
    grup,
    detak(siapa: string, u: number, goyang: number, waktu: number) {
      const w = alat.still ? 0 : waktu
      const [pergi, hasil] = [lunak(clamp(u * 2.6, 0, 1)), clamp(u * 2.6 - 1, 0, 1)]
      const s = siapa === 'oksigen' ? -1 : siapa ? 1 : 0
      for (let j = 0; j < 3; j++) {
        zigzag(piruvat.di[j], s * 2.15 * pergi, lerp(2.72, s < 0 ? 0.45 : 0.1, pergi) + Math.sin(w * 1.6) * 0.05, j, 3, 0.44).z = 0.5
        zigzag(laktat.di[j], 0, -0.05, j, 3, 0.46)
      }
      piruvat.segarkan(() => 1, undefined, () => (s && pergi > 0.98 ? 0 : 1 - pergi * 0.35))
      laktat.segarkan(() => 1, undefined, () => (s > 0 ? hasil : 0.001))
      o2.position.set(lerp(-1.35, -0.5, s < 0 ? pergi : 0), 1.72 - (s < 0 ? pergi * 0.95 : 0) + Math.sin(w * 1.3) * 0.06, 0.3)
      o2.scale.setScalar(1.2 * (s < 0 ? Math.max(0.01, 1 - hasil) : 1))
      truk.isi(s > 0 ? 1 - hasil : 1)
      butir.forEach((m, k) => {
        const aktif = k === (s < 0 ? 0 : 1) && s !== 0
        for (let i = 0; i < m.count; i++) {
          p.set(k ? (i - 0.5) * 0.34 : ((i % 10) - 4.5) * 0.34, -1.1 - Math.floor(i / 10) * 0.36, 0.2)
          taruh(m, i, q.copy(p), aktif ? clamp(hasil * 1.8 - (i / m.count) * 0.8, 0, 1) : 0)
        }
      })
      for (const [g, k] of [[kiri, -1], [kanan, 1]] as const) g.rotation.z = alat.still ? 0 : Math.sin(goyang * 26 + k) * goyang * 0.05
    },
    label(x: number, siapa: string, u: number): Label[] {
      const label: Label[] = [
        { teks: 'Pakai oksigen', di: v3(x - 2.15, -3.05), ke: [0, 0], jenis: 'judul' },
        { teks: 'Fermentasi', di: v3(x + 2.15, -3.05), ke: [0, 0], jenis: 'judul' },
      ]
      if (u < 0.1) label.push({ teks: 'Piruvat', di: v3(x + 0.4, 2.8, 0.4), ke: [66, -8] })
      if (u > 0.5) label.push(siapa === 'oksigen' ? { teks: 'Sekitar 30 ATP', di: v3(x - 2.15, -1.9, 0.3), ke: [0, 26] } : { teks: '2 ATP', di: v3(x + 2.15, -1.2, 0.3), ke: [0, 36] })
      return label
    },
  }
}

// ================================================================ Ruangnya
const [SITOSOL, RODA, JALUR] = [0, 22, 44]
const KOTAK: Record<number, Kotak> = { [SITOSOL]: [8.7, 7.3, 0, -0.1], [RODA]: [8.5, 7.5, RODA, -0.25], [JALUR]: [8.5, 6.7, JALUR, 0] }

export function ruangMitokondria(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [sitosol, krebs, jalur] = [buatSitosol(), buatKrebs(), buatJalur(alat)]
  krebs.grup.position.x = RODA
  jalur.grup.position.x = JALUR
  const pusat = RUMAH.map((p) => p.clone())
  const ox = [0, 0]
  const masuk = [false, false]
  let [belah, belahTuju, putar, putarTuju, tunggu, goyang, dorong, hitung] = [0, 0, 0, 0, 0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  // Atomnya digambar oleh panggungnya. Yang diseret hanya titik kosong yang diikuti karbonnya.
  const antar = buatSeret(alat, RUMAH.map((p) => ({ m: new THREE.Object3D(), rumah: p })), 0.62, () => [{ id: 0, di: PINTU }], (i) => {
    masuk[i] = true
    alat.tindak('masuk')
  })
  const engkol = buatPutar(alat, () => PUSAT.clone().setX(RODA))
  grup.add(sitosol.grup, krebs.grup, jalur.grup)
  const panggung = buatPanggung(alat, KOTAK, SITOSOL)
  const memutar = () => langkah === 'putar' && !tunggu && !panggung.pindah() && putarTuju < PUTARAN

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('mitokondria'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? KEJADIAN.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      if (mulai) {
        const n = ke > 1 ? 2 : ke === 1 ? sudah : 0
        for (let i = 0; i < n; i++) (masuk[i] = true), (ox[i] = 1), Object.assign(antar.isi[i], { habis: true })
      }
      if (l?.id === langkah) return
      if (!mulai) tunggu = { belah: 1, masuk: 2, putar: 1.6 }[langkah] ?? 0
      langkah = l?.id ?? ''
      if (ke > 0) belahTuju = 1
      if (ke > 2) putarTuju = PUTARAN
      if (mulai) [belah, putar] = [belahTuju, putarTuju]
      panggung.ke(ke > 2 ? JALUR : ke > 1 ? RODA : SITOSOL)
      engkol.lepas()
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.8) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))

      sitosol.grup.visible = panggung.tampak(SITOSOL)
      if (langkah === 'masuk') antar.detak(nyata, waktu)
      belah = kejar(belah, belahTuju, 8)
      pusat.forEach((p, i) => {
        if (!masuk[i]) p.copy(antar.isi[i].m.position)
        else {
          p.copy(PINTU)
          ox[i] = Math.min(1, ox[i] + nyata / 1.6)
        }
      })
      if (sitosol.grup.visible) sitosol.detak(belah, pusat, ox, waktu)

      if (memutar() && (oto || dorong > 0) && !engkol.dipegang()) putarTuju = Math.min(PUTARAN, putarTuju + nyata * 0.42)
      putar = kejar(putar, putarTuju, 12)
      if (putarTuju >= PUTARAN && PUTARAN - putar < 0.01) {
        putar = PUTARAN
        if (langkah === 'putar') alat.tindak('putar')
      }
      krebs.grup.visible = panggung.tampak(RODA)
      if (krebs.grup.visible) krebs.detak(putar, waktu)

      jalur.grup.visible = panggung.tampak(JALUR)
      const siapa = jawab ? KEJADIAN[jawab.ke].aksi : ''
      if (jalur.grup.visible) jalur.detak(siapa, jawab ? jawab.u : 0, langkah === 'kejadian' ? goyang : 0, waktu)

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === JALUR) label.push(...jalur.label(JALUR, siapa, jawab ? jawab.u : 0))
      else if (panggung.kini === RODA) label.push(...krebs.label(RODA, putar))
      else {
        label.push({ teks: 'Sitosol', di: v3(0, 3.2), ke: [0, 0], jenis: 'judul' }, { teks: 'Matriks', di: v3(0, -3.4), ke: [0, 0], jenis: 'judul' })
        const { di } = sitosol.karbon
        if (langkah === 'belah' || (langkah === 'masuk' && tunggu)) {
          if (belah < 0.4) label.push({ teks: 'Glukosa, 6 karbon', di: v3(0, 1.2, 0.2), ke: [0, 46] }, { teks: '2 ATP', di: v3(-2.45, 2.4, 0.3), ke: [58, 0] })
          else label.push({ teks: 'Piruvat', di: di[1].clone(), ke: [20, 44] }, { teks: 'Piruvat', di: di[4].clone(), ke: [-10, 44] }, { teks: '2 NADH', di: v3(-2.95, 1.2, 0.3), ke: [0, -26] })
          if (belah > 0.9) label.push({ teks: '4 ATP', di: v3(2.55, 1.6, 0.3), ke: [-56, 0] })
        } else if (antar.pegang) label.push({ teks: 'Lepaskan di pintu', di: PINTU.clone(), ke: [0, 60] })
        else {
          const sisa = masuk.indexOf(false)
          if (sisa >= 0) label.push({ teks: 'Pintu', di: v3(1.1, -0.64, 0.4), ke: [76, 0] }, { teks: 'Piruvat, 3 karbon', di: di[sisa ? 4 : 1].clone(), ke: [sisa ? -20 : 20, -46] })
          if (ox[0] > 0.7 || ox[1] > 0.7) {
            const k = ox[1] > 0.7 ? 1 : 0
            label.push({ teks: 'Asetil-KoA', di: di[k ? 4 : 1].clone(), ke: [k ? -14 : 14, -36] }, { teks: 'CO₂', di: di[k ? 3 : 2].clone(), ke: [k ? 46 : -46, 6] })
          }
        }
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu) return null
        if (langkah === 'masuk') return antar.bidik()
        return memutar() ? { di: PUSAT.clone().setX(RODA), r: JARI * 1.05, kena: engkol.dipegang() } : null
      },
      tekan(p) {
        if (tunggu) return
        if (langkah === 'masuk') antar.tekan(p)
        else if (memutar()) ((oto = false), engkol.tekan(p))
      },
      gerak(p) {
        antar.gerak(p)
        const d = engkol.gerak(p)
        // Siklusnya hanya berjalan ke satu arah. Putaran balik tidak mengubah apa pun.
        if (d > 0 && memutar()) putarTuju = Math.min(PUTARAN, putarTuju + d)
      },
      lepas(p, ketuk) {
        antar.lepas(p, ketuk)
        engkol.lepas()
      },
      alirkan: (u) => void (langkah === 'belah' && (belahTuju = u)),
      bantu() {
        if (tunggu) return
        if (langkah === 'masuk') antar.bantu()
        else oto = memutar()
      },
      maju: () => putarTuju / PUTARAN,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
export function latihanMitokondria(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [sitosol, krebs, jalur] = [buatSitosol(), buatKrebs(), buatJalur(alat)]
  const pusat = RUMAH.map((p) => p.clone())
  const SEPUTAR = 0.8
  let [putar, lihat] = [0, 0]
  const seret = buatSeret(alat, [{ m: new THREE.Object3D(), rumah: RUMAH[0] }], 0.62, () => [{ id: 0, di: PINTU }], () => latihan.beres())
  const engkol = buatPutar(alat, () => PUSAT)
  grup.add(sitosol.grup, krebs.grup, jalur.grup)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [8.7, 7.5, 0, -0.15],
    ganti() {
      ;[putar, lihat] = [0, 0]
      seret.ulang()
      engkol.lepas()
    },
    detak(p, u, nyata, waktu) {
      sitosol.grup.visible = p === 'dua' || p === 'cubit'
      krebs.grup.visible = p === 'kepal'
      jalur.grup.visible = !sitosol.grup.visible && !krebs.grup.visible
      if (krebs.grup.visible) {
        lihat = alat.still ? putar : damp(lihat, putar, 12, nyata)
        krebs.detak(lihat, waktu)
        return []
      }
      if (jalur.grup.visible) {
        const siapa = p === 'telapak' ? 'oksigen' : p === 'tunjuk' ? 'fermentasi' : ''
        jalur.detak(siapa, siapa ? u * 0.45 : 0, 0, waktu)
        return jalur.label(0, siapa, siapa ? u * 0.45 : 0)
      }
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        pusat[0].copy(seret.isi[0].m.position)
      } else pusat[0].copy(RUMAH[0])
      sitosol.detak(p === 'dua' ? u : 1, pusat, [0, 0], waktu)
      return p === 'dua' ? [{ teks: 'Glukosa', di: v3(0, 1.2, 0.2), ke: [0, 46] }] : [{ teks: 'Pintu', di: v3(1.1, -0.64, 0.4), ke: [76, 0] }, { teks: 'Piruvat', di: sitosol.karbon.di[1].clone(), ke: [20, -46] }]
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: PUSAT, r: JARI * 1.05, kena: engkol.dipegang() }),
        tekan: engkol.tekan,
        gerak(p) {
          putar += Math.max(0, engkol.gerak(p))
          if (putar >= SEPUTAR) latihan.beres()
        },
        lepas: engkol.lepas,
        maju: () => clamp(putar / SEPUTAR, 0, 1),
        bantu() {
          putar = SEPUTAR
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
