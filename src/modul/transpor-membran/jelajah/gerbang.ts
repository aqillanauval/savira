import * as THREE from 'three'
import { MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, v3 } from '../../../scenes/tinta.ts'
import { buatBanyak, buatKerumunanAir } from '../../bentuk-molekul/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { air, buatKanal, buatMembran, buatPembawa, glukosa, karbonDioksida, natrium, oksigen } from '../benda.ts'
import { acak } from '../adegan.ts'
import { JALUR, ruangIsi } from './aturan.ts'
import { buatLatihan, bungkus } from '../../jelajah/panggung.ts'

const { clamp, damp, lerp } = THREE.MathUtils
/** Letak protein kanal dan protein pembawanya. */
const [KIRI, KANAN] = [-2.75, 2.75]
/** Baris fosfolipid paling depan. */
const DEPAN = 0.6
const KANTONG = v3(KANAN, 0.42, 0.55)
const [OKSIGEN, ION, IRING] = [14, 10, 7]
/** Lama satu kali protein pembawa mengantar, dan lama peragaan satu jawaban, dalam detik. */
const [ANTAR, JAWAB] = [1.5, 2.6]

/** Membran dengan ketiga jalannya. Nilai di `s` adalah tujuannya, dan bendanya menyusul pelan-pelan. */
function buatGerbang(alat: Alat) {
  const grup = new THREE.Group()
  const membran = buatMembran(46, 4, [[KIRI, 0.8], [KANAN, 1.06]], 0.44)
  const kanal = buatKanal()
  kanal.grup.position.x = KIRI
  const pembawa = buatPembawa()
  pembawa.grup.position.x = KANAN
  const o2 = buatBanyak([[bola(0.2, -0.15), MERAH], [bola(0.2, 0.15), MERAH]], OKSIGEN)
  const ion = Array.from({ length: ION }, () => natrium(0.25))
  const manis = [0, 1, 2].map(() => glukosa(1.15))
  grup.add(membran.mesh, kanal.grup, pembawa.grup, o2, ...ion, ...manis)

  /** `sebar`, `kanal`: 0 sampai 1. `o2`, `ion`: terlihat atau tidak. `masuk`: glukosa yang sudah diantar. */
  const s = { sebar: 0, kanal: 0, o2: 1, ion: 1, masuk: 0 }
  const k = { sebar: 0, kanal: 0, o2: 1, ion: 1, antar: 0 }
  const [m, p, q, besar] = [new THREE.Matrix4(), v3(0, 0), new THREE.Quaternion(), v3(1, 1, 1)]
  const sumbu = v3(0.3, 0.5, 0.8).normalize()
  /** Yang sedang menembus lapisan lemaknya, supaya fosfolipidnya menyingkir. */
  let tembus: { x: number; y: number }[] = []
  const sibak = (x: number, z: number) => {
    let geser = 0
    for (const t of tembus) {
      const dx = x - t.x
      geser += Math.sign(dx || 1) * 0.2 * Math.exp(-dx * dx * 5 - (z - DEPAN) ** 2 * 2) * clamp(1.6 - Math.abs(t.y), 0, 1)
    }
    return geser
  }
  return {
    grup,
    s,
    kanal,
    pembawa,
    /** Titik tambahan yang sedang menembus, dari peragaan jawaban. */
    tamu: null as { x: number; y: number } | null,
    /** Glukosa yang sudah menempel tetapi belum lepas di dalam. */
    mengantar: () => k.antar < s.masuk - 0.01,
    detak(nyata: number, waktu: number) {
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))
      k.sebar = kejar(k.sebar, s.sebar, 7)
      k.kanal = kejar(k.kanal, s.kanal, 7)
      k.o2 = kejar(k.o2, s.o2, 6)
      k.ion = kejar(k.ion, s.ion, 6)
      k.antar = alat.still ? s.masuk : Math.min(s.masuk, k.antar + nyata / ANTAR)
      const ayun = alat.still ? 0 : 1

      tembus = this.tamu ? [this.tamu] : []
      for (let i = 0; i < OKSIGEN; i++) {
        // Separuhnya menyeberang, jadi kedua sisinya akhirnya sama banyak.
        const u = i % 2 ? 0 : lunak(clamp((k.sebar - (i / OKSIGEN) * 0.62) / 0.36, 0, 1))
        const kolom = ((i * 5) % OKSIGEN) / (OKSIGEN - 1) - 0.5
        const x = kolom * 2.9 + Math.sin(waktu * 0.9 + i * 2.1) * 0.16 * ayun
        const atas = 1.62 + acak(i) * 1.05
        const y = lerp(atas, -1.62 - acak(i + 40) * 1.05, u) + Math.cos(waktu * 0.8 + i * 1.3) * 0.13 * ayun
        const z = lerp((acak(i + 9) - 0.5) * 1.4, DEPAN + 0.12, Math.sin(u * Math.PI))
        if (u > 0.02 && u < 0.98) tembus.push({ x, y })
        o2.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromAxisAngle(sumbu, i * 1.9 + waktu * (0.5 + acak(i + 3)) * ayun), besar.setScalar(Math.max(0.001, k.o2))))
      }
      o2.instanceMatrix.needsUpdate = true

      kanal.buka(lunak(k.kanal * 3.4))
      ion.forEach((x, i) => {
        const u = i % 2 ? 0 : clamp((k.kanal - 0.24 - (i / ION) * 0.42) / 0.34, 0, 1)
        const rumah = [KIRI + (acak(i + 20) - 0.5) * 3.1, 1.75 + acak(i + 31) * 0.95]
        const akhir = [KIRI + (acak(i + 53) - 0.5) * 2.9, -1.8 - acak(i + 61) * 0.9]
        // Masuk ke mulut lorongnya dulu, lurus menembus, lalu menyebar lagi.
        const [a, b, c] = [lunak(clamp(u / 0.3, 0, 1)), clamp((u - 0.3) / 0.4, 0, 1), lunak(clamp((u - 0.7) / 0.3, 0, 1))]
        x.position.set(lerp(lerp(rumah[0], KIRI, a), akhir[0], c), lerp(lerp(rumah[1], 1.4, a) - b * 2.8, akhir[1], c), lerp(0.2, 0.3, a))
        if (u === 0 || u === 1) x.position.add(p.set(Math.sin(waktu * 0.7 + i * 2) * 0.1, Math.cos(waktu * 0.9 + i) * 0.1, 0).multiplyScalar(ayun))
        x.scale.setScalar(Math.max(0.001, k.ion))
        x.visible = k.ion > 0.02
      })

      // Glukosa menempel, proteinnya berbalik, lalu glukosanya lepas ke dalam sel.
      const ke = Math.min(Math.floor(k.antar), s.masuk - 1)
      const u = s.masuk ? k.antar - ke : 1
      if (!this.tamu || s.masuk < 3 || this.mengantar()) pembawa.balik(lerp(lerp(-1, 1, lunak(clamp(u / 0.4, 0, 1))), -1, lunak(clamp((u - 0.72) / 0.28, 0, 1))))
      manis.forEach((x, i) => {
        x.visible = i <= ke && s.masuk > 0
        const t = i < ke ? 1 : u
        const [a, b] = [lunak(clamp(t / 0.4, 0, 1)), lunak(clamp((t - 0.4) / 0.36, 0, 1))]
        x.position.set(lerp(KANAN, KANAN + (i - 1) * 0.85, b), lerp(lerp(KANTONG.y, -0.45, a), -2.05 - (i % 2) * 0.45, b), KANTONG.z)
        x.rotation.z = t * 2 + i
      })
      membran.ombak(waktu, sibak)
    },
  }
}
type Gerbang = ReturnType<typeof buatGerbang>

