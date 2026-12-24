import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING, MERAH } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { Tali } from '../../scenes/tali.ts'
import { TINTA, bola, cakram, gambar, panah, pipa, v3, type Bagian } from '../../scenes/tinta.ts'
import { H, KODON, WARNA_BASA, WARNA_INTRON, WARNA_RNA, buatAsam, buatDna, buatEkson, buatHenti, buatInsulin, buatPolimerase, buatPori, buatRantai, buatRibosomMini, buatRna, buatSabit, buatSelMerah, buatTudung, cetak, naik, type Basa } from './benda.ts'
import { HENTI, PESAN, asam, keRna, kodon, mutasikan, namaAsam, type Mutasi } from './hitung.ts'
import { buatMesin } from './mesin.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const angka = (a: unknown) => Number(a)

/** Adegan dengan satu penggeser `t`, yang mengejar nilainya dengan halus. */
function rangkaAdegan(kotak: Adegan['kotak'], awal: Adegan['awal'], grup: THREE.Group, maks: number, letak: (t: number, waktu: number) => Label[], saatDiatur?: (a: Parameters<Adegan['atur']>[0], langsung: boolean) => boolean | void, batas?: () => number): Adegan {
  let [t, tuju] = [0, 0]
  const ujungnya = () => Math.min(tuju, batas?.() ?? maks)
  const adegan: Adegan = {
    grup,
    kotak,
    awal,
    tetap: true,
    label: [],
    atur(a, langsung) {
      if (a.t !== undefined) tuju = clamp(angka(a.t), 0, maks)
      const loncat = saatDiatur?.(a, langsung)
      if (langsung || loncat) t = ujungnya()
      adegan.label = letak(t, 0)
    },
    detak(dt, waktu) {
      if (!dt) return
      t = damp(t, ujungnya(), 9, dt)
      adegan.label = letak(t, waktu)
    },
  }
  return adegan
}

