import * as THREE from 'three'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import { Tali } from '../../../scenes/tali.ts'
import { bola, cakram, gambar, pipa, rakit, v3, type Bagian } from '../../../scenes/tinta.ts'
import { putarKe, sebar, tabur, type Ruang, type Sasaran } from '../../jelajah/ruang.ts'
import { karbonDioksida } from '../../transpor-membran/benda.ts'
import { WARNA_CAHAYA } from '../adegan.ts'
import { ELEKTRON, KARBON_WARNA, buatFoton, buatRubisco, cincinGula, elektron } from '../benda.ts'

const { clamp, lerp, smoothstep } = THREE.MathUtils
const lunak = (u: number) => smoothstep(u, 0, 1)
const HADAP = v3(0, 0, 1)
/** Jari-jari kloroplas, dan granum besar di tengahnya. */
const [R, RG] = [25, 4.4]
const [TUA, MUDA] = ['#3f9d5f', '#58bd78']

/** Tumpukan tilakoid. */
const tumpukan = (n: number, r: number, tebal: number): Bagian[] => Array.from({ length: n }, (_, i) => [cakram(r, tebal).translate(0, (i - (n - 1) / 2) * tebal * 1.16, 0), i % 2 ? TUA : MUDA])

/** Molekul klorofil: cincin pipih dengan magnesium di tengah, dan ekor panjang yang menancap di membran. */
function buatKlorofil() {
  const cincin = Array.from({ length: 4 }, (_, i): Bagian[] => {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    return [
      [new THREE.TorusGeometry(0.52, 0.17, 10, 5).rotateZ(a).translate(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0), '#2f9e54'],
      [bola(0.2, Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0), '#3f7df0'],
    ]
  }).flat()
  const ekor = pipa([v3(0.9, -1.4), v3(1.3, -2.2, 0.1), v3(0.8, -3, 0.2), v3(1.3, -3.8, 0), v3(0.9, -4.6, -0.2)], 0.17, 40, 8)
  return gambar([...cincin, [new THREE.TorusGeometry(1.52, 0.1, 8, 36), '#4fbf70'], [bola(0.34), '#d8f59a'], [ekor, '#8ccf5f']])
}

