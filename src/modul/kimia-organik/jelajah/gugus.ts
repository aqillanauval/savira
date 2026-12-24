import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { buatTabung } from '../../elektrokimia/benda.ts'
import { buatAyunan, buatLatihan, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { lunak } from '../../jelajah/seret.ts'
import { pasMolekul } from '../adegan.ts'
import { GELAP, KERTAS, MERAH, acak, balok, buatSorot, taruh } from '../benda.ts'
import { GUGUS, atomGugus } from '../hitung.ts'
import { susun } from '../struktur.ts'
import { GOLONGAN, HASIL_GUGUS, KOCOK, PASANG_GUGUS, RAK_GUGUS } from './aturan.ts'
import { KAYU, buatBungaMelati, buatCincin, buatPotongan } from './benda.ts'
import { buatKerja, buatRak, buatTunda, latihAyun, latihSeret, type Pegang } from './kerangka.ts'

const { clamp, damp } = THREE.MathUtils
const besarAwal = (x: string) => x[0].toUpperCase() + x.slice(1)

// ================================================================ Memasang gugus
const YP = 1.35
/** Ujung kosong tiap pangkal ada di sini. */
const UJUNG = v3(1.05, YP, 0)
const RUMAH = RAK_GUGUS.map((_, i) => v3(-3 + i * 3, -2.35, 0.6))
const NAMA_RAK: Label[] = RAK_GUGUS.map((x, i) => ({ teks: x.pendek, di: RUMAH[i].clone().setY(-4.15), ke: [0, 6], jenis: 'judul' }))
/** Atom pertama notasinya beserta hidrogennya. */
const pertama = (notasi: string) => {
  const s = susun(notasi)
  return (i: number) => i === 0 || s.h[0].includes(i)
}
const buatGugus = (aksi: string) => {
  // Diambil dari molekul dua karbon, lalu karbon pertamanya dibuang.
  const notasi = { oh: 'CO', cooh: 'CC(=O)O', cho: 'CC=O' }[aksi]!
  const g = buatPotongan(notasi, pertama(notasi), 1, 0, -1)
  const milik = g.p.filter((_, i) => !pertama(notasi)(i))
  g.grup.scale.setScalar(0.98)
  g.grup.position.set((0.82 - g.kanan) / 2, -(Math.min(...milik.map((p) => p.y)) + Math.max(...milik.map((p) => p.y))) / 2, 0).multiplyScalar(0.98)
  return bungkus(g.grup)
}
function buatPasang() {
  const grup = new THREE.Group()
  const pangkal = Object.fromEntries(Object.entries(HASIL_GUGUS).map(([k, h]) => {
    const notasi = h.oh[1]
    const g = buatPotongan(notasi, pertama(notasi), 1, 0, 1)
    const skala = Math.min(1.45, 3.9 / -g.kiri)
    g.grup.scale.setScalar(skala)
    g.grup.position.copy(UJUNG).x -= 0.82 * skala
    grup.add(g.grup)
    return [k, g.grup]
  }))
  const hasil = Object.fromEntries(Object.entries(HASIL_GUGUS).flatMap(([k, h]) => Object.entries(h).map(([aksi, [nama, notasi]]) => {
    // Dicerminkan supaya gugusnya tetap di kanan, seperti pangkalnya.
    const m = pasMolekul(notasi, 7.2, 3.8, 1.4, { cermin: true })
    const g = new THREE.Group()
    g.add(m.grup)
    const sorot = buatSorot(atomGugus(notasi).map(m.di))
    m.grup.add(sorot)
    g.position.y = YP
    grup.add(g)
    return [`${k}|${aksi}`, { g, nama }]
  })))
  const cincin = buatCincin(0.72)
  cincin.position.copy(UJUNG)
  grup.add(cincin, gambar([[balok(9, 0.24, 2, 0, -4, 0.2, 0.08), KAYU]]))
  return {
    grup,
    /** `coba`: gugus yang sedang dicoba. */
    detak(mana: string, coba: { aksi: string; u: number } | null, tanda: boolean, waktu: number): Label[] {
      Object.entries(pangkal).forEach(([k, g]) => (g.visible = k === mana && !coba))
      let nama = ''
      Object.entries(hasil).forEach(([k, x]) => {
        x.g.visible = !!coba && k === `${mana}|${coba.aksi}`
        if (!x.g.visible) return
        nama = x.nama
        x.g.scale.setScalar(0.7 + 0.3 * coba!.u + 0.06 * Math.sin(coba!.u * Math.PI))
        x.g.rotation.y = Math.sin(waktu * 0.9) * 0.3
      })
      cincin.visible = tanda
      cincin.scale.setScalar(1 + 0.05 * Math.sin(waktu * 5))
      return nama ? [{ teks: besarAwal(nama), di: v3(0, 4.05), ke: [0, 0], jenis: 'judul' }] : []
    },
  }
}

// ================================================================ Mengocok tabung
const XT = -2.2
/** Geseran yang dibutuhkan sampai isinya teraduk. */
const JAUH = 8
const AIR = '#58b0f2'
const ALKOHOL = '#ffcf4d'
function buatKocok() {
  const grup = new THREE.Group()
  const silinder = (h: number, y: number, warna: string, opacity: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, h, 40).translate(0, y + h / 2, 0), new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity, depthWrite: false }))
    m.renderOrder = 1
    return { m, opacity }
  }
  const tabung = new THREE.Group()
  const alas = new THREE.Mesh(new THREE.SphereGeometry(0.98, 36, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.98, 1).translate(0, 1, 0), new THREE.MeshBasicMaterial({ color: AIR, transparent: true, opacity: 0.86, depthWrite: false }))
  const [air, alkohol, campur] = [silinder(0.9, 1, AIR, 0.86), silinder(1.75, 1.9, ALKOHOL, 0.86), silinder(2.65, 1, '#8fcf9a', 0.86)]
  const kaca = buatTabung(1.04, 4.7)
  const tetes = buatBanyak([[new THREE.SphereGeometry(0.15, 12, 9), ALKOHOL]], 46)
  tabung.add(alas, air.m, alkohol.m, campur.m, tetes, kaca, gambar([[cakram(0.98, 0.55).translate(0, 4.75, 0), '#c98a5a'], [cakram(1.12, 0.2).translate(0, 5.05, 0), '#b5794c']]))
  const molekul = KOCOK.map((x) => {
    const m = pasMolekul(x.notasi, 4.3, 3.4, 1.15)
    m.grup.position.set(2.25, 1.1, 0)
    grup.add(m.grup)
    return m
  })
  // Air menempel ke gugus -OH dengan ikatan hidrogen.
  const h2o = pasMolekul('O', 1.6, 1.6, 0.95)
  h2o.grup.position.set(2.7, -1.75, 0)
  grup.add(tabung, h2o.grup, gambar([[balok(9.2, 0.24, 2.4, 0, -4.35, 0, 0.08), KAYU]]))
  const h0 = v3(0, 0)
  const cat = new THREE.Color()
  return {
    grup,
    /** `u`: sejauh mana sudah dikocok. `pisah`: sejauh mana kedua lapisannya terpisah lagi. */
    detak(i: number, u: number, pisah: number, y: number, waktu: number): Label[] {
      tabung.position.set(XT, -2.55 + y, 0)
      const c = u * (1 - pisah)
      ;[air, alkohol].forEach((x) => {
        ;(x.m.material as THREE.MeshBasicMaterial).opacity = x.opacity * (1 - c)
        x.m.visible = c < 0.99
      })
      ;(campur.m.material as THREE.MeshBasicMaterial).opacity = campur.opacity * c
      ;(alas.material as THREE.MeshBasicMaterial).color.set(AIR).lerp(cat.set('#8fcf9a'), c)
      campur.m.visible = c > 0.01
      tetes.visible = c > 0.02 && !KOCOK[i].larut
      if (tetes.visible) for (let j = 0; j < 46; j++) {
        const [a, b, d] = [acak(j) * Math.PI * 2, acak(j + 50), acak(j + 100)]
        const naik = pisah * 1.4
        h0.set(Math.cos(a + waktu * 0.6) * 0.78 * Math.sqrt(d), Math.min(3.5, 0.5 + b * 3 + naik), Math.sin(a + waktu * 0.6) * 0.78 * Math.sqrt(d))
        taruh(tetes, j, h0, c * (0.6 + 0.7 * acak(j + 9)))
      }
      molekul.forEach((m, j) => {
        m.grup.visible = j === i
        m.grup.rotation.y = Math.sin(waktu * 0.7) * 0.2
      })
      h2o.grup.position.y = -1.75 + Math.sin(waktu * 1.6) * 0.08
      const label: Label[] = [
        { teks: KOCOK[i].nama, di: v3(2.25, 3.35), ke: [0, 0], jenis: 'judul' },
        { teks: 'Air', di: v3(2.7, -2.7), ke: [0, 14], jenis: 'judul' },
      ]
      if (u > 0.98 && (KOCOK[i].larut || pisah > 0.9)) label.push({ teks: KOCOK[i].larut ? 'Bercampur' : 'Terpisah lagi', di: v3(XT + 0.9, -0.7 + y, 0.4), ke: [58, 62] })
      return label
    },
  }
}

