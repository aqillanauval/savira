import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { BIRU, KUNING, MERAH, datar, kromatid as geoKromatid } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { Tali, ujung } from '../../scenes/tali.ts'
import { bola, cakram, cat, gambar, pipa, rakit, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import type { Atur } from '../jenis.ts'
import { GEN, SETENGAH, SILANG, inti, kromatid, leher2, lunak, sel, sisiHomolog, spindel, waktuBanding, type Keadaan, type Kromatid, type Sel } from './gerak.ts'

const { lerp, clamp } = THREE.MathUtils
const WARNA = [new THREE.Color(MERAH), new THREE.Color(BIRU)]
const campur = new THREE.Color()
const BENANG = '#1967d6'
const HIJAU = '#4fb48c'
/** Mendekati tujuan dengan laju yang enak diikuti mata: tidak pernah lebih lambat dari `dasar` per detik. */
const kejar = (kini: number, tuju: number, dt: number, dasar = 1.3) => {
  const d = tuju - kini
  return Math.abs(d) < 1e-4 ? tuju : kini + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(dasar, Math.abs(d) * 2.6))
}

// ================================================================ Dari kromosom sampai DNA
const HISTON = '#b9b5ff'
export const BASA = { A: KUNING, T: BIRU, G: '#8ed1ab', C: '#8f8bff' } as const

