import * as THREE from 'three'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, geserLabel, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { tulis } from '../../kendali.tsx'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatPengukur } from '../../termodinamika/benda.ts'
import { buatAdegan, panjangGaya } from '../adegan.ts'
import { GELAP, balok, buatMuatan, buatPanah } from '../benda.ts'
import { BOLA, NERACA, UBAH_GAYA, gayaNeraca, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Neraca di atas rel berskala
/** Satuan ruang tiap sentimeter, letak bola yang tetap, tinggi bolanya, dan pusat pengukurnya. */
const [S, X0, YB] = [0.12, -2.55, 0.1]
const UKUR = v3(-0.1, 2.85, 0)
const jari = (q: number) => 0.4 + 0.06 * Math.abs(q)
const letak = (r: number) => X0 + r * S
const cm = (x: number) => (x - X0) / S

function buatNeraca() {
  const grup = new THREE.Group()
  const rel: Bagian[] = [
    [balok(7.4, 0.5, 0.8, 0.45, -1.72, 0, 0.08), '#ffe08a'],
    [balok(7.8, 0.22, 1.5, 0.45, -2.06, 0, 0.08), '#8a6bd1'],
    ...Array.from({ length: 11 }, (_, i): Bagian => [balok(0.055, i % 2 ? 0.13 : 0.22, 0.04, letak(i * 5), i % 2 ? -1.54 : -1.58, 0.4, 0.01), TINTA]),
    // Tiang penyangga pengukurnya.
    [cakram(0.1, 3.3).translate(UKUR.x, 0.2, -0.7), GELAP],
  ]
  grup.add(gambar(rel))
  for (let i = 0; i <= 5; i++) {
    const n = cetak(String(i * 10), 0.2)
    n.position.set(letak(i * 10), -1.82, 0.42)
    grup.add(n)
  }
  const tiang = [0, 1].map(() => gambar([[cakram(0.08, 1.45).translate(0, -0.75, 0), '#dfe5f0'], [balok(0.7, 0.2, 0.9, 0, -1.42, 0, 0.07), GELAP], [cakram(0.3, 0.1, 0.22).translate(0, -0.42, 0), '#dfe5f0']]))
  const ukur = buatPengukur(1.05, NERACA.maks, 'N')
  ukur.grup.position.copy(UKUR)
  // Penanda gaya yang dicari.
  const a = (225 - 270 * (gayaNeraca(NERACA.dekat) / NERACA.maks)) * (Math.PI / 180)
  const tanda = gambar([[new THREE.ConeGeometry(0.17, 0.34, 3).rotateZ(a + Math.PI / 2).translate(UKUR.x + Math.cos(a) * 1.28, UKUR.y + Math.sin(a) * 1.28, 0.15), '#2fbf8f']])
  const muatan = [buatMuatan(1), buatMuatan(1)]
  const panah = [buatPanah(KUNING, 0.11), buatPanah(KUNING, 0.11)]
  grup.add(...tiang, ukur.grup, tanda, ...muatan.map((m) => m.grup), ...panah.map((p) => p.grup))
  const arah = v3(1, 0)
  return {
    grup,
    tanda,
    /** `q2` null berarti tiang kanannya kosong. `r` dalam sentimeter. */
    detak(q2: number | null, r: number, waktu: number) {
      const q = [NERACA.q as number, q2 ?? 0]
      const F = gayaNeraca(r, q[0], q[1])
      const x = [X0, letak(r)]
      const L = panjangGaya(F) * 1.25
      const dorong = F > 0
      ;[-1, 1].forEach((sisi, i) => {
        const R = jari(q[i])
        muatan[i].grup.visible = i === 0 || q2 !== null
        muatan[i].grup.position.set(x[i], YB, 0)
        muatan[i].grup.scale.setScalar(R)
        muatan[i].atur(q[i])
        tiang[i].position.set(x[i], YB, 0)
        // Tarikan di jarak dekat digambar di atas bolanya supaya kedua panahnya tidak bertabrakan.
        const atas = !dorong && L * 2 > r * S - 1.4
        panah[i].atur(v3(x[i] + (atas ? 0 : (dorong ? sisi : -sisi) * (R + 0.08)), YB + (atas ? 0.85 : 0), 0.2), arah.set(dorong ? sisi : -sisi, 0, 0), L)
      })
      ukur.baca(Math.abs(F), waktu)
      return F
    },
    label: (F: number, q2: number | null, r: number): Label[] => [
      { teks: `${tulis(Math.abs(F), 2)} N`, di: v3(UKUR.x + 0.8, UKUR.y - 0.5, 0.3), ke: [66, 16] },
      { teks: '+2 µC', di: v3(X0, YB - 0.5, 0.4), ke: [-46, 30] },
      ...(q2 === null ? [] : [{ teks: `${tulis(r, 0)} cm`, di: v3((X0 + letak(r)) / 2, -1.46, 0.5), ke: [0, -30] as [number, number] }]),
    ],
  }
}
/** Bola di rak, dengan ukuran sesuai muatannya. */
function buatBola(q: number) {
  const m = buatMuatan(jari(q))
  m.atur(q)
  return m.grup
}
const RAK = BOLA.map((_, i) => v3(-3.15 + i * 2.1, -3.55, 0.6))
const alasRak = () => gambar([[balok(8.8, 0.28, 1.4, 0, -4.35, 0.4, 0.1), '#d9a066'], ...RAK.map((p): Bagian => [cakram(0.42, 0.14, 0.34).translate(p.x, -4.15, 0.6), '#b98250'])])
const NAMA_RAK: Label[] = BOLA.map((b, i) => ({ teks: b.nama, di: RAK[i].clone().setY(-4.35), ke: [0, 16], jenis: 'judul' }))
const TIANG = v3(letak(NERACA.jauh), YB, 0.4)

const [MEJA, RAMAL] = [0, 24]
const KOTAK: Record<number, Kotak> = { [MEJA]: [9.4, 9.3, 0, -0.3], [RAMAL]: [8.6, 5.6, RAMAL, 0.1] }

export function ruangNeraca(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [neraca, ramal, alas] = [buatNeraca(), buatAdegan('coulomb'), alasRak()]
  ramal.grup.position.x = RAMAL
  const keping = BOLA.map((b, i) => ({ m: bungkus(buatBola(b.q)), rumah: RAK[i] }))
  grup.add(neraca.grup, ramal.grup, alas, ...keping.map((k) => k.m))
  const panggung = buatPanggung(alat, KOTAK, MEJA)
  let [n, r, tujuR, diam] = [0, NERACA.jauh as number, NERACA.jauh as number, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let pegang: number | null = null
  /** Bola yang baru dipasang: gayanya diperlihatkan dulu, juga kalau bolanya belum tepat. */
  let coba: { k: number; sisa: number } | null = null
  let [mulai, oto, lewat, pas] = [true, false, false, false]
  const seret = buatSeret(alat, keping, 0.75, () => (coba ? [] : [{ id: 0, di: TIANG }]), (k) => {
    coba = { k, sisa: 2.4 }
    alat.tindak(BOLA[k].aksi)
  })
  const memasang = () => langkah === 'pasang' && !coba && !tunggu
  const menggeser = () => langkah === 'jarak' && !coba && !tunggu && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('neraca'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 2 ? UBAH_GAYA.length : ke === 2 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      n = ke > 0 ? 2 : sudah
      if ((l?.id ?? 'usai') === langkah) return
      if (langkah === 'jarak') tunggu = 1.8
      langkah = l?.id ?? 'usai'
      if (ke > 1) tujuR = NERACA.dekat
      if (mulai) r = tujuR
      panggung.ke(ke > 1 ? RAMAL : MEJA)
      ;[pegang, oto, mulai] = [null, false, false]
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.8) >= 1) jawab = null
      if (coba && (coba.sisa -= nyata) <= 0) {
        seret.kembali(coba.k, true)
        coba = null
      }
      panggung.detak(nyata, !jawab && !tunggu)

      if (menggeser()) {
        if ((oto || dorong > 0) && pegang === null) tujuR = tujuR > NERACA.dekat ? Math.max(NERACA.dekat, tujuR - nyata * 9) : Math.min(NERACA.dekat, tujuR + nyata * 9)
        pas = tujuR >= NERACA.dari && tujuR <= NERACA.sampai
        diam = pas ? diam + nyata : Math.max(0, diam - nyata * 2)
        if (r < NERACA.dari - 1 && !pas && !lewat) {
          lewat = true
          alat.tindak('lewat')
        } else if (r > NERACA.dari) lewat = false
        if (diam > 1.1) alat.tindak('jarak')
      }
      // Di dekat sasarannya, bolanya ikut merapat ke 20 cm. Jari dan tangan tidak perlu seteliti mistar.
      const ke = pas && langkah === 'jarak' ? NERACA.dekat : tujuR
      r = alat.still ? ke : damp(r, ke, 14, nyata)
      neraca.grup.visible = alas.visible = panggung.tampak(MEJA)
      const memilih = langkah === 'pasang' || !!coba
      alas.visible &&= memilih
      if (memilih) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = neraca.grup.visible && memilih && !seret.isi[i].habis))
      const q2 = coba ? BOLA[coba.k].q : memilih ? null : NERACA.q
      let F = 0
      if (neraca.grup.visible) {
        F = neraca.detak(q2, r, alat.still ? 0 : waktu)
        neraca.tanda.visible = !memilih
        neraca.grup.position.x = goyang && !alat.still && langkah === 'pasang' ? Math.sin(goyang * 26) * goyang * 0.06 : 0
      }

      ramal.grup.visible = panggung.tampak(RAMAL)
      if (ramal.grup.visible) {
        const { dari, ke } = UBAH_GAYA[jawab ? jawab.ke : Math.min(hitung, UBAH_GAYA.length - 1)]
        const u = jawab ? lunak(clamp(jawab.u * 1.9 - 0.15, 0, 1)) : hitung >= UBAH_GAYA.length ? 1 : 0
        taruhAdegan(alat, ramal, { q1: lerp(dari[0], ke[0], u), q2: lerp(dari[1], ke[1], u), r: lerp(dari[2], ke[2], u) }, nyata, waktu)
        ramal.grup.position.x = RAMAL + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      if (panggung.bergeser()) ruang.label = []
      else if (panggung.kini === RAMAL) ruang.label = geserLabel(ramal.label, RAMAL)
      else {
        ruang.label = neraca.label(F, q2, r)
        if (memilih) ruang.label.push(...NAMA_RAK, ...(memasang() ? [{ teks: seret.pegang ? 'Lepaskan di sini' : 'Tiang kosong', di: TIANG.clone(), ke: [0, -70] as [number, number] }] : []))
      }
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu) return null
        // Memilih bolanya adalah tugas siswa, jadi yang ditandai tiangnya.
        if (memasang()) return seret.pegang ? seret.bidik() : { di: TIANG, r: 1, kena: false }
        return menggeser() ? { di: v3(letak(r), YB, 0.3), r: 0.85, kena: pegang !== null } : null
      },
      tekan(p) {
        if (memasang()) seret.tekan(p)
        else if (menggeser()) ((oto = false), (pegang = alat.keBidang(p).x - letak(r)))
      },
      gerak(p) {
        seret.gerak(p)
        if (pegang !== null && menggeser()) tujuR = clamp(cm(alat.keBidang(p).x - pegang), NERACA.rapat, NERACA.jauh + 3)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        pegang = null
      },
      alirkan() {},
      bantu(aksi) {
        if (memasang()) {
          const i = BOLA.findIndex((b) => b.aksi === aksi)
          seret.bantu(i < 0 ? BOLA.findIndex((b) => b.aksi === (n ? 'minus2' : 'plus4')) : i)
        } else oto = menggeser()
      },
      maju: () => clamp((NERACA.jauh - r) / (NERACA.jauh - NERACA.sampai), 0, 1) * 0.5 * Number(r >= NERACA.dari) + clamp(diam / 1.1, 0, 1) * 0.5,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || !!coba || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.1, 3]
