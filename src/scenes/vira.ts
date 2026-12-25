import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { TINTA, bola, cakram, cat, gambar, pipa, rakit, v3, type Bagian } from './tinta.ts'

const PUTIH = '#fbfcff'
const NAVY = '#123c8f'
const BIRU = '#1967d6'
const LANGIT = '#5cb3f6'
const KACA = '#8fdcfb'
const HIJAU = '#43f6be'
/** Warna yang diganti saat Vira menjadi salah satu temannya. */
export const WARNA_VIRA = { PUTIH, NAVY, BIRU, LANGIT, KACA }

// Helm: bola yang sedikit persegi.
const HELM = { x: 1.18, y: 0.95, z: 1.02, p: 0.9 }
const pangkat = (n: number, p: number) => Math.sign(n) * Math.abs(n) ** p
function helm() {
  const g = new THREE.SphereGeometry(1, 48, 34)
  const a = g.attributes.position
  for (let i = 0; i < a.count; i++) a.setXYZ(i, pangkat(a.getX(i), HELM.p) * HELM.x, pangkat(a.getY(i), HELM.p) * HELM.y, pangkat(a.getZ(i), HELM.p) * HELM.z)
  g.computeVertexNormals()
  return g
}
/** Titik di muka depan helm pada (x, y), diangkat sejauh `angkat`. */
function diHelm(x: number, y: number, angkat: number) {
  const k = 2 / HELM.p
  const sisa = Math.max(0, 1 - Math.abs(x / HELM.x) ** k - Math.abs(y / HELM.y) ** k)
  const z = sisa ** (1 / k) * HELM.z
  const n = v3(x / HELM.x ** 2, y / HELM.y ** 2, z / HELM.z ** 2).normalize()
  return v3(x, y, z).addScaledVector(n, angkat)
}
/** Lempeng yang mengikuti lengkung helm. `batas` memberi tepinya untuk tiap sudut; tepinya masuk ke dalam helm. */
function lempeng(batas: (sudut: number) => [number, number], angkat: number, ruas = 56, cincin = 9) {
  const pos: number[] = []
  const uv: number[] = []
  const muka: number[] = []
  const [cx, cy] = [0, Math.PI].map((s) => batas(s)).reduce(([a, b], [x, y]) => [a + x / 2, b + y / 2], [0, 0])
  for (let i = 0; i <= cincin; i++)
    for (let j = 0; j <= ruas; j++) {
      const [bx, by] = batas((j / ruas) * Math.PI * 2)
      const u = i / cincin
      const x = cx + (bx - cx) * u
      const y = cy + (by - cy) * u
      diHelm(x, y, u > 0.99 ? -0.03 : angkat * Math.sqrt(1 - (u * 0.92) ** 4)).toArray(pos, pos.length)
      uv.push(x, y)
      if (i && j) {
        const [d, c] = [i * (ruas + 1) + j, (i - 1) * (ruas + 1) + j]
        muka.push(c - 1, d - 1, d, c - 1, d, c)
      }
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(muka)
  g.computeVertexNormals()
  return g
}
const oval = (x: number, y: number, a: number, b: number, miring = 0) => (s: number): [number, number] => {
  const [p, q] = [Math.cos(s) * a, Math.sin(s) * b]
  return [x + p * Math.cos(miring) - q * Math.sin(miring), y + p * Math.sin(miring) + q * Math.cos(miring)]
}
/** Tepi kaca wajah: persegi bulat dengan lekuk di atas, seperti pada gambar aslinya. */
const wajah = (lebih = 0) => (s: number): [number, number] => {
  const x = pangkat(Math.cos(s), 0.62) * (0.86 + lebih)
  const y = pangkat(Math.sin(s), 0.7) * (0.5 + lebih)
  return [x, y - 0.07 - (y > 0 ? 0.13 * Math.exp(-(((x + 0.2) / 0.3) ** 2)) * (y / 0.5) : 0)]
}

/** Mata dan mulut digambar shader dari rumus jarak, jadi satu ekspresi bisa melebur ke ekspresi lain. */
const bahanWajah = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      uLihat: { value: new THREE.Vector2() },
      uKiri: { value: new THREE.Vector4(1, 0, 0, 1) },
      uKanan: { value: new THREE.Vector4(1, 0, 0, 1) },
      uMulut: { value: new THREE.Vector3(1, 0, 0) },
      uBuka: { value: 1 },
    },
    vertexShader: `
      varying vec2 vP; varying vec3 vN; varying vec3 vV;
      void main() {
        vP = uv; vec4 mv = modelViewMatrix * vec4(position, 1.);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec2 vP; varying vec3 vN; varying vec3 vV;
      uniform vec2 uLihat; uniform vec4 uKiri; uniform vec4 uKanan; uniform vec3 uMulut; uniform float uBuka;
      float oval(vec2 p, vec2 r) { float k = length(p / r); return (k - 1.) * min(r.x, r.y); }
      float ruas(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
      float busur(vec2 p, float r) { p.y += r * .45; return p.y > 0. ? abs(length(p) - r) : length(vec2(abs(p.x) - r, p.y)); }
      float mata(vec2 p, vec4 w, float arah) {
        float buka = oval(p, vec2(.115, max(.02, .17 * uBuka)) * w.w);
        float kedip = min(ruas(p, vec2(.11 * arah, .1), vec2(-.1 * arah, 0.)), ruas(p, vec2(-.1 * arah, 0.), vec2(.11 * arah, -.1))) - .034;
        float senang = busur(p, .115) - .034;
        return buka * w.x + kedip * w.y + senang * w.z;
      }
      void main() {
        vec2 p = vP + vec2(0., .06) - uLihat * vec2(.13, .09);
        float d = min(mata(p - vec2(-.4, .04), uKiri, -1.), mata(p - vec2(.4, .04), uKanan, 1.));
        vec2 m = vP + vec2(0., .06) - uLihat * vec2(.09, .06) - vec2(0., -.17);
        float senyum = max(length(m - vec2(0., .03)) - .135, m.y - .03) - .012;
        float o = oval(m + vec2(0., .02), vec2(.075, .1));
        float sedih = busur(m + vec2(0., .05), .085) - .028;
        d = min(d, senyum * uMulut.x + o * uMulut.y + sedih * uMulut.z);
        vec3 kaca = mix(vec3(.003, .012, .075), vec3(.012, .06, .26), pow(1. - max(dot(normalize(vN), normalize(vV)), 0.), 2.));
        float kilap = smoothstep(.012, -.012, abs(vP.x * .8 + vP.y - .62 + .02) - .05) * step(.05, vP.y);
        kaca += kilap * vec3(.03, .08, .2);
        float lebar = fwidth(d);
        vec3 c = mix(kaca + vec3(.02, .4, .75) * exp(-max(d, 0.) * 22.) * .55, vec3(.36, .89, 1.), smoothstep(lebar, -lebar, d));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  })

export function atom(jari = 0.34, warna = LANGIT, inti = BIRU) {
  const bagian: Bagian[] = [0, 1, 2].map((i) => [new THREE.TorusGeometry(jari, jari * 0.085, 8, 44).scale(1, 0.4, 1).rotateZ((i * Math.PI) / 3 + Math.PI / 2), warna])
  return gambar([...bagian, [bola(jari * 0.27), inti]])
}

function buku() {
  const bagian: Bagian[] = []
  for (const s of [-1, 1]) {
    bagian.push([new RoundedBoxGeometry(0.66, 0.86, 0.06, 2, 0.03).translate(s * 0.33, 0, 0).rotateY(s * -0.42), BIRU])
    bagian.push([new RoundedBoxGeometry(0.58, 0.78, 0.1, 2, 0.04).translate(s * 0.31, 0.01, 0.07).rotateY(s * -0.42), '#fffdf5'])
  }
  const g = gambar(bagian)
  const lambang = atom(0.2, '#7fe0ff', '#7fe0ff')
  lambang.rotation.y = 0.42
  lambang.position.set(-0.34, 0.06, -0.19)
  g.add(lambang)
  return g
}

function laptop() {
  const g = gambar([
    [new RoundedBoxGeometry(1.35, 0.08, 0.8, 2, 0.04), NAVY],
    [new RoundedBoxGeometry(1.35, 0.92, 0.08, 2, 0.04).translate(0, 0.46, 0).rotateX(0.3).translate(0, 0.03, 0.4), BIRU],
  ])
  const lambang = atom(0.2, '#7fe0ff', '#7fe0ff')
  lambang.position.set(0, 0.5, 0.6)
  lambang.rotation.x = 0.3
  g.add(lambang)
  return g
}

function labu() {
  const profil = (t: [number, number][]) => new THREE.LatheGeometry(t.map(([x, y]) => new THREE.Vector2(x, y)), 28)
  return gambar([
    [profil([[0, -0.3], [0.3, -0.3], [0.36, -0.25], [0.34, -0.17], [0.23, 0.04], [0, 0.04]]), HIJAU],
    [profil([[0, 0.02], [0.23, 0.03], [0.12, 0.24], [0.11, 0.44], [0.16, 0.47], [0.16, 0.51], [0, 0.51]]), '#d8f6ff'],
    [bola(0.05, 0.06, 0.64, 0), HIJAU],
    [bola(0.035, -0.05, 0.76, 0), HIJAU],
  ])
}

function kacamata() {
  const tepiKaca = Array.from({ length: 40 }, (_, i) => {
    const [x, y] = wajah(0.07)((i / 40) * Math.PI * 2)
    return diHelm(Math.max(-1.05, Math.min(1.05, x)), y, 0.1)
  })
  return gambar([[pipa(tepiKaca, 0.055, 80, 8, true), KACA]])
}

function antena(sisi: number, tinggi: number) {
  const g = new THREE.Group()
  const ujung = v3(sisi * 0.52, tinggi)
  g.add(
    gambar([
      [pipa([v3(0, -0.06), v3(sisi * 0.02, tinggi * 0.55), v3(sisi * 0.2, tinggi * 0.98), ujung], 0.045, 20, 8), NAVY],
      [bola(0.26, ujung.x, ujung.y), KACA],
    ]),
    new THREE.Mesh(rakit([[bola(0.105, ujung.x - 0.07, ujung.y + 0.09, 0.19, 1.2, 0.85, 0.6), '#ffffff']]), cat),
  )
  g.position.set(sisi * 0.13, 0.9, 0.05)
  return g
}

function lengan(sisi: number) {
  const bahu = new THREE.Group()
  bahu.position.set(sisi * 0.4, -0.98, 0.04)
  bahu.add(gambar([[new THREE.CapsuleGeometry(0.17, 0.38, 6, 18).translate(0, -0.22, 0), PUTIH]]))
  const siku = new THREE.Group()
  siku.position.y = -0.46
  siku.add(
    gambar([
      [cakram(0.235, 0.36, 0.18).translate(0, -0.16, 0), PUTIH],
      [cakram(0.22, 0.12).translate(0, -0.36, 0), BIRU],
      [bola(0.25, 0, -0.56, 0, 1, 0.95, 0.92), PUTIH],
      [new THREE.CapsuleGeometry(0.085, 0.12, 5, 12).rotateZ(sisi * -0.9).translate(sisi * -0.22, -0.55, 0.08), PUTIH],
      [bola(0.1, sisi * 0.1, -0.74, 0.07), PUTIH],
      [bola(0.1, 0, -0.76, 0.02), PUTIH],
    ]),
  )
  const telunjuk = gambar([[new THREE.CapsuleGeometry(0.09, 0.2, 5, 14).translate(0, -0.12, 0), PUTIH]])
  telunjuk.position.set(sisi * -0.07, -0.72, 0.05)
  siku.add(telunjuk)
  bahu.add(siku)
  return { bahu, siku, telunjuk }
}

function badan() {
  const jas: [number, number][] = [
    [0.36, -0.82], [0.33, -0.88], [0.42, -0.98], [0.48, -1.2], [0.56, -1.5], [0.71, -1.84], [0.76, -1.86], [0.77, -1.8], [0.6, -1.45], [0.52, -1.15], [0.47, -0.92], [0.36, -0.82],
  ]
  const kerah = (s: number) => new RoundedBoxGeometry(0.2, 0.44, 0.07, 2, 0.03).rotateZ(s * 0.5).rotateX(-0.28).translate(s * 0.23, -1.0, 0.42)
  const lencana = v3(0.4, -1.3, 0.5)
  const irisan = new THREE.ShapeGeometry(new THREE.Shape(jas.map(([x, y]) => new THREE.Vector2(x, y))))
  const tutup = [0.5, Math.PI * 2 - 0.5].flatMap((s): Bagian[] => [0, Math.PI].map((balik) => [irisan.clone().rotateX(balik).scale(1, balik ? -1 : 1, balik ? -1 : 1).rotateY(s - Math.PI / 2), PUTIH]))
  const g = gambar([
    [new THREE.CapsuleGeometry(0.4, 0.42, 8, 26).translate(0, -1.3, 0), BIRU],
    [new THREE.LatheGeometry(jas.map(([x, y]) => new THREE.Vector2(x, y)), 40, 0.5, Math.PI * 2 - 1), PUTIH],
    ...tutup,
    [kerah(-1), PUTIH],
    [kerah(1), PUTIH],
    [cakram(0.13, 0.05).rotateX(Math.PI / 2).rotateY(0.7).translate(...lencana.toArray()), BIRU],
  ])
  const lambang = atom(0.09, '#ffffff', '#ffffff')
  lambang.children[0].visible = false
  lambang.position.copy(lencana).add(v3(0.025, 0, 0.03))
  lambang.rotation.y = 0.7
  g.add(lambang)
  return g
}

function kaki(sisi: number) {
  const g = new THREE.Group()
  g.position.set(sisi * 0.25, -1.68, 0)
  g.add(
    gambar([
      [new THREE.CapsuleGeometry(0.18, 0.2, 5, 16).translate(0, -0.18, 0), PUTIH],
      [cakram(0.2, 0.09).translate(0, -0.36, 0), LANGIT],
      [bola(0.25, 0, -0.5, 0.08, 0.95, 0.72, 1.25), NAVY],
    ]),
  )
  return g
}

// Urutan nilai satu pose. Sendi (0 sampai 17) digerakkan pegas, wajah diredam biasa.
//               kepala x y z      kanan: angkat depan siku sikuDepan   kiri: sama          duduk condong lonjak tunjuk
//               atom buku laptop labu   mata kiri: buka kedip senang besar   mata kanan     mulut: senyum o sedih
const POSE = {
  tunjuk: [0.02, 0.1, -0.12, /**/ 1.62, -0.75, 0.95, 0, /**/ 0.32, 0.75, -0.25, 0.85, /**/ 0, -0.03, 0, 1, /**/ 1, 1, 0, 0, /**/ 1, 0, 0, 1, /**/ 0, 1, 0, 1, /**/ 1, 0, 0],
  pikir: [0.02, -0.12, 0.13, /**/ 0.3, 0.95, -0.75, 1.35, /**/ 0.75, 0.1, -1.1, 0.35, /**/ 0, 0.03, 0, 0, /**/ 0, 0, 0, 0, /**/ 1, 0, 0, 1.05, /**/ 1, 0, 0, 0.95, /**/ 0, 1, 0],
  sorak: [-0.08, 0, 0.05, /**/ 1.7, -0.6, 0.8, 0, /**/ 1.7, -0.6, 0.8, 0, /**/ 0, 0, 0.12, 0, /**/ 0, 0, 0, 0, /**/ 0, 1, 0, 1, /**/ 0, 1, 0, 1, /**/ 1, 0, 0],
  kagum: [-0.04, 0, -0.06, /**/ 1.05, 0.55, 0.4, 1.35, /**/ 1.05, 0.55, 0.4, 1.35, /**/ 0, 0, 0.05, 0, /**/ 0, 0, 0, 0, /**/ 1, 0, 0, 1.2, /**/ 1, 0, 0, 1.2, /**/ 0, 1, 0],
  laptop: [0.08, 0, 0.04, /**/ 0.3, 0.5, -0.35, 0.85, /**/ 0.3, 0.5, -0.35, 0.85, /**/ 1, 0, 0, 0, /**/ 0, 0, 1, 0, /**/ 0, 0, 1, 1, /**/ 0, 0, 1, 1, /**/ 1, 0, 0],
  tutup: [0.1, -0.75, 0.1, /**/ 0.35, 0.6, -0.3, 0.9, /**/ 0.35, 0.6, -0.3, 0.9, /**/ 0, 0, 0, 0, /**/ 0, 0, 0, 0, /**/ 0, 0, 1, 1, /**/ 0, 0, 1, 1, /**/ 0, 1, 0],
  labu: [0.02, -0.1, 0.08, /**/ 0.4, 0.1, -0.2, 0.3, /**/ 1.45, -0.7, 0.95, 0, /**/ 0, 0.03, 0, 0, /**/ 0, 0, 0, 1, /**/ 1, 0, 0, 1, /**/ 1, 0, 0, 1, /**/ 1, 0, 0],
}
export type NamaPose = keyof typeof POSE
const SENDI = 19

export function buatVira(awal: NamaPose = 'tunjuk') {
  const grup = new THREE.Group()
  const tubuh = new THREE.Group()
  grup.add(tubuh)

  const kepala = new THREE.Group()
  const LEHER = -0.78
  kepala.position.y = LEHER
  const isiKepala = new THREE.Group()
  isiKepala.position.y = -LEHER
  kepala.scale.setScalar(0.88)
  kepala.add(isiKepala)
  const telinga = (s: number): Bagian[] => [
    [cakram(0.4, 0.26).rotateZ(Math.PI / 2).translate(s * 1.13, -0.08, 0), PUTIH],
    [cakram(0.3, 0.2).rotateZ(Math.PI / 2).translate(s * 1.23, -0.08, 0), BIRU],
    [cakram(0.15, 0.12).rotateZ(Math.PI / 2).translate(s * 1.32, -0.08, 0), LANGIT],
  ]
  isiKepala.add(
    gambar([
      [helm(), PUTIH],
      ...telinga(-1),
      ...telinga(1),
    ]),
    new THREE.Mesh(
      rakit([
        [lempeng(oval(-0.78, 0.4, 0.075, 0.27, -0.62), 0.02, 28, 5), LANGIT],
        [lempeng(oval(0.42, 0.68, 0.16, 0.05, -0.35), 0.02, 28, 5), '#ffffff'],
        [bola(0.34, 0, 0.9, 0.05, 1, 0.24, 0.8), LANGIT],
      ]),
      cat,
    ),
  )
  const kacaGeo = lempeng(wajah(), 0.055)
  const kaca = new THREE.Mesh(kacaGeo, bahanWajah())
  const bingkai = Array.from({ length: 48 }, (_, i) => diHelm(...wajah(0.012)((i / 48) * Math.PI * 2), 0.012))
  isiKepala.add(kaca, new THREE.Mesh(pipa(bingkai, 0.024, 120, 6, true), new THREE.MeshBasicMaterial({ color: TINTA })))
  const antenaKiri = antena(-1, 0.62)
  const antenaKanan = antena(1, 0.78)
  const pelindung = kacamata()
  isiKepala.add(antenaKiri, antenaKanan, pelindung)

  const kanan = lengan(1)
  const kiri = lengan(-1)
  const kakiKanan = kaki(1)
  const kakiKiri = kaki(-1)
  const bendaAtom = atom(0.29)
  bendaAtom.position.set(-0.05, -1.24, 0.05)
  kanan.siku.add(bendaAtom)
  const bendaBuku = buku()
  bendaBuku.position.set(-0.42, -1.28, 0.78)
  bendaBuku.rotation.set(-0.28, Math.PI + 0.3, 0.12, 'YXZ')
  const bendaLabu = labu()
  bendaLabu.position.set(0, -0.98, 0.05)
  bendaLabu.rotation.x = Math.PI
  kiri.siku.add(bendaLabu)
  const bendaLaptop = laptop()
  bendaLaptop.position.set(0, -1.95, 1.0)
  tubuh.add(bendaBuku, kepala, badan(), kanan.bahu, kiri.bahu, kakiKanan, kakiKiri, bendaLaptop)

  const tuju = [...POSE[awal]]
  const nilai = [...tuju]
  const laju = nilai.map(() => 0)
  const lihat = new THREE.Vector2()
  const ayun = { x: 0, vx: 0, lama: 0 }
  let kini = awal
  let sapaan = -1 // detik sejak disapa
  let kedip = 2.4
  const { damp, lerp } = THREE.MathUtils
  const u = kaca.material.uniforms

  /** Memindahkan semua nilai ke model. */
  function terapkan(waktu: number) {
    const n = nilai
    const napas = Math.sin(waktu * 2.1)
    const s = sapaan >= 0 ? Math.min(1, sapaan / 0.85) : 1
    const loncat = Math.sin(Math.PI * s) * 0.34
    const gepeng = sapaan >= 0 ? Math.sin(s * Math.PI * 3) * 0.07 * (1 - s) : 0
    tubuh.position.y = n[13] * Math.abs(Math.sin(waktu * 5)) * 1.6 + loncat - n[11] * 0.42
    tubuh.rotation.set(0, sapaan >= 0 ? s * s * (3 - 2 * s) * Math.PI * 2 : 0, n[12])
    tubuh.scale.set(1 - gepeng, 1 + gepeng + napas * 0.006, 1 - gepeng)
    kepala.rotation.set(n[0] - lihat.y * 0.26 + napas * 0.012, n[1] + lihat.x * 0.5, n[2] - lihat.x * 0.05, 'YXZ')
    const ketik = n[17] * Math.sin(waktu * 17) * 0.07
    kanan.bahu.rotation.set(-n[4], 0, n[3] + napas * 0.03)
    kanan.siku.rotation.set(-n[6] + ketik, 0, n[5])
    kiri.bahu.rotation.set(-n[8], 0, -n[7] - napas * 0.03)
    kiri.siku.rotation.set(-n[10] - ketik, 0, -n[9])
    for (const k of [kakiKanan, kakiKiri]) k.rotation.x = -n[11] * 1.45 + (k === kakiKiri ? -1 : 1) * loncat * 0.7
    kakiKanan.rotation.z = n[11] * 0.32
    kakiKiri.rotation.z = -n[11] * 0.32
    antenaKiri.rotation.z = ayun.x * 0.9 + napas * 0.03
    antenaKanan.rotation.z = ayun.x - napas * 0.03
    kanan.telunjuk.scale.setScalar(Math.max(0.35, n[14]))
    bendaAtom.rotation.set(Math.sin(waktu) * 0.3, Math.sin(waktu * 0.8) * 0.6, waktu * 0.9)
    ;([[bendaAtom, n[15]], [bendaBuku, n[16]], [bendaLaptop, n[17]], [bendaLabu, n[18]], [pelindung, n[18]]] as const).forEach(([b, v]) => {
      b.visible = v > 0.02
      b.scale.setScalar(Math.max(0.02, v))
    })
    u.uLihat.value.copy(lihat)
    u.uKiri.value.fromArray(n, 19)
    u.uKanan.value.fromArray(n, 23)
    u.uMulut.value.fromArray(n, 27)
  }
  terapkan(0)

  return {
    grup,
    /** Tempat hiasan kepala dipasang. */
    kepala: isiKepala,
    get pose() {
      return kini
    },
    set pose(p: NamaPose) {
      kini = p
      POSE[p].forEach((v, i) => (tuju[i] = v))
    },
    sapa() {
      if (sapaan < 0) sapaan = 0
    },
    /** Tanpa gerak: langsung ke pose tujuan. */
    diam() {
      tuju.forEach((v, i) => (nilai[i] = v))
      u.uBuka.value = 1
      terapkan(0)
    },
    /** `arah` ke mana Vira melihat, -1 sampai 1. `dorong` dari luar mengayunkan antenanya. */
    detak(dt: number, waktu: number, arah: { x: number; y: number }, dorong = 0) {
      const t = Math.min(dt, 0.04)
      for (let i = 0; i < nilai.length; i++) {
        if (i < SENDI) {
          laju[i] += ((tuju[i] - nilai[i]) * 130 - laju[i] * 15) * t
          nilai[i] += laju[i] * t
        } else nilai[i] = damp(nilai[i], tuju[i], 14, t)
      }
      lihat.set(damp(lihat.x, arah.x, 7, t), damp(lihat.y, arah.y, 7, t))
      if (sapaan >= 0 && (sapaan += t) > 0.9) sapaan = -1
      // Antena tertinggal lalu menyusul gerakan kepala.
      const putar = kepala.rotation.y + kepala.rotation.z * 2 + tubuh.position.y * 0.7
      ayun.vx += (-ayun.x * 170 - ayun.vx * 7 + dorong * 60) * t + (putar - ayun.lama) * 5
      ayun.x = THREE.MathUtils.clamp(ayun.x + ayun.vx * t, -0.7, 0.7)
      ayun.lama = putar
      if ((kedip -= t) < 0) kedip = 2 + ((waktu * 7.3) % 3)
      u.uBuka.value = kedip < 0.16 ? lerp(0.05, 1, Math.abs(kedip - 0.08) / 0.08) : 1
      terapkan(waktu)
    },
  }
}
export type Vira = ReturnType<typeof buatVira>
