import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, v3 } from '../../../scenes/tinta.ts'
import { buatAyunan, buatLatihan, bungkus, geserLabel, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { lilitan } from '../../induksi-magnet/benda.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { naik } from '../../sintesis-protein/benda.ts'
import { arus } from '../adegan.ts'
import { GELAP, KARAT, KERTAS, WARNA_LOGAM, acak, balok, bentukPaku, buatElektron, buatEndapan, buatMeter, buatPolos, buatTabung, kawat } from '../benda.ts'
import { karat } from '../hitung.ts'
import { LAJU, PASANG_PELINDUNG, PELINDUNG } from './aturan.ts'
import { BESI_KAKI, CAT_PUDAR, CAT_ROBOT, KAYU, PASIR, buatCincin, buatRobot, buatSarang, buatTukik } from './benda.ts'
import { buatKerja, buatRak, latihAyun, latihSeret, type Pegang } from './kerangka.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const h0 = v3(0, 0)
/** Lebih terang dari besinya, supaya balok dan lilitannya terlihat. */
const SENG_BARU = '#e3e9f5'

/** Menggerakkan benda bolak-balik sampai seluruh jaraknya ditempuh. */
function buatGosok(alat: Alat, sumbu: 'x' | 'y', luas: number, jauh: number, di: (kini: number) => THREE.Vector3, r: number, selesai: () => void) {
  let tempuh = 0
  let usai = false
  const a = buatAyunan(alat, sumbu, luas, (d) => (tempuh = Math.min(jauh, tempuh + d)))
  const pegang: Pegang = { bidik: () => ({ di: di(a.kini), r, kena: a.dipegang }), tekan: a.tekan, gerak: a.gerak, lepas: a.lepas, maju: () => tempuh / jauh }
  return {
    pegang,
    get kini() {
      return a.kini
    },
    get u() {
      return tempuh / jauh
    },
    penuh: () => void ([tempuh, usai] = [jauh, true]),
    detak(nyata: number, aktif: boolean, jalan: boolean) {
      a.sendiri(nyata, aktif && jalan)
      if (aktif && !usai && tempuh >= jauh) {
        usai = true
        a.lepas()
        selesai()
      }
    },
  }
}

// ================================================================ Kaki dari dekat, lalu kaleng pakan
const SLOT = [v3(0, 0.35, 1.15), v3(0, -0.35, 1.5)]
const YS = 0.35
const RAK = PELINDUNG.map((_, i) => v3(-3 + i * 3, -4.15, 0.6))
const NAMA_RAK: Label[] = PELINDUNG.map((b, i) => ({ teks: b.pendek, di: RAK[i].clone().setY(-5.25), ke: [0, 4], jenis: 'judul' }))
const buatBalok = (a: string) => buatPolos([balok(1.25, 1.5, 0.42, 0, 0, 0, 0.12)], WARNA_LOGAM[PELINDUNG.find((p) => p.aksi === a)!.logam]).mesh
function buatSikat() {
  const m = gambar([[balok(2, 0.46, 0.8, 0, 0, 0.35, 0.16), KUNING], [balok(0.5, 1.5, 0.4, 0, 0.9, 0.55, 0.16), KUNING], ...Array.from({ length: 10 }, (_, i): [THREE.BufferGeometry, string] => [balok(0.13, 0.36, 0.6, -0.85 + i * 0.19, -0.3, 0.3, 0.03), GELAP])])
  return m
}
function buatKaki() {
  const grup = new THREE.Group()
  const [kaki, kaleng] = [new THREE.Group(), new THREE.Group()]
  const besi = buatPolos([cakram(0.85, 3.4).translate(0, 0.4, 0), bola(1.08, 0, 2.35, 0), cakram(0.8, 1.6).translate(0, 3.4, 0), balok(3.5, 1.1, 2.1, 0, -1.75, 0.15, 0.3)], BESI_KAKI)
  const noda = [buatEndapan(130, 1.62, 3.2, 1.62, KARAT, 0.17), buatEndapan(80, 3.4, 0.85, 2.1, KARAT, 0.17)]
  noda[0].mesh.position.set(0, 0.45, 0)
  noda[1].mesh.position.set(0, -1.72, 0.15)
  const serpih = buatBanyak([[bola(0.1), KARAT]], 16)
  kaki.add(besi.mesh, ...noda.map((n) => n.mesh), serpih)
  const kulit = buatPolos([cakram(1.35, 2.7), ...[-1.35, 1.35].map((y) => new THREE.TorusGeometry(1.36, 0.1, 10, 48).rotateX(Math.PI / 2).translate(0, y, 0))], BESI_KAKI)
  const bercak = buatEndapan(46, 2.3, 2.2, 1.9, KARAT, 0.13)
  kaleng.add(kulit.mesh, bercak.mesh, gambar(Array.from({ length: 14 }, (_, i): [THREE.BufferGeometry, string] => [bola(0.24, Math.cos(i * 2.4) * 0.27 * Math.sqrt(i), 1.42, Math.sin(i * 2.4) * 0.27 * Math.sqrt(i)), i % 2 ? '#d98c4a' : '#b9713a'])))
  kaleng.position.set(0, -0.8, 0)
  const isi = Object.fromEntries(PELINDUNG.map((p) => {
    const m = buatBalok(p.aksi)
    m.position.copy(SLOT[0]).setZ(1.02)
    kaki.add(m)
    return [p.aksi, m]
  }))
  const e = buatElektron(8, 0.15)
  const cincin = SLOT.map((s) => {
    const m = buatCincin(0.95)
    m.position.copy(s)
    grup.add(m)
    return m
  })
  kaki.add(e)
  grup.add(kaki, kaleng, gambar([[balok(8.8, 0.26, 3.4, 0, -2.42, 0, 0.1), PASIR]]))
  let [lalu, gerak] = [0, 0]
  return {
    grup,
    /** `bersih`: karat yang sudah digosok. `tempel`: logam di kaki. `lapis`: pelapis kalengnya. */
    detak(o: { bersih: number; tempel: string | null; kaleng: boolean; lapis: string | null; u: number; tanda: number }, waktu: number, nyata: number): Label[] {
      kaki.visible = !o.kaleng
      kaleng.visible = o.kaleng
      cincin.forEach((m, i) => (m.visible = o.tanda === i))
      // Logam yang lebih sulit melepas elektron daripada besi membuat karatnya kembali.
      const kembali = o.tempel && o.tempel !== 'seng' ? o.u * (o.tempel === 'tembaga' ? 0.75 : 0.4) : 0
      const kotor = Math.max(1 - o.bersih, kembali)
      besi.campur(BESI_KAKI, '#a5755a', kotor * 0.8)
      for (const n of noda) {
        n.mesh.visible = kotor > 0.01
        n.atur(kotor)
      }
      gerak = Math.max(0, gerak - nyata * 2.5) + Math.min(1, Math.abs(o.bersih - lalu) * 40)
      gerak = Math.min(1, gerak)
      lalu = o.bersih
      serpih.visible = gerak > 0.03 && o.bersih < 1
      if (serpih.visible) for (let i = 0; i < 16; i++) {
        const u = (waktu * 1.1 + acak(i)) % 1
        taruh(serpih, i, h0.set((acak(i + 5) - 0.5) * 2.4, lerp(1.4, -1.2, u * u), 1.2 + acak(i + 9) * 0.5), gerak * clamp((1 - u) * 6, 0, 1))
      }
      for (const [a, m] of Object.entries(isi)) m.visible = o.tempel === a
      const balik = o.tempel !== 'seng'
      const [a, b] = [[v3(0.2, YS + 0.3, 1.35), v3(-0.2, YS - 0.3, 1.35)], [v3(0.35, 2.4, 1.05), v3(-0.6, -1.6, 1.3)]]
      arus(e, balik ? b : a, balik ? a : b, waktu, o.tempel ? naik(o.u, 0.2, 0.6) : 0, 0.3)
      const l = PELINDUNG.find((p) => p.aksi === o.lapis)
      kulit.campur(BESI_KAKI, l ? (l.aksi === 'timah' ? '#eef1f7' : WARNA_LOGAM[l.logam]) : BESI_KAKI, l ? o.u : 0)
      bercak.mesh.visible = o.kaleng && (!l || o.u < 1)
      bercak.atur(0.55 * (l ? 1 - o.u : 1))
      if (o.kaleng) return [{ teks: 'Kaleng pakan tukik', di: v3(0, 1.75, 0), ke: [0, -14], jenis: 'judul' }]
      if (o.tempel && o.u > 0.5) return [{ teks: balik ? 'Elektron besi pergi' : 'Elektron dari seng', di: v3(0.35, 2.2, 1.1), ke: [96, -14] }]
      return [{ teks: kotor > 0.4 ? 'Karat' : 'Besi', di: v3(0.6, -0.55, 0.9), ke: [96, 8] }]
    },
  }
}

// ================================================================ Robot di pantai
const YR = -3.35
/** Tengah ayunan rol dan jauhnya. */
const [YC, LUAS] = [0.75, 1.75]
function buatPantaiRobot() {
  const grup = new THREE.Group()
  const robot = buatRobot()
  robot.grup.position.y = YR
  const rol = gambar([[cakram(0.32, 1.9).rotateZ(Math.PI / 2), CAT_ROBOT], [cakram(0.07, 2.3).rotateZ(Math.PI / 2), GELAP], [balok(0.1, 0.1, 0.7, 1.12, 0, 0.35, 0.03), GELAP], [balok(0.24, 1.3, 0.24, 1.12, -0.55, 0.72, 0.1), MERAH]])
  const sarang = buatSarang()
  sarang.position.set(-3.3, YR, -0.4)
  sarang.scale.setScalar(0.72)
  const tukik = Array.from({ length: 4 }, () => buatTukik())
  tukik.forEach((t) => grup.add(t.grup))
  grup.add(
    robot.grup, rol, sarang,
    gambar([[bola(1, 0, YR - 1.35, -0.6, 7.4, 1.4, 3.6), PASIR], [balok(14, 2.2, 0.3, 0, YR + 0.2, -4.6, 0.1), '#7cc7ee'], ...[-1, 1].map((s): [THREE.BufferGeometry, string] => [balok(0.44, 0.5, 0.24, s * 0.62, YR + 0.98, 0.36, 0.06), SENG_BARU])]),
  )
  let toleh = 0
  return {
    grup,
    robot,
    /** `y`: letak rolnya, `null` kalau sedang tidak dipakai. `hidup`: sejauh mana robotnya sudah bangun. */
    detak(y: number | null, cat: number, hidup: number, waktu: number, nyata: number): Label[] {
      rol.visible = y !== null
      rol.position.set(0.15, YC + (y ?? 0), 1.75)
      for (const p of [robot.badan, robot.kulit]) p.campur(CAT_PUDAR, CAT_ROBOT, cat)
      robot.daya(4 * naik(hidup, 0, 0.45))
      robot.mata(naik(hidup, 0.4, 0.6))
      const angkat = naik(hidup, 0.55, 0.85)
      robot.lengan.forEach((l, i) => (l.rotation.z = (i ? 1 : -1) * (0.12 + angkat * (2.2 + 0.25 * Math.sin(waktu * 5 + i)))))
      toleh = nyata ? damp(toleh, angkat * 0.5 * Math.sin(waktu * 1.4), 6, nyata) : 0
      robot.kepala.rotation.set(0.28 * (1 - naik(hidup, 0.4, 0.7)), toleh, 0)
      const s = naik(hidup, 0.6, 1)
      tukik.forEach((t, i) => {
        const jalan = (s * (1.5 + i * 0.35) + (s === 1 ? waktu * 0.35 : 0) + i * 1.6) % 7
        t.grup.visible = s > 0.02
        t.grup.position.set(-3 + jalan, YR + 0.06 + 0.05 * Math.cos(jalan - 3), 1.5 + (i % 2) * 0.62)
        t.grup.rotation.y = Math.PI / 2
        t.grup.scale.setScalar(0.85 * s * clamp(Math.min(jalan, 7 - jalan) * 3, 0.01, 1))
        t.jalan(waktu * 9 + i)
      })
      if (y !== null) return [{ teks: 'Rol cat', di: v3(1.3, YC + y - 0.5, 2.4), ke: [62, 10] }]
      return hidup > 0.95 ? [{ teks: 'Tukik pertama', di: v3(-1.4, YR + 0.4, 1.7), ke: [-24, 26] }] : [{ teks: 'Balok seng', di: v3(0.75, YR + 1, 0.6), ke: [84, 12] }]
    },
  }
}

// ================================================================ Dua paku
/** Laju karat kaki yang dibilas tiap pagi. Angka gambar, sama seperti LAJU_KARAT: urutannya yang dipakai. */
const LAJU_BILAS = 0.45
const NAMA_TABUNG: Record<string, string> = { air: 'Air tawar', garam: 'Air laut', tembaga: 'Lilit tembaga', minyak: 'Tanpa oksigen', seng: 'Lilit seng', bilas: 'Dibilas tiap pagi' }
type Isi = (typeof LAJU)[number]['tabung'] | 'air'
/** Belum terlalu lama, jadi yang cepat dan yang lambat masih terlihat bedanya. */
const HARI = 5
const kotorSetelah = (t: Isi, hari: number) => (t === 'bilas' ? 1 - Math.exp((-LAJU_BILAS * hari) / 6) : karat(t, hari))
function buatPaku(t: Isi) {
  const grup = new THREE.Group()
  const p = buatPolos(bentukPaku(), '#aab2c2')
  p.mesh.scale.setScalar(2)
  p.mesh.position.y = 2.6
  p.mesh.rotation.z = 0.08
  const k = buatEndapan(60, 0.2, 1.5, 0.2, KARAT, 0.085)
  p.mesh.add(k.mesh)
  if (t === 'seng' || t === 'tembaga') p.mesh.add(gambar([kawat(lilitan(6, 0.15, 0.95).map((q) => v3(q.y, q.x - 0.1, q.z)), 0.045, t === 'seng' ? SENG_BARU : WARNA_LOGAM.Cu)]))
  const tinggi = t === 'minyak' ? 4.3 : t === 'bilas' ? 0.5 : 3.6
  grup.add(p.mesh, buatTabung(1.05, 5.1, { warna: t === 'garam' ? '#8fd8cc' : '#a9d8f5', tinggi }))
  if (t === 'minyak') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.55, 40).translate(0, 4.3, 0), new THREE.MeshBasicMaterial({ color: '#f2c14a', transparent: true, opacity: 0.75, depthWrite: false }))
    m.renderOrder = 3
    grup.add(m)
  }
  return {
    grup,
    atur(hari: number) {
      const u = kotorSetelah(t, hari)
      k.mesh.visible = u > 0.01
      k.atur(u)
      p.campur('#aab2c2', '#a5755a', u * 0.75)
    },
  }
}
function buatBanding() {
  const grup = new THREE.Group()
  const kiri = { air: buatPaku('air'), garam: buatPaku('garam') }
  const kanan = LAJU.map((s) => buatPaku(s.tabung))
  for (const [x, daftar] of [[-2, Object.values(kiri)], [2, kanan]] as const) for (const p of daftar) {
    p.grup.position.set(x, -2.85, 0)
    grup.add(p.grup)
  }
  const meter = buatMeter(1.9, 0.9, '#6a7be0')
  meter.grup.position.set(0, 2.9, 0)
  grup.add(meter.grup, gambar([[balok(8.4, 0.28, 2.8, 0, -3, 0, 0.1), KAYU], ...[-2, 2].map((x): [THREE.BufferGeometry, string] => [new THREE.TorusGeometry(1.15, 0.09, 10, 44).rotateX(Math.PI / 2).translate(x, -1.6, 0), KERTAS])]))
  return {
    grup,
    detak(i: number, u: number): Label[] {
      const { tabung } = LAJU[i]
      const acuan = tabung === 'bilas' ? 'garam' : 'air'
      const hari = u * HARI
      for (const [k, p] of Object.entries(kiri)) {
        p.grup.visible = k === acuan
        p.atur(hari)
      }
      kanan.forEach((p, j) => {
        p.grup.visible = i === j
        p.atur(hari)
      })
      meter.baca(`${Math.round(hari)} hari`)
      return [
        { teks: tabung === 'bilas' ? 'Dibiarkan asin' : NAMA_TABUNG[acuan], di: v3(-2, -3.35, 1), ke: [0, 14], jenis: 'judul' },
        { teks: NAMA_TABUNG[tabung], di: v3(2, -3.35, 1), ke: [0, 14], jenis: 'judul' },
      ]
    },
  }
}

