import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { BIRU, KUNING, MERAH, datar, kromatid as geoKromatid } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, cat, gambar, pipa, rakit, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { BASA, buatSelMembelah } from '../adegan.ts'
import { campurKromatid, kromatid, lunak, type Keadaan } from '../gerak.ts'
import { CETAKAN, PASANGAN, RUANG, langkahKini, type Basa, type IdLatih, type IdRuang, type Main, type RuangIsi } from './aturan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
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
/** Ruang yang dikerjakan dari depan: benda diseret dengan kursor. */
export type Kerja = {
  /** Lebar, tinggi, dan pusat bidang yang harus muat di layar. */
  kotak: [number, number, number, number]
  /** Yang sebaiknya dipegang atau dituju sekarang. */
  bidik: () => { di: THREE.Vector3; r: number; kena: boolean } | null
  tekan: (p: Titik) => void
  gerak: (p: Titik) => void
  /** `ketuk`: ditekan lalu dilepas di tempat yang sama. */
  lepas: (p: Titik, ketuk: boolean) => void
  /** Langkah yang ditahan, sudah berjalan sejauh `u` (0 sampai 1). `latih`: gerakan yang sedang dilatih. */
  alirkan: (u: number, latih?: IdLatih) => void
  /** Mengerjakan satu langkah tanpa menyeret, untuk tombol dan keyboard. */
  bantu: (aksi: string) => void
}
export type Ruang = {
  grup: THREE.Group
  latar: '--latar-sel' | '--latar-molekul'
  kabut: [number, number]
  label: Label[]
  terapkan: (m: Main) => void
  detak: (dt: number, waktu: number) => void
  terbang?: Terbang
  kerja?: Kerja
}

