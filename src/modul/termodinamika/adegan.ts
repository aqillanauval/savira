import * as THREE from 'three'
import { BIRU, KUNING, MERAH, datar } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, panah, v3, type Bagian } from '../../scenes/tinta.ts'
import { BESI } from '../induksi-magnet/benda.ts'
import { tulis } from '../kendali.tsx'
import { buatKejar } from '../metabolisme/adegan.ts'
import { taruh } from '../metabolisme/benda.ts'
import { rangkaAdegan } from '../rangka.ts'
import { cetak, naik } from '../sintesis-protein/benda.ts'
import { GELAP, JINGGA, balok, buatApi, buatEnergi, buatEs, buatEsKrim, buatGas, buatJam, buatPapan, buatPemberat, buatPengukur, buatSilinder, buatTermo, garisPipa, kelok, suhuPartikel, warnaSuhu } from './benda.ts'
import { AWAL, GAS, SIKLUS, proses, sebaran, siklus, tekanan, vrms, type Gas, type Mesin, type Proses } from './hitung.ts'

const { clamp, lerp } = THREE.MathUtils
const UNGU = '#6a5ae0'
const ISI = '#ffe08a'

// ================================================================ 1. Gas ideal
function adeganGas(): Adegan {
  const grup = new THREE.Group()
  const S = 0.64
  const sil = buatSilinder(1.35, 4.2, 0.75)
  sil.grup.position.set(-0.95, -2.15, 0)
  const gas = buatGas(80)
  sil.grup.add(gas.mesh)
  const [api, es] = [buatApi(0.5, 3), buatEs(2.6)]
  api.grup.position.set(-0.95, -3.3, 0.1)
  es.position.set(-0.95, -3.3, 0.35)
  const ukur = buatPengukur(1.05, 2500)
  ukur.grup.position.set(2.35, 0.65, 0)
  const termo = buatTermo(3.6, 150, 650, 100)
  termo.grup.position.set(-3.3, -1.75, 0)
  grup.add(sil.grup, api.grup, es, ukur.grup, termo.grup, gambar([garisPipa([v3(0.5, -1.95), v3(1.6, -1.95), v3(2.3, -1.8), v3(2.35, -1.2), v3(2.35, -0.3)], 0.09, BESI, 40)]))
  const [T, V, n] = [buatKejar(5), buatKejar(5), buatKejar(5)]
  const jam = buatJam()
  let tuju = { T: 300, V: 4, n: 1 }
  return rangkaAdegan([7.9, 6.9, -0.1], [0.05, -0.08], grup, 1, (_, waktu) => {
    const [t, v, k] = [T.ke(tuju.T, waktu), V.ke(tuju.V, waktu), n.ke(tuju.n, waktu)]
    const h = v * S
    const P = tekanan(k, t, v)
    sil.piston.position.y = h
    gas.banyak(40 * k)
    gas.jalan(jam(waktu), 1.7 * Math.sqrt(t / 300), sil.wadah(h))
    gas.warnai((i) => suhuPartikel(t, gas.isi[i].laju))
    api.nyala(clamp((t - 305) / 300, 0, 1), waktu)
    es.visible = t < 292
    ukur.baca(P, waktu)
    termo.baca(t)
    return [
      { teks: `Tekanan ${tulis(P, 0)} kPa`, di: v3(2.35, 1.55, 0.2), ke: [0, -44] },
      { teks: `Suhu ${tulis(t, 0)} K`, di: v3(-3.3, -1.75 + termo.y(t), 0.2), ke: [4, t > 480 ? -36 : -52] },
      { teks: `Volume ${tulis(v)} L`, di: v3(0.42, -2.15 + h * 0.4, 0.4), ke: [56, h > 3 ? 14 : 4] },
    ]
  }, (a, langsung) => {
    tuju = { T: Number(a.T ?? tuju.T), V: Number(a.V ?? tuju.V), n: Number(a.n ?? tuju.n) }
    if (langsung) (T.langsung(tuju.T), V.langsung(tuju.V), n.langsung(tuju.n))
  })
}