// ================================================================ Panggung
const [KAKI, ROBOT, TANYA] = [0, 24, 48]
const RAPAT: Kotak = [7.6, 7.4, 0, 0.75]
const KOTAK: Record<number, Kotak> = { [KAKI]: [9.2, 10.4, 0, -0.75], [ROBOT]: [8.8, 8.6, ROBOT, -0.1], [TANYA]: [8.6, 8, TANYA, -0.35] }

export function ruangKarat(alat: Alat): Ruang {
  // Raknya baru dibutuhkan setelah karatnya bersih, jadi awalnya kamera lebih dekat ke kakinya.
  const kotak: typeof KOTAK = { ...KOTAK, [KAKI]: RAPAT }
  return buatKerja(alat, 'karat', { kotak, di: { gosok: KAKI, korban: KAKI, cat: ROBOT, bangun: ROBOT, laju: TANYA }, jeda: { gosok: 1.8, korban: 2.8, cat: 1.8, bangun: 3.4 } }, (k) => {
    const grup = new THREE.Group()
    const [kaki, pantai, banding] = [buatKaki(), buatPantaiRobot(), buatBanding()]
    pantai.grup.position.x = ROBOT
    banding.grup.position.x = TANYA
    const sikat = buatSikat()
    const keping = PELINDUNG.map((b, i) => ({ aksi: b.aksi, m: bungkus(buatBalok(b.aksi)), rumah: RAK[i].clone() }))
    const alas = gambar([[balok(9.2, 0.24, 1.6, 0, -5.1, 0.2, 0.08), KAYU]])
    grup.add(kaki.grup, pantai.grup, banding.grup, sikat, alas, ...keping.map((x) => x.m))
    const ySikat = () => lerp(2, -1.4, gosok.u)
    const gosok = buatGosok(alat, 'x', 1.7, 24, (x) => v3(x, ySikat(), 1.9), 0.95, () => alat.tindak('gosok'))
    const cat = buatGosok(alat, 'y', LUAS, 20, (y) => v3(ROBOT + 0.15, YC + y, 1.9), 0.9, () => alat.tindak('cat'))
    const rak = buatRak(alat, keping, 0.95, () => SLOT[Math.min(k.sudah, 1)].clone(), () => PASANG_PELINDUNG[Math.min(k.sudah, 1)].aksi)
    return {
      grup,
      pegang: { gosok: gosok.pegang, korban: rak.pegang, cat: cat.pegang },
      masuk() {
        kotak[KAKI] = k.lewat('gosok') ? KOTAK[KAKI] : RAPAT
        if (!k.mulai) return
        if (k.lewat('gosok')) gosok.penuh()
        if (k.lewat('cat')) cat.penuh()
      },
      sibuk: () => !!rak.coba,
      detak(nyata, waktu) {
        const [w, d] = alat.still ? [0, 0] : [waktu, nyata]
        gosok.detak(nyata, k.siap('gosok'), k.jalan)
        cat.detak(nyata, k.siap('cat'), k.jalan)
        const buka = k.langkah === 'korban'
        rak.detak(nyata, waktu, k.sudah, buka)
        const coba = rak.coba
        const n = coba ? coba.ke : k.lewat('korban') ? 2 : k.sudah
        kaki.grup.visible = k.tampak(KAKI)
        alas.visible = kaki.grup.visible && (buka || !!coba)
        sikat.visible = kaki.grup.visible && k.langkah === 'gosok'
        sikat.position.set(gosok.kini, ySikat(), 1.35)
        const lk = kaki.grup.visible
          ? kaki.detak({ bersih: gosok.u, tempel: n > 0 ? 'seng' : coba?.aksi ?? null, kaleng: n > 0 && !(n === 2 && !k.lewat('korban')), lapis: n > 1 ? 'timah' : n === 1 && coba ? coba.aksi : null, u: coba ? coba.u : 1, tanda: buka && !coba ? Math.min(k.sudah, 1) : -1 }, w, d)
          : []

        const u = k.tahan('bangun', nyata)
        pantai.grup.visible = k.tampak(ROBOT)
        const lp = pantai.grup.visible ? pantai.detak(k.langkah === 'cat' ? cat.kini : null, cat.u, u, w, d) : []

        banding.grup.visible = k.tampak(TANYA)
        banding.grup.position.x = TANYA + k.goyang
        const lb = banding.grup.visible ? banding.detak(k.soal, k.u) : []
        if (k.panggung === KAKI) return [...lk, ...(buka || coba ? NAMA_RAK : []), ...rak.label(k.siap('korban'), 'Tempel di sini', [0, 58])]
        return geserLabel(k.panggung === ROBOT ? lp : lb, k.panggung)
      },
    }
  })
}