// ================================================================ 1. Gen dan pesannya
function adeganGen(): Adegan {
  const grup = new THREE.Group()
  const [alir, banding] = [new THREE.Group(), new THREE.Group()]
  grup.add(alir, banding)

  // ---------- Dari inti sampai ribosom
  const [ix, iy, R] = [-1.45, 0.5, 2.15]
  const PINTU = -0.5
  const celah = [PINTU, 1.35, 2.75, 4.35]
  const selubung: Bagian[] = [[bola(1, ix, iy, -1.35, R, R, 0.42), '#e4dbfb'], [bola(0.45, ix - 1.15, iy + 1.05, -0.95, 1, 0.9, 0.6), '#b9a7f0']]
  celah.forEach((a, i) => {
    const [dari, ke] = [a + 0.2, (celah[i + 1] ?? celah[0] + Math.PI * 2) - 0.2]
    for (const r of [R, R - 0.24])
      selubung.push([pipa(Array.from({ length: 12 }, (_, j) => lerp(dari, ke, j / 11)).map((b) => v3(ix + Math.cos(b) * r, iy + Math.sin(b) * r, -0.7)), 0.075, 40, 8), '#8f7be0'])
    for (const s of [-1, 1]) selubung.push([bola(0.17, ix + Math.cos(a + s * 0.17) * (R - 0.12), iy + Math.sin(a + s * 0.17) * (R - 0.12), -0.68), '#6f5bc9'])
  })
  alir.add(gambar(selubung))
  const S = 0.72
  const dna = buatDna('ATGGCCCTG')
  dna.grup.scale.setScalar(S)
  dna.grup.position.set(ix, iy + 0.55, -0.3)
  alir.add(dna.grup)
  const pol = buatPolimerase()
  pol.grup.scale.setScalar(0.42)
  const mrna = buatRna('AUGGCCCUG', -1)
  const ribosom = buatRibosomMini(0.86)
  ribosom.position.set(1.95, -1.15, -0.75)
  const lain = [[2.95, 1.9], [1.25, 2.35], [-0.2, -2.35], [-2.6, -2.3], [3.05, 0.65]].map(([x, y]) => {
    const r = buatRibosomMini(0.24)
    r.position.set(x, y, -0.7)
    return r
  })
  const rantai = buatRantai('MALW', 0.25)
  const jadi = buatInsulin(0.95)
  alir.add(pol.grup, mrna.grup, ribosom, ...lain, rantai.grup, jadi)
  const [A, B, C] = [v3(0, 0), v3(0, 0), v3(0, 0)]
  const pori = v3(ix + Math.cos(PINTU) * (R - 0.12), iy + Math.sin(PINTU) * (R - 0.12), -0.2)

  // ---------- DNA dan RNA berdampingan
  const [dna2, rna2] = [buatDna('ATGGCCCTGT'), buatRna('AUGGCCCUGU')]
  dna2.grup.position.y = 1.35
  rna2.grup.position.y = -1.95
  for (const g of [dna2.grup, rna2.grup]) g.scale.setScalar(1.36)
  banding.add(dna2.grup, rna2.grup)

  let lihat = 'alir'
  let [buka, tujuBuka] = [0, 0]
  function letakAlir(t: number, waktu: number): Label[] {
    const [salin, keluar, rakit] = [clamp(t, 0, 1), clamp(t - 1, 0, 1), clamp(t - 2, 0, 1)]
    const kepala = salin * 9.4
    const kerja = naik(t, 0.02, 0.2) * (1 - naik(t, 0.95, 1.2))
    dna.bentuk(
      (i) => {
        const d = i - kepala + 1.4
        return Math.sign(d) * Math.max(0, Math.abs(d) - lerp(-9, 2.1, kerja)) * 0.5 + (1 - kerja) * waktu * 0.12
      },
      (i) => 0.5 * kerja * Math.exp(-(((i - kepala + 1.4) / 1.9) ** 4)),
    )
    pol.grup.visible = kerja > 0.02
    pol.grup.scale.setScalar(0.42 * Math.max(0.01, kerja))
    pol.grup.position.set(ix + dna.x(kepala - 1.2) * S, iy + 0.55, -0.3)
    mrna.bentuk((i, p) => {
      A.set(ix + dna.x(i) * S, iy + 0.55 + 0.05 + naik(kepala - i, 3, 7) * 0.55, 0.05)
      B.set(0.62 + i * 0.325, -1.28 + Math.sin(i * 0.9) * 0.05, 0.1)
      C.copy(pori).multiplyScalar(2).addScaledVector(A, -0.5).addScaledVector(B, -0.5)
      C.x += (i - 4) * 0.1
      const u = clamp(naik(keluar, 0, 1), 0, 1)
      p.set(0, 0, 0).addScaledVector(A, (1 - u) ** 2).addScaledVector(C, 2 * u * (1 - u)).addScaledVector(B, u * u)
      p.y += Math.sin(waktu * 1.5 + i * 0.7) * 0.04 * Math.sin(u * Math.PI)
      return Math.sin(u * Math.PI) * -0.4 + u * Math.PI
    }, clamp(kepala, 0, 9))
    for (const b of mrna.basa) {
      b.m.scale.multiplyScalar(S)
      b.h.rotation.z = -b.m.rotation.z
    }
    const lipat = naik(rakit, 0.72, 0.95)
    rantai.bentuk((i, p) => void p.set(1.95 + Math.sin(i * 1.4) * 0.34, -0.35 + i * 0.44, 0.15), (rakit / 0.7) * 4 * (1 - lipat))
    jadi.visible = lipat > 0.02
    jadi.position.set(2.0, 0.95, 0.2)
    jadi.scale.setScalar(0.95 * Math.max(0.01, lipat))
    jadi.rotation.y = waktu * 0.5
    ribosom.position.x = 1.95 + (rakit > 0 && rakit < 0.95 ? Math.sin(waktu * 6) * 0.02 : 0)
    const label: Label[] = [{ teks: 'Inti sel', di: v3(ix - 1.5, iy - 1.4, -0.6), ke: [-28, 52] }]
    if (t < 0.6) label.push({ teks: 'Gen di DNA', di: v3(ix + 0.4, iy + 1.0, 0), ke: [40, -80] }, { teks: 'Ribosom', di: v3(2.7, -0.8, 0), ke: [10, -66] })
    else if (t < 1.35) label.push({ teks: 'RNA polimerase', di: v3(ix + 0.7, iy + 1.1, 0), ke: [70, -70] }, { teks: 'mRNA', di: mrna.basa[2].m.position.clone(), ke: [-60, 88] })
    else if (t < 2.3) label.push({ teks: 'Pori inti', di: pori.clone(), ke: [-40, 90] }, { teks: 'mRNA', di: mrna.basa[7].m.position.clone(), ke: [-10, 66] })
    else label.push({ teks: 'mRNA', di: v3(0.8, -1.45, 0.2), ke: [-40, 60] }, lipat > 0.4 ? { teks: 'Protein jadi', di: v3(2.1, 1.6, 0.2), ke: [-30, -52] } : { teks: 'Rantai asam amino', di: v3(2.1, 0.2, 0.3), ke: [-60, -110] })
    return label
  }
  const adegan = rangkaAdegan(
    [7.6, 6.3, 0],
    [0.06, -0.12],
    grup,
    3,
    (t, waktu) => {
      alir.visible = lihat === 'alir'
      banding.visible = !alir.visible
      if (alir.visible) return letakAlir(t, waktu)
      dna2.bentuk((i) => (1 - buka) * (((i - 4.5) * Math.PI) / 5 + 0.3), () => 0)
      rna2.bentuk((i, p) => {
        p.set((i - 4.5) * H, Math.sin(i * 0.8 + waktu * 0.9) * 0.09, 0)
        return Math.cos(i * 0.8 + waktu * 0.9) * 0.12
      })
      return [
        { teks: 'DNA, dua untai', di: v3(2.3, 2.2), ke: [-10, -34] },
        { teks: 'RNA, satu untai', di: v3(-2.4, -1.95), ke: [10, 46] },
        ...(buka > 0.8 ? [{ teks: 'Timin', di: v3(dna2.x(1) * 1.36, 2.0, 0.2), ke: [20, -54] } as Label, { teks: 'Tiga ikatan', di: v3(dna2.x(5) * 1.36, 1.3, 0.2), ke: [66, 74] } as Label] : [{ teks: 'Pilinan ganda', di: v3(-0.6, 2.1), ke: [-50, -40] } as Label]),
        { teks: 'Urasil', di: v3((1 - 4.5) * H * 1.36, -1.4, 0.2), ke: [56, -56] },
      ]
    },
    (a, langsung) => {
      const ganti = lihat !== a.lihat
      lihat = String(a.lihat)
      tujuBuka = angka(a.buka)
      if (langsung || ganti) buka = tujuBuka
      return ganti
    },
  )
  const { detak } = adegan
  adegan.detak = (dt, waktu, ...sisa) => {
    if (dt) buka = damp(buka, tujuBuka, 9, dt)
    detak(dt, waktu, ...sisa)
  }
  return adegan
}