// ================================================================ 2. Teori kinetik
const BENTUK: Record<Gas, { r: number; bagian: () => Bagian[] }> = {
  helium: { r: 0.12, bagian: () => [[new THREE.SphereGeometry(0.12, 16, 12), '#ffffff']] },
  nitrogen: { r: 0.2, bagian: () => [-0.1, 0.1].map((x): Bagian => [new THREE.SphereGeometry(0.14, 16, 12).translate(x, 0, 0), '#ffffff']) },
  co2: { r: 0.25, bagian: () => [[new THREE.SphereGeometry(0.14, 16, 12), '#c4c4c4'], ...[-0.2, 0.2].map((x): Bagian => [new THREE.SphereGeometry(0.12, 16, 12).translate(x, 0, 0), '#ffffff'])] },
}
const RUAS = 12
const V_MAKS = 3000
function adeganKinetik(): Adegan {
  const grup = new THREE.Group()
  const [CX, CY, L, D] = [-1.95, 0.1, 1.95, 1.15]
  const kotak = new THREE.Group()
  kotak.position.set(CX, CY, 0)
  const rusuk: Bagian[] = []
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    rusuk.push([cakram(0.05, L * 2).translate(a * L, 0, b * D), GELAP], [cakram(0.05, D * 2).rotateX(Math.PI / 2).translate(a * L, b * L, 0), GELAP], [cakram(0.05, L * 2).rotateZ(Math.PI / 2).translate(0, a * L, b * D), GELAP])
    rusuk.push([bola(0.09, a * L, L, b * D), GELAP], [bola(0.09, a * L, -L, b * D), GELAP])
  }
  const kaca = new THREE.Mesh(new THREE.BoxGeometry(L * 2, L * 2, D * 2), datar('#ffffff', 0.13))
  kaca.renderOrder = 2
  kotak.add(gambar(rusuk), kaca)
  const jenis = Object.fromEntries((Object.keys(BENTUK) as Gas[]).map((g) => [g, buatGas(46, BENTUK[g].bagian(), BENTUK[g].r)])) as Record<Gas, ReturnType<typeof buatGas>>
  for (const g of Object.values(jenis)) kotak.add(g.mesh)
  const JEJAK = 44
  const jejak = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), datar('#f0a800'), JEJAK)
  jejak.frustumCulled = false
  const bekas = Array.from({ length: JEJAK }, () => v3(0, 0))
  const wadah = { x: [-L, L], y: [-L, L], z: [-D, D] } as { x: [number, number]; y: [number, number]; z: [number, number] }
  kotak.add(jejak)
  const papan = buatPapan(3.35, 3.9, [V_MAKS, 1], ['laju (m/s)', 'banyaknya'])
  papan.grup.position.set(2.3, 0.1, 0)
  grup.add(kotak, papan.grup)
  const KUNINGNYA = new THREE.Color(KUNING)
  const T = buatKejar(5)
  const jam = buatJam()
  let [suhu, gas]: [number, Gas] = [300, 'nitrogen']
  let hitung = 0
  const langkah = (dt: number, t: number) => {
    const g = jenis[gas]
    g.jalan(dt, vrms(t, GAS[gas].M) / 330, wadah, (i) => (i ? 1 : 1.45))
    hitung += dt
    if (hitung < 0.03) return
    hitung = 0
    bekas.unshift(bekas.pop()!.copy(g.isi[0].di))
    bekas.forEach((p, i) => taruh(jejak, i, p, 1 - i / JEJAK))
  }
  const mulai = () => {
    bekas.forEach((p) => p.copy(jenis[gas].isi[0].di))
    for (let i = 0; i < JEJAK; i++) langkah(0.031, suhu)
  }
  jenis.nitrogen.jalan(0, 1, wadah)
  mulai()
  return rangkaAdegan([8.9, 5.8, 0], [0.05, -0.09], grup, 1, (_, waktu) => {
    const t = T.ke(suhu, waktu)
    const g = jenis[gas]
    const M = GAS[gas].M
    const v = vrms(t, M)
    for (const k of Object.keys(jenis) as Gas[]) jenis[k].mesh.visible = k === gas
    const dt = jam(waktu)
    if (dt) langkah(dt, t)
    g.warnai((i) => suhuPartikel(t, g.isi[i].laju))
    g.mesh.setColorAt(0, KUNINGNYA)
    papan.lukis(`${gas}${Math.round(t)}`, (k) => {
      // Luas semua batangnya sama, karena jumlah partikelnya tidak berubah.
      const isi = Array.from({ length: RUAS }, (_, i) => {
        const a = ((i + 0.5) / RUAS) * V_MAKS
        return sebaran(a / v) / v
      })
      const total = isi.reduce((a, b) => a + b, 0)
      isi.forEach((b, i) => {
        const [x0, x1] = [k.X((i / RUAS) * V_MAKS) + 3, k.X(((i + 1) / RUAS) * V_MAKS) - 3]
        const y = k.Y(Math.min(1, (b / total) * 1.35))
        k.x.fillStyle = `#${warnaSuhu(suhuPartikel(t, ((i + 0.5) / RUAS) * V_MAKS / v)).getHexString()}`
        k.x.strokeStyle = TINTA
        k.x.lineWidth = 4
        k.x.beginPath()
        k.x.rect(x0, y, x1 - x0, k.Y(0) - y)
        if (k.Y(0) - y > 3) (k.x.fill(), k.x.stroke())
      })
      const px = clamp(k.X(v), 0, k.X(V_MAKS))
      k.x.setLineDash([12, 12])
      k.x.beginPath()
      k.x.moveTo(px, k.Y(0.97))
      k.x.lineTo(px, k.Y(0))
      k.x.lineWidth = 5
      k.x.stroke()
      k.x.setLineDash([])
      k.tulis(`${tulis(v, 0)} m/s`, px + (v > 1700 ? -12 : 12), k.Y(0.92), 38, v > 1700 ? 'right' : 'left')
      ;[0, 1000].forEach((s) => k.tulis(tulis(s, 0), k.X(s), k.Y(0) + 28, 26, 'center'))
    })
    const p = g.isi[0].di
    return [
      { teks: 'Partikel yang diikuti', di: v3(CX + p.x, CY + p.y, p.z), ke: [p.x > 0 ? -20 : 30, p.y > 0 ? 40 : -40] },
      { teks: `${GAS[gas].nama} ${tulis(t, 0)} K`, di: v3(CX, CY + L, D), ke: [0, -26] },
    ]
  }, (a, langsung) => {
    if (a.T !== undefined) suhu = Number(a.T)
    if (a.gas !== undefined && a.gas !== gas) {
      gas = a.gas as Gas
      jenis[gas].jalan(0, 1, wadah)
      mulai()
    }
    if (langsung) T.langsung(suhu)
  })
}

