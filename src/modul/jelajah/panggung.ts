import * as THREE from 'three'
import type { Adegan, Label } from '../../scenes/label.ts'
import type { Atur } from '../jenis.ts'
import type { Alat, Kerja, Ruang, Titik } from './ruang.ts'

const { clamp, damp } = THREE.MathUtils
export type Kotak = [number, number, number, number]

/** Beberapa panggung berjajar di satu ruang. Kameranya baru bergeser setelah peragaannya selesai. */
export function buatPanggung(alat: Alat, KOTAK: Record<number, Kotak>, awal: number) {
  const kotak: Kotak = [...KOTAK[awal]]
  let [tuju, kini] = [awal, awal]
  return {
    kotak,
    ke: (x: number) => (tuju = x),
    get kini() {
      return kini
    },
    detak(nyata: number, boleh: boolean) {
      if (boleh) kini = tuju
      KOTAK[kini].forEach((x, i) => (kotak[i] = alat.still ? x : damp(kotak[i], x, 4.5, nyata)))
    },
    pindah: () => kini !== tuju || Math.abs(kotak[2] - KOTAK[tuju][2]) > 1.2,
    /** Kameranya benar-benar sedang bergeser. Selama menunggu peragaan selesai, labelnya tetap perlu. */
    bergeser: () => Math.abs(kotak[2] - KOTAK[kini][2]) > 1.2,
    /** Panggung di `x` masih atau sudah terlihat. */
    tampak: (x: number) => Math.abs(kotak[2] - x) < 12,
  }
}

/** `buatSeret` mengatur skala bendanya, jadi ukuran aslinya dititipkan ke dalam sebuah grup. */
export const bungkus = (isi: THREE.Object3D) => new THREE.Group().add(isi)

/** Menaruh model pelajaran tepat di keadaan `a`, tanpa menyusul pelan-pelan. */
export function taruhAdegan(alat: Alat, adegan: Adegan, a: Atur, nyata: number, waktu: number) {
  adegan.atur(a, true)
  adegan.detak(alat.still ? 0 : nyata, waktu, 1, { x: 0, y: 0 })
}

/** Label dari pengadeganan pelajaran, dipindahkan ke panggungnya. */
export const geserLabel = (label: Label[], x: number): Label[] => label.map((l) => ({ ...l, di: l.di.clone().setX(l.di.x + x) }))

/** Tuas atau kenop yang digerakkan bolak-balik. Yang dihitung jarak tempuhnya, jadi arahnya bebas. */
export function buatAyunan(alat: Alat, sumbu: 'x' | 'y', luas: number, tempuh: (jauh: number) => void) {
  let [kini, pegang, fase]: [number, number | null, number] = [0, null, NaN]
  const pindah = (ke: number) => {
    const jauh = Math.abs(ke - kini)
    kini = ke
    if (jauh) tempuh(jauh)
  }
  return {
    get kini() {
      return kini
    },
    get dipegang() {
      return pegang !== null
    },
    // Menggenggam boleh di mana saja: yang dihitung geseran tangannya.
    tekan: (p: { x: number; y: number }) => void (pegang = alat.keBidang(p)[sumbu] - kini),
    gerak: (p: { x: number; y: number }) => pegang !== null && pindah(clamp(alat.keBidang(p)[sumbu] - pegang, -luas, luas)),
    lepas: () => void (pegang = null),
    /** Bergerak sendiri, untuk tombol bantuan dan spasi. */
    sendiri(nyata: number, jalan: boolean) {
      if (!jalan || pegang !== null) return void (fase = NaN)
      fase = Number.isNaN(fase) ? Math.asin(clamp(kini / luas, -1, 1)) : fase + nyata * 5
      pindah(Math.sin(fase) * luas)
    },
  }
}

/** Memutar benda dengan kursor: yang dihitung perubahan sudutnya di sekitar porosnya, di layar. */
export function buatPutar(alat: Alat, pusat: () => THREE.Vector3) {
  let sudut: number | null = null
  const arah = (p: Titik) => {
    const c = alat.keLayar(pusat())
    return Math.atan2(c.y - p.y, p.x - c.x)
  }
  return {
    tekan: (p: Titik) => (sudut = arah(p)),
    /** Bagian putaran sejak panggilan sebelumnya, positif searah jarum jam. */
    gerak(p: Titik) {
      if (sudut === null) return 0
      const kini = arah(p)
      const d = Math.atan2(Math.sin(sudut - kini), Math.cos(sudut - kini))
      sudut = kini
      return d / (Math.PI * 2)
    },
    lepas: () => (sudut = null),
    dipegang: () => sudut !== null,
  }
}

type Pegang = Pick<Kerja, 'bidik' | 'tekan' | 'gerak' | 'lepas'> & { maju: () => number; bantu: () => void }
/** Kerangka ruang latihan: mengganti peragaannya, menghaluskan kemajuannya, dan melaporkan seretan yang selesai sekali saja. */
export function buatLatihan(
  alat: Alat,
  x: {
    grup: THREE.Group
    kotak: Kotak
    ganti: (p: string) => void
    /** `u`: sejauh mana gerakan `p` sudah ditahan. */
    detak: (p: string, u: number, nyata: number, waktu: number) => Label[]
    /** Peragaan yang bendanya digenggam. */
    pegang: Record<string, Pegang>
  },
) {
  let [peraga, u, kini, selesai] = ['', 0, 0, false]
  const pegang = () => (selesai ? undefined : x.pegang[peraga])
  const ruang: Ruang = {
    grup: x.grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan() {},
    detak(_dt, waktu, nyata) {
      kini = alat.still ? u : damp(kini, u, 10, nyata)
      ruang.label = x.detak(peraga, kini, nyata, waktu)
    },
    kerja: {
      kotak: x.kotak,
      bidik: () => pegang()?.bidik() ?? null,
      tekan: (p) => pegang()?.tekan(p),
      gerak: (p) => pegang()?.gerak(p),
      lepas: (p, ketuk) => x.pegang[peraga]?.lepas(p, ketuk),
      alirkan(baru, latih) {
        const p = latih ? (latih.peraga ?? (latih.id === 'seret' ? 'cubit' : latih.id)) : peraga
        if (p !== peraga) {
          peraga = p
          kini = 0
          selesai = false
          x.ganti(p)
        }
        u = baru
      },
      bantu: () => pegang()?.bantu(),
      maju: () => (selesai ? 1 : (pegang()?.maju() ?? 0)),
    },
  }
  return {
    ruang,
    beres() {
      if (!selesai) alat.tindak('seret')
      selesai = true
    },
  }
}
