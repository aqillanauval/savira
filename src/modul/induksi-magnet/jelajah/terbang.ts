import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING, MERAH, datar, huruf } from '../../../scenes/benda.ts'
import { bola, cakram, cat, gambar, pipa, rakit, selaput, tepi, v3, type Bagian } from '../../../scenes/tinta.ts'
import { putarKe, sebar, tabur, type Ruang, type Sasaran } from '../../jelajah/ruang.ts'
import { BESI, TEMBAGA } from '../benda.ts'

const { clamp } = THREE.MathUtils
const TEGAK = v3(0, 1)
const HADAP = v3(0, 0, 1)
const SATU = v3(1, 1, 1)

/** Benda kecil yang berjalan beriringan di beberapa jalur sekaligus: arah medan, atau air. */
function aliran(jalur: THREE.Vector3[][], per: number, geo: THREE.BufferGeometry) {
  const RUAS = 100
  const letak = jalur.map((j) => {
    const titik = new THREE.CatmullRomCurve3(j).getSpacedPoints(RUAS)
    return titik.map((p, i) => ({ p, q: putarKe(HADAP, titik[Math.min(RUAS, i + 1)].clone().sub(titik[Math.min(RUAS - 1, i)]).normalize()) }))
  })
  const mesh = new THREE.InstancedMesh(geo, cat, jalur.length * per)
  const garis = new THREE.InstancedMesh(geo, tepi, jalur.length * per)
  garis.instanceMatrix = mesh.instanceMatrix
  mesh.add(garis)
  mesh.frustumCulled = garis.frustumCulled = false
  const [m, s] = [new THREE.Matrix4(), v3(1, 1, 1)]
  /** `geser`: sudah berjalan berapa kali panjang jalurnya. */
  function jalan(geser: number) {
    letak.forEach((l, k) => {
      for (let i = 0; i < per; i++) {
        const u = (((i + 0.5) / per + geser + k * 0.37) % 1 + 1) % 1
        const { p, q } = l[Math.floor(u * RUAS)]
        // Mengecil di kedua ujung, jadi tidak muncul dan hilang mendadak.
        mesh.setMatrixAt(k * per + i, m.compose(p, q, s.copy(SATU).multiplyScalar(clamp(Math.min(u, 1 - u) * 9, 0.001, 1))))
      }
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  jalan(0)
  return { mesh, jalan }
}
const mataPanah = (r: number, warna: string) => rakit([[new THREE.ConeGeometry(r, r * 2.6, 10).rotateX(Math.PI / 2), warna]])

// ================================================================ 1. Medan magnet raksasa
/** Jarak kutub dari pusat magnet, dan ukuran batangnya. */
const KUTUB = 5.6
const UJUNG = 7.4
const TEBAL = 3.6
/** Arah dan kuat medan di sebuah titik, dari dua kutub yang berlawanan. */
function medanDi(p: THREE.Vector3) {
  const [a, b] = [p.clone().add(v3(KUTUB, 0)), p.clone().sub(v3(KUTUB, 0))]
  return a.multiplyScalar(1 / a.length() ** 3).sub(b.multiplyScalar(1 / b.length() ** 3))
}
/** Garis gaya di bidang xy, dari utara ke selatan. */
function garisGaya(sudut: number) {
  const titik = [v3(-KUTUB - Math.cos(sudut) * 0.4, Math.sin(sudut) * 0.4)]
  const selatan = v3(KUTUB, 0)
  for (let i = 0; i < 900 && titik.at(-1)!.distanceTo(selatan) > 0.4; i++) titik.push(titik.at(-1)!.clone().add(medanDi(titik.at(-1)!).setLength(0.08)))
  return titik.filter((_, i) => i % 6 === 0)
}
const keliling = (p: THREE.Vector3, sudut: number) => p.clone().applyAxisAngle(v3(1, 0), sudut)

export function ruangMedan(): Ruang {
  const grup = new THREE.Group()
  // Kutub utara merah di kiri, selatan biru di kanan, sama dengan magnet di modulnya.
  grup.add(gambar([-1, 1].map((s): Bagian => [new RoundedBoxGeometry(UJUNG + 0.05, TEBAL, TEBAL, 5, 0.4).translate((s * UJUNG) / 2, 0, 0), s < 0 ? MERAH : BIRU])))
  for (const [s, teks] of [[-1, 'U'], [1, 'S']] as const)
    for (let k = 0; k < 4; k++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7), huruf(teks))
      p.position.copy(keliling(v3(s * 4, 0, TEBAL / 2 + 0.03), (k * Math.PI) / 2))
      p.rotation.x = (k * Math.PI) / 2
      grup.add(p)
    }

  const lengkung = [1.44, 1.74, 2.14].map(garisGaya)
  const jalur = Array.from({ length: 8 }, (_, k) => lengkung.map((l) => l.map((p) => keliling(p, (k * Math.PI) / 4)))).flat()
  grup.add(new THREE.Mesh(rakit(jalur.map((j): Bagian => [pipa(j, 0.05, 70, 6), '#1967d6'])), datar('#1967d6', 0.75)))
  const arah = aliran(jalur, 5, mataPanah(0.2, '#5aa2ff'))
  grup.add(arah.mesh)

  // Serbuk besi: tiap butir sejajar dengan medan di tempatnya.
  const serbuk = tabur(rakit([[new THREE.CapsuleGeometry(0.055, 0.42, 3, 7), '#7f7aa8']]), 900, (i) => {
    const di = sebar(i, 900).multiplyScalar(5 + (((i * 61) % 100) / 100) ** 0.8 * 19)
    // Yang jatuh di dalam magnet digeser ke luar.
    const jauh = Math.hypot(di.y, di.z)
    if (Math.abs(di.x) < UJUNG + 0.8 && jauh < 3.2) di.multiply(v3(1, 3.4 / (jauh || 1), 3.4 / (jauh || 1)))
    const b = medanDi(di)
    return { di, besar: clamp(b.length() * 26, 0.45, 1.25), putar: putarKe(TEGAK, b.normalize()) }
  })
  grup.add(serbuk)

  // Dua cincin sejauh yang sama dari magnetnya, jadi kuat medannya sama. Yang berbeda hanya arah bidangnya.
  const R = 1.9
  const JAUH = 7.8
  const cincin = [Math.PI / 4, -Math.PI / 8].map((sudut, i) => {
    const g = new THREE.Group()
    const isi = new THREE.Mesh(new THREE.CircleGeometry(R, 48), datar(KUNING, 0.4))
    ;(isi.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide
    g.add(gambar([[new THREE.TorusGeometry(R, 0.17, 14, 72), TEMBAGA]]), isi)
    const luar = v3(0, Math.sin(sudut), Math.cos(sudut))
    const samping = v3(0, Math.cos(sudut), -Math.sin(sudut))
    g.position.copy(luar).multiplyScalar(JAUH)
    g.quaternion.copy(putarKe(HADAP, i ? luar : v3(1, 0)))
    // Garis-garis di sekitar cincinnya: menembus yang tegak lurus, dan hanya lewat di sisi yang sejajar.
    const tempat = i ? [-1, 1].flatMap((n) => [-1.2, -0.4, 0.4, 1.2].map((t) => [n * 0.75, t])) : [-1, 0, 1].flatMap((n) => [-1, 0, 1].map((t) => [n * 0.95, t * 0.95]))
    const lurus = tempat.map(([n, t]) => [-3.4, -1, 1, 3.4].map((x) => v3(x, 0).add(g.position).addScaledVector(luar, n).addScaledVector(samping, t)))
    const lewat = aliran(lurus, 3, mataPanah(0.17, i ? '#ffffff' : KUNING))
    grup.add(g, new THREE.Mesh(rakit(lurus.map((l): Bagian => [pipa(l, 0.028, 6, 5), '#ffffff'])), datar(i ? '#6d7fb8' : '#e08a00', 0.85)), lewat.mesh)
    return { g, luar, samping, lewat }
  })
  const [tegak, sejajar] = cincin

  // Kompas yang menempel di salah satu garis gaya.
  const jejak = lengkung[1]
  const n = Math.round(jejak.length * 0.7)
  const kompas = new THREE.Group()
  kompas.position.copy(jejak[n])
  const jarum = gambar([-1, 1].map((s): Bagian => [new THREE.ConeGeometry(0.24, 1.05, 4).rotateZ((-s * Math.PI) / 2).translate(s * 0.52, 0, 0).scale(1, 1, 0.5), s > 0 ? MERAH : '#e9edf6']))
  jarum.position.z = 0.3
  kompas.add(gambar([[cakram(1.5, 0.4).rotateX(Math.PI / 2), KUNING], [cakram(1.28, 0.1).rotateX(Math.PI / 2).translate(0, 0, 0.19), '#fffcf4']]), jarum)
  const arahKompas = medanDi(jejak[n])
  const lurusnya = Math.atan2(arahKompas.y, arahKompas.x)
  jarum.rotation.z = lurusnya + 0.9
  grup.add(kompas)

  // Semburan panah saat kutubnya diperiksa: keluar dari utara, masuk ke selatan.
  const sembur = ([-1, 1] as const).map((s) => {
    const garis = Array.from({ length: 13 }, (_, i) => {
      const a = i * 2.4
      const r = Math.sqrt(i / 13)
      const [y, z] = [Math.cos(a) * r, Math.sin(a) * r]
      const titik = [0, 1, 2.2, 3.6, 5].map((j) => v3(s * (UJUNG + 0.2 + j), y * (1.4 + j * 0.65), z * (1.4 + j * 0.65)))
      return s < 0 ? titik : titik.reverse()
    })
    const a = aliran(garis, 2, mataPanah(0.26, s < 0 ? MERAH : BIRU))
    a.mesh.visible = false
    grup.add(a.mesh)
    return a
  })
  const semburkan = (i: 0 | 1) => (u: number) => {
    sembur[i].mesh.visible = u < 1
    sembur[i].jalan(u * 2)
  }

  let cepat = 0
  const dari = (c: (typeof cincin)[number], x: number, luar: number, samping: number) => c.g.position.clone().add(v3(x, 0)).addScaledVector(c.luar, luar).addScaledVector(c.samping, samping)
  const sasaran: Sasaran[] = [
    { id: 'utara', di: v3(-UJUNG - 0.3, 0), r: 2.6, dari: v3(-14.5, 3.4, 10), peraga: semburkan(0) },
    { id: 'selatan', di: v3(UJUNG + 0.3, 0), r: 2.6, dari: v3(14.5, 3.4, 10), peraga: semburkan(1) },
    { id: 'garis', di: kompas.position, r: 1.7, dari: kompas.position.clone().add(v3(1.5, 1.6, 9)), benda: kompas, peraga: (u) => (jarum.rotation.z = lurusnya + 0.9 * Math.cos(u * 13) * (1 - u) ** 2) },
    { id: 'tegak', di: tegak.g.position, r: 2, dari: dari(tegak, 6, 5.5, -1.2), benda: tegak.g, peraga: (u) => (cepat = Math.sin(u * Math.PI)) },
    { id: 'sejajar', di: sejajar.g.position, r: 2, dari: dari(sejajar, 1.5, 3.4, 8), benda: sejajar.g, peraga: (u) => (cepat = Math.sin(u * Math.PI)) },
  ]
  let geser = 0
  return {
    grup,
    kabut: [17, 62],
    label: [],
    terapkan() {},
    detak(dt, waktu) {
      arah.jalan(waktu * 0.035)
      geser += dt * (0.12 + cepat * 0.5)
      for (const c of cincin) c.lewat.jalan(geser)
    },
    terbang: {
      awal: v3(0, 4.5, 25),
      laju: 10,
      halang: 1.7,
      luar: 30,
      sasaran,
      batas(p) {
        const inti = v3(clamp(p.x, -UJUNG, UJUNG), 0)
        const d = p.distanceTo(inti)
        if (d < 4.4) p.sub(inti).setLength(4.4).add(inti)
      },
    },
  }
}

// ================================================================ 4. Pembangkit listrik tenaga air
/** Cincin datar dengan lubang di tengahnya. */
const gelang = (luar: number, dalam: number, tinggi: number, y: number) => {
  const s = new THREE.Shape().absarc(0, 0, luar, 0, Math.PI * 2, false)
  s.holes.push(new THREE.Path().absarc(0, 0, dalam, 0, Math.PI * 2, true))
  return new THREE.ExtrudeGeometry(s, { depth: tinggi, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(0, y, 0)
}
export function ruangPembangkit(): Ruang {
  const grup = new THREE.Group()
  const ATAS = 4.2
  const BAWAH = -5

  const poros = gambar([[cakram(0.55, 12.6), '#c9d1e0'], [cakram(0.95, 0.5).translate(0, -0.6, 0), KUNING], [cakram(0.95, 0.5).translate(0, -1.3, 0), KUNING]])
  poros.position.y = -0.4

  // Rotor: delapan kutub berselang-seling di sekeliling poros.
  const rotor = new THREE.Group()
  rotor.position.y = ATAS
  rotor.add(gambar([[cakram(2.1, 2), BESI], [cakram(0.9, 2.5), '#c9d1e0']]))
  const KUTUB8 = 8
  rotor.add(gambar(Array.from({ length: KUTUB8 }, (_, i): Bagian => [new RoundedBoxGeometry(1.5, 2.3, 1.1, 4, 0.16).translate(0, 0, 2.65).rotateY((i / KUTUB8) * Math.PI * 2), i % 2 ? BIRU : MERAH])))
  for (let i = 0; i < KUTUB8; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), huruf(i % 2 ? 'S' : 'U'))
    p.position.set(0, 0, 3.22).applyAxisAngle(TEGAK, (i / KUTUB8) * Math.PI * 2)
    p.rotation.y = (i / KUTUB8) * Math.PI * 2
    rotor.add(p)
  }

  // Stator: dua belas kumparan yang diam, dijepit dua gelang besi. Celahnya lebar supaya rotornya terlihat.
  const COIL = 12
  const persegi = (r: number) => {
    const [w, h] = [0.72, 1.45]
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => v3(x, y, r))
  }
  const stator = gambar(Array.from({ length: COIL }, (_, i) => [0, 0.2].map((s): Bagian => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(persegi(4.35 + s), true, 'catmullrom', 0.18), 48, 0.13, 8, true).rotateY(((i + 0.5) / COIL) * Math.PI * 2), TEMBAGA])).flat())
  stator.position.y = ATAS
  const rangka = gambar([[gelang(5.1, 4, 0.4, ATAS - 2.1), '#8f9bb5'], [gelang(5.1, 4, 0.4, ATAS + 1.7), '#8f9bb5'], ...Array.from({ length: 6 }, (_, i): Bagian => [cakram(0.14, 3.6).translate(0, ATAS, 4.95).rotateY((i / 6) * Math.PI * 2), '#8f9bb5'])])
  /** Lampu kecil di atas tiap kumparan: terang saat fluksnya berubah paling cepat. */
  const lampu = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 18, 14), datar('#ffffff'), COIL)
  lampu.frustumCulled = false
  for (let i = 0; i < COIL; i++) {
    const p = v3(0, ATAS + 2.35, 4.55).applyAxisAngle(TEGAK, ((i + 0.5) / COIL) * Math.PI * 2)
    lampu.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z))
  }
  const [PADAM, NYALA, warna] = [new THREE.Color('#8b94a8'), new THREE.Color('#ffd23d'), new THREE.Color()]

  // Turbin di dalam rumah siput, lalu air keluar lewat bawah.
  const turbin = new THREE.Group()
  turbin.position.y = BAWAH
  turbin.add(gambar([[cakram(0.85, 2.6), '#c9d1e0'], [bola(0.85, 0, -1.3, 0, 1, 0.8, 1), '#c9d1e0'], ...Array.from({ length: 9 }, (_, i): Bagian => [new RoundedBoxGeometry(1.75, 2, 0.16, 3, 0.06).rotateX(0.65).translate(1.55, 0, 0).rotateY((i / 9) * Math.PI * 2), KUNING])]))
  const spiral = Array.from({ length: 30 }, (_, i) => {
    const a = Math.PI - (i / 29) * Math.PI * 1.86
    const r = 4.4 - (i / 29) * 1.1
    return v3(Math.cos(a) * r, BAWAH, -Math.sin(a) * r)
  })
  const pesat = [v3(-19, 9.5, 7), v3(-15.5, 6.2, 6.4), v3(-11.5, 0.6, 5), v3(-8.4, -3.4, 3.2), v3(-5.5, BAWAH + 0.15, 1.2)]
  const jalurAir = [...pesat, ...spiral]
  const pipaAir = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(jalurAir), 170, 1.05, 22), selaput('#58b4f2', 0.86, 0.2))
  const keluar = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.9, 3.6, 40, 1, true).translate(0, BAWAH - 3.4, 0), selaput('#58b4f2', 0.86, 0.2))
  const air = [
    aliran([-0.45, 0, 0.45].map((s) => jalurAir.map((p, i) => p.clone().add(v3(0, Math.sin(i * 0.9 + s * 6) * 0.35 + s * 0.6, s)))), 26, rakit([[bola(0.2, 0, 0, 0, 0.8, 0.8, 1.7), '#1f7fe0']])),
    aliran(Array.from({ length: 7 }, (_, k) => Array.from({ length: 6 }, (_, i) => v3(0, BAWAH - 1.6 - i * 0.75, 1.2 + i * 0.14).applyAxisAngle(TEGAK, k * 0.9 + i * 0.35))), 3, rakit([[bola(0.18, 0, 0, 0, 0.8, 0.8, 1.6), '#1f7fe0']])),
  ]

  // Lantai, tiang, bendungan di kejauhan, dan kabel yang membawa listriknya pergi.
  const lantai = gambar([[gelang(7.4, 1.3, 0.45, 0.9), '#dfe5f1'], ...[0.6, 2.1, 3.7, 5.2].map((a): Bagian => [cakram(0.36, 6.6).translate(0, -2.4, 6.6).rotateY(a + 0.35), '#b7c1d6'])])
  const kabel = [-0.5, 0, 0.5].map((s) => [v3(3.4, ATAS + 2, -3 + s), v3(6.5, ATAS + 3.6, -5 + s), v3(12, ATAS + 3, -8 + s), v3(24, ATAS + 7, -15 + s)])
  const arus = aliran(kabel, 7, mataPanah(0.24, KUNING))
  grup.add(
    poros, rotor, stator, rangka, lampu, turbin, lantai, arus.mesh,
    ...air.map((a) => a.mesh),
    gambar([...kabel.map((k): Bagian => [pipa(k, 0.09, 40, 7), '#5d6885']), [new RoundedBoxGeometry(9, 26, 26, 4, 0.8).translate(-33, 0, 7), '#cfd7e6'], [new RoundedBoxGeometry(5, 3, 30, 4, 0.6).translate(-30, 13, 7), '#eef1f8']]),
    pipaAir, keluar,
  )

  let deras = 0
  let kilat = 0
  let putaran = 0
  let mengalir = 0
  const hias = () => {
    for (let i = 0; i < COIL; i++) {
      // GGL tiap kumparan mengikuti kutub yang sedang lewat di depannya.
      const e = Math.sin((putaran * (KUTUB8 / 2) - ((i + 0.5) / COIL) * (KUTUB8 / 2)) * Math.PI * 2)
      lampu.setColorAt(i, warna.lerpColors(PADAM, NYALA, clamp(Math.abs(e) * (1 + kilat), 0, 1) ** 2))
    }
    lampu.instanceColor!.needsUpdate = true
  }
  hias()
  return {
    grup,
    kabut: [20, 66],
    label: [],
    terapkan() {},
    detak(dt) {
      putaran += dt * (0.07 + deras * 0.16)
      rotor.rotation.y = poros.rotation.y = turbin.rotation.y = putaran * Math.PI * 2
      mengalir += dt * (0.05 + deras * 0.1)
      air[0].jalan(mengalir)
      air[1].jalan(mengalir * 5)
      arus.jalan(mengalir * 1.4)
      hias()
    },
    terbang: {
      awal: v3(3, 4.5, 24),
      laju: 9,
      halang: 1.2,
      luar: 27,
      sasaran: [
        { id: 'pesat', di: v3(-11.2, 0.4, 4.9), r: 2.2, dari: v3(-9, 4, 16.5), peraga: (u) => (deras = Math.sin(u * Math.PI)) },
        { id: 'turbin', di: turbin.position, r: 2.4, dari: v3(3.5, -0.9, 12), peraga: (u) => (deras = Math.sin(u * Math.PI)) },
        { id: 'poros', di: v3(0, -1.2, 0.7), r: 1.3, dari: v3(-3.5, -0.4, 11), benda: poros },
        { id: 'rotor', di: v3(0, ATAS + 0.9, 1.6), r: 2.3, dari: v3(1.5, 11.2, 9.5), benda: rotor },
        { id: 'stator', di: v3(3.1, ATAS, 3.1), r: 1.7, dari: v3(9.5, 5.6, 9.5), benda: stator, peraga: (u) => (kilat = Math.sin(u * Math.PI) * 2) },
      ],
      batas(p) {
        const d = Math.hypot(p.x, p.z)
        if (d < 8 && p.y > -10 && p.y < 7.6) p.multiply(v3(8 / (d || 1), 1, 8 / (d || 1)))
      },
    },
  }
}
