import * as THREE from 'three'
import { KUNING, datar } from '../../../scenes/benda.ts'
import { bola, gambar, pipa, rakit, v3, type Bagian } from '../../../scenes/tinta.ts'
import { buatBanyak, buatKerumunanAir } from '../../bentuk-molekul/benda.ts'
import { sebar, tabur, type Ruang, type Sasaran } from '../../jelajah/ruang.ts'
import { KEPALA, NATRIUM, buatKanal, buatLipid, buatPembawa, glukosa, kolesterol, natrium, rantaiGula } from '../benda.ts'

const lunak = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1)
const { lerp } = THREE.MathUtils

/** Jari-jari tengah membrannya, besar fosfolipidnya, dan setengah sudut jendela yang dipotong di depannya. */
const [R, BESAR, JENDELA] = [11, 2, 0.88]
const KULIT = R + 0.86 * BESAR
/** Arah jendelanya, menghadap ke tempat siswa datang. */
const POROS = v3(0, 0.16, 1).normalize()
const SAMPING = v3(1, 0)
const NAIK = new THREE.Vector3().crossVectors(POROS, SAMPING).normalize()
const arah = (th: number, phi: number) =>
  POROS.clone()
    .multiplyScalar(Math.cos(th))
    .addScaledVector(SAMPING, Math.sin(th) * Math.cos(phi))
    .addScaledVector(NAIK, Math.sin(th) * Math.sin(phi))
/** Berdiri tegak di membran, dengan sisi depannya menghadap ke jendela. */
function berdiri(d: THREE.Vector3, th: number, phi: number) {
  const depan = arah(th - 0.01, phi).sub(d)
  depan.addScaledVector(d, -depan.dot(d)).normalize()
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(d, depan), d, depan))
}
const derajat = (x: number) => (x * Math.PI) / 180

/** Protein di bibir jendela, jadi potongannya terlihat, dan di tempat lain di permukaannya. */
const LETAK = {
  kanal: [[JENDELA, derajat(8)], [1.75, derajat(150)], [2.3, derajat(-70)]],
  pembawa: [[JENDELA, derajat(188)], [1.7, derajat(40)], [2.4, derajat(100)]],
  kolesterol: [[JENDELA, derajat(262)], [JENDELA, derajat(278)]],
  ekor: [[JENDELA, derajat(98)]],
  kepala: [[1.36, derajat(118)]],
  gula: [[1.3, derajat(62)], [1.62, derajat(208)], [2.2, derajat(20)], [1.9, derajat(-40)], [2.7, derajat(200)]],
} as const

