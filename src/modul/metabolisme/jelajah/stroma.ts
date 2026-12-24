import * as THREE from 'three'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, panah, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatAtp } from '../../transpor-membran/benda.ts'
import { WARNA_CAHAYA, buatPutaranCalvin, buatRoda, papan } from '../adegan.ts'
import { HIJAU, buatFoton, buatKarbon, buatRubisco, buatTruk } from '../benda.ts'
import { TAHAP_FOTO, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Meja siklus Calvin
const [RUBISCO, WADAH] = [v3(1.0, 1.72, 0), v3(2.75, -2.75, 0.2)]
/** Rumah tiap CO2 sebelum diantar, dan G3P yang boleh keluar. */
const RUMAH_CO2 = [v3(-1.7, -1.6, 0.2), v3(-0.35, -2.3, 0.2), v3(1, -1.6, 0.2)]
const RUMAH_G3P = v3(0.83, -2.47, 0.1)

function buatMeja() {
  const grup = new THREE.Group()
  const karbon = buatPutaranCalvin()
  const rubisco = buatRubisco()
  rubisco.position.copy(RUBISCO).setZ(-0.55)
  const [atp, truk, atp2] = [buatAtp(), buatTruk('NADP⁺', 'NADPH', '#8fd46a'), buatAtp()]
  atp.grup.scale.setScalar(0.86)
  atp2.grup.scale.setScalar(0.86)
  truk.grup.scale.setScalar(0.9)
  atp.grup.position.set(2.35, -0.98, 0.4)
  truk.grup.position.set(2.4, -1.66, 0.3)
  atp2.grup.position.set(-3, -2.95, 0.4)
  // Mangkuk gula yang sisi depannya rendah, supaya G3P yang masuk tetap terlihat.
  const wadah = new THREE.Group()
  const nama = cetak('Gula', 0.3)
  nama.position.set(0, -0.36, 0.56)
  wadah.add(gambar([[cakram(0.72, 0.6, 0.98).translate(0, -0.36, 0), '#ffe9b0'], [new THREE.TorusGeometry(0.97, 0.09, 10, 36).rotateX(Math.PI / 2).translate(0, -0.06, 0), '#f1b93a']]), nama)
  wadah.position.copy(WADAH).setZ(-0.2)
  grup.add(papan(8.6, 7.1, 0, 0, '#d9f3b8', -1.4), karbon.grup, rubisco, atp.grup, truk.grup, atp2.grup, wadah)
  return {
    grup,
    karbon,
    wadah,
    /** `t` seperti di pelajarannya. `beri`: energi yang sudah dipakai. */
    detak(t: number, ikat: number[], co2: THREE.Vector3[], keluar: THREE.Vector3, beri: number, beri2: number, waktu: number) {
      karbon.susun(t, waktu, { ikat: (k) => ikat[k], co2, keluar })
      rubisco.rotation.y = waktu * 0.3 + (ikat[0] + ikat[1] + ikat[2]) * 2.1
      rubisco.scale.setScalar(1.02 + Math.max(...ikat.map((u) => Math.sin(u * Math.PI))) * 0.12)
      atp.akhir.visible = beri < 0.5
      truk.isi(1 - lunak(beri))
      atp2.akhir.visible = beri2 < 0.5
    },
    fosfat: atp.grup.position,
    fosfat2: atp2.grup.position,
  }
}

// ================================================================ Dua tahap berdampingan
function buatTahap(alat: Alat) {
  const grup = new THREE.Group()
  const [terang, calvin] = [new THREE.Group(), new THREE.Group()]
  terang.add(gambar(Array.from({ length: 5 }, (_, i): Bagian => [cakram(1.15, 0.4).translate(0, (i - 2) * 0.47 - 0.35, 0), i % 2 ? '#3f9d5f' : '#58bd78'])))
  const foton = [WARNA_CAHAYA.merah, WARNA_CAHAYA.biru].map((w, i) => {
    const f = buatFoton(w)
    f.scale.setScalar(1.25)
    f.rotation.z = 0.3
    f.position.set(-0.55 + i * 0.9, 1.35, 0.6)
    terang.add(f)
    return f
  })
  const roda = buatRoda(1.15, HIJAU)
  const rubisco = buatRubisco()
  rubisco.scale.setScalar(0.62)
  const g3p = buatKarbon(3, [[0, 1], [1, 2]], 0.2)
  calvin.add(roda, rubisco, g3p.grup)
  terang.position.x = -2.05
  calvin.position.x = 2.05
  grup.add(papan(3.7, 5, -2.05, 0, '#e8f7cf', -1.4), papan(3.7, 5, 2.05, 0, '#cdeedb', -1.4), terang, calvin)
  return {
    grup,
    detak(siapa: string, u: number, goyang: number, waktu: number) {
      const w = alat.still ? 0 : waktu
      const pantul = Math.sin(Math.min(1, u * 1.5) * Math.PI)
      foton.forEach((f, i) => (f.position.y = 1.35 - (siapa === 'terang' ? pantul * 0.6 : 0) + Math.sin(w * 2 + i) * 0.07))
      roda.rotation.z = -w * 0.5 - (siapa === 'calvin' ? lunak(u) * Math.PI * 2 : 0)
      rubisco.rotation.y = w * 0.4
      for (let i = 0; i < 3; i++) g3p.di[i].set((i - 1) * 0.42, -1.95 + (i % 2 ? 0.1 : -0.1) + (siapa === 'calvin' ? pantul * 0.25 : 0), 0.3)
      g3p.segarkan(() => 1)
      for (const [g, nama] of [[terang, 'terang'], [calvin, 'calvin']] as const) {
        g.scale.setScalar(1 + (siapa === nama ? pantul * 0.16 : 0))
        g.rotation.z = alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.05
      }
    },
  }
}
const LABEL_TAHAP = (x: number): Label[] => [
  { teks: 'Reaksi terang', di: v3(x - 2.05, -2.85), ke: [0, 0], jenis: 'judul' },
  { teks: 'Siklus Calvin', di: v3(x + 2.05, -2.85), ke: [0, 0], jenis: 'judul' },
]

// ================================================================ Ruangnya
const [MEJA, TAHAP] = [0, 22]
const KOTAK: Record<number, Kotak> = { [MEJA]: [8.2, 7, 0, -0.05], [TAHAP]: [8, 6.4, TAHAP, -0.15] }
/** Jarak tarikan untuk menyusun lima G3P kembali menjadi RuBP. */
const TARIKAN = 3.2

export function ruangStroma(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [meja, tahap] = [buatMeja(), buatTahap(alat)]
  tahap.grup.position.x = TAHAP
  const co2 = RUMAH_CO2.map((p) => p.clone())
  const keluar = RUMAH_G3P.clone()
  let [n, t, tTuju, beri, maju, tunggu, goyang, dorong, hitung] = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  const ikat = [0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto, terkirim] = [true, false, false]
  let pegang: number | null = null
  const terikat = [false, false, false]
  // Atomnya digambar oleh mejanya. Yang diseret hanya titik kosong yang diikuti karbonnya.
  const gas = buatSeret(alat, co2.map((p) => ({ m: new THREE.Object3D(), rumah: p.clone() })), 0.55, () => [{ id: 0, di: RUBISCO }], (i) => {
    terikat[i] = true
    alat.tindak('fiksasi')
  })
  const panen = buatSeret(alat, [{ m: new THREE.Object3D(), rumah: RUMAH_G3P }], 0.6, () => [{ id: 0, di: WADAH }], () => {
    terkirim = true
    alat.tindak('keluar')
  })
  const arah = panah(1.2, KUNING, 0.09)
  arah.rotation.z = Math.PI
  grup.add(meja.grup, tahap.grup, arah)
  const panggung = buatPanggung(alat, KOTAK, MEJA)
  const menarik = () => langkah === 'daur' && !tunggu && maju < 1

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('stroma'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 4 ? TAHAP_FOTO.length : ke === 4 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      n = ke > 0 ? 3 : sudah
      if (mulai) for (let i = 0; i < n; i++) (terikat[i] = true), (ikat[i] = 1), co2[i].copy(RUBISCO), Object.assign(gas.isi[i], { habis: true })
      if (l?.id === langkah) return
      if (!mulai) tunggu = { fiksasi: 1.5, reduksi: 0.9, keluar: 0.7, daur: 1.6 }[langkah] ?? 0
      langkah = l?.id ?? ''
      tTuju = [0, 1, 2, 2, 3][Math.min(ke, 4)]
      if (ke > 1) beri = 1
      if (ke > 2) (terkirim = true), keluar.copy(WADAH)
      if (ke > 3) maju = 1
      if (mulai) t = tTuju
      panggung.ke(ke > 3 ? TAHAP : MEJA)
      pegang = null
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 1.8) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))

      if (langkah === 'fiksasi') gas.detak(nyata, waktu)
      co2.forEach((p, i) => {
        if (!terikat[i]) p.copy(gas.isi[i].m.position)
        else ikat[i] = Math.min(1, ikat[i] + nyata / 1.4)
      })
      if (langkah === 'keluar') {
        panen.detak(nyata, waktu)
        if (!terkirim) keluar.copy(panen.isi[0].m.position)
      }
      if (terkirim) keluar.lerp(WADAH, alat.still ? 1 : 1 - Math.exp(-8 * nyata))
      if (menarik() && (oto || dorong > 0) && pegang === null) maju = Math.min(1, maju + nyata * 0.42)
      if (langkah === 'daur' && !tunggu && maju >= 1 && t > 2.9) alat.tindak('daur')
      const tuju = langkah === 'daur' ? 2 + maju : langkah === 'reduksi' ? 1 + beri : tTuju
      // Tahap berikutnya menunggu CO2 terakhir selesai terikat. Susunan karbonnya di t = 1 sama persis.
      t = langkah !== 'fiksasi' && Math.min(...ikat) >= 1 ? kejar(Math.max(t, 1), tuju, 8) : 0

      meja.grup.visible = panggung.tampak(MEJA)
      if (meja.grup.visible) meja.detak(t, ikat, co2, keluar, beri, clamp(t - 2, 0, 1), waktu)
      arah.visible = menarik() && pegang === null && !oto && dorong <= 0
      arah.position.set(-1.9 + (alat.still ? 0 : Math.sin(waktu * 4) * -0.12), -2.1, 0.9)
      tahap.grup.visible = panggung.tampak(TAHAP)
      if (tahap.grup.visible) tahap.detak(jawab ? TAHAP_FOTO[jawab.ke].aksi : '', jawab ? jawab.u : 0, langkah === 'beda' ? goyang : 0, waktu)

      const { di } = meja.karbon
      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === TAHAP) label.push(...LABEL_TAHAP(TAHAP))
      else if (langkah === 'fiksasi' || t < 1) {
        const sisa = ikat.findIndex((u) => u < 0.3)
        label.push({ teks: 'RuBisCO', di: RUBISCO.clone().add(v3(0.6, 0.6)), ke: [60, -26] })
        if (sisa >= 0) label.push({ teks: 'RuBP, 5 karbon', di: di[sisa * 5].clone(), ke: [-66, 0] })
        if (gas.pegang) label.push({ teks: 'Lepaskan di RuBisCO', di: RUBISCO.clone().add(v3(-0.4, -0.7)), ke: [-40, 70] })
        else if (sisa >= 0) label.push({ teks: 'CO₂', di: co2[sisa].clone(), ke: [0, 46] })
        if (ikat[0] > 0.9) label.push({ teks: '3-PGA', di: di[0].clone(), ke: [34, 58] })
      } else if (langkah === 'reduksi') label.push({ teks: t < 1.5 ? '6 molekul 3-PGA' : 'Menjadi G3P', di: di[t < 1.5 ? 0 : 2].clone(), ke: t < 1.5 ? [-84, 0] : [-30, -52] }, ...(t < 1.4 ? [{ teks: '6 ATP dan 6 NADPH', di: v3(1.8, -1.3, 0.4), ke: [-96, 0] as const }] : []))
      else if (langkah === 'keluar') label.push(panen.pegang ? { teks: 'Masukkan ke wadah', di: WADAH.clone(), ke: [-30, -92] } : { teks: 'G3P, 3 karbon', di: keluar.clone().add(v3(-0.3, -0.1)), ke: [-60, 48] })
      else label.push(t > 2.75 ? { teks: '3 RuBP lagi', di: di[0].clone(), ke: [-54, 0] } : { teks: '5 G3P', di: di[0].clone(), ke: [-30, -46] }, { teks: '3 ATP', di: meja.fosfat2.clone(), ke: [74, 8] })
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (tunggu || jawab) return null
        if (langkah === 'fiksasi') return gas.bidik()
        if (langkah === 'keluar') return panen.bidik()
        return menarik() ? { di: v3(-0.3, -2.1, 0), r: 1.3, kena: pegang !== null } : null
      },
      tekan(p) {
        if (tunggu) return
        if (langkah === 'fiksasi') gas.tekan(p)
        else if (langkah === 'keluar') panen.tekan(p)
        else if (menarik()) ((oto = false), (pegang = alat.keBidang(p).x + maju * TARIKAN))
      },
      gerak(p) {
        gas.gerak(p)
        panen.gerak(p)
        if (pegang !== null && menarik()) maju = clamp((pegang - alat.keBidang(p).x) / TARIKAN, maju, 1)
      },
      lepas(p, ketuk) {
        gas.lepas(p, ketuk)
        panen.lepas(p, ketuk)
        pegang = null
      },
      alirkan: (u) => void (langkah === 'reduksi' && (beri = u)),
      bantu() {
        if (tunggu) return
        if (langkah === 'fiksasi') gas.bantu()
        else if (langkah === 'keluar') panen.bantu()
        else oto = menarik()
      },
      maju: () => maju,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.6, 3.6]
