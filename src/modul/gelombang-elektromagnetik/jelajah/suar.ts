import * as THREE from 'three'
import { KUNING, buatBohlam, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { Tali } from '../../../scenes/tali.ts'
import { buatLatihan, buatPutar, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret } from '../../jelajah/seret.ts'
import { tulis } from '../../kendali.tsx'
import { buatOrang } from '../../medan-listrik/benda.ts'
import { papan } from '../../metabolisme/adegan.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatPengukur } from '../../termodinamika/benda.ts'
import { BESI, GELAP, KERTAS, PASIR, balok, buatKapal, buatLaut, buatSinar, buatSuar } from '../benda.ts'
import { SPEKTRUM, pita, type Jenis } from '../hitung.ts'
import { HILANG, MUNDUR, PILIH, PUTAR_LENSA } from './aturan.ts'
import { buatKerja, buatModel, buatSetel, latihAyun, latihPutar, latihSeret, pegangSetel, titik, type Pegang } from './kerangka.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const TAU = Math.PI * 2
const HIJAU = pita('gamma').warna

// ================================================================ Menjauh dari sumber gamma
/** Letak sumber, dan satuan ruang tiap meter. */
const [XS, SM, YS] = [-3.3, 1.55, -0.75]
const xr = (r: number) => XS + r * SM
const wadah = (): Bagian[] => [[balok(1.1, 1.3, 1, 0, 0, 0, 0.16), KUNING], [balok(1.2, 0.2, 1.1, 0, 0.62, 0, 0.06), GELAP], [cakram(0.12, 0.06).rotateX(Math.PI / 2).translate(0, -0.05, 0.52), TINTA], ...[0, 1, 2].map((i): Bagian => [new THREE.CylinderGeometry(0.4, 0.4, 0.05, 16, 1, false, (i * TAU) / 3 - 0.52, 1.04).rotateX(Math.PI / 2).translate(0, -0.05, 0.51), TINTA])]
function buatJarak() {
  const grup = new THREE.Group()
  const sumber = gambar(wadah())
  sumber.position.set(XS, YS, 0)
  const petugas = buatOrang(0.68, '#e8604f')
  const helm = gambar([[new THREE.SphereGeometry(0.76, 26, 14, 0, TAU, 0, Math.PI / 2).translate(0, 0.42, -0.05), KUNING], [cakram(0.86, 0.09).translate(0, 0.44, 0), KUNING]])
  const orang = new THREE.Group()
  orang.add(petugas, helm)
  const ukur = buatPengukur(0.95, 100, '%')
  ukur.grup.position.set(-0.3, 2.85, 0.1)
  const N = 9
  const sinar = Array.from({ length: N }, () => buatSinar(HIJAU, 0.05, 50))
  grup.add(
    sumber, orang, ukur.grup, ...sinar.map((s) => s.mesh),
    gambar([
      [balok(9.3, 0.3, 2.2, 0.3, -1.6, 0, 0.1), '#cfe4ee'],
      ...Array.from({ length: 5 }, (_, i): Bagian => [balok(0.07, 0.06, 1, xr(i), -1.42, 0.7, 0.02), GELAP]),
    ]),
  )
  for (let i = 1; i <= 4; i++) {
    const m = cetak(`${i} m`, 0.34)
    m.position.set(xr(i), -1.72, 1.12)
    grup.add(m)
  }
  return {
    grup,
    detak(r: number, waktu: number) {
      orang.position.set(xr(r), YS + 0.75, 0.2)
      ukur.baca(100 / (r * r), waktu)
      sinar.forEach((s, i) => {
        // Sinarnya menyebar ke segala arah, jadi makin jauh makin renggang.
        const a = (i / (N - 1)) * 1.5 - 0.04
        const L = 6.2 - i * 0.28
        s.mesh.position.set(XS, YS + 0.1, -0.3)
        s.mesh.rotation.z = a
        s.atur(v3(0.75, 0), v3(L, 0), (v) => 0.07 * Math.sin(v * 70 - waktu * 8 + i), (v) => 1 - v * 0.75)
      })
    },
    di: (r: number) => titik(xr(r), YS + 0.4, 0.8),
    label: (r: number): Label[] => [
      { teks: 'Sumber gamma', di: v3(XS, YS - 0.4, 0.5), ke: [14, 58] },
      { teks: `Dosis ${tulis(Math.round(100 / (r * r)), 0)}%`, di: v3(0.4, 2.85, 0.2), ke: [96, 0] },
      { teks: `${tulis(r, 1)} m`, di: v3(xr(r), YS + 1.5, 0.4), ke: [0, -26] },
    ],
  }
}

// ================================================================ Memotret tiang baja
const BARIS = Array.from({ length: 7 }, (_, i) => 1.8 - i * 0.6)
const RETAK = 2
function buatBaja() {
  const grup = new THREE.Group()
  const sumber = gambar(wadah())
  sumber.position.set(-3.55, 0, 0)
  const [masuk, lewat] = [0, 1].map(() => BARIS.map(() => buatSinar(HIJAU, 0.055, 80)))
  const film = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 4.3), datar('#eef2fa'))
  film.position.set(3.4, 0, 0.12)
  const bayang = new THREE.Mesh(pipa([v3(-0.7, 0.62), v3(-0.35, 0.72), v3(-0.05, 0.52), v3(0.3, 0.68), v3(0.7, 0.56)], 0.13, 40, 8), datar('#1d2436'))
  bayang.position.set(3.4, 0, 0.2)
  const retak = gambar([[pipa([v3(-0.62, 0.52), v3(-0.3, 0.72), v3(0.02, 0.5), v3(0.34, 0.7), v3(0.62, 0.58)], 0.075, 40, 8), TINTA]])
  retak.position.set(-0.3, 0, 0.72)
  const tiang = gambar([[balok(1.5, 4.5, 1.3, -0.3, 0, 0, 0.1), '#8f9ab3'], ...[-1.9, 1.9].map((y): Bagian => [balok(1.7, 0.3, 1.4, -0.3, y, 0, 0.06), '#5d6888']), ...[-1.9, 1.9].flatMap((y) => [-0.55, 0.55].map((x): Bagian => [cakram(0.1, 0.1).rotateX(Math.PI / 2).translate(-0.3 + x, y, 0.72), KERTAS]))])
  grup.add(sumber, tiang, retak, film, bayang, ...[...masuk, ...lewat].map((s) => s.mesh), gambar([[balok(1.75, 4.6, 0.16, 3.4, 0, 0, 0.06), GELAP], [balok(9.4, 0.26, 2, 0, -2.5, 0, 0.09), '#cfe4ee']]))
  return {
    grup,
    detak(u: number, waktu: number) {
      const nyala = u > 0.02 && u < 0.97
      BARIS.forEach((y, i) => {
        const [a, b] = [masuk[i], lewat[i]]
        a.mesh.visible = nyala
        const maju = clamp(u * 5, 0, 1)
        if (nyala) a.atur(v3(-2.95, y * 0.2, 0.3), v3(lerp(-2.95, -1.05, maju), lerp(y * 0.2, y * 0.82, maju), 0.3), (v) => 0.08 * Math.sin(v * 26 - waktu * 9))
        // Di tempat yang retak bajanya lebih tipis, jadi lebih banyak yang lewat.
        const kuat = i === RETAK ? 1 : 0.32
        b.mesh.visible = nyala && u > 0.24
        if (b.mesh.visible) b.atur(v3(0.5, y * 0.86, 0.3), v3(lerp(0.5, 2.55, clamp((u - 0.24) * 5, 0, 1)), y, 0.3), (v) => 0.08 * kuat * Math.sin(v * 28 - waktu * 9), () => 0.25 + 0.75 * kuat)
      })
      const jadi = clamp((u - 0.4) / 0.5, 0, 1)
      ;(film.material as THREE.MeshBasicMaterial).color.set('#eef2fa').lerp(new THREE.Color('#b9c3d8'), jadi)
      bayang.visible = jadi > 0.05
      ;(bayang.material as THREE.MeshBasicMaterial).color.set('#b9c3d8').lerp(new THREE.Color('#1d2436'), jadi)
      retak.visible = u > 0.97
    },
    label: (u: number): Label[] => [
      { teks: 'Tiang baja', di: v3(-0.3, 2.1, 0.7), ke: [0, -30] },
      { teks: u > 0.95 ? 'Garis retakan' : 'Film', di: v3(3.4, u > 0.95 ? 0.6 : 1.9, 0.3), ke: u > 0.95 ? [-30, 74] : [-10, -44] },
      ...(u > 0.97 ? [{ teks: 'Retak di dalam', di: v3(-0.3, 0.6, 0.8), ke: [-70, 84] as [number, number] }] : []),
    ],
  }
}

