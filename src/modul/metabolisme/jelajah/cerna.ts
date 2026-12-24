import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatAdegan } from '../adegan.ts'
import { buatEnzim, buatGulaGanda } from '../benda.ts'
import { pengaruhSuhu } from '../hitung.ts'
import { ENZIM_MEJA, HAMBAT, SUBSTRAT, SUHU, ruangIsi, type Substrat } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils

// ================================================================ Substrat dan enzimnya
/** Molekul makanan yang bisa terbelah. Lebarnya sama, bentuk bawahnya yang berbeda. */
function buatSubstrat(s: Substrat) {
  const grup = new THREE.Group()
  if (s === 'pati') {
    const g = buatGulaGanda()
    grup.add(g.grup)
    return { grup, belah: (u: number) => (g.belah(u * 0.55), g.sisi.forEach((x, i) => (x.position.y = u * (1.5 + i * 0.2)))) }
  }
  const potong = s === 'protein'
    ? [
        gambar([[bola(0.35, -0.6, 0.04), '#ef5b8c'], [bola(0.35, 0, -0.04), '#58bfc9']]),
        gambar([[bola(0.35, 0.6, 0.04), '#f1a33c']]),
      ]
    : [
        gambar([[new THREE.CapsuleGeometry(0.21, 0.92, 6, 14).rotateZ(Math.PI / 2).translate(0, 0.14, 0), '#ff8a5c']]),
        gambar([-0.38, 0, 0.38].map((x): Bagian => [pipa([v3(x, 0), v3(x + 0.07, -0.3), v3(x - 0.05, -0.6), v3(x + 0.04, -0.95)], 0.13, 18, 10), '#ffd98a'])),
      ]
  grup.add(...potong)
  return {
    grup,
    belah(u: number) {
      potong[0].position.set(s === 'protein' ? -u * 0.7 : 0, u * 1.5, 0)
      potong[1].position.set(s === 'protein' ? u * 0.8 : u * 1.5, s === 'protein' ? u * 1.7 : u * 1.75, u * 0.2)
      potong[1].rotation.z = s === 'protein' ? 0 : u * 1.2
    },
  }
}
const RUPA: Record<Substrat, Parameters<typeof buatEnzim>> = { protein: ['#58bfc9', '#3b99a6', 'manik'], lemak: ['#8fcf6a', '#67a848', 'sisir'], pati: ['#9b83ee', '#7c63d6', 'cincin'] }

/** Rantai pati yang masuk dari atas. Tiap potongan, dua gula di ujungnya lepas sebagai maltosa. */
function buatPati() {
  const grup = new THREE.Group()
  const jalur = new THREE.CatmullRomCurve3([v3(0.5, 0), v3(-0.5, 0), v3(-0.62, 1.02), v3(-0.1, 1.85), v3(0.85, 2.15), v3(1.8, 2.3), v3(2.75, 2.2), v3(3.7, 2.3), v3(4.7, 2.2)], false, 'centripetal')
  const pasang = Array.from({ length: 4 }, () => {
    const g = buatGulaGanda()
    grup.add(g.grup)
    return g
  })
  const sambung = [0, 1, 2].map(() => {
    const m = gambar([[bola(0.13), MERAH]])
    grup.add(m)
    return m
  })
  const [a, b] = [v3(0, 0), v3(0, 0)]
  const di = (n: number, p: THREE.Vector3) => (n < 0 ? p.set(0.5 - n, 0, 0) : jalur.getPoint(clamp(n / 8, 0, 1), p))
  return {
    grup,
    /** Gula paling belakang di rantainya. */
    ekor: pasang[3].sisi[1].position,
    /** `n`: banyaknya potongan yang sudah lepas, termasuk pecahannya. */
    detak(n: number, waktu: number) {
      const penuh = Math.floor(n)
      const u = n - penuh
      // Setelah ikatannya putus, sisa rantainya maju dua gula.
      const maju = penuh * 2 + lunak(clamp(u * 2.2 - 1.2, 0, 1)) * 2
      const ujung: THREE.Vector3[][] = []
      pasang.forEach((g, k) => {
        const lepas = k < penuh ? 1 : k === penuh ? lunak(clamp(u * 2 - 0.8, 0, 1)) : 0
        g.grup.position.set(0, 0, 0)
        g.grup.visible = true
        if (lepas > 0) {
          // Maltosa yang sudah jadi berbaris di sisi kiri.
          g.sisi.forEach((x, i) => x.position.set(lerp(i ? -0.5 : 0.5, -2.75 + (i ? -0.42 : 0.42), lepas), lerp(0, 2.5 - k * 1.05, lepas) + Math.sin(lepas * Math.PI) * 0.7 + Math.sin(waktu * 1.5 + k) * 0.04 * lepas, 0.1))
        } else g.sisi.forEach((x, i) => x.position.copy(di(k * 2 + i - maju, i ? b : a)))
        ujung.push(g.sisi.map((x) => x.position))
        const tali = g.grup.children[2]
        tali.visible = true
        tali.position.addVectors(ujung[k][0], ujung[k][1]).multiplyScalar(0.5)
      })
      sambung.forEach((m, k) => {
        m.visible = n < k + 0.42
        m.position.addVectors(ujung[k][1], ujung[k + 1][0]).multiplyScalar(0.5)
      })
    },
  }
}

