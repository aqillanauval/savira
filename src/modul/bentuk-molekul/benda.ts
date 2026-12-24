import * as THREE from 'three'
import { BIRU, KUNING, MERAH, datar } from '../../scenes/benda.ts'
import { Tali } from '../../scenes/tali.ts'
import { TINTA, bola, cakram, cat, gambar, rakit, selaput, tepi, v3, type Bagian } from '../../scenes/tinta.ts'
import { arahDomain, sudut, type Arah, type Molekul, type Unsur } from './susunan.ts'

export const AWAN = '#5cc4ff'
const BATANG = '#c9d3e6'
/** Warna, warna hurufnya, dan jari-jari tiap atom. Ukurannya dipilih supaya bentuknya mudah dibaca, bukan menurut skala. */
export const ATOM: Record<Unsur, [warna: string, huruf: string, jari: number]> = {
  H: ['#ffffff', TINTA, 0.5],
  B: ['#ff9fb0', TINTA, 0.62],
  C: ['#565c6e', '#ffffff', 0.7],
  N: ['#3f7df0', '#ffffff', 0.7],
  O: [MERAH, '#ffffff', 0.68],
  F: ['#b4e06a', TINTA, 0.56],
  P: ['#ffa04d', TINTA, 0.8],
  S: [KUNING, TINTA, 0.8],
  Cl: ['#4cc48f', TINTA, 0.7],
  Br: ['#b4532f', '#ffffff', 0.86],
  Xe: ['#45bcc8', TINTA, 0.9],
}

/** Tulisan yang selalu menghadap kamera, menempel di permukaan bolanya. Kilapnya ikut digambar di sini. */
const bahanHuruf = new Map<string, THREE.ShaderMaterial>()
function hurufBola(u: string, warna: string) {
  const ada = bahanHuruf.get(u)
  if (ada) return ada
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')!
  x.fillStyle = warna
  x.font = `800 ${[156, 128, 104][Math.min(u.length, 3) - 1]}px "Plus Jakarta Sans Variable", system-ui, sans-serif`
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(u, 128, 138)
  x.fillStyle = '#fff'
  x.globalAlpha = u === 'H' ? 0 : 0.92
  x.beginPath()
  x.ellipse(66, 54, 15, 27, 0.8, 0, Math.PI * 2)
  x.fill()
  const peta = new THREE.CanvasTexture(c)
  peta.colorSpace = THREE.SRGBColorSpace
  const bahan = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uPeta: { value: peta }, uLatar: tepi.uniforms.uLatar, uKabut: tepi.uniforms.uKabut },
    vertexShader: `
      varying vec2 vUv; varying float vJauh;
      void main() {
        vUv = uv;
        float r = length(modelViewMatrix[0].xyz);
        vec4 mv = modelViewMatrix * vec4(0., 0., 0., 1.);
        // Dibagi d.z supaya bidang hurufnya tetap di depan puncak bola, juga untuk atom di tepi layar.
        vec3 d = normalize(-mv.xyz);
        mv.xyz += d * r * 1.01 / d.z;
        mv.xy += position.xy * r * 1.6;
        vJauh = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform sampler2D uPeta; uniform vec3 uLatar; uniform vec2 uKabut; varying vec2 vUv; varying float vJauh;
      void main() {
        vec4 t = texture2D(uPeta, vUv);
        gl_FragColor = vec4(t.rgb, t.a * (1. - smoothstep(uKabut.x, uKabut.y, vJauh)));
        #include <colorspace_fragment>
      }`,
  })
  bahanHuruf.set(u, bahan)
  return bahan
}
const bidang = new THREE.PlaneGeometry(1, 1)
/** Tulisan pendek untuk bola berjari-jari `r` yang pusatnya di `y`, misalnya `Na⁺`. */
export function tulisan(teks: string, warna: string, r: number, y = 0) {
  const m = new THREE.Mesh(bidang, hurufBola(teks, warna))
  m.scale.setScalar(r)
  m.position.y = y
  m.renderOrder = 1
  return m
}
/** Lambang unsur atau tanda muatan. */
export const lambang = (u: Unsur | '−', r: number, y = 0) => tulisan(u, u === '−' ? '#ffffff' : ATOM[u][1], r, y)
export function atom(u: Unsur, r = ATOM[u][2]) {
  const g = new THREE.Group()
  g.add(gambar([[bola(r), ATOM[u][0]]]), lambang(u, r))
  return g
}

/** Batang ikatan dari y = 0 sampai `panjang`. Ikatan rangkap dua digambar dua batang. */
export const batang = (panjang: number, rangkap = 1): Bagian[] =>
  rangkap === 1 ? [[cakram(0.14, panjang).translate(0, panjang / 2, 0), BATANG]] : [-0.17, 0.17].map((x): Bagian => [cakram(0.1, panjang).translate(x, panjang / 2, 0), BATANG])