// ================================================================ Deret spektrum
const [L7, YD, LK, TK] = [1.24, 0.55, 1.1, 1.7]
const xd = (i: number) => (i - 3) * L7
const PENDEK: Record<Jenis, string> = { radio: 'Radio', mikro: 'Mikro', inframerah: 'Inframerah', tampak: 'Cahaya', ultraviolet: 'Ultraviolet', sinarx: 'Sinar-X', gamma: 'Gamma' }
const URUT = SPEKTRUM.map((p) => p.id)
/** Keping satu jenis gelombang. Gelombang yang lebih pendek digambar lebih rapat, tetapi tidak berskala. */
function buatKeping(id: Jenis) {
  const i = URUT.indexOf(id)
  const g = new THREE.Group()
  const garis = new Tali(150, 6)
  const putih = new THREE.Color('#ffffff')
  const n = [0.7, 1.1, 1.8, 3, 4.6, 7, 10][i]
  garis.bentuk((u, h) => h.set((u - 0.5) * LK * 0.84, Math.sin(u * n * TAU) * 0.36, 0.2), () => 0.032, () => putih)
  g.add(gambar([[balok(LK, TK, 0.3, 0, 0, 0, 0.1), SPEKTRUM[i].warna]]), garis.mesh)
  return g
}
const ACAK: Jenis[] = ['sinarx', 'inframerah', 'mikro', 'ultraviolet']
const RUMAH = ACAK.map((_, i) => v3(-3.3 + i * 2.2, -2.75, 0.6))
function buatDeret() {
  const grup = new THREE.Group()
  const lampu = buatBohlam()
  lampu.grup.position.set(0, 2.35, 0)
  lampu.grup.scale.setScalar(1.7)
  const tetap = URUT.map((id, i) => {
    const m = buatKeping(id)
    m.position.set(xd(i), YD, 0.1)
    grup.add(m)
    return m
  })
  const lubang = URUT.map((id, i) => {
    const m = gambar([[balok(LK, TK, 0.12, xd(i), YD, -0.05, 0.08), '#dfe5f0']])
    m.visible = (HILANG as readonly string[]).includes(id)
    grup.add(m)
    return m
  })
  grup.add(lampu.grup, gambar([[balok(L7 * 7 + 0.3, TK + 0.42, 0.3, 0, YD, -0.35, 0.12), GELAP], [cakram(0.08, 0.7).translate(0, 1.95, -0.3), BESI], [balok(9, 0.26, 1.3, 0, -3.85, 0.3, 0.1), '#d9a066']]))
  return {
    grup,
    detak(isi: Set<Jenis>, waktu: number) {
      URUT.forEach((id, i) => {
        tetap[i].visible = isi.has(id)
        lubang[i].visible = !isi.has(id)
      })
      const u = (isi.size - 3) / HILANG.length
      lampu.nyalakan(u === 1 ? 1 : u * 0.5 + (u && waktu ? 0.06 * Math.sin(waktu * 9) : 0))
    },
    label: (isi: Set<Jenis>): Label[] => URUT.flatMap((id, i) => (isi.has(id) ? [{ teks: PENDEK[id], di: v3(xd(i), YD + (i % 2 ? -1 : 1) * (TK / 2 + 0.2), 0.3), ke: [0, i % 2 ? 12 : -12] as [number, number] }] : [])),
  }
}

