import * as THREE from 'three'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { gambar, panah, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { naik } from '../../sintesis-protein/benda.ts'
import { air, buatAtp, buatFosfat, bulat, karbonDioksida, oksigen } from '../../transpor-membran/benda.ts'
import { buatMembranMesin, papan } from '../adegan.ts'
import { MULUT_SINTASE, buatTruk } from '../benda.ts'
import { ATP_JADI, GANGGUAN, PENERIMA, PROTON_POMPA, ruangIsi } from './aturan.ts'
import { buatLintasan } from './pelari.ts'

const { clamp, damp } = THREE.MathUtils
const acak = (i: number) => {
  const x = Math.sin(i * 91.7 + 3.1) * 43758.5
  return x - Math.floor(x)
}
const S = 0.72
/** Bagian jalur elektron tempat elektronnya antre, tepat di kompleks IV. */
const ANTRE = 0.84

type Keadaan = {
  /** Proton yang sudah naik, dan yang sudah turun lagi. */
  naik: number
  turun: number
  /** Ayunan pompanya, dari -1 sampai 1. */
  ayun: number
  /** Sejauh mana elektronnya diterima oksigen. */
  terima: number
  oksigen: boolean
  putar: number
  jadi: number
  /** Gangguan yang sedang diperagakan. */
  macet?: number
  bocor?: number
  racun?: boolean
}

// ================================================================ Rantai transpor elektron
function buatRantai() {
  const grup = new THREE.Group()
  const m = buatMembranMesin()
  const X = m.kompleks.map((k) => k.position.x)
  const xs = m.sintase.grup.position.x
  const truk = buatTruk()
  const [o2, tetes, racun] = [oksigen(1.2), [air(1.1), air(1.1)], bulat('#7d3f98', 'CN⁻', 0.34)]
  const lubang = gambar([-1, 1].map((s): Bagian => [new THREE.CapsuleGeometry(0.17, 1.7, 6, 14).translate(s * 0.24, 0, 0), '#e0455c']))
  lubang.position.set(1.9, 0, 0.55)
  const atp = Array.from({ length: ATP_JADI }, () => {
    const [x, f] = [buatAtp(), buatFosfat(0.18)]
    grup.add(x.grup, f)
    return { x, f }
  })
  grup.add(papan(9.6, 3.7, 0, 1.95, '#ffd9b8', -1.3), papan(9.6, 4, 0, -2.05, '#fff3d6', -1.3), m.grup, truk.grup, o2, racun, lubang, ...tetes)
  const jalur = new THREE.CatmullRomCurve3([v3(X[0], -1.75, 0.8), v3(X[0], -0.6, 0.8), v3(-2.05, 0.05, 0.75), v3(X[1], 0.35, 0.8), v3(-0.1, 1.45, 0.7), v3(X[2], 0.4, 0.8), v3(X[2], -0.8, 0.8), v3(X[2] - 0.1, -1.95, 0.6)])
  const mulut = MULUT_SINTASE.clone().multiplyScalar(0.92).add(v3(xs, 0))
  const [p, q] = [v3(0, 0), v3(0, 0)]
  return {
    grup,
    X,
    xs,
    sasaran: v3(X[2] - 0.05, -1.95, 0.5),
    truk: truk.grup.position,
    tetes: tetes[0].position,
    detak(k: Keadaan, waktu: number) {
      m.membran.ombak(waktu)
      const [macet, bocor] = [k.macet ?? 0, k.bocor ?? 0]
      const pompa = clamp(k.naik / PROTON_POMPA, 0, 1)
      m.kompleks.forEach((x, i) => (x.position.y = k.ayun * 0.16 * (i === 1 ? 1 : 0.7)))
      m.q.position.set(-2.05, 0.02 + Math.sin(waktu * 2) * 0.06, 0.55)
      m.c.position.set(-0.1, 1.28 + Math.sin(waktu * 1.8) * 0.05, 0.4)
      truk.grup.position.set(X[0] - naik(pompa, 0.2, 0.7) * 0.3, -2.3 - naik(pompa, 0.2, 0.7) * 0.2, 0.5)
      // Kalau rantainya macet, truk yang datang tidak bisa membongkar muatannya.
      truk.isi(macet ? naik(macet, 0.4, 0.7) : 1 - naik(pompa, 0.02, 0.1))
      m.e.forEach((e, i) => {
        const u = macet ? ANTRE * lunak(clamp(macet * 1.8 - i * 0.1, 0, 1)) - i * 0.07 * macet : clamp(pompa * ANTRE + k.terima * (1 - ANTRE) - i * 0.06 * (1 - k.terima), 0, 1)
        e.position.copy(jalur.getPoint(clamp(u, 0, 1)))
        e.visible = pompa > 0.02 && u < 0.99
        if (macet > 0.6 || (pompa >= 1 && !k.terima)) e.position.x += Math.sin(waktu * 9 + i * 2) * 0.03
      })
      m.H.forEach((h, i) => {
        const [lajur, baris] = [i % 3, Math.floor(i / 3)]
        const x0 = X[lajur]
        const bawah = v3(x0 + [0.78, 0, -0.75][lajur] + (baris % 2 ? 0.32 : -0.12), -1.6 - baris * 0.36, 0.3)
        const atas = v3(-3.7 + (i / (PROTON_POMPA - 1)) * 5.7, 1.7 + acak(i + 5) * 0.95, 0.3)
        const u = clamp(k.naik - i, 0, 1)
        if (u < 0.5) p.lerpVectors(bawah, q.set(x0 + 0.1, 0, 0.75), u * 2)
        else p.lerpVectors(q.set(x0 + 0.1, 0, 0.75), atas, u * 2 - 1)
        // Yang paling dekat dengan mesinnya turun lebih dulu.
        const ikut = PROTON_POMPA - 1 - i
        const w = bocor ? (ikut < 8 ? clamp(bocor * 2.1 - ikut * 0.13, 0, 1) : 0) : clamp((k.turun - ikut) * 0.6, 0, 1)
        if (w > 0) {
          const xx = bocor ? 1.9 : xs + 0.5
          if (w < 0.4) p.lerp(q.set(xx, 1.25, 0.6), w / 0.4)
          else p.lerpVectors(q.set(xx, 1.25, 0.6), bawah.set(xx + (bocor ? -0.35 : 0.25) + (ikut % 2) * 0.42, -1.5 - (Math.floor(ikut / 2) % 4) * 0.4, 0.5), (w - 0.4) / 0.6)
        }
        h.position.copy(p)
        h.position.y += Math.sin(waktu * 1.8 + i * 1.3) * 0.05
      })
      o2.visible = k.oksigen && k.terima < 0.55
      o2.position.set(X[2] - 0.05 + (k.racun ? 0.75 : 0), -2.2 - (k.racun ? 0.35 : 0) + Math.sin(waktu * 1.4) * 0.05, 0.5)
      tetes.forEach((x, i) => {
        x.visible = k.terima >= 0.55
        x.position.set(X[2] - 0.5 + i * 0.85, -2.25 + Math.sin(waktu * 1.4 + i) * 0.06, 0.5)
      })
      racun.visible = !!k.racun
      racun.position.set(X[2] - 0.05, -1.55, 0.85)
      lubang.visible = bocor > 0
      m.sintase.putar(-k.putar * Math.PI * 2)
      atp.forEach(({ x, f }, i) => {
        const u = clamp(k.jadi - i, 0, 1)
        const pergi = naik(u, 0.6, 1)
        x.grup.visible = i <= k.jadi && k.jadi > 0
        x.grup.scale.setScalar(S)
        x.grup.position.copy(q.set(mulut.x - 0.3, mulut.y - 0.35, 0.9)).lerp(p.set(-3.7 + i * 1.13, -3.68, 0.5), pergi)
        x.akhir.visible = u >= 0.5
        f.visible = x.grup.visible && u < 0.5
        f.scale.setScalar(S)
        f.position.set(x.grup.position.x - 0.51 * S - (1 - u * 2) * 0.5, x.grup.position.y + (1 - u * 2) * 0.35, 0.9)
      })
    },
  }
}
const PENUH: Keadaan = { naik: PROTON_POMPA, turun: 0, ayun: 0, terima: 1, oksigen: true, putar: 0, jadi: 0 }
const judul = (x: number): Label[] => [
  { teks: 'Ruang antarmembran', di: v3(x - 0.4, 3.15), ke: [0, 0], jenis: 'judul' },
  { teks: 'Matriks', di: v3(x - 1.2, -2.95), ke: [0, 0], jenis: 'judul' },
]
const buatPenerima = () => [bungkus(karbonDioksida(1.45)), bungkus(oksigen(1.5)), bungkus(air(1.5))]

// ================================================================ Ruangnya
const [MESIN, LARI] = [0, 24]
const X_RAK = [-3.1, -0.4, 2.2]
const Y_RAK = -3.62
const KOTAK: Record<number, Kotak> = { [MESIN]: [8.9, 7.7, 0, -0.3], [LARI]: [8.8, 6.6, LARI, 0.45] }
const [LUAS_POMPA, JAUH_POMPA, LUAS_MESIN, JAUH_MESIN] = [1.3, 15, 1.6, 15]
/** Satu putaran penuh merakit tiga ATP. */
const PUTARAN_MESIN = ATP_JADI / 3

export function ruangKrista(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [rantai, lintasan] = [buatRantai(), buatLintasan()]
  lintasan.grup.position.x = LARI
  let [pompa, naikKini, rakit, rakitKini, terima, jalan, jalanTuju, laju, menang] = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung, ditolak] = [0, 0, 0, 0, -1]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  const penerima = buatPenerima()
  const rak = buatSeret(alat, penerima.map((m, i) => ({ m, rumah: v3(X_RAK[i], Y_RAK, 0.5) })), 0.6, () => [{ id: 0, di: rantai.sasaran }], (i) => {
    const lama = langkah
    ditolak = i
    alat.tindak(PENERIMA[i].aksi)
    if (langkah === lama) rak.kembali(i)
  })
  const kenopPompa = buatAyunan(alat, 'y', LUAS_POMPA, (jauh) => void (pompa = Math.min(1, pompa + jauh / JAUH_POMPA)))
  const kenopMesin = buatAyunan(alat, 'x', LUAS_MESIN, (jauh) => void (rakit = Math.min(1, rakit + jauh / JAUH_MESIN)))
  const petunjuk = new THREE.Group()
  const kepala = [1, -1].map((s) => {
    const a = panah(0.75, KUNING, 0.09)
    a.rotation.z = s > 0 ? 0 : Math.PI
    a.position.y = s * 0.2
    petunjuk.add(a)
    return a
  })
  grup.add(rantai.grup, lintasan.grup, petunjuk, ...penerima)
  const panggung = buatPanggung(alat, KOTAK, MESIN)
  const memompa = () => langkah === 'pompa' && !tunggu && pompa < 1
  const memutar = () => langkah === 'sintase' && !tunggu && rakit < 1
  const memberi = () => langkah === 'terima' && !tunggu

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('krista'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? GANGGUAN.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      if (l?.id === langkah) return
      if (!mulai) tunggu = { pompa: 0.8, terima: 2, sintase: 1.6 }[langkah] ?? 0
      langkah = l?.id ?? ''
      if (ke > 0) pompa = 1
      if (ke > 2) rakit = 1
      if (ke > 4) jalanTuju = 1
      if (mulai) [naikKini, terima, rakitKini, jalan] = [pompa, ke > 1 ? 1 : 0, rakit, jalanTuju]
      kenopPompa.lepas()
      kenopMesin.lepas()
      panggung.ke(ke > 3 ? LARI : MESIN)
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.6) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const kejar = (a: number, b: number, cepat: number) => (alat.still ? b : damp(a, b, cepat, nyata))
      const sendiri = oto || dorong > 0
      kenopPompa.sendiri(nyata, memompa() && sendiri)
      kenopMesin.sendiri(nyata, memutar() && sendiri)

      naikKini = kejar(naikKini, pompa, 9)
      rakitKini = kejar(rakitKini, rakit, 9)
      if (langkah === 'pompa' && pompa >= 1 && naikKini > 0.995) alat.tindak('pompa')
      if (langkah === 'sintase' && rakit >= 1 && rakitKini > 0.995) alat.tindak('sintase')
      if (langkah !== 'pompa' && langkah !== 'terima') terima = Math.min(1, terima + nyata / 1.5)

      const lihat = panggung.tampak(MESIN)
      rantai.grup.visible = lihat
      const siapa = jawab ? GANGGUAN[jawab.ke] : null
      if (lihat) {
        const kuis = langkah === 'ganggu' || !!jawab || panggung.pindah()
        rantai.detak(
          kuis
            ? { ...PENUH, terima: siapa ? 0 : 1, oksigen: jawab?.ke !== 0, racun: jawab?.ke === 1, putar: siapa ? 0 : alat.still ? 0 : waktu * 0.35, macet: siapa?.aksi === 'macet' ? jawab!.u : 0, bocor: siapa?.aksi === 'bocor' ? jawab!.u : 0 }
            : {
                naik: naikKini * PROTON_POMPA,
                turun: rakitKini * (PROTON_POMPA + 1.7),
                ayun: kenopPompa.kini / LUAS_POMPA,
                terima,
                oksigen: langkah === 'sintase' || langkah === 'ganggu',
                putar: rakitKini * PUTARAN_MESIN,
                jadi: langkah === 'sintase' ? Math.min(ATP_JADI, rakitKini * ATP_JADI + 0.001) : 0,
              },
          waktu,
        )
        rantai.grup.position.x = goyang && !alat.still && langkah === 'ganggu' ? Math.sin(goyang * 26) * goyang * 0.07 : 0
      }
      if (memberi()) rak.detak(nyata, waktu)
      penerima.forEach((m, i) => {
        m.visible = lihat && memberi() && !rak.isi[i].habis
        if (goyang && i === ditolak && !alat.still) m.position.x += Math.sin(goyang * 26) * goyang * 0.05
      })
      // Panah kecil yang menunjukkan arah gerakannya, sampai siswanya mulai bergerak.
      petunjuk.visible = lihat && !sendiri && ((memompa() && !kenopPompa.dipegang) || (memutar() && !kenopMesin.dipegang))
      petunjuk.position.set(memompa() ? 1.9 : rantai.xs, memompa() ? 0 : 2.6, 1.2)
      petunjuk.rotation.z = memompa() ? Math.PI / 2 : 0
      if (!alat.still) kepala.forEach((a, i) => (a.position.x = (i ? -1 : 1) * (0.12 + Math.sin(waktu * 5) * 0.09)))

      lintasan.grup.visible = panggung.tampak(LARI)
      const lama = jalan
      jalan = kejar(jalan, jalanTuju, 7)
      laju = kejar(laju, clamp(Math.abs(jalan - lama) / Math.max(nyata, 1e-3) / 0.12, 0, 1), 7)
      menang = kejar(menang, jalanTuju >= 1 && jalan > 0.985 ? 1 : 0, 5)
      if (lintasan.grup.visible) lintasan.detak(jalan, laju, menang, alat.still ? 0 : waktu)

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === LARI) label.push(...lintasan.label(LARI, jalan, laju))
      else {
        // Di rak pemilihannya, tempat tulisan matriks dipakai nama molekulnya.
        label.push(...judul(0).slice(0, memberi() ? 1 : 2))
        if (memberi()) label.push(...(rak.pegang ? [{ teks: 'Lepaskan di sini', di: rantai.sasaran.clone(), ke: [-110, 10] as const }] : [{ teks: 'Elektron antre', di: v3(rantai.X[2], 0.4, 0.8), ke: [84, -84] as const }]), ...PENERIMA.map((x, i): Label => ({ teks: x.nama, di: v3(X_RAK[i] + 1.2, Y_RAK, 0.5), ke: [0, 0], jenis: 'judul' })))
        else if (langkah === 'pompa') label.push({ teks: naikKini < 0.08 ? 'NADH penuh' : 'NAD⁺ kosong', di: rantai.truk.clone(), ke: [0, 44] }, { teks: `${Math.floor(naikKini * PROTON_POMPA + 0.05)} dari ${PROTON_POMPA} proton`, di: v3(3.2, 1.75, 0.3), ke: [0, 0], jenis: 'judul' })
        else if (langkah === 'sintase' && terima < 1) label.push({ teks: 'Air', di: rantai.tetes.clone(), ke: [0, 40] })
        else if (langkah === 'sintase') label.push({ teks: 'ATP sintase', di: v3(rantai.xs, 0.6, 0.5), ke: [-30, -70] }, { teks: `${Math.floor(rakitKini * ATP_JADI + 0.05)} dari ${ATP_JADI} ATP`, di: v3(3.5, -3.68, 0.5), ke: [0, 0], jenis: 'judul' })
        else if (siapa?.aksi === 'macet' && jawab!.u > 0.45) label.push({ teks: 'Elektron antre', di: v3(rantai.X[2], 0.4, 0.8), ke: [-20, -78] }, { teks: 'Mesin berhenti', di: v3(rantai.xs, -1.6, 0.6), ke: [-6, 74] })
        else if (siapa?.aksi === 'bocor' && jawab!.u > 0.2) label.push({ teks: 'Bocor, menjadi panas', di: v3(1.9, 0.2, 0.8), ke: [-60, -100] }, { teks: 'Tidak berputar', di: v3(rantai.xs, -1.6, 0.6), ke: [-10, 78] })
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu) return null
        // Lingkarannya menandai kompleks IV. Memilih penerimanya adalah tugas siswa.
        if (memberi()) return rak.pegang ? rak.bidik() : { di: rantai.sasaran, r: 0.7, kena: false }
        if (memompa()) return { di: v3(rantai.X[1], 0, 0), r: 1.35, kena: kenopPompa.dipegang }
        return memutar() ? { di: v3(rantai.xs, -0.4, 0), r: 1.35, kena: kenopMesin.dipegang } : null
      },
      tekan(p) {
        oto = false
        if (memberi()) rak.tekan(p)
        else if (memompa()) kenopPompa.tekan(p)
        else if (memutar()) kenopMesin.tekan(p)
      },
      gerak(p) {
        rak.gerak(p)
        if (memompa()) kenopPompa.gerak(p)
        else if (memutar()) kenopMesin.gerak(p)
      },
      lepas(p, ketuk) {
        rak.lepas(p, ketuk)
        kenopPompa.lepas()
        kenopMesin.lepas()
      },
      alirkan: (u) => void (langkah === 'lari' && (jalanTuju = u)),
      bantu(aksi) {
        if (memberi()) rak.bantu(Math.max(0, PENERIMA.findIndex((x) => x.aksi === aksi)))
        else oto = memompa() || memutar()
      },
      maju: () => (langkah === 'sintase' ? rakit : pompa),
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [JAUH_NAIK, JAUH_GESER] = [4.2, 4.6]
export function latihanKrista(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [rantai, lintasan] = [buatRantai(), buatLintasan()]
  let [tempuh, terima, terisi, lama, laju] = [0, 0, false, 0, 0]
  const catat = (batas: number) => (jauh: number) => {
    tempuh += jauh
    if (tempuh >= batas) latihan.beres()
  }
  const [naikTurun, geser] = [buatAyunan(alat, 'y', LUAS_POMPA, catat(JAUH_NAIK)), buatAyunan(alat, 'x', LUAS_MESIN, catat(JAUH_GESER))]
  const benda = bungkus(oksigen(1.5))
  const seret = buatSeret(alat, [{ m: benda, rumah: v3(-0.4, Y_RAK, 0.5) }], 0.6, () => [{ id: 0, di: rantai.sasaran }], () => {
    terisi = true
    latihan.beres()
  })
  grup.add(rantai.grup, lintasan.grup, benda)
  const pegangAyun = (k: typeof naikTurun, batas: number, di: () => THREE.Vector3) => ({
    bidik: () => ({ di: di(), r: 1.35, kena: k.dipegang }),
    tekan: k.tekan,
    gerak: k.gerak,
    lepas: k.lepas,
    maju: () => clamp(tempuh / batas, 0, 1),
    bantu() {
      tempuh = batas
      latihan.beres()
    },
  })
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [8.9, 7.7, 0, -0.3],
    ganti() {
      ;[tempuh, terima, terisi, lama, laju] = [0, 0, false, 0, 0]
      seret.ulang()
      naikTurun.lepas()
      geser.lepas()
    },
    detak(p, u, nyata, waktu) {
      lintasan.grup.visible = p === 'lari'
      rantai.grup.visible = !lintasan.grup.visible
      benda.visible = p === 'cubit' && !seret.isi[0].habis
      if (lintasan.grup.visible) {
        const jauh = u * 0.3
        laju = damp(laju, clamp((jauh - lama) / Math.max(nyata, 1e-3) / 0.12, 0, 1), 7, nyata)
        lama = jauh
        lintasan.detak(jauh, laju, 0, alat.still ? 0 : waktu)
        return []
      }
      if (p === 'cubit') seret.detak(nyata, waktu)
      if (terisi) terima = Math.min(1, terima + nyata / 1.2)
      const soal = p === 'tunjuk' || p === 'dua'
      rantai.detak(
        {
          ...PENUH,
          naik: p === 'telapak' ? clamp(tempuh / JAUH_NAIK, 0, 1) * 6 : PROTON_POMPA,
          turun: p === 'kepal' ? tempuh * 0.6 : 0,
          ayun: p === 'telapak' ? naikTurun.kini / LUAS_POMPA : 0,
          terima: p === 'cubit' ? terima : soal && u > 0.02 ? 0 : 1,
          oksigen: terisi || (p !== 'cubit' && p !== 'tunjuk'),
          putar: p === 'kepal' ? tempuh * 0.12 : 0,
          macet: p === 'tunjuk' ? u * 0.8 : 0,
          bocor: p === 'dua' ? u * 0.8 : 0,
        },
        waktu,
      )
      if (p === 'cubit') return terisi ? [] : [{ teks: 'Kompleks IV', di: v3(rantai.X[2], 0.9, 0.5), ke: [50, -64] }]
      if (p === 'kepal') return [{ teks: 'ATP sintase', di: v3(rantai.xs, 0.6, 0.5), ke: [-30, -70] }]
      return p === 'telapak' ? [{ teks: 'Proton', di: v3(rantai.X[0] + 0.9, -1.7, 0.3), ke: [10, 58] }] : []
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      telapak: pegangAyun(naikTurun, JAUH_NAIK, () => v3(rantai.X[1], 0, 0)),
      kepal: pegangAyun(geser, JAUH_GESER, () => v3(rantai.xs, -0.4, 0)),
    },
  })
  return latihan.ruang
}