// ================================================================ 2. Transkripsi
/** Kotak TATA, lalu awal gen insulin. Jaraknya dipendekkan. */
export const PROMOTOR = 'GCTATAAAGC'
function adeganTranskripsi(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  grup.add(isi)
  const gen = 'ATGGCCCTGTGG'
  const M = PROMOTOR.length
  const dna = buatDna(PROMOTOR + gen + 'AAC')
  const rna = buatRna(keRna(gen), -1)
  const pol = buatPolimerase()
  const racun = gambar([[new THREE.IcosahedronGeometry(0.36, 0).toNonIndexed(), '#b05cc9'], [new THREE.IcosahedronGeometry(0.2, 0).translate(0.34, 0.2, 0).toNonIndexed(), '#d59ae6']])
  const papan = gambar([[new RoundedBoxGeometry(H * 6, 0.2, 0.3, 3, 0.09), KUNING]])
  papan.position.set((dna.x(2) + dna.x(7)) / 2, 1.22, 0)
  isi.add(dna.grup, rna.grup, pol.grup, papan)
  isi.add(racun)
  let beracun = false
  let hadir = 0
  return rangkaAdegan(
    [8.4, 6.6, 0.3],
    [0.08, -0.1],
    grup,
    3,
    (t, waktu) => {
      const mendarat = naik(t, 0.05, 0.7)
      const pergi = naik(t, 2.72, 3)
      const buka = naik(t, 0.6, 1) * (1 - pergi)
      const kepala = M + 1 + clamp((t - 1) / 1.7, 0, 1) * (gen.length - 1)
      hadir = damp(hadir, beracun ? 1 : 0, 0.12, 1)
      dna.bentuk(
        (i) => {
          const d = i - kepala + 1.6
          return Math.sign(d) * Math.max(0, Math.abs(d) - lerp(3.6, 3, buka)) * 0.52
        },
        (i) => 0.55 * buka * Math.exp(-(((i - kepala + 1.6) / 2.6) ** 4)),
      )
      const px = lerp(dna.x(4), dna.x(kepala - 1.6), naik(t, 0.6, 1))
      const macet = beracun && t > 1.02 ? Math.sin(waktu * 22) * 0.02 : 0
      pol.grup.position.set(px + macet + pergi * 1.3, (1 - mendarat) * 2.05 + pergi * 2.9, 0)
      pol.grup.scale.setScalar(lerp(0.8, 1, mendarat) - pergi * 0.5)
      racun.visible = hadir > 0.03
      racun.position.set(px + 1.15, lerp(3, 0.75, hadir), 1.15)
      racun.scale.setScalar(Math.max(0.01, hadir))
      racun.rotation.set(waktu * 0.6, waktu * 0.8, 0)
      const panjang = t < 0.95 ? 0 : kepala - M
      const lepas = naik(t, 2.75, 3)
      rna.bentuk((j, p) => {
        const d = kepala - (M + j) - 0.5
        const e = Math.max(0, d - 4)
        p.set(dna.x(kepala - 0.5 - Math.min(d, 4)) - 0.37 * e, 0.07 + 1.75 * (1 - Math.exp(-0.42 * e)), Math.min(1, e * 0.9) * 0.95)
        const lurus = v3(dna.x(M + 3 + j) - 1.4, 1.75 + Math.sin(j * 0.8 + waktu) * 0.1, 0.6)
        p.lerp(lurus, lepas)
        return (1 - lepas) * Math.min(1, e) * -0.5
      }, panjang)
      isi.position.x = lerp(lerp(-dna.x(4) - 0.9, 0.15 + naik(t, 1.2, 2.6) * 0.9 - px, naik(t, 0.5, 1)), -dna.x(15.5), pergi)
      const label: Label[] = []
      const di = (x: number, y: number, z = 0) => v3(x + isi.position.x, y, z)
      if (t < 0.9) label.push({ teks: 'Promotor (kotak TATA)', di: di(papan.position.x, 1.3), ke: [90, -64] }, { teks: 'Untai cetakan', di: di(dna.x(6), -0.62), ke: [30, 74] }, { teks: 'RNA polimerase', di: di(pol.grup.position.x - 1.2, pol.grup.position.y + 0.4, 0.4), ke: [-24, -46] })
      else if (t < 2.8) {
        label.push({ teks: 'Untai cetakan', di: di(dna.x(kepala - 2), -1.2), ke: [40, 78] }, ...(racun.visible ? [] : [{ teks: 'Untai pengode', di: di(dna.x(kepala + 2.4), 0.62), ke: [50, -64] } as Label]))
        if (t > 1.15) label.push({ teks: 'RNA', di: rna.basa[0].m.position.clone().add(isi.position), ke: [-20, -44] })
      } else label.push({ teks: 'RNA lepas', di: rna.basa[2].m.position.clone().add(isi.position), ke: [-20, -50] }, { teks: 'DNA menutup lagi', di: di(dna.x(15), -0.6), ke: [30, 70] })
      if (racun.visible && hadir > 0.6) label.push({ teks: 'Racun jamur', di: racun.position.clone().add(isi.position), ke: [60, -56] })
      return label
    },
    (a, langsung) => {
      beracun = a.racun === true
      if (langsung) hadir = beracun ? 1 : 0
    },
    // Dengan racun, mesinnya berhenti tidak lama setelah mulai.
    () => (beracun ? 1.35 : 3),
  )
}

