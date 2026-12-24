import * as THREE from 'three'
import { KUNING } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { gambar, panah, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { H, KODON, buatTrna, buatTudung } from '../benda.ts'
import { PESAN, asam, pasangan } from '../hitung.ts'
import { buatMesin } from '../mesin.ts'
import { GILIRAN, TANDA, muatan, ruangIsi } from './aturan.ts'

const { clamp, damp } = THREE.MathUtils
/** Basa di antara tudung dan kodon mulai. Tidak ada AUG lain di dalamnya. */
const DEPAN = 'CCUUCUGCC'
const PINDAI = DEPAN + PESAN
/** Tinggi tengah basa mRNA. */
const Y_KODON = -0.2

/** Bingkai kuning yang menandai kodon yang sedang dibaca. */
function buatJendela() {
  const [w, h] = [KODON + 0.04, 0.98]
  const batang = (l: number, x: number, y: number, tegak: boolean): Bagian => {
    const g = new THREE.CapsuleGeometry(0.055, l, 4, 8)
    return [(tegak ? g : g.rotateZ(Math.PI / 2)).translate(x, y, 0), KUNING]
  }
  const m = gambar([batang(w, 0, h / 2, false), batang(w, 0, -h / 2, false), batang(h, w / 2, 0, true), batang(h, -w / 2, 0, true)])
  m.position.set(0, Y_KODON, 0.42)
  return m
}

const Z_RAK = 0.7
/** Rak tRNA untuk satu giliran. Asam aminonya ikut dibawa di ujungnya. */
function buatRak(alat: Alat, kodon: readonly string[], y: number, pasang: (i: number) => void) {
  const keping = kodon.map((k, i) => {
    const t = buatTrna(pasangan(k), asam(k)).grup
    t.position.y = -1.3
    return { m: bungkus(t), rumah: v3((i - (kodon.length - 1) / 2) * 2.15, y, Z_RAK) }
  })
  return { keping, seret: buatSeret(alat, keping, 0.75, () => [{ id: 0, di: v3(KODON, 1.3, Z_RAK) }], pasang) }
}

// ================================================================ 4. Ribosom
const [PINDAIAN, MESIN, TANDAI] = [0, 0.01, 26]
const KOTAK: Record<number, Kotak> = { [PINDAIAN]: [8.7, 5.6, -1.6, 0.35], [MESIN]: [6.4, 9.1, MESIN, 0.1], [TANDAI]: [6.4, 6.4, TANDAI, 1.55] }

export function ruangRibosom(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const mesin = buatMesin(PESAN, DEPAN)
  const tudung = buatTudung(0.32)
  tudung.position.set(-(DEPAN.length + 1) * H - 0.55, -0.5, 0)
  mesin.grup.add(tudung)
  const jendela = buatJendela()
  const arah = panah(1.2, KUNING, 0.09)
  const rak = GILIRAN.map((g, n) =>
    buatRak(alat, g.rak, -2.75, (i) => {
      const lama = sudahAntar
      alat.tindak(muatan(g.rak[i]))
      if (sudahAntar === lama) rak[n].seret.kembali(i)
    }),
  )
  // Soal lanjut atau berhenti memakai mesin yang sama, dengan pesan yang lain.
  const tanya = TANDA.map(({ kodon, aksi }) => {
    const m = buatMesin(aksi === 'henti' ? `AUGCUG${kodon}` : `AUGCUG${kodon}UAA`)
    m.grup.position.x = TANDAI - KODON
    return m
  })
  grup.add(mesin.grup, jendela, arah, ...rak.flatMap((r) => r.keping.map((k) => k.m)), ...tanya.map((m) => m.grup))

  /** `p`: letak subunit kecil, dihitung dalam basa dari kodon mulai. */
  let [p, s, sTuju, u, sudahAntar, hitung] = [-DEPAN.length, 0, 0, 0, 0, 0]
  let [tunggu, goyang, dorong, diam] = [0, 0, 0, 0]
  let jawab: { u: number; ke: number } | null = null
  let langkah = ''
  let [mulai, oto] = [true, false]
  let pegang: number | null = null
  const panggung = buatPanggung(alat, KOTAK, PINDAIAN)
  const memindai = () => langkah === 'pindai' && !tunggu
  const mengantar = () => langkah === 'antar' && !tunggu && !panggung.pindah()

  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('ribosom'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 4 ? TANDA.length : ke === 4 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      const antar = ke > 2 ? GILIRAN.length : ke === 2 ? sudah : 0
      if (antar > sudahAntar && !mulai) {
        // tRNA yang diantar siswa sudah duduk di situs A. Tinggal menyambung dan bergeser.
        s = Math.max(s, 2 + 3 * (antar - 1))
        tunggu = 2.2
      }
      sudahAntar = antar
      sTuju = ke > 3 ? mesin.selesai + 2 : ke > 1 ? 1 + 3 * antar : 0
      u = 0
      if (l?.id === langkah) return
      if (!mulai) tunggu = Math.max(tunggu, { pindai: 0.5, tangkup: 0.8, lepas: 1.6 }[langkah] ?? 0)
      langkah = l?.id ?? ''
      if (mulai) [p, s] = [ke ? 0 : -DEPAN.length, sTuju]
      else if (ke) p = Math.round(p)
      panggung.ke(ke > 3 ? TANDAI : ke > 0 ? MESIN : PINDAIAN)
      pegang = null
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 2.3) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))

      if (memindai()) {
        if (oto || dorong > 0) p = Math.min(0, p + nyata * 4.2)
        // Berhenti sebentar di AUG, supaya siswa sempat membacanya dan tidak sekadar lewat.
        diam = Math.round(p) === 0 ? diam + nyata : 0
        if (diam > 0.75) alat.tindak('pindai')
      } else if (langkah !== 'pindai') p = kejar(p, 0, 9)
      const tahan = langkah === 'tangkup' || langkah === 'lepas'
      const tuju = tahan ? sTuju + u * (langkah === 'tangkup' ? 1 : 1.9) : sTuju
      // Pelan dan tetap lajunya, karena siswa harus sempat melihat rantainya pindah.
      s = alat.still || Math.abs(tuju - s) < 0.01 ? tuju : s + Math.sign(tuju - s) * Math.min(Math.abs(tuju - s), nyata * (tahan ? 2 : 1.05))

      const lihatMesin = panggung.tampak(MESIN)
      mesin.grup.visible = lihatMesin
      if (lihatMesin) {
        mesin.atur(s, langkah === 'antar' ? sudahAntar + 1 : undefined)
        if (s < 0.01) mesin.ribosom.grup.position.x = p * H
        mesin.grup.position.x = -mesin.kodonP() * KODON
      }
      const menandai = !lihatMesin || panggung.kini === TANDAI
      const nomor = jawab ? jawab.ke : Math.min(hitung, TANDA.length - 1)
      tanya.forEach((m, i) => {
        m.grup.visible = menandai && i === nomor
        if (!m.grup.visible) return
        const selesai = hitung === TANDA.length && !jawab
        m.atur(4 + (jawab || selesai ? lunak(Math.min(1, (jawab?.u ?? 1) * 1.2)) * 2 : 0))
        m.grup.position.x = TANDAI - m.kodonP() * KODON
        m.grup.position.y = goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.07 : 0
      })

      const boleh = mengantar()
      rak.forEach((r, n) => {
        const kini = boleh && n === sudahAntar
        if (kini) r.seret.detak(nyata, waktu)
        r.keping.forEach(({ m }, i) => (m.visible = kini && !r.seret.isi[i].habis))
      })
      const sasaranA = langkah === 'antar' ? !tunggu : langkah === 'tanda' && !jawab && panggung.kini === TANDAI
      jendela.visible = langkah === 'pindai' || sasaranA
      jendela.position.x = langkah === 'pindai' ? p * H : (langkah === 'tanda' ? TANDAI : 0) + KODON
      jendela.scale.setScalar(alat.still ? 1 : 1 + Math.sin(waktu * 4) * 0.025)
      arah.visible = memindai() && pegang === null && !oto && p < -1
      arah.position.set(p * H + 1.5 + (alat.still ? 0 : Math.sin(waktu * 4) * 0.12), 1.35, 0.5)

      const label: Label[] = []
      const di = (x: number, y: number) => v3(x, y, 0.4)
      if (panggung.bergeser()) ruang.label = label
      else if (langkah === 'pindai') {
        const mulaiDi = clamp(Math.round(p) + DEPAN.length, 0, PINDAI.length - 3)
        const kodon = PINDAI.slice(mulaiDi, mulaiDi + 3)
        label.push({ teks: 'Tudung', di: di(tudung.position.x, -0.85), ke: [14, 58] }, { teks: kodon, di: di(p * H, Y_KODON + 0.55), ke: [0, -58], jenis: kodon === 'AUG' ? 'gen' : undefined })
      } else if (langkah === 'tangkup') label.push(...(s > 0.42 ? [{ teks: 'Bagian besar', di: di(-1.5, 3), ke: [-30, -40] as [number, number] }] : []), { teks: 'Bagian kecil', di: di(-1.7, -1), ke: [-30, 54] })
      else if (langkah === 'antar') {
        const r = rak[sudahAntar]
        if (boleh && r) label.push(r.seret.pegang ? { teks: 'Lepaskan di situs A', di: di(KODON, 1.9), ke: [40, -96] } : { teks: `Kodon ${GILIRAN[sudahAntar].kodon}`, di: di(KODON, 1.15), ke: [0, 0], jenis: 'gen' })
        label.push({ teks: 'Rantai protein', di: di(-0.3 - Math.min(1, sudahAntar) * 0.5, 3.1), ke: [-70, -44] })
      } else if (langkah === 'lepas') label.push({ teks: `Kodon henti ${PESAN.slice(-3)}`, di: di(KODON + 0.6, Y_KODON), ke: [50, 64] }, ...(s > mesin.selesai + 0.4 ? [{ teks: 'Faktor pelepas', di: di(KODON + 0.3, 2), ke: [66, -60] as [number, number] }] : []))
      else if (!jawab && hitung < TANDA.length && panggung.kini === TANDAI) label.push({ teks: 'Situs A', di: di(TANDAI + KODON + 0.4, 2.3), ke: [66, -50] }, { teks: `Kodon ${TANDA[nomor].kodon}`, di: di(TANDAI + KODON + 0.6, Y_KODON), ke: [50, 60], jenis: 'gen' })
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (tunggu || jawab) return null
        if (langkah === 'antar') {
          // Lingkarannya menandai situs A. Memilih tRNA-nya adalah tugas siswa.
          const r = mengantar() ? rak[sudahAntar] : undefined
          return r ? (r.seret.pegang ? r.seret.bidik() : { di: v3(KODON, 1.3, 0.4), r: 0.8, kena: false }) : null
        }
        return memindai() ? { di: v3(p * H, -0.6, 0), r: 1.1, kena: pegang !== null } : null
      },
      tekan(q) {
        if (tunggu) return
        if (mengantar()) rak[sudahAntar]?.seret.tekan(q)
        else if (memindai()) ((oto = false), (pegang = alat.keBidang(q).x - p * H))
      },
      gerak(q) {
        rak[sudahAntar]?.seret.gerak(q)
        if (pegang !== null && memindai()) p = clamp((alat.keBidang(q).x - pegang) / H, -DEPAN.length, 4)
      },
      lepas(q, ketuk) {
        rak[sudahAntar]?.seret.lepas(q, ketuk)
        pegang = null
      },
      alirkan: (baru) => void (u = baru),
      bantu(aksi) {
        if (tunggu) return
        if (mengantar()) rak[sudahAntar]?.seret.bantu(Math.max(0, GILIRAN[sudahAntar].rak.findIndex((k) => muatan(k) === aksi)))
        else oto = memindai()
      },
      maju: () => clamp(1 - Math.abs(p) / DEPAN.length, 0, 1) * 0.7 + clamp(diam / 0.75, 0, 1) * 0.3,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.5, 3.4]
