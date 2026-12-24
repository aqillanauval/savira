import * as THREE from 'three'
import { bola, gambar, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak } from '../../bentuk-molekul/benda.ts'
import type { Ruang, Sasaran } from '../../jelajah/ruang.ts'
import { buatPohon, buatRumah } from '../../medan-listrik/benda.ts'
import { taruh } from '../../metabolisme/benda.ts'
import { buatWarga } from '../../relativitas/benda.ts'
import { KUNING, acak, buatMolekul } from '../benda.ts'
import { HARUM } from './aturan.ts'
import { buatCengkih, buatJeruk, buatKedai, buatKelapa, buatMelati, buatSerai, buatVanili } from './benda.ts'

const { clamp, smoothstep } = THREE.MathUtils
const TAU = Math.PI * 2
/** Jari-jari kebun dan tinggi tanahnya. */
const [R, A] = [36, -5]
type Nama = keyof typeof HARUM
/** Letak tiap tanaman, tinggi gelembung harumnya, dan lebar molekulnya. */
const TANAM: Record<Nama, { di: [number, number]; buat: () => THREE.Object3D; h: number; lebar: number; warna: string }> = {
  cengkih: { di: [-13.5, -4.5], buat: buatCengkih, h: 7.4, lebar: 4.4, warna: '#ff9fb0' },
  vanili: { di: [-7.6, -10.5], buat: buatVanili, h: 6.8, lebar: 4.2, warna: '#fff0b0' },
  serai: { di: [8.2, -9.5], buat: buatSerai, h: 5.1, lebar: 4.8, warna: '#c4ec9a' },
  jeruk: { di: [14, -2.4], buat: () => buatJeruk(), h: 7.2, lebar: 4.2, warna: '#ffc58a' },
  melati: { di: [8.6, 6], buat: buatMelati, h: 4.4, lebar: 4.4, warna: '#ffffff' },
  kelapa: { di: [-9.8, 6.4], buat: () => buatKelapa(5), h: 7.6, lebar: 5.4, warna: '#d8f0ff' },
}

