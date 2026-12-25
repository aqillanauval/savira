import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** Gaya 3D SAVIRA: warna rata dengan tiga nada, lalu garis tinta di tepinya, seperti poster di atas kertas. */
export const TINTA = '#1f1c1d'

const nada = new THREE.DataTexture(new Uint8Array([40, 90, 235, 255]), 4, 1, THREE.RedFormat)
nada.minFilter = nada.magFilter = THREE.LinearFilter
nada.needsUpdate = true

/** Warnanya menempel di simpul, jadi satu bahan dan satu shader cukup untuk hampir semua benda. */
export const cat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: nada })

/** Benda yang sama, sedikit membesar dan dilihat dari dalam. Tebalnya diatur per kanvas, dalam piksel. */
export const tepi = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { uTebal: { value: 0.003 }, uWarna: { value: new THREE.Color(TINTA) }, uLatar: { value: new THREE.Color(TINTA) }, uKabut: { value: new THREE.Vector2(1e8, 1e9) } },
  vertexShader: `
    uniform float uTebal; varying float vJauh;
    void main() {
      mat4 letak = modelViewMatrix;
      vec3 n = normal;
      #ifdef USE_INSTANCING
        letak = modelViewMatrix * instanceMatrix;
        n = mat3(instanceMatrix) * normal;
      #endif
      vec4 mv = letak * vec4(position, 1.);
      vJauh = -mv.z;
      float skala = length(letak[0].xyz);
      float t = uTebal * -mv.z * min(1., skala * 2.2);
      mv.xy += normalize(normalMatrix * n + 1e-6).xy * t;
      mv.z -= t * .6;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 uWarna; uniform vec3 uLatar; uniform vec2 uKabut; varying float vJauh;
    void main() {
      gl_FragColor = vec4(mix(uWarna, uLatar, smoothstep(uKabut.x, uKabut.y, vJauh)), 1.);
      #include <colorspace_fragment>
    }`,
})
export function aturTepi(px: number, tinggi: number, fov: number) {
  tepi.uniforms.uTebal.value = (px * 2 * Math.tan((fov * Math.PI) / 360)) / tinggi
}

/** Garis tinta ikut memudar ke warna latar, sama seperti `THREE.Fog`. */
export function aturKabut(warna: THREE.Color, dekat: number, jauh: number) {
  tepi.uniforms.uLatar.value.copy(warna)
  tepi.uniforms.uKabut.value.set(dekat, jauh)
}

/** Bahan bening untuk membran dan awan elektron. `garis`: seberapa tipis garis tepinya, 0 sampai 1. */
export const selaput = (warna: string, garis: number, isi = 0.3) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uWaktu: { value: 0 }, uGoyang: { value: 0 }, uWarna: { value: new THREE.Color(warna) }, uTinta: { value: new THREE.Color(TINTA) }, uGaris: { value: garis }, uIsi: { value: isi }, uAda: { value: 1 } },
    vertexShader: `
      uniform float uWaktu; uniform float uGoyang; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 p = position + normal * uGoyang * (sin(position.y * 3.1 + uWaktu) + sin(position.x * 2.7 - uWaktu * .8));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uWarna; uniform vec3 uTinta; uniform float uGaris; uniform float uIsi; uniform float uAda; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 n = normalize(vN);
        float m = 1. - abs(dot(n, normalize(vV)));
        float tepi = smoothstep(uGaris - .03, uGaris + .02, m);
        float kilap = smoothstep(.55, .62, m) * (1. - smoothstep(.7, .76, m)) * smoothstep(.62, .74, dot(normalize(n.xy + 1e-4), normalize(vec2(-.8, .75))));
        vec3 c = mix(mix(uWarna, vec3(1.), kilap), uTinta, tepi);
        gl_FragColor = vec4(c, uAda * max(max(uIsi + m * m * .35, kilap * .9), tepi));
        #include <colorspace_fragment>
      }`,
  })

export type Bagian = [geo: THREE.BufferGeometry, warna: string]

/** Menyatukan beberapa bentuk berwarna menjadi satu geometri. */
export function rakit(bagian: Bagian[]) {
  const c = new THREE.Color()
  const siap = bagian.map(([g, warna]) => {
    const n = g.attributes.position.count
    if (!g.index) g.setIndex(new THREE.BufferAttribute(Uint32Array.from({ length: n }, (_, i) => i), 1))
    for (const nama of Object.keys(g.attributes)) if (nama !== 'position' && nama !== 'normal') g.deleteAttribute(nama)
    c.set(warna)
    const w = new Float32Array(n * 3)
    for (let i = 0; i < w.length; i += 3) {
      w[i] = c.r
      w[i + 1] = c.g
      w[i + 2] = c.b
    }
    return g.setAttribute('color', new THREE.BufferAttribute(w, 3))
  })
  const satu = mergeGeometries(siap)
  siap.forEach((g) => g.dispose())
  return satu
}

/** Mesh berwarna dengan garis tinta. */
export function gambar(geo: THREE.BufferGeometry | Bagian[]) {
  const g = Array.isArray(geo) ? rakit(geo) : geo
  const m = new THREE.Mesh(g, cat)
  m.add(new THREE.Mesh(g, tepi))
  return m
}

export const v3 = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z)
export const bola = (r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 28, 20).scale(sx, sy, sz).translate(x, y, z)
export const pipa = (titik: THREE.Vector3[], r: number, ruas = 24, sisi = 10, tutup = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik, tutup), ruas, r, sisi, tutup)

/** Tabung bertepi bulat di sepanjang sumbu Y. Normalnya halus, jadi garis tintanya tidak putus di sudut. */
export function cakram(r: number, tinggi: number, r2 = r) {
  const b = Math.min(tinggi / 2, r * 0.35, 0.09)
  const h = tinggi / 2
  return new THREE.LatheGeometry(
    [[0, -h], [r - b, -h], [r - b * 0.3, -h + b * 0.3], [r, -h + b], [r2, h - b], [r2 - b * 0.3, h - b * 0.3], [r2 - b, h], [0, h]].map(([x, y]) => new THREE.Vector2(Math.max(x, 0), y)),
    28,
  )
}

/** Panah tebal untuk gaya, arah medan, dan dipol. Menunjuk ke +x, pangkalnya di titik nol. */
export const panah = (panjang: number, warna: string, r = 0.07) =>
  gambar([[cakram(r, panjang - r * 4).rotateZ(-Math.PI / 2).translate((panjang - r * 4) / 2, 0, 0), warna], [new THREE.ConeGeometry(r * 2.7, r * 5, 16).rotateZ(-Math.PI / 2).translate(panjang - r * 2.4, 0, 0), warna]])

export function lampu(scene: THREE.Object3D) {
  const utama = new THREE.DirectionalLight('#fff6e6', 1.75)
  utama.position.set(-3.5, 5, 4.5)
  scene.add(new THREE.HemisphereLight('#e6edff', '#a9bdf0', 1.75), utama)
}