function buatUraian(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  grup.add(isi)

  const besar = 3.3
  for (const s of [-1, 1] as const) {
    const m = gambar([[geoKromatid(0.56, s), MERAH], [bola(0.07, s * 0.1, 0, 0.055), KUNING]])
    m.scale.setScalar(besar)
    isi.add(m)
  }

  // Serat keluar dari ujung lengan kanan bawah, lalu gulungannya makin longgar dan makin besar.
  const jalan = new THREE.CatmullRomCurve3([[0.9, -1.72], [1.45, -2.1], [2.3, -1.85], [3.3, -1.2], [4.5, -1.05], [5.8, -1.45], [7, -1.25], [8.2, -0.5], [9.4, 0]].map(([x, y]) => v3(x, y)))
  const panjang = jalan.getLength()
  const di = (s: number) => (s < panjang ? jalan.getPointAt(s / panjang) : v3(9.4 + s - panjang, 0))
  const bagian: Bagian[] = []
  const benang: THREE.Vector3[] = [v3(0.86, -1.6)]
  const nukleosom: THREE.Vector3[] = []
  let s = 0.05
  let putar = 0
  const RAPAT = 74
  for (let i = 0; i < RAPAT; i++) {
    const w = i / RAPAT
    const r = lerp(0.075, 0.2, w)
    const a = v3(1, 0)
    const p = di(s)
    a.copy(di(s + 0.05)).sub(p).normalize()
    const n = v3(0, 0, 1)
    const b = a.clone().cross(n)
    const luar = n.multiplyScalar(Math.cos(putar)).add(b.multiplyScalar(Math.sin(putar)))
    p.addScaledVector(luar, lerp(0.1, 0.42, w))
    const arah = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), a)
    bagian.push([new THREE.SphereGeometry(r, 12, 9).translate(p.x, p.y, p.z), HISTON], [new THREE.TorusGeometry(r * 0.98, r * 0.27, 6, 14).applyQuaternion(arah).translate(p.x, p.y, p.z), MERAH])
    benang.push(p)
    putar += (Math.PI * 2) / 6
    s += lerp(0.055, 0.15, w)
  }
  const mulai = Math.max(s + 0.5, panjang - 0.6)
  for (let i = 0; i < 4; i++) {
    const p = di(mulai + i * 1.72).add(v3(0, i % 2 ? -0.16 : 0.16))
    nukleosom.push(p)
    const r = 0.52
    for (const lapis of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const a = (k + (lapis > 0 ? 0.5 : 0)) * (Math.PI / 2)
        bagian.push([new THREE.SphereGeometry(r * 0.52, 18, 14).translate(p.x + Math.cos(a) * r * 0.42, p.y + lapis * r * 0.3, p.z + Math.sin(a) * r * 0.42), k % 2 ? HISTON : '#d3d0ff'])
      }
    for (let k = 0; k <= 26; k++) {
      const a = Math.PI + (k / 26) * 1.65 * Math.PI * 2
      benang.push(v3(p.x + Math.cos(a) * r * 1.08, p.y + r * lerp(0.42, -0.42, k / 26), p.z + Math.sin(a) * r * 1.08))
    }
  }
  const akhir = nukleosom[3].clone().add(v3(1.2, -0.1))
  benang.push(akhir.clone().add(v3(-0.4, 0)), akhir)
  bagian.push([pipa(benang, 0.075, 900, 8), MERAH])

  // Benang yang sama, sekarang cukup dekat untuk melihat dua rantainya.
  const pilin = (x: number, fase: number) => {
    const r = 0.03 + 0.62 * lunak((x - 0.2) / 1.5)
    const a = (x / 2.7) * Math.PI * 2 + fase
    return v3(akhir.x + x, akhir.y + Math.cos(a) * r, Math.sin(a) * r)
  }
  const UJUNG = 6.4
  for (const fase of [0, 2.5]) bagian.push([pipa(Array.from({ length: 90 }, (_, i) => pilin((i / 89) * UJUNG, fase)), 0.1, 260, 10), MERAH], [bola(0.1, ...pilin(UJUNG, fase).toArray()), MERAH])
  const urutan = 'ATGCCATGATCGTACGATTAC'
  const lawan = { A: 'T', T: 'A', G: 'C', C: 'G' } as const
  const tangga: { x: number; a: keyof typeof BASA; p: THREE.Vector3 }[] = []
  for (let i = 0; i < urutan.length; i++) {
    const x = 0.95 + i * 0.265
    if (x > UJUNG - 0.1) break
    const huruf = urutan[i] as keyof typeof BASA
    const a = pilin(x, 0)
    const b = pilin(x, 2.5)
    const t = a.clone().lerp(b, 0.5)
    const batang = (p: THREE.Vector3, q: THREE.Vector3) => new THREE.CylinderGeometry(0.065, 0.065, p.distanceTo(q), 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1), q.clone().sub(p).normalize())).translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2)
    bagian.push([batang(a, t), BASA[huruf]], [batang(t, b), BASA[lawan[huruf]]])
    tangga.push({ x, a: huruf, p: t })
  }
  isi.add(gambar(bagian))

  const cari = (h: string, dari: number) => tangga.find((t) => t.x > dari && h.includes(t.a))!
  const at = cari('AT', 2.4)
  const gc = cari('GC', 3.4)
  const FOKUS = [v3(0.1, -0.05), v3(4.6, -1.15), nukleosom[1].clone().lerp(nukleosom[2], 0.5), akhir.clone().add(v3(3.3, 0))]
  const KOTAK = [[4.2, 4.5], [4.2, 3.4], [4.7, 3.2], [4.7, 3]]
  const serat = di(3.6)
  const LABEL: Label[][] = [
    [
      { teks: 'Kromatid saudara', di: v3(-0.62, 1.15, 0.2), ke: [-46, -46] },
      { teks: 'Sentromer', di: v3(0, 0, 0.35), ke: [84, 34] },
      { teks: 'Kinetokor', di: v3(-0.36, 0, 0.25), ke: [-70, 10] },
      { teks: 'Lengan', di: v3(0.62, 0.95, 0.25), ke: [62, -22] },
      { teks: 'Telomer', di: v3(-0.88, -1.8), ke: [-44, 14] },
    ],
    [
      { teks: 'Serat kromatin', di: serat.clone().add(v3(0, 0.1, 0.3)), ke: [-30, -84] },
      { teks: 'Nukleosom', di: v3(5.35, -1.5, 0.4), ke: [30, 76] },
    ],
    [
      { teks: 'Histon', di: nukleosom[1].clone().add(v3(0, 0.36, 0.3)), ke: [-34, -58] },
      { teks: 'DNA', di: nukleosom[1].clone().lerp(nukleosom[2], 0.5).add(v3(0, 0, 0.3)), ke: [10, 62] },
      { teks: 'Satu nukleosom', di: nukleosom[2].clone().add(v3(0.1, 0.45, 0.2)), ke: [26, -62] },
    ],
    [
      { teks: at.a === 'A' ? 'A dan T' : 'T dan A', di: at.p, ke: [-20, -92] },
      { teks: gc.a === 'G' ? 'G dan C' : 'C dan G', di: gc.p, ke: [24, 92] },
      { teks: 'Rantai DNA', di: pilin(4.75, 0), ke: [44, -52] },
    ],
  ]

  let kini = 0
  let tuju = 0
  const adegan: Adegan = {
    grup,
    kotak: [4, 4, 0],
    awal: [0.12, 0],
    tetap: true,
    label: LABEL[0],
    atur(a, langsung) {
      tuju = clamp(Number(a.zoom), 0, 3)
      if (langsung) kini = tuju
      letak()
    },
    detak(dt) {
      if (kini === tuju) return
      kini = kejar(kini, tuju, dt, 0.7)
      letak()
    },
  }
  function letak() {
    const i = Math.min(2, Math.floor(kini))
    const e = lunak(kini - i)
    isi.position.copy(FOKUS[i]).lerp(FOKUS[i + 1], e).negate()
    adegan.kotak[0] = lerp(KOTAK[i][0], KOTAK[i + 1][0], e)
    adegan.kotak[1] = lerp(KOTAK[i][1], KOTAK[i + 1][1], e)
    const dekat = Math.round(kini)
    adegan.label = Math.abs(kini - dekat) < 0.3 ? LABEL[dekat].map((l) => ({ ...l, di: l.di.clone().add(isi.position) })) : []
  }
  letak()
  return adegan
}