// ================================================================ 3. Usaha
const Lt = 0.92
function adeganUsaha(): Adegan {
  const grup = new THREE.Group()
  const sil = buatSilinder(1.15, 4.1, 0.55)
  sil.grup.position.set(-2.15, -2.05, 0)
  const gas = buatGas(44)
  sil.grup.add(gas.mesh)
  const beban = buatPemberat(6, 0.72, 0.2)
  const meja = gambar([[cakram(0.95, 0.12), '#dfe5f0']])
  sil.piston.add(beban.grup, meja)
  meja.position.y = 0.9
  beban.grup.position.y = 0.96
  const [api, es] = [buatApi(0.46, 3), buatEs(2.2)]
  api.grup.position.set(-2.15, -3.2, 0.1)
  es.position.set(-2.15, -3.2, 0.35)
  const papan = buatPapan(3.75, 3.9, [5, 250])
  papan.grup.position.set(1.95, 0.15, 0)
  const gaya = panah(1.15, KUNING, 0.1)
  grup.add(sil.grup, api.grup, es, papan.grup, gaya)
  let [tekan, arah] = ['rendah', 'muai']
  const P = buatKejar(8)
  const jam = buatJam()
  P.langsung(100)
  return rangkaAdegan([8.5, 6.6, -0.1], [0.05, -0.08], grup, 2, (t, waktu) => {
    const p = P.ke(tekan === 'tinggi' ? 200 : 100, waktu)
    const muai = arah === 'muai'
    const [V1, V2] = muai ? [2, 4] : [4, 2]
    const V = lerp(V1, V2, t / 2)
    const h = V * Lt
    const W = p * (V - V1)
    const T = 300 * (V / 2) * (p / 100)
    sil.piston.position.y = h
    beban.banyak((p / 100) * 2)
    gas.jalan(jam(waktu), 1.6 * Math.sqrt(T / 300), sil.wadah(h))
    gas.warnai((i) => suhuPartikel(T * (100 / p), gas.isi[i].laju))
    const jalan = clamp(Math.min(t, 2 - t) * 6, 0, 1)
    api.nyala(muai ? 0.6 + 0.4 * jalan : 0, waktu)
    es.visible = !muai
    gaya.position.set(-0.55, -2.05 + h + 0.2 + (muai ? 0 : 1.15), 0.2)
    gaya.rotation.z = muai ? Math.PI / 2 : -Math.PI / 2
    papan.lukis(`${V.toFixed(2)}${p.toFixed(0)}${arah}`, (k) => {
      ;[1, 2, 3, 4].forEach((v) => k.tulis(String(v), k.X(v), k.Y(0) + 28, 26, 'center'))
      k.garis([[V1, p], [V2, p]], '#b9b3d9', 7, [4, 16])
      if (Math.abs(V - V1) > 0.02) k.isi([[V1, 0], [V1, p], [V, p], [V, 0]], muai ? ISI : '#bfe0fb')
      k.garis([[V1, p], [V, p]], UNGU, 11)
      k.titik(V, p)
      if (Math.abs(V - V1) > 0.9) k.tulis(`${tulis(W, 0)} J`, k.X((V + V1) / 2), k.Y(p / 2), 46, 'center')
      k.tulis(`${tulis(p, 0)} kPa`, k.X(0) + 16, k.Y(p) - 30, 30)
    })
    return [
      { teks: p > 150 ? 'Beban berat' : 'Beban ringan', di: v3(-2.8, -2.05 + h + 1.1, 0.3), ke: [-26, h > 3 ? 40 : -34] },
      { teks: muai ? 'Gaya gas' : 'Gaya beban', di: v3(-0.55, -2.05 + h + 0.8, 0.3), ke: [-4, h > 3 ? 84 : -50] },
      { teks: `Usaha gas ${tulis(W, 0)} J`, di: papan.di((V + V1) / 2, 0).add(papan.grup.position), ke: [0, 66] },
    ]
  }, (a, langsung) => {
    if (a.tekan !== undefined) tekan = String(a.tekan)
    if (langsung) P.langsung(tekan === 'tinggi' ? 200 : 100)
    if (a.arah !== undefined && a.arah !== arah) {
      arah = String(a.arah)
      return true
    }
  })
}

