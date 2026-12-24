import * as THREE from 'three'
import { BIRU, KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak, pegas } from '../../jelajah/seret.ts'
import { WARNA_RIBOSOM, WARNA_RNA, buatEkson, buatInsulin, buatPolimerase, buatRibosomMini, buatTudung, naik } from '../benda.ts'
import { TEMPAT, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const [ABU, ORANYE, HIJAU] = ['#b9c0d0', '#f79b45', '#7cc25c']

// ================================================================ Rantai insulin
/** Batas tiap bagian praproinsulin, dalam nomor asam amino. */
const [SINYAL, B, C, A] = [24, 54, 89, 110]
/** Letak rantai B dan A sesudah dilipat. Pasangan ikatannya, B7 dengan A7 dan B19 dengan A20, tepat berhadapan. */
const xB = (n: number) => -1.7 + (3.4 * (n - 1)) / 29
const xA = (n: number) => xB(7) + ((n - 7) * (xB(19) - xB(7))) / 13
const [Y_B, Y_A] = [-0.8, 0.5]
const LENGKUNG = new THREE.CatmullRomCurve3([v3(xB(30), Y_B), v3(2.05, -0.5), v3(2.15, 0.4), v3(1.75, 1.15), v3(0.6, 1.42), v3(-1, 1.42), v3(-1.95, 1.25), v3(-2.15, 0.8), v3(xA(1), Y_A)])

function letakAsam(r: number, lipat: number, waktu: number, p: THREE.Vector3) {
  // Lurus dan bergelombang dulu, seperti rantai yang baru keluar dari ribosom.
  p.set(lerp(-3.5, 3.5, r / A), Math.sin(r * 0.23 + waktu * 0.8) * 0.62 + 0.35, Math.cos(r * 0.23) * 0.15)
  if (!lipat || r < SINYAL) return p
  if (r <= B) lipatan.set(xB(r - SINYAL + 1), Y_B + Math.sin(r * 0.9) * 0.05, 0)
  else if (r <= C) LENGKUNG.getPointAt((r - B) / (C - B), lipatan)
  else lipatan.set(xA(r - C), Y_A + Math.sin(r * 0.9) * 0.05, 0)
  return p.lerp(lipatan, lipat)
}
const lipatan = v3(0, 0)
const [asal, akhir, mat] = [v3(0, 0), v3(0, 0), new THREE.Matrix4()]

function buatRantaiInsulin() {
  const grup = new THREE.Group()
  const ruas = ([[0, SINYAL, ABU], [SINYAL, B, BIRU], [B, C, ORANYE], [C, A, HIJAU]] as const).map(([a, b, w]) => {
    // Satu manik untuk satu asam amino.
    const manik = buatBanyak([[new THREE.SphereGeometry(0.125, 14, 10), w]], b - a)
    grup.add(manik)
    return { a, b, manik }
  })
  const ikatan = [[7, 7], [19, 20]].map(([b, a]) => {
    const m = gambar([[cakram(0.085, 1), KUNING]])
    m.userData = { x: (xB(b) + xA(a)) / 2 }
    grup.add(m)
    return m
  })
  const busur = gambar([[pipa([v3(xA(6), Y_A), v3(xA(6) + 0.03, Y_A + 0.36), v3(xA(11) - 0.03, Y_A + 0.36), v3(xA(11), Y_A)], 0.075, 24, 8), KUNING]])
  grup.add(busur)
  return {
    grup,
    /** `alamat` dan `tengah`: seberapa jauh bagian itu sudah lepas. `lipat`: 0 terurai, 1 terlipat. */
    detak(alamat: number, lipat: number, tengah: number, waktu: number) {
      const l = lunak(clamp(lipat / 0.72, 0, 1))
      ruas.forEach(({ a, b, manik }, i) => {
        const lepas = i === 0 ? alamat : i === 2 ? tengah : 0
        const pergi = lunak(clamp((lepas - 0.45) / 0.55, 0, 1))
        // Celahnya dibuka dulu, baru potongannya hanyut.
        const celah = clamp(lepas / 0.45, 0, 1) * 2.4
        manik.visible = pergi < 0.98
        if (!manik.visible) return
        const besar = 1 - pergi * 0.6
        letakAsam((a + b) / 2, l, waktu, asal)
        for (let k = 0; k < b - a; k++) {
          const t = (k + 0.5) / (b - a)
          letakAsam(lerp(i === 2 ? a + celah : a, i === 0 || i === 2 ? b - celah : b, t), l, waktu, akhir)
          if (pergi) akhir.sub(asal).multiplyScalar(besar).add(asal)
          akhir.x += pergi * (i ? 0.9 : -0.8)
          akhir.y += pergi * (i ? 1.5 : 2.2)
          manik.setMatrixAt(k, mat.makeScale(besar, besar, besar).setPosition(akhir))
        }
        manik.instanceMatrix.needsUpdate = true
      })
      ikatan.forEach((m, i) => {
        const k = clamp((lipat - 0.72 - i * 0.09) / 0.1, 0, 1)
        m.visible = k > 0
        m.position.set(m.userData.x, (Y_A + Y_B) / 2, 0.05)
        m.scale.set(1, Math.max(0.01, pegas(k)) * (Y_A - Y_B), 1)
      })
      const k = clamp((lipat - 0.9) / 0.1, 0, 1)
      busur.visible = k > 0
      busur.scale.setScalar(1)
      busur.scale.y = Math.max(0.01, pegas(k))
      busur.position.y = Y_A * (1 - busur.scale.y)
    },
  }
}

/** Dinding retikulum endoplasma dengan ribosom di luarnya, lalu gelembung vesikel. */
function buatDinding() {
  const grup = new THREE.Group()
  const re = new THREE.Group()
  const garis = [1, -1].map((s) => pipa(Array.from({ length: 13 }, (_, i) => v3(-9 + i * 1.5, s * (2.55 + Math.sin(i * 1.3 + s) * 0.14), -1.2)), 0.2, 120, 9))
  re.add(gambar(garis.map((g): Bagian => [g, '#8f7be0'])))
  for (let i = 0; i < 9; i++) {
    const m = buatRibosomMini(0.3)
    const s = i % 2 ? 1 : -1
    m.position.set(-6 + i * 1.5, s * 3.02, -1.2)
    m.rotation.z = s > 0 ? 0 : Math.PI
    re.add(m)
  }
  const vesikel = gambar([[new THREE.TorusGeometry(3.05, 0.2, 10, 80).translate(0, 0.4, -1.2), WARNA_RIBOSOM]])
  grup.add(re, vesikel)
  return {
    grup,
    /** 0: di retikulum endoplasma. 1: di dalam vesikel. */
    detak(v: number) {
      re.visible = v < 0.98
      re.position.x = -v * 14
      vesikel.visible = v > 0.02
      vesikel.scale.setScalar(Math.max(0.01, v))
    },
  }
}

// ================================================================ Dari sel beta ke darah
const [KIRIM, SELAPUT, OTOT] = [22, 0.35, 3.1]
/** Titik temu vesikel dengan membran. */
const [Y_V, R_V] = [0.55, 1.2]
const RUMAH_V = -2.05
const SLOT = [v3(-0.42, 0.42, 0.2), v3(0.45, 0.2, 0.2), v3(-0.1, -0.5, 0.2)]
const Z_MINI = 0.6
const buatMini = () => buatInsulin(0.42)

function buatPengiriman() {
  const grup = new THREE.Group()
  const membran = new Tali(110, 9)
  const warna = new THREE.Color('#ffd58f')
  const ring = gambar([[new THREE.TorusGeometry(R_V, 0.11, 9, 60), WARNA_RIBOSOM]])
  const isi = new THREE.Mesh(new THREE.CircleGeometry(R_V, 40).translate(0, 0, -0.5), datar('#ece4ff'))
  const mini = SLOT.map(buatMini)
  const vesikel = new THREE.Group()
  vesikel.add(ring, isi)
  // Sel otot di seberang pembuluh darah, dengan pintu glukosa dan penerima insulin.
  const otot = new Tali(60, 9)
  const merah = new THREE.Color('#f08d7e')
  otot.bentuk((u, p) => p.set(OTOT + Math.sin(u * 9) * 0.05, lerp(5, -5, u), -0.2), () => 0.2, () => merah)
  const penerima = SLOT.map((_, i) => {
    const m = gambar([[pipa([v3(-0.5, 0.26), v3(-0.3, 0.1), v3(0, 0)], 0.06, 12, 7), HIJAU], [pipa([v3(-0.5, -0.26), v3(-0.3, -0.1), v3(0, 0), v3(0.35, 0)], 0.06, 14, 7), HIJAU]])
    m.position.set(OTOT, 1.75 - i * 1.55, 0)
    return m
  })
  const pintu = [0, 1].map((i) => {
    const m = gambar([[bola(0.17, 0, 0.24, 0, 1.5, 0.75, 1), '#4fb48c'], [bola(0.17, 0, -0.24, 0, 1.5, 0.75, 1), '#4fb48c']])
    m.position.set(OTOT, 0.98 - i * 1.55, 0)
    return m
  })
  const GULA = 14
  const gula = buatBanyak([[new THREE.CylinderGeometry(0.19, 0.19, 0.14, 6).toNonIndexed().rotateX(Math.PI / 2), KUNING]], GULA)
  grup.add(membran.mesh, vesikel, ...mini, otot.mesh, ...penerima, ...pintu, gula)
  const di = v3(0, 0)
  return {
    grup,
    slot: (i: number, p: THREE.Vector3) => p.copy(SLOT[i]).add(di.set(RUMAH_V, Y_V, 0)).setZ(Z_MINI),
    mini,
    /** `u`: dari diam sampai insulinnya sampai di sel otot. `serap`: glukosa yang sudah masuk ke sel. */
    detak(u: number, serap: number, terisi: number, waktu: number) {
      const datang = naik(u, 0, 0.32)
      const lebur = naik(u, 0.34, 0.8)
      const x = lerp(RUMAH_V, SELAPUT - R_V - 0.02, datang)
      vesikel.visible = u < 0.34
      vesikel.position.set(x, Y_V + (u ? 0 : Math.sin(waktu * 1.4) * 0.04), 0)
      // Sesudah bersentuhan, dinding vesikelnya menjadi bagian dari membran sel.
      const g = lerp(0.12, R_V * 1.25, naik(lebur, 0, 0.75))
      const dalam = lerp(2 * R_V, 0, naik(lebur, 0.4, 1))
      const terbuka = u >= 0.34
      membran.bentuk(
        (w, p) => {
          if (!terbuka) return void p.set(SELAPUT + Math.sin(w * 11 + waktu * 0.6) * 0.04, lerp(5, -5, w), -0.1)
          if (w < 0.3) return void p.set(SELAPUT, lerp(5, Y_V + g, w / 0.3), -0.1)
          if (w > 0.7) return void p.set(SELAPUT, lerp(Y_V - g, -5, (w - 0.7) / 0.3), -0.1)
          const a = ((w - 0.3) / 0.4) * Math.PI
          p.set(SELAPUT - dalam * (0.5 - 0.5 * Math.cos(2 * a)), Y_V + Math.cos(a) * (g + (R_V - Math.min(g, R_V)) * Math.sin(a) * 1.25), -0.1)
        },
        () => 0.16,
        () => warna,
      )
      mini.forEach((m, i) => {
        m.visible = i < terisi
        const sampai = lunak(clamp((u - 0.42 - i * 0.05) / 0.4, 0, 1))
        const s = SLOT[i]
        akhir.set(penerima[i].position.x - 0.62, penerima[i].position.y, 0.15)
        asal.set(vesikel.position.x + s.x, vesikel.position.y + s.y, s.z)
        m.position.lerpVectors(asal, akhir, sampai)
        m.position.y += Math.sin(sampai * Math.PI) * 0.3
        m.rotation.y = Math.sin(waktu * 0.7 + i) * 0.4 * (1 - sampai)
      })
      const buka = naik(u, 0.88, 1)
      pintu.forEach((p) => p.scale.set(1, 1 + buka * 0.75, 1))
      for (let i = 0; i < GULA; i++) {
        // Mengalir bersama darah, lalu masuk ke sel otot satu per satu. Sebagian tetap tinggal di darah.
        const masuk = i < 9 ? clamp(serap * 2.2 - i * 0.13, 0, 1) : 0
        const y = 3.6 - ((i * 0.83 + waktu * 0.42) % 7.2)
        const px = SELAPUT + 0.65 + ((i * 0.37) % 1) * 1.55
        const gy = pintu[i % 2].position.y
        const [k1, k2] = [lunak(clamp(masuk / 0.5, 0, 1)), lunak(clamp((masuk - 0.5) / 0.5, 0, 1))]
        di.set(lerp(lerp(px, OTOT - 0.45, k1), OTOT + 0.75 + (i % 3) * 0.4, k2), lerp(y, gy, k1) + k2 * Math.sin(i * 2) * 0.55, 0.05)
        gula.setMatrixAt(i, mat.makeRotationZ(waktu * 0.4 + i).setPosition(di))
      }
      gula.instanceMatrix.needsUpdate = true
    },
  }
}

// ================================================================ Peta sel
const PETA = 46
function buatPeta() {
  const grup = new THREE.Group()
  const sel = gambar([[new THREE.TorusGeometry(1, 0.035, 9, 90).scale(4.1, 2.5, 1), '#ffd58f']])
  const isiSel = new THREE.Mesh(new THREE.CircleGeometry(1, 60).scale(4.1, 2.5, 1).translate(0, 0, -0.6), datar('#fff4dc'))
  const inti = gambar([[new THREE.TorusGeometry(1.62, 0.12, 9, 70), '#8f7be0']])
  const isiInti = new THREE.Mesh(new THREE.CircleGeometry(1.62, 50).translate(0, 0, -0.4), datar('#ddd3fb'))
  inti.position.x = isiInti.position.x = -1.75
  sel.position.y = isiSel.position.y = inti.position.y = isiInti.position.y = -0.95
  // Satu benda untuk tiap pekerjaan yang ditanyakan.
  const pol = buatPolimerase().grup
  pol.scale.setScalar(0.42)
  const gunting = new THREE.Group()
  const [e1, e2] = [buatEkson('1', '#7cc4ff', 0.6), buatEkson('2', '#ffd76b', 0.6)]
  e1.position.x = -0.62
  e2.position.x = 0.62
  gunting.add(e1, e2, gambar([[pipa([v3(-0.32, 0), v3(-0.2, 0.55), v3(0.2, 0.55), v3(0.32, 0)], 0.09, 24, 8), ABU]]))
  const ribosom = new THREE.Group()
  ribosom.add(buatRibosomMini(0.55), gambar([[pipa([v3(-1, -0.02), v3(1, -0.02)], 0.07, 8, 8), WARNA_RNA], ...[0, 1, 2, 3].map((i): Bagian => [bola(0.15, 0.25 + i * 0.24, 1.05 + Math.sin(i) * 0.12, 0.1), KUNING])]))
  const pro = buatRantaiInsulin()
  pro.detak(1, 1, 0, 0)
  pro.grup.scale.setScalar(0.42)
  const tudung = new THREE.Group()
  const t = buatTudung(0.28)
  t.position.x = -0.85
  tudung.add(t, gambar([[pipa([v3(-0.6, 0), v3(0.35, 0)], 0.09, 8, 8), WARNA_RNA], ...[0, 1, 2].map((i): Bagian => [bola(0.16, 0.48 + i * 0.27, 0, 0), KUNING])]))
  const benda = [pol, gunting, ribosom, pro.grup, tudung]
  const letak = [v3(-2.15, -0.35, 0.3), v3(-1.45, -1.15, 0.3), v3(0.95, -0.35, 0.3), v3(1.9, -1.75, 0.3), v3(-1.75, -1.95, 0.3)]
  const asli = benda.map((b) => b.scale.x)
  grup.add(sel, isiSel, inti, isiInti, ...benda)
  return {
    grup,
    /** `n`: nomor pekerjaan yang sedang ditanyakan. `u`: sejauh mana benda `ke` sudah terbang ke tempatnya. */
    detak(n: number, ke: number, u: number, goyang: number, waktu: number) {
      const kini = ke < 0 ? n : ke
      benda.forEach((b, i) => {
        const terbang = i === ke ? lunak(u) : i < n ? 1 : 0
        b.visible = i <= kini
        b.position.set(lerp(0, letak[i].x, terbang), lerp(2.35, letak[i].y, terbang) + Math.sin(waktu * 1.5 + i) * 0.04, 0.5)
        if (i === n && ke !== i) b.position.x += Math.sin(goyang * 26) * goyang * 0.09
        b.scale.setScalar(asli[i] * lerp(1, 0.72, terbang))
      })
    },
  }
}

// ================================================================ 5. Jalur pengiriman
const LIPAT = 0
const KOTAK: Record<number, Kotak> = { [LIPAT]: [7.8, 6.2, 0, 0.35], [KIRIM]: [8.6, 6.4, KIRIM + 0.35, -0.2], [PETA]: [8.6, 7.2, PETA, -0.05] }

export function ruangKemas(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const rantai = buatRantaiInsulin()
  const dinding = buatDinding()
  const lipatan = new THREE.Group()
  lipatan.add(rantai.grup, dinding.grup)
  const kirim = buatPengiriman()
  const peta = buatPeta()
  kirim.grup.position.x = KIRIM
  peta.grup.position.x = PETA
  const keping = SLOT.map((_, i) => ({ m: bungkus(buatMini()), rumah: v3(KIRIM - 3.1 + i * 1.15, -2.45, Z_MINI) }))
  const slot = SLOT.map(() => v3(0, 0))
  const seret = buatSeret(alat, keping, 0.5, (i) => [{ id: i, di: kirim.slot(i, slot[i]).setX(slot[i].x + KIRIM) }], (i) => {
    masuk[i] = true
    alat.tindak('isi')
  })
  grup.add(lipatan, kirim.grup, peta.grup, ...keping.map((k) => k.m))

  let langkah = ''
  let [ke, u, tunggu, goyang, hitung] = [0, 0, 0, 0, 0]
  const nilai = { alamat: 0, lipat: 0, tengah: 0, kirim: 0, serap: 0, vesikel: 0 }
  const masuk = [false, false, false]
  let jawab: { u: number; ke: number } | null = null
  let mulai = true
  const panggung = buatPanggung(alat, KOTAK, LIPAT)

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const k = langkahKini(ruangIsi('kemas'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = k.ke > 5 ? TEMPAT.length : k.ke === 5 ? k.sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      ke = k.ke
      u = 0
      if (k.langkah?.id === langkah) return
      if (!mulai) tunggu = { alamat: 0.6, lipat: 0.8, tengah: 1.5, isi: 0.9, kirim: 3.4 }[langkah] ?? 0
      langkah = k.langkah?.id ?? ''
      if (ke > 3) masuk.fill(true)
      if (mulai) Object.assign(nilai, { alamat: +(ke > 0), lipat: +(ke > 1), tengah: +(ke > 2), kirim: +(ke > 4), serap: +(ke > 4), vesikel: +(ke > 1) })
      panggung.ke(ke > 4 ? PETA : ke > 2 ? KIRIM : LIPAT)
      mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang] = [tunggu - nyata, goyang - nyata * 2].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 1.5) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const w = alat.still ? 0 : waktu
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))
      const sampai = (n: number) => (ke > n ? 1 : ke === n ? u * 0.92 : 0)
      nilai.alamat = kejar(nilai.alamat, sampai(0), 7)
      nilai.lipat = kejar(nilai.lipat, sampai(1), 7)
      nilai.tengah = kejar(nilai.tengah, sampai(2), 7)
      nilai.kirim = kejar(nilai.kirim, sampai(4), 7)
      nilai.serap = alat.still ? +(ke > 4) : clamp(nilai.serap + (ke > 4 ? nyata / 2.6 : -1), 0, 1)
      nilai.vesikel = kejar(nilai.vesikel, ke > 1 ? 1 : 0, 3)

      lipatan.visible = panggung.tampak(LIPAT)
      if (lipatan.visible) {
        rantai.detak(nilai.alamat, nilai.lipat, nilai.tengah, w)
        dinding.detak(nilai.vesikel)
      }
      const mengisi = langkah === 'isi' && panggung.kini === KIRIM && !tunggu
      if (mengisi) seret.detak(nyata, waktu)
      kirim.grup.visible = panggung.tampak(KIRIM)
      if (kirim.grup.visible) {
        kirim.detak(nilai.kirim, nilai.serap, 3, w)
        kirim.mini.forEach((m, i) => (m.visible = masuk[i]))
      }
      keping.forEach(({ m }, i) => (m.visible = kirim.grup.visible && !masuk[i] && langkah !== 'kirim'))
      peta.grup.visible = panggung.tampak(PETA)
      if (peta.grup.visible) peta.detak(hitung, jawab?.ke ?? -1, jawab?.u ?? 0, alat.still ? 0 : goyang, w)

      const label: Label[] = []
      const di = (x: number, y: number) => v3(x, y, 0.3)
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === LIPAT) {
        if (langkah === 'alamat') label.push(...(nilai.alamat < 0.4 ? [{ teks: 'Alamat pengiriman', di: di(-2.7, 0.95), ke: [10, -50] as [number, number] }] : []), { teks: 'Calon insulin', di: di(1.6, -0.1), ke: [20, 66] })
        else if (langkah === 'lipat') label.push(nilai.lipat > 0.85 ? { teks: 'Ikatan belerang', di: di(xB(19), -0.15), ke: [70, 96] } : { teks: 'Rantai yang belum terlipat', di: di(0.6, -0.1), ke: [10, 80] })
        else if (nilai.tengah < 0.6) label.push({ teks: 'Bagian tengah', di: di(0.1, 1.5), ke: [50, -46] }, { teks: 'Rantai B', di: di(-0.9, Y_B), ke: [-40, 56] }, { teks: 'Rantai A', di: di(xA(3), Y_A), ke: [-56, 12] })
        else if (nilai.tengah > 0.96) label.push({ teks: 'Rantai A, 21 asam amino', di: di(xA(12), Y_A + 0.1), ke: [0, -70] }, { teks: 'Rantai B, 30 asam amino', di: di(0.2, Y_B), ke: [0, 60] })
      } else if (panggung.kini === KIRIM) {
        const turun = nilai.serap > 0.6
        label.push({ teks: 'Sel beta', di: di(KIRIM - 2.9, 2.7), ke: [0, 0], jenis: 'judul' }, { teks: turun ? 'Gula darah normal' : 'Gula darah tinggi', di: di(KIRIM + (SELAPUT + OTOT) / 2, 2.7), ke: [0, 0], jenis: 'gen' })
        if (langkah === 'isi') label.push({ teks: seret.pegang ? 'Lepaskan di sini' : 'Vesikel', di: di(KIRIM + RUMAH_V - 0.9, Y_V + 0.7), ke: [-40, -40] })
        else if (nilai.kirim > 0.86) label.push({ teks: 'Pintu glukosa', di: di(KIRIM + OTOT, -0.75), ke: [-30, 80] })
        else label.push({ teks: 'Glukosa', di: di(KIRIM + 1.5, -1.6), ke: [-6, 54] })
      } else label.push({ teks: 'Inti sel', di: di(PETA - 1.75, -2.45), ke: [-46, 40] }, { teks: 'Di luar inti', di: di(PETA + 2.4, -2.75), ke: [34, 34] })
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik: () => (langkah === 'isi' && !tunggu && !panggung.pindah() ? seret.bidik() : null),
      tekan: (p) => void (langkah === 'isi' && !tunggu && !panggung.pindah() && seret.tekan(p)),
      gerak: (p) => void seret.gerak(p),
      lepas: (p, ketuk) => seret.lepas(p, ketuk),
      alirkan: (baru) => void (u = baru),
      bantu: () => void (langkah === 'isi' && !tunggu && !panggung.pindah() && seret.bantu()),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const GESER = 0.6