// ================================================================ Mengenali golongan
const semut = (): Bagian[] => [
  [bola(0.42, -0.62, 0, 0, 1.25, 0.95, 1), '#8a4b38'], [bola(0.27, 0, 0, 0), '#8a4b38'], [bola(0.34, 0.52, 0.12, 0), '#8a4b38'],
  ...[-0.22, 0, 0.22].map((x): Bagian => [pipa([v3(x, -0.1, 0.2), v3(x * 2.2, 0.05, 0.42), v3(x * 3, -0.5, 0.5)], 0.045, 10, 6), TINTA]),
  ...[-0.1, 0.12].map((z): Bagian => [pipa([v3(0.62, 0.36, z), v3(0.8, 0.72, z * 2), v3(1.05, 0.72, z * 3)], 0.035, 10, 6), TINTA]),
  [bola(0.06, 0.72, 0.2, 0.26), KERTAS],
]
const botolKutek = (): Bagian[] => [[balok(0.95, 1, 0.6, 0, -0.35, 0, 0.16), '#ff9fc0'], [cakram(0.2, 0.75, 0.14).translate(0, 0.5, 0), GELAP], [balok(0.6, 0.34, 0.06, 0, -0.35, 0.31, 0.03), KERTAS]]
const semprotan = (): Bagian[] => [[balok(0.8, 1.15, 0.55, 0, -0.35, 0, 0.2), '#9fd8f7'], [cakram(0.16, 0.3).translate(0, 0.35, 0), KERTAS], [balok(0.78, 0.3, 0.3, 0.12, 0.6, 0, 0.08), MERAH], [balok(0.12, 0.42, 0.14, 0.22, 0.3, 0, 0.04), MERAH]]
const kelapa = (): Bagian[] => [[bola(0.78, 0, 0, -0.25, 1, 1, 0.85), '#8a5a3c'], [new THREE.SphereGeometry(0.66, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.1).translate(0, 0, 0.62), KERTAS], [new THREE.TorusGeometry(0.62, 0.09, 8, 34).translate(0, 0, 0.55), '#6d452d']]
const BENDA = [() => gambar(semut()), () => gambar(botolKutek()), buatBungaMelati, () => gambar(semprotan()), () => gambar(kelapa())]
function buatGolongan() {
  const grup = new THREE.Group()
  const isi = GOLONGAN.map((x, i) => {
    const g = new THREE.Group()
    const m = pasMolekul(x.notasi, 7.9, 3.9, 1.35)
    const putar = new THREE.Group()
    putar.add(m.grup)
    putar.position.y = -0.7
    const sorot = buatSorot(atomGugus(x.notasi).map(m.di))
    m.grup.add(sorot)
    const benda = BENDA[i]()
    benda.position.set(0, 2.75, 0)
    benda.scale.setScalar(1.15)
    g.add(putar, benda, gambar([[cakram(1.35, 0.14).rotateX(Math.PI / 2).translate(0, 2.75, -1), KERTAS]]))
    grup.add(g)
    return { g, putar, sorot, besar: sorot.scale.clone() }
  })
  return {
    grup,
    detak(i: number, u: number, waktu: number): Label[] {
      isi.forEach((x, j) => (x.g.visible = i === j))
      const { putar, sorot, besar } = isi[i]
      putar.rotation.y = Math.sin(waktu * 0.7) * 0.2
      const t = lunak(clamp((u - 0.2) * 2, 0, 1))
      sorot.visible = t > 0.02
      sorot.scale.copy(besar).multiplyScalar(0.5 + 0.5 * t)
      return t > 0.5 ? [{ teks: `Gugus ${GUGUS[GOLONGAN[i].aksi].gugus.replace(/^-/, '-\u2060')}`, di: v3(0, -3.2), ke: [0, 0], jenis: 'judul' }] : []
    },
  }
}