// ================================================================ Sel yang membelah
const NU = 34
const NV = 44
/** Separuh membran: berawal dari kutubnya, lalu menutup sendiri saat sel terbagi. */
class Separuh {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  constructor() {
    const g = new THREE.BufferGeometry()
    for (const nama of ['position', 'normal']) g.setAttribute(nama, new THREE.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage))
    const urut: number[] = []
    for (let j = 0; j < NU; j++)
      for (let i = 0; i < NV; i++) {
        const a = j * (NV + 1) + i
        const b = a + NV + 1
        urut.push(a, b, a + 1, b, b + 1, a + 1)
      }
    g.setIndex(urut)
    this.mesh = new THREE.Mesh(g, selaput('#ffffff', 0.84, 0.1))
    this.mesh.material.uniforms.uGoyang.value = 0.018
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 2
  }
  bentuk(s: Sel, sisi: number) {
    const { r, c, leher } = s
    const sampai = Math.acos(clamp(-c / r, -1, 1))
    const tinggi = (x: number) => {
      const a = r * r - (x - c) ** 2
      const b = r * r - (x + c) ** 2
      const h = leher > 0 ? Math.max(leher - Math.abs(a - b), 0) / leher : 0
      return Math.sqrt(Math.max(0, Math.max(a, b) + (h * h * leher) / 4))
    }
    const { position, normal } = this.mesh.geometry.attributes
    const x = (j: number) => c + r * Math.cos((sampai * j) / NU)
    for (let j = 0; j <= NU; j++) {
      const px = x(j)
      const py = tinggi(px)
      const [j0, j1] = [Math.max(0, j - 1), Math.min(NU, j + 1)]
      let nx = tinggi(x(j1)) - tinggi(x(j0))
      let ny = x(j0) - x(j1)
      if (j === NU && py > 0.02) nx = 0
      if (j === 0) ny = 0
      const n = Math.hypot(nx, ny) || 1
      nx /= n
      ny /= n
      for (let i = 0; i <= NV; i++) {
        const a = (i / NV) * Math.PI * 2
        const v = j * (NV + 1) + i
        position.setXYZ(v, px, py * Math.cos(a), py * Math.sin(a))
        normal.setXYZ(v, nx, ny * Math.cos(a), ny * Math.sin(a))
      }
    }
    position.needsUpdate = normal.needsUpdate = true
    this.mesh.position.set(...s.pusat)
    this.mesh.rotation.set(0, !s.sumbu && sisi < 0 ? Math.PI : 0, s.sumbu ? (sisi * Math.PI) / 2 : 0)
  }
}

/** Kromatin longgar: benang kusut yang selalu muat di dalam inti. */
function kusut(k: number, v: number, saudara: number, hasil: THREE.Vector3) {
  const p = v * Math.PI * 2
  const f = k * 1.7
  hasil.set(Math.sin(p * (1.6 + k * 0.23) + f) + 0.28 * Math.sin(p * 5.3 + f * 2), Math.sin(p * (2.1 - k * 0.19) + f * 1.3 + 1) + 0.28 * Math.cos(p * 4.7 + f), Math.cos(p * (1.3 + k * 0.17) + f * 0.7) + 0.2 * Math.sin(p * 5.9))
  hasil.multiplyScalar(1.12 / Math.sqrt(1 + hasil.lengthSq()))
  hasil.x += saudara * 0.05
  hasil.y += saudara * 0.03
}

const jumlahButir = 46
const BUTIR = Array.from({ length: jumlahButir }, (_, i) => {
  const u = 1 - (2 * (i + 0.5)) / jumlahButir
  const a = i * 2.39996
  const s = Math.sqrt(1 - u * u)
  return { x: Math.cos(a) * s, y: u, z: Math.sin(a) * s, r: 0.72 + ((i * 7) % 10) * 0.018, besar: 0.026 + (i % 4) * 0.009 }
})

export type SelMembelah = { grup: THREE.Group; keadaan: Keadaan; label: Label[]; batas: [number, number]; /** `kr` mengganti letak kromatid yang biasa, misalnya saat diseret. */ pasang: (o: Keadaan, kr?: Kromatid[]) => void; detak: (dt: number, waktu: number) => void; balikkan: (lama: Keadaan['balik']) => void }