/** Sel usus raksasa. Sebagian membrannya dibuka, jadi kedua lapisannya terlihat dari luar. */
export function ruangDinding(): Ruang {
  const grup = new THREE.Group()
  /** Ukurannya diatur di dalam, karena benda yang diperiksa berdenyut lewat skala grupnya. */
  const pasang = (m: THREE.Object3D, th: number, phi: number, r = R, besar = BESAR) => {
    const d = arah(th, phi)
    const g = new THREE.Group()
    g.position.copy(d).multiplyScalar(r)
    g.quaternion.copy(berdiri(d, th, phi))
    m.scale.setScalar(besar)
    g.add(m)
    grup.add(g)
    return g
  }
  for (const [th, phi] of LETAK.kanal) pasang(buatKanal().grup, th, phi)
  const pembawa = LETAK.pembawa.map(([th, phi]) => {
    const p = buatPembawa()
    p.balik(-1)
    return { g: pasang(p.grup, th, phi), balik: p.balik }
  })
  const steroid = LETAK.kolesterol.map(([th, phi]) => pasang(kolesterol(), th - 0.045, phi, R + 0.1, BESAR * 1.12))
  const gula = LETAK.gula.map(([th, phi]) => pasang(rantaiGula(), th, phi, KULIT + 0.2, BESAR * 1.05))
  const protein = [...LETAK.kanal, ...LETAK.pembawa].map(([th, phi]) => arah(th, phi))
  const bebas = (d: THREE.Vector3, r: number) => protein.every((p) => p.angleTo(d) > r)

  // Tiga lingkar fosfolipid lengkap di bibir jendela, lalu hanya kepalanya di bagian yang tertutup.
  const bibir: { d: THREE.Vector3; q: THREE.Quaternion }[] = []
  for (let k = 0; k < 3; k++) {
    const th = JENDELA + k * 0.085
    const n = Math.round((2 * Math.PI * R * Math.sin(th)) / 0.95)
    for (let i = 0; i < n; i++) {
      const phi = ((i + (k % 2) / 2) / n) * Math.PI * 2
      const d = arah(th, phi)
      if (bebas(d, 0.128)) bibir.push({ d, q: berdiri(d, th, phi) })
    }
  }
  const l = buatLipid(bibir.length * 2)
  const [m, p, q, satu] = [new THREE.Matrix4(), v3(0, 0), new THREE.Quaternion(), v3(BESAR, BESAR, BESAR)]
  const jungkir = new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.PI)
  const miring = new THREE.Quaternion()
  /** `goyang`: seberapa kuat ekor-ekornya bergerak. */
  function susun(waktu: number, goyang: number) {
    bibir.forEach(({ d, q: lurus }, i) => {
      p.copy(d).multiplyScalar(R)
      for (const bawah of [0, 1]) {
        miring.setFromAxisAngle(v3(0, 0, 1), Math.sin(waktu * 2 + i * 1.7 + bawah * 2) * goyang)
        q.copy(lurus).multiply(miring)
        if (bawah) q.multiply(jungkir)
        l.mesh.setMatrixAt(i * 2 + bawah, m.compose(p, q, satu))
      }
    })
    l.segarkan()
  }
  susun(0, 0.04)
  const N = 1750
  const kulitnya = Array.from({ length: N }, (_, i) => sebar(i, N)).filter((d) => d.angleTo(POROS) > JENDELA + 0.24 && bebas(d, 0.13))
  grup.add(
    l.mesh,
    tabur(rakit([[new THREE.SphereGeometry(0.46, 14, 10), KEPALA]]), kulitnya.length, (i) => ({ di: kulitnya[i].clone().multiplyScalar(KULIT), besar: 0.92 + (i % 3) * 0.06 })),
  )
  // Lapisan di bawah kepala, supaya isi selnya tidak mengintip dari sela-selanya.
  const alas = new THREE.Mesh(new THREE.SphereGeometry(KULIT - 0.22, 64, 40, 0, Math.PI * 2, JENDELA + 0.2, Math.PI - JENDELA - 0.2), datar('#dd8350'))
  alas.quaternion.setFromUnitVectors(v3(0, 1), POROS)
  grup.add(alas)

  // Isi selnya, terlihat lewat jendela.
  const RI = R - 0.86 * BESAR - 0.55
  const tempel = (th: number, phi: number) => arah(th, derajat(phi)).multiplyScalar(RI - 0.35)
  const mito = (th: number, phi: number, putar: number): Bagian[] => {
    const d = tempel(th, phi)
    const pindah = (g: THREE.BufferGeometry) => g.rotateZ(putar).translate(d.x, d.y, d.z)
    return [
      [pindah(new THREE.CapsuleGeometry(0.75, 1.5, 8, 20).rotateZ(Math.PI / 2)), '#ef9a4a'],
      [pindah(pipa(Array.from({ length: 22 }, (_, i) => v3(-1.15 + (i / 21) * 2.3, Math.sin(i * 1.55) * 0.32, 0.74)), 0.08, 80, 6)), '#ffe0b8'],
    ]
  }
  const inti = arah(0.16, derajat(200)).multiplyScalar(RI - 2.4)
  grup.add(
    gambar([
      [new THREE.SphereGeometry(RI, 64, 44), '#d3efc6'],
      [bola(3.1, inti.x, inti.y, inti.z), '#b88cf0'],
      [bola(1.1, inti.x + 0.7, inti.y + 0.4, inti.z + 2.25), '#8a5ad0'],
      ...mito(0.56, 20, 0.5),
      ...mito(0.5, 285, -0.4),
      ...mito(0.6, 120, 0.2),
      ...Array.from({ length: 26 }, (_, i): Bagian => {
        const d = tempel(0.35 + ((i * 7) % 10) * 0.045, i * 137)
        return [bola(0.17, d.x * 1.035, d.y * 1.035, d.z * 1.035), '#45a57c']
      }),
    ]),
  )

  // Yang menunggu di luar: air, glukosa, dan natrium.
  const di = (nama: keyof typeof LETAK, i = 0, r = R) => arah(LETAK[nama][i][0], LETAK[nama][i][1]).multiplyScalar(r)
  /** Tempat melihatnya: dari luar, agak condong ke arah jendela. */
  const dari = (nama: keyof typeof LETAK, i = 0, jauh = 21, geser = -0.34) => arah(Math.max(0.1, LETAK[nama][i][0] + geser), LETAK[nama][i][1]).multiplyScalar(jauh)
  const kawanan = Array.from({ length: 7 }, (_, i) => arah(LETAK.kepala[0][0], LETAK.kepala[0][1]).multiplyScalar(KULIT + 0.1).add(i ? v3(Math.cos(i * 1.047) * 0.95, Math.sin(i * 1.047) * 0.95).applyQuaternion(berdiri(di('kepala').normalize(), ...LETAK.kepala[0]).multiply(new THREE.Quaternion().setFromAxisAngle(SAMPING, -Math.PI / 2))) : v3(0, 0)))
  const kepala = new THREE.Group()
  const pusatKepala = di('kepala', 0, KULIT)
  kepala.position.copy(pusatKepala)
  kepala.add(gambar(kawanan.map((k): Bagian => [bola(0.5, k.x - pusatKepala.x, k.y - pusatKepala.y, k.z - pusatKepala.z), '#ffbe91'])))
  grup.add(kepala)
  const tamu = buatKerumunanAir(8)
  const ion = Array.from({ length: 5 }, () => natrium(0.42))
  const manis = glukosa(1.35)
  grup.add(tamu, manis, ...ion)
  const [arahK, arahKanal, arahP] = [pusatKepala.clone().normalize(), di('kanal').normalize(), di('pembawa').normalize()]
  const bidangK = berdiri(arahK, ...LETAK.kepala[0])
  let [sapa, alir, balik, getar] = [0, 0, 0, 0]
  function peragakan(waktu: number) {
    // Air mendekat ke kepala, karena kepalanya suka air.
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785
      p.set(Math.cos(a) * (1.5 + (i % 2) * 0.7), lerp(4.6, 1.15, sapa) + Math.sin(waktu + i) * 0.12, Math.sin(a) * (1.5 + (i % 2) * 0.7)).applyQuaternion(bidangK).add(pusatKepala)
      tamu.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(NAIK, waktu * 0.4 + i), satu.setScalar(0.8)))
    }
    satu.setScalar(BESAR)
    tamu.instanceMatrix.needsUpdate = true
    // Natrium mengalir lewat lorongnya, satu per satu.
    ion.forEach((x, i) => {
      const u = lunak(THREE.MathUtils.clamp(alir * 1.8 - i * 0.18, 0, 1))
      x.position.copy(arahKanal).multiplyScalar(lerp(KULIT + 2.2 + i * 0.5, RI + 0.2, u)).addScaledVector(NAIK, (1 - u) * ((i % 3) - 1) * 0.9)
      x.scale.setScalar(u > 0.96 ? 0.001 : 1)
    })
    // Protein pembawa berbalik, lalu glukosanya lepas di dalam.
    pembawa[0].balik(lerp(-1, 1, lunak(balik * 1.6)))
    manis.position.copy(arahP).multiplyScalar(lerp(KULIT + 3, R - 1.4, lunak(balik * 1.2)))
    manis.quaternion.copy(pembawa[0].g.quaternion)
  }
  peragakan(0)

  const sasaran: Sasaran[] = [
    { id: 'ekor', di: di('ekor', 0, R - 0.1), r: 1.5, dari: dari('ekor', 0, 19.5, -0.55), peraga: (u) => (getar = Math.sin(u * Math.PI)) },
    { id: 'kepala', di: pusatKepala, r: 1.5, dari: dari('kepala', 0, 21.5, -0.2), benda: kepala, peraga: (u) => (sapa = lunak(Math.min(1, u * 1.4))) },
    { id: 'kolesterol', di: arah(JENDELA - 0.045, derajat(270)).multiplyScalar(R + 0.8), r: 1.3, dari: dari('kolesterol', 0, 19.5, -0.5), benda: steroid[0] },
    ...LETAK.kanal.map((_, i): Sasaran => ({ id: 'kanal', di: di('kanal', i, i ? KULIT + 0.5 : R + 0.6), r: 1.8, dari: dari('kanal', i, 21, i ? -0.2 : -0.5), peraga: i ? undefined : (u) => (alir = u) })),
    ...LETAK.pembawa.map((_, i): Sasaran => ({ id: 'pembawa', di: di('pembawa', i, i ? KULIT + 0.5 : R + 0.6), r: 1.8, dari: dari('pembawa', i, 21, i ? -0.2 : -0.5), peraga: i ? undefined : (u) => (balik = u) })),
    ...LETAK.gula.map((_, i): Sasaran => ({ id: 'gula', di: di('gula', i, KULIT + 1.5), r: 1.5, dari: dari('gula', i, 23, -0.25), benda: gula[i] })),
  ]
  const AWAL = v3(0, 4.4, 27)
  const garis = [...sasaran.map((s) => new THREE.Line3(s.dari, s.di)), ...sasaran.slice(0, 5).map((s) => new THREE.Line3(AWAL, s.di)), new THREE.Line3(AWAL, v3(0, 0))]
  const dekat = v3(0, 0)
  const lapang = (x: THREE.Vector3) => garis.every((g) => g.closestPointToPoint(x, true, dekat).distanceTo(x) > 2.8)
  const tempat = (n: number, geser: number) => Array.from({ length: n }, (_, i) => sebar(i, n).applyAxisAngle(NAIK, geser).multiplyScalar(16.5 + ((i * 37) % 100) * 0.066)).filter(lapang)
  const hanyutan = [
    { di: tempat(110, 0), m: buatKerumunanAir, besar: 1.3 },
    { di: tempat(30, 0.4), m: (n: number) => buatBanyak([[new THREE.TorusGeometry(0.55, 0.25, 12, 6), KUNING], [bola(0.24, 0.72, 0.66), KUNING]], n), besar: 1 },
    { di: tempat(34, 0.9), m: (n: number) => buatBanyak([[bola(0.5), NATRIUM]], n), besar: 1 },
  ].map((x) => ({ ...x, m: x.m(x.di.length) }))
  grup.add(...hanyutan.map((x) => x.m))
  const besar = v3(1, 1, 1)
  function hanyut(waktu: number) {
    hanyutan.forEach((h, k) => {
      h.di.forEach((t, i) => {
        p.copy(t).add(dekat.set(Math.sin(waktu * 0.5 + i), Math.sin(waktu * 0.4 + i * 1.7), Math.cos(waktu * 0.45 + i + k)).multiplyScalar(0.55))
        h.m.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(t.clone().normalize(), i + waktu * (0.35 + (i % 5) * 0.12)), besar.setScalar(h.besar * (0.9 + (i % 4) * 0.1))))
      })
      h.m.instanceMatrix.needsUpdate = true
    })
  }
  hanyut(0)

  return {
    grup,
    kabut: [16, 62],
    label: [],
    terapkan() {},
    detak(dt, waktu) {
      hanyut(waktu)
      if (dt || getar) susun(waktu || getar * 3, 0.04 + getar * 0.24)
      peragakan(waktu)
    },
    terbang: {
      awal: AWAL,
      laju: 10,
      // Sedikit di dalam membrannya, supaya bagian di bibir jendela tidak dianggap tertutup.
      halang: R - 1.6,
      luar: 31,
      sasaran,
      batas(c) {
        const jauh = c.length()
        if (jauh < KULIT + 2.4) c.setLength(KULIT + 2.4)
      },
    },
  }
}