// ================================================================ Mercusuar di malam hari
const POROS = v3(3.1, -1.55, 0.9)
const RE = 0.7
function buatMercusuar(alat: Alat) {
  const grup = new THREE.Group()
  const suar = buatSuar()
  suar.grup.scale.setScalar(1.18)
  suar.grup.position.set(-0.4, -1.85, 0.2)
  const lampu = v3(-0.4, -1.85 + suar.lampu.y * 1.18, 0.2)
  const putaran = new THREE.Group()
  putaran.position.copy(lampu)
  // Berkas digambar datar dan memendek saat menghadap penonton, seperti cahaya yang berputar dilihat dari samping.
  const kipas = new THREE.ShapeGeometry(new THREE.Shape([[0, -0.13], [3.7, -0.92], [3.7, 0.92], [0, 0.13]].map(([x, y]) => new THREE.Vector2(x, y))))
  const berkas = [1, -1].map((arah) => {
    const m = new THREE.Mesh(kipas, datar('#ffe88a', 0.6))
    putaran.add(m)
    return { m, arah }
  })
  const silau = new THREE.Mesh(new THREE.CircleGeometry(1, 40), datar('#fff3b8', 0.5))
  silau.position.z = 0.9
  putaran.add(silau)
  const laut = buatLaut(9.4, 2.6, -2.1, 0.9, 12)
  const kapal = buatKapal('#e8604f', false).grup
  kapal.scale.setScalar(0.36)
  kapal.position.set(-3.4, -2.08, 0.5)
  const engkol = new THREE.Group()
  engkol.position.copy(POROS)
  engkol.add(gambar([[cakram(0.2, 0.5).rotateX(Math.PI / 2), GELAP], [balok(RE + 0.1, 0.2, 0.16, RE / 2, 0, 0.2, 0.06), BESI], [cakram(0.19, 0.62).rotateX(Math.PI / 2).translate(RE, 0, 0.5), KUNING]]))
  grup.add(
    papan(9.5, 6.2, 0, 0.65, '#33406f', -1.9), laut.grup, suar.grup, putaran, kapal, engkol,
    gambar([[bola(2.1, -0.4, -2.25, 0, 1, 0.24, 0.6), PASIR], [balok(1.5, 1.5, 0.7, POROS.x, POROS.y, 0.35, 0.16), '#8a6bd1'], [cakram(0.55, 0.14).rotateX(Math.PI / 2).translate(POROS.x, POROS.y, 0.74), '#b9aef0'], [balok(1.8, 0.24, 1, POROS.x, POROS.y - 0.86, 0.35, 0.08), GELAP]]),
  )
  let bebas = 0
  return {
    grup,
    /** `putar`: banyak putaran engkolnya. `selesai`: lensanya berputar sendiri. */
    detak(putar: number, nyala: number, selesai: boolean, nyata: number, waktu: number) {
      if (selesai && !alat.still) bebas += nyata * 0.16
      laut.detak(waktu)
      engkol.rotation.z = -putar * TAU
      const a = (putar * 0.75 + bebas) * TAU + 0.35
      const hadap = Math.cos(a)
      suar.nyala(nyala)
      berkas.forEach(({ m, arah }) => {
        m.visible = nyala > 0.03 && Math.abs(hadap) > 0.03
        m.scale.x = hadap * arah || 0.01
        m.material.opacity = 0.62 * nyala
      })
      // Saat berkasnya menghadap ke sini, yang terlihat adalah lampunya yang menyilaukan.
      silau.visible = nyala > 0.03
      silau.scale.setScalar(0.3 + 0.75 * nyala * Math.max(0, Math.sin(a)) ** 6)
      kapal.position.y = -2.08 + Math.sin(waktu * 1.2) * 0.04
    },
    label: (nyala: number, selesai: boolean): Label[] => [
      { teks: selesai ? 'Terlihat dari jauh' : nyala > 0.05 ? 'Berkas cahaya' : 'Lampu yang padam', di: v3(-0.4, lampu.y + 0.2, 0.6), ke: [0, -62] },
      { teks: 'Engkol lensa', di: v3(POROS.x, POROS.y + 0.75, 0.9), ke: [0, -34] },
    ],
  }
}