export function buatSelMembelah(): SelMembelah {
  const grup = new THREE.Group()
  const tali = Array.from({ length: 8 }, () => new Tali(84, 9))
  const kinetokor = tali.map(() => gambar([[bola(0.052), KUNING]]))
  const bahanBenang = [0, 1].map(() => datar(BENANG, 0.99))
  const bahanBusur = [0, 1].map(() => datar(BENANG, 0.35))
  const batang = new THREE.CylinderGeometry(1, 1, 1, 6)
  const benang = tali.map(() => new THREE.Mesh(batang, bahanBenang[0]))
  const geoBusur = mergeGeometries(
    Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.2
      return pipa([v3(-1, 0), v3(-0.5, Math.cos(a) * 0.72, Math.sin(a) * 0.72), v3(0, Math.cos(a), Math.sin(a)), v3(0.5, Math.cos(a) * 0.72, Math.sin(a) * 0.72), v3(1, 0)], 0.0075, 26, 5)
    }),
  )
  const busur = bahanBusur.map((b) => new THREE.Mesh(geoBusur, b))
  const sentriol = Array.from({ length: 4 }, () => gambar([[cakram(0.06, 0.21).rotateZ(Math.PI / 2), KUNING], [cakram(0.06, 0.21).translate(0.05, 0.15, 0), '#f5a800']]))
  const membran = Array.from({ length: 4 }, () => new Separuh())
  const bolaInti = new THREE.SphereGeometry(1, 48, 32)
  const nukleus = Array.from({ length: 5 }, () => {
    const m = new THREE.Mesh(bolaInti, selaput('#8fc9ff', 0.86, 0.2))
    m.renderOrder = 1
    return m
  })
  const butir = new THREE.InstancedMesh(rakit([[new THREE.IcosahedronGeometry(1, 1), HIJAU]]), cat, jumlahButir)
  butir.frustumCulled = false
  const dinding = new THREE.Mesh(new RoundedBoxGeometry(4.9, 4.1, 2.8, 8, 0.6), selaput('#fffcf4', 0.7, 0.05))
  dinding.renderOrder = 2
  const selaputDalam = new THREE.Mesh(new RoundedBoxGeometry(4.62, 3.82, 2.5, 8, 0.5), selaput('#8ed1ab', 0.8, 0.1))
  selaputDalam.renderOrder = 1
  dinding.add(selaputDalam)
  const lempeng = gambar([[new RoundedBoxGeometry(0.13, 3.95, 2.6, 4, 0.06), HIJAU]])
  grup.add(...tali.map((t) => t.mesh), ...kinetokor, ...benang, ...busur, ...sentriol, ...membran.map((m) => m.mesh), ...nukleus, butir, dinding, lempeng)

  /** 1 bila pasangan sudah menghadap arah barunya; turun ke 0 tepat setelah dibalik. */
  const hadap = [1, 1]
  const p = v3(0, 0)
  const q = v3(0, 0)
  const arah = v3(0, 0)
  const ATAS = v3(0, 1)
  const matriks = new THREE.Matrix4()
  const putaran = new THREE.Quaternion()
  const ukuran = v3(1, 1, 1)

  /** Memutar pasangan homolog mengelilingi sumbu tegak saat arahnya dibalik. */
  const putarPasang = (h: THREE.Vector3, c: Kromatid) => {
    const w = hadap[c.pasang]
    if (w === 1) return h
    return h.applyAxisAngle(ATAS, Math.PI * (1 - lunak(w)))
  }
  const garis = (c: Kromatid, k: number) => {
    const H = SETENGAH[c.pasang] * c.besar
    const ringkas = 1 - 0.32 * Math.min(1, Math.hypot(...c.tarik) / 0.42)
    return (v: number, hasil: THREE.Vector3) => {
      const y = (v * 2 - 0.84) * H
      const a = Math.abs(y) / SETENGAH[c.pasang]
      const buka = a ** 1.6
      const seret = a ** 1.15
      const dekat = Math.exp(-(((v - SILANG[c.pasang]) / 0.09) ** 2))
      const l = y * ringkas
      for (const s of [0, 1, 2] as const) hasil.setComponent(s, c.pusat[s] + c.arah[s] * l + c.mekar[s] * buka + c.tarik[s] * seret + c.temu[s] * dekat)
      putarPasang(hasil, c)
      if (c.padat < 0.995) {
        kusut(k, v, c.saudara ? 1 : -1, p)
        // Kromosom di inti anak hanya sedikit mengendur, jadi tidak kembali ke inti awal.
        hasil.lerp(p, 1 - lunak(c.padat * 1.25))
      }
    }
  }

  const hasil: SelMembelah = {
    grup,
    keadaan: { proses: 'mitosis', t: 0, sel: 'hewan', balik: [false, false] },
    label: [],
    batas: [4.8, 4.8],
    balikkan(lama) {
      for (const i of [0, 1]) if (lama[i] !== hasil.keadaan.balik[i]) hadap[i] = 0
    },
    detak(dt, waktu) {
      for (const m of membran) m.mesh.material.uniforms.uWaktu.value = waktu * 0.7
      if (hadap[0] < 1 || hadap[1] < 1) {
        for (const i of [0, 1]) hadap[i] = dt ? Math.min(1, hadap[i] + dt * 1.5) : 1
        hasil.pasang(hasil.keadaan)
      }
    },
    pasang(o, kr = kromatid(o)) {
      hasil.keadaan = o
      const { t, proses } = o
      const mito = proses === 'mitosis'
      const tumbuhan = mito && o.sel === 'tumbuhan'
      const sp = spindel(o)
      const kedua = sp.length === 2

      kr.forEach((c, i) => {
        const k = i >> 1
        const H = SETENGAH[c.pasang]
        const gelombang = (c.pasang ? 8 : 12) * Math.PI * 2
        const g = garis(c, k)
        const bulat = lerp(0.02, 0.1 / (2 * H), c.padat)
        const jadi = c.ada
        tali[i].mesh.visible = jadi > 0.01
        tali[i].bentuk(
          g,
          (v) => lerp(0.03, 0.1, c.padat) * c.besar * (1 + 0.1 * c.padat * Math.sin(v * gelombang)) * (1 - 0.28 * c.padat * Math.exp(-(((v - 0.42) / 0.05) ** 2))) * ujung(v, bulat) * (jadi < 1 ? lunak((jadi * 1.15 - v) / 0.1) : 1),
          (v) => (c.tukar > 0 && v > SILANG[c.pasang] ? campur.lerpColors(WARNA[c.dari], WARNA[1 - c.dari], c.tukar) : WARNA[c.dari]),
        )
        const homolog = sisiHomolog(k, o)
        const s = sp[kedua ? (homolog + 1) / 2 : 0]
        const ke = mito || kedua ? (c.saudara ? 1 : -1) : homolog
        g(0.42, q)
        const tampak = lunak((c.padat - 0.5) / 0.4) * (jadi > 0.5 ? 1 : 0)
        q.setComponent(s.sumbu, q.getComponent(s.sumbu) + ke * 0.075 * c.besar)
        kinetokor[i].visible = tampak > 0.02
        kinetokor[i].position.copy(q)
        kinetokor[i].scale.setScalar(tampak)
        p.set(...s.pusat)
        p.setComponent(s.sumbu, p.getComponent(s.sumbu) + ke * s.kutub)
        arah.subVectors(q, p)
        const jauh = arah.length() * s.ada
        benang[i].visible = s.ada > 0.02 && jadi > 0.5
        benang[i].material = bahanBenang[kedua && homolog > 0 ? 1 : 0]
        arah.normalize()
        benang[i].quaternion.setFromUnitVectors(ATAS, arah)
        benang[i].position.copy(p).addScaledVector(arah, jauh / 2)
        benang[i].scale.set(0.015, Math.max(0.001, jauh), 0.015)
      })

      busur.forEach((b, i) => {
        const s = sp[i]
        b.visible = !!s && s.ada > 0.02
        if (!s) return
        b.position.set(...s.pusat)
        b.rotation.z = s.sumbu ? Math.PI / 2 : 0
        b.scale.set(s.kutub, (kedua ? 1 : 1.42) * s.ada, (kedua ? 1 : 1.42) * s.ada)
        bahanBusur[i].opacity = 0.42 * s.ada
        bahanBenang[i].opacity = Math.min(0.99, s.ada)
      })

      // Sentrosom: berdekatan dulu, lalu berjalan di tepi inti ke kutub yang berlawanan.
      const jalan = mito ? lunak((t - 2.1) / 1.2) : lunak(t / 1.1)
      const kembar = mito ? lunak((t - 0.8) / 0.9) : 1
      sentriol.forEach((m, i) => {
        const s = sp[i >> 1]
        const ke = i & 1 ? 1 : -1
        const besar = kedua ? s.ada : mito ? 1 : 1 - lunak((t - 3.5) / 0.6)
        m.visible = !tumbuhan && !!s && besar > 0.02
        if (!s) return
        const sudut = kedua ? 0 : (1 - jalan) * (Math.PI / 2 - 0.13 * kembar)
        const [a, b] = [Math.cos(sudut) * s.kutub * ke, Math.sin(sudut) * s.kutub]
        m.position.set(s.pusat[0] + (s.sumbu ? 0 : a), s.pusat[1] + (s.sumbu ? a : b), 0)
        m.rotation.z = s.sumbu ? Math.PI / 2 : 0
        m.scale.setScalar(besar)
      })

      const daftar = sel(o)
      membran.forEach((m, i) => {
        const s = daftar[i >> 1]
        m.mesh.visible = !tumbuhan && !!s
        if (m.mesh.visible) m.bentuk(s, i & 1 ? 1 : -1)
      })
      const daftarInti = inti(o)
      nukleus.forEach((m, i) => {
        const n = daftarInti[i]
        m.visible = !!n && n.ada > 0.01
        if (!n) return
        m.position.set(...n.pusat)
        m.scale.setScalar(n.r * (i ? lerp(0.8, 1, n.ada) : lerp(1.15, 1, n.ada)))
        m.material.uniforms.uAda.value = n.ada
      })

      const s0 = daftar[0]
      const w1 = kedua || daftar.length === 2 ? 1 : Math.min(1, s0.c / s0.r)
      const w2 = daftar.length === 2 ? Math.min(1, s0.c / s0.r) : 0
      const [cx, cy] = daftar.length === 2 ? [Math.abs(s0.pusat[0]), s0.c] : [s0.c, 0]
      BUTIR.forEach((b, i) => {
        const [sx, sy] = [Math.sign(b.x) || 1, Math.sign(b.y) || 1]
        const [ax, ay] = [Math.abs(b.x), Math.abs(b.y)]
        if (tumbuhan) p.set(b.x * 2.1 + sx * 0.12, b.y * 1.75, b.z * 1.15)
        else p.set(sx * (cx + (ax - (1 - ax) * w1) * s0.r * b.r), sy * (cy + (ay - (1 - ay) * w2) * s0.r * b.r), b.z * s0.r * b.r)
        butir.setMatrixAt(i, matriks.compose(p, putaran, ukuran.setScalar(b.besar)))
      })
      butir.instanceMatrix.needsUpdate = true

      dinding.visible = tumbuhan
      const jadi = tumbuhan ? lunak((t - 5.5) / 1.2) : 0
      lempeng.visible = jadi > 0.01
      lempeng.scale.set(1, jadi, jadi)

      hasil.batas = tumbuhan ? [5.7, 4.9] : daftar.length === 2 ? [2 * (cx + s0.r) + 0.7, 2 * (s0.c + s0.r) + 0.7] : [2 * (s0.c + s0.r) + 0.7, 2 * s0.r + 0.7]
      hasil.label = labelSel(o, kr, sp, daftar, sentriol[1].position)
    },
  }
  return hasil
}

