import * as THREE from 'three'
import { KUNING, MERAH } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { bola, gambar, pipa, v3, type Bagian } from '../../scenes/tinta.ts'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { naik } from '../sintesis-protein/benda.ts'
import { air, buatAtp, buatFosfat, buatMembran, oksigen } from '../transpor-membran/benda.ts'
import { rangkaAdegan } from '../rangka.ts'
import { HIJAU, buatEnzim, buatFoton, buatGulaGanda, buatKarbon, buatKloroplas, buatKompleks, buatMitokondria, buatRubisco, buatSintase, buatTruk, cincin, cincinGula, elektron, proton, zigzag } from './benda.ts'

const { clamp, damp, lerp } = THREE.MathUtils

/** Nilai yang mengejar tujuannya, untuk pilihan di luar penggeser. `waktu` nol berarti belum ada waktu yang berlalu. */
export function buatKejar(laju = 6) {
  let [x, w] = [0, 0]
  return {
    langsung: (ke: number) => void (x = ke),
    ke(tuju: number, waktu: number) {
      if (waktu) {
        x = damp(x, tuju, laju, clamp(waktu - w, 0, 0.1))
        w = waktu
      }
      return x
    },
  }
}
/** Titik di antara `a` dan `b`, melengkung ke samping sejauh `lengkung`. */
const antara = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, u: number, lengkung = 0) => {
  p.lerpVectors(a, b, u)
  p.x += Math.sin(u * Math.PI) * lengkung
  return p
}
export const papan = (w: number, h: number, x: number, y: number, warna: string, z = -1, r = 0.45) => gambar([[new RoundedBoxGeometry(w, h, 0.12, 5, Math.min(r, 0.06)).translate(x, y, z), warna]])

// ================================================================ 1. Energi dan ATP
function adeganEnergi(): Adegan {
  const grup = new THREE.Group()
  const [otot, rakit] = [new THREE.Group(), new THREE.Group()]
  const S = 1.28
  const [atp, fosfat] = [buatAtp(), buatFosfat(0.18)]
  atp.akhir.visible = false
  atp.grup.scale.setScalar(S)
  fosfat.scale.setScalar(S)
  const mito = buatMitokondria()
  mito.grup.scale.setScalar(0.3)
  mito.grup.position.set(2.5, -1.95, 0)
  grup.add(otot, rakit, atp.grup, fosfat, mito.grup)

  // ---------- Otot: miosin mendorong aktin
  const aktin = gambar(Array.from({ length: 30 }, (_, i): Bagian => [bola(0.27, (i - 14.5) * 0.36, 1.72 + (i % 2 ? 0.13 : -0.13), i % 2 ? 0.1 : -0.1), i % 2 ? '#7fb4f2' : '#5b9ae8']))
  otot.add(aktin, gambar([[new THREE.CapsuleGeometry(0.36, 5.4, 8, 20).rotateZ(Math.PI / 2).translate(-0.8, -2.45, 0), '#d96a8d']]))
  const kepala = new THREE.Group()
  kepala.position.set(-0.5, -2.1, 0.1)
  kepala.add(gambar([[pipa([v3(0, 0), v3(0.12, 0.7), v3(0.02, 1.5), v3(0, 2)], 0.2, 20, 12), '#f48fb6'], [bola(0.72, 0, 2.55, 0, 0.92, 1.12, 0.85), '#ff9fc0']]))
  otot.add(kepala)

  // ---------- Merakit: satu gula disambungkan ke rantai
  const rantai = gambar([-3, -2.05, -1.1].flatMap((x, i): Bagian[] => [...cincinGula(KUNING).map(([g, w]): Bagian => [g.scale(1.05, 1.05, 1.05).translate(x, -0.55, 0), w]), ...(i ? [[bola(0.12, x - 0.475, -0.5), MERAH] as Bagian] : [])]))
  const baru = gambar(cincinGula(KUNING))
  baru.scale.setScalar(1.05)
  const sambung = gambar([[bola(0.12, -0.625, -0.5), MERAH]])
  const alas = gambar([[bola(1, -0.5, -2.05, -0.1, 1.75, 0.85, 0.7), '#9b83ee'], [bola(0.42, -1.9, -1.55, 0, 1, 1, 0.9), '#7c63d6'], [bola(0.42, 0.9, -1.55, 0, 1, 1, 0.9), '#7c63d6']])
  rakit.add(rantai, baru, sambung, alas)

  let pakai = 'otot'
  const p = v3(0, 0)
  return rangkaAdegan([7.4, 6.3, 0], [0.06, -0.14], grup, 3, (t, waktu) => {
    const kerja = pakai === 'otot'
    otot.visible = kerja
    rakit.visible = !kerja
    const melayang = Math.sin(waktu * 1.6) * 0.05
    const DOK = kerja ? v3(1.28, 0.45, 0.35) : v3(1.75, 0.95, 0.35)
    const [lepas, pergi, pulang, isi] = [naik(t, 0.15, 0.6), naik(t, 1.05, 1.9), naik(t, 2.05, 2.5), naik(t, 2.55, 2.98)]
    const jauh = v3(2.35, 1.0, 0.3)
    const pabrik = v3(2.45, -1.1, 0.5)
    // ADP menjauh, pulang ke mitokondria, lalu kembali sebagai ATP.
    antara(p, DOK, jauh, pergi).lerp(pabrik, pulang).lerp(DOK, isi)
    atp.grup.position.copy(p).y += melayang
    const ujung = v3(p.x - 0.51 * S, p.y + melayang, p.z)
    const bebas = kerja ? v3(-2.35, 0.55, 0.5) : v3(0.62, 0.3, 0.5)
    const buang = v3(-2.6, 1.6, 0.4)
    fosfat.position.lerpVectors(ujung, bebas, lepas * (1 - pulang))
    if (!kerja) fosfat.position.lerp(buang, naik(t, 1, 1.5) * (1 - pulang))
    const dorong = naik(t, 0.4, 1)
    kepala.rotation.z = lerp(-0.2, 0.42, dorong) - 0.62 * naik(t, 2.75, 3)
    aktin.position.x = -0.95 * dorong
    const x = lerp(0.95, -0.15, naik(t, 0.55, 1))
    baru.position.set(x, -0.55, 0)
    sambung.visible = t > 0.97
    const label: Label[] = []
    if (t < 0.5) label.push({ teks: 'ATP', di: v3(p.x + 0.6, p.y + 0.2, 0.4), ke: [44, -46] })
    else if (t < 2.6) label.push({ teks: 'ADP', di: v3(p.x + 0.6, p.y + 0.1, 0.4), ke: [-6, -58] }, { teks: 'Fosfat', di: fosfat.position.clone(), ke: kerja || t > 1.4 ? [10, -50] : [-30, -62] })
    else label.push({ teks: 'ATP lagi', di: v3(p.x + 0.6, p.y + 0.2, 0.4), ke: [24, -54] })
    if (t > 1.6) label.push({ teks: 'Mitokondria', di: v3(2.4, -2.3, 0.3), ke: [-30, 38] })
    else if (kerja) label.push({ teks: 'Miosin', di: v3(-1.9, -2.3, 0.4), ke: [-34, -56] }, { teks: 'Aktin', di: v3(-2.4, 1.9, 0.3), ke: [-16, -42] })
    else label.push({ teks: 'Rantai gula', di: v3(-2.3, -0.2, 0.3), ke: [-20, -56] }, { teks: 'Gula baru', di: v3(x + 0.1, -0.2, 0.3), ke: [-34, -66] }, { teks: 'Enzim', di: v3(-1.2, -2.2, 0.6), ke: [-60, 40] })
    return label
  }, (a) => {
    if (a.pakai !== undefined) pakai = String(a.pakai)
  })
}

