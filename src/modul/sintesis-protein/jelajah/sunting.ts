import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, gambar, panah, v3, type Bagian } from '../../../scenes/tinta.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import { buatAyunan, buatLatihan, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak } from '../../jelajah/seret.ts'
import { EKSON } from '../adegan.ts'
import { WARNA_BASA, WARNA_INTRON, buatEkson, buatPori, buatTudung, cetak } from '../benda.ts'
import { PILAH, ruangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
/** Panjang satu ekson, dan jarak antarekson sebelum intronnya dibuang. */
const [L, JARAK] = [1.2, 2.35]
const [ABU, BUANG] = [new THREE.Color(WARNA_INTRON), new THREE.Color('#ff8f7d')]

/** Gunting besar. `buka`: 0 tertutup, 1 terbuka. */
function buatGunting() {
  const grup = new THREE.Group()
  const bilah = [1, -1].map((s) => {
    const g = new THREE.Group()
    g.add(gambar([
      [new THREE.ConeGeometry(0.15, 1.35, 4).toNonIndexed().scale(1, 1, 0.45).translate(s * 0.03, 0.72, s * 0.04), '#dfe6f2'],
      [new THREE.CapsuleGeometry(0.075, 0.5, 4, 10).rotateZ(-s * 0.35).translate(-s * 0.13, -0.36, s * 0.04), MERAH],
      [new THREE.TorusGeometry(0.24, 0.085, 8, 22).translate(-s * 0.3, -0.84, s * 0.04), MERAH],
    ]))
    grup.add(g)
    return g
  })
  grup.add(gambar([[cakram(0.09, 0.2).rotateX(Math.PI / 2), KUNING]]))
  return { grup, buka: (u: number) => bilah.forEach((b, i) => (b.rotation.z = (i ? 1 : -1) * (0.06 + u * 0.42))) }
}
function buatEkor() {
  const g = new THREE.Group()
  const butir = Array.from({ length: 5 }, (_, i) => {
    const b = new THREE.Group()
    const a = cetak('A', 0.22)
    a.position.z = 0.2
    b.add(gambar([[bola(0.19), WARNA_BASA.A]]), a)
    b.position.x = 0.12 + i * 0.3
    g.add(b)
    return b
  })
  return { grup: g, ombak: (waktu: number) => butir.forEach((b, i) => (b.position.y = Math.sin(i * 0.9 + waktu * 1.8) * 0.07)) }
}

/** Pesan yang belum disunting: tiga ekson, dua intron, dan kedua ujungnya. */
function buatPesan() {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  const ekson = EKSON.map(([n, w]) => buatEkson(n, w, L))
  const intron = [0, 1].map(() => {
    const tali = new Tali(60, 9)
    const [gu, ag] = [cetak('GU', 0.3), cetak('AG', 0.3)]
    isi.add(tali.mesh, gu, ag)
    return { tali, gu, ag, warna: new THREE.Color(WARNA_INTRON) }
  })
  const [tudung, ekor] = [buatTudung(0.3), buatEkor()]
  const mesin = gambar([[bola(0.36, -0.4, 0.08, -0.3), '#f6b26b'], [bola(0.36, 0.4, 0.08, -0.3), '#f6b26b'], [bola(0.42, 0, -0.2, -0.42), '#ff8f5d'], [bola(0.3, 0, 0.4, -0.35), '#ffcf99']])
  const gunting = buatGunting()
  isi.add(...ekson, tudung, ekor.grup, mesin, gunting.grup)
  const dinding = new THREE.Group()
  dinding.add(buatPori(0.72), gambar([1, -1].flatMap((s) => [-0.18, 0.18].map((x): Bagian => [cakram(0.12, 3.6).translate(x, s * 2.75, 0), '#8f7be0']))))
  dinding.position.x = -2.9
  grup.add(isi, dinding)
  const x = [0, 0, 0]
  return {
    grup,
    isi,
    ekson,
    tudung,
    ekor: ekor.grup,
    dinding,
    /** Ujung depan dan ujung belakang pesannya, di koordinat `isi`. */
    ujung: (i: number, p: THREE.Vector3) => (i ? p.set(x[2] + L / 2 + 0.08, 0, 0.1) : p.set(x[0] - L / 2 - 0.26, 0, 0.1)),
    /** Tengah tiap bagian, untuk panah dan labelnya. */
    tengah(nama: string) {
      if (nama === 'ekor') return v3(x[2] + L / 2 + 0.75, 0)
      if (nama === 'ekson2') return v3(x[1], 0)
      const k = nama === 'intron1' ? 0 : 1
      return v3((x[k] + x[k + 1]) / 2, 0.25)
    },
    /**
     * `u`: seberapa jauh tiap intron digunting, 0 sampai 1. `pasang`: tudung dan ekornya sudah ada.
     * `tanda`: intron yang sudah diputuskan untuk dibuang. `sorot`: bagian yang sedang dibahas, dan `nada` gerakannya.
     */
    detak(s: { u: number[]; pasang: boolean[]; tanda: number[]; sorot: string; nada: number; simpan: boolean; dipotong: number }, waktu: number) {
      const rapat = s.u.map((v) => lunak(clamp((v - 0.42) / 0.33, 0, 1)))
      x[0] = -lerp(JARAK, L, rapat[0])
      x[1] = 0
      x[2] = lerp(JARAK, L, rapat[1])
      const angkat = (nama: string) => (s.sorot === nama ? Math.sin(s.nada * Math.PI) * (s.simpan ? 0.35 : 0.6) : 0)
      ekson.forEach((e, i) => e.position.set(x[i], Math.sin(waktu * 0.9 + i) * 0.03 + angkat(`ekson${i + 1}`), 0))
      intron.forEach(({ tali, gu, ag, warna }, k) => {
        const v = s.u[k]
        const [ax, bx] = [x[k] + L / 2 - 0.04, x[k + 1] - L / 2 + 0.04]
        const melingkar = lunak(clamp((v - 0.12) / 0.4, 0, 1))
        const pergi = lunak(clamp((v - 0.72) / 0.28, 0, 1))
        const pudar = 1 - clamp((v - 0.92) / 0.08, 0, 1)
        tali.mesh.visible = pudar > 0.02
        gu.visible = ag.visible = v < 0.7
        if (!tali.mesh.visible) return
        const naik = angkat(`intron${k + 1}`) + s.tanda[k] * 0.22
        const letak = (w: number, p: THREE.Vector3) => {
          const a = w * Math.PI * 2
          return p.set(lerp(ax, bx, w) - Math.sin(a) * melingkar * 0.7, ((1 - Math.cos(a)) / 2) * lerp(0.5, 1.5, melingkar) + naik * Math.sin(w * Math.PI) + pergi * 1.9, Math.sin(a) * 0.12 * melingkar)
        }
        warna.lerpColors(ABU, BUANG, s.tanda[k] * 0.55)
        tali.bentuk(letak, () => 0.13 * pudar, () => warna)
        letak(0.17, gu.position).add(v3(-0.05, 0.32, 0.2))
        letak(0.83, ag.position).add(v3(0.05, 0.32, 0.2))
      })
      const k = s.dipotong
      const v = k < 0 ? 0 : s.u[k]
      mesin.visible = k >= 0 && v > 0.04 && v < 0.86
      gunting.grup.visible = k >= 0 && v < 0.72
      if (k >= 0) {
        const tengah = (x[k] + x[k + 1]) / 2
        mesin.position.set(tengah, -0.05, -0.35)
        mesin.scale.setScalar(Math.min(1, v * 8) * (1 - clamp((v - 0.72) / 0.14, 0, 1)) + 0.01)
        // Memotong di pangkal intron dulu, lalu di ujungnya.
        const kedua = lunak(clamp((v - 0.3) / 0.12, 0, 1))
        const geser = lerp(x[k] + L / 2 + 0.1, x[k + 1] - L / 2 - 0.1, kedua)
        gunting.grup.position.set(geser, -1.15 + (v ? 0 : Math.sin(waktu * 2) * 0.06), 0.55)
        gunting.buka(v ? Math.abs(Math.cos(v * Math.PI * 4.2)) : 0.75 + Math.sin(waktu * 3) * 0.2)
      }
      tudung.visible = s.pasang[0]
      ekor.grup.visible = s.pasang[1]
      this.ujung(0, tudung.position)
      this.ujung(1, ekor.grup.position)
      ekor.grup.position.y += angkat('ekor')
      ekor.ombak(waktu)
    },
  }
}
type Keadaan = Parameters<ReturnType<typeof buatPesan>['detak']>[0]
const awal = (): Keadaan => ({ u: [0, 0], pasang: [false, false], tanda: [0, 0], sorot: '', nada: 0, simpan: true, dipotong: -1 })

const RAK = [v3(-1.7, -2, 0.6), v3(1.1, -2, 0.6)]
/** Tudung dan ekor lepas, yang hanya cocok di ujungnya masing-masing. */
function buatUjung(alat: Alat, pesan: ReturnType<typeof buatPesan>, n: number, pasang: (i: number) => void) {
  const benda = [buatTudung(0.3), buatEkor().grup].slice(0, n)
  const keping = benda.map((m, i) => ({ m, rumah: RAK[i].clone() }))
  const di = [v3(0, 0), v3(0, 0)]
  return { keping, seret: buatSeret(alat, keping, 0.5, (i) => [{ id: i, di: pesan.ujung(i, di[i]).add(pesan.isi.position).setZ(0.6) }], pasang) }
}

// ================================================================ 3. Meja sunting
const KOTAK: Kotak = [8.4, 6, 0, 0.1]
/** Jauhnya pesan digeser sampai lewat pori. */
const KELUAR = 4.2
export function ruangSunting(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const pesan = buatPesan()
  const s = awal()
  const { keping, seret } = buatUjung(alat, pesan, 2, (i) => {
    s.pasang[i] = true
    alat.tindak('ujung')
  })
  const [arah, tunjuk] = [panah(1.2, KUNING, 0.09), panah(0.75, KUNING, 0.085)]
  arah.rotation.z = Math.PI
  tunjuk.rotation.z = -Math.PI / 2
  grup.add(pesan.grup, arah, tunjuk, ...keping.map((x) => x.m))
  let langkah = ''
  let [hitung, potong, u, maju, tunggu, goyang, dorong, tampakPori, lewat] = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  let jawab: { u: number; ke: number } | null = null
  let [mulai, oto] = [true, false]
  let pegang: number | null = null
  const mendorong = () => langkah === 'keluar' && !tunggu && maju < 1
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('sunting'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 1 ? PILAH.length : ke === 1 ? sudah : 0
      if (kini > hitung && !mulai) jawab = { u: 0, ke: hitung }
      hitung = kini
      const putus = ke > 2 ? 2 : ke === 2 ? sudah : 0
      if (putus > potong && !mulai) tunggu = 1
      potong = putus
      u = 0
      if (l?.id === langkah) return
      if (!mulai) tunggu = { ujung: 0.5, gunting: 1.2, keluar: 1 }[langkah] ?? 0
      langkah = l?.id ?? ''
      if (ke > 0) s.pasang.fill(true)
      if (ke > 3) maju = 1
      if (mulai) for (let i = 0; i < 2; i++) ((s.u[i] = i < potong ? 1 : 0), (s.tanda[i] = ke > 1 ? 1 : 0))
      pegang = null
      oto = mulai = false
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((x) => Math.max(0, x))
      if (jawab && (jawab.u += nyata / 1.6) >= 1) jawab = null
      const kejar = (a: number, b: number, laju: number) => (alat.still ? b : damp(a, b, laju, nyata))
      for (let i = 0; i < 2; i++) {
        s.u[i] = kejar(s.u[i], i < potong ? 1 : i === potong && langkah === 'gunting' ? u * 0.7 : 0, 7)
        const soal = PILAH.findIndex((x) => x.bagian === `intron${i + 1}`)
        s.tanda[i] = kejar(s.tanda[i], hitung > soal && !(jawab?.ke === soal && jawab.u < 0.3) ? 1 : 0, 7)
      }
      if (mendorong() && (oto || dorong > 0)) maju = Math.min(1, maju + nyata * 0.4)
      if (langkah === 'keluar' && !tunggu && maju >= 1) alat.tindak('keluar')
      // Setelah lolos, porinya tertinggal di belakang dan pesannya sudah di sitoplasma.
      lewat = kejar(lewat, langkah ? 0 : 1, 2.4)

      const nomor = jawab ? jawab.ke : hitung
      const memilah = (langkah === 'pilah' && !tunggu) || !!jawab
      s.sorot = memilah && nomor < PILAH.length ? PILAH[nomor].bagian : ''
      s.nada = jawab ? jawab.u : 0
      s.simpan = !jawab || PILAH[jawab.ke].aksi === 'simpan'
      s.dipotong = langkah === 'gunting' && !tunggu && !jawab ? potong : potong && tunggu ? potong - 1 : -1
      const keluar = langkah === 'keluar' || !langkah
      tampakPori = kejar(tampakPori, keluar ? 1 : 0, 6)
      // Selama disunting, pesannya sedikit ke kiri supaya ekornya muat.
      const x0 = s.pasang[1] ? -0.55 : 0
      pesan.isi.position.x = kejar(pesan.isi.position.x, keluar ? lerp(lerp(1.35, 1.35 - KELUAR, maju), -1.6, lewat) : x0, keluar && maju > 0 ? 12 : 5)
      pesan.isi.position.y = memilah && goyang && !alat.still ? Math.sin(goyang * 26) * goyang * 0.12 : 0
      pesan.dinding.visible = tampakPori > 0.02
      pesan.dinding.position.x = -2.1 - (1 - tampakPori) * 5 + lewat * 5.1
      pesan.detak(s, waktu)

      const memasang = langkah === 'ujung'
      if (memasang) seret.detak(nyata, waktu)
      keping.forEach(({ m }, i) => (m.visible = memasang && !seret.isi[i].habis))
      arah.visible = mendorong() && pegang === null && !oto
      arah.position.set(0.6 - (alat.still ? 0 : Math.sin(waktu * 4) * 0.12), 1.35, 0.6)
      tunjuk.visible = !!s.sorot && !jawab
      const geser = pesan.isi.position
      const di = (p: THREE.Vector3, dx = 0, dy = 0) => v3(p.x + geser.x + dx, p.y + geser.y + dy, 0.3)
      if (tunjuk.visible) tunjuk.position.copy(di(pesan.tengah(s.sorot), 0, 1.55 + (alat.still ? 0 : Math.sin(waktu * 4) * 0.08)))

      const label: Label[] = []
      if (memasang) {
        if (!s.pasang[0]) label.push(seret.pegang ? { teks: 'Ujung depan, 5′', di: di(pesan.ujung(0, v3(0, 0))), ke: [0, -74] } : { teks: 'Tudung', di: keping[0].m.position.clone(), ke: [0, -58] })
        if (!s.pasang[1]) label.push(seret.pegang ? { teks: 'Ujung belakang, 3′', di: di(pesan.ujung(1, v3(0, 0))), ke: [0, -74] } : { teks: 'Ekor poli-A', di: keping[1].m.position.clone().add(v3(0.7, 0)), ke: [0, -50] })
      } else if (memilah && !jawab) label.push({ teks: 'Tudung', di: di(pesan.tudung.position, 0, -0.2), ke: [0, 62] })
      else if (langkah === 'gunting' && s.dipotong >= 0) {
        const v = s.u[s.dipotong]
        label.push({ teks: v > 0.75 ? 'Intron lepas' : v > 0.1 ? 'Spliseosom' : 'Intron', di: di(pesan.tengah(`intron${s.dipotong + 1}`), 0, v > 0.75 ? 1.9 : v > 0.1 ? -0.45 : 0.35), ke: v > 0.75 ? [100, 0] : v > 0.1 ? [96, 70] : [0, -70] })
      } else if (keluar) label.push({ teks: 'Sitoplasma', di: v3(-3.35 + lewat * 2.6, 2.6), ke: [0, 0], jenis: 'judul' }, { teks: 'Inti sel', di: v3(1.6 + lewat * 2.5, 2.6), ke: [0, 0], jenis: 'judul' }, { teks: 'Pori inti', di: v3(pesan.dinding.position.x, 0.9), ke: [70, -44] })
      ruang.label = label
    },
    kerja: {
      kotak: KOTAK,
      bidik() {
        if (tunggu || jawab) return null
        if (langkah === 'ujung') return seret.bidik()
        return mendorong() ? { di: pesan.isi.position, r: 1.05, kena: pegang !== null } : null
      },
      tekan(p) {
        if (tunggu) return
        if (langkah === 'ujung') seret.tekan(p)
        else if (mendorong()) ((oto = false), (pegang = alat.keBidang(p).x + maju * KELUAR))
      },
      gerak(p) {
        seret.gerak(p)
        if (pegang !== null && mendorong()) maju = clamp((pegang - alat.keBidang(p).x) / KELUAR, maju, 1)
      },
      lepas(p, ketuk) {
        seret.lepas(p, ketuk)
        pegang = null
      },
      alirkan: (baru) => void (u = baru),
      bantu() {
        if (tunggu) return
        if (langkah === 'ujung') seret.bantu()
        else oto = mendorong()
      },
      maju: () => maju,
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0,
    },
  }
  return ruang
}