// ================================================================ 3. Pematangan mRNA
export const EKSON = [
  ['Ekson 1', '#7cc4ff'],
  ['Ekson 2', '#ffd76b'],
  ['Ekson 3', '#8ed1ab'],
] as const
function adeganMatang(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  const L = 1.12
  const ekson = EKSON.map(([n, w]) => buatEkson(n, w, L))
  const intron = [new Tali(60, 8), new Tali(60, 8)]
  const abu = new THREE.Color(WARNA_INTRON)
  const tudung = buatTudung(0.27)
  const butir = Array.from({ length: 7 }, () => {
    const g = new THREE.Group()
    g.add(gambar([[bola(0.17), WARNA_BASA.A]]), Object.assign(cetak('A', 0.2), { renderOrder: 2 }))
    g.children[1].position.z = 0.18
    return g
  })
  const mesin = [0, 1].map(() => gambar([[bola(0.32, -0.34, 0.05, -0.25), '#f6b26b'], [bola(0.32, 0.34, 0.05, -0.25), '#f6b26b'], [bola(0.36, 0, -0.18, -0.35), '#ff8f5d'], [bola(0.26, 0, 0.35, -0.3), '#ffcf99']]))
  isi.add(...ekson, ...intron.map((t) => t.mesh), tudung, ...butir, ...mesin)
  const dinding = new THREE.Group()
  const pori = buatPori(0.62)
  dinding.add(pori, gambar([1, -1].flatMap((s) => [-0.17, 0.17].map((x): Bagian => [cakram(0.1, 2.4).translate(x, s * 2.05, 0), '#8f7be0']))))
  grup.add(isi, dinding)
  let lewati = false
  return rangkaAdegan(
    [7.8, 5.4, 0.35],
    [0.1, -0.16],
    grup,
    4,
    (t, waktu) => {
      const [tutup, ekor, keluar] = [naik(t, 0.2, 1), clamp(t - 1, 0, 1), naik(t, 3.15, 4)]
      // Dua putaran penyambungan. Kalau ekson 2 dilewati, keduanya menjadi satu simpul besar.
      const u = lewati ? [naik(t, 2.05, 2.75), naik(t, 2.05, 2.75)] : [naik(t, 2.02, 2.5), naik(t, 2.4, 2.85)]
      const lepas = lewati ? [naik(t, 2.75, 3.05), naik(t, 2.75, 3.05)] : [naik(t, 2.5, 2.8), naik(t, 2.85, 3.1)]
      const jarak = 1.8
      const x = lewati ? [lerp(-jarak, -L / 2, u[0]), 0, lerp(jarak, L / 2, u[0])] : [lerp(-jarak, -L, u[0]), 0, lerp(jarak, L, u[1])]
      const angkat = lewati ? u[0] * 1.55 + lepas[0] * 1.1 : 0
      const hilang = lewati ? 1 - naik(t, 3, 3.3) : 1
      ekson.forEach((e, i) => {
        e.position.set(x[i], (i === 1 ? angkat : 0) + Math.sin(waktu * 0.9 + i) * 0.03, 0)
        e.visible = i !== 1 || hilang > 0.02
        e.scale.setScalar(i === 1 ? Math.max(0.01, hilang) : 1)
      })
      intron.forEach((tali, k) => {
        const pudar = 1 - naik(t, 3, 3.3)
        const m = tali.mesh
        m.visible = pudar > 0.02
        if (!m.visible) return
        const [a, b] = [ekson[k].position, ekson[k + 1].position]
        const [ax, bx] = [a.x + L / 2 - 0.05, b.x - L / 2 + 0.05]
        const naikan = lewati ? 0 : lepas[k] * 1.35
        tali.bentuk(
          (v, p) => {
            const sudut = v * Math.PI * 2
            const lebar = lewati ? 0 : u[k] * 0.62
            // Saat ekson 2 dilewati, kedua intron mengembung ke samping dan bertemu di bawahnya, lalu lepas bersamanya.
            const kembung = lewati ? Math.sin(v * Math.PI) * u[k] * (k ? 0.85 : -0.85) : 0
            const jauh = lewati ? lepas[0] * 1.1 : 0
            p.set(lerp(ax, bx, v) - Math.sin(sudut) * lebar + kembung, lerp(a.y + (k ? 0 : jauh), b.y + (k ? jauh : 0), v) + ((1 - Math.cos(sudut)) / 2) * lerp(0.42, lewati ? 0 : 1.35, u[k]) + naikan, -0.05 + Math.sin(sudut) * 0.12 * u[k])
          },
          () => 0.1 * pudar,
          () => abu,
        )
      })
      mesin.forEach((m, k) => {
        const ada = u[k] * (1 - lepas[k]) * (lewati && k ? 0 : 1)
        const kini = Math.min(1, Math.sin(Math.min(1, ada) * Math.PI) * 1.6 + (ada > 0.5 ? 0.6 : 0))
        m.visible = kini > 0.03 && t < 3.1
        m.scale.setScalar(Math.max(0.01, kini) * 0.9)
        m.position.set(lewati ? 0 : (ekson[k].position.x + ekson[k + 1].position.x) / 2, -0.05, -0.35)
      })
      tudung.visible = tutup > 0.02
      tudung.position.set(x[0] - L / 2 - 0.24 - (1 - tutup) * 1.1, (1 - tutup) * 1.3, 0)
      tudung.rotation.z = (1 - tutup) * 2
      butir.forEach((b, i) => {
        const ada = clamp(ekor * 8 - i, 0, 1)
        b.visible = ada > 0.02
        b.scale.setScalar(Math.max(0.01, ada))
        b.position.set(x[2] + L / 2 + 0.16 + i * 0.27, Math.sin(i * 0.9 + waktu * 1.4) * 0.09, 0)
      })
      const kecil = lerp(1, 0.82, keluar)
      isi.scale.setScalar(kecil)
      isi.position.x = lerp(-0.62 * ekor, lewati ? -0.75 : -0.6, keluar)
      dinding.visible = keluar > 0.02
      dinding.position.set(lerp(-4.8, -0.85, naik(t, 3.1, 3.6)), 0, 0)
      const di = (o: THREE.Object3D, y = 0.2, dx = 0) => v3(o.position.x * kecil + isi.position.x + dx, o.position.y * kecil + y, 0.2)
      const label: Label[] = []
      if (t < 2.05) label.push({ teks: 'Intron', di: v3((x[0] + x[1]) / 2 + isi.position.x, 0.42), ke: [0, -70] }, { teks: 'Intron', di: v3((x[1] + x[2]) / 2 + isi.position.x, 0.42), ke: [0, -70] })
      if (tutup > 0.6) label.push({ teks: 'Tudung 5′', di: di(tudung, -0.2), ke: [6, 70] })
      if (ekor > 0.7) label.push({ teks: 'Ekor poli-A', di: di(butir[3], -0.12), ke: [-6, 72] })
      if (mesin.some((m) => m.visible) && t > 2.05) label.push({ teks: 'Spliseosom', di: v3(mesin[t < 2.5 || lewati ? 0 : 1].position.x + isi.position.x, -0.35, 0), ke: [0, 92] })
      if (lepas[0] > 0.3 && t < 3.15) label.push({ teks: lewati ? 'Ekson 2 ikut dibuang' : 'Intron lepas', di: lewati ? di(ekson[1], 0.3) : v3((x[0] + x[1]) / 2 + isi.position.x, 2.5), ke: [lewati ? 90 : 84, -20] })
      if (keluar > 0.8) label.push({ teks: 'Pori inti', di: v3(dinding.position.x, 0.8, 0), ke: [80, -60] }, { teks: 'Sitoplasma', di: v3(-2.6, 1.9), ke: [0, 0], jenis: 'judul' }, { teks: 'Inti sel', di: v3(1.6, 1.9), ke: [0, 0], jenis: 'judul' })
      return label
    },
    (a) => {
      const ganti = lewati !== (a.pilih === 'lewati')
      lewati = a.pilih === 'lewati'
      return ganti
    },
  )
}