// ================================================================ 2. Enzim
export const penghambat = () => {
  const g = buatGulaGanda('#8b93a8', '#5a6278')
  return g.grup
}
/** Baji kecil yang menempel di samping enzim, jauh dari sisi aktifnya. */
export const baji = () => gambar([[bola(0.36, 0, 0, 0, 1.15, 0.72, 0.9), '#ff8f5d']])
export const LETAK_BAJI = v3(-1.62, -1.42, 0.1)
function adeganEnzim(): Adegan {
  const grup = new THREE.Group()
  const enzim = buatEnzim()
  const gula = buatGulaGanda()
  const [palsu, ganjal] = [penghambat(), baji()]
  grup.add(enzim.grup, gula.grup, palsu, ganjal)
  grup.position.y = 0.1
  let keadaan = 'normal'
  const [rusak, alo, saing] = [buatKejar(5), buatKejar(5), buatKejar(5)]
  return rangkaAdegan([6.6, 5.9, 0.2], [0.05, -0.16], grup, 3, (t, waktu) => {
    const [r, a, s] = [rusak.ke(+(keadaan === 'panas'), waktu), alo.ke(+(keadaan === 'alosterik'), waktu), saing.ke(+(keadaan === 'saing'), waktu)]
    const normal = keadaan === 'normal'
    const [masuk, belah, lepas] = [naik(t, 0, 0.95), naik(t, 1.2, 2), naik(t, 2.1, 3)]
    enzim.bentuk(normal ? naik(t, 0.7, 1.1) * (1 - naik(t, 2, 2.35)) : s * 0.9, r, a, waktu)
    const goyang = Math.sin(waktu * 1.7) * 0.06
    if (normal) {
      gula.grup.position.set(0, lerp(2.15, 0, masuk) + (1 - masuk) * goyang, 0.05)
      gula.grup.rotation.z = (1 - masuk) * (0.25 + goyang)
      gula.belah(belah * 0.09 + lepas * 0.95)
      gula.sisi.forEach((g, i) => (g.position.y = Math.sin(lepas * Math.PI * 0.5) * (2.05 + (i ? 0.12 : 0)) + lepas * goyang))
    } else {
      // Substratnya mendekat, lalu terpental karena tempatnya tidak cocok atau sudah terisi.
      gula.belah(0)
      gula.sisi.forEach((g) => (g.position.y = 0))
      const y = t < 0.8 ? lerp(2.15, 1.12, naik(t, 0, 0.8)) : lerp(1.12, 1.95, naik(t, 0.8, 1.6))
      gula.grup.position.set(naik(t, 0.8, 1.6) * 0.55, y + goyang, 0.35)
      gula.grup.rotation.z = 0.25 - naik(t, 0.5, 1.5) * 0.7 + goyang
    }
    palsu.visible = s > 0.02
    palsu.position.set(0, lerp(1.6, 0, s), 0.05)
    palsu.scale.setScalar(Math.max(s, 0.01))
    ganjal.visible = a > 0.02
    ganjal.position.copy(LETAK_BAJI).x -= (1 - a) * 1.2
    const label: Label[] = []
    if (normal && t > 2.4) label.push({ teks: 'Produk', di: gula.sisi[1].getWorldPosition(v3(0, 0)).sub(grup.getWorldPosition(v3(0, 0))), ke: [40, -40] }, { teks: 'Enzim tetap utuh', di: v3(1.1, -1.5, 0.4), ke: [44, 56] })
    else {
      label.push({ teks: 'Substrat', di: gula.grup.position.clone().add(v3(0.7, 0.2, 0.2)), ke: [56, -24] })
      label.push(r > 0.5 ? { teks: 'Bentuknya rusak', di: v3(1.1, -1.4, 0.4), ke: [40, 62] } : { teks: 'Enzim', di: v3(1.1, -1.5, 0.4), ke: [52, 54] })
      if (a > 0.5) label.push({ teks: 'Penghambat', di: ganjal.position.clone(), ke: [-20, 74] })
      else if (s > 0.5) label.push({ teks: 'Penghambat', di: v3(-0.6, 0.1, 0.4), ke: [-96, -96] })
      else if (normal && t < 0.9) label.push({ teks: 'Sisi aktif', di: v3(-0.5, -0.38, 0.4), ke: [-92, -86] })
      else if (normal) label.push({ teks: t > 1.6 ? 'Ikatannya putus' : 'Pas dan merapat', di: v3(0, 0.1, 0.4), ke: [-60, -118] })
    }
    return label
  }, (a, langsung) => {
    if (a.keadaan !== undefined) keadaan = String(a.keadaan)
    if (langsung) (rusak.langsung(+(keadaan === 'panas')), alo.langsung(+(keadaan === 'alosterik')), saing.langsung(+(keadaan === 'saing')))
  })
}

// ================================================================ 3. Glikolisis dan siklus Krebs
/** Roda siklus: gelang dengan kepala panah yang menunjuk arah putarnya. */
export const buatRoda = (r: number, warna = '#ff8f5d', n = 3) =>
  gambar([
    [new THREE.TorusGeometry(r, 0.1, 10, 60), warna],
    ...Array.from({ length: n }, (_, i): Bagian => {
      const a = (i / n) * Math.PI * 2
      return [new THREE.ConeGeometry(0.26, 0.5, 16).rotateZ(a + Math.PI).translate(Math.cos(a) * r, Math.sin(a) * r, 0), warna]
    }),
  ])
