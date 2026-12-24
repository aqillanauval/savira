import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { adeganOsmosis } from '../adegan.ts'
import { NASIB, NORMAL, kadar, nasib, volume } from '../hitung.ts'
import { LARUTAN, ruangIsi } from './aturan.ts'
import { buatLatihan, buatPanggung, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const BIRU_AIR = '#58b6f5'

// ================================================================ Kaca preparat dan keran garam
/** Penggeser pelajaran untuk kadar `c` persen. Kebalikan dari `kadar`. */
const geseran = (c: number) => clamp(1 + Math.log(Math.max(c, 0.01) / NORMAL) / Math.log(3), -2, 2.3)
/** Setengah panjang rel kenopnya. Ujung kirinya dijaga supaya selnya tidak sampai pecah. */
const REL = 2.3
const [ENCER, PEKAT] = [0.48, 2.8]
const kadarDi = (x: number) => ENCER * (PEKAT / ENCER) ** ((x + REL) / (2 * REL))
const letakKadar = (c: number) => (Math.log(c / ENCER) / Math.log(PEKAT / ENCER)) * 2 * REL - REL
/** Bentuk sel yang dianggap normal: volumenya paling jauh sekitar 8% dari aslinya. */
const normal = (c: number) => Math.abs(volume(c) - 1) < 0.085
const Y_REL = -3.62
const persen = (c: number) => `${c.toFixed(1).replace('.', ',')}%`

const buatKaca = (w: number, h: number) => {
  const m = gambar([
    [new RoundedBoxGeometry(w + 0.36, h + 0.36, 0.2, 4, 0.1).translate(0, 0, -0.08), '#fffcf4'],
    [new RoundedBoxGeometry(w, h, 0.2, 4, 0.1), '#dff1ff'],
  ])
  m.position.z = -2.1
  return m
}
function buatRel() {
  const grup = new THREE.Group()
  const kenop = new THREE.Group()
  kenop.add(gambar([[cakram(0.44, 0.34).rotateX(Math.PI / 2), KUNING], [new RoundedBoxGeometry(0.09, 0.42, 0.08, 2, 0.03).translate(-0.09, 0, 0.2), '#d99a10'], [new RoundedBoxGeometry(0.09, 0.42, 0.08, 2, 0.03).translate(0.09, 0, 0.2), '#d99a10']]))
  kenop.position.z = 0.3
  grup.add(
    gambar([
      [new RoundedBoxGeometry(REL * 2 + 1.3, 0.3, 0.3, 4, 0.12), '#fffcf4'],
      // Butir garam di kedua ujungnya: sedikit di kiri, banyak di kanan.
      ...[[-REL - 1.05, 0], [REL + 1.05, 0.12], [REL + 1.3, -0.13], [REL + 0.85, -0.15]].map(([x, y]): Bagian => [new RoundedBoxGeometry(0.22, 0.22, 0.22, 2, 0.04).translate(x, y, 0.1), '#ffffff']),
    ]),
    kenop,
  )
  grup.position.y = Y_REL
  return { grup, kenop }
}

/** Sel darah merah di atas kaca, dengan kenop yang mengatur kadar garamnya. */
function buatPreparat(alat: Alat) {
  const grup = new THREE.Group()
  const osmosis = adeganOsmosis()
  const rel = buatRel()
  grup.add(buatKaca(7.5, 5.3), osmosis.grup, rel.grup)
  let [t, relTampak] = [1, 0]
  return {
    grup,
    /** `c`: kadar garamnya. `cepat`: laju selnya menyusul. */
    detak(c: number, x: number, pakaiRel: boolean, cepat: number, nyata: number, waktu: number) {
      const tuju = geseran(c)
      t = alat.still ? tuju : damp(t, tuju, cepat, nyata)
      taruhAdegan(alat, osmosis, { t, sel: 'darah' }, nyata, waktu)
      relTampak = alat.still ? Number(pakaiRel) : damp(relTampak, pakaiRel ? 1 : 0, 8, nyata)
      rel.grup.visible = relTampak > 0.02
      rel.grup.scale.setScalar(Math.max(0.01, relTampak))
      rel.kenop.position.x = x
      rel.kenop.rotation.z = -x * 0.9
    },
    /** Kadar garam yang sedang dirasakan selnya. */
    kini: () => kadar(t),
    kenop: (x: number) => v3(x, Y_REL, 0.3),
  }
}

// ================================================================ Tanaman yang layu
const RUAS = 6
function buatTanaman() {
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [cakram(0.78, 1.15, 1.02).translate(0, -2.55, 0), '#e07a4b'],
      [cakram(1.12, 0.28).translate(0, -1.98, 0), '#f08d5c'],
      [cakram(0.92, 0.1).translate(0, -1.84, 0), '#7a5138'],
    ]),
  )
  const batang: THREE.Group[] = []
  const daun: { g: THREE.Group; s: number }[] = []
  let induk: THREE.Object3D = grup
  for (let i = 0; i < RUAS; i++) {
    const r = new THREE.Group()
    r.position.y = i ? 0.56 : -1.8
    r.add(gambar([[new THREE.CapsuleGeometry(0.1 - i * 0.008, 0.56, 5, 12).translate(0, 0.28, 0), '#5fae4c']]))
    if (i && i < RUAS - 1) {
      const s = i % 2 ? 1 : -1
      const d = new THREE.Group()
      d.position.y = 0.3
      d.add(gambar([[bola(1, s * 0.62, 0, 0, 0.62, 0.09, 0.34), '#7cc25c'], [pipa([v3(0, 0), v3(s * 0.6, 0.06), v3(s * 1.1, 0.03)], 0.04, 10, 6), '#4f9f3a']]))
      r.add(d)
      daun.push({ g: d, s })
    }
    induk.add(r)
    batang.push(r)
    induk = r
  }
  const kuncup = new THREE.Group()
  kuncup.position.y = 0.62
  kuncup.add(gambar([...Array.from({ length: 6 }, (_, i): Bagian => [bola(0.2, Math.cos(i * 1.047) * 0.27, Math.sin(i * 1.047) * 0.27, 0, 1, 1, 0.5), '#ff9fb0']), [bola(0.18, 0, 0, 0.06), KUNING]]))
  induk.add(kuncup)
  return {
    grup,
    /** `u`: 0 layu, 1 tegak. */
    tegak(u: number, waktu: number) {
      batang.forEach((b, i) => (b.rotation.z = lerp(-0.1 - i * 0.115, 0, u) + Math.sin(waktu * 0.9 + i * 0.5) * 0.012))
      daun.forEach(({ g, s }) => (g.rotation.z = s * lerp(-1.15, 0.42, u)))
      kuncup.scale.setScalar(lerp(0.72, 1.1, u))
    },
  }
}
function buatGembor() {
  const grup = new THREE.Group()
  const badan = gambar([
    [cakram(0.62, 0.95, 0.52), '#7a86ff'],
    [new THREE.TorusGeometry(0.42, 0.085, 10, 28, Math.PI * 1.15).rotateZ(-Math.PI * 0.58).translate(-0.62, 0.06, 0), '#5a63d8'],
    [pipa([v3(0.45, -0.25), v3(0.95, 0.1), v3(1.35, 0.46)], 0.12, 14, 10), '#7a86ff'],
    [cakram(0.12, 0.24, 0.32).rotateZ(-0.85).translate(1.46, 0.56, 0), '#5a63d8'],
  ])
  grup.add(badan)
  return grup
}