const titik = (c: Kromatid, l = 0) => v3(c.pusat[0] + c.arah[0] * l + c.tarik[0] * Math.abs(l), c.pusat[1] + c.arah[1] * l, c.pusat[2] + 0.1)

function labelSel(o: Keadaan, kr: Kromatid[], sp: ReturnType<typeof spindel>, daftar: Sel[], sentrosom: THREE.Vector3): Label[] {
  const { t, proses } = o
  const tumbuhan = proses === 'mitosis' && o.sel === 'tumbuhan'
  const atas = (s: Sel) => Math.sqrt(Math.max(0, leher2(s)))
  if (proses === 'mitosis') {
    const x = tumbuhan ? 1.2 : 1.66
    if (t < 2.55)
      return [
        { teks: 'Kromatin', di: v3(0.1, -0.3, 0.8), ke: [-26, 96] },
        { teks: 'Selubung inti', di: v3(-0.85, 0.82), ke: [-46, -50] },
        tumbuhan ? { teks: 'Dinding sel', di: v3(2.3, -1.6), ke: [10, 48] } : { teks: 'Sentrosom', di: sentrosom.clone(), ke: [56, -34] },
        ...(tumbuhan ? [] : [{ teks: 'Membran sel', di: v3(1.42, -1.46), ke: [22, 34] } as Label]),
      ]
    if (t < 3.5)
      return [
        { teks: 'Kromosom', di: titik(kr[0], 0.2), ke: [-64, -34] },
        ...(tumbuhan ? [] : [{ teks: 'Sentrosom', di: sentrosom.clone(), ke: [6, -62] } as Label]),
        { teks: 'Benang spindel', di: v3(-sp[0].kutub * 0.8, -0.18), ke: [-10, 74] },
      ]
    if (t < 4.5)
      return [
        { teks: 'Kromatid saudara', di: titik(kr[1], 0.3), ke: [58, -50] },
        { teks: 'Sentromer', di: titik(kr[2]), ke: [-96, 54] },
        { teks: 'Benang spindel', di: v3(1.15, -0.34), ke: [22, 78] },
      ]
    if (t < 5.6)
      return [
        { teks: 'Kromatid menuju kutub', di: titik(kr[1], 0.2), ke: [16, -62] },
        { teks: 'Benang spindel', di: v3(-1.5, -0.25), ke: [-14, 92] },
      ]
    if (t < 6.7)
      return [
        { teks: 'Selubung inti baru', di: v3(-x, 0.92), ke: [-14, -48] },
        tumbuhan ? { teks: 'Lempeng sel', di: v3(0, lunak((t - 5.5) / 1.2) * 1.7, 0.2), ke: [58, -40] } : { teks: 'Alur pembelahan', di: v3(0, atas(daftar[0])), ke: [56, -56] },
      ]
    if (tumbuhan) return [{ teks: 'Lempeng sel jadi dinding baru', di: v3(0, 1.75, 0.6), ke: [34, -50] }, { teks: 'Inti sel anak', di: v3(-x, -0.94), ke: [-10, 56] }]
    return [{ teks: 'Sel anak', di: v3(-x, 1.5), ke: [-10, -30] }, { teks: 'Sel anak', di: v3(x, 1.5), ke: [10, -30] }]
  }
  if (t < 0.5) return [{ teks: 'Kromatin, sudah disalin', di: v3(0.1, -0.3, 0.8), ke: [-26, 96] }, { teks: 'Selubung inti', di: v3(-0.85, 0.82), ke: [-46, -50] }]
  if (t < 1.5) return [{ teks: 'Sepasang homolog', di: titik(kr[0], 0.2), ke: [-54, -52] }, { teks: 'Pindah silang', di: titik(kr[5], 0.2), ke: [70, 60] }]
  if (t < 2.5) return [{ teks: 'Homolog dari ibu', di: titik(kr[0], 0.35), ke: [o.balik[0] ? 70 : -70, -44] }, { teks: 'Homolog dari ayah', di: titik(kr[2], 0.35), ke: [o.balik[0] ? -70 : 70, -44] }, { teks: 'Benang spindel', di: v3(1.15, -0.5), ke: [20, 74] }]
  if (t < 3.6) return [{ teks: 'Dua kromatid, tetap menempel', di: titik(kr[2], 0.2), ke: [10, -66] }]
  if (t < 4.6) {
    const x = daftar.length === 2 ? daftar[1].pusat[0] : daftar[0].c
    const isi = proses === 'gagal' ? ['3 kromosom', '1 kromosom'] : ['Sel haploid', 'Sel haploid']
    return [-1, 1].map((sisi, i) => ({ teks: isi[i], di: v3(sisi * x, 1.5), ke: [sisi * -8, -30] }))
  }
  if (t < 6.5) return [{ teks: 'Kromatid saudara', di: titik(kr[1], 0.2), ke: [-40, -88] }, { teks: 'Benang spindel', di: v3(sp[1]?.pusat[0] ?? 1.62, -0.75), ke: [40, 84] }]
  if (t < 7.75) return [{ teks: 'Kromatid saudara berpisah', di: titik(kr[1], 0.2), ke: [30, -62] }]
  const isi = proses === 'gagal' ? ['n + 1', 'n + 1', 'n - 1', 'n - 1'] : ['n', 'n', 'n', 'n']
  return [[-1, 1], [-1, -1], [1, 1], [1, -1]].map(([x, y], i) => ({ teks: isi[i], di: v3(x * (Math.abs(daftar[0].pusat[0]) + 0.92), y * (daftar[0].c + 0.86)), ke: [0, 0], jenis: 'gen' }))
}