// ================================================================ 4. Hukum pertama
const DASAR = 7
function adeganPertama(): Adegan {
  const grup = new THREE.Group()
  const S = 0.56
  // Tabung gasnya berisi balok energi. Pistonnya di kanan.
  const [X0, Y0] = [-1.28, -1.5]
  const wadah = new THREE.Group()
  wadah.add(gambar([[balok(3.3, 0.24, 1.5, 0.25, Y0 - 0.16), BESI], [balok(3.3, 0.24, 1.5, 0.25, Y0 + 3.2), BESI], [balok(0.24, 3.6, 1.5, X0 - 0.2, Y0 + 1.52), BESI]]))
  const kaca = new THREE.Mesh(new THREE.BoxGeometry(3.05, 3.1, 0.1).translate(0.3, Y0 + 1.52, -0.62), datar('#ffffff', 0.7))
  const piston = gambar([[balok(0.3, 3.02, 1.3, 0, 0, 0, 0.06), '#dfe5f0'], [cakram(0.14, 1.5).rotateZ(Math.PI / 2).translate(0.85, 0, 0), GELAP], [balok(0.2, 0.9, 0.9, 1.6, 0, 0, 0.06), GELAP]])
  const isi = Array.from({ length: 15 }, (_, i) => {
    const b = buatEnergi(KUNING, S)
    b.position.set(X0 + 0.3 + (i % 3) * (S + 0.04), Y0 + 0.28 + Math.floor(i / 3) * (S + 0.03), 0.1)
    grup.add(b)
    return b
  })
  const batas = gambar([[balok(0.44, 0.07, 1.1, X0 - 0.44, Y0 + 0.02 + Math.ceil(DASAR / 3) * (S + 0.03)), MERAH]])
  const [masuk, keluar] = [JINGGA, '#7cc4fb'].map((w) => Array.from({ length: 4 }, () => buatEnergi(w, S)))
  const [api, es] = [buatApi(0.5, 3), buatEs(2.3)]
  api.grup.position.set(0.1, -3.05, 0.2)
  es.position.set(0.1, -3.0, 0.35)
  const [pQ, pW] = [panah(0.95, JINGGA, 0.1), panah(0.95, BIRU, 0.1)]
  grup.add(wadah, kaca, piston, batas, ...masuk, ...keluar, api.grup, es, pQ, pW)
  const nilai = { Q: buatKejar(6), W: buatKejar(6) }
  let tuju = { Q: 0, W: 0 }
  return rangkaAdegan([9.6, 6.1, -0.35], [0.05, -0.08], grup, 1, (_, waktu) => {
    const [Q, W] = [nilai.Q.ke(tuju.Q, waktu), nilai.W.ke(tuju.W, waktu)]
    const U = DASAR + Q - W
    isi.forEach((b, i) => b.scale.setScalar(clamp(U - i, 0.001, 1)))
    const warna = warnaSuhu(300 * (U / DASAR))
    ;(kaca.material as THREE.MeshBasicMaterial).color.copy(warna)
    
    piston.position.set(1.05 + W * 0.11, Y0 + 1.52, 0)
    const deret = (b: THREE.Group[], k: number, x: number) => b.forEach((m, i) => (m.position.set(x, Y0 + 0.4 + i * (S + 0.1), 0.2), m.scale.setScalar(clamp(Math.abs(k) - i, 0.001, 1))))
    deret(masuk, Q, -3.65)
    deret(keluar, W, 3.95)
    pQ.visible = Math.abs(Q) > 0.1
    pQ.position.set(Q > 0 ? -3.15 : -1.95, Y0 + 0.4, 0.5)
    pQ.rotation.z = Q > 0 ? 0 : Math.PI
    pW.visible = Math.abs(W) > 0.1
    pW.position.set(W > 0 ? 2.35 : 3.4, Y0 + 0.4, 0.75)
    pW.rotation.z = W > 0 ? 0 : Math.PI
    api.nyala(clamp(Q / 3, 0, 1), waktu)
    es.visible = Q < -0.3
    const dU = Q - W
    const tanda = (x: number) => (x > 0.05 ? '+' : '') + tulis(Math.round(x * 10) * 10, 0)
    const label: Label[] = [{ teks: `ΔU = ${tanda(dU)} J`, di: v3(-0.4, Y0 + 3, 0.5), ke: [0, -48] }, { teks: 'Isi awalnya', di: v3(X0 - 0.6, Y0 + 0.02 + 3 * (S + 0.03), 0.4), ke: [-34, -38] }]
    if (Math.abs(Q) > 0.4) label.push({ teks: Q > 0 ? 'Kalor masuk' : 'Kalor keluar', di: v3(-3.65, Y0 + 0.1, 0.4), ke: [10, 44] })
    if (Math.abs(W) > 0.4) label.push({ teks: W > 0 ? 'Usaha gas' : 'Usaha dari luar', di: v3(3.95, Y0 + 0.1, 0.4), ke: [-14, 44] })
    return label
  }, (a, langsung) => {
    tuju = { Q: Number(a.Q ?? tuju.Q), W: Number(a.W ?? tuju.W) }
    if (langsung) (nilai.Q.langsung(tuju.Q), nilai.W.langsung(tuju.W))
  })
}