const RAK_GULA = [v3(0.55, 2.45, 0.9), v3(1.55, 2.75, 0.9), v3(3.75, 2.5, 0.9)]
const buatGulaSeret = (alat: Alat, n: number, pasang: () => void) => {
  const keping = RAK_GULA.slice(0, n).map((rumah) => ({ m: bungkus(glukosa(1.15)), rumah }))
  return { keping, seret: buatSeret(alat, keping, 0.45, () => [{ id: 0, di: KANTONG }], pasang) }
}
const SISI: Label[] = [
  { teks: 'Luar sel', di: v3(-4.2, 2.75), ke: [0, 0], jenis: 'judul' },
  { teks: 'Dalam sel', di: v3(-4.2, -2.75), ke: [0, 0], jenis: 'judul' },
]

/** Molekul yang jalannya ditebak, dan perjalanannya lewat jalan yang tepat. */
function buatTamu(alat: Alat, g: Gerbang) {
  const isi = { O2: oksigen(1.9), glukosa: glukosa(1.6), Na: natrium(0.42), air: air(1.9), CO2: karbonDioksida(1.7) }
  const NAMA = { O2: 'Oksigen, O₂', glukosa: 'Glukosa', Na: 'Ion natrium, Na⁺', air: 'Air, H₂O', CO2: 'Karbon dioksida, CO₂' }
  const iring = buatKerumunanAir(IRING)
  const grup = new THREE.Group()
  grup.add(...Object.values(isi), iring)
  const [m, p, q, besar] = [new THREE.Matrix4(), v3(0, 0), new THREE.Quaternion(), v3(1, 1, 1)]
  const PINTU = { langsung: 0, kanal: KIRI, pembawa: KANAN }
  const letak = (aksi: keyof typeof PINTU, u: number, di: THREE.Vector3) => {
    const x = PINTU[aksi]
    const [a, b, c] = [lunak(clamp(u / 0.34, 0, 1)), lunak(clamp((u - 0.34) / 0.36, 0, 1)), lunak(clamp((u - 0.7) / 0.3, 0, 1))]
    const atas = aksi === 'pembawa' ? KANTONG.y : 1.45
    const bawah = aksi === 'pembawa' ? -0.45 : -1.45
    return di.set(lerp(lerp(0, x, a), x * 0.72, c), lerp(lerp(lerp(2.25, atas, a), bawah, b), -2.3, c), aksi === 'langsung' ? DEPAN + 0.15 : 0.5)
  }
  let muncul = 0
  return {
    grup,
    nama: (i: number) => NAMA[JALUR[i].id],
    /** `i`: soal yang tampil, `u`: perjalanannya. */
    detak(i: number, u: number, goyang: number, nyata: number, waktu: number, tampil: boolean) {
      muncul = alat.still ? Number(tampil) : damp(muncul, tampil ? 1 : 0, 8, nyata)
      grup.visible = muncul > 0.02
      const x = JALUR[Math.min(i, JALUR.length - 1)]
      for (const [id, b] of Object.entries(isi)) b.visible = id === x.id
      const b = isi[x.id]
      letak(x.aksi, u, b.position)
      if (!u && !alat.still) b.position.y += Math.sin(waktu * 1.6) * 0.07
      if (!alat.still) b.position.x += Math.sin(goyang * 26) * goyang * 0.16
      b.rotation.z = x.id === 'Na' ? 0 : Math.sin(waktu * 0.8) * 0.2 + u * 4
      g.tamu = u > 0 && x.aksi === 'langsung' ? { x: 0, y: b.position.y } : null
      if (x.aksi === 'kanal' && u > 0) g.s.kanal = 0.24
      else if (tampil) g.s.kanal = 0
      if (x.aksi === 'pembawa' && u > 0) g.pembawa.balik(lerp(-1, 1, lunak(clamp((u - 0.34) / 0.36, 0, 1))))
      // Air lewat beramai-ramai.
      iring.visible = x.id === 'air' && u > 0
      for (let j = 0; j < IRING && iring.visible; j++) {
        const t = clamp(u * 1.5 - 0.08 - j * 0.06, 0, 1)
        letak('kanal', t, p)
        p.x += Math.sin(j * 2.3) * (t < 0.3 || t > 0.72 ? 0.7 : 0.08)
        p.y += Math.cos(j * 1.7) * (t < 0.3 || t > 0.72 ? 0.35 : 0)
        iring.setMatrixAt(j, m.compose(p, q.setFromAxisAngle(v3(0, 0, 1), j + u * 5), besar.setScalar(0.5)))
      }
      iring.instanceMatrix.needsUpdate = true
      return b.position
    },
    get muncul() {
      return muncul
    },
  }
}

