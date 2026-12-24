import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { buatLatihan, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { cetak, naik } from '../../sintesis-protein/benda.ts'
import { buatApi, buatTermo } from '../../termodinamika/benda.ts'
import { pasMolekul } from '../adegan.ts'
import { GELAP, KERTAS, KUNING, acak, balok, buatWujud, taruh } from '../benda.ts'
import { FRAKSI, HOMOLOG, notasiDeret, rumusDeret, tulisSuhu } from '../hitung.ts'
import { bawah } from '../struktur.ts'
import { PILAH, TUNGKU, WUJUD } from './aturan.ts'
import { KAYU, buatCincin, buatManik } from './benda.ts'
import { buatKerja, buatSetel, latihAyun, latihSeret, pegangSetel, type Pegang } from './kerangka.ts'

const { clamp, lerp } = THREE.MathUtils

// ================================================================ Menara
/** Sumbu menara, setengah lebarnya, dan pintu tiap lantai dari atas ke bawah. */
const [XM, L] = [0.1, 1.3]
const LANTAI = [3.75, 2.1, 0.45, -1.2, -3.35]
const PINTU = LANTAI.map((y) => v3(2.4, y, 0.6))
/** Suhu di dalam tiap lantai diperlihatkan dengan warna: dingin di atas, panas di dasar. */
const WARNA_LANTAI = ['#b9dcf7', '#d3e6d8', '#f6e6ae', '#fbc98d', '#f39a78']
const WARNA_ZAT = ['#5fb0f0', '#4fb48c', '#e0a92c', '#e2742f', '#5a4636']
/** Suhu saat tiap jenis molekul menjadi uap. Residu tetap cair. */
const DIDIH = [45, 125, 235, 330, 999]
const BUTIR = Array.from({ length: 60 }, (_, i) => [0, 1, 1, 2, 2, 3, 3, 4, 4, 4][i % 10])
const h0 = v3(0, 0)
const [Y0, TINGGI] = [-3.6, 5]
const yTermo = (T: number) => Y0 + (T / 450) * TINGGI
const XT = -3.6
function buatMenara() {
  const grup = new THREE.Group()
  const papan = (y0: number, y1: number, warna: string): Bagian => [balok(L * 2, y1 - y0, 0.12, XM, (y0 + y1) / 2, -0.75, 0.02), warna]
  const batas = [5.1, 2.95, 1.3, -0.35, -2, -4.75]
  grup.add(gambar([
    ...WARNA_LANTAI.map((w, i) => papan(batas[i + 1], batas[i], w)),
    // Dinding samping dan kubahnya. Bagian depannya terbuka.
    ...[-1, 1].map((s): Bagian => [balok(0.2, 9.9, 1.7, XM + s * (L + 0.08), 0.18, 0, 0.06), '#8f9bb8']),
    [new THREE.SphereGeometry(L + 0.18, 32, 18).scale(1, 0.34, 0.65).translate(XM, 5.1, 0), '#8f9bb8'],
    // Lantai berlubang, supaya uapnya bisa naik.
    ...LANTAI.slice(1, 4).flatMap((y) => [-1, 0, 1].map((k): Bagian => [balok(0.62, 0.13, 1.4, XM + k * 0.88, y - 0.4, 0, 0.04), GELAP])),
    ...LANTAI.map((y): Bagian => [cakram(0.24, 0.95).rotateZ(Math.PI / 2).translate(XM + L + 0.6, y, 0.1), '#8f9bb8']),
    [balok(L * 2 + 0.9, 0.3, 1.9, XM, -4.85, 0, 0.08), GELAP],
  ]))
  const minyak = new THREE.Mesh(new THREE.BoxGeometry(L * 2 - 0.04, 1.35, 1.1).translate(XM, -4, 0.1), new THREE.MeshBasicMaterial({ color: '#7a5a3c', transparent: true, opacity: 0.55, depthWrite: false }))
  const api = buatApi(0.62, 4)
  api.grup.position.set(XM, -5.95, 0.4)
  const butir = FRAKSI.map((_, f) => buatBanyak([[new THREE.SphereGeometry(0.1 + f * 0.022, 12, 9), WARNA_ZAT[f]]], BUTIR.filter((x) => x === f).length))
  FRAKSI.forEach((f, i) => {
    const t = cetak(f.nama, 0.5)
    t.position.set(4.05, LANTAI[i], 0.3)
    grup.add(t)
  })
  grup.add(minyak, api.grup, ...butir)
  return {
    grup,
    /** `T`: suhu tungkunya. `u`: sejauh mana uapnya sudah naik. */
    detak(T: number, u: number, waktu: number): Label[] {
      api.nyala(clamp((T - 25) / 300, 0, 1.15), waktu)
      const ke = FRAKSI.map(() => 0)
      BUTIR.forEach((f, i) => {
        const [a, b, c] = [acak(i), acak(i + 70), acak(i + 140)]
        const uap = naik(T, DIDIH[f] - 40, DIDIH[f] + 12)
        const [x, z] = [XM + (a - 0.5) * 2.1, 0.15 + (c - 0.5) * 0.7]
        // Di dalam minyak, lalu menjadi awan di atasnya.
        h0.set(x + Math.sin(waktu * (1 + b) + i) * 0.06, lerp(-4.5 + b * 1, -2.75 + b * 0.75 + Math.sin(waktu * 2.2 + i) * 0.12, uap), z)
        const t = f === 4 ? 0 : lunak(clamp(u * 1.7 - (3 - f) * 0.08 - a * 0.4, 0, 1)) * uap
        if (t > 0) {
          const y = f ? LANTAI[f] - 0.2 + b * 0.18 : LANTAI[0] - 0.4 + b * 1.1 + Math.sin(waktu * 1.8 + i) * 0.12
          h0.y = lerp(h0.y, y, t)
          h0.x += Math.sin(t * Math.PI) * Math.sin(waktu * 3 + i) * 0.1
        }
        taruh(butir[f], ke[f]++, h0)
      })
      return [
        { teks: 'Paling dingin', di: v3(XM - L, 4.5, 0.6), ke: [-52, -10] },
        { teks: 'Paling panas', di: v3(XM - L, -4.1, 0.6), ke: [-52, 18] },
      ]
    },
  }
}
/** Termometer tungku dengan tuas yang bisa dinaikkan. */
function buatTungku() {
  const grup = new THREE.Group()
  const termo = buatTermo(TINGGI, 0, 450, 50)
  termo.grup.position.set(XT, Y0, 0)
  const tuas = gambar([[cakram(0.3, 0.5).rotateX(Math.PI / 2), KUNING], [balok(0.8, 0.14, 0.16, -0.55, 0, 0, 0.04), GELAP]])
  grup.add(termo.grup, tuas, gambar([[balok(1.5, 0.09, 0.14, XT + 0.1, yTermo(TUNGKU.sasaran), 0.12, 0.03), '#2f9e5b']]))
  return {
    grup,
    detak(T: number): Label[] {
      termo.baca(T)
      tuas.position.set(XT + 1.15, yTermo(T), 0.4)
      return [
        { teks: `${Math.round(T)}\u00a0°C`, di: v3(XT, Y0 - 0.8, 0.2), ke: [4, 22], jenis: 'judul' },
        { teks: 'Garis 370\u00a0°C', di: v3(XT - 0.1, yTermo(TUNGKU.sasaran), 0.2), ke: [12, -52] },
      ]
    },
  }
}
const diTuas = (T: number) => v3(XT + 1.15, yTermo(T), 0.4)

// ================================================================ Wujud di suhu kamar
const didihKe = (C: number) => HOMOLOG.alkana.didih[C - 1]
/** Molekulnya terlihat, tetapi isi gelasnya masih tertutup sampai dijawab. */
function buatWujudnya() {
  const grup = new THREE.Group()
  const gelas = buatWujud(1.35, 2.5, 44)
  gelas.grup.position.y = -2.9
  const lilin = gambar([[cakram(0.55, 1.7).translate(0, -1.95, 0), '#fff3d6'], [cakram(0.035, 0.34).translate(0, -0.98, 0), GELAP], ...[[-0.5, -1.35], [0.42, -1.6]].map(([x, y]): Bagian => [new THREE.CapsuleGeometry(0.09, 0.3, 4, 8).translate(x, y, 0.2), KERTAS])])
  const wadah = gambar([[cakram(1.42, 0.12).translate(0, -2.88, 0), '#cdd7ec']])
  const tutup = new THREE.Group()
  const tanya = cetak('?', 1.5, '#ffffff')
  tanya.position.set(0, 0, 1.62)
  tutup.add(gambar([[cakram(1.6, 2.7), '#8f7be8'], [new THREE.SphereGeometry(0.24, 18, 12).translate(0, 1.55, 0), KUNING]]), tanya)
  const isi = WUJUD.map(({ C }) => {
    const g = new THREE.Group()
    if (C <= 8) g.add(pasMolekul(notasiDeret('alkana', C), 7.4, 2.7, 1.1).grup)
    else {
      const m = buatManik(C)
      m.scale.setScalar(1.7)
      g.add(m)
    }
    g.position.y = 2.05
    grup.add(g)
    return g
  })
  grup.add(gelas.grup, lilin, wadah, tutup, gambar([[balok(7.4, 0.24, 2.6, 0, -3.06, 0, 0.08), KAYU]]))
  return {
    grup,
    detak(i: number, u: number, waktu: number): Label[] {
      const { aksi, C } = WUJUD[i]
      isi.forEach((g, j) => {
        g.visible = i === j
        g.rotation.y = Math.sin(waktu * 0.7) * 0.25
      })
      const padat = aksi === 'padat'
      gelas.grup.visible = !padat
      lilin.visible = wadah.visible = padat
      if (!padat) gelas.atur(+(aksi === 'gas'), waktu)
      const naiknya = lunak(clamp(u * 1.3, 0, 1))
      tutup.position.set(3 * naiknya, -1.55 + Math.sin(naiknya * Math.PI) * 1.6 + naiknya * 0.05, 0)
      tutup.scale.setScalar(1 - naiknya)
      tutup.visible = naiknya < 0.98
      const rumus: Label = { teks: C <= 8 ? rumusDeret('alkana', C) : `C${bawah(C)}H${bawah(2 * C + 2)}`, di: v3(0, 3.85), ke: [0, 0], jenis: 'judul' }
      if (u < 0.6) return [rumus]
      return [rumus, { teks: C <= 8 ? `Mendidih di ${tulisSuhu(didihKe(C))}` : 'Belum meleleh', di: v3(0, -3.75), ke: [0, 0], jenis: 'judul' }]
    },
  }
}

// ================================================================ Panggung
const [MENARA, TANYA] = [0, 24]
const KOTAK: Record<number, Kotak> = { [MENARA]: [9.8, 11.9, 0, -0.25], [TANYA]: [8.4, 8, TANYA, 0.45] }
const RUMAH = v3(-3.35, -0.6, 0.7)
const gerakTuas = (alat: Alat, p: { x: number; y: number }) => (alat.keBidang(p).y / TINGGI) * 450

export function ruangMenara(alat: Alat): Ruang {
  return buatKerja(alat, 'menara', { kotak: KOTAK, di: { tungku: MENARA, uap: MENARA, pilah: MENARA, wujud: TANYA }, jeda: { tungku: 1.8, uap: 2.4, pilah: 1.8 } }, (k) => {
    const grup = new THREE.Group()
    const [menara, tungku, wujud] = [buatMenara(), buatTungku(), buatWujudnya()]
    const alas = gambar([[cakram(1.35, 0.16).translate(RUMAH.x, RUMAH.y - 1.15, 0.3), KAYU]])
    const keping = PILAH.map((x) => {
      const m = buatManik(x.C)
      m.scale.setScalar(x.C > 10 ? 0.86 : 1.1)
      return { m: bungkus(m), rumah: RUMAH.clone() }
    })
    /** Molekul yang sudah sampai, ditaruh di lantainya. */
    const sampai = PILAH.map((x) => {
      const m = buatManik(x.C)
      m.position.copy(v3(XM, LANTAI[FRAKSI.findIndex((f) => f.id === x.aksi)] + 0.2, 0.9))
      m.scale.setScalar(0.78)
      return m
    })
    const cincin = PINTU.map((p) => {
      const m = buatCincin(0.46)
      m.position.copy(p)
      return m
    })
    grup.add(menara.grup, tungku.grup, wujud.grup, alas, ...keping.map((x) => x.m), ...sampai, ...cincin)
    const T = buatSetel(alat, { ...TUNGKU, dekat: 12, laju: 120, selesai: () => alat.tindak('tungku') })
    let hanya: number | null = null
    /** Molekul yang sedang gilirannya. Semuanya berumah di tempat yang sama, jadi yang lain dianggap habis. */
    let giliran = -1
    const kirimKe = (lantai: number) => {
      if (seret.isi.some((x) => x.kirim)) return
      hanya = lantai
      seret.bantu(k.sudah)
    }
    const pintu = PINTU.map((di, id) => ({ id, di }))
    const seret = buatSeret(alat, keping, 0.8, (i) => (k.langkah === 'pilah' && i === k.sudah ? (hanya === null ? pintu : [pintu[hanya]]) : []), (i, t) => {
      hanya = null
      if (alat.tindak(FRAKSI[t].id).pesan?.nada !== 'benar') seret.kembali(i)
    })
    const mengantar: Pegang = {
      bidik: () => (seret.pegang ? seret.bidik() : { di: RUMAH, r: 1.3, kena: false }),
      // Mengetuk pintunya langsung mengirim molekul ke lantai itu.
      tekan(p) {
        const jarak = PINTU.map((d) => {
          const q = alat.keLayar(d)
          return Math.hypot(q.x - p.x, q.y - p.y)
        })
        const dekat = jarak.indexOf(Math.min(...jarak))
        if (jarak[dekat] < 40) kirimKe(dekat)
        else seret.tekan(p)
      },
      gerak: seret.gerak,
      lepas: (p) => seret.lepas(p, false),
      maju: () => 0,
      bantu: (aksi) => kirimKe(FRAKSI.findIndex((x) => x.id === (aksi && FRAKSI.some((f) => f.id === aksi) ? aksi : PILAH[Math.min(k.sudah, 3)].aksi))),
    }
    return {
      grup,
      pegang: { tungku: pegangSetel(T, (p) => gerakTuas(alat, p), () => diTuas(T.kini), 0.7), pilah: mengantar },
      masuk: () => void (k.mulai && k.lewat('tungku') && T.langsung(TUNGKU.sasaran)),
      detak(nyata, waktu) {
        const w = alat.still ? 0 : waktu
        const buka = k.langkah === 'pilah'
        T.detak(nyata, k.siap('tungku'), k.jalan)
        if (buka && giliran !== k.sudah) {
          giliran = k.sudah
          seret.isi.forEach((x, i) => (x.habis = i !== giliran))
        }
        if (buka) seret.detak(nyata, waktu)
        keping.forEach(({ m }, i) => (m.visible = buka && i === k.sudah && !seret.isi[i].habis))
        sampai.forEach((m, i) => (m.visible = k.lewat('pilah') || (buka && i < k.sudah)))
        cincin.forEach((m) => {
          m.visible = buka
          m.scale.setScalar(1 + 0.05 * Math.sin(w * 5))
        })
        menara.grup.visible = k.tampak(MENARA)
        alas.visible = buka
        tungku.grup.visible = menara.grup.visible && (k.langkah === 'tungku' || k.langkah === 'uap' || !k.langkah)
        const lm = menara.grup.visible ? menara.detak(T.kini, k.tahan('uap', nyata), w) : []
        const lt = tungku.grup.visible ? tungku.detak(T.kini) : []

        wujud.grup.visible = k.tampak(TANYA)
        wujud.grup.position.x = TANYA + k.goyang
        const lw = wujud.grup.visible ? wujud.detak(k.soal, k.u, w) : []
        if (k.panggung === TANYA) return lw.map((l) => ({ ...l, di: l.di.clone().setX(l.di.x + TANYA) }))
        if (k.langkah === 'tungku') return lt
        if (buka && k.siap('pilah')) return [{ teks: `C${bawah(PILAH[k.sudah].C)}H${bawah(2 * PILAH[k.sudah].C + 2)}`, di: RUMAH.clone().setY(RUMAH.y - 1.3), ke: [0, 22], jenis: 'judul' }, ...lm]
        return lm
      },
    }
  })
}

export function latihanMenara(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [menara, tungku, wujud] = [buatMenara(), buatTungku(), buatWujudnya()]
  const [m, cincin] = [bungkus(buatManik(8)), buatCincin(0.46)]
  cincin.position.copy(PINTU[1])
  grup.add(menara.grup, tungku.grup, wujud.grup, m, cincin)
  const seret = latihSeret(alat, m, RUMAH.clone(), 0.8, PINTU[1].clone(), () => latihan.beres())
  const suhu = (y: number) => clamp(200 + y * 100, TUNGKU.dari, TUNGKU.sampai)
  const tuas = latihAyun(alat, 'y', 1.6, 6, (y) => diTuas(suhu(y)), 0.7, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.8, 11.9, 0, -0.25],
    ganti() {
      seret.ulang()
      tuas.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      const duga = p === 'tunjuk' || p === 'dua'
      wujud.grup.visible = duga
      menara.grup.visible = !duga
      tungku.grup.visible = p === 'kepal'
      seret.detak(nyata, waktu, p === 'cubit')
      cincin.visible = p === 'cubit' && !seret.terisi
      if (duga) return wujud.detak(p === 'dua' ? 2 : 3, u, w)
      const T = p === 'kepal' ? suhu(tuas.kini) : TUNGKU.sasaran
      const lm = menara.detak(T, p === 'telapak' ? u : +(p === 'cubit'), w)
      return p === 'kepal' ? tungku.detak(T).slice(0, 1) : lm
    },
    pegang: { cubit: seret.pegang, kepal: tuas.pegang },
  })
  return latihan.ruang
}
