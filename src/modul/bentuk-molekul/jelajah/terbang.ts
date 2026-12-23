import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { KUNING, datar } from '../../../scenes/benda.ts'
import { bola, cakram, cat, gambar, pipa, selaput, v3, type Bagian } from '../../../scenes/tinta.ts'
import { sebar, type Ruang, type Sasaran } from '../../jelajah/ruang.ts'
import { buatBusur, buatKerumunanAir, buatRangka, ke3, kertas, tongkat } from '../benda.ts'
import { MOLEKUL, arahDomain, banyakDomain, molekul, type Arah, type IdMolekul } from '../susunan.ts'

const { clamp, lerp } = THREE.MathUtils
const TEGAK = v3(0, 1)
const SATU = v3(1, 1, 1)
const lunak = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1)

// ================================================================ 1. Molekul air raksasa
export function ruangAir(): Ruang {
  const grup = new THREE.Group()
  const BESAR = 4.2
  const JEDA = 0.85
  const r = buatRangka(MOLEKUL.H2O, JEDA)
  // Diputar supaya kedua ikatan dan kedua pasangan bebasnya terlihat dari depan.
  const PUTAR = 0.78
  r.grup.rotation.y = PUTAR
  r.grup.scale.setScalar(BESAR)
  grup.add(r.grup)
  const pusat = r.grup.children[0]

  // Sepasang elektron di tiap ikatan: kuning dari oksigen, merah muda dari hidrogen.
  const berbagi = r.ikatan.map((g) => {
    const y = r.jari + JEDA / 2
    const awan = new THREE.Mesh(new THREE.SphereGeometry(0.5, 36, 24).scale(0.72, 1, 0.72), selaput(KUNING, 0.78, 0.3))
    const pasang = new THREE.Group()
    pasang.add(gambar([[bola(0.105, -0.25), KUNING], [bola(0.105, 0.25), '#ff8a7a']]))
    awan.position.y = pasang.position.y = y
    awan.renderOrder = 2
    g.add(awan, pasang)
    return { awan, pasang }
  })
  const elektron = r.awan.map((a) => a.grup.children[1])

  const busur = buatBusur()
  r.grup.add(busur.grup)
  const tulisan = kertas('104,5°', 2.1)
  const angka = new THREE.Sprite(new THREE.SpriteMaterial({ map: tulisan.peta, transparent: true }))
  angka.scale.set(tulisan.lebar, tulisan.tinggi, 1)
  angka.position.y = -6.9
  grup.add(angka)

  const diam = arahDomain(4, 2)
  /** `jepit`: seberapa jauh ikatannya terdorong merapat, dalam derajat. `sapu`: seberapa jauh busurnya sudah tergambar. */
  function bentuk(jepit: number, sapu = 1) {
    const a = ((104.5 - jepit) * Math.PI) / 360
    const arah: Arah[] = [[-Math.sin(a), -Math.cos(a), 0], [Math.sin(a), -Math.cos(a), 0], diam[2], diam[3]]
    r.letak(arah)
    const b = -a + 2 * a * Math.max(0.03, sapu)
    busur.letak(arah[0], [Math.sin(b), -Math.cos(b), 0], 1.2, undefined, 0.032)
  }
  bentuk(0)

  // Titik-titik pentingnya, dalam ukuran ruang.
  const arah = diam.map((a) => ke3(a).applyAxisAngle(TEGAK, PUTAR))
  const di = (i: number, jauh: number) => arah[i].clone().multiplyScalar(jauh * BESAR)
  const TEPI = r.panjang[0]
  const IKAT = r.jari + JEDA / 2
  const bebas = [2, 3].map((i) => di(i, 1.02))

  let sibuk = 0
  const mengembang = (u: number) => {
    const k = Math.sin(u * Math.PI)
    r.awan.forEach((a) => a.muncul(1, 1 + k * 0.45))
    bentuk(k * 13)
  }
  const berputar = (u: number) => {
    sibuk = Math.sin(u * Math.PI)
    berbagi.forEach((b) => b.awan.scale.setScalar(1 + sibuk * 0.28))
  }
  const sasaran: Sasaran[] = [
    { id: 'pusat', di: v3(-0.4, 0.9, 3), r: 2.6, dari: v3(-1.5, 3.4, 14.5), benda: pusat },
    ...[0, 1].map((i): Sasaran => ({ id: 'tepi', di: di(i, TEPI), r: 2.2, dari: i ? v3(14.6, -4.6, 3.6) : v3(-7.4, -4.4, 14.8), benda: r.ikatan[i] })),
    ...[0, 1].map((i): Sasaran => ({ id: 'ikatan', di: di(i, IKAT), r: 1.7, dari: i ? v3(11, -5.6, 5.4) : v3(-1.2, -5.8, 12.4), peraga: i ? undefined : berputar })),
    ...bebas.map((p, i): Sasaran => ({ id: 'bebas', di: p, r: 2.4, dari: i ? v3(-12.6, 6.2, 4.2) : v3(6.6, 6.8, 12.2), peraga: i ? undefined : mengembang })),
    { id: 'sudut', di: v3(0, -1.2 * BESAR, 0), r: 1.6, dari: v3(9.2, -4.2, 9.4), peraga: (u) => bentuk(0, lunak(u)) },
  ]

  // Air di sekelilingnya. Yang menghalangi pandangan ke bagian yang dicari tidak digambar.
  const garis = [...sasaran.map((s) => new THREE.Line3(s.dari, s.di)), new THREE.Line3(v3(0, 4.5, 25), v3(0, 0))]
  const dekat = v3(0, 0)
  const tempat = Array.from({ length: 150 }, (_, i) => sebar(i, 150).multiplyScalar(13.5 + ((i * 47) % 100) * 0.19)).filter((p) => garis.every((g) => g.closestPointToPoint(p, true, dekat).distanceTo(p) > 3.4))
  const kawan = buatKerumunanAir(tempat.length)
  grup.add(kawan)
  const [m, q, p, sumbu] = [new THREE.Matrix4(), new THREE.Quaternion(), v3(0, 0), tempat.map((_, i) => sebar((i * 31) % 97, 97))]
  function hanyut(waktu: number) {
    tempat.forEach((t, i) => {
      p.copy(t).add(v3(Math.sin(waktu * 0.5 + i), Math.sin(waktu * 0.4 + i * 1.7), Math.cos(waktu * 0.45 + i)).multiplyScalar(0.5))
      kawan.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(sumbu[i], i + waktu * (0.35 + (i % 5) * 0.12)), dekat.copy(SATU).multiplyScalar(1.5 + (i % 4) * 0.25)))
    })
    kawan.instanceMatrix.needsUpdate = true
  }
  hanyut(0)

  /** Bola-bola yang tidak boleh ditembus kamera. */
  const padat: [THREE.Vector3, number][] = [[v3(0, 0), 5], ...[0, 1].flatMap((i): [THREE.Vector3, number][] => [[di(i, TEPI), 4], [di(i, IKAT), 3.6]]), ...bebas.map((b): [THREE.Vector3, number] => [b, 4.6])]
  let putaran = 0
  return {
    grup,
    kabut: [17, 60],
    label: [],
    terapkan() {},
    detak(dt, waktu) {
      hanyut(waktu)
      putaran += dt * (1.1 + sibuk * 9)
      berbagi.forEach((b) => (b.pasang.rotation.y = putaran))
      elektron.forEach((e, i) => (e.rotation.y = waktu * 0.9 + i))
    },
    terbang: {
      awal: v3(0, 4.5, 25),
      laju: 10,
      halang: 2.3,
      luar: 29,
      sasaran,
      batas(c) {
        for (const [b, jari] of padat) {
          const d = p.subVectors(c, b).length()
          if (d < jari) c.addScaledVector(p, (jari - d) / (d || 1))
        }
      },
    },
  }
}

