import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { WARNA_RUPA } from '../akun/rupa.ts'
import { lukisBelakang, lukisDepan, siapkanHuruf, type DataKartu } from '../akun/lukis.ts'
import type { Isi } from './studio.ts'
import { buatTeman, type Teman } from './teman.ts'
import { bola, cakram, cat, gambar, pipa, rakit, tepi, v3 } from './tinta.ts'
import type { NamaPose } from './vira.ts'

const L = 2.7
const T = 4.15
const SAKU = 1.69
const ATAS = 4.6 // titik gantung talinya, di atas tepi kanvas
const { damp } = THREE.MathUtils

/** Papan bersudut bulat dengan garis tinta yang tidak putus. */
function papan(w: number, h: number, tebal: number, r: number, warna: string) {
  const s = new THREE.Shape()
  const [x, y] = [-w / 2, -h / 2]
  s.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  const g = new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -tebal / 2)
  const halus = mergeVertices(new THREE.BufferGeometry().setAttribute('position', g.attributes.position), 1e-4)
  // Normalnya menjauhi rangka papan, jadi garis di sudutnya setebal garis di sisinya.
  const a = halus.attributes.position
  const n = new Float32Array(a.count * 3)
  for (let i = 0; i < a.count; i++) {
    const [px, py] = [a.getX(i), a.getY(i)]
    v3(px - THREE.MathUtils.clamp(px, r - w / 2, w / 2 - r), py - THREE.MathUtils.clamp(py, r - h / 2, h / 2 - r), 0).normalize().setZ(Math.sign(a.getZ(i)) * 0.4).normalize().toArray(n, i * 3)
  }
  halus.setAttribute('normal', new THREE.BufferAttribute(n, 3))
  const m = new THREE.Mesh(rakit([[g, warna]]), cat)
  m.add(new THREE.Mesh(halus, tepi))
  return m
}
function lembar(w: number, h: number, px: [number, number]) {
  const kanvas = Object.assign(document.createElement('canvas'), { width: px[0], height: px[1] })
  const peta = new THREE.CanvasTexture(kanvas)
  peta.colorSpace = THREE.SRGBColorSpace
  peta.anisotropy = 8
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: peta, transparent: true }))
  return { mesh, tulis: (f: (c: CanvasRenderingContext2D) => void) => (f(kanvas.getContext('2d')!), (peta.needsUpdate = true)) }
}
const buang = (o: THREE.Object3D) => o.traverse((m) => m instanceof THREE.Mesh && m.geometry.dispose())

