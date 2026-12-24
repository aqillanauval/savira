import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang, Titik } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { air, buatAtp, buatMembran, oksigen } from '../../transpor-membran/benda.ts'
import { WARNA_CAHAYA, buatMembranMesin, papan } from '../adegan.ts'
import { buatFoton, buatTruk, elektron } from '../benda.ts'
import { CAHAYA, HENTIAN, HUJAN, TANGKAP, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
type Warna = keyof typeof WARNA_CAHAYA

// ================================================================ Hujan foton
const [REL, Y_ANTENA, ATAS] = [2.75, -1.55, 3.05]
/** Tempat jatuhnya tiap foton. Yang berurutan cukup berjauhan supaya antenanya harus digeser, tetapi tetap terkejar. */
const JATUH = [-1.5, 1.2, -0.2, -2.2, 0.6, 2.3, 0.4, -1.9]
const [JEDA, LAJU] = [1.25, 1.75]

/** Antena: sekumpulan klorofil yang duduk di membran, terbuka ke atas seperti mangkuk. */
function buatAntena() {
  const g = new THREE.Group()
  const butir = Array.from({ length: 9 }, (_, i): Bagian[] => {
    const a = lerp(Math.PI * 1.03, Math.PI * 1.97, i / 8)
    const [x, y] = [Math.cos(a) * 1.02, 0.62 + Math.sin(a) * 0.86]
    return [[bola(0.27, x, y, 0, 1, 1, 0.9), i % 2 ? '#3fa35f' : '#69c884']]
  }).flat()
  g.add(gambar([...butir, [new RoundedBoxGeometry(0.72, 0.8, 0.6, 4, 0.2).translate(0, -0.72, 0), '#2f8a4e']]))
  return g
}
const buatMatahari = () => {
  const g = new THREE.Group()
  const sinar = gambar(Array.from({ length: 10 }, (_, i): Bagian => [new THREE.ConeGeometry(0.13, 0.36, 10).translate(0, 0.86, 0).rotateZ((i / 10) * Math.PI * 2), KUNING]))
  g.add(gambar([[bola(0.58, 0, 0, 0, 1, 1, 0.6), '#ffd84d']]), sinar)
  return { grup: g, sinar }
}

const xWadah = (i: number) => (i - (TANGKAP - 1) / 2) * 0.62 - 1.1
function buatHujan(kena: (warna: Warna) => void) {
  const grup = new THREE.Group()
  const [antena, matahari, membran] = [buatAntena(), buatMatahari(), buatMembran(18, 4)]
  matahari.grup.position.set(-3, 3.1, -0.4)
  membran.mesh.position.y = -2.75
  const foton = HUJAN.map((w) => {
    const g = new THREE.Group()
    const isi = buatFoton(WARNA_CAHAYA[w])
    isi.scale.setScalar(1.35)
    g.add(isi)
    grup.add(g)
    return { g, w, y: 9, mulai: 0, pantul: 0, habis: true }
  })
  const lompat = elektron(0.22)
  const wadah = gambar(Array.from({ length: TANGKAP }, (_, i): Bagian => [new THREE.TorusGeometry(0.21, 0.05, 8, 22).translate(xWadah(i), -4.05, 0.2), '#8aa0bb']))
  const isi = Array.from({ length: TANGKAP }, (_, i) => {
    const e = elektron(0.17)
    e.position.set(xWadah(i), -4.05, 0.2)
    grup.add(e)
    return e
  })
  grup.add(antena, matahari.grup, membran.mesh, lompat, wadah)
  let [ke, tunggu, lonjak, xLompat] = [0, 0.4, 0, 0]
  return {
    grup,
    /** Tempat jatuh foton berguna yang paling bawah, untuk antena yang bergerak sendiri. */
    berikut() {
      const f = foton.filter((x) => !x.habis && !x.pantul && x.w !== 'hijau' && x.y > Y_ANTENA + 0.4).sort((a, b) => a.y - b.y)[0]
      return f ? f.g.position.x : 0
    },
    ulang() {
      for (const f of foton) Object.assign(f, { y: 9, pantul: 0, habis: true })
      ;[ke, tunggu] = [0, 0.4]
    },
    detak(x: number, jalan: boolean, terisi: number, nyata: number, waktu: number, still: boolean) {
      antena.position.set(x, Y_ANTENA, 0.2)
      membran.ombak(waktu)
      matahari.sinar.rotation.z = waktu * 0.2
      if (jalan && (tunggu -= nyata) <= 0) {
        const f = foton[ke % foton.length]
        Object.assign(f, { y: ATAS, pantul: 0, habis: false })
        f.g.position.x = JATUH[ke % JATUH.length]
        ke++
        tunggu = JEDA
      }
      for (const f of foton) {
        f.g.visible = !f.habis
        if (f.habis) continue
        if (f.pantul) {
          // Hijau terpental ke samping atas.
          f.pantul += nyata * 1.1
          f.g.position.set(f.g.position.x + nyata * 1.9 * (f.g.position.x > 0 ? -1 : 1), f.g.position.y + nyata * 2.7, 0.7)
          f.g.rotation.z = Math.PI + (f.g.position.x > 0 ? 0.62 : -0.62)
          if (f.pantul > 2) f.habis = true
          continue
        }
        f.y -= nyata * LAJU
        f.g.position.set(f.g.position.x, f.y, 0.7)
        f.g.rotation.z = 0
        if (jalan && f.y < Y_ANTENA + 0.35 && f.y > Y_ANTENA - 0.35 && Math.abs(f.g.position.x - x) < 0.95) {
          if (f.w === 'hijau') f.pantul = 0.01
          else {
            f.habis = true
            ;[lonjak, xLompat] = [1, x]
          }
          kena(f.w)
        } else if (f.y < -2.4) f.habis = true
      }
      lonjak = Math.max(0, lonjak - nyata * 1.25)
      lompat.visible = lonjak > 0
      const u = 1 - lonjak
      const tujuan = isi[clamp(terisi - 1, 0, TANGKAP - 1)].position
      lompat.position.set(lerp(xLompat, tujuan.x, lunak(clamp(u * 1.6 - 0.6, 0, 1))), u < 0.4 ? Y_ANTENA + 0.6 + Math.sin(u * 2.5 * Math.PI) * 0.9 : lerp(Y_ANTENA + 0.6, tujuan.y, lunak((u - 0.4) / 0.6)), 0.9)
      isi.forEach((e, i) => {
        e.visible = i < terisi - (lonjak > 0.05 ? 1 : 0)
        e.scale.setScalar(still ? 1 : 1 + Math.sin(waktu * 4 + i) * 0.05)
      })
    },
    antena: () => antena.position,
  }
}

// ================================================================ Mesin di membran
const N_PROTON = 12
const acak = (i: number) => {
  const x = Math.sin(i * 91.7 + 3.1) * 43758.5
  return x - Math.floor(x)
}
/** Membran tilakoid: air dipecah di kiri, elektron berjalan ke kanan, dan ATP dirakit di ujungnya. */
function buatSelaput() {
  const grup = new THREE.Group()
  const m = buatMembranMesin(true)
  const X = m.kompleks.map((k) => k.position.x)
  const truk = buatTruk('NADP⁺', 'NADPH', '#8fd46a')
  truk.grup.position.set(1.55, 2.35, 0.5)
  const atp = buatAtp()
  atp.grup.scale.setScalar(0.86)
  const [tetes, gas, foton] = [[air(1.3), air(1.3)], oksigen(1.5), buatFoton(WARNA_CAHAYA.merah)]
  grup.add(papan(10.4, 3.7, 0, 1.9, '#e3f6c9', -1.3), papan(10.4, 3.7, 0, -1.8, '#bfe6cb', -1.3), m.grup, truk.grup, atp.grup, gas, foton, ...tetes)
  m.e.forEach((e) => (e.visible = false))
  /** Tempat elektronnya singgah: fotosistem II, sitokrom, fotosistem I, lalu truk NADP⁺. */
  const singgah = [v3(X[0], 0.25, 0.95), v3(X[1], 0.25, 0.95), v3(X[2], 0.25, 0.95), v3(1.55, 2.5, 0.95)]
  const p = v3(0, 0)
  let putar = 0
  return {
    grup,
    singgah,
    tetes,
    gas,
    atp: atp.grup.position,
    truk: truk.grup,
    /** `pecah`: airnya. `pompa`: proton yang sudah dipompa. `angkat`: foton kedua. `isi`: NADP⁺. `jadi`: ATP. */
    detak(pecah: number, pompa: number, angkat: number, isi: number, jadi: number, nyata: number, waktu: number) {
      m.membran.ombak(waktu)
      m.q.position.set((X[0] + X[1]) / 2, Math.sin(waktu * 2) * 0.06, 0.55)
      m.c.position.set((X[1] + X[2]) / 2, -1.28 + Math.sin(waktu * 1.8) * 0.05, 0.4)
      tetes.forEach((x, i) => {
        x.visible = pecah < 0.6
        const goyang = pecah > 0.15 ? Math.sin(waktu * 34 + i) * 0.05 * pecah : 0
        x.position.set(X[0] - 0.42 + i * 0.86 + goyang, -2.15 + Math.sin(waktu * 1.4 + i) * 0.05, 0.6)
      })
      gas.visible = pecah >= 0.6
      gas.position.set(X[0] - lunak(clamp(pecah * 2.5 - 1.5, 0, 1)) * 0.3, -2.75, 0.6)
      m.H.forEach((h, i) => {
        const lumen = v3(-2.1 + (i / (N_PROTON - 1)) * 4.3, -1.75 - acak(i + 5) * 1.2, 0.3)
        if (i < 4) {
          h.visible = pecah >= 0.6
          p.lerpVectors(v3(X[0] + (i - 1.5) * 0.3, -2.2, 0.7), lumen, lunak(clamp(pecah * 2.5 - 1.5, 0, 1)))
        } else {
          h.visible = true
          const luar = v3(-2.4 + (i - 4) * 0.36, 1.7 + acak(i) * 1.05, 0.3)
          const u = clamp(pompa * 1.9 - (i - 4) * 0.12, 0, 1)
          if (u < 0.5) p.lerpVectors(luar, v3(X[1] + 0.1, 0, 0.75), u * 2)
          else p.lerpVectors(v3(X[1] + 0.1, 0, 0.75), lumen, u * 2 - 1)
        }
        const ikut = N_PROTON - 1 - i
        if (ikut < 7 && jadi > 0) {
          const k = clamp(jadi * 1.7 - ikut * 0.11, 0, 1)
          const xs = m.sintase.grup.position.x
          const [pintu, dasar] = [v3(xs + 0.52, -1.25, 0.6), v3(xs + 0.75 + (ikut % 2) * 0.42, 1.5 + Math.floor(ikut / 2) * 0.42, 0.5)]
          if (k < 0.4) p.lerp(pintu, k / 0.4)
          else p.lerpVectors(pintu, dasar, (k - 0.4) / 0.6)
        }
        h.position.copy(p)
        h.position.y += Math.sin(waktu * 1.8 + i * 1.3) * 0.05
      })
      putar += nyata * 4 * (jadi > 0.05 && jadi < 1 ? 1 : jadi >= 1 ? 0.25 : 0)
      m.sintase.putar(putar + (nyata ? 0 : jadi * 4))
      foton.visible = angkat > 0 && angkat < 1
      foton.position.set(X[2] + 0.1 - (1 - angkat) * 0.4, lerp(2.4, 0.9, lunak(angkat)), 1)
      foton.rotation.z = 0.25
      truk.isi(isi)
      atp.grup.position.set(m.sintase.grup.position.x - 0.55, 2.95, 0.9)
      atp.akhir.visible = jadi > 0.6
    },
  }
}

// ================================================================ Daun dan matanya
/** Daun besar yang menerima cahaya, dan mata yang melihat pantulannya. */
function buatHelai(alat: Alat) {
  const grup = new THREE.Group()
  const tepian = [[-3, -0.5], [-2, 0.62], [-0.4, 1.06], [1.4, 0.78], [3.1, -0.35], [1.5, -0.98], [-0.4, -1.2], [-2, -0.95]].map(([x, y]) => v3(x, y))
  const bentuk = new THREE.Shape(new THREE.CatmullRomCurve3(tepian, true).getPoints(80).map((p) => new THREE.Vector2(p.x, p.y)))
  const daun = new THREE.Group()
  daun.add(
    gambar([
      [new THREE.ExtrudeGeometry(bentuk, { depth: 0.24, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }), '#6cc46f'],
      [pipa([v3(-3.7, -0.75, 0.32), v3(-2.4, -0.4, 0.32), v3(0, -0.08, 0.32), v3(2.9, -0.32, 0.32)], 0.075, 40, 8), '#3f9d5f'],
      ...[-1.6, -0.5, 0.6, 1.6].flatMap((x): Bagian[] => [1, -1].map((s) => [pipa([v3(x, -0.2, 0.31), v3(x + 0.42, -0.2 + s * 0.36, 0.31), v3(x + 0.62, -0.2 + s * 0.62, 0.31)], 0.045, 14, 6), '#3f9d5f'])),
    ]),
  )
  daun.position.y = -1.5
  daun.rotation.x = -0.42
  const mata = new THREE.Group()
  const kelopak = gambar([[bola(0.62, 0, 0, 0, 1.35, 1, 0.7), '#ffffff'], [cakram(0.34, 0.12).rotateX(Math.PI / 2).translate(0, 0, 0.42), '#8a5a35'], [cakram(0.17, 0.12).rotateX(Math.PI / 2).translate(0, 0, 0.5), '#1f1c1d']])
  mata.add(kelopak)
  mata.position.set(2.75, 1.7, 0.4)
  const foton = Object.fromEntries(Object.entries(WARNA_CAHAYA).map(([w, c]) => [w, [-0.7, 0.7].map(() => {
    const f = bungkus(buatFoton(c))
    f.children[0].scale.setScalar(1.7)
    grup.add(f)
    return f
  })]))
  const loncat = [0, 1].map(() => elektron(0.24))
  grup.add(daun, mata, ...loncat)
  return {
    grup,
    mata: mata.position,
    /** `u`: 0 menunggu, 1 selesai. `campur`: foton keduanya berwarna lain. */
    detak(warna: Warna, campur: Warna, u: number, goyang: number, waktu: number) {
      const w = alat.still ? 0 : waktu
      const pantul = warna === 'hijau'
      for (const isi of Object.values(foton)) for (const f of isi) f.visible = false
      ;[warna, campur].forEach((c, i) => {
        const f = foton[c][i]
        const turun = lunak(clamp(u * 2.2 - i * 0.12, 0, 1))
        const x = -1.5 + i * 1.3
        f.visible = pantul || turun < 0.96
        f.rotation.z = 0.32
        f.position.set(x + turun * 0.75, lerp(1.15 + Math.sin(w * 1.5 + i) * 0.08, -0.95, turun), 0.9)
        if (pantul && turun >= 1) {
          const b = clamp((u * 2.2 - i * 0.12 - 1) * 1.05, 0, 1)
          f.position.set(lerp(x + 0.75, mata.position.x - 0.35, b), lerp(-0.95, mata.position.y - 0.35, b), 1)
          f.rotation.z = Math.PI - 0.82
          f.visible = b < 0.97
        }
      })
      const naikan = clamp(u * 1.8 - 0.8, 0, 1)
      loncat.forEach((e, i) => {
        e.visible = !pantul && naikan > 0.02 && naikan < 1
        e.position.set(-0.75 + i * 1.3, -1.1 + Math.sin(naikan * Math.PI) * 1.7, 1)
      })
      daun.scale.setScalar(1 + (pantul ? 0 : Math.sin(naikan * Math.PI) * 0.05))
      daun.rotation.z = Math.sin(w * 0.9) * 0.02 + (alat.still ? 0 : Math.sin(goyang * 26) * goyang * 0.05)
      kelopak.scale.setScalar(1 + (pantul ? Math.sin(clamp(u * 3 - 2, 0, 1) * Math.PI) * 0.25 : 0))
    },
  }
}

// ================================================================ Ruangnya
const [HUJANAN, SELAPUT, HELAI] = [0, 22, 44]
const KOTAK: Record<number, Kotak> = { [HUJANAN]: [7.5, 8.4, 0, -0.3], [SELAPUT]: [8.7, 7.2, SELAPUT + 0.1, 0.1], [HELAI]: [8, 6.4, HELAI, 0.2] }

export function ruangTilakoid(alat: Alat): Ruang {
  const grup = new THREE.Group()
  let [x, tertangkap, tunggu, goyang, dorong, hitung, n] = [0, 0, 0, 0, 0, 0, 0]
  let [pecah, pecahTuju, pompa, angkat, isi, jadi] = [0, 0, 0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto, hijau] = [true, false, 0]
  let pegang: number | null = null
  const hujan = buatHujan((w) => {
    // Penjelasan foton hijau cukup dua kali, supaya pesannya tidak berganti terus.
    if (w === 'hijau') return void (hijau++ < 2 && alat.tindak('hijau'))
    tertangkap++
  })
  const mesin = buatSelaput()
  const helai = buatHelai(alat)
  mesin.grup.position.x = SELAPUT
  helai.grup.position.x = HELAI
  const di = (p: THREE.Vector3) => p.clone().setX(p.x + SELAPUT)
  const bola2 = bungkus(elektron(0.3))
  const antar = buatSeret(alat, [{ m: bola2, rumah: di(mesin.singgah[0]) }], 0.5, () => HENTIAN.map((_, i) => ({ id: i, di: di(mesin.singgah[i + 1]) })), (_, tujuan) => {
    const lama = n
    alat.tindak(HENTIAN[tujuan].aksi)
    // Elektronnya tinggal di perhentian barunya, atau pulang ke perhentian yang tadi.
    if (n !== lama) antar.isi[0].rumah.copy(di(mesin.singgah[n]))
    antar.kembali(0)
  })
  grup.add(hujan.grup, mesin.grup, helai.grup, bola2)
  const panggung = buatPanggung(alat, KOTAK, HUJANAN)
  const menangkap = () => langkah === 'tangkap' && tertangkap < TANGKAP
  const mengantar = () => langkah === 'antar' && !tunggu

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('tilakoid'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? CAHAYA.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      const baru = ke > 2 ? HENTIAN.length : ke === 2 ? sudah : 0
      if (baru > n && !mulai) tunggu = [1.5, 1.5, 3][baru - 1]
      n = baru
      if (l?.id === langkah) return
      if (!mulai) tunggu = Math.max(tunggu, { tangkap: 1, air: 1 }[langkah] ?? 0)
      langkah = l?.id ?? ''
      panggung.ke(ke > 2 ? HELAI : ke > 0 ? SELAPUT : HUJANAN)
      if (ke > 0) tertangkap = TANGKAP
      if (ke > 1) pecahTuju = 1
      if (mulai) [pecah, pompa, isi, jadi] = [pecahTuju, n > 0 ? 1 : 0, n > 2 ? 1 : 0, n > 2 ? 1 : 0]
      antar.isi[0].rumah.copy(di(mesin.singgah[n]))
      if (mulai) antar.ulang()
      pegang = null
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((a) => Math.max(0, a))
      if (jawab && (jawab.u += nyata / 2.1) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))

      if (menangkap() && (oto || dorong > 0) && pegang === null) x = damp(x, hujan.berikut(), 5, nyata)
      hujan.grup.visible = panggung.tampak(HUJANAN)
      if (hujan.grup.visible) hujan.detak(x, menangkap(), tertangkap, nyata, waktu, alat.still)
      if (langkah === 'tangkap' && tertangkap >= TANGKAP) alat.tindak('tangkap')

      mesin.grup.visible = panggung.tampak(SELAPUT)
      pecah = kejar(pecah, pecahTuju, 7)
      pompa = kejar(pompa, n > 0 ? 1 : 0, 2.2)
      // Foton kedua datang begitu elektronnya sampai di fotosistem I.
      angkat = n > 1 ? Math.min(1, angkat + nyata / 1.1) : 0
      isi = kejar(isi, n > 2 ? 1 : 0, 6)
      jadi = n > 2 ? Math.min(1, jadi + nyata / 2.4) : 0
      if (mesin.grup.visible) mesin.detak(pecah, pompa, angkat, isi, jadi, nyata, waktu)
      bola2.visible = langkah === 'antar' || (langkah === 'air' && pecah > 0.75)
      if (langkah === 'antar') {
        antar.detak(nyata, waktu)
        const e = bola2.position
        if (goyang && !alat.still) e.x += Math.sin(goyang * 26) * goyang * 0.05
        // Elektron yang baru diangkat foton melompat di tempatnya.
        if (!antar.pegang && n === 2 && angkat < 1 && angkat > 0.5) e.y += Math.sin((angkat - 0.5) * 2 * Math.PI) * 0.09
      } else bola2.position.copy(di(mesin.singgah[0]))

      helai.grup.visible = panggung.tampak(HELAI)
      if (helai.grup.visible) {
        const nomor = jawab ? jawab.ke : Math.min(hitung, CAHAYA.length - 1)
        const { warna } = CAHAYA[nomor]
        helai.detak(warna, nomor === 3 ? 'biru' : warna, jawab ? jawab.u : hitung === CAHAYA.length ? 1 : 0, langkah === 'cahaya' ? goyang : 0, waktu)
      }

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === HUJANAN) label.push({ teks: 'Antena klorofil', di: v3(x + 0.5, Y_ANTENA - 0.6, 0.5), ke: [x > 0.8 ? -120 : 74, 26] }, { teks: `${tertangkap} dari ${TANGKAP} foton`, di: v3(2.35, -4.05, 0.3), ke: [0, 0], jenis: 'judul' })
      else if (panggung.kini === SELAPUT) {
        label.push({ teks: 'Stroma', di: v3(SELAPUT - 3.4, 3.1), ke: [0, 0], jenis: 'judul' }, { teks: 'Lumen', di: v3(SELAPUT + 2.9, -3.05), ke: [0, 0], jenis: 'judul' })
        if (langkah === 'air') label.push(pecah < 0.6 ? { teks: '2 molekul air', di: di(mesin.tetes[1].position), ke: [70, 30] } : { teks: 'Oksigen', di: di(mesin.gas.position), ke: [62, 20] }, { teks: 'Fotosistem II', di: di(v3(mesin.singgah[0].x, 0.9, 0.6)), ke: [30, -70] })
        else if (jadi > 0.05 || n > 2) label.push({ teks: 'NADPH', di: di(mesin.truk.position).add(v3(-0.55, 0, 0)), ke: [-44, 0] }, { teks: jadi > 0.6 ? 'ATP jadi' : 'Merakit ATP', di: di(mesin.atp), ke: [0, -34] })
        else label.push({ teks: 'Kompleks sitokrom', di: di(v3(mesin.singgah[1].x, -0.95, 0.6)), ke: [-10, 84] }, { teks: 'Fotosistem I', di: di(v3(mesin.singgah[2].x, -0.95, 0.6)), ke: [40, 64] }, { teks: 'NADP⁺', di: di(mesin.truk.position).add(v3(-0.55, 0, 0)), ke: [-44, 0] })
      } else label.push({ teks: 'Matamu', di: helai.mata.clone().setX(HELAI + helai.mata.x), ke: [-10, -56] }, { teks: 'Daun', di: v3(HELAI - 2.2, -1.9, 0.4), ke: [-20, 56] })
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab) return null
        if (menangkap()) return { di: hujan.antena(), r: 0.95, kena: pegang !== null }
        // Lingkarannya menandai elektronnya. Memilih perhentian berikutnya adalah tugas siswa.
        if (mengantar()) return antar.pegang ? antar.bidik() : { di: bola2.position, r: 0.5, kena: false }
        return null
      },
      tekan(p) {
        if (menangkap()) ((oto = false), (pegang = alat.keBidang(p).x - x))
        else if (mengantar()) antar.tekan(p)
      },
      gerak(p) {
        antar.gerak(p)
        if (pegang !== null && menangkap()) x = clamp(alat.keBidang(p).x - pegang, -REL, REL)
      },
      lepas(p, ketuk) {
        antar.lepas(p, ketuk)
        pegang = null
      },
      alirkan: (u) => void (langkah === 'air' && (pecahTuju = u)),
      bantu(aksi) {
        if (mengantar()) {
          const i = HENTIAN.findIndex((h) => h.aksi === aksi)
          if (i >= 0) antar.isi[0].kirim = { id: i, di: di(mesin.singgah[i + 1]) }
        } else oto = menangkap()
      },
      maju: () => tertangkap / TANGKAP,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.9, 4.4]
