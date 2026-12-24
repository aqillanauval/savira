import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { TINTA, bola, cakram, gambar, pipa, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatAdegan } from '../adegan.ts'
import { balok, buatApi, buatGas, buatSilinder, buatTermo, suhuPartikel } from '../benda.ts'
import { mampat } from '../hitung.ts'
import { KOREK, PINTU_KALOR, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
/** Tinggi ruang udaranya: penuh, dan saat tertekan habis. */
const [PENUH, DASAR] = [3.6, -3.1]
const HABIS = PENUH / KOREK.rasio
/** Piston dikeluarkan dari tabungnya selama kawulnya dipasang. */
const ANGKAT = 1.25
const X_TERMO = 2.9
const celsius = (T: number) => T - 273

const KAYU = ['#c98a4b', '#a9683a']
/** Seberkas serat kering. */
function buatKawul() {
  const m = gambar(Array.from({ length: 11 }, (_, i): Bagian => {
    const a = (i / 11) * Math.PI * 2
    return [pipa([v3(Math.cos(a) * 0.3, -0.12, Math.sin(a) * 0.3), v3(Math.cos(a + 1) * 0.16, 0.14 + (i % 3) * 0.05, Math.sin(a + 1) * 0.16), v3(Math.cos(a + 2.6) * 0.32, 0.02, Math.sin(a + 2.6) * 0.32)], 0.055, 14, 6), i % 2 ? '#f0d08a' : '#dcb15f']
  }))
  return m
}

/** Tabung, piston panjang bergagang, dan termometernya. */
function buatKorek(alat: Alat) {
  const grup = new THREE.Group()
  const sil = buatSilinder(0.86, PENUH + 0.3, 0.1)
  sil.grup.position.y = DASAR
  sil.piston.visible = false
  const piston = new THREE.Group()
  piston.add(
    gambar([
      [cakram(0.83, 0.3).translate(0, 0.17, 0), KAYU[1]], [new THREE.TorusGeometry(0.82, 0.05, 8, 40).rotateX(Math.PI / 2).translate(0, 0.17, 0), TINTA],
      [cakram(0.3, 3.4).translate(0, 1.9, 0), KAYU[0]], [cakram(0.36, 2.5).rotateZ(Math.PI / 2).translate(0, 3.6, 0), KAYU[1]], ...[-1.2, 1.2].map((x): Bagian => [bola(0.4, x, 3.6, 0), KAYU[0]]),
    ]),
  )
  const kawul = buatKawul()
  kawul.scale.setScalar(0.8)
  kawul.position.y = -0.1
  const bara = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshBasicMaterial({ color: '#ff6a2b' }))
  bara.scale.set(1, 0.55, 1)
  bara.position.y = -0.1
  piston.add(kawul, bara)
  const gas = buatGas(40, undefined, 0.12)
  sil.grup.add(gas.mesh)
  const termo = buatTermo(4.4, 0, 400, 100)
  termo.grup.position.set(X_TERMO, DASAR + 0.4, 0)
  const garis = gambar([[balok(0.95, 0.09, 0.14, 0.1, termo.y(celsius(KOREK.nyala)), 0.1, 0.04), '#ea4335']])
  termo.grup.add(garis)
  const api = buatApi(0.3, 3)
  api.grup.scale.setScalar(0.7)
  grup.add(sil.grup, piston, termo.grup, api.grup, gambar([[balok(7.4, 0.36, 2.4, 0.4, DASAR - 0.44, 0, 0.12), '#e2a55c']]))
  return {
    grup,
    piston,
    ujung: v3(0, DASAR + PENUH + ANGKAT - 0.1, 0.5),
    gagang: (h: number) => v3(0, DASAR + h + 3.6, 0.4),
    garisNyala: v3(X_TERMO + 0.6, DASAR + 0.4 + termo.y(celsius(KOREK.nyala)), 0.1),
    /** `h`: tinggi udaranya. `ada`: kawulnya sudah terpasang. `nyala` 0 sampai 1. */
    detak(h: number, T: number, ada: boolean, nyala: number, nyata: number, waktu: number) {
      piston.position.y = DASAR + h
      kawul.visible = ada
      bara.visible = nyala > 0
      bara.scale.setScalar(Math.max(0.01, nyala * (1 + 0.08 * Math.sin(waktu * 9))))
      gas.jalan(alat.still ? 0 : nyata, 1.5 * Math.sqrt(T / 300), sil.wadah(Math.min(h, PENUH) - (ada ? 0.12 : 0)))
      gas.warnai((i) => suhuPartikel(T, gas.isi[i].laju))
      termo.baca(celsius(T))
      api.grup.position.set(0, DASAR + h - 0.5, 0.75)
      api.nyala(nyala * 0.75, waktu)
    },
  }
}