// ================================================================ Termometer
const [Y_BAWAH, TINGGI, X_TERMO] = [-2.35, 4.7, 2.75]
const ySuhu = (c: number) => Y_BAWAH + ((c - SUHU.min) / (SUHU.maks - SUHU.min)) * TINGGI
/** Tempat enzim yang bekerja, di kiri termometernya. */
const X_KERJA = -0.6
const suhuY = (y: number) => clamp(SUHU.min + ((y - Y_BAWAH) / TINGGI) * (SUHU.maks - SUHU.min), SUHU.min, SUHU.maks)
function buatTermometer() {
  const grup = new THREE.Group()
  grup.add(
    gambar([
      [new THREE.CapsuleGeometry(0.34, TINGGI + 0.4, 8, 20).translate(X_TERMO, Y_BAWAH + TINGGI / 2, -0.35), '#fffcf4'],
      [bola(0.56, X_TERMO, Y_BAWAH - 0.55, -0.1), '#ee4a34'],
      ...Array.from({ length: 7 }, (_, i): Bagian => [new RoundedBoxGeometry(i % 2 ? 0.18 : 0.3, 0.05, 0.06, 1, 0.02).translate(X_TERMO + 0.52, ySuhu(5 + i * 10), 0), '#5d6885']),
    ]),
  )
  const isi = gambar([[cakram(0.15, 1).translate(0, 0.5, 0), '#ee4a34']])
  isi.position.set(X_TERMO, Y_BAWAH - 0.4, 0.05)
  const kenop = gambar([[cakram(0.42, 0.3).rotateX(Math.PI / 2), KUNING], [new RoundedBoxGeometry(0.42, 0.07, 0.08, 2, 0.03).translate(0, 0.08, 0.18), '#d99a10'], [new RoundedBoxGeometry(0.42, 0.07, 0.08, 2, 0.03).translate(0, -0.08, 0.18), '#d99a10']])
  grup.add(isi, kenop)
  return {
    grup,
    kenop: kenop.position,
    atur(c: number) {
      kenop.position.set(X_TERMO, ySuhu(c), 0.45)
      isi.scale.y = Math.max(0.05, ySuhu(c) - isi.position.y)
    },
  }
}
/** Amilase yang terus bekerja. Lajunya mengikuti suhu. */
function buatPekerja() {
  const grup = new THREE.Group()
  const enzim = buatEnzim()
  const gula = [buatGulaGanda(), buatGulaGanda()]
  grup.add(enzim.grup, ...gula.map((g) => g.grup))
  let fase = 0
  return {
    grup,
    detak(c: number, rusak: number, nyata: number, waktu: number) {
      fase += nyata * pengaruhSuhu(c) * 1.5 * (rusak > 0.05 ? 0 : 1)
      const u = fase % 1
      enzim.bentuk(rusak > 0.05 ? 0 : lunak(clamp((u - 0.25) * 6, 0, 1)) * (1 - lunak(clamp((u - 0.6) * 6, 0, 1))), rusak, 0, waktu)
      gula.forEach((g, i) => {
        // Yang satu masuk, yang lain sudah terpotong dan melayang pergi.
        const w = i ? 1 + u : u
        const masuk = lunak(clamp(w * 4, 0, 1))
        const pergi = lunak(clamp((w - 0.55) / 1.15, 0, 1))
        g.belah(w > 0.45 ? 0.08 + pergi * 1.1 : 0)
        g.sisi.forEach((x) => (x.position.y = pergi * 2.6))
        g.grup.position.set(0, lerp(2.7, 0, masuk) + (rusak > 0.05 ? 1.4 : 0), 0.05)
        g.grup.scale.setScalar(Math.max(0.01, Math.min(1, w * 8) * (1 - lunak(clamp(pergi * 2.2 - 1.2, 0, 1)))))
      })
    },
  }
}