function adeganSel(): Adegan & { sel: SelMembelah } {
  const s = buatSelMembelah()
  let tuju: Keadaan = s.keadaan
  const adegan: Adegan & { sel: SelMembelah } = {
    sel: s,
    grup: s.grup,
    kotak: [4.8, 4.8, 0],
    awal: [0.1, -0.12],
    tetap: true,
    label: [],
    atur(a, langsung) {
      const lama = tuju
      tuju = {
        proses: (a.proses as Keadaan['proses']) ?? (a.mode === 'meiosis' || a.mode === 'acak' ? 'meiosis' : 'mitosis'),
        t: Number(a.t),
        sel: a.sel === 'tumbuhan' ? 'tumbuhan' : 'hewan',
        balik: [a.balik1 === true, a.balik2 === true],
      }
      const lain = lama.proses !== tuju.proses
      s.keadaan = { ...tuju, t: langsung || lain ? tuju.t : s.keadaan.t }
      if (!langsung && !lain) s.balikkan(lama.balik)
      letak()
    },
    detak(dt, waktu) {
      s.detak(dt, waktu)
      if (s.keadaan.t !== tuju.t) {
        s.keadaan = { ...s.keadaan, t: kejar(s.keadaan.t, tuju.t, dt) }
        letak()
      }
      adegan.label = s.label
    },
  }
  function letak() {
    s.pasang(s.keadaan)
    ;[adegan.kotak[0], adegan.kotak[1]] = s.batas
    adegan.label = s.label
  }
  return adegan
}