// ================================================================ 4. Galeri bentuk
type Pajangan = { id: IdMolekul; sudut: number; tinggi: number; warna: string; putar: number; /** Condong ke depan, supaya bangun yang datar terlihat bidangnya. */ condong?: number; /** Sisi bangun yang menghubungkan atom-atomnya. -1 berarti atom pusat. */ sisi: number[][] }
const PAJANGAN: Pajangan[] = [
  { id: 'BF3', sudut: 76, tinggi: 0.2, warna: '#ffd9a0', putar: 0, sisi: [[0, 1, 2]] },
  { id: 'NH3', sudut: 128, tinggi: 1.4, warna: '#ffc2b8', putar: 0.3, sisi: [[-1, 0, 1], [-1, 1, 2], [-1, 2, 0], [0, 1, 2]] },
  { id: 'SF6', sudut: 180, tinggi: 2.6, warna: '#d5cdff', putar: 0.6, sisi: [0, 1].flatMap((x) => [2, 3].flatMap((z) => [4, 5].map((y) => [x, z, y]))) },
  { id: 'SF4', sudut: -128, tinggi: 1.4, warna: '#bfe6cb', putar: 0.35, sisi: [[-1, 2, 3]] },
  { id: 'XeF4', sudut: -76, tinggi: 0.2, warna: '#fff0b0', putar: 0.62, condong: 0.5, sisi: [[0, 2, 1], [0, 1, 3]] },
]
const JAUH = 15
const LANTAI = -7