// ================================================================ 4. Kode genetik
function adeganKode(): Adegan {
  const grup = new THREE.Group()
  const rna = buatRna(PESAN)
  const DASAR = -1.35
  rna.grup.position.y = DASAR
  const x = (i: number) => (i - (PESAN.length - 1) / 2) * H
  const petak = Array.from({ length: 6 }, (_, k) => gambar([[new RoundedBoxGeometry(KODON - 0.07, 1.12, 0.1, 3, 0.05), k % 2 ? '#cfe8fb' : '#fff0c2']]))
  const kawat = Array.from({ length: 6 }, () => gambar([[cakram(0.045, 1), '#fffcf4']]))
  const bingkai = gambar([[pipa([v3(-1, -1), v3(-1, 1), v3(1, 1), v3(1, -1)].map((p) => v3(p.x * (KODON / 2 - 0.01), p.y * 0.62)), 0.055, 90, 8, true), TINTA]])
  // Kurva halus membulatkan sudutnya terlalu jauh, jadi bingkainya dirakit dari empat batang.
  bingkai.geometry = (bingkai.children[0] as THREE.Mesh).geometry = gambar([
    ...[-1, 1].map((s): Bagian => [cakram(0.06, 1.42).translate(s * (KODON / 2 - 0.01), 0, 0), MERAH]),
    ...[-1, 1].map((s): Bagian => [cakram(0.06, KODON + 0.08).rotateZ(Math.PI / 2).translate(0, s * 0.68, 0), MERAH]),
  ]).geometry
  const henti = buatHenti(0.46)
  grup.add(rna.grup, ...petak, ...kawat, bingkai, henti)
  let bola3: THREE.Object3D[] = []
  let [b, ketiga] = [0, 'G']
  let isi: string[] = []
  function susun() {
    rna.basa[8].ganti(ketiga as Basa)
    const urut = PESAN.slice(0, 8) + ketiga + PESAN.slice(9)
    isi = kodon(urut, b).map(asam)
    grup.remove(...bola3)
    bola3 = isi.filter((a) => a !== HENTI).map((a) => buatAsam(a, 0.44))
    if (bola3.length) grup.add(...bola3)
  }
  susun()
  let bx = NaN
  return rangkaAdegan(
    [8.6, 5, 0],
    [0.12, -0.1],
    grup,
    6,
    (t, waktu) => {
      rna.bentuk((i, p) => {
        p.set(x(i), 0, 0)
        return 0
      })
      const maks = isi.length
      const tengah = (k: number) => x(b + k * 3 + 1)
      petak.forEach((m, k) => {
        m.visible = k < maks
        if (!m.visible) return
        m.position.set(tengah(k), DASAR + 0.42, -0.24)
      })
      const kini = Math.min(maks - 1, Math.max(0, Math.ceil(t - 0.02) - 1))
      bx = Number.isNaN(bx) ? tengah(kini) : damp(bx, tengah(kini), 0.22, 1)
      bingkai.visible = t > 0.02
      bingkai.position.set(bx, DASAR + 0.42, 0.24)
      kawat.forEach((m, k) => {
        const u = isi[k] === HENTI ? 0 : naik(clamp(t - k, 0, 1), 0.1, 0.6)
        m.visible = k < maks && u > 0.02
        m.position.set(tengah(k), DASAR + 1.05 + 0.42 * u, -0.05)
        m.scale.y = Math.max(0.01, u * 0.84)
      })
      let j = 0
      isi.forEach((a, k) => {
        if (a === HENTI) return
        const u = naik(clamp(t - k, 0, 1), 0.2, 0.9)
        const m = bola3[j++]
        m.visible = u > 0.02
        m.position.set(tengah(k), DASAR + 2.3 + Math.sin(waktu * 1.3 + k) * 0.05, 0.05)
        m.scale.setScalar(Math.max(0.01, u))
      })
      const h = isi.indexOf(HENTI)
      const uh = h < 0 ? 0 : naik(clamp(t - h, 0, 1), 0.2, 0.9)
      henti.visible = uh > 0.02
      if (henti.visible) henti.position.set(tengah(h), DASAR + 1.95, 0.1)
      henti.scale.setScalar(Math.max(0.01, uh))
      const label: Label[] = []
      if (t > 0.1 && kini < maks) label.push({ teks: isi[kini] === HENTI ? 'kodon henti' : namaAsam(isi[kini]), di: v3(tengah(kini), DASAR + (isi[kini] === HENTI ? 2.3 : 2.7), 0.1), ke: [kini > 4 ? -34 : kini ? 0 : 20, -46] })
      if (t < 0.6 || b) label.push({ teks: b ? `Mulai ${b === 1 ? 'satu' : 'dua'} huruf kemudian` : 'Kodon mulai', di: v3(tengah(0), DASAR - 0.16, 0.2), ke: [36, 56] })
      if (ketiga !== 'G' && !b) label.push({ teks: 'Huruf ketiga diganti', di: v3(x(8), DASAR - 0.1, 0.2), ke: [30, 56] })
      return label
    },
    (a, langsung) => {
      if (langsung) bx = NaN
      const baru = angka(a.bingkai)
      if (baru === b && a.ketiga === ketiga) return
      b = baru
      ketiga = String(a.ketiga)
      susun()
    },
  )
}