const lonjong = new THREE.SphereGeometry(0.72, 40, 28)
/** Awan sepasang elektron yang membentang ke +y dari atom berjari-jari `r`. `isi`: pekatnya. `muncul(u)`, 0 sampai 1: seberapa jauh ia sudah muncul. */
export function buatAwan(r: number, warna = AWAN, isi = 0.35) {
  const grup = new THREE.Group()
  const kabut = new THREE.Mesh(lonjong, selaput(warna, 0.74, isi))
  kabut.renderOrder = 2
  const k = r / 0.86
  const y = 1.12 * k
  kabut.position.y = y
  const titik = gambar([[bola(0.095, -0.16), KUNING], [bola(0.095, 0.16), KUNING]])
  titik.position.y = y + 0.18 * k
  grup.add(kabut, titik)
  const muncul = (u: number, besar = 1) => {
    grup.visible = u > 0.02
    kabut.material.uniforms.uAda.value = Math.min(1, u * 1.2)
    kabut.scale.set(0.62 * besar, besar, 0.62 * besar).multiplyScalar(k * (0.35 + 0.65 * u))
    kabut.position.y = y * (0.6 + 0.4 * u)
    titik.scale.setScalar(Math.max(0.01, u))
  }
  muncul(1)
  return { grup, muncul }
}
export type Awan = ReturnType<typeof buatAwan>

const ATAS = v3(0, 1)
const kerja = v3(0, 0)
/** Memutar benda yang membentang ke +y supaya membentang ke `a`. */
export const arahkan = (g: THREE.Object3D, a: Arah) => g.quaternion.setFromUnitVectors(ATAS, kerja.set(a[0], a[1], a[2]))
export const ke3 = (a: Arah, r = 1) => v3(a[0] * r, a[1] * r, a[2] * r)

const bingkai = (a: Arah, b: Arah) => {
  const x = ke3(a)
  const z = v3(0, 0).crossVectors(x, ke3(b)).normalize()
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, v3(0, 0).crossVectors(z, x), z))
}
/** Putaran yang membuat susunan `p` tepat menempati arah-arah `acuan`, dipilih yang paling dekat dengan `kini`. */
export function cocokkan(p: Arah[], acuan: Arah[], kini: THREE.Quaternion) {
  if (p.length === 2) return new THREE.Quaternion().setFromUnitVectors(ke3(p[0]).applyQuaternion(kini), ke3(acuan[ke3(p[0]).applyQuaternion(kini).dot(ke3(acuan[0])) > 0 ? 0 : 1])).multiply(kini)
  const j = p.findIndex((b, i) => i > 0 && Math.abs(sudut(p[0], b) - 90) < 60)
  const asal = bingkai(p[0], p[j]).invert()
  let pilih = kini.clone()
  let dekat = -1
  for (const c of acuan)
    for (const d of acuan) {
      if (c === d || Math.abs(sudut(c, d) - sudut(p[0], p[j])) > 3) continue
      const q = bingkai(c, d).multiply(asal)
      if (Math.abs(q.dot(kini)) <= dekat || !p.every((a) => acuan.some((e) => ke3(a).applyQuaternion(q).dot(ke3(e)) > 0.99))) continue
      dekat = Math.abs(q.dot(kini))
      pilih = q
    }
  return pilih
}

/** Satu molekul bola dan batang. Arah tiap domainnya bisa diubah kapan saja lewat `letak`. */
export function buatRangka(x: Pick<Molekul, 'pusat' | 'tepi' | 'bebas' | 'rangkap'>, jeda = 0.44) {
  const grup = new THREE.Group()
  const jari = ATOM[x.pusat][2] * 1.12
  grup.add(atom(x.pusat, jari))
  const panjang = x.tepi.map((u) => jari + jeda + ATOM[u][2])
  const ikatan = x.tepi.map((u, i) => {
    const g = new THREE.Group()
    const r = ATOM[u][2]
    g.add(gambar([...batang(panjang[i], x.rangkap), [bola(r, 0, panjang[i]), ATOM[u][0]]]), lambang(u, r, panjang[i]))
    grup.add(g)
    return g
  })
  const awan = Array.from({ length: x.bebas }, () => {
    const a = buatAwan(jari)
    grup.add(a.grup)
    return a
  })
  const lengan = [...ikatan, ...awan.map((a) => a.grup)]
  return {
    grup,
    ikatan,
    awan,
    jari,
    panjang,
    /** Jarak dari pusat ke tepi terluar. */
    luas: Math.max(...panjang.map((p, i) => p + ATOM[x.tepi[i]][2])),
    letak: (arah: Arah[]) => lengan.forEach((g, i) => arahkan(g, arah[i])),
  }
}
export type Rangka = ReturnType<typeof buatRangka>