/** Titik ke-i dari n yang tersebar rata di permukaan bola. */
const sebar = (i: number, n: number) => {
  const y = 1 - (2 * (i + 0.5)) / n
  const s = Math.sqrt(1 - y * y)
  return v3(Math.cos(i * 2.39996) * s, y, Math.sin(i * 2.39996) * s)
}
const HADAP = v3(0, 0, 1)
const TEGAK = v3(0, 1)
const ruangIsi = (id: IdRuang) => RUANG.find((r) => r.id === id) as RuangIsi
const putarKe = (dari: THREE.Vector3, ke: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(dari, ke)
function tabur(geo: THREE.BufferGeometry, n: number, letak: (i: number) => { di: THREE.Vector3; besar: number; putar?: THREE.Quaternion }) {
  const m = new THREE.InstancedMesh(geo, cat, n)
  const lurus = new THREE.Quaternion()
  for (let i = 0; i < n; i++) {
    const { di, besar, putar = lurus } = letak(i)
    m.setMatrixAt(i, new THREE.Matrix4().compose(di, putar, v3(besar, besar, besar)))
  }
  m.computeBoundingSphere()
  return m
}

// ================================================================ 1. Di dalam sel
function ruangSel(): Ruang {
  const grup = new THREE.Group()
  const R = 26
  const RI = 8

  const kulit = new THREE.Mesh(new THREE.SphereGeometry(R + 0.4, 48, 32), new THREE.MeshBasicMaterial({ color: '#6fc79a', transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false }))
  // Kepala fosfolipid yang berjajar rapat di membran.
  grup.add(kulit, tabur(rakit([[new THREE.IcosahedronGeometry(0.62, 2), '#8ed1ab']]), 1500, (i) => ({ di: sebar(i, 1500).multiplyScalar(R), besar: 0.9 + (i % 3) * 0.1 })))

  const gerbang = v3(-0.28, 0.1, 0.95).normalize()
  const pori: Bagian[] = [[new THREE.SphereGeometry(RI, 72, 48), '#8fc3f5']]
  for (let i = 0; i < 90; i++) {
    const d = sebar(i, 90)
    if (d.angleTo(gerbang) < 0.32) continue
    const q = putarKe(HADAP, d)
    const p = d.clone().multiplyScalar(RI)
    pori.push([new THREE.TorusGeometry(0.42, 0.15, 7, 16).applyQuaternion(q).translate(p.x, p.y, p.z), '#5a9fe0'], [new THREE.CircleGeometry(0.4, 16).translate(0, 0, 0.04).applyQuaternion(q).translate(p.x, p.y, p.z), '#1f4a7a'])
  }
  const pintu = gambar([[new THREE.TorusGeometry(1.25, 0.34, 12, 36), KUNING], ...Array.from({ length: 8 }, (_, i): Bagian => [bola(0.3, Math.cos((i * Math.PI) / 4) * 1.25, Math.sin((i * Math.PI) / 4) * 1.25, 0.22), '#f5a800'])])
  const lubang = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), datar('#1f3f66'))
  pintu.add(lubang)
  pintu.position.copy(gerbang).multiplyScalar(RI + 0.06)
  pintu.quaternion.copy(putarKe(HADAP, gerbang))
  grup.add(gambar(pori), pintu)

  // Sentrosom: dua sentriol, masing-masing sembilan tripel tabung.
  const sentriol = () => {
    const b: Bagian[] = []
    for (let i = 0; i < 9; i++)
      for (let k = 0; k < 3; k++) {
        const a = (i / 9) * Math.PI * 2 + k * 0.17
        const r = 0.62 + k * 0.17
        b.push([new THREE.CylinderGeometry(0.1, 0.1, 2.3, 8).translate(Math.cos(a) * r, 0, Math.sin(a) * r), k % 2 ? '#f5a800' : KUNING])
      }
    return b
  }
  const sentrosom = new THREE.Group()
  sentrosom.position.set(9, 6.5, 7)
  const satu = gambar(sentriol())
  const dua = gambar(sentriol())
  satu.position.set(-0.9, 0.5, 0)
  dua.rotation.z = Math.PI / 2
  dua.position.set(1.2, -0.9, 0)
  const awan = new THREE.Mesh(new THREE.SphereGeometry(2.7, 36, 24), selaput(KUNING, 0.93, 0.14))
  awan.renderOrder = 2
  const serat = Array.from({ length: 16 }, (_, i): Bagian => {
    const d = sebar(i, 16)
    const p = 4.5 + (i % 4) * 1.2
    return [pipa([d.clone().multiplyScalar(2.4), d.clone().multiplyScalar(p * 0.6).add(v3(0.4, 0.5)), d.clone().multiplyScalar(p)], 0.06, 14, 5), '#1967d6']
  })
  const benang = new THREE.Mesh(rakit(serat), cat)
  sentrosom.add(satu, dua, awan, benang)

  const geoMito = rakit([
    [new THREE.CapsuleGeometry(1.35, 3, 10, 28).rotateZ(Math.PI / 2), '#ef9a4a'],
    [pipa(Array.from({ length: 34 }, (_, i) => v3(-2.2 + (i / 33) * 4.4, Math.sin(i * 1.55) * 0.55, 1.36 - Math.abs(-2.2 + (i / 33) * 4.4) * 0.05 - Math.sin(i * 1.55) ** 2 * 0.1)), 0.13, 130, 7), '#ffe0b8'],
  ])
  const MITO = [[-12, -4, 9, 0.5], [13, -9, 2, -0.7], [-6, 14, 8, 1.1], [4, -15, 10, 0.2], [-15, 5, -9, 0.9], [10, 9, -14, -0.4], [-4, -13, -13, 0.6]] as const
  const mito = MITO.map(([x, y, z, a]) => {
    const m = gambar(geoMito)
    m.position.set(x, y, z)
    m.rotation.set(0.1, x < 0 ? 0.35 : -0.35, a)
    grup.add(m)
    return m
  })

  const arahM = v3(0.8, -0.25, 0.55).normalize()
  const saluran = gambar(Array.from({ length: 6 }, (_, i): Bagian => [new THREE.CapsuleGeometry(0.62, 2.6, 6, 14).translate(Math.cos((i * Math.PI) / 3) * 1.05, 0, Math.sin((i * Math.PI) / 3) * 1.05), i % 2 ? MERAH : '#ff8f7f']))
  saluran.position.copy(arahM).multiplyScalar(R - 0.6)
  saluran.quaternion.copy(putarKe(TEGAK, arahM))

  // Butir energi yang keluar dari mitokondria saat diperiksa.
  const energi = new THREE.InstancedMesh(rakit([[new THREE.IcosahedronGeometry(0.24, 1), KUNING]]), cat, 20)
  energi.frustumCulled = energi.visible = false
  grup.add(energi)

  const ribosom = tabur(rakit([[bola(0.17), '#8f8bff'], [bola(0.11, 0, 0.17), '#d3d0ff']]), 260, (i) => {
    const d = sebar(i, 260)
    return { di: d.multiplyScalar(9.6 + ((i * 37) % 100) * 0.15), besar: 0.8 + (i % 5) * 0.16 }
  })
  grup.add(sentrosom, saluran, ribosom)
  function sebarEnergi(u: number) {
    energi.visible = u < 1
    for (let i = 0; i < energi.count; i++) {
      const p = sebar(i, energi.count).multiplyScalar(1.8 + u * (3 + (i % 3))).add(mito[0].position)
      energi.setMatrixAt(i, new THREE.Matrix4().makeScale(...(Array(3).fill(Math.sin(u * Math.PI)) as [number, number, number])).setPosition(p))
    }
    energi.instanceMatrix.needsUpdate = true
  }

  return {
    grup,
    latar: '--latar-sel',
    kabut: [13, 46],
    label: [],
    terapkan() {},
    detak(_dt, waktu) {
      ribosom.rotation.y = waktu * 0.012
      mito.forEach((m, i) => (m.position.y = MITO[i][1] + Math.sin(waktu * 0.5 + i) * 0.25))
      satu.rotation.y = dua.rotation.x = waktu * 0.15
    },
    terbang: {
      awal: v3(1, 3, 20.5),
      laju: 8,
      halang: RI * 0.92,
      luar: R - 5,
      pintu: gerbang.clone().multiplyScalar(RI + 0.4),
      sasaran: [
        { id: 'inti', di: pintu.position, r: 1.7, dari: gerbang.clone().multiplyScalar(17), benda: pintu, peraga: (u) => pintu.quaternion.copy(putarKe(HADAP, gerbang)).multiply(new THREE.Quaternion().setFromAxisAngle(HADAP, lunak(u) * Math.PI)) },
        { id: 'sentrosom', di: sentrosom.position, r: 2.4, dari: v3(9.5, 7.5, 16), benda: sentrosom, peraga: (u) => benang.scale.setScalar(Math.max(benang.scale.x, 1 + 0.7 * lunak(u))) },
        { id: 'mitokondria', di: mito[0].position, r: 2.4, dari: v3(-9.5, -2.5, 18), benda: mito[0], peraga: sebarEnergi },
        { id: 'membran', di: saluran.position, r: 2.2, dari: arahM.clone().multiplyScalar(15.5), benda: saluran, peraga: (u) => saluran.scale.set(1 - 0.4 * Math.sin(u * Math.PI), 1, 1 - 0.4 * Math.sin(u * Math.PI)) },
      ],
      batas(p) {
        if (p.length() < RI + 2) p.setLength(RI + 2)
      },
    },
  }
}