export function latihanStroma(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [meja, tahap] = [buatMeja(), buatTahap(alat)]
  const co2 = RUMAH_CO2.map((p) => p.clone())
  let [tempuh, ikat] = [0, 0]
  const kenop = buatAyunan(alat, 'x', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  const seret = buatSeret(alat, [{ m: new THREE.Object3D(), rumah: RUMAH_CO2[1].clone() }], 0.55, () => [{ id: 0, di: RUBISCO }], () => latihan.beres())
  grup.add(meja.grup, tahap.grup)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [8.4, 7.2, 0, -0.05],
    ganti() {
      ;[tempuh, ikat] = [0, 0]
      seret.ulang()
      kenop.lepas()
    },
    detak(p, u, nyata, waktu) {
      const dua = p === 'tunjuk' || p === 'dua'
      tahap.grup.visible = dua
      meja.grup.visible = !dua
      if (dua) {
        tahap.detak(p === 'dua' ? 'calvin' : 'terang', u * 0.66, 0, waktu)
        return LABEL_TAHAP(0)
      }
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        co2[1].copy(seret.isi[0].m.position)
        if (seret.isi[0].habis) ikat = Math.min(1, ikat + nyata / 1.4)
        meja.detak(0, [0, ikat, 0], co2, RUMAH_G3P, 0, 0, waktu)
        return ikat > 0 ? [] : [{ teks: 'CO₂', di: co2[1].clone(), ke: [0, 46] }, { teks: 'RuBisCO', di: RUBISCO.clone().add(v3(0.6, 0.6)), ke: [60, -26] }]
      }
      const tarik = p === 'kepal' ? clamp(0.5 - kenop.kini / (2 * LUAS), 0, 1) : 0
      const beri = p === 'telapak' ? lunak(u) : 1
      meja.detak(p === 'telapak' ? 1 + beri : p === 'kepal' ? 2 + tarik : 3, [1, 1, 1], co2, p === 'telapak' ? RUMAH_G3P : WADAH, beri, tarik, waktu)
      return p === 'telapak' ? [{ teks: '6 ATP dan 6 NADPH', di: v3(1.8, -1.3, 0.4), ke: [-96, 0] }] : p === 'kepal' ? [{ teks: '5 G3P', di: meja.karbon.di[0].clone(), ke: [-20, 46] }] : []
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: v3(lerp(-0.3, -1.4, 0.5 - kenop.kini / (2 * LUAS)), -1.2, 0), r: 1.3, kena: kenop.dipegang }),
        tekan: kenop.tekan,
        gerak: kenop.gerak,
        lepas: kenop.lepas,
        maju: () => clamp(tempuh / JAUH, 0, 1),
        bantu() {
          tempuh = JAUH
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