const URUT_GAS = [2, 3, 0, 1, 4, 5]
function adeganKrebs(): Adegan {
  const grup = new THREE.Group()
  const [jalur, organel] = [new THREE.Group(), new THREE.Group()]
  grup.add(jalur, organel)
  const mito = buatMitokondria()
  organel.add(mito.grup)

  jalur.add(papan(7.5, 4.15, 0, -1.22, '#ffb48c', -1.1), papan(7.1, 3.75, 0, -1.24, '#fff0cf', -0.95))
  const karbon = buatKarbon(6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], 0.24)
  const roda = buatRoda(1.02)
  roda.position.set(0, -1.75, -0.2)
  const truk = [buatTruk(), buatTruk(), buatTruk(), buatTruk('FAD', 'FADH₂', '#8fd46a')]
  const LETAK = [v3(0, 1.75, 0.2), v3(0, 0.05, 0.2), v3(-2.45, -2.1, 0.2), v3(2.45, -2.1, 0.2)]
  truk.forEach((k, i) => k.grup.position.copy(LETAK[i]))
  jalur.add(karbon.grup, roda, ...truk.map((k) => k.grup))
  const [a, b, c, d, r] = [v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0)]
  let lihat = 'jalur'
  return rangkaAdegan([7.6, 6.4, 0], [0.05, -0.1], grup, 3, (t, waktu) => {
    jalur.visible = lihat === 'jalur'
    organel.visible = !jalur.visible
    if (organel.visible)
      return [
        { teks: 'Membran luar', di: v3(-2.4, 1.72, 0.1), ke: [-6, -58] },
        { teks: 'Ruang antarmembran', di: v3(1.6, 1.68, 0.1), ke: [10, -78] },
        { teks: 'Krista', di: v3(-0.15, -0.6, 0.2), ke: [-70, 118] },
        { teks: 'Matriks', di: v3(1.25, -0.2, 0.2), ke: [66, 132] },
      ]
    const [g1, g2, g3] = [naik(t, 0.05, 0.95), naik(t, 1.05, 1.95), clamp(t - 2, 0, 1)]
    for (let i = 0; i < 6; i++) {
      const [sisi, j] = [i < 3 ? -1 : 1, i % 3]
      cincin(a, 0, 2.2, i + 2, 0.56)
      zigzag(b, sisi * 1.85, 2.15, j, 3, 0.5)
      const s = URUT_GAS.indexOf(i)
      const gas = v3((s < 2 ? (s ? 1 : -1) * 3 : (s - 3.5) * 1.18), 2.78 + Math.sin(waktu * 1.3 + i) * 0.05, 0.1)
      const lepasDulu = i === 2 || i === 3
      zigzag(c, sisi * 1.85, -0.45, lepasDulu ? 0 : i < 3 ? j : j - 1, 2, 0.5)
      if (lepasDulu) c.copy(gas)
      d.copy(a).lerp(b, g1).lerp(c, g2)
      if (!lepasDulu && g3 > 0) {
        // Masuk ke roda, ikut berputar, lalu lepas satu per satu.
        const urut = (s - 2) * 0.11
        const [masuk, keluar] = [naik(g3, 0.02 + urut * 0.4, 0.32 + urut * 0.4), naik(g3, 0.42 + urut, 0.66 + urut)]
        const sudut = Math.PI / 2 + (s - 2) * 0.42 + g3 * 5
        r.set(Math.cos(sudut) * 1.02, -1.75 + Math.sin(sudut) * 1.02, 0.1)
        d.lerp(r, masuk).lerp(gas, keluar)
      }
      karbon.di[i].copy(d)
    }
    karbon.segarkan(
      (k) => (k === 2 || k === 5 ? 1 - naik(t, 0.1, 0.4) : k === 1 ? 1 - naik(t, 1.05, 1.3) : k === 3 ? 1 - naik(t, 1.05, 1.3) : 1 - naik(t, 2.05, 2.3)),
      (i) => (i === 2 || i === 3 ? naik(t, 1.2, 1.7) : naik(g3, 0.42 + (URUT_GAS.indexOf(i) - 2) * 0.11, 0.6 + (URUT_GAS.indexOf(i) - 2) * 0.11)),
    )
    roda.rotation.z = g3 * 5 + waktu * 0.25
    const tampak = [naik(t, 0.3, 0.7), naik(t, 1.2, 1.6), naik(t, 2.1, 2.4), naik(t, 2.1, 2.4)]
    truk.forEach((k, i) => {
      k.grup.visible = tampak[i] > 0.02
      k.grup.scale.setScalar(Math.max(tampak[i], 0.01) * 0.92)
      k.isi([naik(t, 0.6, 0.95), naik(t, 1.6, 1.95), naik(g3, 0.4, 0.9), naik(g3, 0.4, 0.9)][i])
    })
    const label: Label[] = [{ teks: t > 1.02 ? 'Matriks' : 'Mitokondria', di: v3(-2.9, 0.35), ke: [0, 0], jenis: 'judul' }]
    if (t < 0.5) label.push({ teks: 'Glukosa, 6 karbon', di: v3(0.5, 2.3, 0.2), ke: [84, 40] })
    else if (t < 1.5) label.push({ teks: 'Piruvat', di: karbon.di[1].clone(), ke: [-14, 48] }, { teks: 'Piruvat', di: karbon.di[4].clone(), ke: [14, 48] }, { teks: '2 NADH', di: v3(0, 1.6, 0.3), ke: [0, 46] })
    else if (t < 2.15) label.push({ teks: 'Asetil-KoA', di: karbon.di[0].clone(), ke: [-10, 52] }, { teks: 'Asetil-KoA', di: karbon.di[5].clone(), ke: [10, 52] }, { teks: '2 CO₂', di: karbon.di[3].clone(), ke: [-54, 34] }, { teks: '2 NADH', di: v3(0, -0.1, 0.4), ke: [0, 44] })
    else label.push({ teks: '6 CO₂', di: v3(1.8, 2.6, 0.2), ke: [0, 46] }, { teks: '6 NADH', di: v3(-2.45, -1.75, 0.3), ke: [0, -56] }, { teks: '2 FADH₂', di: v3(2.45, -1.75, 0.3), ke: [0, -56] }, { teks: 'Siklus Krebs', di: v3(0, -1.75), ke: [0, 0], jenis: 'judul' })
    return label
  }, (a) => {
    if (a.lihat !== undefined) lihat = String(a.lihat)
  })
}

