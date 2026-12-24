import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING, MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import { cetak } from '../../sintesis-protein/benda.ts'
import { buatAtp } from '../../transpor-membran/benda.ts'
import { papan } from '../adegan.ts'
import { taruh } from '../benda.ts'

const { lerp, smoothstep } = THREE.MathUtils
const KULIT = '#e0a077'
const kapsul = (r: number, panjang: number, y: number) => new THREE.CapsuleGeometry(r, panjang, 6, 16).translate(0, y, 0)
const sendi = (x: number, y: number, z: number, isi: Bagian[]) => {
  const g = new THREE.Group().add(gambar(isi))
  g.position.set(x, y, z)
  return g
}

/** Pelari estafet yang dilihat dari samping. Titik nolnya di pinggul. */
function buatOrang() {
  const grup = new THREE.Group()
  const badan = new THREE.Group()
  badan.add(
    gambar([
      [kapsul(0.42, 0.62, 0.82), MERAH],
      [bola(0.43, 0, 0.12, 0, 1, 0.72, 1), BIRU],
      [kapsul(0.15, 0.2, 1.52), KULIT],
      [bola(0.47, 0.08, 2, 0), KULIT],
      [bola(0.5, -0.03, 2.14, 0, 1, 0.8, 1.03), '#33272a'],
      [new THREE.TorusGeometry(0.48, 0.06, 10, 36).rotateX(Math.PI / 2).rotateZ(0.12).translate(0.04, 2.1, 0), KUNING],
      ...[-0.17, 0.17].map((z): Bagian => [bola(0.06, 0.51, 1.97, z), '#1f1c1d']),
      [bola(0.08, 0.55, 1.86, 0), '#d18d63'],
    ]),
  )
  const kaki = [-0.22, 0.22].map((z) => {
    const paha = sendi(0, 0, z, [[kapsul(0.2, 0.56, -0.42), KULIT], [kapsul(0.24, 0.16, -0.2), BIRU]])
    // Otot pahanya diberi warna supaya terlihat ke mana ATP-nya pergi.
    paha.add(gambar([[bola(0.15, 0.1, -0.52, z > 0 ? 0.09 : -0.09, 0.85, 1.6, 0.9), '#ee5f78']]))
    const betis = sendi(0, -0.88, 0, [[kapsul(0.15, 0.58, -0.4), KULIT], [bola(0.19, 0.12, -0.86, 0, 1.6, 0.72, 0.95), '#ffffff']])
    paha.add(betis)
    grup.add(paha)
    return { paha, betis }
  })
  const tangan = [-0.5, 0.5].map((z) => {
    const atas = sendi(0, 1.2, z, [[kapsul(0.13, 0.38, -0.27), KULIT], [bola(0.18, 0, -0.04, 0, 1, 1.1, 1), MERAH]])
    const bawah = sendi(0, -0.58, 0, [[kapsul(0.11, 0.36, -0.24), KULIT], [bola(0.14, 0, -0.52, 0), KULIT]])
    atas.add(bawah)
    badan.add(atas)
    return { atas, bawah }
  })
  // Tongkat estafetnya.
  tangan[1].bawah.add(gambar([[new THREE.CapsuleGeometry(0.06, 0.62, 4, 12).rotateZ(Math.PI / 2).translate(0.08, -0.55, 0), KUNING]]))
  grup.add(badan)
  return {
    grup,
    paha: kaki[1].paha,
    /** `f`: fase langkahnya. `lari` dan `menang` dari 0 sampai 1. */
    pose(f: number, lari: number, menang: number, waktu: number) {
      kaki.forEach(({ paha, betis }, i) => {
        const a = f + i * Math.PI
        paha.rotation.z = (0.12 + Math.sin(a) * 0.82) * lari
        betis.rotation.z = -(0.2 + Math.max(0, Math.cos(a)) * 1.35) * lari
      })
      tangan.forEach(({ atas, bawah }, i) => {
        const a = f + i * Math.PI
        atas.rotation.z = lerp(-Math.sin(a) * 0.85 * lari, 3.05 + Math.sin(waktu * 7 + i) * 0.12, menang)
        atas.rotation.x = (i ? -1 : 1) * 0.55 * menang
        bawah.rotation.z = lerp(0.35 + 1.15 * lari, 0.25, menang)
      })
      badan.rotation.z = -0.15 * lari * (1 - menang)
      grup.position.y = Math.abs(Math.cos(f)) * 0.14 * lari - 0.05 * lari + Math.abs(Math.sin(waktu * 6)) * 0.16 * menang
    },
  }
}