// ================================================================ 5. Empat proses
const SEMUA_PROSES: Proses[] = ['isobar', 'isokhor', 'isoterm', 'adiabat']
export const WARNA_PROSES: Record<Proses, string> = { isobar: '#e8590c', isokhor: '#1f7fd6', isoterm: '#0f9d6b', adiabat: '#8a4fd8' }
const lintas = (p: Proses, u: number, n = 24) => Array.from({ length: n + 1 }, (_, i): [number, number] => (({ V, P }) => [V, P])(proses(p, (i / n) * u)))
function adeganProses(): Adegan {
  const grup = new THREE.Group()
  const sil = buatSilinder(1.12, 4, 0.55)
  sil.grup.position.set(-2.2, -2.05, 0)
  const gas = buatGas(44)
  sil.grup.add(gas.mesh)
  const beban = buatPemberat(10, 0.72, 0.115)
  const meja = gambar([[cakram(0.95, 0.12), '#dfe5f0']])
  meja.position.y = 0.9
  beban.grup.position.y = 0.96
  sil.piston.add(meja, beban.grup)
  const [api, bak] = [buatApi(0.46, 3), new THREE.Group()]
  api.grup.position.set(-2.2, -3.2, 0.1)
  // Bak air yang menjaga suhunya tetap.
  bak.add(new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 1.5, 48, 1).translate(0, 0.62, 0), datar('#5cb8f5', 0.42)), gambar([[new THREE.TorusGeometry(1.62, 0.06, 8, 56).rotateX(Math.PI / 2).translate(0, 1.5, 0), GELAP], [cakram(1.68, 0.14).translate(0, -0.32, 0), GELAP]]))
  bak.position.copy(sil.grup.position)
  // Selimut penyekat kalor.
  const selimut = gambar(Array.from({ length: 9 }, (_, i): Bagian => [new THREE.TorusGeometry(1.3, 0.17, 10, 40, Math.PI * 1.25).rotateX(Math.PI / 2).rotateY(-Math.PI * 0.875).translate(0, 0.16 + i * 0.34, 0), i % 2 ? '#f3d9b1' : '#e9c48f']))
  selimut.position.copy(sil.grup.position)
  const pasak = gambar([-1, 1].map((s): Bagian => [cakram(0.12, 0.7).rotateZ(Math.PI / 2).translate(s * 1.28, 0, 0.35), MERAH]))
  pasak.position.set(-2.2, -2.05 + AWAL.V * 0.86 + 0.52, 0)
  const papan = buatPapan(3.85, 4, [4.6, 235])
  papan.grup.position.set(1.95, 0.1, 0)
  grup.add(sil.grup, api.grup, bak, selimut, pasak, papan.grup)
  let p: Proses = 'isobar'
  // Tanpa api, bak, selimut, dan pasak, supaya soal di permainan tidak membocorkan jawabannya.
  let polos = false
  const jam = buatJam()
  return rangkaAdegan([8.7, 6.6, -0.1], [0.05, -0.08], grup, 2, (t, waktu) => {
    const u = t / 2
    const k = proses(p, u)
    const h = k.V * 0.86
    sil.piston.position.y = h
    beban.banyak(p === 'isokhor' ? 5 : k.P / 20)
    gas.jalan(jam(waktu), 1.6 * Math.sqrt(k.T / 300), sil.wadah(h))
    gas.warnai((i) => suhuPartikel(k.T, gas.isi[i].laju))
    api.nyala(polos || p === 'adiabat' ? 0 : p === 'isoterm' ? 0.45 : 0.9, waktu)
    bak.visible = !polos && p === 'isoterm'
    selimut.visible = !polos && p === 'adiabat'
    pasak.visible = !polos && p === 'isokhor'
    papan.lukis(`${p}${u.toFixed(2)}`, (g) => {
      ;[1, 2, 3, 4].forEach((v) => g.tulis(String(v), g.X(v), g.Y(0) + 28, 26, 'center'))
      ;[100, 200].forEach((q) => g.tulis(String(q), g.X(0) + 34, g.Y(q), 26, 'center'))
      for (const x of SEMUA_PROSES) if (x !== p) g.garis(lintas(x, 1), '#c9c4e2', 6, [4, 15])
      if (u > 0.01 && p !== 'isokhor') g.isi([[AWAL.V, 0], ...lintas(p, u), [k.V, 0]], ISI)
      g.garis(lintas(p, Math.max(u, 0.001)), WARNA_PROSES[p], 12)
      g.titik(k.V, k.P)
    })
    const nyala: Label = p === 'adiabat' ? { teks: 'Selimut penyekat', di: v3(-3.2, -1.6, 0.7), ke: [30, 72] } : p === 'isoterm' ? { teks: 'Bak air 300 K', di: v3(-3.6, -1.3, 0.6), ke: [0, 60] } : p === 'isokhor' ? { teks: 'Piston dikunci', di: v3(-0.75, pasak.position.y, 0.4), ke: [10, -50] } : { teks: 'Beban tetap', di: v3(-2.9, -2.05 + h + 1.2, 0.4), ke: [-24, h > 3 ? 44 : -40] }
    const suhu: Label = { teks: `Suhu ${tulis(k.T, 0)} K`, di: v3(-1.6, -2.05 + h * 0.45, 0.9), ke: [58, 6] }
    return polos ? [suhu] : [nyala, suhu]
  }, (a) => {
    if (a.polos !== undefined) polos = !!a.polos
    if (a.p !== undefined && a.p !== p) {
      p = a.p as Proses
      return true
    }
  })
}