const HITAM = new THREE.Color(TINTA)
const RUAS = 32
/** Busur sudut di antara dua arah, dengan juring kuning di dalamnya. */
export function buatBusur(warna = KUNING) {
  const grup = new THREE.Group()
  const tali = new Tali(RUAS, 6)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RUAS + 2) * 3), 3).setUsage(THREE.DynamicDrawUsage))
  geo.setIndex(Array.from({ length: RUAS }, (_, i) => [0, i + 1, i + 2]).flat())
  const bahan = datar(warna, 0.55)
  bahan.side = THREE.DoubleSide
  const juring = new THREE.Mesh(geo, bahan)
  juring.frustumCulled = false
  grup.add(tali.mesh, juring)
  const [a, b, s] = [v3(0, 0), v3(0, 0), v3(0, 0)]
  /** Titik di busur, `u` dari 0 sampai 1. Untuk 180 derajat busurnya lewat `lewat`. */
  let [lebar, r] = [0, 1]
  const titik = (u: number, hasil: THREE.Vector3) => hasil.copy(a).multiplyScalar(Math.cos(lebar * u)).addScaledVector(s, Math.sin(lebar * u)).multiplyScalar(r)
  return {
    grup,
    letak(p: Arah, q: Arah, jari: number, lewat: Arah = [0, 1, 0], tebal = 0.028) {
      a.set(...p).normalize()
      b.set(...q).normalize()
      lebar = a.angleTo(b)
      r = jari
      // Arah tegak lurus a di bidang a dan b.
      if (lebar > 3.12) s.set(...lewat)
      else s.copy(b)
      s.addScaledVector(a, -s.dot(a)).normalize()
      tali.bentuk(titik, () => tebal, () => HITAM)
      const pos = geo.attributes.position
      pos.setXYZ(0, 0, 0, 0)
      for (let i = 0; i <= RUAS; i++) {
        titik(i / RUAS, kerja)
        pos.setXYZ(i + 1, kerja.x, kerja.y, kerja.z)
      }
      pos.needsUpdate = true
    },
    /** Titik di busur, `k` kali jari-jarinya. Tanpa `u`, tepat di tengahnya. */
    tengah: (k = 1, u = 0.5) => titik(u, v3(0, 0)).multiplyScalar(k),
  }
}
export type Busur = ReturnType<typeof buatBusur>

export const WARNA_BALON = [MERAH, KUNING, '#33a4f8', '#4fb48c', '#ff9fb0', '#ef9a4a']
/** Balon yang simpulnya di titik nol dan badannya membentang ke +y. */
export function balon(warna: string) {
  const titik = Array.from({ length: 29 }, (_, i) => {
    const t = i / 28
    const r = t < 0.62 ? (1 - ((0.62 - t) / 0.62) ** 1.7) ** 0.8 : Math.sqrt(1 - ((t - 0.62) / 0.38) ** 2)
    return new THREE.Vector2(Math.max(0.035, r * 0.74) * (t === 1 ? 0 : 1), 0.12 + t * 1.95)
  })
  return gambar([[new THREE.LatheGeometry(titik, 30), warna], [new THREE.SphereGeometry(0.16, 16, 12).scale(0.7, 1.3, 0.5).rotateZ(-0.35).translate(-0.34, 1.62, 0.5), '#ffffff']])
}

/** Batang lurus dari `a` ke `b`. */
export const tongkat = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
  const d = b.clone().sub(a)
  return new THREE.CylinderGeometry(r, r, d.length(), 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(ATAS, d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)
}

/** Benda yang sama sebanyak `n`, digambar sekaligus. Letaknya diatur lewat `setMatrixAt`. */
export function buatBanyak(bagian: Bagian[], n: number) {
  const geo = rakit(bagian)
  const mesh = new THREE.InstancedMesh(geo, cat, n)
  const garis = new THREE.InstancedMesh(geo, tepi, n)
  garis.instanceMatrix = mesh.instanceMatrix
  mesh.add(garis)
  mesh.frustumCulled = garis.frustumCulled = false
  return mesh
}
export const buatKerumunanAir = (n: number) =>
  buatBanyak(
    [
      [new THREE.SphereGeometry(0.42, 18, 13), MERAH],
      ...arahDomain(4, 2)
        .slice(0, 2)
        .map(([x, y]): Bagian => [new THREE.SphereGeometry(0.29, 14, 10).translate(x * 0.58, y * 0.58, 0), '#ffffff']),
    ],
    n,
  )

/** Kertas kecil bertuliskan `teks`, setinggi `tinggi`. */
export function kertas(teks: string, tinggi: number) {
  const c = document.createElement('canvas')
  const x = c.getContext('2d')!
  const huruf = '800 88px "Plus Jakarta Sans Variable", system-ui, sans-serif'
  x.font = huruf
  c.width = Math.ceil(x.measureText(teks).width) + 80
  c.height = 144
  x.font = huruf
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = '#fffcf4'
  x.strokeStyle = x.shadowColor = TINTA
  x.lineWidth = 9
  x.beginPath()
  x.roundRect(6, 6, c.width - 12, c.height - 12, 34)
  x.fill()
  x.stroke()
  x.fillStyle = TINTA
  x.fillText(teks, c.width / 2, c.height / 2 + 5)
  const peta = new THREE.CanvasTexture(c)
  peta.colorSpace = THREE.SRGBColorSpace
  return { peta, lebar: (c.width / c.height) * tinggi, tinggi }
}
/** Bola bermuatan negatif. */
export function muatanNegatif(r: number) {
  const g = new THREE.Group()
  g.add(gambar([[bola(r), BIRU]]), lambang('−', r))
  return g
}
