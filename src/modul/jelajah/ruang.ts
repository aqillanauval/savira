import type { ComponentType } from 'react'
import * as THREE from 'three'
import type { Label } from '../../scenes/label.ts'
import { cat, v3 } from '../../scenes/tinta.ts'
import type { Latih, Main, MisiProps, RuangMain } from './aturan.ts'

export type Titik = { x: number; y: number }

/** Yang dipinjamkan dunia ke tiap ruang. Titik layar dalam piksel CSS. */
export type Alat = {
  still: boolean
  /** Titik temu kursor dengan bidang tegak di `z`. */
  keBidang: (p: Titik, z?: number) => THREE.Vector3
  keLayar: (v: THREE.Vector3) => Titik
  tindak: (aksi: string) => Main
}
export type Sasaran = {
  id: string
  di: THREE.Vector3
  r: number
  /** Tempat terbaik untuk melihatnya, dituju saat siswa minta diantar. */
  dari: THREE.Vector3
  benda?: THREE.Object3D
  /** Peragaan singkat tentang tugasnya, diputar saat bagian ini diperiksa. `u` dari 0 sampai 1. */
  peraga?: (u: number) => void
}
/** Ruang yang dijelajahi dengan terbang. Pusatnya selalu di titik nol. */
export type Terbang = {
  awal: THREE.Vector3
  laju: number
  sasaran: Sasaran[]
  /** Bola di pusat yang menutupi benda di belakangnya. */
  halang: number
  /** Jari-jari ruangnya. Di dekat tepi, kamera berputar balik ke tengah. */
  luar: number
  /** Menahan penjelajah supaya tidak menembus benda. */
  batas: (p: THREE.Vector3) => void
  /** Dituju saat ruangnya selesai. */
  pintu?: THREE.Vector3
}
/** Ruang yang dikerjakan dari depan: benda digenggam atau diseret dengan kursor. */
export type Kerja = {
  /** Lebar, tinggi, dan pusat bidang yang harus muat di layar. Boleh berubah, kameranya mengikuti. */
  kotak: [number, number, number, number]
  /** Yang sebaiknya dipegang atau dituju sekarang. */
  bidik: () => { di: THREE.Vector3; r: number; kena: boolean } | null
  tekan: (p: Titik) => void
  gerak: (p: Titik) => void
  /** `ketuk`: ditekan lalu dilepas di tempat yang sama. */
  lepas: (p: Titik, ketuk: boolean) => void
  /** Langkah yang ditahan, sudah berjalan sejauh `u` (0 sampai 1). `latih`: gerakan yang sedang dilatih. */
  alirkan: (u: number, latih?: Latih) => void
  /** Mengerjakan satu langkah tanpa menyeret, untuk tombol dan keyboard. */
  bantu: (aksi: string) => void
  /** Kemajuan langkah berjenis `gerak`, 0 sampai 1. */
  maju?: () => number
  /** Spasi yang ditahan menggerakkan bendanya, untuk langkah berjenis `gerak`. */
  dorong?: (dt: number) => void
  /** Salah satu peragaan masih berjalan: jawaban berikutnya menunggu. */
  sibuk?: () => boolean
}
export type Ruang = {
  grup: THREE.Group
  kabut: [number, number]
  label: Label[]
  terapkan: (m: Main) => void
  /** `dt` dan `waktu` nol saat gerak dikurangi. `nyata` tetap berjalan, untuk benda yang digerakkan siswa sendiri. */
  detak: (dt: number, waktu: number, nyata: number) => void
  terbang?: Terbang
  kerja?: Kerja
}

/** Titik ke-i dari n yang tersebar rata di permukaan bola. */
export const sebar = (i: number, n: number) => {
  const y = 1 - (2 * (i + 0.5)) / n
  const s = Math.sqrt(1 - y * y)
  return v3(Math.cos(i * 2.39996) * s, y, Math.sin(i * 2.39996) * s)
}
export const putarKe = (dari: THREE.Vector3, ke: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(dari, ke)
export function tabur(geo: THREE.BufferGeometry, n: number, letak: (i: number) => { di: THREE.Vector3; besar: number; putar?: THREE.Quaternion }) {
  const m = new THREE.InstancedMesh(geo, cat, n)
  const lurus = new THREE.Quaternion()
  for (let i = 0; i < n; i++) {
    const { di, besar, putar = lurus } = letak(i)
    m.setMatrixAt(i, new THREE.Matrix4().compose(di, putar, v3(besar, besar, besar)))
  }
  m.computeBoundingSphere()
  return m
}

/** Semua yang membedakan satu permainan dari yang lain. */
export type Permainan = {
  /** Id modulnya. Kemajuan disimpan di sini, dan alamat halamannya `/<modul>.html`. */
  modul: string
  judul: string
  cerita: string
  mulai: string
  /** Pertanyaan pembuka di panel Vira. */
  tanya: string[]
  ruang: RuangMain[]
  ruang3d: () => Promise<{ buatRuang: (id: string, alat: Alat, untuk?: string) => Ruang }>
  /** Layar penutup. `ingat`: ruang yang gerakannya diulang di sana. */
  tutup: { judul: string; teks: string; tombol: string; bagian: string; ingat: string; ulang: string }
  /** Alat tambahan di daftar misi. */
  Tambahan?: ComponentType<MisiProps>
  /** Huruf di keyboard yang langsung menjadi tindakan di sebuah ruang. */
  huruf?: (ruang: string, huruf: string) => boolean
}
