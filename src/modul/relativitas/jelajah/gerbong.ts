import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, v3 } from '../../../scenes/tinta.ts'
import { buatLatihan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { tulis } from '../../kendali.tsx'
import { buatPohon, buatRumah, buatTanah } from '../../medan-listrik/benda.ts'
import { CAHAYA, GELAP, KERETA, KERTAS, LANTAI, PERON, balok, buatGerbong, buatGulir, buatRel, buatSpido, buatWarga } from '../benda.ts'
import { C_KOTA, jumlah } from '../hitung.ts'
import { PINTU } from './aturan.ts'
import { buatTuas } from './benda.ts'
import { buatKerja, buatModel, buatSetel, latihAyun, pegangSetel } from './kerangka.ts'

const { clamp, damp } = THREE.MathUtils
/** Tulisan laju di kota ini. */
export const kmj = (b: number) => `${tulis(Math.round(b * C_KOTA), 0)}\u00a0km/jam`

// ================================================================ Bola dan senter di gerbong yang melaju
const YR = -2.75
const YB = YR + LANTAI + 1.18
/** Sejauh mana bolanya bisa digeser dari tengah gerbong, dan ujung berkas senternya. */
const [XB, X0, X1] = [1.75, -1.72, 2.12]
/** Laju kereta dan bolanya, dalam satuan c. */
const [PELAN, CEPAT] = [3 / C_KOTA, 18 / C_KOTA]
/** Papan alat ukur: pengamatnya, warnanya, dan spidometernya. */
function buatAlatUkur(x: number, warna: string, baju: string) {
  const grup = new THREE.Group()
  const orang = buatWarga(baju)
  orang.position.set(-1.35, -0.86, 0.1)
  orang.scale.setScalar(0.98)
  const spido = buatSpido(0.78)
  spido.grup.position.set(0.62, 0.06, 0.1)
  grup.add(gambar([[balok(4.2, 2.06, 0.16, 0, 0, -0.35, 0.14), KERTAS], [balok(4.2, 0.18, 0.5, 0, -0.96, 0, 0.06), warna]]), orang, spido.grup)
  grup.position.set(x, 2.35, 0)
  let kini = 0
  return { grup, ke: (b: number, nyata: number, diam: boolean) => spido.baca((kini = diam ? b : damp(kini, b, 7, nyata))) }
}
function buatLempar() {
  const grup = new THREE.Group()
  const gerbong = buatGerbong(6.4)
  gerbong.grup.position.y = YR
  const [pelempar, teman] = [buatWarga('#4fb48c', { angkat: true }), buatWarga('#a48bf0', { rambut: '#7a4a2a' })]
  pelempar.position.set(-2.4, YR + LANTAI, 0)
  teman.position.set(2.5, YR + LANTAI, 0)
  const bolanya = gambar([[bola(0.25), KUNING], [new THREE.TorusGeometry(0.25, 0.035, 8, 30), '#e08a35']])
  const senter = gambar([[cakram(0.1, 0.42).rotateZ(Math.PI / 2).translate(X0 - 0.36, YB, 0.35), GELAP], [cakram(0.12, 0.16, 0.19).rotateZ(Math.PI / 2).translate(X0 - 0.08, YB, 0.35), KERETA]])
  // Berkasnya memanjang ke depan, dengan ujung yang tegas.
  const kipas = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, -0.1], [1, -0.34], [1, 0.34], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)))), datar('#ffe88a', 0.75))
  kipas.position.set(X0, YB, 0.36)
  const ujung = gambar([[balok(0.12, 0.8, 0.12, 0, 0, 0, 0.05), CAHAYA]])
  const dunia = buatGulir(() => {
    const g = new THREE.Group()
    ;([[buatPohon(0.95), -4.6, -2.4], [buatRumah(2, 1.1), -1.7, -2.9], [buatPohon(1.15), 1.1, -2.6], [buatRumah(1.8, 1.2, '#5aa9e6'), 3.9, -3]] as const).forEach(([m, x, z]) => {
      m.position.set(x, YR - 0.1, z)
      g.add(m)
    })
    return g
  }, 11, 3)
  const rel = buatRel(26)
  rel.grup.position.y = YR
  const rumput = buatTanah(26, 4.2, YR - 0.16, 0.8)
  rumput.position.z = -1
  const alat = [buatAlatUkur(-2.35, KERETA, '#4fb48c'), buatAlatUkur(2.35, PERON, PERON)]
  grup.add(gerbong.grup, pelempar, teman, bolanya, senter, kipas, ujung, dunia.grup, rel.grup, rumput, ...alat.map((a) => a.grup))
  let jauh = 0
  return {
    grup,
    di: (x: number) => v3(x, YB, 0.4),
    /** `x`: letak bolanya. `lempar`: bolanya sudah dilempar. `u`: sejauh mana senternya menyinari gerbong. */
    detak(x: number, senternya: boolean, lempar: boolean, u: number, nyata: number, diam: boolean): Label[] {
      const v = senternya ? CEPAT : PELAN
      if (!diam) jauh += nyata * v * 7
      dunia.atur(jauh)
      rel.gulir(jauh)
      gerbong.putar(jauh)
      bolanya.visible = !senternya
      bolanya.position.set(x, YB + 0.32 * (1 - (x / XB) ** 2), 0.4)
      bolanya.rotation.z = -x * 2.4
      senter.visible = senternya
      const e = X0 + (X1 - X0) * u
      kipas.visible = ujung.visible = senternya && u > 0.02
      kipas.scale.x = Math.max(0.01, e - X0)
      ujung.position.set(e, YB, 0.4)
      const tampak = u > 0.12
      const [dalam, luar] = senternya ? (tampak ? [1, 1] : [0, 0]) : lempar ? [PELAN, jumlah(PELAN, PELAN)] : [0, PELAN]
      alat[0].ke(dalam, nyata, diam)
      alat[1].ke(luar, nyata, diam)
      const baca = (b: number) => (senternya && !tampak ? '?\u00a0km/jam' : kmj(b))
      return [
        { teks: 'Menurut penumpang', di: v3(-2.35, 3.42, 0.3), ke: [0, 0] },
        { teks: 'Menurut orang di peron', di: v3(2.35, 3.42, 0.3), ke: [0, 0] },
        { teks: baca(dalam), di: v3(-2.35, 1.12, 0.3), ke: [0, 0], jenis: 'judul' },
        { teks: baca(luar), di: v3(2.35, 1.12, 0.3), ke: [0, 0], jenis: 'judul' },
        { teks: `Kereta ${kmj(v)}`, di: v3(0.4, YR + 0.42, 0.95), ke: [0, 34] },
      ]
    },
  }
}