const [JARAK, BAJA, DERET, SUAR, PILIHAN] = [0, 24, 48, 72, 96]
const KOTAK_DERET: Kotak = [9.3, 8.6, 0, -0.45]
const KOTAK: Record<number, Kotak> = { [JARAK]: [9.5, 6.2, 0.25, 0.9], [BAJA]: [9.5, 5.8, BAJA, 0], [DERET]: [KOTAK_DERET[0], KOTAK_DERET[1], DERET, KOTAK_DERET[3]], [SUAR]: [9.4, 7, SUAR, 0.3], [PILIHAN]: [8.9, 6, PILIHAN, 0.2] }
const geser = (l: Label[], x: number) => l.map((a) => ({ ...a, di: a.di.clone().setX(a.di.x + x) }))
const ADA: Jenis[] = URUT.filter((id) => !(HILANG as readonly string[]).includes(id))

export function ruangSuar(alat: Alat): Ruang {
  return buatKerja(alat, 'suar', { kotak: KOTAK, di: { mundur: JARAK, gamma: BAJA, susun: DERET, lensa: SUAR, pilih: PILIHAN }, jeda: { mundur: 2.2, gamma: 2.8, susun: 2.4, lensa: 3 } }, (k) => {
    const grup = new THREE.Group()
    const [jarak, baja, deret, suar, model] = [buatJarak(), buatBaja(), buatDeret(), buatMercusuar(alat), buatModel(alat, 'spektrum', PILIHAN)]
    const di = (x: number, m: THREE.Object3D) => {
      const g = new THREE.Group()
      g.position.x = x
      g.add(m)
      grup.add(g)
      return g
    }
    const [gb, gd, gs] = [di(BAJA, baja.grup), di(DERET, deret.grup), di(SUAR, suar.grup)]
    const isi = new Set<Jenis>(ADA)
    let dibantu = -1
    const keping = ACAK.map((id, i) => ({ m: bungkus(buatKeping(id)), rumah: RUMAH[i].clone().setX(RUMAH[i].x + DERET) }))
    grup.add(jarak.grup, model.grup, ...keping.map((x) => x.m))
    const slot = (i: number) => ({ id: i, di: v3(xd(i) + DERET, YD, 0.6) })
    const seret = buatSeret(alat, keping, 0.85, (n) => (n === dibantu ? [slot(URUT.indexOf(ACAK[n]))] : URUT.flatMap((id, i) => (isi.has(id) ? [] : [slot(i)]))), (n, tempat) => {
      const id = ACAK[n]
      dibantu = -1
      if (URUT[tempat] === id) {
        isi.add(id)
        alat.tindak('susun')
      } else {
        seret.kembali(n, true)
        alat.tindak('tukar')
      }
    })
    const susun: Pegang = {
      // Memilih keping dan tempatnya adalah tugas siswa, jadi tandanya baru muncul saat menyeret.
      bidik: () => (seret.pegang ? seret.bidik() : null),
      tekan: seret.tekan,
      gerak: seret.gerak,
      lepas: seret.lepas,
      maju: () => 0,
      bantu() {
        dibantu = ACAK.findIndex((id) => id === URUT.find((x) => !isi.has(x)))
        if (dibantu >= 0) seret.bantu(dibantu)
      },
    }
    const mundur = buatSetel(alat, { awal: MUNDUR.dekat, dari: MUNDUR.dekat, sampai: 4.4, sasaran: MUNDUR.jauh, dekat: 0.42, laju: 1.2, selesai: () => alat.tindak('mundur') })
    const engkol = buatPutar(alat, () => POROS.clone().setX(POROS.x + SUAR))
    let [putar, putarTuju] = [0, 0]
    const lensa: Pegang = {
      bidik: () => ({ di: POROS.clone().setX(POROS.x + SUAR), r: 1.1, kena: engkol.dipegang() }),
      tekan: engkol.tekan,
      gerak: (p) => void (putarTuju = Math.min(PUTAR_LENSA, putarTuju + Math.max(0, engkol.gerak(p)))),
      lepas: engkol.lepas,
      maju: () => putarTuju / PUTAR_LENSA,
    }
    return {
      grup,
      pegang: { mundur: pegangSetel(mundur, (p) => (alat.keBidang(p).x - XS) / SM, () => jarak.di(mundur.kini), 0.95), susun, lensa },
      masuk() {
        if (!k.mulai) return
        if (k.lewat('mundur')) mundur.langsung(MUNDUR.jauh)
        for (const id of HILANG.slice(0, k.lewat('susun') ? HILANG.length : k.langkah === 'susun' ? k.sudah : 0)) isi.add(id)
        if (k.lewat('lensa')) putar = putarTuju = PUTAR_LENSA
      },
      detak(nyata, waktu) {
        mundur.detak(nyata, k.siap('mundur'), k.jalan)
        jarak.grup.visible = k.tampak(JARAK)
        if (jarak.grup.visible) jarak.detak(mundur.kini, waktu)

        const u = k.tahan('gamma', nyata)
        gb.visible = k.tampak(BAJA)
        if (gb.visible) baja.detak(u, waktu)

        gd.visible = k.tampak(DERET)
        if (gd.visible) deret.detak(isi, waktu)
        if (k.langkah === 'susun') seret.detak(nyata, waktu)
        keping.forEach(({ m }, i) => (m.visible = gd.visible && k.langkah === 'susun' && !seret.isi[i].habis && !isi.has(ACAK[i])))

        if (k.siap('lensa') && k.jalan && !engkol.dipegang()) putarTuju = Math.min(PUTAR_LENSA, putarTuju + nyata * 0.5)
        putar = alat.still ? putarTuju : damp(putar, putarTuju, 12, nyata)
        if (k.siap('lensa') && putarTuju >= PUTAR_LENSA && PUTAR_LENSA - putar < 0.02) alat.tindak('lensa')
        gs.visible = k.tampak(SUAR)
        const nyala = clamp((putar / PUTAR_LENSA) * 1.6, 0, 1)
        if (gs.visible) suar.detak(putar, nyala, k.lewat('lensa'), nyata, waktu)

        model.grup.visible = k.tampak(PILIHAN)
        // Sebelum dijawab, modelnya masih di jawaban sebelumnya. Dimulai dari cahaya tampak di tengah.
        const jawab = k.u ? PILIH[k.soal].aksi : k.soal ? PILIH[k.soal - 1].aksi : 'tampak'
        if (model.grup.visible) model.detak({ t: URUT.indexOf(jawab) }, nyata, waktu, k.goyang)

        if (k.panggung === JARAK) return jarak.label(mundur.kini)
        if (k.panggung === BAJA) return geser(baja.label(u), BAJA)
        if (k.panggung === SUAR) return geser(suar.label(nyala, k.lewat('lensa')), SUAR)
        if (k.panggung === PILIHAN) return model.label()
        return [
          ...geser(deret.label(isi), DERET),
          ...(k.langkah === 'susun' ? ACAK.flatMap((id, i) => (isi.has(id) || seret.isi[i].habis ? [] : [{ teks: PENDEK[id], di: keping[i].m.position.clone().add(v3(0, -TK / 2 - 0.12, 0.3)), ke: [0, 12] as [number, number] }])) : []),
        ]
      },
    }
  })
}