/** Kebun rempah di belakang kedai Nenek. Molekul harum melayang di atas tiap tanaman. */
export function ruangKebun(): Ruang {
  const grup = new THREE.Group()
  const polos = (g: THREE.BufferGeometry, warna: string, side: THREE.Side = THREE.FrontSide) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: warna, side }))
  grup.add(
    polos(new THREE.CylinderGeometry(R + 8, R + 8, 70, 64, 1, true).translate(0, A + 30, 0), '#cdeafc', THREE.BackSide),
    polos(new THREE.CircleGeometry(R + 8, 72).rotateX(-Math.PI / 2).translate(0, A - 0.02, 0), '#b4e0a0'),
    // Jalan setapak dari pintu kebun ke kedai.
    polos(new THREE.PlaneGeometry(4.4, 34).rotateX(-Math.PI / 2).translate(0, A + 0.01, 7), '#f1dcae'),
  )
  const letak = (m: THREE.Object3D, x: number, z: number, s = 1, putar = 0) => {
    m.position.set(x, A, z)
    m.scale.setScalar(s)
    m.rotation.y = putar
    grup.add(m)
    return m
  }
  // Bukit di kejauhan.
  grup.add(gambar(Array.from({ length: 13 }, (_, i): Bagian => {
    const a = (i / 13) * TAU
    return [bola(7 + acak(i) * 4, Math.cos(a) * (R + 5), A - 2.4, Math.sin(a) * (R + 5), 1.5, 0.95, 1), i % 2 ? '#9bd08a' : '#86c47c']
  })))
  const awan = buatBanyak([[bola(1, 0, 0, 0, 1.5, 0.72, 0.8), '#ffffff'], [bola(0.72, 1.25, -0.12, 0, 1.2, 0.7, 0.8), '#ffffff'], [bola(0.66, -1.3, -0.16, 0, 1.2, 0.66, 0.8), '#ffffff']], 9)
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35
    taruh(awan, i, v3(Math.cos(a) * (R - 2), 11 + acak(i) * 7, Math.sin(a) * (R - 2)), 1.7 + acak(i + 20) * 1.3)
  }
  grup.add(awan)
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.2
    letak(buatPohon(2 + acak(i) * 0.9), Math.cos(a) * (R - 7 - acak(i + 4) * 4), Math.sin(a) * (R - 7 - acak(i + 4) * 4), 1, i)
  }
  letak(buatRumah(2.4, 1.5, '#f0785f'), -19, -17, 2.1, 0.7)
  letak(buatRumah(2.2, 1.4, '#4fa8d8'), 20, -16, 2, -0.8)
  // Rumput dan bunga liar.
  grup.add(gambar(Array.from({ length: 70 }, (_, i): Bagian => {
    const [a, j] = [i * 2.39996, 5 + Math.sqrt(i / 70) * 23]
    const [x, z] = [Math.cos(a) * j, Math.sin(a) * j]
    return Math.abs(x) < 3 ? [new THREE.SphereGeometry(0.22, 8, 6).scale(1.3, 0.6, 1).translate(x + 4, A + 0.05, z), '#d8c9a6'] : i % 3 ? [new THREE.ConeGeometry(0.16, 0.7 + acak(i) * 0.4, 5).translate(x, A + 0.35, z), '#7cc27a'] : [new THREE.SphereGeometry(0.17, 8, 6).translate(x, A + 0.45, z), ['#ff9fc0', KUNING, '#ffffff'][i % 9 / 3]]
  })))
  letak(buatKedai(), 0, -14, 1.7)
  letak(buatWarga('#b98be0', { rambut: '#e9e6ef', angkat: true, celana: '#8a6bd1' }), 5.4, -11.6, 2.3, -0.35)

  const harum = {} as Record<Nama, { wadah: THREE.Group; putar: THREE.Group; uap: THREE.InstancedMesh; pusat: THREE.Vector3; u: number }>
  for (const k of Object.keys(TANAM) as Nama[]) {
    const { di, buat, h, lebar, warna } = TANAM[k]
    letak(buat(), di[0], di[1], 1, 0.2)
    const m = buatMolekul(HARUM[k])
    m.grup.scale.setScalar(lebar / 2 / m.lebar)
    const putar = new THREE.Group()
    putar.add(m.grup)
    const balon = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), selaput(warna, 0.86, 0.32))
    balon.scale.set(lebar * 0.66, Math.max(1.5, (m.tinggi / m.lebar) * lebar * 0.5 + 0.75), lebar * 0.5)
    balon.renderOrder = 2
    const wadah = new THREE.Group()
    wadah.add(putar, balon)
    const uap = buatBanyak([[new THREE.SphereGeometry(0.13, 10, 8), warna]], 14)
    grup.add(wadah, uap)
    harum[k] = { wadah, putar, uap, pusat: v3(di[0], A + h, di[1] + 0.6), u: 0 }
  }

  const p = v3(0, 0)
  const susun = (waktu: number) => {
    Object.values(harum).forEach((x, i) => {
      // Membesar saat diperiksa, sambil diputar sekali supaya semua sisinya terlihat.
      const besar = Math.sin(clamp(x.u, 0, 1) * Math.PI)
      x.wadah.position.copy(x.pusat).y += Math.sin(waktu * 1.1 + i) * 0.16
      x.wadah.scale.setScalar(0.72 + 0.28 * Math.min(1, besar * 2))
      x.putar.rotation.set(0.25, Math.sin(waktu * 0.5 + i * 1.7) * 0.5 + smoothstep(x.u, 0, 1) * TAU, 0)
      for (let j = 0; j < 14; j++) {
        const u = (waktu * 0.16 + acak(j + i * 20)) % 1
        const a = j * 2.4 + u * 3
        p.set(x.pusat.x + Math.cos(a) * (0.9 - u * 0.5), A + 1.4 + (x.pusat.y - A - 2.6) * u, x.pusat.z + Math.sin(a) * (0.9 - u * 0.5))
        taruh(x.uap, j, p, Math.sin(u * Math.PI) * (0.55 + besar))
      }
    })
  }
  susun(0)

  // Titik pandangnya harus kurang dari 13 satuan dari tepi bendanya.
  const lihat: Record<Nama, [number, number, number]> = { cengkih: [-2, 7, 11.4], vanili: [2.6, 6.4, 11.6], serai: [-2.4, 5.6, 10.8], jeruk: [2.6, 7, 11.6], melati: [-1.6, 5, 11.2], kelapa: [2.4, 7, 11.8] }
  const sasaran: Sasaran[] = (Object.keys(TANAM) as Nama[]).map((id) => {
    const { di: [x, z], h } = TANAM[id]
    const [dx, y, dz] = lihat[id]
    return { id, di: v3(x, A + h * 0.72, z + 0.6), r: 2.7, dari: v3(x + dx, A + y, z + dz), peraga: (u) => (harum[id].u = u) }
  })
  return {
    grup,
    kabut: [38, 110],
    label: [],
    terapkan() {},
    detak: (_dt, waktu) => susun(waktu),
    terbang: {
      awal: v3(0.6, 3.6, 25),
      laju: 9,
      halang: 0.01,
      luar: R - 8,
      sasaran,
      batas(q) {
        q.y = clamp(q.y, A + 1.6, 13)
        // Tidak menembus kedai dan tanamannya.
        for (const [x, z, r, atas] of [[0, -14, 6.2, A + 9], ...Object.values(TANAM).map(({ di, h }) => [di[0], di[1], 3.4, A + h + 2] as const)] as const) {
          const d = Math.hypot(q.x - x, q.z - z)
          if (q.y < atas && d < r) [q.x, q.z] = [x + ((q.x - x) / (d || 1)) * r, z + ((q.z - z) / (d || 1)) * r]
        }
      },
    },
  }
}