// ================================================================ 4 dan 6. Mesin di membran
const X = { satu: -3.05, tiga: -1.05, empat: 0.85, sintase: 2.95 } as const
const N_PROTON = 12
/** Membran dengan tiga protein dan ATP sintase. `balik`: kepala ATP sintasenya di atas, seperti di tilakoid. */
export function buatMembranMesin(balik = false) {
  const grup = new THREE.Group()
  const membran = buatMembran(20, 4, [[X.satu, 0.72], [X.tiga, 0.72], [X.empat, 0.72], [X.sintase, 0.72]])
  const kompleks = balik
    ? [buatKompleks('II', '#3fa35f'), buatKompleks('sitokrom', '#ef9a4a'), buatKompleks('I', '#58b96a')]
    : [buatKompleks('I', '#5b8def'), buatKompleks('III', '#4fb48c'), buatKompleks('IV', '#ef7f5a')]
  kompleks.forEach((k, i) => (k.position.x = [X.satu, X.tiga, X.empat][i]))
  const sintase = buatSintase()
  sintase.grup.position.x = X.sintase
  sintase.grup.scale.setScalar(0.92)
  if (balik) sintase.grup.rotation.z = Math.PI
  const [q, c] = ['#ffd24a', '#f48fb6'].map((w) => gambar([[bola(0.24), w]]))
  const H = Array.from({ length: N_PROTON }, () => proton(0.19))
  const e = [0, 1].map(() => elektron(0.17))
  grup.add(membran.mesh, ...kompleks, sintase.grup, q, c, ...H, ...e)
  return { grup, membran, kompleks, sintase, q, c, H, e }
}
const acak = (i: number) => {
  const x = Math.sin(i * 91.7 + 3.1) * 43758.5
  return x - Math.floor(x)
}
function adeganElektron(): Adegan {
  const grup = new THREE.Group()
  const m = buatMembranMesin()
  const truk = buatTruk()
  const [o2, adp] = [oksigen(1.15), buatAtp()]
  const tetes = [air(1), air(1)]
  const fosfat = buatFosfat(0.18)
  adp.akhir.visible = false
  const bocor = gambar([-1, 1].map((s): Bagian => [new THREE.CapsuleGeometry(0.17, 1.7, 6, 14).translate(s * 0.24, 0, 0), '#e0455c']))
  bocor.position.set(1.9, 0, 0.55)
  grup.add(papan(9.4, 3.55, -0.1, 1.8, '#ffe0c4', -1.3), papan(9.4, 3.6, -0.1, -1.8, '#fff3d6', -1.3), m.grup, truk.grup, o2, ...tetes, adp.grup, fosfat, bocor)
  const jalur = new THREE.CatmullRomCurve3([v3(X.satu, -1.75, 0.8), v3(X.satu, -0.6, 0.8), v3(-2.05, 0.05, 0.75), v3(X.tiga, 0.35, 0.8), v3(-0.1, 1.45, 0.7), v3(X.empat, 0.4, 0.8), v3(X.empat, -0.8, 0.8), v3(X.empat - 0.1, -1.95, 0.6)])
  let keadaan = 'normal'
  let [putar, lalu] = [0, 0]
  const p = v3(0, 0)
  return rangkaAdegan([8.6, 6.5, -0.1], [0.05, -0.08], grup, 3, (t, waktu) => {
    const dt = waktu ? clamp(waktu - lalu, 0, 0.1) : 0
    if (waktu) lalu = waktu
    const [macet, lubang] = [keadaan === 'tanpa', keadaan === 'bocor']
    m.membran.ombak(waktu)
    // Tanpa oksigen, elektronnya berhenti di protein terakhir dan pompanya ikut diam.
    const jalan = macet ? naik(t, 0.05, 1) * 0.72 : naik(t, 0.05, 1.9)
    m.e.forEach((e, i) => {
      const u = clamp(jalan * 1.06 - i * 0.05, 0, 1)
      e.position.copy(jalur.getPoint(u))
      e.position.y += macet && t > 0.9 ? Math.sin(waktu * 9 + i) * 0.03 : 0
      e.visible = u < 0.99
      e.scale.setScalar(t < 0.05 ? 0.01 : 1)
    })
    truk.grup.position.set(X.satu - naik(t, 0.4, 1) * 0.35, -2.25 - naik(t, 0.4, 1) * 0.25, 0.5)
    truk.isi(1 - naik(t, 0.03, 0.12))
    m.q.position.set(-2.05, 0.02 + Math.sin(waktu * 2) * 0.06, 0.55)
    m.c.position.set(-0.1, 1.28 + Math.sin(waktu * 1.8) * 0.05, 0.4)
    const balik = macet ? 0 : clamp(t - 2, 0, 1)
    m.H.forEach((h, i) => {
      const x0 = [X.satu, X.tiga, X.empat][i % 3]
      const k = Math.floor(i / 3)
      const bawah = v3(x0 + [0.78, 0, -0.75][i % 3] + (k % 2 ? 0.32 : -0.12), -1.6 - k * 0.36, 0.3)
      const atas = v3(-3.7 + (i / (N_PROTON - 1)) * 5.7, 1.7 + acak(i + 5) * 0.95, 0.3)
      const u = macet ? 0 : naik(t, 0.2 + (i % 3) * 0.16 + i * 0.03, 0.62 + (i % 3) * 0.16 + i * 0.05)
      if (u < 0.5) p.lerpVectors(bawah, v3(x0 + 0.1, 0, 0.75), u * 2)
      else p.lerpVectors(v3(x0 + 0.1, 0, 0.75), atas, u * 2 - 1)
      const ikut = N_PROTON - 1 - i
      if (ikut < 8 && balik > 0) {
        const w = naik(balik, ikut * 0.07, 0.42 + ikut * 0.075)
        const xx = lubang ? 1.9 : X.sintase + 0.52
        const [pintu, dasar] = [v3(xx, 1.25, 0.6), v3(xx + (lubang ? -0.45 : 0.06) + (ikut % 2) * 0.4, -1.55 - Math.floor(ikut / 2) * 0.4, 0.5)]
        if (w < 0.4) p.lerp(pintu, w / 0.4)
        else p.lerpVectors(pintu, dasar, (w - 0.4) / 0.6)
      }
      h.position.copy(p)
      h.position.y += Math.sin(waktu * 1.8 + i * 1.3) * 0.05
    })
    const mesin = lubang || macet ? 0 : naik(t, 2.05, 2.35)
    putar += dt * 3.2 * mesin
    m.sintase.putar(putar + (waktu ? 0 : balik * 4))
    bocor.visible = lubang
    const terima = macet ? 0 : naik(t, 1.55, 1.95)
    o2.visible = !macet && terima < 0.6
    o2.position.set(X.empat - 0.1, -2.35 + Math.sin(waktu * 1.4) * 0.05, 0.4)
    tetes.forEach((x, i) => {
      x.visible = terima >= 0.6
      x.position.set(X.empat - 0.45 + i * 0.75, -2.45 + Math.sin(waktu * 1.4 + i) * 0.06, 0.4)
    })
    const jadi = mesin * naik(t, 2.55, 2.95)
    adp.grup.position.set(2.2, lerp(-2.75, -2.6, jadi), 0.9)
    adp.grup.scale.setScalar(0.86)
    fosfat.scale.setScalar(0.86)
    fosfat.position.set(2.2 - 0.51 * 0.86 - (1 - jadi) * 0.42, adp.grup.position.y + (1 - jadi) * 0.22, 0.9)
    const label: Label[] = [
      { teks: 'Ruang antarmembran', di: v3(-0.4, 2.95), ke: [0, 0], jenis: 'judul' },
      { teks: 'Matriks', di: v3(-1.75, -3), ke: [0, 0], jenis: 'judul' },
    ]
    if (macet && t > 0.9) label.push({ teks: 'Elektron macet', di: v3(X.empat, 0.4, 0.8), ke: [-20, -78] }, { teks: 'Mesin berhenti', di: v3(X.sintase, -1.6, 0.6), ke: [-6, 74] })
    else if (t < 0.6) label.push({ teks: 'NADH', di: v3(X.satu, -2.4, 0.6), ke: [6, 40] }, { teks: 'Elektron', di: m.e[0].position.clone(), ke: [70, 26] }, { teks: 'ATP sintase', di: v3(X.sintase, 0.6, 0.5), ke: [-16, -84] })
    else if (t < 1.5) label.push({ teks: 'Proton dipompa', di: v3(X.tiga, 1.3, 0.6), ke: [-76, -34] }, { teks: 'Oksigen', di: v3(X.empat, -2.35, 0.4), ke: [-10, 42] })
    else if (t < 2.4) label.push({ teks: 'Air', di: tetes[0].position.clone(), ke: [-36, 34] }, { teks: 'Proton menumpuk', di: v3(-1.4, 2.1, 0.3), ke: [6, 54] })
    else if (lubang) label.push({ teks: 'Bocor, menjadi panas', di: v3(1.9, 0.2, 0.8), ke: [-60, -100] }, { teks: 'Tidak berputar', di: v3(X.sintase, -1.6, 0.6), ke: [-10, 78] })
    else label.push({ teks: 'Berputar', di: v3(X.sintase, 0.6, 0.5), ke: [-16, -84] }, { teks: jadi > 0.6 ? 'ATP' : 'ADP dan fosfat', di: v3(2.0, -2.6, 0.9), ke: [-62, -30] })
    return label
  }, (a) => {
    if (a.keadaan !== undefined) keadaan = String(a.keadaan)
  })
}