// ================================================================ 2. Menyalin DNA
const PURIN = 1.45
const PIRIMIDIN = 1
const LAMA = MERAH
const BARU = '#ffb3a8'
/** Tangga basa. Menempel di titik nol dan mengarah ke bawah; banyaknya tonjolan sama dengan banyaknya ikatan hidrogen. */
function geoBasa(b: Basa) {
  const p = b === 'A' || b === 'G' ? PURIN : PIRIMIDIN
  const n = b === 'A' || b === 'T' ? [-0.17, 0.17] : [-0.24, 0, 0.24]
  return rakit([[new RoundedBoxGeometry(0.76, p, 0.44, 4, 0.12).translate(0, -p / 2, 0), BASA[b]], ...n.map((x): Bagian => [new THREE.CapsuleGeometry(0.07, 0.14, 4, 10).translate(x, -p - 0.02, 0), '#fffcf4'])])
}
function ruangDna(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  grup.add(isi)
  const H = 1.15 // jarak antarbasa
  const P = 1.36 // jari-jari pilinan
  const TEPI = 10
  const geo = { A: geoBasa('A'), T: geoBasa('T'), G: geoBasa('G'), C: geoBasa('C') }
  const basa = (i: number): Basa => CETAKAN[i] ?? ('ATGC'[(((i * 7 + ((i * i) % 5)) % 4) + 4) % 4] as Basa)

  const tali = [LAMA, LAMA, BARU, BARU].map((w) => {
    const t = new Tali(120, 9)
    isi.add(t.mesh)
    return { t, w: new THREE.Color(w) }
  })
  const anak = Array.from({ length: (TEPI * 2 + 2) * 4 }, () => {
    const m = gambar(geo.A)
    isi.add(m)
    return m
  })
  const pilin = (d: number) => (d > 0.4 ? (d - 0.4) * 0.56 : d < -2.6 ? (d + 2.6) * 0.56 : 0)
  const buka = (d: number) => 2.15 * lunak(-d / 1.3)

  const TUTUP = -11 // garpunya masih di luar layar
  let f = TUTUP // letak garpu: tempat kedua untai terbuka
  let tujuF = TUTUP
  let langkah = 0
  let terbuka = false
  let tamat = false
  const terisi = () => (tamat ? f - 0.4 : terbuka ? langkah : f - 1)
  const slot = v3(0, buka(-1) - P, 0)

  function letak() {
    const pusat = clamp(f - 1, 0, CETAKAN.length + 1)
    isi.position.x = -pusat * H
    const batas = terisi()
    let n = 0
    const taruh = (b: Basa, i: number, tengah: number, sudut: number, sisi: 1 | -1, ada: boolean) => {
      const m = anak[n++]
      m.visible = ada
      if (!ada) return
      m.geometry = (m.children[0] as THREE.Mesh).geometry = geo[b]
      const a = sisi > 0 ? sudut : sudut + Math.PI
      m.position.set(i * H, tengah + Math.cos(a) * P, Math.sin(a) * P)
      m.rotation.x = a
    }
    for (let i = Math.floor(pusat) - TEPI + 1; i <= Math.floor(pusat) + TEPI + 2; i++) {
      const d = i - f
      const s = buka(d)
      const a = pilin(d)
      taruh(basa(i), i, s, a, 1, true)
      taruh(PASANGAN[basa(i)], i, -s, a, -1, true)
      taruh(PASANGAN[basa(i)], i, s, a, -1, i < batas)
      taruh(basa(i), i, -s, a, 1, i < batas)
    }
    const rentang = (dari: number, ke: number, sisi: 1 | -1, atas: 1 | -1) => (u: number, p: THREE.Vector3) => {
      const i = lerp(dari, ke, u)
      const a = pilin(i - f) + (sisi > 0 ? 0 : Math.PI)
      p.set(i * H, atas * buka(i - f) + Math.cos(a) * P, Math.sin(a) * P)
    }
    const [kiri, kanan] = [pusat - TEPI + 0.5, pusat + TEPI + 1.5]
    const baru = Math.min(kanan, batas - 0.55)
    const garis = [rentang(kiri, kanan, 1, 1), rentang(kiri, kanan, -1, -1), rentang(kiri, baru, -1, 1), rentang(kiri, baru, 1, -1)]
    tali.forEach(({ t, w }, i) => {
      t.mesh.visible = i < 2 || baru > kiri + 0.2
      if (t.mesh.visible) t.bentuk(garis[i], () => 0.2, () => w)
    })
  }

  // Empat basa bebas di bawah, siap diseret.
  const DEKAT = 1.4
  const bebas = (['A', 'T', 'G', 'C'] as Basa[]).map((b, i) => {
    const m = gambar(mergeGeometries([geo[b], rakit([[bola(0.26), BARU]])]))
    m.rotation.x = Math.PI
    grup.add(m)
    const rumah = v3((i - 1.5) * 1.95, -6.7, DEKAT)
    m.position.copy(rumah)
    return { b, m, rumah, tuju: rumah.clone(), besar: 0, kirim: false }
  })
  let dipegang: (typeof bebas)[number] | null = null
  const selisih = v3(0, 0)
  let kursor: Titik | null = null
  const tengahBasa = (x: (typeof bebas)[number]) => x.m.position.clone().add(v3(0, 0.7))
  const terdekat = (p: Titik) => {
    let hasil: (typeof bebas)[number] | null = null
    let min = 80
    for (const x of bebas) {
      const q = alat.keLayar(tengahBasa(x))
      const d = Math.hypot(q.x - p.x, q.y - p.y)
      if (d < min) [min, hasil] = [d, x]
    }
    return hasil
  }
  const diSlot = (p: Titik) => {
    const q = alat.keLayar(slot.clone().add(v3(0, 0.6)))
    return Math.hypot(q.x - p.x, q.y - p.y) < 105
  }
  function pasang(x: (typeof bebas)[number]) {
    const lama = langkah
    x.kirim = false
    alat.tindak(x.b)
    x.tuju.copy(x.rumah)
    if (langkah === lama) return
    // Basanya sekarang bagian dari untai baru; penggantinya tumbuh di tempat asal.
    x.m.position.copy(x.rumah)
    x.besar = 0
  }
  const kirim = (x: (typeof bebas)[number]) => {
    if (tamat) return
    x.kirim = true
    x.tuju.copy(slot)
    if (alat.still) pasang(x)
  }

  const ruang: Ruang = {
    grup,
    latar: '--latar-molekul',
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah } = langkahKini(ruangIsi('dna'), m)
      terbuka = ke > 0
      tamat = ke > 1
      langkah = tamat ? CETAKAN.length : sudah
      tujuF = tamat ? CETAKAN.length + 13 : terbuka ? langkah + 1 : TUTUP
      if (alat.still) f = tujuF
      letak()
    },
    detak(dt, waktu) {
      if (Math.abs(f - tujuF) > 1e-3) {
        f = tamat ? Math.min(tujuF, f + dt * 5) : alat.still ? tujuF : damp(f, tujuF, 5, dt)
        letak()
      }
      grup.rotation.x = alat.still ? 0 : Math.sin(waktu * 0.4) * 0.025
      bebas.forEach((x, i) => {
        x.besar = alat.still ? (tamat || !terbuka ? 0 : 1) : damp(x.besar, tamat || !terbuka ? 0 : x === dipegang ? 1.12 : 1, 9, dt)
        x.m.visible = x.besar > 0.03
        x.m.scale.setScalar(x.besar)
        const laju = x === dipegang ? 26 : x.kirim ? 8 : 10
        const apung = x === dipegang || x.kirim || alat.still ? 0 : Math.sin(waktu * 1.6 + i * 1.4) * 0.1
        for (const s of ['x', 'y', 'z'] as const) x.m.position[s] = damp(x.m.position[s], x.tuju[s] + (s === 'y' ? apung : 0), laju, dt)
        x.m.rotation.z = damp(x.m.rotation.z, x === dipegang ? clamp((x.tuju.x - x.m.position.x) * 0.5, -0.4, 0.4) : 0, 10, dt)
        if (x.kirim && x.m.position.distanceTo(slot) < 0.12) pasang(x)
      })
      const huruf = (teks: string, di: THREE.Vector3): Label => ({ teks, di, ke: [0, 0], jenis: 'gen' })
      ruang.label = tamat ? [] : bebas.filter((x) => x.besar > 0.6).map((x) => huruf(x.b, x.m.position.clone().add(v3(0, 0.62, 0.3))))
      if (!terbuka) ruang.label = f < -8 ? [{ teks: 'DNA yang masih terpilin', di: v3(1.2, P * 0.7, 0.9), ke: [60, -90] }] : []
      if (Math.abs(f - tujuF) < 0.4 && terbuka && !tamat) {
        for (let i = Math.max(0, langkah - 2); i <= langkah; i++) {
          const [x, s] = [(i - f + 1) * H, buka(i - f)]
          ruang.label.push(huruf(basa(i), v3(x, s + P - 0.62, 0.3)))
          if (i < langkah) ruang.label.push(huruf(PASANGAN[basa(i)], v3(x, s - P + 0.55, 0.3)))
        }
        ruang.label.push({ teks: 'Untai lama', di: v3(-3 * H, -buka(-4) - P * 0.9, 0.5), ke: [-60, 44] }, { teks: 'Untai baru', di: v3(-3 * H, -buka(-4) + P * 0.86, 0.6), ke: [-70, 2] })
      }
      if (tamat && f > CETAKAN.length + 4) ruang.label = [{ teks: 'Salinan pertama', di: v3(0, buka(-9) - P - 0.45), ke: [0, 0], jenis: 'judul' }, { teks: 'Salinan kedua', di: v3(0, -buka(-9) - P - 0.6), ke: [0, 0], jenis: 'judul' }]
    },
    kerja: {
      kotak: [8.6, 11.4, 0, -1.95],
      bidik: () => (tamat || !terbuka ? null : { di: slot.clone().add(v3(0, 0.6)), r: 0.95, kena: !!dipegang && !!kursor && diSlot(kursor) }),
      tekan(p) {
        const x = tamat || !terbuka ? null : terdekat(p)
        if (!x) return
        dipegang = x
        x.kirim = false
        kursor = p
        selisih.copy(x.m.position).sub(alat.keBidang(p, DEKAT))
      },
      gerak(p) {
        kursor = p
        if (dipegang) dipegang.tuju.copy(alat.keBidang(p, DEKAT)).add(selisih)
      },
      lepas(p, ketuk) {
        const x = dipegang
        dipegang = null
        if (!x) return
        if (ketuk || diSlot(p)) kirim(x)
        else x.tuju.copy(x.rumah)
      },
      alirkan(u) {
        tujuF = lerp(TUTUP, 1, u)
      },
      bantu(b) {
        const x = bebas.find((y) => y.b === b)
        if (x && terbuka) kirim(x)
      },
    },
  }
  letak()
  return ruang
}