export function latihanTilakoid(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [hujan, mesin, helai] = [buatHujan(() => {}), buatSelaput(), buatHelai(alat)]
  let tempuh = 0
  const kenop = buatAyunan(alat, 'x', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  const e = bungkus(elektron(0.3))
  const seret = buatSeret(alat, [{ m: e, rumah: mesin.singgah[0].clone() }], 0.5, () => [{ id: 0, di: mesin.singgah[1] }], () => latihan.beres())
  grup.add(hujan.grup, mesin.grup, helai.grup, e)
  const kotak: Kotak = [8.6, 8.2, 0, -0.3]
  const pegangSeret = { bidik: () => seret.bidik(), tekan: (p: Titik) => seret.tekan(p), gerak: (p: Titik) => seret.gerak(p), lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() }
  const latihan = buatLatihan(alat, {
    grup,
    kotak,
    ganti() {
      tempuh = 0
      seret.ulang()
      kenop.lepas()
      hujan.ulang()
    },
    detak(p, u, nyata, waktu) {
      hujan.grup.visible = p === 'telapak'
      helai.grup.visible = p === 'kepal' || p === 'jempol'
      mesin.grup.visible = !hujan.grup.visible && !helai.grup.visible
      e.visible = p === 'cubit'
      if (hujan.grup.visible) {
        hujan.detak(kenop.kini, true, 0, nyata, waktu, alat.still)
        return [{ teks: 'Antena klorofil', di: v3(kenop.kini + 0.5, Y_ANTENA - 0.6, 0.5), ke: [kenop.kini > 0.8 ? -120 : 74, 26] }]
      }
      if (helai.grup.visible) {
        helai.detak('merah', 'merah', p === 'kepal' ? u : 0, 0, waktu)
        return [{ teks: 'Daun', di: v3(-2.2, -1.9, 0.4), ke: [-20, 56] }]
      }
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        e.visible = true
      }
      mesin.detak(p === 'dua' ? u : 1, seret.isi[0].habis ? 1 : 0, 0, 0, 0, nyata, waktu)
      return p === 'dua' ? [{ teks: u < 0.6 ? '2 molekul air' : 'Oksigen', di: (u < 0.6 ? mesin.tetes[1] : mesin.gas).position.clone(), ke: [70, 30] }] : [{ teks: 'Kompleks sitokrom', di: v3(mesin.singgah[1].x, 0.95, 0.6), ke: [20, -76] }]
    },
    pegang: {
      cubit: pegangSeret,
      telapak: {
        bidik: () => ({ di: hujan.antena(), r: 0.95, kena: kenop.dipegang }),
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
