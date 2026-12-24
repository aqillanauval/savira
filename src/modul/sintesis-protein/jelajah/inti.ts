import * as THREE from 'three'
import { BIRU, KUNING, MERAH, datar } from '../../../scenes/benda.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, cat, gambar, pipa, rakit, v3, type Bagian } from '../../../scenes/tinta.ts'
import { putarKe, sebar, tabur, type Ruang, type Sasaran } from '../../jelajah/ruang.ts'
import { WARNA_BASA, WARNA_DNA, WARNA_INTRON, WARNA_RNA, buatRibosomMini } from '../benda.ts'

const { clamp, lerp, smoothstep } = THREE.MathUtils
const lunak = (u: number) => smoothstep(u, 0, 1)
const HADAP = v3(0, 0, 1)
/** Jari-jari selubung inti dan nukleolus di tengahnya. */
const [R, RN] = [25, 5.2]
const HISTON = '#7fb4f2'
/** Cahaya sitoplasma yang terlihat lewat pori. */
const TERANG = '#ffe7bf'

/** Benang DNA yang melilit gulungan histon, mengikuti kurva `jalur`. */
function benangHiston(jalur: THREE.Curve<THREE.Vector3>, n: number, r: number) {
  const butir: Bagian[] = []
  const titik: THREE.Vector3[] = []
  const [x, y] = [v3(0, 0), v3(0, 0)]
  const acuan = v3(0.3, 1, 0.2)
  for (let i = 0; i < n; i++) {
    const p = jalur.getPointAt((i + 0.5) / n)
    const maju = jalur.getTangentAt((i + 0.5) / n)
    x.crossVectors(maju, acuan).normalize()
    y.crossVectors(x, maju).normalize()
    const poros = x.clone().applyAxisAngle(maju, i * 1.9)
    const q = putarKe(v3(0, 1), poros)
    butir.push([cakram(r, r * 1.05).applyQuaternion(q).translate(p.x, p.y, p.z), HISTON])
    // Hampir dua lilitan di tiap gulungan, seperti nukleosom yang sebenarnya.
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI * 3.4
      titik.push(v3(Math.cos(a) * r * 1.14, lerp(-0.42, 0.42, k / 12) * r, Math.sin(a) * r * 1.14).applyQuaternion(q).add(p))
    }
  }
  return gambar([...butir, [pipa(titik, r * 0.2, n * 34, 6), WARNA_DNA]])
}

/** Ruas DNA yang gulungannya sudah longgar: dua tali berpilin dengan anak tangga berwarna. */
function buatGen(panjang: number) {
  const grup = new THREE.Group()
  const N = 26
  const tali = [new Tali(110, 8), new Tali(110, 8)]
  const w = [new THREE.Color(WARNA_DNA), new THREE.Color('#d9483a')]
  const warna = [WARNA_BASA.A, WARNA_BASA.T, WARNA_BASA.G, WARNA_BASA.C]
  const tangga = new THREE.InstancedMesh(rakit([[new THREE.CylinderGeometry(0.11, 0.11, 1, 8).translate(0, 0.5, 0), '#ffffff']]), cat, N * 2)
  for (let i = 0; i < N; i++) for (const s of [0, 1]) tangga.setColorAt(i * 2 + s, new THREE.Color(warna[((i * 7 + (i % 3)) % 2) * 2 + s]))
  tangga.frustumCulled = false
  grup.add(...tali.map((t) => t.mesh), tangga)
  const JARI = 0.95
  const m = new THREE.Matrix4()
  const [a, b, tengah, q, besar] = [v3(0, 0), v3(0, 0), v3(0, 0), new THREE.Quaternion(), v3(1, 1, 1)]
  /** `mata`: pusat bagian yang terbuka, dari 0 sampai 1. `buka`: seberapa lebar. */
  function bentuk(mata: number, buka: number) {
    const letak = (u: number, s: 1 | -1, p: THREE.Vector3) => {
      const x = (u - 0.5) * panjang
      const d = x - (mata - 0.5) * panjang
      const g = buka * Math.exp(-((d / 2.1) ** 4))
      const sudut = Math.sign(d) * Math.max(0, Math.abs(d) - 1.8 * buka) * 1.15
      return p.set(x, s * (Math.cos(sudut) * JARI + g * 0.75), s * Math.sin(sudut) * JARI)
    }
    tali.forEach((t, k) => t.bentuk((u, p) => void letak(u, k ? -1 : 1, p), () => 0.2, () => w[k]))
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N
      letak(u, 1, a)
      letak(u, -1, b)
      tengah.addVectors(a, b).multiplyScalar(0.5)
      const x = Math.abs((u - mata) * panjang)
      const celah = buka * clamp(1.5 - x / 1.9, 0, 1) * 0.42
      for (const [s, dari] of [[0, a], [1, b]] as const) {
        besar.set(1, dari.distanceTo(tengah) * (1 - celah), 1)
        tangga.setMatrixAt(i * 2 + s, m.compose(dari, q.copy(putarKe(v3(0, 1), tengah.clone().sub(dari).normalize())), besar))
      }
    }
    tangga.instanceMatrix.needsUpdate = true
  }
  bentuk(0.5, 0)
  return { grup, bentuk, letakX: (u: number) => (u - 0.5) * panjang }
}