// ================================================================ 3. Kromosom raksasa
function ruangKromosom(): Ruang {
  const grup = new THREE.Group()
  const T = 15
  const sumbu = (s: number, t: number) => v3(s * (2.5 + 6 * Math.abs(t) ** 1.7), t * T, 1.1 * Math.sin(t * 3 + s))
  const ramping = (t: number) => 1 - 0.42 * Math.exp(-((t / 0.1) ** 2))
  const PUTARAN = 25
  /** Serat kromatin yang menggulung mengelilingi sumbu kromatid. */
  const gulung = (s: number, dari: number, ke: number) => {
    const n = Math.round(PUTARAN * (ke - dari) * 0.5 * 18)
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = lerp(dari, ke, i / n)
      const p = sumbu(s, t)
      const arah = sumbu(s, t + 0.01).sub(sumbu(s, t - 0.01)).normalize()
      const luar = v3(0, 0, 1).cross(arah).normalize()
      const naik = arah.clone().cross(luar)
      const a = t * PUTARAN * Math.PI * s
      const r = 2.1 * ramping(t) * Math.sqrt(Math.max(0.04, 1 - Math.max(0, (Math.abs(t) - 0.9) / 0.1) ** 2 * 0.85))
      return p.addScaledVector(luar, Math.cos(a) * r).addScaledVector(naik, Math.sin(a) * r)
    })
  }
  const belahan = [-1, 1].map((s) => {
    const lengan: Bagian[] = []
    const badan = gulung(s, -0.88, 0.88)
    lengan.push([pipa(badan, 0.74, badan.length * 2, 9), MERAH], [pipa(Array.from({ length: 30 }, (_, i) => sumbu(s, lerp(-0.94, 0.94, i / 29))), 1.25, 60, 12), '#c9483a'])
    for (const u of [-1, 1]) {
      const g = u > 0 ? gulung(s, 0.88, 1) : gulung(s, -1, -0.88).reverse()
      lengan.push([pipa(g, 0.8, g.length * 4, 9), '#8f8bff'], [bola(1.5, ...sumbu(s, u * 0.985).toArray()), '#8f8bff'], [bola(0.84, ...g.at(-1)!.toArray()), '#8f8bff'])
    }
    return gambar(lengan)
  })
  // Kohesin melingkari kedua kromatid di sentromer.
  const kohesin = gambar([-1.5, 0, 1.5].map((y): Bagian => [new THREE.TorusGeometry(3.1, 0.36, 10, 56).scale(1.18, 0.72, 1).rotateX(Math.PI / 2).translate(0, y, 0), '#4fb48c']))
  const kinetokor = [-1, 1].map((s) => {
    const m = gambar([[cakram(1.35, 0.7).rotateZ(Math.PI / 2), KUNING], [cakram(0.85, 0.5).rotateZ(Math.PI / 2).translate(s * 0.5, 0, 0), '#f5a800']])
    m.position.set(s * 4.55, 0, 0)
    return m
  })
  grup.add(...belahan, kohesin, ...kinetokor)
  // Muncul saat bagiannya diperiksa: benang spindel di kinetokor, dan pelindung di keempat ujung.
  const spindel = [-1, 1].map((s) => {
    const m = gambar([[pipa([v3(0, 0), v3(s * 12, 0.5, -2), v3(s * 26, 0, -6)], 0.26, 30, 8), '#1967d6']])
    m.position.set(s * 5.2, 0, 0)
    m.scale.setScalar(0.001)
    return m
  })
  const pelindung = [-1, 1].flatMap((s) =>
    [-1, 1].map((u) => {
      const m = gambar([[new THREE.TorusGeometry(2.7, 0.24, 10, 44).rotateX(Math.PI / 2), KUNING]])
      m.position.copy(sumbu(s, u * 0.94))
      m.scale.setScalar(0.001)
      return m
    }),
  )
  grup.add(...spindel, ...pelindung)
  const muncul = (daftar: THREE.Object3D[]) => (u: number) => daftar.forEach((m) => m.scale.setScalar(Math.max(m.scale.x, lunak(u), 0.001)))

  // Satu lengkung serat yang masih longgar, cukup dekat untuk melihat nukleosomnya.
  const bagian: Bagian[] = []
  const benang = [sumbu(1, -0.45).add(v3(1.5, 0, 1.6))]
  const manik = [v3(9.5, -5.2, 5), v3(13, -4.2, 6.5), v3(16.2, -6, 6)]
  for (const p of manik) {
    for (const lapis of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const a = (k + (lapis > 0 ? 0.5 : 0)) * (Math.PI / 2)
        bagian.push([bola(0.62, p.x + Math.cos(a) * 0.5, p.y + lapis * 0.36, p.z + Math.sin(a) * 0.5), k % 2 ? '#b9b5ff' : '#d3d0ff'])
      }
    for (let k = 0; k <= 26; k++) {
      const a = Math.PI + (k / 26) * 1.65 * Math.PI * 2
      benang.push(v3(p.x + Math.cos(a) * 1.26, p.y + lerp(0.5, -0.5, k / 26), p.z + Math.sin(a) * 1.26))
    }
  }
  benang.push(v3(19, -5, 5), v3(22, -7.5, 3))
  bagian.push([pipa(benang, 0.17, 420, 8), MERAH], [bola(0.2, ...benang.at(-1)!.toArray()), MERAH])
  const untai = gambar(bagian)
  grup.add(untai)

  // Kromosom lain di kejauhan, supaya terasa ini hanya satu dari sekian banyak.
  for (const [x, y, z, a, w, b] of [[-34, 8, -26, 0.5, BIRU, 13], [30, -14, -32, -0.7, BIRU, 9], [8, 24, -44, 1.2, MERAH, 9]] as const)
    for (const s of [-1, 1] as const) {
      const m = gambar([[geoKromatid(0.6, s), w]])
      m.position.set(x, y, z)
      m.rotation.z = a
      m.scale.setScalar(b * 1.6)
      grup.add(m)
    }
  const debu = tabur(rakit([[new THREE.IcosahedronGeometry(0.16, 1), '#5a9fe0']]), 220, (i) => ({ di: sebar(i, 220).multiplyScalar(12 + ((i * 29) % 100) * 0.26), besar: 0.6 + (i % 4) * 0.3 }))
  grup.add(debu)

  const jejak = [-1, 1].flatMap((s) => Array.from({ length: 25 }, (_, i) => sumbu(s, -1 + i / 12)))
  const ujung = [-1, 1].flatMap((s) => [-1, 1].map((u) => sumbu(s, u)))
  const dorong = v3(0, 0)
  return {
    grup,
    latar: '--latar-molekul',
    kabut: [22, 74],
    label: [],
    terapkan() {},
    detak(_dt, waktu) {
      debu.rotation.y = waktu * 0.015
    },
    terbang: {
      awal: v3(0, 3, 29.5),
      laju: 10,
      halang: 0,
      luar: 30,
      sasaran: [
        ...[-1, 1].map((s): Sasaran => ({ id: 'saudara', di: sumbu(s, 0.55), r: 3, dari: v3(s * 5, 10.5, 15.5), peraga: s > 0 ? undefined : (u) => belahan.forEach((m, i) => (m.position.x = (i ? 1.7 : -1.7) * Math.sin(u * Math.PI))) })),
        { id: 'sentromer', di: v3(0, 0, 2.2), r: 2.2, dari: v3(0, 2, 16), benda: kohesin },
        ...kinetokor.map((m, i): Sasaran => ({ id: 'kinetokor', di: m.position, r: 1.5, dari: v3(i ? 13 : -13, 2, 9), benda: m, peraga: i ? undefined : muncul(spindel) })),
        ...ujung.map((p): Sasaran => ({ id: 'telomer', di: p, r: 2.2, dari: p.clone().add(v3(Math.sign(p.x) * 5, Math.sign(p.y) * 1.5, 11)), peraga: p === ujung[0] ? muncul(pelindung) : undefined })),
        { id: 'nukleosom', di: manik[1], r: 2.4, dari: v3(14, -2, 18) },
      ],
      batas(p) {
        for (const j of jejak) {
          const d = dorong.subVectors(p, j).length()
          if (d < 5) p.addScaledVector(dorong, (5 - d) / (d || 1))
        }
      },
    },
  }
}