// ================================================================ 6. Mesin kalor
/** Letak piston dan engkolnya. `naikan`: tinggi ruang gasnya. */
export function buatMotor() {
  const grup = new THREE.Group()
  const [R, KEPALA, POROS] = [0.83, 2.35, -2.05]
  const kaca = buatSilinder(1.05, 2.75, 0.1)
  // Silindernya dibalik: ruang gasnya di atas, engkolnya di bawah.
  kaca.grup.rotation.z = Math.PI
  kaca.grup.position.y = KEPALA
  kaca.piston.visible = false
  const piston = gambar([[cakram(1.03, 0.5).translate(0, -0.25, 0), BESI], [new THREE.TorusGeometry(1.02, 0.05, 8, 44).rotateX(Math.PI / 2).translate(0, -0.16, 0), GELAP], [bola(0.2, 0, -0.42, 0.2), GELAP]])
  const roda = gambar([[new THREE.TorusGeometry(1.28, 0.17, 12, 56), '#8a7fd6'], ...[0, 1, 2].map((i): Bagian => [balok(2.4, 0.16, 0.12).rotateZ((i * Math.PI) / 3), '#8a7fd6'])])
  const engkol = gambar([[cakram(0.26, 0.5).rotateX(Math.PI / 2), GELAP], [balok(R + 0.4, 0.34, 0.2, R / 2, 0, 0.16), GELAP], [cakram(0.2, 0.5).rotateX(Math.PI / 2).translate(R, 0, 0.3), KUNING]])
  const batang = gambar([[balok(0.24, 1, 0.16, 0, 0.5, 0), '#dfe5f0']])
  const poros = new THREE.Group()
  poros.position.set(0, POROS, 0)
  roda.position.z = -0.55
  poros.add(roda, engkol)
  grup.add(kaca.grup, piston, poros, batang)
  return {
    grup,
    KEPALA,
    wadah: (h: number) => ({ x: [-1.05, 1.05], y: [KEPALA - h, KEPALA], z: [-1.05, 1.05], bulat: true }) as Parameters<ReturnType<typeof buatGas>['jalan']>[2],
    /** `u`: 0 saat ruang gasnya paling sempit, 1 saat paling lebar. `balik`: pistonnya sedang naik. Hasilnya tinggi ruang gas. */
    letak(u: number, balik: boolean) {
      const h = 0.5 + u * 2 * R
      const a = Math.acos(clamp(1 - 2 * u, -1, 1))
      const sudut = Math.PI / 2 - (balik ? -a : a)
      piston.position.y = KEPALA - h
      poros.rotation.z = sudut
      const pena = v3(Math.cos(sudut) * R, POROS + Math.sin(sudut) * R)
      const pin = v3(0, KEPALA - h - 0.42)
      batang.position.set(pena.x, pena.y, 0.36)
      batang.scale.y = pena.distanceTo(pin)
      batang.rotation.z = Math.atan2(pin.y - pena.y, pin.x - pena.x) - Math.PI / 2
      return h
    },
  }
}
const LANGKAH = { otto: ['Kompresi', 'Pembakaran', 'Langkah kerja', 'Pembuangan'], carnot: ['Menerima kalor', 'Memuai tanpa kalor', 'Membuang kalor', 'Memampat tanpa kalor'] } as const
function adeganMesin(): Adegan {
  const grup = new THREE.Group()
  const motor = buatMotor()
  motor.grup.position.set(-2.15, 0, 0)
  const gas = buatGas(36, undefined, 0.13)
  motor.grup.add(gas.mesh)
  // Busi dan percikannya.
  const busi = gambar([[cakram(0.17, 0.55).translate(0, 2.85, 0), '#ffffff'], [cakram(0.09, 0.5).translate(0, 3.25, 0), BESI], [cakram(0.27, 0.16).translate(0, 2.62, 0), GELAP]])
  const percik = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0).scale(1, 1.3, 0.5).translate(0, 2.05, 0.7), datar('#fff3a8'))
  // Tempat panas, tempat dingin, dan penyekat untuk mesin Carnot.
  const alas = (warna: string, teks: string) => {
    const g = gambar([[balok(2.5, 0.66, 1.6, 0, 2.95), warna]])
    const s = cetak(teks, 0.36, '#ffffff')
    s.position.set(0, 2.95, 0.82)
    g.add(s)
    return g
  }
  const [panas, dingin, sekat] = [alas('#ea4335', 'Panas 600 K'), alas('#2f7fe0', 'Dingin 300 K'), alas('#8b91a5', 'Penyekat')]
  motor.grup.add(busi, percik, panas, dingin, sekat)
  const papan = buatPapan(3.85, 4.1, [1, 1])
  papan.grup.position.set(2.15, 0.2, 0)
  grup.add(motor.grup, papan.grup)
  const [pQ, pB] = [panah(1.1, JINGGA, 0.1), panah(1.1, BIRU, 0.1)]
  pQ.rotation.z = -Math.PI / 2
  pB.rotation.z = Math.PI / 2
  grup.add(pQ, pB)
  let m: Mesin = 'otto'
  const jam = buatJam()
  const batas = { otto: { V: 4.6, P: 1750, v0: 1, v1: 4 }, carnot: { V: 6.4, P: 225, v0: 1, v1: SIKLUS.carnot.sudut[2].V } }
  return rangkaAdegan([9, 6.9, 0.15], [0.05, -0.06], grup, 4, (t, waktu) => {
    const k = siklus(m, Math.min(t, 3.9999))
    const b = batas[m]
    const naikan = m === 'otto' ? t < 1.5 : t > 2
    const h = motor.letak(clamp((k.V - b.v0) / (b.v1 - b.v0), 0, 1), naikan)
    gas.jalan(jam(waktu), 1.5 * Math.sqrt(k.T / 300), motor.wadah(h))
    gas.warnai((i) => suhuPartikel(k.T, gas.isi[i].laju))
    const otto = m === 'otto'
    busi.visible = otto
    const api = otto ? naik(t, 0.95, 1.1) * (1 - naik(t, 1.6, 2)) : 0
    percik.visible = api > 0.02
    percik.scale.setScalar(Math.max(0.01, api * (1 + 0.2 * Math.sin(waktu * 26))))
    const i = Math.min(3, Math.floor(t))
    panas.visible = !otto && i === 0
    dingin.visible = !otto && i === 2
    sekat.visible = !otto && i % 2 === 1
    const [masuk, buang] = [otto ? i === 1 : i === 0, otto ? i === 3 : i === 2]
    pQ.visible = masuk && t < 3.999
    pB.visible = buang && t < 3.999
    pQ.position.set(-3.75, 2.75, 0.4)
    pB.position.set(-3.75, 1.6, 0.4)
    papan.lukis(`${m}${t.toFixed(2)}`, (g) => {
      const titik = (a: number, z: number, n = 60) => Array.from({ length: n + 1 }, (_, j): [number, number] => {
        const s = siklus(m, Math.min(a + ((z - a) * j) / n, 3.9999))
        return [s.V / b.V, s.P / b.P]
      })
      if (t > 3.97) g.isi(titik(0, 4, 120), ISI)
      g.garis(titik(0, 4, 120), '#c9c4e2', 6, [4, 15])
      if (t > 0.01) g.garis(titik(0, t, 120), UNGU, 11)
      g.titik(k.V / b.V, k.P / b.P)
      g.tulis(t > 3.97 ? 'Kembali ke awal' : LANGKAH[m][i], g.X(1) + 6, g.Y(0.97), 40, 'right', UNGU)
      if (t > 3.97) g.tulis('usaha bersih', g.X(0.62), g.Y(otto ? 0.52 : 0.72), 36, 'center')
    })
    const label: Label[] = [{ teks: 'Piston', di: v3(-1.3, motor.KEPALA - h - 0.25, 0.8), ke: [48, 26] }, { teks: 'Roda gila', di: v3(-1.1, -2.5, -0.3), ke: [56, 34] }]
    if (otto && i !== 1) label.push({ teks: 'Busi', di: v3(-2.05, 3.2, 0.2), ke: [58, 0] })
    if (masuk) label.push({ teks: 'Kalor masuk', di: v3(-3.75, 2.2, 0.4), ke: [0, 58] })
    if (buang && t < 3.97) label.push({ teks: 'Kalor dibuang', di: v3(-3.75, 2.1, 0.4), ke: [0, 50] })
    return label
  }, (a) => {
    if (a.m !== undefined && a.m !== m) {
      m = a.m as Mesin
      return true
    }
  })
}