/** Gerakan jawaban, dan soal yang memperagakan artinya. */
const ARTI: Record<string, number> = { dua: 0, telapak: 2, tunjuk: 4 }
export function latihanNeraca(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [neraca, ramal, alas] = [buatNeraca(), buatAdegan('coulomb'), alasRak()]
  neraca.tanda.visible = false
  let [tempuh, terisi] = [0, false]
  const keping = bungkus(buatBola(1))
  const seret = buatSeret(alat, [{ m: keping, rumah: RAK[1] }], 0.75, () => [{ id: 0, di: TIANG }], () => {
    terisi = true
    latihan.beres()
  })
  const geser = buatAyunan(alat, 'x', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  const r = () => 31 + geser.kini / S
  grup.add(neraca.grup, ramal.grup, alas, keping)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.4, 9.3, 0, -0.3],
    ganti() {
      ;[tempuh, terisi] = [0, false]
      seret.ulang()
      geser.lepas()
    },
    detak(p, u, nyata, waktu) {
      const meja = p === 'cubit' || p === 'kepal'
      neraca.grup.visible = meja
      ramal.grup.visible = !meja && p !== 'jempol'
      alas.visible = p === 'cubit'
      keping.visible = p === 'cubit' && !terisi
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        const F = neraca.detak(terisi ? 1 : null, NERACA.jauh, alat.still ? 0 : waktu)
        return [...neraca.label(F, terisi ? 1 : null, NERACA.jauh), ...(terisi ? [] : [{ teks: 'Tiang kosong', di: TIANG.clone(), ke: [0, -70] as [number, number] }])]
      }
      if (p === 'kepal') return neraca.label(neraca.detak(NERACA.q, r(), alat.still ? 0 : waktu), NERACA.q, r())
      if (!ramal.grup.visible) return []
      const { dari, ke } = UBAH_GAYA[ARTI[p] ?? 0]
      taruhAdegan(alat, ramal, { q1: lerp(dari[0], ke[0], u), q2: lerp(dari[1], ke[1], u), r: lerp(dari[2], ke[2], u) }, nyata, waktu)
      return ramal.label
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: v3(letak(r()), YB, 0.3), r: 0.85, kena: geser.dipegang }),
        tekan: geser.tekan,
        gerak: geser.gerak,
        lepas: geser.lepas,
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