// ================================================================ Panggung
const [GERBONG, WAKTU] = [0, 24]
const KOTAK_LEMPAR: Kotak = [9.5, 7.2, 0, 0.05]
const KOTAK_WAKTU: Kotak = [9.4, 7.9, 0, -0.85]
const KOTAK: Record<number, Kotak> = { [GERBONG]: KOTAK_LEMPAR, [WAKTU]: [KOTAK_WAKTU[0], KOTAK_WAKTU[1], WAKTU, KOTAK_WAKTU[3]] }
/** Penggeser waktu di bawah modelnya. */
const [XT, YT, ZT] = [2.7, -3.3, 2.7]
const xWaktu = (t: number) => -XT + (t / 3) * XT * 2

export function ruangGerbong(alat: Alat): Ruang {
  return buatKerja(alat, 'gerbong', { kotak: KOTAK, di: { lempar: GERBONG, senter: GERBONG, waktu: WAKTU, pintu: WAKTU }, jeda: { lempar: 3, senter: 2.4, waktu: 2.4 } }, (k) => {
    const grup = new THREE.Group()
    const [lempar, model, tuas] = [buatLempar(), buatModel(alat, 'serentak', WAKTU), buatTuas(-XT, XT)]
    tuas.grup.position.set(WAKTU, YT, ZT)
    grup.add(lempar.grup, model.grup, tuas.grup)
    const bolanya = buatSetel(alat, { awal: -XB, dari: -XB, sampai: XB, sasaran: XB, dekat: 0.3, laju: 1.8, selesai: () => alat.tindak('lempar') })
    let [putaran, jeda] = [0, 0]
    const waktunya = buatSetel(alat, {
      awal: 0, dari: 0, sampai: 3, sasaran: 3, dekat: 0.18, laju: 0.75,
      selesai() {
        alat.tindak('waktu')
        // Kedua pintu yang terbuka diperlihatkan sebentar, lalu waktunya diulang dari peron.
        if (!putaran) jeda = 1.8
      },
    })
    return {
      grup,
      pegang: {
        lempar: pegangSetel(bolanya, (p) => alat.keBidang(p).x, () => lempar.di(bolanya.kini), 0.75),
        waktu: pegangSetel(waktunya, (p) => (alat.keBidang(p, ZT).x / XT) * 1.5, () => v3(WAKTU + xWaktu(waktunya.kini), YT, ZT + 0.2), 0.55),
      },
      masuk() {
        if (!k.mulai) return
        if (k.lewat('lempar')) bolanya.langsung(XB)
        putaran = k.langkah === 'waktu' ? k.sudah : 0
      },
      sibuk: () => jeda > 0,
      detak(nyata, waktu) {
        bolanya.detak(nyata, k.siap('lempar'), k.jalan)
        const u = k.tahan('senter', nyata)
        lempar.grup.visible = k.tampak(GERBONG)
        const senternya = k.lewat('lempar') && (k.siap('senter') || u > 0 || k.lewat('senter'))
        const label = lempar.grup.visible ? lempar.detak(bolanya.kini, senternya, k.lewat('lempar'), u, nyata, alat.still) : []

        if (jeda && (jeda = Math.max(0, jeda - nyata)) === 0) {
          putaran = 1
          waktunya.langsung(0)
        }
        waktunya.detak(nyata, k.siap('waktu') && !jeda, k.jalan)
        const jawab = k.lewat('waktu') && !k.siap('waktu') && k.langkah !== 'waktu'
        // Setelah langkah waktu selesai, pintunya masih terbuka sampai jedanya habis.
        const soal = jawab && (k.siap('pintu') || k.u > 0 || k.langkah === 'usai')
        tuas.grup.visible = k.tampak(WAKTU) && !soal
        tuas.ke(xWaktu(waktunya.kini))
        model.grup.visible = k.tampak(WAKTU)
        if (model.grup.visible) {
          const s = PINTU[k.soal]
          if (soal) model.detak({ t: k.u * 3, lihat: s.lihat, v: s.v }, nyata, waktu, k.goyang, true)
          else model.detak({ t: waktunya.kini, lihat: putaran ? 'peron' : 'kereta', v: 0.6 }, nyata, waktu, 0, true)
        }
        if (k.panggung === GERBONG) return label
        return [...model.label(), ...(soal ? [] : [{ teks: 'Waktu', di: v3(WAKTU + xWaktu(waktunya.kini), YT + 0.3, ZT + 0.2), ke: [0, -28] as [number, number] }])]
      },
    }
  })
}