// ================================================================ Latihan
export function latihanSuar(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [jarak, baja, deret, suar, model] = [buatJarak(), buatBaja(), buatDeret(), buatMercusuar(alat), buatModel(alat, 'spektrum', 0)]
  const keping = bungkus(buatKeping('mikro'))
  grup.add(jarak.grup, baja.grup, deret.grup, suar.grup, model.grup, keping)
  const isi = new Set<Jenis>(URUT.filter((id) => id !== 'mikro'))
  const seret = latihSeret(alat, keping, v3(0, -2.75, 0.6), 0.85, v3(xd(1), YD, 0.6), () => latihan.beres())
  const orang = latihAyun(alat, 'x', 1.6, 3, (x) => jarak.di(2.4 + x / SM), 0.95, () => latihan.beres())
  const engkol = latihPutar(alat, POROS, 1.1, 0.8, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.5, 8.4, 0.1, -0.3],
    ganti() {
      seret.ulang()
      orang.ulang()
      engkol.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      jarak.grup.visible = p === 'telapak'
      baja.grup.visible = p === 'dua'
      deret.grup.visible = p === 'cubit'
      suar.grup.visible = p === 'kepal'
      model.grup.visible = p === 'tunjuk'
      seret.detak(nyata, waktu, p === 'cubit')
      const putar = engkol.detak(nyata)
      if (p === 'telapak') {
        const r = 2.4 + orang.kini / SM
        jarak.detak(r, w)
        return jarak.label(r)
      }
      if (p === 'dua') {
        baja.detak(u, w)
        return baja.label(u)
      }
      if (p === 'cubit') {
        const kini = seret.terisi ? new Set<Jenis>(URUT) : isi
        deret.detak(kini, w)
        return deret.label(kini)
      }
      if (p === 'kepal') {
        const nyala = clamp(putar * 1.4, 0, 1)
        suar.detak(putar, nyala, false, nyata, w)
        return suar.label(nyala, false)
      }
      if (!model.grup.visible) return []
      model.detak({ t: u > 0.3 ? 0 : 3 }, nyata, w)
      return model.label()
    },
    pegang: { cubit: seret.pegang, telapak: orang.pegang, kepal: engkol.pegang },
  })
  return latihan.ruang
}