// ================================================================ 3. Aliran darah
/** `KENOP`: sel yang sama, dilihat sedikit lebih jauh supaya relnya muat. */
const [SEL, KENOP, TANAMAN] = [0, 0.01, 19]
const KOTAK: Record<number, Kotak> = { [SEL]: [8.4, 6.3, SEL, 0], [KENOP]: [8.6, 8.1, SEL, -0.72], [TANAMAN]: [10.8, 6.9, TANAMAN, 0.05] }
const TETES = 26

function buatKebun(alat: Alat) {
  const grup = new THREE.Group()
  const tanaman = buatTanaman()
  tanaman.grup.position.x = -3.2
  const gembor = buatGembor()
  const tetes = buatBanyak([[bola(0.1, 0, 0, 0, 0.85, 1.35, 0.85), BIRU_AIR]], TETES)
  const osmosis = adeganOsmosis()
  osmosis.grup.position.set(2.15, 0, 0)
  osmosis.grup.scale.setScalar(0.92)
  const kaca = buatKaca(6.1, 4.7)
  kaca.position.x = 2.15
  // Dua garis dari daun ke kacanya: yang di kanan adalah satu sel dari daun itu.
  const lensa = gambar([[new THREE.TorusGeometry(0.3, 0.05, 8, 32).translate(-2.55, -0.55, 0.5), '#1967d6'], [pipa([v3(-2.34, -0.34, 0.5), v3(-1.2, 2.2, -1.8)], 0.035, 2, 6), '#1967d6'], [pipa([v3(-2.34, -0.76, 0.5), v3(-1.2, -2.2, -1.8)], 0.035, 2, 6), '#1967d6']])
  const alas = gambar([[new RoundedBoxGeometry(3.6, 0.3, 2.4, 3, 0.1).translate(-3.2, -3.24, 0), '#ffdfae']])
  grup.add(tanaman.grup, gembor, tetes, kaca, osmosis.grup, lensa, alas)
  const [m, p, q, besar] = [new THREE.Matrix4(), v3(0, 0), new THREE.Quaternion(), v3(1, 1, 1)]
  let [kini, tuang] = [0, 0]
  return {
    grup,
    osmosis,
    /** `u`: seberapa banyak air yang sudah diserap. `siram`: airnya sedang mengucur. */
    detak(u: number, siram: boolean, nyata: number, waktu: number) {
      kini = alat.still ? u : damp(kini, u, 5, nyata)
      tuang = alat.still ? Number(siram) : damp(tuang, siram ? 1 : 0, 7, nyata)
      // Selnya kembali tegang lebih dulu, lalu tanamannya ikut tegak.
      taruhAdegan(alat, osmosis, { t: lerp(1.86, 0.12, lunak(kini)), sel: 'tumbuhan' }, nyata, waktu)
      tanaman.tegak(lunak(clamp(kini * 1.25 - 0.25, 0, 1)), waktu)
      gembor.position.set(-4.75, 2.3 + Math.sin(waktu * 1.3) * 0.05, 0.4)
      gembor.rotation.z = lerp(0.12, -0.5, tuang)
      for (let i = 0; i < TETES; i++) {
        const t = (waktu * 1.25 + i / TETES) % 1
        p.set(-3.35 + ((i * 7) % 11) * 0.075 + t * 0.35, lerp(2.05, -1.75, t * t), 0.55)
        tetes.setMatrixAt(i, m.compose(p, q, besar.setScalar(Math.max(0.001, tuang * (t > 0.96 ? 0 : 1)))))
      }
      tetes.instanceMatrix.needsUpdate = true
    },
    nasib: () => NASIB[nasib('tumbuhan', kadar(lerp(1.86, 0.12, lunak(kini))))],
  }
}