export function latihanKemas(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const rantai = buatRantaiInsulin()
  const kirim = buatPengiriman()
  const keping = [{ m: bungkus(buatMini()), rumah: v3(-1.3, -2.1, Z_MINI) }]
  const slot = v3(0, 0)
  let terisi = 0
  const seret = buatSeret(alat, keping, 0.5, () => [{ id: 0, di: kirim.slot(0, slot).setX(slot.x + GESER) }], () => {
    terisi = 1
    latihan.beres()
  })
  kirim.grup.position.x = GESER
  grup.add(rantai.grup, kirim.grup, keping[0].m)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [7.6, 6.2, 0, 0.1],
    ganti(p) {
      terisi = p === 'cubit' ? 0 : 3
      seret.ulang()
    },
    detak(p, u, nyata, waktu) {
      const luar = p === 'cubit' || p === 'telapak'
      rantai.grup.visible = !luar
      kirim.grup.visible = luar
      if (p === 'cubit') seret.detak(nyata, waktu)
      keping[0].m.visible = p === 'cubit' && !terisi
      if (!luar) {
        rantai.detak(p === 'dua' ? u : 1, p === 'kepal' ? u : p === 'jempol' ? 1 : 0, p === 'jempol' ? u : 0, waktu)
        return p === 'dua' && u < 0.4 ? [{ teks: 'Alamat pengiriman', di: v3(-2.7, 0.95, 0.3), ke: [10, -50] }] : p === 'kepal' ? [{ teks: 'Calon insulin', di: v3(1.6, 0.15, 0.3), ke: [20, 66] }] : []
      }
      kirim.detak(p === 'telapak' ? u : 0, 0, terisi, waktu)
      return p === 'telapak' && u > 0.1 ? [] : [{ teks: 'Vesikel', di: v3(GESER + RUMAH_V - 0.9, Y_V + 0.7, 0.3), ke: [-30, -40] }]
    },
    pegang: { cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() } },
  })
  return latihan.ruang
}