export const WARNA_CAHAYA: Record<string, string> = { merah: '#ee4a34', biru: '#2f7df0', hijau: '#37a852' }
function adeganTerang(): Adegan {
  const grup = new THREE.Group()
  const [organel, selaput] = [new THREE.Group(), new THREE.Group()]
  grup.add(organel, selaput)
  organel.add(buatKloroplas().grup)
  const m = buatMembranMesin(true)
  const truk = buatTruk('NADP⁺', 'NADPH', '#8fd46a')
  const adp = buatAtp()
  const fosfat = buatFosfat(0.18)
  adp.akhir.visible = false
  const [tetes, gas] = [[air(1), air(1)], oksigen(1.15)]
  const foton = Object.fromEntries(Object.entries(WARNA_CAHAYA).map(([k, w]) => [k, [0, 1].map(() => buatFoton(w))]))
  selaput.add(papan(9.4, 3.6, -0.1, 1.85, '#e3f6c9', -1.3), papan(9.4, 3.5, -0.1, -1.7, '#c9ecd0', -1.3), m.grup, truk.grup, adp.grup, fosfat, ...tetes, gas, ...Object.values(foton).flat())
  const jalur = new THREE.CatmullRomCurve3([v3(X.satu, -1.7, 0.8), v3(X.satu, 0.3, 0.8), v3(-2.05, 0.05, 0.75), v3(X.tiga, 0.1, 0.8), v3(-0.1, -1.4, 0.7), v3(X.empat, 0, 0.8), v3(X.empat, 0.9, 0.8), v3(1.25, 1.95, 0.6)])
  let [lihat, warna] = ['kloroplas', 'merah']
  let [putar, lalu] = [0, 0]
  const p = v3(0, 0)
  return rangkaAdegan([8.6, 6.5, 0.05], [0.05, -0.08], grup, 3, (t, waktu) => {
    organel.visible = lihat === 'kloroplas'
    selaput.visible = !organel.visible
    if (organel.visible)
      return [
        { teks: 'Granum', di: v3(-0.65, 0.75, 0.6), ke: [-40, -104] },
        { teks: 'Tilakoid', di: v3(0.95, -0.2, 0.7), ke: [86, -140] },
        { teks: 'Stroma', di: v3(-1.3, -1.15, 0.1), ke: [-50, 74] },
        { teks: 'Butir pati', di: v3(0.1, -1.15, 0.3), ke: [66, 70] },
      ]
    const dt = waktu ? clamp(waktu - lalu, 0, 0.1) : 0
    if (waktu) lalu = waktu
    const hijau = warna === 'hijau'
    const w = hijau ? 0 : t
    m.membran.ombak(waktu)
    // Foton merah dan biru hilang di klorofil, yang hijau memantul.
    for (const [k, isi] of Object.entries(foton))
      isi.forEach((f, i) => {
        const kena = [X.satu, X.empat][i]
        const u = clamp(i ? (hijau ? t : t - 1.6) : t, 0, 1)
        const turun = naik(u, 0, 0.6)
        f.visible = k === warna && (hijau || (turun < 0.98 && (!i || turun > 0.01)))
        f.position.set(kena - 0.4 + turun * 0.4, lerp(2.3, 1.35, turun), 0.9)
        f.rotation.z = 0.32
        if (hijau && u > 0.6) {
          const b = naik(u, 0.6, 1)
          f.position.set(kena + b * 0.95, lerp(1.35, 2.3, b), 0.9)
          f.rotation.z = Math.PI - 0.6
        }
      })
    const jalan = naik(w, 0.35, 2.75)
    m.e.forEach((e, i) => {
      const u = clamp(0.24 + jalan * 0.8 - i * 0.045, 0, 1)
      e.position.copy(jalur.getPoint(u))
      e.visible = u < 0.985
      const semangat = naik(w, 0.3, 0.6) * (1 - naik(w, 0.8, 1.1))
      e.position.y += Math.abs(Math.sin(waktu * 7 + i)) * 0.18 * semangat
    })
    m.q.position.set(-2.05, Math.sin(waktu * 2) * 0.06, 0.55)
    m.c.position.set(-0.1, -1.28 + Math.sin(waktu * 1.8) * 0.05, 0.4)
    const pecah = naik(w, 0.6, 1)
    tetes.forEach((x, i) => {
      x.visible = pecah < 0.55
      x.position.set(X.satu - 0.35 + i * 0.75, -2.1 + Math.sin(waktu * 1.4 + i) * 0.05, 0.4)
    })
    gas.visible = pecah >= 0.55
    gas.position.set(X.satu - 0.35 - naik(w, 1, 2) * 0.35, -2.2 - naik(w, 1, 2) * 0.35, 0.4)
    const balik = clamp(w - 2, 0, 1)
    m.H.forEach((h, i) => {
      // Empat proton dari air, sisanya dipompa dari stroma di protein tengah.
      const lumen = v3(-2.2 + (i / (N_PROTON - 1)) * 4, -1.7 - acak(i + 5) * 0.95, 0.3)
      if (i < 4) {
        h.visible = pecah >= 0.55
        p.lerpVectors(v3(X.satu + (i - 1.5) * 0.25, -2.1, 0.4), lumen, naik(w, 0.85, 1.35))
      } else {
        h.visible = true
        const luar = v3(-2.1 + (i - 4) * 0.34, 1.65 + acak(i) * 0.85, 0.3)
        const u = naik(w, 1.05 + (i - 4) * 0.07, 1.5 + (i - 4) * 0.07)
        if (u < 0.5) p.lerpVectors(luar, v3(X.tiga + 0.1, 0, 0.75), u * 2)
        else p.lerpVectors(v3(X.tiga + 0.1, 0, 0.75), lumen, u * 2 - 1)
      }
      const ikut = N_PROTON - 1 - i
      if (ikut < 7 && balik > 0) {
        const k = naik(balik, ikut * 0.07, 0.42 + ikut * 0.08)
        const [pintu, dasar] = [v3(X.sintase + 0.52, -1.25, 0.6), v3(X.sintase + 0.6 + (ikut % 2) * 0.44, 1.5 + Math.floor(ikut / 2) * 0.4, 0.5)]
        if (k < 0.4) p.lerp(pintu, k / 0.4)
        else p.lerpVectors(pintu, dasar, (k - 0.4) / 0.6)
      }
      h.position.copy(p)
      h.position.y += Math.sin(waktu * 1.8 + i * 1.3) * 0.05
    })
    const mesin = naik(w, 2.05, 2.35)
    putar += dt * 3.2 * mesin
    m.sintase.putar(putar + (waktu ? 0 : balik * 4))
    truk.grup.position.set(1.25, 2.3 + Math.sin(waktu * 1.2) * 0.04, 0.5)
    truk.isi(naik(w, 2.7, 2.85))
    const jadi = naik(w, 2.55, 2.95)
    adp.grup.position.set(2.5, lerp(2.88, 2.78, jadi), 0.9)
    adp.grup.scale.setScalar(0.86)
    fosfat.scale.setScalar(0.86)
    fosfat.position.set(2.5 - 0.51 * 0.86 - (1 - jadi) * 0.3, adp.grup.position.y - (1 - jadi) * 0.32, 0.9)
    const label: Label[] = [
      { teks: 'Stroma', di: v3(-1.1, 2.95), ke: [0, 0], jenis: 'judul' },
      { teks: 'Lumen', di: v3(1.9, -2.85), ke: [0, 0], jenis: 'judul' },
    ]
    if (hijau) label.push({ teks: t > 0.6 ? 'Hijau dipantulkan' : 'Cahaya hijau', di: foton.hijau[0].position.clone(), ke: [70, 10] }, { teks: 'Elektron diam', di: m.e[0].position.clone(), ke: [40, 120] })
    else if (w < 0.6) label.push({ teks: 'Foton', di: foton[warna][0].position.clone(), ke: [70, -6] }, { teks: 'Fotosistem II', di: v3(X.satu, -0.9, 0.6), ke: [66, 86] }, { teks: 'Air', di: tetes[0].position.clone(), ke: [-18, 40] })
    else if (w < 1.5) label.push({ teks: 'Oksigen', di: gas.position.clone(), ke: [20, 40] }, { teks: 'Proton', di: m.H[2].position.clone(), ke: [66, 40] })
    else if (w < 2.4) label.push({ teks: 'Proton dipompa', di: v3(X.tiga, 0.9, 0.6), ke: [-60, -84] }, { teks: 'Fotosistem I', di: v3(X.empat, 0.9, 0.6), ke: [70, -100] })
    else label.push({ teks: w > 2.78 ? 'NADPH' : 'NADP⁺', di: v3(0.8, 2.3, 0.6), ke: [-56, 8] }, { teks: jadi > 0.6 ? 'ATP' : 'ADP dan fosfat', di: v3(2.7, 2.8, 0.9), ke: [10, 46] })
    return label
  }, (a) => {
    if (a.lihat !== undefined) lihat = String(a.lihat)
    if (a.warna !== undefined) warna = String(a.warna)
  })
}