/** Kartu Lab yang menggantung di tali, dengan si teman duduk di sakunya. Bisa diayun, diputar, dan dibalik. */
export function buatKartu(awal: DataKartu) {
  let data = awal
  let teman: Teman
  let badan: THREE.Object3D | undefined
  let warna = WARNA_RUPA[awal.rupa]
  let sisi = 0
  const grup = new THREE.Group()
  const ayunan = new THREE.Group()
  ayunan.position.y = ATAS
  grup.add(ayunan)
  const kartu = new THREE.Group()
  kartu.position.y = -ATAS - 0.42
  ayunan.add(kartu)
  const depan = lembar(L - 0.12, SAKU - 0.1, [1024, 640])
  const belakang = lembar(L, T, [832, 1280])
  const duduk = new THREE.Group()
  kartu.add(depan.mesh, belakang.mesh, duduk)
  depan.mesh.position.set(0, -T / 2 + SAKU / 2, 0.505)
  belakang.mesh.position.z = -0.65
  belakang.mesh.rotation.y = Math.PI

  function bangun() {
    if (badan) (badan.removeFromParent(), buang(badan))
    const tali = [-1, 1].map((s) => [pipa([v3(s * 0.62, ATAS), v3(s * 0.4, T / 2 + 0.75, -0.56), v3(s * 0.05, T / 2 + 0.2, -0.59)], 0.075, 24, 8), warna.utama] as [THREE.BufferGeometry, string])
    badan = new THREE.Group()
    const alas = papan(L, T, 0.1, 0.24, warna.alas)
    alas.position.z = -0.59
    const saku = gambar([[new RoundedBoxGeometry(L, SAKU, 1.04, 4, 0.1).translate(0, 0, -0.02), '#fffcf4']])
    saku.position.y = -T / 2 + SAKU / 2
    badan.add(
      alas,
      saku,
      gambar([...tali, [cakram(0.17, 0.22).translate(0, T / 2 + 0.14, -0.59), '#bdb4a8'], [new THREE.TorusGeometry(0.14, 0.045, 8, 24).translate(0, T / 2 - 0.04, -0.59), '#fffcf4']]),
      new THREE.Mesh(rakit([[bola(0.06, -0.05, T / 2 + 0.17, -0.42, 1, 0.7, 0.4), '#ffffff']]), cat),
    )
    kartu.add(badan)
  }
  function dudukkan(pose: NamaPose) {
    if (teman) (teman.grup.removeFromParent(), buang(teman.grup))
    teman = buatTeman(data.rupa, pose)
    // Dipipihkan sedikit supaya badannya muat di dalam saku.
    teman.grup.scale.set(0.8, 0.8, 0.6)
    duduk.add(teman.grup)
  }
  const lukis = () => {
    depan.tulis((c) => lukisDepan(c, data, warna))
    belakang.tulis((c) => lukisBelakang(c, data, warna))
  }
  bangun()
  dudukkan('sorak')
  lukis()
  const huruf = siapkanHuruf().then(lukis)

  const s = { z: 0.34, vz: 0, y: 0.9, vy: 0, muncul: 0 }
  const isi: Isi = {
    grup,
    kotak: [3.9, 5.9, 0.12],
    awal: [0, 0],
    detak(dt, waktu, _hidup, arah) {
      const diam = dt === 0 && waktu === 0
      if (diam) {
        s.z = s.vz = s.vy = 0
        s.y = sisi
        s.muncul = 1
        teman.diam()
      } else {
        const t = Math.min(dt, 0.04)
        s.vz += (-s.z * 26 - s.vz * 1.5) * t
        s.z += s.vz * t
        s.vy += ((sisi - s.y) * 46 - s.vy * 7.5) * t
        s.y += s.vy * t
        s.muncul = damp(s.muncul, 1, 9, t)
        // Di belakang kartu arah lihatnya terbalik.
        teman.detak(dt, waktu, sisi ? { x: 0, y: 0 } : arah, s.vz * 0.4)
      }
      const napas = diam ? 0 : Math.sin(waktu * 0.9) * 0.022
      ayunan.rotation.set(diam || sisi ? 0 : -arah.y * 0.05, 0, s.z + napas)
      // Kartunya sedikit tertinggal dari talinya.
      kartu.rotation.set(0, s.y + (diam || sisi ? 0 : arah.x * 0.24), -s.vz * 0.06)
      // Dari belakang ia tertutup papan, dan sayap atau antenanya tidak boleh menembus.
      duduk.visible = Math.cos(kartu.rotation.y + grup.rotation.y) > 0
      duduk.position.set(0, 0.56 - (1 - s.muncul) * 1.9, 0.02)
    },
  }
  return {
    isi,
    huruf,
    tulis(d: DataKartu) {
      const beda = d.rupa !== data.rupa
      data = d
      if (beda) {
        warna = WARNA_RUPA[d.rupa]
        bangun()
        dudukkan(teman.pose)
        s.muncul = 0
        s.vz += 0.9
      }
      lukis()
    },
    /** Ayunan kecil, misalnya tiap huruf diketik. */
    dorong: (kuat: number) => void (s.vz += kuat),
    balik(ke: boolean) {
      sisi = ke ? Math.PI : 0
      s.vz += 0.5
    },
    pose(p: NamaPose) {
      if (teman.pose === p) return
      teman.pose = p
      if (p === 'sorak') teman.sapa()
    },
  }
}