/** Bagian dalam inti sel beta. Siswa melayang di antara benang DNA, dan nukleolus ada di tengahnya. */
export function ruangInti(): Ruang {
  const grup = new THREE.Group()
  const kulit = new THREE.Mesh(new THREE.SphereGeometry(R + 0.5, 56, 36), new THREE.MeshBasicMaterial({ color: '#a493ee', side: THREE.BackSide }))
  grup.add(kulit)

  // ---------- Pori di selubungnya, dan satu pori besar yang bisa diperiksa
  const arahPori = v3(-0.86, 0.12, 0.42).normalize()
  const cincin = (r: number, tebal: number, d: THREE.Vector3): Bagian[] => {
    const q = putarKe(HADAP, d.clone().negate())
    const p = d.clone().multiplyScalar(R)
    return [new THREE.TorusGeometry(r, tebal, 8, 20), new THREE.CircleGeometry(r, 20)].map((g, i) => [g.applyQuaternion(q).translate(p.x, p.y, p.z), i ? TERANG : '#6f5bd0'])
  }
  const kecil = Array.from({ length: 150 }, (_, i) => sebar(i, 150)).filter((d) => d.angleTo(arahPori) > 0.24)
  const semua = kecil.map((d) => cincin(0.62, 0.22, d))
  grup.add(gambar(semua.map((x) => x[0])), new THREE.Mesh(rakit(semua.map((x) => x[1])), datar(TERANG)))
  const pori = new THREE.Group()
  pori.position.copy(arahPori).multiplyScalar(R - 0.4)
  pori.quaternion.copy(putarKe(HADAP, arahPori.clone().negate()))
  const kelopak = Array.from({ length: 8 }, (_, i) => {
    const g = new THREE.Group()
    g.rotation.z = (i / 8) * Math.PI * 2
    g.add(gambar([[bola(0.82, 0, 2.05, 0, 0.92, 1, 0.8), '#8f7be0'], [bola(0.36, 0, 1.35, 0.35), KUNING]]))
    pori.add(g)
    return g
  })
  pori.add(new THREE.Mesh(new THREE.CircleGeometry(2, 36).translate(0, 0, -0.2), datar(TERANG)))
  grup.add(pori)

  // ---------- Nukleolus, dan bagian ribosom yang dibuat di sana
  const nukleolus = new THREE.Group()
  nukleolus.add(
    gambar([
      [bola(RN, 0, 0, 0, 1.05, 0.95, 1), '#c78be6'],
      ...Array.from({ length: 34 }, (_, i): Bagian => {
        const d = sebar(i, 34).multiplyScalar(RN * 0.93)
        return [bola(0.95 + (i % 3) * 0.28, d.x * 1.05, d.y * 0.95, d.z), ['#b673dd', '#d5a2ef', '#a862d2'][i % 3]]
      }),
    ]),
  )
  const kiriman = Array.from({ length: 5 }, () => buatRibosomMini(0.62))
  grup.add(nukleolus, ...kiriman)

  // ---------- DNA yang tergulung: beberapa benang panjang di sekeliling ruang
  const lengkung = (th: number, putar: number, r: number, ayun: number, lebar = 1.7) =>
    new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8 - 0.5) * lebar + putar
      return v3(Math.sin(a) * Math.cos(th), Math.sin(th) + Math.sin(i * 1.6 + putar) * ayun, Math.cos(a) * Math.cos(th)).multiplyScalar(r + Math.sin(i * 2.2) * 0.9)
    }))
  const jalurUtama = lengkung(0.42, 1.05, 15.5, 0.05, 1.3)
  const utama = benangHiston(jalurUtama, 9, 1)
  const pusatUtama = jalurUtama.getPointAt(0.5)
  const benang = new THREE.Group()
  benang.position.copy(pusatUtama)
  utama.position.copy(pusatUtama).negate()
  benang.add(utama)
  grup.add(benang)
  for (const [th, putar, r] of [[-0.95, 1.4, 19], [0.98, -1.1, 19.5], [-0.35, 2.75, 19], [0.45, 3.9, 19], [-0.75, 4.75, 20]] as const) grup.add(benangHiston(lengkung(th, putar, r, 0.09), 12, 0.95))

  // ---------- Gen insulin, dengan RNA polimerase yang sedang menunggu di dekatnya
  const PANJANG = 13
  const meja = new THREE.Group()
  meja.position.set(-0.5, -4.9, 13.4)
  meja.rotation.set(0.1, -0.12, 0.08)
  const gen = buatGen(PANJANG)
  const papan = gambar([[new THREE.BoxGeometry(2.2, 0.32, 0.6).translate(-4.6, 1.75, 0), KUNING]])
  meja.add(gen.grup, papan)
  const badan = gambar([
    [bola(1.45, 0, 0.55, -0.85, 1.25, 1, 0.75), '#8ed1ab'],
    [bola(1.3, 0.15, -0.95, -0.85, 1.2, 0.9, 0.75), '#7cc4a0'],
    [bola(0.7, -1.2, 1.35, -0.6), '#a5dcb9'],
  ])
  const mesin = new THREE.Group()
  mesin.add(badan)
  const salinan = new Tali(40, 8)
  const biruRna = new THREE.Color(WARNA_RNA)
  meja.add(mesin, salinan.mesh)
  grup.add(meja)

  // ---------- Spliseosom yang memegang satu intron
  const potong = new THREE.Group()
  potong.position.set(10.6, 1.6, 12.2)
  potong.rotation.set(-0.05, -0.68, 0)
  const gigit = [1, -1].map((s) => gambar([[bola(1.25, s * 1.05, 0.15, -0.5), '#f6b26b'], [bola(0.8, s * 1.75, 0.95, -0.35), '#ffcf99'], [bola(0.95, s * 0.9, -1.15, -0.45), '#ff8f5d']]))
  const ekson = [-1, 1].map((s) => gambar([[new THREE.CapsuleGeometry(0.42, 2, 6, 14).rotateZ(Math.PI / 2).translate(s * 2.6, 0.1, 0.75), s < 0 ? BIRU : KUNING]]))
  const intron = new Tali(50, 8)
  const abu = new THREE.Color(WARNA_INTRON)
  potong.add(...gigit, ...ekson, intron.mesh)
  grup.add(potong)

  // ---------- mRNA yang berjalan keluar
  const utusan = new Tali(60, 8)
  grup.add(utusan.mesh)

  let [jalan, longgar, sambung, keluar, bangun] = [0, 0, 0, 0, 0]
  const p0 = pori.position
  function susun(waktu: number) {
    // Polimerase berjalan di sepanjang gen saat diperiksa, dan RNA-nya memanjang di belakangnya.
    const mata = lerp(0.2, 0.86, lunak(jalan))
    gen.bentuk(mata, Math.max(0.55 * Math.min(1, jalan * 6), longgar * 0.8))
    mesin.position.set(gen.letakX(mata), 0.1 + Math.sin(waktu * 1.3) * 0.08 + (1 - Math.min(1, jalan * 5)) * 2.4, 0)
    salinan.mesh.visible = jalan > 0.12
    if (salinan.mesh.visible) {
      const n = (mata - 0.2) * PANJANG
      salinan.bentuk((u, p) => p.set(gen.letakX(mata) - (1 - u) * n * 0.55 - 0.3, 0.2 + (1 - u) ** 0.8 * n * 0.38, 0.9 + (1 - u) * 0.9 + Math.sin(u * 7 + waktu) * 0.12), () => 0.17, () => biruRna)
    }
    // Kedua ujung intron ditarik bertemu, lalu eksonnya merapat.
    const rapat = lunak(clamp(sambung * 1.5 - 0.3, 0, 1))
    ekson.forEach((e, i) => (e.position.x = (i ? -1 : 1) * rapat * 1.12))
    gigit.forEach((g, i) => (g.position.x = (i ? 1 : -1) * Math.sin(clamp(sambung, 0, 1) * Math.PI * 3) * 0.22))
    const naikan = lunak(clamp(sambung * 1.6 - 0.75, 0, 1)) * 2.2
    intron.bentuk((u, p) => {
      const a = u * Math.PI * 2
      const lebar = lerp(1.1, 0.75, rapat)
      p.set(lerp(-1.3, 1.3, u) * (1 - rapat) - Math.sin(a) * lebar, 0.1 + (1 - Math.cos(a)) * 0.95 + naikan, 0.85 + Math.sin(a) * 0.2)
    }, () => 0.21 * (1 - 0.35 * lunak(clamp(sambung * 2 - 1, 0, 1))), () => abu)
    // Pori melebar sedikit, dan mRNA lewat di tengahnya.
    kelopak.forEach((k, i) => k.children[0].position.set(0, Math.sin(waktu * 0.9 + i) * 0.03 + Math.sin(keluar * Math.PI) * 0.4, 0))
    const maju = (waktu * 0.05) % 1
    const u0 = keluar > 0 && keluar < 1 ? lunak(keluar) : maju
    utusan.bentuk((u, p) => {
      const d = 9.5 - u0 * 14 + u * 4.6
      p.copy(arahPori).multiplyScalar(-d).add(p0)
      p.y += Math.sin(u * 8 + waktu * 1.5) * 0.3 * clamp(d / 3, 0, 1)
      p.z += Math.cos(u * 6 + waktu) * 0.3 * clamp(d / 3, 0, 1)
    }, () => 0.2, () => biruRna)
    kiriman.forEach((k, i) => {
      const u = (waktu * 0.045 + i / 5 + bangun * 0.8) % 1
      const d = sebar(i, 5).applyAxisAngle(v3(0, 1), 0.6)
      if (d.z < 0) d.z *= -1
      k.position.copy(d).multiplyScalar(lerp(RN + 0.4, 12, u))
      k.scale.setScalar(Math.max(0.01, Math.sin(u * Math.PI) ** 0.5) * (1 + 0.5 * Math.sin(bangun * Math.PI)))
      k.rotation.set(waktu * 0.3 + i, waktu * 0.4, 0)
    })
  }
  susun(0)
  meja.updateMatrixWorld(true)
  const diMeja = (x: number, y = 0, z = 0) => v3(x, y, z).applyMatrix4(meja.matrixWorld)

  const sasaran: Sasaran[] = [
    { id: 'gen', di: diMeja(1.8), r: 1.6, dari: v3(1.6, -3.4, 20.4), benda: papan, peraga: (u) => (longgar = Math.sin(u * Math.PI)) },
    { id: 'polimerase', di: diMeja(-4, 2.3), r: 1.8, dari: v3(-3.4, -1.4, 20.8), peraga: (u) => (jalan = u < 0.82 ? u / 0.82 : (1 - u) / 0.18) },
    { id: 'histon', di: pusatUtama, r: 2.2, dari: v3(6.2, 4.4, 5.6), benda: benang },
    { id: 'spliseosom', di: potong.position, r: 2, dari: v3(5.6, 2.2, 18.2), peraga: (u) => (sambung = u) },
    { id: 'nukleolus', di: v3(0, 1.4, RN * 1.1), r: 3.2, dari: v3(0, 3.6, 15), benda: nukleolus, peraga: (u) => (bangun = u) },
    { id: 'pori', di: pori.position, r: 2.4, dari: v3(-12.5, 2.6, 12.6), peraga: (u) => (keluar = u) },
  ]
  // Protein kecil dan basa lepas yang melayang, kecuali di garis pandang ke bagian yang diperiksa.
  const AWAL = v3(0.6, 0.2, 21.6)
  const garis = sasaran.flatMap((s) => [new THREE.Line3(s.dari, s.di), new THREE.Line3(AWAL, s.di)])
  const dekat = v3(0, 0)
  const butir = [KUNING, WARNA_RNA, MERAH].map((warna, k) => {
    const di = Array.from({ length: 80 }, (_, i) => sebar(i, 80).applyAxisAngle(v3(1, 0, 1).normalize(), k * 0.8).multiplyScalar(9 + ((i * 37 + k * 11) % 100) * 0.12)).filter((x) => garis.every((g) => g.closestPointToPoint(x, true, dekat).distanceTo(x) > 1.9))
    return tabur(rakit([[bola(0.22), warna]]), di.length, (i) => ({ di: di[i], besar: 0.7 + (i % 4) * 0.22 }))
  })
  grup.add(...butir)
  return {
    grup,
    kabut: [15, 48],
    label: [],
    terapkan() {},
    detak(_dt, waktu) {
      susun(waktu)
      butir.forEach((b, i) => b.position.set(Math.sin(waktu * 0.5 + i * 2) * 0.35, Math.cos(waktu * 0.4 + i) * 0.35, 0))
      nukleolus.rotation.y = waktu * 0.03
    },
    terbang: {
      awal: AWAL,
      laju: 8,
      halang: RN * 0.85,
      luar: R - 3,
      sasaran,
      batas(p) {
        if (p.length() < RN + 2.2) p.setLength(RN + 2.2)
      },
    },
  }
}