// ================================================================ 7. Entropi
function adeganEntropi(): Adegan {
  const grup = new THREE.Group()
  const [campur, kulkas] = [new THREE.Group(), new THREE.Group()]
  grup.add(campur, kulkas)
  const jam = buatJam()

  // ---------- Dua ruang gas
  const [L, H, D] = [3.3, 1.75, 1]
  const N = 48
  const gas = buatGas(N, undefined, 0.14)
  const bingkai = gambar([[balok(L * 2 + 0.4, 0.22, D * 2 + 0.3, 0, -H - 0.1), BESI], [balok(L * 2 + 0.4, 0.22, D * 2 + 0.3, 0, H + 0.1), BESI], [balok(0.2, H * 2, D * 2 + 0.3, -L - 0.1, 0), BESI], [balok(0.2, H * 2, D * 2 + 0.3, L + 0.1, 0), BESI]])
  const kaca = new THREE.Mesh(new THREE.BoxGeometry(L * 2, H * 2, D * 2), datar('#ffffff', 0.14))
  kaca.renderOrder = 2
  const sekat = gambar([[balok(0.18, H * 2 - 0.04, D * 2, 0, 0, 0, 0.05), GELAP], [balok(0.5, 0.2, 0.5, 0, H + 0.36), KUNING], [balok(0.16, 0.42, 0.3, 0, H + 0.14), GELAP]])
  const isiEntropi = gambar([[balok(1, 0.34, 0.2, 0.5, 0, 0, 0.06), KUNING]])
  isiEntropi.position.set(-1.6, -2.75, 0.3)
  const tulisan = cetak('Entropi', 0.36, '#ffffff')
  tulisan.position.set(-2.6, -2.75, 0.26)
  campur.add(bingkai, kaca, gas.mesh, sekat, isiEntropi, tulisan, gambar([[balok(7, 0.62, 0.3, 0, -2.75, 0, 0.12), GELAP]]))
  campur.position.y = 0.35

  // ---------- Isi perut kulkas
  const lemari = gambar([[balok(3.5, 0.24, 2, -1.3, -2.35), '#cfe3f7'], [balok(3.5, 0.24, 2, -1.3, 2.75), '#cfe3f7'], [balok(0.24, 5.2, 2, -2.95, 0.2), '#cfe3f7'], [balok(0.24, 5.2, 2, 0.35, 0.2), '#cfe3f7'], [balok(3.2, 5, 0.12, -1.3, 0.2, -0.95), '#eaf4fd'], [balok(3.1, 0.12, 1.7, -1.3, 0.55, -0.05), '#9fc4e6'], [balok(3.1, 0.12, 1.7, -1.3, -0.95, -0.05), '#9fc4e6']])
  const makan = [buatEsKrim(), buatEsKrim(['#9be08a', '#ffd9a8']), gambar([[cakram(0.26, 0.9).translate(0, 0.45, 0), '#ff7a66'], [cakram(0.12, 0.3).translate(0, 1.02, 0), '#fffcf4']]), gambar([[cakram(0.55, 0.22).translate(0, 0.12, 0), '#fffcf4'], [bola(0.42, 0, 0.26, 0, 1, 0.7, 1), '#ff9d3b']])]
  makan[0].position.set(-2, 1.36, 0.3)
  makan[1].position.set(-0.75, 1.36, 0.3)
  makan[2].position.set(-2.1, -0.88, 0.3)
  makan[3].position.set(-0.75, -0.88, 0.3)
  // Pipa: evaporator di dalam, kompresor di bawah, kondensor di belakang (digambar di samping), lalu katup.
  const jalur = [...kelok(-2.5, -0.2, 2.42, 1.9, 1, -0.55), v3(-0.1, 1.5, -0.6), v3(0.75, 1.2, -0.2), v3(0.95, -0.6, 0), v3(1.15, -1.7, 0.1), v3(1.9, -1.75, 0.1), ...kelok(3.4, 1.75, -1.1, 1.7, 4, 0), v3(2.4, 2.4, 0), v3(1.35, 2.95, 0), v3(0.2, 3.1, 0), v3(-1.6, 3.1, -0.2), v3(-2.75, 2.75, -0.5)]
  const kurva = new THREE.CatmullRomCurve3(jalur, true)
  const letak = kurva.getSpacedPoints(400)
  const dekat = (x: number, y: number) => letak.reduce((a, p, i) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(letak[a].x - x, letak[a].y - y) ? i : a), 0) / 400
  const HENTI = [dekat(-1.38, 2.42), dekat(1.5, -1.8), dekat(2.6, 0.3), dekat(1.1, 3)]
  const suhuDi = (u: number) => (u > HENTI[3] || u < HENTI[1] - 0.02 ? 200 : lerp(760, 380, clamp((u - HENTI[1]) / (HENTI[3] - HENTI[1]), 0, 1)))
  const pipa = new THREE.Mesh(new THREE.TubeGeometry(kurva, 420, 0.13, 8, true), datar('#8fa3c4', 0.5))
  const TETES = 46
  const tetes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.105, 12, 9), new THREE.MeshBasicMaterial(), TETES)
  tetes.frustumCulled = false
  const kompresor = gambar([[bola(0.62, 1.5, -1.95, 0, 1.15, 0.85, 1), '#3c4560'], [balok(1.2, 0.18, 0.9, 1.5, -2.42), GELAP]])
  const petir = gambar([[new THREE.ExtrudeGeometry(new THREE.Shape([[0.1, 0.5], [-0.22, -0.06], [0, -0.06], [-0.1, -0.5], [0.24, 0.1], [0.02, 0.1]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.1, bevelEnabled: false }).translate(1.5, -1.95, 0.62), KUNING]])
  const katup = gambar([[new THREE.ConeGeometry(0.3, 0.42, 16).rotateZ(Math.PI / 2).translate(1.3, 2.98, 0), '#2fbf8f'], [new THREE.ConeGeometry(0.3, 0.42, 16).rotateZ(-Math.PI / 2).translate(0.92, 2.98, 0), '#2fbf8f']])
  const utama = gambar([[bola(0.24), KUNING]])
  const kalor = [0, 1, 2].map(() => panah(0.6, '#4aa5f5', 0.065))
  const lepas = [0, 1, 2].map(() => panah(0.7, '#ff7b2e', 0.075))
  kulkas.add(lemari, ...makan, pipa, tetes, kompresor, petir, katup, utama, ...kalor, ...lepas)
  kulkas.position.set(-0.6, -0.35, 0)
  let geser = 0
  const c = new THREE.Color()
  const TEMPAT = [{ teks: 'Evaporator', di: v3(-1.4, 2.42, 0), ke: [-30, -50] }, { teks: 'Kompresor', di: v3(1.6, -2.3, 0.5), ke: [30, 40] }, { teks: 'Kondensor', di: v3(3.4, 0.4, 0.2), ke: [-6, -66] }, { teks: 'Katup ekspansi', di: v3(1.1, 3.1, 0.2), ke: [66, -26] }] as const

  let lihat = 'campur'
  return rangkaAdegan([8.6, 6.7, 0], [0.05, -0.08], grup, 3, (t, waktu) => {
    const dt = jam(waktu)
    const bercampur = lihat === 'campur'
    campur.visible = bercampur
    kulkas.visible = !bercampur
    if (bercampur) {
      const buka = naik(t, 0.25, 1)
      sekat.position.y = buka * 3.4
      sekat.visible = buka < 0.98
      const sebar = naik(t, 0.8, 2.6)
      isiEntropi.scale.x = lerp(1.4, 4.85, naik(t, 0.8, 2.9))
      const suhu = (i: number) => lerp(i % 2 ? 150 : 700, 425, naik(t, 1, 2.9))
      gas.jalan(dt, (i) => 1.7 * Math.sqrt(suhu(i) / 300), (i) => ({ x: i % 2 ? [-L * sebar, L] : [-L, L * sebar], y: [-H, H], z: [-D, D] }))
      gas.warnai((i) => suhu(i))
      const label: Label[] = t < 1.4 ? [{ teks: 'Gas panas', di: v3(-1.8, H + 0.35, 0.6), ke: [0, -40] }, { teks: 'Gas dingin', di: v3(1.8, H + 0.35, 0.6), ke: [0, -40] }] : [{ teks: t > 2.6 ? 'Suhunya merata' : 'Mulai bercampur', di: v3(0, H + 0.35, 0.6), ke: [0, -42] }]
      if (t < 0.3) label.push({ teks: 'Sekat', di: v3(0, -0.4, 1.1), ke: [30, 100] })
      return label
    }
    geser = (geser + dt * 0.045) % 1
    for (let i = 0; i < TETES; i++) {
      const u = (i / TETES + geser) % 1
      taruh(tetes, i, letak[Math.floor(u * 400)])
      tetes.setColorAt(i, warnaSuhu(suhuDi(u), c))
    }
    tetes.instanceColor!.needsUpdate = true
    const i = Math.min(2, Math.floor(t))
    utama.position.copy(letak[Math.round(lerp(HENTI[i], HENTI[i + 1], t - i) * 400)]).z += 0.12
    const denyut = (waktu * 0.7) % 1
    kalor.forEach((p, j) => {
      p.position.set(-2.2 + j * 0.75, lerp(0.75, 1.15, (denyut + j * 0.3) % 1), 0.85)
      p.rotation.z = Math.PI / 2
    })
    lepas.forEach((p, j) => p.position.set(3.55 + 0.35 * ((denyut + j * 0.3) % 1), -0.7 + j * 0.95, 0.2))
    kompresor.scale.setScalar(1 + (waktu ? 0.012 * Math.sin(waktu * 30) : 0))
    const di = Math.round(t)
    const g = kulkas.position
    const label: Label[] = TEMPAT.map(({ teks, di: d, ke }) => ({ teks, di: d.clone().add(g), ke })).filter((_, j) => j === di)
    label.push(di === 2 ? { teks: 'Kalor dibuang', di: v3(3.8, -0.7, 0.2).add(g), ke: [-20, 62] } : di === 1 ? { teks: 'Listrik masuk', di: v3(1.45, -1.9, 0.7).add(g), ke: [-70, -26] } : { teks: 'Kalor diambil', di: v3(-1.45, 1.1, 0.9).add(g), ke: [10, 92] })
    return label
  }, (a) => {
    if (a.lihat !== undefined && a.lihat !== lihat) {
      lihat = String(a.lihat)
      return true
    }
  })
}

const ADEGAN: Record<string, () => Adegan> = { gas: adeganGas, kinetik: adeganKinetik, usaha: adeganUsaha, pertama: adeganPertama, proses: adeganProses, mesin: adeganMesin, entropi: adeganEntropi }
export const buatAdegan = (bagian: string): Adegan => ADEGAN[bagian]()