// ================================================================ 5. Fermentasi
function adeganFermentasi(): Adegan {
  const grup = new THREE.Group()
  const [otot, ragi] = [new THREE.Group(), new THREE.Group()]
  otot.add(papan(7.2, 6, 0, 0, '#ffd0cf', -1.2), ...[-2.3, 0, 2.3].map((y) => papan(7.1, 0.16, 0, y, '#f5a9ab', -1.08)))
  ragi.add(gambar([[bola(1, 0, 0, -1.7, 3.55, 3, 0.4), '#fdeab8'], [bola(1, 2.7, 2.1, -1.75, 1.15, 0.95, 0.35), '#fdeab8']]))
  const karbon = buatKarbon(6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], 0.25)
  const truk = [buatTruk(), buatTruk()]
  const atp = [buatAtp(), buatAtp()]
  atp.forEach((x) => x.grup.scale.setScalar(0.82))
  const e = [0, 1, 2, 3].map(() => elektron(0.16))
  grup.add(otot, ragi, karbon.grup, ...truk.map((k) => k.grup), ...atp.map((x) => x.grup), ...e)
  let jalur = 'laktat'
  const [a, b, c, d] = [v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0)]
  return rangkaAdegan([7.4, 6.3, 0], [0.05, -0.1], grup, 3, (t, waktu) => {
    const alkohol = jalur === 'alkohol'
    otot.visible = !alkohol
    ragi.visible = alkohol
    const [g1, g2] = [naik(t, 0.05, 0.95), naik(t, 1.1, 2)]
    for (let i = 0; i < 6; i++) {
      const [sisi, j] = [i < 3 ? -1 : 1, i % 3]
      cincin(a, 0, 2, i + 2, 0.58)
      zigzag(b, sisi * 1.95, 0.75, j, 3, 0.52)
      const lepas = alkohol && (i === 2 || i === 3)
      zigzag(c, sisi * (alkohol ? 1.7 : 1.95), alkohol ? -1.6 : -1.95, alkohol ? (i < 3 ? j : j - 1) : j, alkohol ? 2 : 3, 0.52)
      if (lepas) c.set(sisi * 0.78, lerp(-0.3, 2.45, naik(t, 1.6, 2.7)), 0.3)
      d.copy(a).lerp(b, g1).lerp(c, g2)
      d.y += Math.sin(waktu * 1.4 + (i < 3 ? 0 : 1.5)) * 0.05
      karbon.di[i].copy(d)
    }
    karbon.segarkan(
      (k) => (k === 2 || k === 5 ? 1 - naik(t, 0.1, 0.4) : alkohol && (k === 1 || k === 3) ? 1 - naik(t, 1.1, 1.4) : 1),
      (i) => (alkohol && (i === 2 || i === 3) ? naik(t, 1.2, 1.6) : 0),
    )
    const [penuh, bongkar] = [naik(t, 0.45, 0.9), naik(t, 1.25, 1.85)]
    truk.forEach((k, i) => {
      k.grup.position.set((i ? 1 : -1) * 0.72, -0.62 + (alkohol ? -0.25 : 0) + Math.sin(waktu * 1.2 + i) * 0.03, 0.35)
      k.isi(penuh * (1 - naik(t, 1.2, 1.35)))
    })
    e.forEach((x, i) => {
      const s = i < 2 ? -1 : 1
      x.visible = t > 1.22 && t < 2.6
      x.position.lerpVectors(v3(s * 0.72 + (i % 2 ? 0.28 : -0.28), -0.3, 0.6), v3(s * 1.95 + (i % 2 ? 0.2 : -0.2), -1.55, 0.5), bongkar)
      x.scale.setScalar(Math.max(0.01, 1 - naik(t, 2.1, 2.5)))
    })
    atp.forEach((x, i) => {
      const u = naik(t, 0.5, 0.95)
      x.grup.visible = u > 0.02
      x.grup.position.set((i ? 1 : -1) * 2.4, 1.8 + Math.sin(waktu * 1.5 + i) * 0.04, 0.3)
      x.grup.scale.setScalar(Math.max(0.01, u) * 0.82)
    })
    const label: Label[] = [{ teks: alkohol ? 'Sel ragi' : 'Sel otot', di: v3(0, -2.75), ke: [0, 0], jenis: 'judul' }]
    if (t < 0.5) label.push({ teks: 'Glukosa', di: v3(0.55, 2, 0.2), ke: [70, 10] }, { teks: 'NAD⁺ kosong', di: v3(0.8, -0.6, 0.5), ke: [66, 50] })
    else if (t < 1.4) label.push({ teks: 'Piruvat', di: karbon.di[1].clone(), ke: [-14, 48] }, { teks: 'Piruvat', di: karbon.di[4].clone(), ke: [14, 48] }, { teks: 'NADH penuh', di: v3(0.8, -0.65, 0.5), ke: [10, 62] })
    else label.push({ teks: alkohol ? 'Etanol' : 'Laktat', di: karbon.di[1].clone(), ke: [-20, 40] }, { teks: alkohol ? 'Etanol' : 'Laktat', di: karbon.di[4].clone(), ke: [20, 40] }, alkohol && t > 1.8 ? { teks: 'CO₂', di: karbon.di[3].clone(), ke: [56, 6] } : { teks: t > 2.3 ? 'NAD⁺ kosong lagi' : 'Elektron pindah', di: v3(0.72, -0.4, 0.6), ke: [30, -62] })
    return label
  }, (x) => {
    if (x.jalur !== undefined) jalur = String(x.jalur)
  })
}