// ================================================================ 2. Gerbang membran
export function ruangGerbang(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const g = buatGerbang(alat)
  const tamu = buatTamu(alat, g)
  const { keping, seret } = buatGulaSeret(alat, 3, () => {
    g.s.masuk++
    alat.tindak('pembawa')
  })
  grup.add(g.grup, tamu.grup, ...keping.map((x) => x.m))
  let langkah = ''
  let [hitung, tunggu, goyang] = [0, 0, 0]
  let jawab: { u: number; ke: number } | null = null
  let mulai = true
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('gerbang'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? JALUR.length : ke === 3 ? sudah : 0
      if (kini > hitung) jawab = { u: 0, ke: hitung }
      hitung = kini
      if (l?.id === langkah) return
      if (!mulai) tunggu = { sebar: 1.4, kanal: 1.4, pembawa: 0.6 }[langkah] ?? 0
      mulai = false
      langkah = l?.id ?? ''
      if (ke > 0) g.s.sebar = 1
      if (ke > 1) g.s.kanal = 1
      if (ke > 2) g.s.masuk = 3
    },
    detak(_dt, waktu, nyata) {
      if (!g.mengantar()) tunggu = Math.max(0, tunggu - nyata)
      goyang = Math.max(0, goyang - nyata * 2)
      if (jawab && (jawab.u += nyata / JAWAB) >= 1) jawab = null
      const menebak = (langkah === 'jalur' && !tunggu && !g.mengantar()) || !!jawab
      // Setiap langkah hanya menampilkan zat yang dibahas.
      g.s.o2 = menebak || (langkah === 'pembawa' && !tunggu) ? 0 : 1
      g.s.ion = menebak ? 0 : 1
      const nomor = jawab ? jawab.ke : hitung
      if (!menebak && !langkah) g.s.kanal = 1
      g.detak(nyata, waktu)
      const u = jawab ? (alat.still ? 0.99 : Math.max(0.001, jawab.u)) : 0
      const di = tamu.detak(nomor, u, goyang, nyata, waktu, menebak)
      const menyeret = langkah === 'pembawa' && !tunggu
      if (menyeret) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = menyeret && !seret.isi[i].habis))

      const label = [...SISI]
      if (!menebak || u > 0.3 || langkah === 'jalur') label.push({ teks: 'Protein kanal', di: v3(KIRI - 0.45, 0.9, 0.5), ke: [-82, -34] }, { teks: 'Protein pembawa', di: v3(KANAN + 0.7, 0.9, 0.5), ke: [70, -40] })
      if (menebak && nomor < JALUR.length) label.push({ teks: tamu.nama(nomor), di: di.clone().add(v3(0.35, 0.2)), ke: [94, u > 0.7 ? 20 : -26] })
      else if (langkah === 'sebar') label.push({ teks: g.s.sebar > 0.9 ? 'Sama banyak' : 'Oksigen', di: v3(0.6, 1.75, 0.5), ke: [80, -66] })
      else if (langkah === 'pembawa' && seret.pegang) label.push({ teks: 'Lepaskan di sini', di: KANTONG, ke: [-120, 10] })
      ruang.label = label
    },
    kerja: {
      kotak: [9.6, 6.6, 0, 0],
      bidik: () => (langkah === 'pembawa' && !tunggu ? seret.bidik() : null),
      tekan: (p) => langkah === 'pembawa' && !tunggu && seret.tekan(p),
      gerak: (p) => seret.gerak(p),
      lepas: (p, ketuk) => seret.lepas(p, ketuk),
      alirkan(u) {
        if (langkah === 'sebar') g.s.sebar = u
        if (langkah === 'kanal') g.s.kanal = u
      },
      bantu: () => langkah === 'pembawa' && !tunggu && seret.bantu(),
      sibuk: () => !!jawab || tunggu > 0 || (langkah === 'jalur' && g.mengantar()),
    },
  }
  return ruang
}

