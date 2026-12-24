import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { bola, gambar, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import type { Alat, Ruang, Titik } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { adeganVesikel } from '../adegan.ts'
import { bakteri } from '../benda.ts'
import { ARAH, ruangIsi } from './aturan.ts'
import { buatLatihan, buatPanggung, geserLabel, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Mengejar bakteri
/** Setengah lebar dan setengah tinggi daerah kejarannya. */
const [LUAS_X, LUAS_Y] = [3.9, 2.3]
/** Sedekat ini, bakterinya sudah tersentuh. `LEKAT`: lama sentuhan yang dibutuhkan, dalam detik. */
const [SENTUH, LEKAT] = [1.75, 0.9]

function buatKejaran(alat: Alat) {
  const grup = new THREE.Group()
  const bahan = selaput('#fffdf6', 0.8, 0.62)
  const tubuh = new THREE.Mesh(new THREE.SphereGeometry(1.2, 48, 32), bahan)
  // Tonjolan sitoplasma yang terulur ke arah bakterinya.
  const lengan = [0, 1, 2].map(() => new THREE.Mesh(new THREE.SphereGeometry(1, 32, 22), bahan))
  const isi = new THREE.Group()
  isi.add(
    gambar([
      [bola(0.44, -0.36, 0.16), '#a88bf5'],
      [bola(0.42, 0.24, 0.34), '#a88bf5'],
      [bola(0.4, 0.2, -0.34), '#a88bf5'],
      [bola(0.2, -0.05, 0.02), '#a88bf5'],
      ...Array.from({ length: 11 }, (_, i): Bagian => [bola(0.075, Math.cos(i * 2.4) * (0.62 + (i % 3) * 0.13), Math.sin(i * 2.4) * (0.62 + (i % 3) * 0.13), 0.3), '#ff8a3d']),
    ]),
  )
  const sel = new THREE.Group()
  tubuh.renderOrder = 2
  lengan.forEach((x) => (x.renderOrder = 2))
  sel.add(isi, tubuh, ...lengan)
  const kuman = bakteri()
  // Sel darah merah yang hanyut di latar belakang.
  const merah = Array.from({ length: 7 }, (_, i) => {
    const m = gambar([[new THREE.TorusGeometry(0.42, 0.21, 14, 32), '#f4604f'], [bola(0.42, 0, 0, 0, 1, 1, 0.26), '#c23a30']])
    m.userData.awal = v3(((i * 37) % 100) * 0.1 - 5, ((i * 61) % 100) * 0.056 - 2.8, -1.9 - (i % 3) * 0.5)
    m.scale.setScalar(0.85 + (i % 3) * 0.14)
    grup.add(m)
    return m
  })
  grup.add(sel, kuman.grup)
  const letak = { sel: v3(-3, -1, 0), tuju: v3(-3, -1, 0), kuman: v3(2.3, 0.9, 0.1), laju: v3(0, 0) }
  let [hadap, tempel] = [0, 0]
  const jauh = v3(0, 0)
  return {
    grup,
    letak,
    ulang() {
      letak.sel.set(-3, -1, 0)
      letak.tuju.copy(letak.sel)
      letak.kuman.set(2.3, 0.9, 0.1)
      letak.laju.set(0, 0, 0)
      tempel = 0
    },
    /** Kursornya langsung menjadi tujuan selnya. */
    ikuti(p: THREE.Vector3) {
      letak.tuju.set(clamp(p.x, -LUAS_X, LUAS_X), clamp(p.y, -LUAS_Y, LUAS_Y), 0)
    },
    get tempel() {
      return tempel
    },
    /** `sendiri`: selnya mengejar tanpa dituntun. `lari`: bakterinya masih bisa menghindar. */
    detak(nyata: number, waktu: number, sendiri: boolean, lari: boolean) {
      if (sendiri) this.ikuti(letak.kuman)
      for (const k of ['x', 'y'] as const) letak.sel[k] = damp(letak.sel[k], letak.tuju[k], 3.4, nyata)
      jauh.subVectors(letak.kuman, letak.sel).setZ(0)
      const d = jauh.length()
      const kena = d < SENTUH
      if (lari && kena) tempel = Math.min(1, tempel + nyata / LEKAT)
      // Bakterinya berenang berkelok, dan menjauh kalau selnya mendekat. Yang sudah tersentuh melambat.
      const cepat = !lari ? 0 : kena ? 0.35 : d < 2.9 ? 1.45 : 0.75
      const arah = lari && d < 2.9 ? Math.atan2(jauh.y, jauh.x) : Math.atan2(letak.laju.y, letak.laju.x)
      const belok = arah + Math.sin(waktu * 1.7) * 0.8 + Math.sin(waktu * 0.63 + 2) * 0.7
      letak.laju.x = damp(letak.laju.x, Math.cos(belok) * cepat, 3, nyata)
      letak.laju.y = damp(letak.laju.y, Math.sin(belok) * cepat, 3, nyata)
      letak.kuman.addScaledVector(letak.laju, nyata)
      for (const [k, batas] of [['x', LUAS_X], ['y', LUAS_Y]] as const) if (Math.abs(letak.kuman[k]) > batas) ((letak.kuman[k] = Math.sign(letak.kuman[k]) * batas), (letak.laju[k] *= -0.8))
      // Tubuhnya tidak menembus bakteri yang sudah disentuh.
      if (d < 1.45) letak.kuman.addScaledVector(jauh.normalize(), Math.min(1.45 - d, nyata * 4))
      kuman.grup.position.copy(letak.kuman)
      const sudut = Math.atan2(letak.laju.y, letak.laju.x)
      hadap += Math.atan2(Math.sin(sudut + Math.PI - hadap), Math.cos(sudut + Math.PI - hadap)) * (1 - Math.exp(-5 * nyata))
      kuman.grup.rotation.z = hadap
      kuman.cambuk.rotation.x = waktu * 9

      sel.position.copy(letak.sel)
      bahan.uniforms.uWaktu.value = waktu * 2
      bahan.uniforms.uGoyang.value = alat.still ? 0 : 0.05
      isi.rotation.z = Math.sin(waktu * 0.5) * 0.25
      const ke = Math.atan2(letak.kuman.y - letak.sel.y, letak.kuman.x - letak.sel.x)
      const ulur = lunak(clamp((3.6 - d) / 1.6, 0, 1))
      lengan.forEach((x, i) => {
        const a = ke + [0.62, -0.62, Math.PI][i]
        const r = i < 2 ? lerp(0.75, 1.12, ulur) : 0.62 + Math.sin(waktu * 1.1) * 0.06
        x.position.set(Math.cos(a) * r, Math.sin(a) * r, 0)
        x.rotation.z = i < 2 ? a - (i ? -1 : 1) * 0.35 * ulur : a
        x.scale.set(lerp(0.62, 0.86, i < 2 ? ulur : 0), i < 2 ? lerp(0.5, 0.36, ulur) : 0.6, 0.5)
      })
      merah.forEach((m, i) => {
        const a = m.userData.awal as THREE.Vector3
        m.position.set(((a.x + waktu * 0.35 + 7) % 14) - 7, a.y + Math.sin(waktu * 0.5 + i) * 0.2, a.z)
        m.rotation.set(0.5 + Math.sin(waktu * 0.4 + i) * 0.5, i, 0)
      })
      return kena
    },
  }
}

// ================================================================ Membungkus dan mencerna
const RAK_LISOSOM = [v3(3.4, -2.2, 0.9), v3(-3.5, -2.05, 0.9)]
const buatLisosom = () => {
  const g = new THREE.Group()
  g.add(gambar([[bola(0.46), '#ff8a3d'], ...[[0.18, 0.18], [-0.2, 0.07], [0.02, -0.22], [-0.05, 0.27]].map(([x, y]): Bagian => [bola(0.08, x, y, 0.4), '#ffd9b0'])]))
  return g
}
/** Arah tempat lisosom menempel di dinding vesikelnya. */
const TEMPAT = [v3(0.94, -0.34), v3(-0.94, -0.34)]

function buatBungkus(alat: Alat, x0: number, pasang: () => void) {
  const grup = new THREE.Group()
  const adegan = adeganVesikel()
  const menempel = TEMPAT.map(buatLisosom)
  grup.add(adegan.grup, ...menempel)
  const sudah = TEMPAT.map(() => false)
  const larut = TEMPAT.map(() => 0)
  const keping = RAK_LISOSOM.map((r) => ({ m: buatLisosom(), rumah: r.clone().setX(r.x + x0) }))
  const di = (i: number) => adegan.pusat.clone().addScaledVector(TEMPAT[i], adegan.jari + 0.62).setZ(0.6)
  const seret = buatSeret(alat, keping, 0.5, () => TEMPAT.flatMap((_, id) => (sudah[id] ? [] : [{ id, di: di(id).setX(di(id).x + x0) }])), (_, id) => {
    sudah[id] = true
    pasang()
  })
  grup.position.x = x0
  let [t, cara] = [0, 'fagositosis']
  return {
    grup,
    adegan,
    keping,
    seret,
    sudah,
    /** Pengadeganan `ke` di titik `tuju`. `hidup`: lisosomnya sedang bisa diseret. `utuh`: bakterinya belum dicerna. */
    detak(ke: string, tuju: number, laju: number, hidup: boolean, nyata: number, waktu: number, utuh = false) {
      if (ke !== cara || alat.still || tuju < t - 1.2) t = tuju
      cara = ke
      t = damp(t, tuju, laju, nyata)
      taruhAdegan(alat, adegan, { cara, t }, nyata, waktu)
      adegan.lisosom.visible = false
      if (hidup) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = hidup && !seret.isi[i].habis))
      // Lisosom yang sudah dibawa melebur ke vesikelnya, dan bakterinya mengecil karena enzimnya.
      menempel.forEach((m, i) => {
        larut[i] = sudah[i] ? (alat.still ? 1 : Math.min(1, larut[i] + nyata / 1.2)) : 0
        m.visible = sudah[i] && larut[i] < 1 && cara === 'fagositosis' && !utuh
        m.position.copy(di(i)).addScaledVector(TEMPAT[i], -larut[i] * 0.7)
        m.scale.setScalar(Math.max(0.01, 1 - larut[i] * 0.75))
      })
      if (cara === 'fagositosis') adegan.kuman.grup.scale.setScalar(0.8 * (utuh ? 1 : 1 - lunak((larut[0] + larut[1]) / 2) * 0.62))
    },
    kini: () => t,
  }
}