// ================================================================ 5. Translasi
function adeganTranslasi(): Adegan {
  const grup = new THREE.Group()
  const [satu, banyak] = [new THREE.Group(), new THREE.Group()]
  grup.add(satu, banyak)
  const mesin = buatMesin()
  satu.add(mesin.grup)

  // ---------- Polisom: empat ribosom di satu mRNA
  const jalur = (u: number, p: THREE.Vector3) => p.set((u - 0.5) * 7.6, 0.2 + Math.sin(u * 7) * 0.28, 0)
  const pesan = new Tali(120, 8)
  const hijau = new THREE.Color(WARNA_RNA)
  pesan.bentuk(jalur, () => 0.085, () => hijau)
  banyak.add(pesan.mesh)
  const N = 5
  const pekerja = Array.from({ length: N }, () => {
    const g = new THREE.Group()
    const r = buatRibosomMini(0.6)
    r.position.z = -0.1
    const butir = Array.from({ length: 13 }, (_, i) => {
      const b = gambar([[new THREE.SphereGeometry(0.15, 14, 10), [KUNING, '#a5dcb9', '#ff8f7d', '#7cc4ff'][(i * 7) % 4]]])
      g.add(b)
      return b
    })
    g.add(r)
    banyak.add(g)
    return { g, butir }
  })
  let lihat = 'satu'
  const p = v3(0, 0)
  return rangkaAdegan(
    [7.4, 7.3, 1.5],
    [0.06, -0.1],
    grup,
    6,
    (t, waktu) => {
      satu.visible = lihat === 'satu'
      banyak.visible = !satu.visible
      if (banyak.visible) {
        banyak.position.y = 0.7
        pekerja.forEach(({ g, butir }, k) => {
          const u = (k / N + waktu * 0.025 + 0.04) % 1
          jalur(0.07 + u * 0.86, p)
          g.position.set(p.x, p.y, 0)
          g.scale.setScalar(naik(u, 0, 0.05) * (1 - naik(u, 0.95, 1)) + 0.001)
          butir.forEach((b, i) => {
            const ada = clamp(u * 14.5 - i, 0, 1)
            const d = u * 14 - i
            b.visible = ada > 0.04
            b.scale.setScalar(Math.max(0.01, ada))
            b.position.set(Math.sin(d * 0.8) * 0.36, 0.95 + d * 0.17, 0.05 + Math.cos(d * 0.8) * 0.15)
          })
        })
        const urut = [...pekerja].sort((a, b) => a.g.position.x - b.g.position.x)
        return [
          { teks: 'Baru mulai', di: urut[0].g.position.clone().add(v3(0, 0.4)), ke: [18, 118] },
          { teks: 'Hampir selesai', di: urut[N - 1].g.position.clone().add(v3(0, 2.6)), ke: [-60, -60] },
          { teks: 'Satu mRNA', di: jalur(0.99, p).clone().add(v3(0, 0.6)), ke: [-64, 96] },
        ]
      }
      const s = t < 4 ? t : t < 5 ? 4 + (t - 4) * (mesin.selesai - 4) : mesin.selesai + (t - 5) * 2
      mesin.atur(s)
      const geser = -mesin.kodonP() * KODON
      mesin.grup.position.set(geser, -0.45, 0)
      const di = (x: number, y: number, z = 0.2) => v3(x + geser, y - 0.45, z)
      const label: Label[] = [{ teks: 'mRNA', di: di(mesin.kodonP() * KODON + 2.6, -0.6), ke: [6, 40] }]
      if (t < 0.6) label.push({ teks: 'Subunit kecil', di: di(-1.7, -0.95), ke: [-20, 30] }, { teks: 'Kodon mulai', di: di(0, -0.2), ke: [70, -96] })
      else if (t < 1.5) label.push({ teks: 'Subunit besar', di: di(1.6, 3.2), ke: [30, -48] }, { teks: 'Antikodon', di: di(0.2, 0.35), ke: [128, 60] })
      else if (t < 2.5) label.push({ teks: 'tRNA baru di situs A', di: mesin.tempat(1).clone().add(v3(geser + 0.35, 1.5)), ke: [4, -168] })
      else if (t < 3.5) label.push({ teks: 'Ikatan peptida', di: di(KODON - 0.2, 3.0), ke: [66, -72] })
      else if (t < 4.5) label.push({ teks: 'tRNA kosong di situs E', di: di(-0.4 + (mesin.kodonP() - 1) * KODON, 1.5), ke: [-52, -120] })
      else if (t < 5.4) label.push({ teks: 'Rantai memanjang', di: di(mesin.kodonP() * KODON - 1.6, 3.6), ke: [-20, -50] })
      else if (t < 5.75) label.push({ teks: 'Faktor pelepas', di: mesin.pelepas.position.clone().add(v3(geser + 0.3, 1.2)), ke: [30, -150] })
      else label.push({ teks: 'Rantai lepas', di: di(mesin.kodonP() * KODON - 2.2, 4.0), ke: [20, -46] })
      return label
    },
    (a) => {
      const ganti = lihat !== a.lihat
      lihat = String(a.lihat)
      return ganti
    },
  )
}