export function ruangGaleri(): Ruang {
  const grup = new THREE.Group()
  const batu: Bagian[] = [
    [cakram(27, 0.9).translate(0, LANTAI - 0.45, 0), '#f1ead9'],
    ...[9.4, 21].map((r): Bagian => [new THREE.TorusGeometry(r, 0.13, 6, 90).rotateX(Math.PI / 2).translate(0, LANTAI + 0.02, 0), '#e0a93b']),
  ]
  // Tiang-tiang di belakang, dan satu gelang yang menyatukannya. Bagian depannya terbuka sebagai pintu masuk.
  for (let i = 0; i < 13; i++) {
    const a = (i / 12) * Math.PI * 1.62 + Math.PI * 0.19
    const [x, z] = [Math.sin(a) * 25, Math.cos(a) * 25]
    batu.push([cakram(0.85, 19).translate(x, LANTAI + 9.5, z), '#e9e2d2'], [cakram(1.25, 0.8).translate(x, LANTAI + 0.4, z), '#d8cfba'], [cakram(1.25, 0.8).translate(x, LANTAI + 19, z), '#d8cfba'])
  }
  batu.push([pipa(Array.from({ length: 40 }, (_, i) => {
    const a = (i / 39) * Math.PI * 1.62 + Math.PI * 0.19
    return v3(Math.sin(a) * 25, LANTAI + 20, Math.cos(a) * 25)
  }), 0.7, 120, 8), '#e9e2d2'])

  const karya = PAJANGAN.map(({ id, sudut, tinggi, warna, putar, condong = 0.1, sisi }, n) => {
    const x = molekul(id)
    const a = (sudut * Math.PI) / 180
    const alas = v3(Math.sin(a) * JAUH, tinggi, Math.cos(a) * JAUH)
    const g = new THREE.Group()
    g.position.copy(alas)
    // Setiap pajangan menghadap ke tengah ruangan.
    g.rotation.y = a + Math.PI
    grup.add(g)
    const dasar = LANTAI - tinggi
    const atas = -4.9
    g.add(
      gambar([
        [cakram(4.9, 0.4).rotateX(Math.PI / 2).translate(0, 0, -4.2), warna],
        [new THREE.TorusGeometry(4.9, 0.2, 10, 72).translate(0, 0, -4.2), '#fffcf4'],
        [cakram(1.7, atas - dasar).translate(0, (atas + dasar) / 2, 0), '#fffcf4'],
        [cakram(2.2, 0.5).translate(0, atas, 0), warna],
        [cakram(2.3, 0.6).translate(0, dasar + 0.3, 0), '#e9e2d2'],
        [new RoundedBoxGeometry(1, 4, 0.6, 3, 0.1).translate(0, atas + 0.6, -3.8), '#e9e2d2'],
      ]),
    )
    const nama = kertas(x.rumus, 1.15)
    const papan = new THREE.Mesh(new THREE.PlaneGeometry(nama.lebar, nama.tinggi), new THREE.MeshBasicMaterial({ map: nama.peta, transparent: true }))
    papan.position.set(0, atas - 1.35, 1.95)
    g.add(papan)

    const r = buatRangka(x)
    const skala = 3.5 / r.luas
    const arah = arahDomain(banyakDomain(x), x.bebas)
    r.letak(arah)
    const isi = new THREE.Group()
    isi.scale.setScalar(skala)
    isi.rotation.x = condong
    isi.add(r.grup)
    g.add(isi)

    // Bangun yang muncul saat diperiksa: sisi bening dengan rusuk biru.
    const titik = (i: number) => (i < 0 ? v3(0, 0) : ke3(arah[i], r.panjang[i]))
    const muka = new THREE.BufferGeometry().setFromPoints(sisi.flatMap((s) => s.map(titik)))
    const bidang = new THREE.Mesh(muka, datar(KUNING, 0))
    bidang.material.side = THREE.DoubleSide
    const pasangan = new Map(sisi.flatMap((s) => s.map((i, k) => [i, s[(k + 1) % 3]].sort((p, q) => p - q)).map((e) => [e.join(), e] as const)))
    // Diagonal segi empat bukan rusuk.
    if (id === 'XeF4') pasangan.delete('0,1')
    const rusuk = new THREE.Mesh(mergeGeometries([...pasangan.values()].map(([i, j]) => tongkat(titik(i), titik(j), 0.045))), datar('#1967d6', 0))
    r.grup.add(bidang, rusuk)
    // Papan jungkat-jungkit, dari F ke F.
    const papanF = id === 'SF4' ? new THREE.Mesh(new RoundedBoxGeometry(r.panjang[0] * 2.1, 0.09, 1, 3, 0.04), datar(KUNING, 0)) : null
    if (papanF) r.grup.add(papanF)
    let tampak = 0
    const peraga = (u: number) => {
      tampak = Math.max(tampak, lunak(u))
      bidang.material.opacity = tampak * 0.5
      rusuk.material.opacity = tampak * 0.9
      if (papanF) papanF.material.opacity = tampak * 0.6
    }
    return { id, alas, isi, putar, n, peraga }
  })
  const marmer = gambar(batu)
  const bahan = (marmer.material = cat.clone())
  grup.add(marmer)

  return {
    grup,
    kabut: [20, 66],
    label: [],
    terapkan() {},
    detak(_dt, waktu) {
      bahan.color.set(document.documentElement.dataset.theme === 'dark' ? '#7d86ab' : '#ffffff')
      for (const k of karya) {
        k.isi.rotation.y = k.putar + Math.sin(waktu * 0.55 + k.n * 1.3) * 0.3
        k.isi.position.y = Math.sin(waktu * 0.8 + k.n) * 0.12
      }
    },
    terbang: {
      awal: v3(0, 3.6, 21),
      laju: 9,
      halang: 0,
      luar: 24,
      sasaran: karya.map(({ id, alas, isi, peraga }): Sasaran => ({ id, di: alas, r: 3.2, dari: alas.clone().multiplyScalar(4 / JAUH).setY(alas.y + 2), benda: isi.children[0], peraga })),
      batas(p) {
        // Kamera tetap di tengah ruangan, kecuali di arah pintu masuknya.
        const jauh = Math.hypot(p.x, p.z) || 1
        const tepi = lerp(9.6, 24, THREE.MathUtils.smoothstep(p.z / jauh, 0.62, 0.95))
        if (jauh > tepi) p.set((p.x * tepi) / jauh, p.y, (p.z * tepi) / jauh)
        p.y = clamp(p.y, LANTAI + 2, 11)
      },
    },
  }
}