export function latihanKarat(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [kaki, pantai, banding, sikat] = [buatKaki(), buatPantaiRobot(), buatBanding(), buatSikat()]
  const m = bungkus(buatBalok('seng'))
  grup.add(kaki.grup, pantai.grup, banding.grup, sikat, m)
  const gosok = latihAyun(alat, 'x', 1.7, 7, (x) => v3(x, 0.6, 1.9), 0.95, () => latihan.beres())
  const cat = latihAyun(alat, 'y', LUAS, 6, (y) => v3(0.15, YC + y, 1.9), 0.9, () => latihan.beres())
  const seret = latihSeret(alat, m, RAK[0].clone(), 0.95, SLOT[0].clone(), () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.2, 10.4, 0, -0.75],
    ganti() {
      gosok.ulang()
      cat.ulang()
      seret.ulang()
    },
    detak(p, u, nyata, waktu) {
      const [w, d] = alat.still ? [0, 0] : [waktu, nyata]
      kaki.grup.visible = p === 'kepal' || p === 'cubit'
      pantai.grup.visible = p === 'telapak' || p === 'dua'
      banding.grup.visible = p === 'tunjuk'
      sikat.visible = p === 'kepal'
      sikat.position.set(gosok.kini, 0.6, 1.35)
      seret.detak(nyata, waktu, p === 'cubit')
      if (kaki.grup.visible) return kaki.detak({ bersih: p === 'cubit' ? 1 : (gosok.pegang.maju?.() ?? 0) * 0.6, tempel: seret.terisi ? 'seng' : null, kaleng: false, lapis: null, u: 1, tanda: p === 'cubit' && !seret.terisi ? 0 : -1 }, w, d)
      if (pantai.grup.visible) return pantai.detak(p === 'telapak' ? cat.kini : null, p === 'telapak' ? (cat.pegang.maju?.() ?? 0) * 0.6 : 1, p === 'dua' ? u : 0, w, d)
      return banding.grup.visible ? banding.detak(0, u) : []
    },
    pegang: { kepal: gosok.pegang, telapak: cat.pegang, cubit: seret.pegang },
  })
  return latihan.ruang
}