/** Bagian dalam kloroplas. Siswa melayang di stroma, dan granum terbesar ada di tengahnya. */
export function ruangDaun(): Ruang {
  const grup = new THREE.Group()
  const kulit = new THREE.Mesh(new THREE.SphereGeometry(R + 0.5, 56, 36), new THREE.MeshBasicMaterial({ color: '#9ad88a', side: THREE.BackSide }))
  grup.add(kulit)

  // ---------- Granum: satu yang besar di tengah, beberapa di kejauhan, dan lamela yang menghubungkannya
  const granum = new THREE.Group()
  granum.add(gambar(tumpukan(6, RG, 1.05)))
  grup.add(granum)
  const LAIN: [THREE.Vector3, number, number][] = [
    [v3(-16.5, 4, -4), 5, 2.9], [v3(15.5, 6, -7), 6, 2.8], [v3(4, -14.5, -8), 5, 3], [v3(-9, -12.5, 4), 4, 2.5],
    [v3(-6, 13.5, -9), 5, 2.7], [v3(12, -8.5, -11), 4, 2.6], [v3(13.5, -10, 8), 4, 2.3], [v3(1, 5, -18), 6, 3.2],
  ]
  const jauh = LAIN.map(([di, n, r], i): Bagian[] => tumpukan(n, r, 0.82).map(([g, w]) => [g.rotateZ(Math.sin(i * 2.1) * 0.22).rotateX(Math.cos(i * 1.7) * 0.2).translate(di.x, di.y, di.z), w]))
  grup.add(
    gambar(jauh.flat()),
    gambar(LAIN.slice(0, 6).map(([di], i): Bagian => {
      const y = ((i % 5) - 2) * 1.05
      const luar = v3(di.x, 0, di.z).normalize()
      return [pipa([luar.clone().multiplyScalar(RG - 0.5).setY(y), v3(di.x * 0.5, lerp(y, di.y, 0.35) + 0.8, di.z * 0.5), di], 0.34, 40, 8), TUA]
    })),
  )

  // ---------- Klorofil di tepi granum, dan cahaya yang mengenainya
  const klorofil = new THREE.Group()
  klorofil.position.set(3.4, -3.4, 9.6)
  klorofil.rotation.set(-0.1, -0.12, 0.12)
  klorofil.scale.setScalar(1.05)
  klorofil.add(buatKlorofil())
  const foton = [WARNA_CAHAYA.merah, WARNA_CAHAYA.biru, WARNA_CAHAYA.hijau].map((w) => {
    const f = buatFoton(w)
    f.scale.setScalar(1.7)
    klorofil.add(f)
    return f
  })
  const lompat = elektron(0.34)
  klorofil.add(lompat)
  grup.add(klorofil)

  // ---------- RuBisCO yang sedang bekerja
  const meja = new THREE.Group()
  meja.position.set(-8.6, -3.2, 11.4)
  const rubisco = buatRubisco()
  rubisco.scale.setScalar(2.3)
  const co2 = karbonDioksida(1.8)
  const rantai = (n: number) => gambar(Array.from({ length: n }, (_, i): Bagian => [bola(0.36, (i - (n - 1) / 2) * 0.72, i % 2 ? 0.2 : -0.2), KARBON_WARNA]))
  const lima = rantai(5)
  const tiga = [rantai(3), rantai(3)]
  meja.add(rubisco, co2, lima, ...tiga)
  grup.add(meja)

  // ---------- Butir pati, dengan rantai gula di permukaannya
  const pati = new THREE.Group()
  pati.position.set(9.2, 3.4, 9.6)
  pati.rotation.set(0.2, -0.5, 0.25)
  pati.add(gambar([[bola(3, 0, 0, 0, 1.18, 0.74, 0.86), '#fff3d6'], ...[1, 0.68, 0.36].map((s): Bagian => [new THREE.TorusGeometry(2.1 * s, 0.09, 8, 44).scale(1.15, 0.72, 1).translate(0, 0, 2.62 - s * 0.72), '#e6cf9a'])]))
  const gula = Array.from({ length: 6 }, (_, i) => {
    const g = gambar(cincinGula(KUNING))
    g.scale.setScalar(1.15)
    g.userData = { x: -2.6 + i * 1.02 }
    pati.add(g)
    return g
  })
  grup.add(pati)

  // ---------- DNA kloroplas: dua tali yang berpilin, ujungnya bersambung
  const dna = new THREE.Group()
  dna.position.set(-4.2, 6.2, 10.6)
  dna.rotation.set(0.45, 0.3, 0)
  const tali = [new Tali(150, 8), new Tali(150, 8)]
  const w = [new THREE.Color(MERAH), new THREE.Color('#33a4f8')]
  const LILIT = 9
  const anak = gambar(Array.from({ length: 36 }, (_, i): Bagian => {
    const [a, b] = [(i / 36) * Math.PI * 2, (i / 36) * Math.PI * 2 * LILIT]
    return [new THREE.CylinderGeometry(0.08, 0.08, 0.72, 8).rotateZ(Math.PI / 2 + b).translate(2.2, 0, 0).rotateY(-a), i % 2 ? KUNING : '#4fb48c']
  }))
  dna.add(...tali.map((t) => t.mesh), anak)
  tali.forEach((t, k) => t.bentuk((u, p) => {
    const [a, b] = [u * Math.PI * 2, u * Math.PI * 2 * LILIT + k * Math.PI]
    const r = 2.2 + Math.cos(b) * 0.4
    p.set(Math.cos(a) * r, Math.sin(b) * 0.4, Math.sin(a) * r)
  }, () => 0.17, () => w[k]))
  grup.add(dna)

  // ---------- Jendela di membran gandanya: dua lapis yang terpotong, dan pintu untuk gula
  const arah = v3(0.62, 0.5, 0.6).normalize()
  const jendela = new THREE.Group()
  jendela.position.copy(arah).multiplyScalar(R - 0.6)
  jendela.quaternion.copy(putarKe(HADAP, arah.clone().negate()))
  jendela.add(
    new THREE.Mesh(new THREE.CircleGeometry(3.3, 48).translate(0, 0, 0.1), new THREE.MeshBasicMaterial({ color: '#d9f0ff' })),
    gambar([
      [new THREE.TorusGeometry(3.5, 0.42, 14, 56), '#2f7d4a'],
      [new THREE.TorusGeometry(2.65, 0.32, 14, 56).translate(0, 0, 0.75), '#6cc07d'],
    ]),
  )
  const masuk = [karbonDioksida(1.5), karbonDioksida(1.5)]
  const keluar = rantai(3)
  keluar.scale.setScalar(0.85)
  jendela.add(...masuk, keluar)
  grup.add(jendela)

  let [kena, ikat, lepas, bernapas, pilin] = [0, 0, 0, 0, 0]
  function susun(waktu: number) {
    // Foton merah dan biru hilang di klorofil. Yang hijau memantul.
    foton.forEach((f, i) => {
      const u = clamp(kena * 1.9 - i * 0.42, 0, 1)
      const diam = !kena
      const turun = diam ? 0 : lunak(Math.min(1, u * 1.8))
      const x = -1.5 + i * 1.5
      f.visible = diam ? i < 3 : i === 2 || turun < 0.97
      f.position.set(x, lerp(3.4 + Math.sin(waktu * 1.3 + i) * 0.15, 0.9, turun), 0.5)
      f.rotation.z = 0
      if (i === 2 && u > 0.56) {
        const b = (u - 0.56) / 0.44
        f.position.set(x + b * 2.6, lerp(0.9, 3.6, b), 0.6)
        f.rotation.z = Math.PI - 0.75
      }
    })
    const naik = Math.sin(clamp(kena * 1.7 - 0.55, 0, 1) * Math.PI)
    lompat.position.set(0, naik * 2.4, 0.75)
    lompat.scale.setScalar(1 + naik * 0.4)
    // Lima karbon ditambah satu, lalu terbelah menjadi dua rantai berkarbon tiga.
    const [datang, jadi] = [lunak(clamp(ikat * 2.4, 0, 1)), lunak(clamp(ikat * 2.4 - 1.2, 0, 1))]
    const y = Math.sin(waktu * 1.1) * 0.12
    rubisco.rotation.y = waktu * 0.25 + ikat * 2.4
    co2.visible = lima.visible = jadi < 0.03
    co2.position.set(lerp(3.6, 0.5, datang), lerp(2.6, 0, datang) + y, 1.5)
    lima.position.set(lerp(-3.6, -0.4, datang), lerp(2.7, 0, datang) - y, 1.6)
    co2.scale.setScalar(1.8 * (1 - datang * 0.5))
    lima.scale.setScalar(1 - datang * 0.5)
    tiga.forEach((g, i) => {
      g.visible = jadi >= 0.03
      g.position.set((i ? 1 : -1) * jadi * 3.1, -jadi * 2.2 + y, 1.8)
      g.scale.setScalar(0.4 + jadi * 0.6)
    })
    // Gula di ujung rantai lepas satu per satu, seperti di malam hari.
    gula.forEach((g, i) => {
      const u = lunak(clamp(lepas * 2.2 - (5 - i) * 0.24, 0, 1)) * (1 - lunak(clamp(lepas * 6 - 5, 0, 1)))
      const x = g.userData.x
      g.position.set(x + u * 2.2, Math.sin(i * 1.1) * 0.35 + u * (2.2 + (i % 3) * 0.5), 2.72 - Math.abs(x) * 0.26 + u * 0.8)
      g.rotation.z = u * 2
    })
    masuk.forEach((m, i) => {
      const u = (waktu * 0.11 + i * 0.5 + bernapas * 1.5) % 1
      m.position.set(-0.9 + i * 0.5, 0.9 - i * 0.6, lerp(-1.5, 6.5, u))
      m.scale.setScalar(1.5 * Math.max(0.01, Math.sin(u * Math.PI) ** 0.5))
    })
    const v = (waktu * 0.09 + 0.3 + bernapas * 1.5) % 1
    keluar.position.set(1.1, -0.7, lerp(6, -1.5, v))
    keluar.scale.setScalar(0.85 * Math.max(0.01, Math.sin(v * Math.PI) ** 0.5))
    dna.rotation.y = 0.3 + waktu * 0.12 + lunak(pilin) * Math.PI
  }
  susun(0)

  const sasaran: Sasaran[] = [
    { id: 'tilakoid', di: v3(-0.6, 1.6, RG + 0.2), r: 2.8, dari: v3(-1.6, 5, 14.5), benda: granum },
    { id: 'klorofil', di: klorofil.position, r: 2.1, dari: v3(3.2, -2.2, 17.8), peraga: (u) => (kena = u) },
    { id: 'rubisco', di: meja.position, r: 2.4, dari: v3(-7.6, -1.6, 19.6), benda: rubisco, peraga: (u) => (ikat = u) },
    { id: 'pati', di: pati.position, r: 2.8, dari: v3(6.4, 4.2, 18.4), peraga: (u) => (lepas = u) },
    { id: 'membran', di: jendela.position, r: 3.2, dari: v3(7.4, 6.4, 7.6), peraga: (u) => (bernapas = lunak(u)) },
    { id: 'dna', di: dna.position, r: 2.6, dari: v3(-3.4, 8.2, 18.2), peraga: (u) => (pilin = u) },
  ]
  // Ribosom, elektron, dan CO2 kecil yang melayang, kecuali di garis pandang ke bagian yang diperiksa.
  const AWAL = v3(0.4, 0.4, 21.6)
  const garis = sasaran.flatMap((s) => [new THREE.Line3(s.dari, s.di), new THREE.Line3(AWAL, s.di)])
  const dekat = v3(0, 0)
  const KECIL: Bagian[][] = [[[bola(0.2), '#c9a2ef']], [[bola(0.17), ELEKTRON]], [[bola(0.16, -0.24), MERAH], [bola(0.17), KARBON_WARNA], [bola(0.16, 0.24), MERAH]]]
  const butir = KECIL.map((b, k) => {
    const di = Array.from({ length: 80 }, (_, i) => sebar(i, 80).applyAxisAngle(v3(1, 0, 1).normalize(), k * 0.8).multiplyScalar(9 + ((i * 37 + k * 11) % 100) * 0.12)).filter((x) => garis.every((g) => g.closestPointToPoint(x, true, dekat).distanceTo(x) > 1.9))
    return tabur(rakit(b), di.length, (i) => ({ di: di[i], besar: 0.8 + (i % 4) * 0.22 }))
  })
  grup.add(...butir)
  return {
    grup,
    kabut: [16, 50],
    label: [],
    terapkan() {},
    detak(_dt, waktu) {
      susun(waktu)
      butir.forEach((b, i) => b.position.set(Math.sin(waktu * 0.5 + i * 2) * 0.35, Math.cos(waktu * 0.4 + i) * 0.35, 0))
    },
    terbang: {
      awal: AWAL,
      laju: 8,
      halang: RG * 0.8,
      luar: R - 3,
      sasaran,
      batas(p) {
        if (p.length() < RG + 2.8) p.setLength(RG + 2.8)
      },
    },
  }
}