// ================================================================ 4. Membelah sel
function ruangBelah(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const s = buatSelMembelah()
  grup.add(s.grup)
  const ekuator = new THREE.Mesh(rakit(Array.from({ length: 11 }, (_, i): Bagian => [new RoundedBoxGeometry(0.055, 0.22, 0.05, 2, 0.02).translate(0, (i - 5) * 0.36, 0), '#1967d6'])), cat)
  ekuator.position.z = 0.95
  grup.add(ekuator)

  const keadaan = (t: number): Keadaan => ({ proses: 'mitosis', t, sel: 'hewan', balik: [false, false] })
  /** Waktu mitosis di awal tiap langkah: padat, lepas, jejer, pisah, tutup, jepit, lalu selesai. */
  const MULAI = [2, 2.75, 3.45, 4, 5.3, 6.25, 7]
  const JEJER = 2
  const akhir = kromatid(keadaan(4))
  const pusat4 = [0, 1, 2, 3].map((k) => v3(0, akhir[k * 2].pusat[1], akhir[k * 2].pusat[2]))
  let t = MULAI[0]
  let tujuT = t
  let ke = 0
  let mengalir = false
  const kromosom = [0, 1, 2, 3].map(() => ({ geser: v3(0, 0), maju: 0, beres: false }))
  let seret: { k: number; dari: THREE.Vector3; awal: THREE.Vector3 } | null = null
  let dekat = -1

  const awal = () => kromatid(keadaan(Math.min(t, 3)))
  const pusat = (k: number, a = awal()) => {
    const p = a[k * 2].pusat
    const q = a[k * 2 + 1].pusat
    return v3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2).lerp(pusat4[k], lunak(kromosom[k].maju)).add(kromosom[k].geser)
  }
  function letak() {
    if (ke > JEJER && t >= 4) return s.pasang(keadaan(t))
    const a = awal()
    const kr = a.map((c, i) => {
      const { geser, maju } = kromosom[i >> 1]
      const h = campurKromatid(c, akhir[i], lunak(maju))
      return { ...h, ada: c.ada, pusat: [h.pusat[0] + geser.x, h.pusat[1] + geser.y, h.pusat[2] + geser.z] as const }
    })
    s.pasang(keadaan(t), kr)
  }
  const terdekat = (p: Titik) => {
    let hasil = -1
    let min = 85
    const a = awal()
    kromosom.forEach((c, k) => {
      if (c.beres) return
      const q = alat.keLayar(pusat(k, a))
      const d = Math.hypot(q.x - p.x, q.y - p.y)
      if (d < min) [min, hasil] = [d, k]
    })
    return hasil
  }
  const jejer = (k: number) => {
    const c = kromosom[k]
    if (!c || c.beres) return
    c.beres = true
    alat.tindak('jejer')
  }

  const ruang: Ruang = {
    grup,
    latar: '--latar-sel',
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      ke = langkahKini(ruangIsi('belah'), m).ke
      tujuT = MULAI[ke]
      mengalir = false
      if (alat.still) t = tujuT
      letak()
    },
    detak(dt, waktu) {
      s.detak(dt, waktu)
      let gerak = false
      for (const [k, c] of kromosom.entries()) {
        const maju = c.beres ? 1 : 0
        if (seret?.k !== k && c.geser.lengthSq() > 1e-6) {
          c.geser.multiplyScalar(alat.still ? 0 : Math.exp(-9 * dt))
          gerak = true
        }
        if (c.maju !== maju) {
          c.maju = alat.still ? maju : clamp(c.maju + Math.sign(maju - c.maju) * dt * 2.6, 0, 1)
          gerak = true
        }
      }
      if (t !== tujuT) {
        const d = tujuT - t
        t = alat.still || Math.abs(d) < 1e-3 ? tujuT : t + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.75, Math.abs(d) * 2.4))
        gerak = true
      }
      if (gerak || seret) letak()
      ekuator.visible = ke === JEJER
      const kotak = ruang.kerja!.kotak
      kotak[0] = Math.max(5.2, s.batas[0] + 0.5)
      kotak[1] = Math.max(5.2, s.batas[1] + 0.5)
      ruang.label = ke === JEJER && t > 3.2 ? [{ teks: 'Bidang ekuator', di: v3(0, 1.98, 0.9), ke: [70, -26] }, { teks: 'Benang spindel', di: v3(1.25, -0.4, 0), ke: [40, 96] }] : s.label
    },
    kerja: {
      kotak: [5.2, 5.2, 0, 0],
      bidik() {
        if (ke !== JEJER) return ke < MULAI.length - 1 ? { di: v3(0, 0), r: 2.2, kena: mengalir } : null
        if (t < 3.2) return null
        const k = seret ? seret.k : dekat >= 0 ? dekat : kromosom.findIndex((c) => !c.beres)
        return k < 0 ? null : { di: pusat(k), r: k < 2 ? 0.62 : 0.45, kena: !!seret || dekat >= 0 }
      },
      tekan(p) {
        const k = ke !== JEJER || t < 3.2 ? -1 : terdekat(p)
        if (k >= 0) seret = { k, dari: alat.keBidang(p), awal: kromosom[k].geser.clone() }
      },
      gerak(p) {
        dekat = ke === JEJER && !seret ? terdekat(p) : -1
        if (!seret) return
        const { geser } = kromosom[seret.k]
        geser.copy(alat.keBidang(p)).sub(seret.dari).add(seret.awal)
        const c = pusat(seret.k)
        const lewat = Math.hypot(c.x, c.y)
        if (lewat > 1.65) geser.add(c.setZ(0).multiplyScalar(1.65 / lewat - 1))
      },
      lepas(_p, ketuk) {
        if (!seret) return
        const { k } = seret
        const { x } = pusat(k)
        seret = null
        if (ketuk || Math.abs(x) < 0.55) jejer(k)
        else alat.tindak('luar')
      },
      alirkan(u) {
        mengalir = u < 1
        tujuT = lerp(MULAI[ke], MULAI[ke + 1], u)
      },
      bantu: () => ke === JEJER && jejer(kromosom.findIndex((c) => !c.beres)),
    },
  }
  letak()
  return ruang
}