export function latihanRibosom(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const mesin = buatMesin()
  const [lanjut, henti] = [buatMesin('AUGCUGUGGUAA'), buatMesin('AUGCUGUAA')]
  const rak = buatRak(alat, ['GCC'], -2.75, () => latihan.beres())
  let tempuh = 0
  const kenop = buatAyunan(alat, 'x', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  grup.add(mesin.grup, lanjut.grup, henti.grup, rak.keping[0].m)
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [6.4, 9.1, 0, 0.1],
    ganti() {
      tempuh = 0
      rak.seret.ulang()
      kenop.lepas()
    },
    detak(p, u, nyata, waktu) {
      const kini = p === 'telapak' ? henti : p === 'jempol' ? lanjut : mesin
      for (const m of [mesin, lanjut, henti]) m.grup.visible = m === kini
      const cubit = p === 'cubit'
      const duduk = rak.seret.isi[0].habis
      kini.atur(kini === mesin ? (cubit ? (duduk ? 2 : 1) : p === 'dua' ? u : 0) : 4 + u * 1.9, cubit && !duduk ? 1 : undefined)
      if (p === 'kepal') mesin.ribosom.grup.position.x = kenop.kini
      kini.grup.position.x = -kini.kodonP() * KODON
      if (cubit) rak.seret.detak(nyata, waktu)
      rak.keping[0].m.visible = cubit && !duduk
      const di = (x: number, y: number) => v3(x, y, 0.4)
      return cubit
        ? [{ teks: 'Situs A', di: di(KODON + 0.3, 2.3), ke: [60, -50] }]
        : p === 'dua'
          ? [...(u > 0.42 ? [{ teks: 'Bagian besar', di: di(-1.5, 3 + (1 - u) * 0.6), ke: [-30, -40] as [number, number] }] : []), { teks: 'Bagian kecil', di: di(-1.7, -1), ke: [-30, 54] }]
          : p === 'kepal'
            ? [{ teks: 'Bagian kecil', di: di(kenop.kini, -1.1), ke: [0, 60] }]
            : u > 0.4
              ? []
              : [{ teks: p === 'telapak' ? 'Berhenti' : 'Lanjut', di: di(KODON + 0.3, 2.4), ke: [60, -50] }]
    },
    pegang: {
      cubit: { bidik: () => rak.seret.bidik(), tekan: rak.seret.tekan, gerak: rak.seret.gerak, lepas: rak.seret.lepas, maju: () => (rak.seret.pegang ? 0.5 : 0), bantu: () => rak.seret.bantu() },
      kepal: {
        bidik: () => ({ di: v3(kenop.kini, -0.6), r: 1.1, kena: kenop.dipegang }),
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