/** Mitosis dan meiosis I berdampingan, dengan sumbu pembelahan tegak supaya muat di layar sempit. */
function buatBanding(): Adegan {
  const grup = new THREE.Group()
  const dua = [buatSelMembelah(), buatSelMembelah()]
  dua.forEach((s, i) => {
    s.grup.rotation.z = Math.PI / 2
    s.grup.position.x = i ? 2.45 : -2.45
    grup.add(s.grup)
  })
  let kini = 0
  let tuju = 0
  const adegan: Adegan = {
    grup,
    kotak: [9.4, 6.9, 0.25],
    awal: [0.06, 0],
    tetap: true,
    label: [],
    atur(a, langsung) {
      tuju = clamp(Number(a.t), 0, 3)
      if (langsung) kini = tuju
      letak()
    },
    detak(dt, waktu) {
      for (const s of dua) s.detak(dt, waktu)
      if (kini === tuju) return
      kini = kejar(kini, tuju, dt, 0.7)
      letak()
    },
  }
  function letak() {
    dua.forEach((s, j) => s.pasang({ proses: j ? 'meiosis' : 'mitosis', t: waktuBanding(j, kini), sel: 'hewan', balik: [false, false] }))
    const tinggi = 2.05 + lunak(kini - 1.6) * 1.05
    const judul = (x: number, teks: string): Label => ({ teks, di: v3(x, tinggi + 0.42), ke: [0, 0], jenis: 'judul' })
    adegan.label = [judul(-2.45, 'Mitosis'), judul(2.45, 'Meiosis I')]
    const kotak = 5 + lunak(kini - 1.6) * 2
    adegan.kotak[1] = kotak
    const tunjuk = (s: SelMembelah, n: number, teks: string, ke: Label['ke']): Label => {
      const p = titik(kromatid(s.keadaan)[n])
      return { teks, di: v3(s.grup.position.x - p.y, p.x, p.z), ke }
    }
    if (Math.abs(kini - 1) < 0.35) adegan.label.push(tunjuk(dua[0], 4, 'Satu-satu', [-26, 74]), tunjuk(dua[1], 4, 'Berpasangan', [26, 74]))
    if (Math.abs(kini - 2) < 0.4) adegan.label.push(tunjuk(dua[0], 4, 'Kromatid saudara berpisah', [-34, 74]), tunjuk(dua[1], 4, 'Homolog berpisah', [-10, 74]))
  }
  letak()
  return adegan
}