/** Sarang rumput kering yang ditiup sampai menyala. */
function buatSarang() {
  const grup = new THREE.Group()
  const rumput = gambar(Array.from({ length: 46 }, (_, i): Bagian => {
    const a = i * 2.4
    const r = 1.1 + ((i * 7) % 10) * 0.075
    const y = -1.7 + ((i * 3) % 7) * 0.13
    return [pipa([v3(Math.cos(a) * r, y, Math.sin(a) * r * 0.8), v3(Math.cos(a + 0.7) * (r + 0.2), y + 0.24, Math.sin(a + 0.7) * r * 0.85), v3(Math.cos(a + 1.4) * r, y + 0.05, Math.sin(a + 1.4) * r * 0.8)], 0.075, 14, 6), ['#f0d08a', '#dcb15f', '#e8c274'][i % 3]]
  }))
  const kawul = buatKawul()
  kawul.scale.setScalar(1.5)
  kawul.position.set(0, -1.25, 0.6)
  const bara = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 14).scale(1, 0.6, 1), new THREE.MeshBasicMaterial({ color: '#ff6a2b' }))
  bara.position.set(0, -1.15, 0.75)
  const api = buatApi(0.9, 3)
  api.grup.position.set(0, -1.25, 0.9)
  // Angin dari telapak: garis yang mengalir dari kanan.
  const angin = Array.from({ length: 4 }, (_, i) => {
    const m = gambar([[pipa([v3(0, 0), v3(0.5, 0.12), v3(1, 0), v3(1.5, 0.1)], 0.06, 20, 6), '#ffffff']])
    m.userData = { y: -1.6 + i * 0.5, f: i * 0.27 }
    grup.add(m)
    return m
  })
  const batu = gambar(Array.from({ length: 9 }, (_, i): Bagian => {
    const a = (i / 9) * Math.PI * 2
    return [bola(0.46, Math.cos(a) * 2.5, -2.1, Math.sin(a) * 1.6, 1.1, 0.75, 1), i % 2 ? '#9aa5bd' : '#b4bdd1']
  }))
  grup.add(rumput, kawul, bara, api.grup, batu)
  return {
    grup,
    detak(u: number, waktu: number) {
      const denyut = 1 + 0.08 * Math.sin(waktu * 8)
      bara.scale.setScalar((0.75 + u * 0.7) * denyut)
      api.nyala(lunak(clamp(u * 1.35 - 0.3, 0, 1)) * 2.7, waktu)
      angin.forEach((m) => {
        const f = (waktu * 0.9 + m.userData.f) % 1
        m.visible = u > 0.02 && u < 0.99
        m.position.set(lerp(3.6, 0.6, f), m.userData.y, 1.1)
        m.scale.setScalar(Math.max(0.01, Math.sin(f * Math.PI)))
      })
    },
  }
}

/** Tulisan besar di atas panggung soal. */
const papanNama = (teks: string, w: number) => {
  const g = new THREE.Group()
  const t = cetak(teks, 0.34)
  t.position.z = 0.1
  g.add(gambar([[balok(w, 0.66, 0.14, 0, 0, 0, 0.1), '#fffcf4']]), t)
  return g
}

const [TABUNG, SARANG, BEDA] = [0, 20, 40]
const KOTAK: Record<number, Kotak> = { [TABUNG]: [8.4, 9.9, 0.1, 0.8], [SARANG]: [7.4, 6.6, SARANG, -0.2], [BEDA]: [8.7, 6.6, BEDA, -0.1] }
const RUMAH = v3(-2.6, DASAR + 0.1, 0.6)