// ================================================================ Ruangnya
const [MEJA, SUHUAN, HAMBATAN] = [0, 22, 44]
const Y_RAK = -3.25
const KOTAK: Record<number, Kotak> = { [MEJA]: [7.2, 7.6, 0, -0.75], [SUHUAN]: [8, 7, SUHUAN + 0.55, -0.15], [HAMBATAN]: [6.8, 6.2, HAMBATAN, 0.15] }
const POTONG: Kotak = [8.4, 6.6, 0.3, 0.45]
const LUBANG = v3(0, 0.02, 0.3)
const X_RAK = [-2.3, 0, 2.3]

function buatRak(alat: Alat, isi: readonly Substrat[], x: readonly number[], pasang: (i: number) => void) {
  const benda = isi.map((s) => buatSubstrat(s))
  const keping = benda.map((b, i) => ({ m: b.grup, rumah: v3(x[i], Y_RAK, 0.3) }))
  return { keping, seret: buatSeret(alat, keping, 0.7, () => [{ id: 0, di: LUBANG }], pasang) }
}

export function ruangCerna(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const enzim = ENZIM_MEJA.map((e) => {
    const isi = buatEnzim(...RUPA[e.cocok])
    const nama = cetak(e.nama, 0.36, '#ffffff')
    nama.position.set(0.05, -1.62, 0.52)
    isi.grup.add(nama)
    const makan = buatSubstrat(e.cocok)
    isi.grup.add(makan.grup)
    grup.add(isi.grup)
    return { ...isi, makan }
  })
  const urut = SUBSTRAT.map((s) => s.aksi)
  let ditolak = -1
  const { keping, seret } = buatRak(alat, urut, X_RAK, (i) => {
    const lama = n
    ditolak = i
    alat.tindak(urut[i])
    seret.kembali(i, n !== lama)
  })
  const [pati, termo, pekerja, hambat] = [buatPati(), buatTermometer(), buatPekerja(), buatAdegan('enzim')]
  termo.grup.position.x = SUHUAN
  pekerja.grup.position.x = SUHUAN + X_KERJA
  hambat.grup.position.x = HAMBATAN
  grup.add(pati.grup, termo.grup, pekerja.grup, hambat.grup, ...keping.map((k) => k.m))

  let [n, belah, potong, potongTuju, u, c, diam, rusak, panas] = [0, 0, 0, 0, 0, SUHU.awal as number, 0, 0, 0]
  let [tunggu, goyang, dorong, hitung] = [0, 0, 0, 0]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  let pegang: number | null = null
  const panggung = buatPanggung(alat, KOTAK, MEJA)
  const memilih = () => langkah === 'cocok' && !tunggu
  const mengatur = () => langkah === 'suhu' && !tunggu && !panas && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('cerna'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? HAMBAT.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      const baru = ke > 0 ? ENZIM_MEJA.length : sudah
      if (baru > n && !mulai) {
        belah = 0
        tunggu = 2
      }
      n = baru
      potongTuju = ke > 1 ? 3 : ke === 1 ? sudah : 0
      u = 0
      if (l?.id === langkah) return
      if (!mulai) tunggu = Math.max(tunggu, { potong: 1.1, suhu: 1.2 }[langkah] ?? 0)
      langkah = l?.id ?? ''
      if (mulai) potong = potongTuju
      KOTAK[MEJA] = ke === 1 ? POTONG : [7.2, 7.6, 0, -0.75]
      panggung.ke(ke > 2 ? HAMBATAN : ke > 1 ? SUHUAN : MEJA)
      pegang = null
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.6) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))

      const lihat = panggung.tampak(MEJA)
      // Selama menunggu, enzim yang baru diberi makan masih di meja dan sedang bekerja.
      const bekerja = langkah === 'cocok' || (langkah === 'potong' && tunggu > 0 && belah < 1 && potong === 0)
      const nomor = bekerja ? clamp(tunggu > 0 && n > 0 ? n - 1 : n, 0, ENZIM_MEJA.length - 1) : ENZIM_MEJA.length - 1
      if (tunggu > 0) belah = Math.min(1, belah + nyata / 1.9)
      const isi = bekerja && tunggu > 0 && n > 0
      enzim.forEach((e, i) => {
        e.grup.visible = lihat && i === nomor
        if (!e.grup.visible) return
        const peluk = isi ? lunak(clamp(belah * 5, 0, 1)) * (1 - lunak(clamp(belah * 5 - 2.6, 0, 1))) : langkah === 'potong' ? lunak(clamp((potong % 1) * 3.2, 0, 1)) * (1 - lunak(clamp((potong % 1) * 3.4 - 1.7, 0, 1))) : 0
        e.bentuk(peluk, 0, 0, waktu)
        e.grup.position.x = goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.08 : 0
        e.makan.grup.visible = isi
        e.makan.belah(lunak(clamp(belah * 1.9 - 0.75, 0, 1)))
        e.makan.grup.scale.setScalar(Math.max(0.01, 1 - lunak(clamp(belah * 6 - 5, 0, 1))))
      })
      const tuju = Math.min(3, potongTuju + (langkah === 'potong' ? u * 0.98 : 0))
      potong = alat.still ? tuju : damp(potong, tuju, 9, nyata)
      if (tuju - potong < 0.004) potong = tuju
      pati.grup.visible = lihat && !bekerja
      if (pati.grup.visible) pati.detak(potong, waktu)
      if (memilih()) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => {
        m.visible = memilih() && !seret.isi[i].habis
        if (goyang && i === ditolak && !alat.still) m.position.x += Math.sin(goyang * 26) * goyang * 0.05
      })

      if (mengatur()) {
        if ((oto || dorong > 0) && pegang === null) c = c < 37 ? Math.min(37, c + nyata * 14) : Math.max(37, c - nyata * 14)
        const pas = c >= SUHU.dari && c <= SUHU.sampai
        diam = pas ? diam + nyata : Math.max(0, diam - nyata * 2)
        if (c > SUHU.rusak) {
          panas = 2.6
          pegang = null
          alat.tindak('panas')
        } else if (diam > 1.6) alat.tindak('suhu')
      }
      if (panas > 0 && (panas -= nyata) <= 0) [panas, c, diam, rusak] = [0, SUHU.awal, 0, 0]
      rusak = panas > 0.35 ? kejar(rusak, 1, 5) : 0
      const lihatSuhu = panggung.tampak(SUHUAN)
      termo.grup.visible = pekerja.grup.visible = lihatSuhu
      if (lihatSuhu) {
        termo.atur(c)
        pekerja.detak(c, rusak, nyata, alat.still ? 0 : waktu)
        // Enzim pengganti datang dari bawah.
        pekerja.grup.position.y = panas > 0 && panas < 0.35 ? -panas * 9 : 0
      }

      hambat.grup.visible = panggung.tampak(HAMBATAN)
      if (hambat.grup.visible) {
        const x = jawab ? HAMBAT[jawab.ke].aksi : ''
        taruhAdegan(alat, hambat, { t: jawab ? Math.min(1, jawab.u * 1.6) * 1.7 : 0, keadaan: x === 'saing' ? 'saing' : x ? 'alosterik' : 'normal' }, nyata, waktu)
        hambat.grup.position.x = HAMBATAN + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === HAMBATAN) label.push(...hambat.label.map((l) => ({ ...l, di: l.di.clone().add(hambat.grup.position) })))
      else if (panggung.kini === SUHUAN) {
        const cepat = pengaruhSuhu(c)
        label.push({ teks: `${Math.round(c)} °C`, di: termo.kenop.clone().setX(SUHUAN + X_TERMO - 0.35), ke: [-66, 0] })
        label.push({ teks: panas > 0.35 ? 'Bentuknya rusak' : panas ? 'Enzim baru' : cepat > 0.85 ? 'Paling cepat' : cepat > 0.45 ? 'Mulai cepat' : c > 40 ? 'Mulai melambat' : 'Lambat', di: v3(SUHUAN + X_KERJA, -2.85, 0.4), ke: [0, 0], jenis: 'judul' })
      } else if (langkah === 'potong' && !bekerja) label.push(...(potong < 2.4 ? [{ teks: 'Rantai pati', di: pati.ekor.clone(), ke: [30, 48] as [number, number] }] : []), ...(potong > 0.6 ? [{ teks: 'Maltosa', di: v3(-2.75, 2.6, 0.2), ke: [0, -44] as [number, number] }] : []))
      else if (memilih()) {
        if (seret.pegang) label.push({ teks: 'Lepaskan di sini', di: LUBANG.clone(), ke: [0, -110] })
        else label.push({ teks: 'Sisi aktif', di: v3(0, -0.2, 0.4), ke: [-20, -104] }, ...SUBSTRAT.map((s, i): Label => ({ teks: s.nama, di: v3(X_RAK[i], Y_RAK - 0.95), ke: [0, 0], jenis: 'judul' })))
      } else if (isi && belah > 0.55 && belah < 0.9) label.push({ teks: 'Terpotong', di: v3(0, 1.5, 0.4), ke: [70, -30] })
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab) return null
        // Lingkarannya menandai sisi aktifnya. Memilih substrat adalah tugas siswa.
        if (memilih()) return seret.pegang ? seret.bidik() : { di: LUBANG, r: 0.8, kena: false }
        return mengatur() ? { di: termo.kenop.clone().setX(SUHUAN + X_TERMO), r: 0.6, kena: pegang !== null } : null
      },
      tekan(p) {
        if (memilih()) seret.tekan(p)
        else if (mengatur()) ((oto = false), (pegang = alat.keBidang(p).y - ySuhu(c)))
      },
      gerak(p) {
        seret.gerak(p)
        if (pegang !== null && mengatur()) c = suhuY(alat.keBidang(p).y - pegang)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        pegang = null
      },
      alirkan: (baru) => void (langkah === 'potong' && (u = baru)),
      bantu(aksi) {
        if (memilih()) seret.bantu(Math.max(0, urut.indexOf(aksi as Substrat)))
        else oto = mengatur()
      },
      maju: () => clamp((c - SUHU.awal) / (SUHU.dari - SUHU.awal), 0, 1) * 0.5 * Number(c <= SUHU.sampai) + clamp(diam / 1.6, 0, 1) * 0.5,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panas > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.7, 4]