// ================================================================ Pindah silang
function buatTukar(): Adegan {
  const grup = new THREE.Group()
  const tali = Array.from({ length: 4 }, () => new Tali(120, 12))
  const sentromer = tali.map(() => gambar([[bola(0.085), KUNING]]))
  grup.add(...tali.map((t) => t.mesh), ...sentromer)
  const TINGGI = 3.5
  // Leptoten, zigoten, pakiten, diploten, diakinesis.
  const JARAK = [1.25, 0, 0.4, 0.78, 0.86]
  const ANTAR = [0.07, 0.11, 0.17, 0.19, 0.24]
  const TEBAL = [0.05, 0.08, 0.125, 0.15, 0.195]
  const di = { tahap: 1, titik: 0.5, tukar: 0 }
  let tuju = { ...di }
  const pada = (nilai: number[]) => {
    const i = Math.min(3, Math.floor(di.tahap))
    return lerp(nilai[i], nilai[i + 1], lunak(di.tahap - i))
  }
  function letak() {
    const o = pada(ANTAR)
    const r = pada(TEBAL)
    const tersambung = di.tukar > 0.5
    const kiasma = lunak(di.tukar) * lunak(di.tahap - 2)
    const jarak = (v: number) => {
      const i = Math.min(3, Math.floor(di.tahap))
      const nilai = (n: number) => (n === 1 ? lerp(0.42, 1.2, lunak((v - 0.15) / 0.75)) : JARAK[n])
      const d = lerp(nilai(i), nilai(i + 1), lunak(di.tahap - i))
      // Di kiasma kedua homolog masih tersangkut, jadi jaraknya merapat.
      return lerp(d, lerp(0.46, d, lunak((Math.abs(v - di.titik) - 0.05) / 0.24)), kiasma)
    }
    const huruf: Label[] = []
    tali.forEach((t, i) => {
      const h = i >> 1 ? 1 : -1
      const dalam = i === 1 || i === 2
      const lebih = i === 0 || i === 3 ? o : -o
      const silang = (v: number) => (dalam && tersambung ? lunak((v - di.titik + 0.085) / 0.17) : 0)
      const garis = (v: number, p: THREE.Vector3) => {
        const w = silang(v)
        const x = h * (jarak(v) + lebih)
        const goyang = 0.09 * (1 - lunak(di.tahap)) * Math.sin(v * 15 + i * 0.4 + (i >> 1) * 2)
        p.set(lerp(x, -x, w) + goyang, TINGGI * (0.5 - v), Math.sin(Math.PI * w) * 0.17 * h + goyang * 0.8)
      }
      // Putus dulu, lalu tersambung ke pasangannya.
      const putus = Math.sin(Math.PI * di.tukar)
      t.bentuk(
        garis,
        (v) => r * (1 + 0.07 * Math.sin(v * 100)) * (1 - 0.3 * Math.sin(Math.PI * silang(v))) * ujung(v, r / TINGGI) * (dalam ? 1 - 0.95 * putus * Math.exp(-(((v - di.titik) / 0.035) ** 2)) : 1),
        (v) => WARNA[(h > 0 ? 1 : 0) ^ (dalam && tersambung && v > di.titik ? 1 : 0)],
      )
      const p = v3(0, 0)
      garis(0.24, p)
      sentromer[i].position.copy(p).add(v3(0, 0, r * 0.75))
      sentromer[i].scale.setScalar(r / 0.125)
      for (const [gen, v] of Object.entries(GEN)) {
        garis(v, p)
        const biru = (h > 0) !== (dalam && tersambung && v > di.titik)
        // Kedua kromatid masih rapat dan alelnya sama: cukup satu huruf.
        if (!dalam && !tersambung && di.tahap < 2.5) continue
        huruf.push({ teks: biru ? gen.toLowerCase() : gen, di: p.clone().add(v3(0, 0, r)), ke: [0, 0], jenis: 'gen' })
      }
    })
    adegan.label = huruf
    if (tersambung) adegan.label.push({ teks: di.tahap > 2.5 ? 'Kiasma' : 'Titik tukar', di: v3(0, TINGGI * (0.5 - di.titik), 0.15), ke: [118, 22] })
    adegan.label.push({ teks: 'Dari ibu', di: v3(-pada([1.25, 0.6, 0.55, 0.9, 1]), 1.72), ke: [-34, -34] }, { teks: 'Dari ayah', di: v3(pada([1.25, 0.6, 0.55, 0.9, 1]), 1.72), ke: [34, -34] })
  }
  const adegan: Adegan = {
    grup,
    kotak: [4.4, 4.7, 0.08],
    awal: [0, 0],
    tetap: true,
    label: [],
    atur(a, langsung) {
      tuju = { tahap: clamp(Number(a.tahap), 0, 4), titik: Number(a.titik), tukar: a.tukar ? 1 : 0 }
      if (langsung) Object.assign(di, tuju)
      letak()
    },
    detak(dt) {
      if (di.tahap === tuju.tahap && di.titik === tuju.titik && di.tukar === tuju.tukar) return
      di.tahap = kejar(di.tahap, tuju.tahap, dt)
      di.titik = kejar(di.titik, tuju.titik, dt, 0.4)
      di.tukar = kejar(di.tukar, tuju.tukar, dt, 1.6)
      letak()
    },
  }
  return adegan
}

/** Beberapa adegan dalam satu panggung; yang tampil ditentukan oleh pengaturannya. */
function gabung(pilih: (a: Atur) => string, buat: Record<string, () => Adegan>): Adegan {
  const grup = new THREE.Group()
  const jadi: Record<string, Adegan> = {}
  const ambil = (nama: string) => {
    if (!jadi[nama]) {
      jadi[nama] = buat[nama]()
      grup.add(jadi[nama].grup)
    }
    return jadi[nama]
  }
  let kini: Adegan | undefined
  return {
    grup,
    tetap: true,
    get awal() {
      return kini?.awal ?? [0, 0]
    },
    get kotak() {
      return kini?.kotak ?? [5, 5, 0]
    },
    get label() {
      return kini?.label ?? []
    },
    atur(a, langsung) {
      const baru = ambil(pilih(a))
      baru.atur(a, langsung || baru !== kini)
      kini = baru
      for (const x of Object.values(jadi)) x.grup.visible = x === kini
    },
    detak(dt, waktu, hidup, arah) {
      kini?.detak(dt, waktu, hidup, arah)
    },
  }
}

export function buatAdegan(bagian: string): Adegan {
  if (bagian === 'kromosom') return buatUraian()
  if (bagian === 'meiosis') return gabung((a) => (a.mode === 'banding' ? 'banding' : 'sel'), { banding: buatBanding, sel: adeganSel })
  if (bagian === 'variasi') return gabung((a) => (a.mode === 'tukar' ? 'tukar' : 'sel'), { tukar: buatTukar, sel: adeganSel })
  return adeganSel()
}