/** Kadar awal kedua sel yang harus diselamatkan: yang pertama mengerut, yang kedua hampir pecah. */
const BAHAYA = [2.6, 0.5]
/** Lama bentuk normalnya harus dipertahankan, dan lama peragaan satu larutan, dalam detik. */
const [TENANG, RENDAM] = [1, 3.4]

export function ruangDarah(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const sel = buatPreparat(alat)
  const kebun = buatKebun(alat)
  kebun.grup.position.x = TANAMAN
  grup.add(sel.grup, kebun.grup)
  const panggung = buatPanggung(alat, KOTAK, SEL)
  let langkah = ''
  let [hitung, beres, tunggu, goyang, siramT, serap] = [0, 0, 0, 0, 0, 0]
  let jawab: { u: number; ke: number } | null = null
  /** Letak kenop, tujuannya kalau sedang bergerak sendiri, dan lamanya selnya sudah normal. */
  let [x, tuju, tenang]: [number, number | null, number] = [letakKadar(BAHAYA[0]), null, 0]
  let pegang: number | null = null
  let dorong = 0
  let mulai = true
  const mengatur = () => langkah === 'atur' && !tunggu && !jawab
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('darah'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke ? LARUTAN.length : sudah
      if (kini > hitung) jawab = { u: 0, ke: hitung }
      hitung = kini
      if (l?.id === 'atur' && sudah > beres) {
        // Selnya selamat. Larutannya lalu diganti dengan yang berbahaya di arah sebaliknya.
        tunggu = 1.6
        tuju = letakKadar(BAHAYA[sudah])
        pegang = null
        tenang = 0
      }
      beres = l?.id === 'atur' ? sudah : 0
      panggung.ke([SEL, KENOP, TANAMAN][Math.min(ke, 2)])
      if (l?.id === langkah) return
      if (!mulai) tunggu = { atur: 1.8, siram: 2 }[langkah] ?? 0
      mulai = false
      langkah = l?.id ?? ''
      tenang = 0
      pegang = null
      if (langkah === 'atur') ((x = letakKadar(BAHAYA[sudah])), (tuju = null))
      if (ke > 2) serap = 1
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, siramT, dorong] = [tunggu - nyata, goyang - nyata * 2, siramT - nyata, dorong - nyata].map((n) => Math.max(0, n))
      if (jawab && (jawab.u += nyata / RENDAM) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)

      // Kenopnya bergerak sendiri saat dibantu, ditahan dengan spasi, atau saat larutannya diganti.
      if (tuju === null && mengatur() && dorong > 0) x += clamp(letakKadar(NORMAL) - x, -nyata * 1.6, nyata * 1.6)
      if (tuju !== null && !(tunggu > 0.7 && beres)) {
        x = alat.still ? tuju : damp(x, tuju, 5, nyata)
        if (Math.abs(x - tuju) < 0.02) ((x = tuju), (tuju = null))
      }
      const aman = mengatur() && tuju === null && normal(kadarDi(x)) && normal(sel.kini())
      tenang = aman ? tenang + nyata / TENANG : mengatur() ? Math.max(0, tenang - nyata * 2) : 0
      if (tenang >= 1) {
        tenang = 0
        pegang = null
        alat.tindak('atur')
      }

      const nomor = jawab ? jawab.ke : hitung
      // Direndam sebentar, dilihat akibatnya, lalu dikembalikan sebelum larutan berikutnya.
      const rendam = !!jawab && jawab.u > 0.04 && jawab.u < 0.86
      const memakaiRel = langkah === 'atur' && !jawab
      const c = memakaiRel ? kadarDi(x) : rendam ? LARUTAN[nomor].garam : NORMAL
      sel.grup.visible = panggung.tampak(SEL)
      if (sel.grup.visible) {
        sel.detak(c, x, memakaiRel, memakaiRel ? 5 : 2.6, nyata, waktu)
        sel.grup.position.x = alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.14
      }
      if (langkah === 'siram' && siramT > 0) serap = Math.max(serap, terserap)
      kebun.grup.visible = panggung.tampak(TANAMAN)
      if (kebun.grup.visible) kebun.detak(serap, siramT > 0, nyata, waktu)

      const label: Label[] = []
      if (panggung.kini !== TANAMAN && !panggung.pindah()) {
        const v = nasib('darah', sel.kini())
        if (memakaiRel) label.push({ teks: `Garam ${persen(c)}`, di: sel.kenop(x).add(v3(0, 0.45)), ke: [0, -34], jenis: 'gen' }, { teks: NASIB[v], di: v3(0, 2.25), ke: [0, 0], jenis: 'judul' })
        else if (nomor < LARUTAN.length) {
          const l = LARUTAN[nomor]
          label.push({ teks: l.garam ? `${l.nama}, garam ${persen(l.garam)}` : `${l.nama}, tanpa garam`, di: v3(0, 2.25), ke: [0, 0], jenis: 'gen' }, { teks: 'Isi sel, setara 0,9%', di: v3(0.4, 0.1, 1), ke: [120, 110] })
          if (rendam && jawab!.u > 0.3) label.push({ teks: NASIB[v], di: v3(0, -2.35), ke: [0, 0], jenis: 'judul' })
        }
      } else if (panggung.kini === TANAMAN && !panggung.pindah()) {
        const di = (a: number, b: number, z = 0.6) => v3(TANAMAN + a, b, z)
        label.push({ teks: kebun.nasib(), di: di(1.2, 2.75), ke: [0, 0], jenis: 'judul' }, { teks: 'Dinding sel', di: di(4.35, 0.9), ke: [22, -96] }, { teks: 'Vakuola', di: di(2.3, 0.1), ke: [40, 118] })
        if (!serap) label.push({ teks: 'Layu', di: di(-2.4, 0.2), ke: [-20, -60] })
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik: () => (mengatur() && tuju === null ? { di: sel.kenop(x), r: 0.55, kena: pegang !== null } : null),
      tekan: (p) => void (mengatur() && ((tuju = null), (pegang = alat.keBidang(p, 0.3).x - x))),
      gerak: (p) => void (pegang !== null && mengatur() && (x = clamp(alat.keBidang(p, 0.3).x - pegang, -REL, REL))),
      lepas: () => void (pegang = null),
      alirkan(u) {
        if (langkah !== 'siram') return
        terserap = u
        if (u > 0) siramT = 0.2
      },
      bantu: () => void (mengatur() && (tuju = letakKadar(NORMAL))),
      maju: () => clamp(tenang, 0, 1),
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  let terserap = 0
  return ruang
}

// ================================================================ Latihan
const JAUH = 5
export function latihanDarah(alat: Alat): Ruang {
  const sel = buatPreparat(alat)
  let [x, pegang, tempuh]: [number, number | null, number] = [letakKadar(NORMAL), null, 0]
  const pindah = (ke: number) => {
    tempuh += Math.abs(ke - x)
    x = ke
    if (tempuh >= JAUH) latihan.beres()
  }
  const latihan = buatLatihan(alat, {
    grup: new THREE.Group().add(sel.grup),
    kotak: KOTAK[KENOP],
    ganti() {
      x = letakKadar(NORMAL)
      pegang = null
      tempuh = 0
    },
    detak(p, u, nyata, waktu) {
      const c = p === 'kepal' ? kadarDi(x) : p === 'telapak' ? lerp(NORMAL, 0.5, lunak(u)) : NORMAL
      sel.detak(c, x, p === 'kepal', 6, nyata, waktu)
      const di = v3(0, 2.25)
      return p === 'kepal' ? [{ teks: `Garam ${persen(c)}`, di: sel.kenop(x).add(v3(0, 0.45)), ke: [0, -34], jenis: 'gen' }] : [{ teks: NASIB[nasib('darah', sel.kini())], di, ke: [0, 0], jenis: 'judul' }]
    },
    pegang: {
      kepal: {
        bidik: () => ({ di: sel.kenop(x), r: 0.55, kena: pegang !== null }),
        tekan: (p) => void (pegang = alat.keBidang(p, 0.3).x - x),
        gerak: (p) => void (pegang !== null && pindah(clamp(alat.keBidang(p, 0.3).x - pegang, -REL, REL))),
        lepas: () => void (pegang = null),
        maju: () => clamp(tempuh / JAUH, 0, 1),
        bantu() {
          pindah(-x)
          tempuh = JAUH
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