// ================================================================ 7. Siklus Calvin
/** Tiga RuBP berkarbon lima dan tiga CO2, lalu enam molekul berkarbon tiga, lalu RuBP lagi dan satu G3P. */
const RUBP = [0, 1, 2].map((k) => [0, 1, 2, 3, 4].map((j) => k * 5 + j))
const PGA = [0, 1, 2].flatMap((k) => [[k * 5, k * 5 + 1, 15 + k], [k * 5 + 2, k * 5 + 3, k * 5 + 4]])
const DAUR = PGA.slice(0, 5).flat()
const BARU = [0, 1, 2].map((k) => DAUR.slice(k * 5, k * 5 + 5))
const berantai = (isi: number[][]) => isi.flatMap((r) => r.slice(1).map((b, i): [number, number] => [r[i], b]))
const IKATAN = [...berantai(RUBP), ...berantai(PGA), ...berantai(BARU)]
export function buatPutaranCalvin() {
  const karbon = buatKarbon(18, IKATAN, 0.165)
  const [a, b, c, d, e] = [v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0)]
  const cari = (isi: number[][], i: number) => {
    const g = isi.findIndex((r) => r.includes(i))
    return [g, isi[g]?.indexOf(i) ?? 0] as const
  }
  return {
    ...karbon,
    /**
     * `t` 0 sampai 3: RuBP, 3-PGA, G3P, lalu RuBP lagi. Di permainan, tiap CO2 diantar sendiri-sendiri:
     * `ikat(k)` sejauh mana CO2 ke-k sudah terikat, `co2` letaknya, dan `keluar` letak G3P yang dikirim keluar.
     */
    susun(t: number, waktu: number, x: { ikat?: (k: number) => number; co2?: THREE.Vector3[]; keluar?: THREE.Vector3 } = {}) {
      const [r, g] = [naik(t, 1.1, 1.9), naik(t, 2.1, 2.95)]
      const t1 = (k: number) => (t < 1 && x.ikat ? x.ikat(k) : t)
      for (let i = 0; i < 18; i++) {
        const f = naik(t1(i < 15 ? Math.floor(i / 5) : i - 15), 0.15, 0.95)
        const [k0, j0] = cari(RUBP, i)
        if (i < 15) zigzag(a, -1.15, 2.52 - k0 * 0.62, j0, 5, 0.33)
        else if (x.co2) a.copy(x.co2[i - 15])
        else a.set(1.35 + (i - 15) * 0.85, 2.72, 0)
        const [k1, j1] = cari(PGA, i)
        zigzag(b, 2.3 + (k1 % 2 ? 0.62 : -0.62), 0.72 - Math.floor(k1 / 2) * 0.62, j1, 3, 0.33)
        const keluar = k1 === 5
        zigzag(c, keluar ? 2.75 : -0.35 + ((k1 % 3) - 1) * 1.18, keluar ? -2.65 : -1.85 - Math.floor(k1 / 3) * 0.62, j1, 3, 0.33)
        if (keluar && x.keluar) zigzag(c, x.keluar.x, x.keluar.y, j1, 3, 0.33)
        const [k2, j2] = cari(BARU, i)
        if (keluar) e.copy(c)
        else zigzag(e, -1.15, 2.52 - k2 * 0.62, j2, 5, 0.33)
        d.copy(a).lerp(b, f)
        d.x += Math.sin(f * Math.PI) * 0.4
        d.lerp(c, r).lerp(e, g)
        if (!keluar) d.x -= Math.sin(g * Math.PI) * 1.5
        d.y += Math.sin(waktu * 1.5 + i * 0.2) * 0.02
        karbon.di[i].copy(d)
      }
      const [n1, n2] = [12, 24]
      karbon.segarkan(
        (k) => (k < n1 ? 1 - naik(t1(Math.floor(k / 4)), 0.3, 0.6) : k < n2 ? naik(t1(Math.floor((k - n1) / 4)), 0.6, 0.9) * (k >= 22 ? 1 : 1 - naik(t, 2.15, 2.4)) : naik(t, 2.6, 2.9)),
        (i) => (i < 15 ? 0 : 1 - naik(t1(i - 15), 0.3, 0.75)),
      )
    },
  }
}
function adeganCalvin(): Adegan {
  const grup = new THREE.Group()
  const karbon = buatPutaranCalvin()
  const rubisco = buatRubisco()
  rubisco.scale.setScalar(0.72)
  rubisco.position.set(1.05, 1.6, -0.35)
  const [adp, truk] = [buatAtp(), buatTruk('NADP⁺', 'NADPH', '#8fd46a')]
  const atp2 = buatAtp()
  const busur = (dari: number, ke: number) => {
    const titik = Array.from({ length: 12 }, (_, i) => lerp(dari, ke, i / 11)).map((s) => v3(0.1 + Math.cos(s) * 1.05, -0.15 + Math.sin(s) * 0.95, -0.7))
    const [u, v] = [titik[10], titik[11]]
    return gambar([[pipa(titik, 0.07, 24, 8), HIJAU], [new THREE.ConeGeometry(0.2, 0.38, 14).rotateZ(Math.atan2(v.y - u.y, v.x - u.x) - Math.PI / 2).translate(v.x, v.y, v.z), HIJAU]])
  }
  const tanda = [busur(1.35, 0.45), busur(-0.25, -1.3), busur(-2.0, -4.2)]
  const lampu = gambar([[new THREE.CylinderGeometry(0.17, 0.2, 0.28, 16).translate(0, 0.38, 0), '#8b93a8'], [bola(0.33), '#ffe27a']])
  const padam = gambar([[new THREE.CylinderGeometry(0.17, 0.2, 0.28, 16).translate(0, 0.38, 0), '#8b93a8'], [bola(0.33), '#7d8496']])
  for (const l of [lampu, padam]) l.position.set(-3.05, 2.35, 0)
  grup.add(papan(8.3, 6.5, -0.05, 0, '#d9f3b8', -1.3), karbon.grup, rubisco, adp.grup, atp2.grup, truk.grup, ...tanda, lampu, padam)
  let terang = true
  return rangkaAdegan([7.6, 6.4, 0], [0.04, -0.08], grup, 3, (t, waktu) => {
    karbon.susun(t, waktu)
    lampu.visible = terang
    padam.visible = !terang
    rubisco.rotation.y = waktu * 0.3 + naik(t, 0, 1) * 2
    const [pakai1, pakai2] = [naik(t, 1.2, 1.8), naik(t, 2.3, 2.8)]
    adp.grup.position.set(2.75, -1.12, 0.4)
    adp.akhir.visible = terang && pakai1 < 0.5
    truk.grup.position.set(2.8, -1.76, 0.3)
    truk.isi(terang ? 1 - pakai1 : 0)
    atp2.grup.position.set(-2.85, -0.45, 0.4)
    atp2.akhir.visible = terang && pakai2 < 0.5
    for (const x of [adp.grup, atp2.grup]) x.scale.setScalar(0.8)
    truk.grup.scale.setScalar(0.86)
    tanda.forEach((x, i) => (x.position.z = i === Math.min(2, Math.floor(t)) ? 0.25 : 0))
    const label: Label[] = []
    if (t < 0.6) label.push({ teks: '3 RuBP', di: karbon.di[5].clone(), ke: [-40, 44] }, { teks: '3 CO₂', di: karbon.di[17].clone(), ke: [4, 42] }, { teks: 'RuBisCO', di: v3(1.05, 1.3, 0.2), ke: [-10, 60] })
    else if (t < 1.4) label.push({ teks: '6 molekul 3-PGA', di: karbon.di[3].clone(), ke: [-20, -46] }, terang ? { teks: '6 ATP dan 6 NADPH', di: v3(2.7, -1.6, 0.4), ke: [-50, 48] } : { teks: 'ATP dan NADPH habis', di: v3(2.7, -1.6, 0.4), ke: [-60, 52] })
    else if (t < 2.4) label.push({ teks: t < 1.8 ? 'Menjadi G3P' : '5 G3P didaur', di: karbon.di[t < 1.8 ? 0 : 3].clone(), ke: [t < 1.8 ? -30 : 0, t < 1.8 ? 46 : -46] }, { teks: '1 G3P keluar', di: karbon.di[13].clone(), ke: [-70, 6] })
    else label.push({ teks: t > 2.8 ? '3 RuBP lagi' : 'Disusun ulang', di: karbon.di[BARU[1][0]].clone(), ke: [-34, t > 2.8 ? 46 : -64] }, { teks: 'Bahan gula', di: karbon.di[13].clone(), ke: [-70, 6] }, { teks: '3 ATP', di: v3(-2.7, -0.5, 0.4), ke: [0, 42] })
    return label
  }, (a) => {
    if (a.terang !== undefined) terang = a.terang !== false
  }, () => (terang ? 3 : 1.25))
}

const BUAT: Record<string, () => Adegan> = { energi: adeganEnergi, enzim: adeganEnzim, krebs: adeganKrebs, elektron: adeganElektron, fermentasi: adeganFermentasi, terang: adeganTerang, calvin: adeganCalvin }
export const buatAdegan = (bagian: string): Adegan => BUAT[bagian]()