// ================================================================ Panggung
const [PASANG, KOCOKAN, TANYA] = [0, 24, 48]
const KOTAK: Record<number, Kotak> = { [PASANG]: [9.3, 9.2, 0, -0.15], [KOCOKAN]: [9.3, 9.2, KOCOKAN, -0.1], [TANYA]: [8.8, 7.6, TANYA, 0.45] }
const geser = (l: Label[], x: number) => l.map((a) => ({ ...a, di: a.di.clone().setX(a.di.x + x) }))

export function ruangGugus(alat: Alat): Ruang {
  return buatKerja(alat, 'gugus', { kotak: KOTAK, di: { pasang: PASANG, kocok: KOCOKAN, golongan: TANYA }, jeda: { pasang: 2.6, kocok: 3.2 } }, (k) => {
    const grup = new THREE.Group()
    const [pasang, kocok, golongan] = [buatPasang(), buatKocok(), buatGolongan()]
    kocok.grup.position.x = KOCOKAN
    const keping = RAK_GUGUS.map((x, i) => ({ aksi: x.aksi, m: buatGugus(x.aksi), rumah: RUMAH[i].clone() }))
    grup.add(pasang.grup, kocok.grup, golongan.grup, ...keping.map((x) => x.m))
    const rak = buatRak(alat, keping, 0.9, () => UJUNG, () => PASANG_GUGUS[Math.min(k.sudah, 2)].aksi)

    const tunda = buatTunda(k, 'kocok', KOCOK.length, 3)
    let [tempuh, n, pisah] = [0, 0, 0]
    const ayun = buatAyunan(alat, 'y', 0.95, (d) => {
      if (tunda.sibuk() || !k.siap('kocok')) return
      tempuh += d
      if (tempuh < JAUH) return
      tempuh = 0
      alat.tindak('kocok')
    })
    const mengocok: Pegang = { bidik: () => ({ di: v3(KOCOKAN + XT, 0.1 + ayun.kini, 0.6), r: 1.6, kena: ayun.dipegang }), tekan: ayun.tekan, gerak: ayun.gerak, lepas: ayun.lepas, maju: () => tempuh / JAUH }
    let y = 0
    return {
      grup,
      pegang: { pasang: rak.pegang, kocok: mengocok },
      sibuk: () => !!rak.coba || tunda.sibuk(),
      detak(nyata, waktu) {
        const w = alat.still ? 0 : waktu
        const buka = k.langkah === 'pasang'
        rak.detak(nyata, waktu, k.sudah, buka)
        const { coba } = rak
        pasang.grup.visible = k.tampak(PASANG)
        const ke = coba ? coba.ke : Math.min(k.sudah, 2)
        const lp = pasang.grup.visible ? pasang.detak(k.lewat('pasang') && !coba ? '' : PASANG_GUGUS[ke].pangkal, coba, buka && !coba, w) : []

        const lihat = tunda.detak(nyata)
        if (lihat !== n) [n, pisah] = [lihat, 0]
        const selesai = k.lewat('kocok') || (k.langkah === 'kocok' && k.sudah > n)
        ayun.sendiri(nyata, k.jalan && k.siap('kocok') && !tunda.sibuk())
        // Setelah dilepas, tabungnya kembali tegak di raknya.
        y = ayun.dipegang || k.jalan ? ayun.kini : damp(y, 0, 5, nyata)
        if (selesai && !KOCOK[n].larut) pisah = alat.still || k.mulai ? 1 : Math.min(1, pisah + nyata / 1.9)
        kocok.grup.visible = k.tampak(KOCOKAN)
        const lk = kocok.grup.visible ? kocok.detak(n, selesai ? 1 : clamp((tempuh / JAUH) * 1.2, 0, 1), lunak(pisah), y, w) : []

        golongan.grup.visible = k.tampak(TANYA)
        golongan.grup.position.x = TANYA + k.goyang
        const lg = golongan.grup.visible ? golongan.detak(k.soal, k.u, w) : []
        if (k.panggung === TANYA) return geser(lg, TANYA)
        if (k.panggung === KOCOKAN) return geser(lk, KOCOKAN)
        return [...lp, ...(buka || coba ? NAMA_RAK : []), ...rak.label(k.siap('pasang'), 'Pasang di sini', [30, -78])]
      },
    }
  })
}