// ================================================================ 6. Mutasi
/** Kodon ke-6 sampai ke-10 gen beta-globin, tempat contohnya terjadi. */
const [MULAI, PANJANG] = [15, 15]
export const xHuruf = (i: number) => (i - (PANJANG - 1) / 2) * H
export const potongan = (m: Mutasi) => keRna(mutasikan(m)).slice(MULAI, MULAI + PANJANG)
/** Satu baris mRNA dengan asam aminonya, dibagi tiga-tiga. */
export function buatBaris(y: number) {
  const x = xHuruf
  const g = new THREE.Group()
  g.position.y = y
  const rna = buatRna(potongan('normal'))
  const alas = Array.from({ length: 5 }, (_, k) => {
    const m = gambar([[new RoundedBoxGeometry(KODON - 0.07, 1.04, 0.1, 3, 0.05).translate(0, 0.38, -0.24), k % 2 ? '#cfe8fb' : '#fff0c2']])
    m.position.x = x(k * 3 + 1)
    return m
  })
  g.add(rna.grup, ...alas)
  let isi: THREE.Object3D[] = []
  const henti = buatHenti(0.4)
  g.add(henti)
  const tali = new Tali(40, 7)
  const putih = new THREE.Color('#fffcf4')
  g.add(tali.mesh)
  let n = 5
  function susun(huruf: string) {
    rna.basa.forEach((b, i) => b.ganti(huruf[i] as Basa))
    const urut = kodon(huruf).map(asam)
    n = urut.includes(HENTI) ? urut.indexOf(HENTI) : 5
    g.remove(...isi)
    isi = urut.slice(0, n).map((a, k) => {
      const o = buatAsam(a, 0.4)
      o.position.set(x(k * 3 + 1), 1.6, 0.05)
      return o
    })
    g.add(...isi)
    henti.visible = n < 5
    henti.position.set(x(n * 3 + 1), 1.5, 0.1)
    tali.mesh.visible = n > 1
    if (n > 1) tali.bentuk((u, p) => p.set(lerp(x(1), x((n - 1) * 3 + 1), u), 1.6, 0), () => 0.08, () => putih)
    alas.forEach((a, k) => (a.visible = k <= n))
  }
  susun(potongan('normal'))
  return { g, rna, alas, susun, henti, tali: tali.mesh, isi: () => isi }
}
function adeganMutasi(): Adegan {
  const grup = new THREE.Group()
  const [rantai, sel] = [new THREE.Group(), new THREE.Group()]
  grup.add(rantai, sel)
  const x = xHuruf
  const atas = buatBaris(0.95)
  const bawah = buatBaris(-2.35)
  rantai.add(atas.g, bawah.g)
  const tunjuk = panah(0.62, MERAH, 0.075)
  tunjuk.rotation.z = Math.PI / 2
  rantai.add(tunjuk)

  // ---------- Sel darah di dalam pembuluh
  const pembuluh = gambar([1, -1].map((s): Bagian => [pipa([-5, -2, 0, 2, 5].map((a, i) => v3(a, s * (2.25 + (i % 2) * 0.12), -0.6)), 0.26, 60, 10), '#ffb3a8']))
  const SEL = 6
  const biasa = Array.from({ length: SEL }, () => buatSelMerah())
  const pucat = Array.from({ length: SEL }, () => buatSelMerah('#f9b7ab', '#f6d4cb'))
  const sabit = Array.from({ length: SEL }, () => buatSabit())
  sel.add(pembuluh, ...biasa, ...pucat, ...sabit)

  let jenis: Mutasi = 'normal'
  let lihat = 'rantai'
  let u = 1
  const adegan = rangkaAdegan(
    [7.9, 6.7, 0],
    [0.08, -0.12],
    grup,
    1,
    (_, waktu) => {
      rantai.visible = lihat === 'rantai'
      sel.visible = !rantai.visible
      if (sel.visible) {
        const rusak = jenis === 'ganti'
        const kurang = jenis === 'henti' || jenis === 'geser'
        for (let i = 0; i < SEL; i++) {
          const pakai = rusak && i % 3 !== 2 ? sabit : kurang ? pucat : biasa
          const laju = rusak ? 0.1 : 0.32
          const px = ((i * 1.62 + waktu * laju + 1) % 9.6) - 4.8
          for (const k of [biasa, pucat, sabit]) {
            const m = k[i]
            m.visible = k === pakai && (!kurang || i % 3 !== 1)
            if (!m.visible) continue
            m.position.set(px, [1.05, -0.95, 0.1, -1.15, 0.95, -0.1][i] + Math.sin(waktu * 0.8 + i) * 0.08, -0.2 + (i % 2) * 0.35)
            m.scale.setScalar(k === pucat ? 0.66 : k === sabit ? 0.86 : 0.85)
            m.rotation.set(k === sabit ? 0 : 0.5 + Math.sin(waktu * 0.5 + i) * 0.3, k === sabit ? 0 : -0.4 + i * 0.3, i * 1.3 + Math.sin(waktu * 0.4 + i) * 0.15)
          }
        }
        const cari = (rusak ? sabit : kurang ? pucat : biasa).filter((m) => m.visible).sort((a, b) => Math.abs(a.position.x + 0.8) - Math.abs(b.position.x + 0.8))[0]
        return [
          { teks: rusak ? 'Sel sabit' : kurang ? 'Hemoglobin berkurang' : 'Sel darah merah normal', di: cari.position.clone().add(v3(0, 0.4, 0.3)), ke: [30, -92] },
          { teks: 'Dinding pembuluh', di: v3(1.6, -2.2, -0.4), ke: [30, 34] },
        ]
      }
      // Huruf sesudah yang terhapus bergeser ke kiri mengisi tempatnya.
      const mulai = jenis === 'geser' ? 4 : 99
      for (const r of [atas, bawah])
        r.rna.bentuk((i, p) => {
          p.set(x(i) + (r === bawah && i >= mulai ? (1 - u) * H * 1.6 : 0), 0, 0)
          return 0
        })
      const titik = { normal: 4, senyap: 5, ganti: 4, henti: 3, geser: 4 }[jenis]
      if (jenis !== 'normal') bawah.rna.basa[titik].m.scale.setScalar(1 + 0.35 * Math.sin(Math.min(1, u) * Math.PI))
      bawah.isi().forEach((o, k) => o.scale.setScalar(k < 1 ? 1 : 0.4 + 0.6 * u))
      tunjuk.visible = jenis !== 'normal'
      tunjuk.position.set(x(titik) - (jenis === 'geser' ? H / 2 : 0), -3.2 + Math.sin(waktu * 3) * 0.05, 0.1)
      const label: Label[] = [{ teks: 'Normal', di: v3(x(0) - 0.05, 0.9), ke: [2, 34] }]
      const NAMA = { normal: 'Sama', senyap: 'Mutasi senyap', ganti: 'Ganti makna', henti: 'Mutasi henti', geser: 'Geser bingkai' }
      label.push({ teks: NAMA[jenis], di: v3(x(0), -2.42), ke: [18, 36] })
      if (jenis === 'ganti') label.push({ teks: 'Glu menjadi Val', di: v3(x(4), -0.45, 0.2), ke: [150, -26] })
      if (jenis === 'geser') label.push({ teks: 'Satu huruf A hilang', di: v3(tunjuk.position.x + 0.1, -2.95, 0.1), ke: [130, 8] })
      return label
    },
    (a, langsung) => {
      lihat = String(a.lihat)
      const baru = a.jenis as Mutasi
      if (baru !== jenis) {
        jenis = baru
        bawah.susun(potongan(baru))
        u = langsung ? 1 : 0
      }
    },
  )
  const { detak } = adegan
  adegan.detak = (dt, waktu, ...sisa) => {
    if (dt) u = Math.min(1, u + dt / 0.7)
    detak(dt, waktu, ...sisa)
  }
  return adegan
}

const BUAT: Record<string, () => Adegan> = { gen: adeganGen, transkripsi: adeganTranskripsi, matang: adeganMatang, kode: adeganKode, translasi: adeganTranslasi, mutasi: adeganMutasi }
export const buatAdegan = (bagian: string): Adegan => BUAT[bagian]()