const [LANTAI, X_ORANG, JARAK, LEBAR] = [-2.35, -1.7, 26, 10.4]
/** Lintasan di tepi sawah. `u`: bagian lintasan yang sudah ditempuh. */
export function buatLintasan() {
  const grup = new THREE.Group()
  const orang = buatOrang()
  const pinggul = new THREE.Group().add(orang.grup)
  pinggul.position.set(X_ORANG, LANTAI + 1.98, 0.2)
  pinggul.rotation.y = -0.42
  const tepi = LEBAR / 2
  const matahari = gambar([[bola(0.62, 3.2, 2.35, -2.9, 1, 1, 0.4), '#ffd84d'], ...Array.from({ length: 10 }, (_, i): Bagian => [new THREE.ConeGeometry(0.12, 0.34, 10).translate(0, 0.94, 0).rotateZ((i / 10) * Math.PI * 2).translate(3.2, 2.35, -2.9), '#ffd84d'])])
  // Yang jauh bergeser lebih pelan daripada yang dekat.
  const awan = buatBanyak([[bola(0.42, 0, 0, 0, 1.3, 0.75, 0.6), '#ffffff'], [bola(0.32, 0.5, -0.06, 0, 1.2, 0.7, 0.6), '#ffffff'], [bola(0.3, -0.5, -0.08, 0, 1.2, 0.7, 0.6), '#ffffff']], 3)
  const padi = buatBanyak([
    ...[-0.34, -0.12, 0.12, 0.34].map((a): Bagian => [new THREE.ConeGeometry(0.075, 1, 7).translate(0, 0.5, 0).rotateZ(-a), '#5aae4b']),
    [bola(0.1, 0.24, 0.92, 0.03, 0.8, 1.7, 0.8), '#f0c34a'],
    [bola(0.1, -0.24, 0.9, 0.03, 0.8, 1.7, 0.8), '#f0c34a'],
  ], 16)
  const garis = buatBanyak([[new RoundedBoxGeometry(0.62, 0.05, 0.13, 1, 0.02), '#ffffff']], 16)
  const akhir = new THREE.Group()
  const nama = cetak('Garis akhir', 0.36)
  nama.position.set(2.3, 2.55, -1.2)
  akhir.add(
    gambar([
      ...[1.35, 3.25].map((x): Bagian => [cakram(0.08, 3).translate(x, 1.4, -1.45), '#5d6885']),
      [new RoundedBoxGeometry(2.5, 0.72, 0.12, 3, 0.05).translate(2.3, 2.55, -1.36), '#fff6e0'],
      // Garis kotak-kotak di lintasannya.
      ...Array.from({ length: 12 }, (_, i): Bagian => [new THREE.BoxGeometry(0.28, 0.06, 0.46).translate(i % 2 ? 0.14 : -0.14, 0.05, (Math.floor(i / 2) - 2.5) * 0.46 + 0.1), Math.floor(i / 2) % 2 ? '#1f1c1d' : '#ffffff']),
      ...Array.from({ length: 12 }, (_, i): Bagian => [new THREE.BoxGeometry(0.28, 0.06, 0.46).translate(i % 2 ? -0.14 : 0.14, 0.05, (Math.floor(i / 2) - 2.5) * 0.46 + 0.1), Math.floor(i / 2) % 2 ? '#ffffff' : '#1f1c1d']),
    ]),
    nama,
  )
  const atp = Array.from({ length: 4 }, () => {
    const x = buatAtp()
    grup.add(x.grup)
    return x
  })
  grup.add(
    papan(LEBAR * 1.2, 6.9, 0, 0.6, '#d4ecff', -3.3),
    papan(LEBAR * 1.2, 1.6, 0, -1.6, '#a7d878', -3.1),
    gambar([[new RoundedBoxGeometry(LEBAR, 0.36, 3.1, 3, 0.1).translate(0, LANTAI - 0.2, 0), '#ec8159']]),
    matahari, awan, padi, garis, akhir, pinggul,
  )
  const [p, otot] = [v3(0, 0), v3(0, 0)]
  /** Benda ke-i dari barisan yang berulang. Di kedua tepinya, bendanya mengecil supaya tidak muncul tiba-tiba. */
  const barisan = (m: THREE.InstancedMesh, i: number, geser: number, y: number, z: number, besar: number) => {
    const sela = LEBAR / m.count
    const x = ((((i * sela - geser) % LEBAR) + LEBAR) % LEBAR) - tepi
    taruh(m, i, p.set(x, y, z), besar * smoothstep(tepi - Math.abs(x), 0.05, 0.5))
  }
  return {
    grup,
    detak(u: number, laju: number, menang: number, waktu: number) {
      const s = u * JARAK
      for (let i = 0; i < awan.count; i++) barisan(awan, i, s * 0.06 + waktu * 0.05, 2.5 - (i % 2) * 0.75, -2.8, 0.9)
      for (let i = 0; i < padi.count; i++) barisan(padi, i, s * 0.55, -1.75 - (i % 2) * 0.16, -2.2 + (i % 2) * 0.35, 1 + (i % 3) * 0.12)
      for (let i = 0; i < 16; i++) {
        const sela = LEBAR / 8
        const x = ((((Math.floor(i / 2) * sela - s) % LEBAR) + LEBAR) % LEBAR) - tepi
        taruh(garis, i, p.set(x, LANTAI + 0.01, i % 2 ? 0.95 : -0.65), smoothstep(tepi - Math.abs(x), 0.05, 0.5))
      }
      akhir.position.set(X_ORANG + 0.6 + (1 - u) * JARAK, LANTAI, 0)
      akhir.visible = akhir.position.x < tepi - 0.6
      orang.pose((s / 3.4) * Math.PI * 2, laju, menang, waktu)
      // ATP mengalir ke otot paha, dan pulang tanpa satu fosfatnya.
      orang.paha.localToWorld(otot.set(0, -0.5, 0.3))
      grup.worldToLocal(otot)
      atp.forEach((x, i) => {
        const v = (s / 5.2 + i / 4) % 1
        x.grup.visible = laju > 0.05
        x.akhir.visible = v < 0.5
        if (v < 0.5) x.grup.position.set(lerp(-4.4, otot.x, v * 2), lerp(0.9, otot.y, v * 2) + Math.sin(v * 2 * Math.PI) * 0.5, 1.2)
        else x.grup.position.set(lerp(otot.x, -4.4, v * 2 - 1), lerp(otot.y, -1.6, v * 2 - 1) - Math.sin(v * 2 * Math.PI) * -0.3, 1.2)
        x.grup.scale.setScalar(0.62 * laju * smoothstep(Math.min(v, 1 - v), 0, 0.09))
      })
    },
    label: (x: number, u: number, laju: number): Label[] => [
      { teks: `${Math.round((1 - u) * 100)} meter lagi`, di: v3(x, 3.35, -2), ke: [0, 0], jenis: 'judul' },
      ...(laju > 0.3 ? [{ teks: 'ATP', di: v3(x - 3.7, 1.05, 1.2), ke: [0, -40] as const }, { teks: 'ADP pulang', di: v3(x - 3.5, -1.5, 1.2), ke: [16, 44] as const }] : [{ teks: 'Otot paha', di: v3(x + X_ORANG + 0.3, LANTAI + 1.45, 0.6), ke: [92, 0] as const }]),
    ],
  }
}