export function latihanGugus(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [pasang, kocok, golongan] = [buatPasang(), buatKocok(), buatGolongan()]
  const m = buatGugus('oh')
  grup.add(pasang.grup, kocok.grup, golongan.grup, m)
  const seret = latihSeret(alat, m, RUMAH[0].clone(), 0.9, UJUNG.clone(), () => latihan.beres())
  const ayun = latihAyun(alat, 'y', 0.95, 5, (y) => v3(XT, 0.1 + y, 0.6), 1.6, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.3, 9.2, 0, -0.1],
    ganti() {
      seret.ulang()
      ayun.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      pasang.grup.visible = p === 'cubit'
      kocok.grup.visible = p === 'kepal'
      golongan.grup.visible = p === 'tunjuk' || p === 'dua' || p === 'telapak'
      seret.detak(nyata, waktu, p === 'cubit')
      if (p === 'cubit') return pasang.detak('metil', seret.terisi ? { aksi: 'oh', u: 1 } : null, !seret.terisi, w)
      if (p === 'kepal') return kocok.detak(0, ayun.pegang.maju(), 0, ayun.kini, w)
      return golongan.detak({ tunjuk: 3, dua: 0, telapak: 1 }[p] ?? 0, u, w)
    },
    pegang: { cubit: seret.pegang, kepal: ayun.pegang },
  })
  return latihan.ruang
}