export function ruangKorek(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [korek, sarang, beda] = [buatKorek(alat), buatSarang(), buatAdegan('proses')]
  sarang.grup.position.x = SARANG
  beda.grup.position.x = BEDA
  const tanya = papanNama('Kalornya sempat lewat?', 5.4)
  tanya.position.set(BEDA, 3.35, 0)
  const lepas = bungkus(buatKawul())
  const seret = buatSeret(alat, [{ m: lepas, rumah: RUMAH }], 0.6, () => [{ id: 0, di: korek.ujung }], () => {
    alat.tindak('kawul')
  })
  grup.add(korek.grup, sarang.grup, beda.grup, tanya, lepas)
  const panggung = buatPanggung(alat, KOTAK, TABUNG)
  let [h, tujuH, T, nyala, u, uKini] = [PENUH + ANGKAT, PENUH + ANGKAT, KOREK.awal as number, 0, 0, 0]
  let [tunggu, goyang, hitung, bocor] = [0, 0, 0, 0.85]
  let langkah = ''
  let jawab: { u: number; ke: number } | null = null
  let pegang: number | null = null
  /** Hantaman otomatis untuk tombol dan spasi, dan jeda supaya pesan "terlalu pelan" tidak berulang. */
  let [oto, sudahPelan, mulai] = [false, false, true]
  const menekan = () => langkah === 'hantam' && !tunggu && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('korek'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 3 ? PINTU_KALOR.length : ke === 3 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      u = 0
      if (l?.id === langkah) return
      if (!mulai) tunggu = { kawul: 1.1, hantam: 2.2, bara: 1.6 }[langkah] ?? 0
      if (langkah !== 'bara') uKini = 0
      langkah = l?.id ?? ''
      if (ke > 0 && ke < 2) tujuH = PENUH
      if (mulai && ke > 0) h = tujuH
      if (ke > 1) nyala = 1
      panggung.ke(ke > 2 ? BEDA : ke > 1 ? SARANG : TABUNG)
      ;[pegang, oto, mulai] = [null, false, false]
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang] = [tunggu - nyata, goyang - nyata * 2].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 3) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)

      korek.grup.visible = panggung.tampak(TABUNG)
      if (korek.grup.visible) {
        // Udara yang tertekan mendorong pistonnya naik lagi begitu gagangnya dilepas.
        if (oto && menekan()) tujuH = HABIS
        else if (menekan() && pegang === null) tujuH = damp(tujuH, PENUH, 4, nyata)
        const lama = h
        h = langkah === 'hantam' && !tunggu ? damp(h, tujuH, 30, nyata) : damp(h, tujuH, 5, nyata)
        // Suhunya dari pemampatan cepat, dikurangi kalor yang sempat keluar lewat dinding tabung.
        if (langkah === 'hantam' && nyata) {
          T = clamp(mampat(T, Math.min(lama, PENUH) / Math.min(h, PENUH)), 200, 640)
          T = damp(T, KOREK.awal, bocor, nyata)
          if (!tunggu && T >= KOREK.nyala) {
            pegang = null
            tujuH = h = Math.max(h, HABIS)
            alat.tindak('hantam')
          } else if (h < HABIS * 1.12 && !sudahPelan) {
            sudahPelan = true
            // Yang tangannya sulit bergerak cepat ditolong diam-diam: dindingnya dibuat makin rapat.
            bocor *= 0.55
            alat.tindak('pelan')
          } else if (h > PENUH * 0.7) sudahPelan = false
        } else if (nyala) {
          tujuH = Math.min(PENUH * 0.9, tujuH + nyata * (tunggu < 1.4 ? 1.8 : 0))
          T = damp(T, KOREK.nyala + 20, 0.6, nyata)
        }
        korek.detak(h, T, langkah !== 'kawul', nyala, nyata, alat.still ? 0 : waktu)
        korek.piston.position.x = 0
      }
      if (langkah === 'kawul') seret.detak(nyata, waktu)
      lepas.visible = langkah === 'kawul' && !seret.isi[0].habis

      sarang.grup.visible = panggung.tampak(SARANG)
      if (sarang.grup.visible) {
        const ke = langkah === 'bara' ? u : langkah === 'pintu' || !langkah ? 1 : 0
        uKini = alat.still ? ke : damp(uKini, ke, 8, nyata)
        sarang.detak(uKini, alat.still ? 0 : waktu)
      }

      beda.grup.visible = tanya.visible = panggung.tampak(BEDA)
      if (beda.grup.visible) {
        const p = jawab ? PINTU_KALOR[jawab.ke].aksi : 'isoterm'
        taruhAdegan(alat, beda, { p, polos: jawab ? 0 : 1, t: jawab ? lunak(Math.min(1, jawab.u * 1.5)) * 2 : 0 }, nyata, waktu)
        beda.grup.position.x = BEDA + (goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0)
      }

      const label: Label[] = []
      if (panggung.bergeser()) ruang.label = label
      else if (panggung.kini === BEDA) {
        label.push(...beda.label.map((l) => ({ ...l, di: l.di.clone().add(beda.grup.position) })))
      } else if (panggung.kini === SARANG) {
        if (uKini < 0.35) label.push({ teks: 'Bara', di: v3(SARANG + 0.3, -1, 1.1), ke: [70, -60] })
        else if (uKini > 0.8) label.push({ teks: 'Api', di: v3(SARANG + 0.5, 0.2, 1), ke: [80, -34] })
      } else {
        if (langkah === 'kawul') label.push(...(seret.pegang ? [{ teks: 'Lepaskan di sini', di: korek.ujung.clone(), ke: [-96, 0] as [number, number] }] : [{ teks: 'Kawul kering', di: RUMAH.clone(), ke: [0, -56] as [number, number] }, { teks: 'Ujung piston', di: korek.ujung.clone(), ke: [-92, 20] as [number, number] }]))
        else {
          label.push({ teks: `${Math.round(celsius(T))} °C`, di: v3(X_TERMO - 0.3, DASAR + 1, 0.3), ke: [-62, 20] })
          label.push({ teks: 'Kawul menyala', di: korek.garisNyala.clone(), ke: [10, -44] })
          if (h < PENUH * 0.95) label.push({ teks: `Volume ${h < HABIS * 1.1 ? 'seperenam' : `${Math.round((h / PENUH) * 100)}%`}`, di: v3(-0.8, DASAR + h * 0.5, 0.6), ke: [-84, 0] })
        }
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (jawab || tunggu) return null
        if (langkah === 'kawul') return seret.bidik()
        return menekan() ? { di: korek.gagang(h), r: 0.9, kena: pegang !== null } : null
      },
      tekan(p) {
        if (langkah === 'kawul' && !tunggu) seret.tekan(p)
        else if (menekan()) {
          oto = false
          pegang = alat.keBidang(p).y - h
        }
      },
      gerak(p) {
        seret.gerak(p)
        if (pegang !== null && menekan()) tujuH = clamp(alat.keBidang(p).y - pegang, HABIS, PENUH)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        pegang = null
      },
      alirkan: (baru) => void (langkah === 'bara' && (u = baru)),
      bantu() {
        if (langkah === 'kawul') seret.bantu()
        else oto = menekan()
      },
      maju: () => clamp((T - KOREK.awal) / (KOREK.nyala - KOREK.awal), 0, 1),
      dorong: () => void (oto = menekan()),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const JAUH = 2.4