// ================================================================ Panggung latihan
/** Satu kromosom untuk mencoba tiap gerakan. Akibatnya sama dengan yang nanti terjadi di misinya. */
function ruangLatihan(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const kromosom = new THREE.Group()
  const belahan = ([-1, 1] as const).map((s) => gambar([[geoKromatid(0.6, s), MERAH]]))
  kromosom.add(...belahan)
  const BESAR = 2.2
  const selubung = new THREE.Mesh(new THREE.SphereGeometry(1.75, 48, 32), selaput('#8fc9ff', 0.88, 0.16))
  const tempat = new THREE.Mesh(rakit(Array.from({ length: 16 }, (_, i): Bagian => [new RoundedBoxGeometry(0.34, 0.09, 0.05, 2, 0.03).translate(0, 1.45, 0).rotateZ((i / 16) * Math.PI * 2), '#1967d6'])), cat)
  tempat.position.set(1.9, 0, -0.4)
  grup.add(kromosom, selubung, tempat)

  let gerakan: IdLatih | undefined
  let u = 0
  let kini = 0
  let seret: THREE.Vector3 | null = null
  let kena = false
  const tuju = v3(0, 0)
  const pindah = () => gerakan === 'cubit' || gerakan === 'seret'
  const beres = () => {
    seret = null
    tuju.set(1.9, 0, 0)
    alat.tindak('seret')
  }
  const dekat = (p: Titik) => {
    const q = alat.keLayar(kromosom.position)
    return Math.hypot(q.x - p.x, q.y - p.y) < 170
  }
  const ruang: Ruang = {
    grup,
    latar: '--latar-molekul',
    kabut: [1e4, 1e5],
    label: [],
    terapkan() {},
    detak(dt, waktu) {
      kini = alat.still ? u : damp(kini, u, 9, dt)
      const [padat, pisah, buka] = [gerakan === 'kepal' || gerakan === 'tahan', gerakan === 'dua', gerakan === 'telapak']
      for (const s of ['x', 'y'] as const) kromosom.position[s] = alat.still ? tuju[s] : damp(kromosom.position[s], tuju[s], seret ? 24 : 7, dt)
      kromosom.rotation.y = alat.still || buka || seret ? 0 : Math.sin(waktu * 0.9) * 0.25
      const longgar = padat ? 1 - kini : 0
      kromosom.scale.set(BESAR * (1 - 0.4 * longgar), BESAR * (1 + 0.45 * longgar), BESAR * (1 - 0.4 * longgar))
      const lompat = gerakan === 'jempol' && !alat.still ? Math.abs(Math.sin(kini * Math.PI * 2)) * 0.2 : 0
      belahan.forEach((m, i) => m.position.set(pisah ? (i ? 0.42 : -0.42) * kini : 0, lompat, 0))
      selubung.visible = buka
      selubung.scale.setScalar(1 + kini * 0.7)
      selubung.material.uniforms.uAda.value = 1 - lunak(kini)
      tempat.visible = pindah()
      ruang.label = pindah() ? [{ teks: 'Lepaskan di sini', di: v3(1.9, -1.45), ke: [0, 34] }] : buka ? [{ teks: 'Selubung inti', di: v3(1.2, 1.2), ke: [70, -30] }] : []
    },
    kerja: {
      kotak: [7.4, 5.2, 0, 0],
      bidik: () => (pindah() && tuju.x < 1 ? { di: kromosom.position, r: 1.25, kena: !!seret || kena } : gerakan === 'tahan' ? { di: kromosom.position, r: 1.5, kena: u > 0 && u < 1 } : null),
      tekan(p) {
        if (pindah() && tuju.x < 1.9 && dekat(p)) seret = alat.keBidang(p).sub(kromosom.position)
      },
      gerak(p) {
        kena = dekat(p)
        if (seret) tuju.copy(alat.keBidang(p)).sub(seret).clamp(v3(-3.2, -2, 0), v3(3.2, 2, 0))
      },
      lepas(_p, ketuk) {
        if (!seret) return
        seret = null
        if (ketuk || tuju.distanceTo(v3(1.9, 0)) < 1.3) beres()
        else tuju.set(-1.7, 0, 0)
      },
      alirkan(baru, latih) {
        if (latih !== gerakan) {
          gerakan = latih
          kini = 0
          seret = null
          tuju.set(pindah() ? -1.7 : 0, 0, 0)
        }
        u = baru
      },
      bantu: () => pindah() && beres(),
    },
  }
  return ruang
}

export const buatRuang = (id: IdRuang | 'latihan', alat: Alat): Ruang => ({ sel: ruangSel, dna: ruangDna, kromosom: ruangKromosom, belah: ruangBelah, latihan: ruangLatihan })[id](alat)