// ================================================================ Latihan
const [LUAS, JAUH] = [1.5, 3.4]
export function latihanSunting(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const pesan = buatPesan()
  const s = awal()
  const { keping, seret } = buatUjung(alat, pesan, 1, () => {
    s.pasang[0] = true
    latihan.beres()
  })
  let tempuh = 0
  const geser = buatAyunan(alat, 'x', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  grup.add(pesan.grup, keping[0].m)
  pesan.dinding.visible = false
  const latihan = buatLatihan(alat, {
    grup,
    kotak: KOTAK,
    ganti(p) {
      Object.assign(s, awal(), { pasang: [p !== 'cubit', p !== 'cubit'] })
      tempuh = 0
      seret.ulang()
      geser.lepas()
    },
    detak(p, u, nyata, waktu) {
      s.dipotong = p === 'dua' ? 0 : -1
      s.u[0] = p === 'dua' ? u * 0.95 : 0
      s.sorot = p === 'kepal' ? 'ekson2' : p === 'jempol' ? 'ekor' : ''
      s.nada = p === 'kepal' || p === 'jempol' ? u : 0
      pesan.isi.position.x = p === 'telapak' ? geser.kini : p === 'cubit' ? 0 : -0.55
      if (p === 'cubit') seret.detak(nyata, waktu)
      keping[0].m.visible = p === 'cubit' && !seret.isi[0].habis
      pesan.detak(s, waktu)
      const di = (v: THREE.Vector3, dy = 0) => v3(v.x + pesan.isi.position.x, v.y + dy, 0.3)
      if (p === 'cubit') return [{ teks: 'Ujung depan, 5′', di: di(pesan.ujung(0, v3(0, 0))), ke: [0, -74] }]
      return p === 'dua' ? [{ teks: 'Intron', di: di(pesan.tengah('intron1'), u > 0.7 ? 1.6 : 0.35), ke: [0, -60] }] : []
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: () => seret.bantu() },
      telapak: {
        bidik: () => ({ di: pesan.isi.position, r: 1.05, kena: geser.dipegang }),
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