export function latihanKorek(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [korek, sarang, beda] = [buatKorek(alat), buatSarang(), buatAdegan('proses')]
  let [h, T, tempuh, ada] = [PENUH, KOREK.awal as number, 0, false]
  const lepas = bungkus(buatKawul())
  const seret = buatSeret(alat, [{ m: lepas, rumah: RUMAH }], 0.6, () => [{ id: 0, di: korek.ujung }], () => {
    ada = true
    latihan.beres()
  })
  const gagang = buatAyunan(alat, 'y', 1.45, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  sarang.grup.position.y = 0.4
  grup.add(korek.grup, sarang.grup, beda.grup, lepas)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [8.4, 9.9, 0.1, 0.8],
    ganti() {
      ;[tempuh, ada] = [0, false]
      seret.ulang()
      gagang.lepas()
    },
    detak(p, u, nyata, waktu) {
      const [tabung, soal] = [p === 'cubit' || p === 'kepal', p === 'tunjuk' || p === 'dua']
      korek.grup.visible = tabung
      beda.grup.visible = soal
      sarang.grup.visible = !tabung && !soal
      lepas.visible = p === 'cubit' && !seret.isi[0].habis
      const w = alat.still ? 0 : waktu
      if (soal) {
        taruhAdegan(alat, beda, { p: p === 'tunjuk' ? 'adiabat' : 'isoterm', t: u * 1.2 }, nyata, waktu)
        return u > 0.05 ? beda.label : []
      }
      if (!tabung) {
        sarang.detak(u * 0.8, w)
        return [{ teks: 'Bara', di: v3(0.3, -0.6, 1.1), ke: [70, -60] }]
      }
      if (p === 'cubit') {
        seret.detak(nyata, waktu)
        h = damp(h, PENUH + ANGKAT, 8, nyata)
        T = KOREK.awal
      } else {
        // Selama latihan, udaranya paling jauh dimampatkan separuh.
        const ke = PENUH * 0.75 + (gagang.kini / 1.45) * PENUH * 0.25
        h = damp(h, ke, 20, nyata)
        T = mampat(KOREK.awal, PENUH / Math.min(h, PENUH))
      }
      korek.detak(h, T, p === 'kepal' || ada, 0, nyata, w)
      return p === 'cubit' ? [{ teks: 'Ujung piston', di: korek.ujung.clone(), ke: [-92, 20] }] : [{ teks: `${Math.round(celsius(T))} °C`, di: v3(X_TERMO - 0.3, DASAR + 1, 0.3), ke: [-62, 20] }]
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      kepal: {
        bidik: () => ({ di: korek.gagang(h), r: 0.9, kena: gagang.dipegang }),
        tekan: gagang.tekan,
        gerak: gagang.gerak,
        lepas: gagang.lepas,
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