export function latihanCerna(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const enzim = buatEnzim(...RUPA.pati)
  const [termo, pekerja, hambat] = [buatTermometer(), buatPekerja(), buatAdegan('enzim')]
  let [tempuh, terisi] = [0, false]
  const kenop = buatAyunan(alat, 'y', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  const { keping, seret } = buatRak(alat, ['pati'], [0], () => {
    terisi = true
    latihan.beres()
  })
  const duduk = buatSubstrat('pati')
  pekerja.grup.position.x = X_KERJA
  grup.add(enzim.grup, termo.grup, pekerja.grup, hambat.grup, keping[0].m, duduk.grup)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [8, 7.8, 0, -0.6],
    ganti() {
      ;[tempuh, terisi] = [0, false]
      seret.ulang()
      kenop.lepas()
    },
    detak(p, u, nyata, waktu) {
      const [suhu, soal] = [p === 'telapak', p === 'tunjuk' || p === 'dua']
      termo.grup.visible = pekerja.grup.visible = suhu
      hambat.grup.visible = soal
      enzim.grup.visible = !suhu && !soal
      keping[0].m.visible = p === 'cubit' && !seret.isi[0].habis
      duduk.grup.visible = enzim.grup.visible && (p !== 'cubit' || terisi)
      if (suhu) {
        // Selama latihan, suhunya dijaga di bawah batas rusak.
        const c = 24 + (kenop.kini / LUAS) * 16
        termo.atur(c)
        pekerja.detak(c, 0, nyata, alat.still ? 0 : waktu)
        return [{ teks: `${Math.round(c)} °C`, di: termo.kenop.clone().setX(X_TERMO - 0.35), ke: [-66, 0] }]
      }
      if (soal) {
        taruhAdegan(alat, hambat, { t: u * 1.4, keadaan: u < 0.05 ? 'normal' : p === 'tunjuk' ? 'saing' : 'alosterik' }, nyata, waktu)
        return hambat.label
      }
      if (p === 'cubit') seret.detak(nyata, waktu)
      const peluk = p === 'kepal' ? lunak(u) : terisi ? 1 : 0
      enzim.bentuk(peluk, 0, 0, waktu)
      duduk.belah(p === 'kepal' ? lunak(clamp(u * 2.5 - 1.5, 0, 1)) * 0.3 : 0)
      return p === 'cubit' ? [{ teks: 'Sisi aktif', di: v3(0, -0.2, 0.4), ke: [-20, -104] }] : p === 'kepal' ? [{ teks: 'Amilase', di: v3(1.1, -1.5, 0.4), ke: [50, 54] }] : []
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      telapak: {
        bidik: () => ({ di: termo.kenop, r: 0.6, kena: kenop.dipegang }),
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