// ================================================================ Latihan
export function latihanGerbang(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const g = buatGerbang(alat)
  const { keping, seret } = buatGulaSeret(alat, 1, () => {
    g.s.masuk = 1
    latihan.beres()
  })
  grup.add(g.grup, ...keping.map((x) => x.m))
  const bawaan = glukosa(1.15)
  grup.add(bawaan)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.6, 6.6, 0, 0],
    ganti(p) {
      Object.assign(g.s, { sebar: 0, kanal: 0, masuk: 0, o2: p === 'telapak' || p === 'jempol' ? 1 : 0, ion: p === 'dua' || p === 'jempol' ? 1 : 0 })
      if (p === 'cubit') seret.ulang()
    },
    detak(p, u, nyata, waktu) {
      if (p === 'telapak' || p === 'jempol') g.s.sebar = u
      if (p === 'dua' || p === 'jempol') g.s.kanal = u
      g.detak(nyata, waktu)
      if (p === 'cubit') seret.detak(nyata, waktu)
      keping[0].m.visible = p === 'cubit' && !seret.isi[0].habis
      bawaan.visible = p === 'kepal'
      if (p === 'kepal') {
        g.pembawa.balik(lerp(-1, 1, lunak(clamp(u * 1.6, 0, 1))))
        bawaan.position.set(KANAN, lerp(lerp(2.2, KANTONG.y, lunak(clamp(u * 3, 0, 1))), -2, lunak(clamp(u * 2 - 1, 0, 1))), KANTONG.z)
      }
      const label = [...SISI]
      if (p === 'telapak') label.push({ teks: 'Lewat langsung', di: v3(0.4, 0.4, 0.7), ke: [96, -96] })
      if (p === 'dua') label.push({ teks: 'Protein kanal', di: v3(KIRI - 0.45, 0.9, 0.5), ke: [-82, -34] })
      if (p === 'kepal' || p === 'cubit') label.push({ teks: 'Protein pembawa', di: v3(KANAN + 0.7, 0.9, 0.5), ke: [70, -40] })
      return label
    },
    pegang: { cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: seret.bantu } },
  })
  return latihan.ruang
}