export function latihanGerbong(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [lempar, model, tuas] = [buatLempar(), buatModel(alat, 'serentak', 0), buatTuas(-XT, XT)]
  tuas.grup.position.set(0, YT, ZT)
  grup.add(lempar.grup, model.grup, tuas.grup)
  const ayun = latihAyun(alat, 'x', XB, 5, (x) => lempar.di(x), 0.75, () => latihan.beres())
  const geser = latihAyun(alat, 'x', XT, 7, (x) => v3(x, YT, ZT + 0.2), 0.55, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.5, 8, 0, -0.55],
    ganti() {
      ayun.ulang()
      geser.ulang()
    },
    detak(p, u, nyata, waktu) {
      const senternya = p === 'dua'
      lempar.grup.visible = p === 'kepal' || senternya
      model.grup.visible = !lempar.grup.visible
      tuas.grup.visible = p === 'telapak'
      if (lempar.grup.visible) return lempar.detak(ayun.kini, senternya, false, u, nyata, alat.still)
      const t = p === 'telapak' ? ((geser.kini + XT) / XT) * 1.5 : u * 3
      tuas.ke(geser.kini)
      model.detak({ t: clamp(t, 0, 3), lihat: 'peron', v: 0.6 }, nyata, alat.still ? 0 : waktu, 0, true)
      return model.label()
    },
    pegang: { kepal: ayun.pegang, telapak: geser.pegang },
  })
  return latihan.ruang
}