// ================================================================ 5. Sel darah putih
const [KEJAR, BUNGKUS] = [0, 20]
const KOTAK: Record<number, Kotak> = { [KEJAR]: [9.8, 6.6, KEJAR, 0], [BUNGKUS]: [8.8, 7.4, BUNGKUS, -0.42] }
const CARA: Record<(typeof ARAH)[number]['id'], [cara: string, muatan: string]> = {
  insulin: ['eksositosis', 'Insulin'],
  ldl: ['reseptor', 'Butiran LDL'],
  kuman: ['fagositosis', 'Bakteri lain'],
  saraf: ['eksositosis', 'Neurotransmiter'],
}

export function ruangPutih(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const kejaran = buatKejaran(alat)
  const bungkus = buatBungkus(alat, BUNGKUS, () => alat.tindak('lisosom'))
  grup.add(kejaran.grup, bungkus.grup, ...bungkus.keping.map((x) => x.m))
  const panggung = buatPanggung(alat, KOTAK, KEJAR)
  let langkah = ''
  let [hitung, tunggu, goyang, u, dorong] = [0, 0, 0, 0, 0]
  let [oto, memegang, dekat] = [false, false, false]
  let jawab: { u: number; ke: number } | null = null
  let mulai = true
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('putih'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 5 ? ARAH.length : ke === 5 ? sudah : 0
      if (kini > hitung) jawab = { u: 0, ke: hitung }
      hitung = kini
      panggung.ke(ke ? BUNGKUS : KEJAR)
      if (l?.id === langkah) return
      if (!mulai) tunggu = { kejar: 0.9, rengkuh: 0.5, bungkus: 0.9, lisosom: 1.9, buang: 1.4 }[langkah] ?? 0
      mulai = false
      langkah = l?.id ?? ''
      u = 0
      oto = memegang = false
      if (ke > 3) bungkus.sudah.fill(true)
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((n) => Math.max(0, n))
      if (jawab && (jawab.u += nyata / 3.2) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)

      kejaran.grup.visible = panggung.tampak(KEJAR)
      if (kejaran.grup.visible) {
        const mengejar = langkah === 'kejar'
        dekat = kejaran.detak(nyata, waktu, mengejar && !memegang && (oto || dorong > 0), mengejar)
        if (mengejar && kejaran.tempel >= 1) alat.tindak('kejar')
      }

      const nomor = jawab ? jawab.ke : Math.min(hitung, ARAH.length - 1)
      // Sisa bakterinya dibuang dulu sampai habis, baru pertanyaannya muncul.
      const menebak = !!jawab || (langkah === 'arah' && !tunggu) || !langkah
      let [cara, tuju, laju]: [string, number, number] = ['fagositosis', 0, 9]
      if (menebak) [cara, tuju, laju] = [CARA[ARAH[nomor].id][0], jawab ? clamp((jawab.u - 0.06) * 3.9, 0, 3) : langkah ? 0 : 3, 12]
      else if (langkah === 'rengkuh') tuju = u
      else if (langkah === 'bungkus') tuju = 1 + u * 1.02
      else if (langkah === 'lisosom') tuju = 2.02 + bungkus.sudah.filter(Boolean).length * 0.32
      else if (langkah === 'buang' && tunggu) tuju = 2.7
      else if (langkah === 'buang' || langkah === 'arah') [cara, tuju] = ['eksositosis', langkah === 'arah' ? 3 : u * 3]
      bungkus.grup.visible = panggung.tampak(BUNGKUS)
      if (bungkus.grup.visible) bungkus.detak(cara, tuju, laju, langkah === 'lisosom' && !tunggu, nyata, waktu, menebak)
      else bungkus.keping.forEach(({ m }) => (m.visible = false))
      bungkus.grup.position.x = BUNGKUS + (alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.14)

      let label: Label[] = []
      if (panggung.kini === KEJAR && !panggung.pindah()) {
        const { sel, kuman } = kejaran.letak
        label = [{ teks: dekat ? 'Menempel' : 'Bakteri', di: kuman.clone().add(v3(0.1, 0.3, 0.3)), ke: [40, -56] }, { teks: 'Sel darah putih', di: sel.clone().add(v3(-0.4, -0.9, 0.6)), ke: [-60, 56] }]
      } else if (panggung.kini === BUNGKUS && !panggung.pindah()) {
        const { adegan } = bungkus
        const muatan = menebak ? CARA[ARAH[nomor].id][1] : cara === 'eksositosis' ? 'Sisa bakteri' : ''
        const ganti: Record<string, string> = muatan ? { Bakteri: muatan, LDL: muatan, 'Hormon atau pesan saraf': muatan, 'Isinya keluar': `${muatan} keluar` } : {}
        label = geserLabel(adegan.label, BUNGKUS)
          .filter((l) => l.teks !== 'Lisosom')
          .map((l) => ({ ...l, teks: ganti[l.teks] ?? l.teks, ke: l.teks === 'Isinya keluar' ? [112, -72] : l.ke }))
        if (langkah === 'lisosom' && !tunggu) {
          const x = bungkus.keping.find((_, i) => !bungkus.seret.isi[i].habis)
          if (x) label.push({ teks: 'Lisosom', di: x.m.position.clone(), ke: [0, -64] })
        }
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (langkah === 'lisosom' && !tunggu) return bungkus.seret.bidik()
        return langkah === 'kejar' ? { di: kejaran.letak.kuman, r: 0.95, kena: dekat } : null
      },
      tekan(p) {
        oto = false
        if (langkah === 'lisosom' && !tunggu) bungkus.seret.tekan(p)
        if (langkah !== 'kejar') return
        memegang = true
        kejaran.ikuti(alat.keBidang(p))
      },
      gerak(p: Titik) {
        bungkus.seret.gerak(p)
        if (memegang) kejaran.ikuti(alat.keBidang(p))
      },
      lepas(p, ketuk) {
        bungkus.seret.lepas(p, ketuk)
        memegang = false
      },
      alirkan: (baru) => void (u = baru),
      bantu() {
        if (langkah === 'lisosom' && !tunggu) bungkus.seret.bantu()
        else if (langkah === 'kejar') oto = true
      },
      maju: () => kejaran.tempel,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
export function latihanPutih(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const kejaran = buatKejaran(alat)
  const bungkus = buatBungkus(alat, 0, () => latihan.beres())
  grup.add(kejaran.grup, bungkus.grup, ...bungkus.keping.map((x) => x.m))
  let [memegang, sendiri, peraga] = [false, false, '']
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.8, 7.4, 0, -0.42],
    ganti(p) {
      peraga = p
      memegang = sendiri = false
      if (p === 'telapak') kejaran.ulang()
      bungkus.sudah.fill(false)
      bungkus.seret.ulang()
    },
    detak(p, u, nyata, waktu) {
      const kejar = p === 'telapak'
      kejaran.grup.visible = kejar
      bungkus.grup.visible = !kejar
      if (kejar) {
        kejaran.detak(nyata, waktu, sendiri, kejaran.tempel < 1)
        if (kejaran.tempel >= 1) latihan.beres()
        bungkus.keping.forEach(({ m }) => (m.visible = false))
        return [{ teks: 'Bakteri', di: kejaran.letak.kuman.clone().add(v3(0.1, 0.3, 0.3)), ke: [40, -56] }]
      }
      const tuju = p === 'dua' ? u : p === 'kepal' ? 1 + u * 1.02 : p === 'cubit' ? 2.02 + (bungkus.sudah.some(Boolean) ? 0.6 : 0) : u * 3
      bungkus.detak(p === 'jempol' ? 'eksositosis' : 'fagositosis', tuju, 9, p === 'cubit', nyata, waktu)
      return bungkus.adegan.label.filter((l) => l.teks !== 'Lisosom')
    },
    pegang: {
      telapak: {
        bidik: () => ({ di: kejaran.letak.kuman, r: 0.95, kena: kejaran.tempel > 0 }),
        tekan(p) {
          memegang = true
          sendiri = false
          kejaran.ikuti(alat.keBidang(p))
        },
        gerak: (p) => void (memegang && kejaran.ikuti(alat.keBidang(p))),
        lepas: () => void (memegang = false),
        maju: () => kejaran.tempel,
        bantu: () => void (sendiri = true),
      },
      cubit: { bidik: () => (peraga === 'cubit' ? bungkus.seret.bidik() : null), tekan: bungkus.seret.tekan, gerak: bungkus.seret.gerak, lepas: bungkus.seret.lepas, maju: () => (bungkus.seret.pegang ? 0.5 : 0), bantu: bungkus.seret.bantu },
    },
  })
  return latihan.ruang
}
