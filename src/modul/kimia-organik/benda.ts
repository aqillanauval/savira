import * as THREE from 'three'
import { BIRU, KUNING, MERAH } from '../../scenes/benda.ts'
import { gambar, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import { ATOM, buatBanyak, tulisan } from '../bentuk-molekul/benda.ts'
import { buatGelas } from '../elektrokimia/benda.ts'
import { acak } from '../medan-listrik/benda.ts'
import { taruh } from '../metabolisme/benda.ts'
import { GELAP, KERTAS, balok } from '../termodinamika/benda.ts'
import { REAKSI, pasangAtom, type Reaksi } from './hitung.ts'
import { cermin as bayangan, susun, type P3, type Struktur, type Unsur } from './struktur.ts'

export { BIRU, GELAP, KERTAS, KUNING, MERAH, acak, balok, buatGelas, taruh }
const { clamp, lerp, smoothstep } = THREE.MathUtils
export const JINGGA = '#ff9a4d'
export const HIJAU = '#4fb48c'
/** Warna karbon menurut banyaknya karbon lain yang dipegangnya. Urutannya: metana, primer, sekunder, tersier, kuartener. */
export const WARNA_KEDUDUKAN = ['#565c6e', '#33a4f8', '#4fb48c', '#ef8a3c', '#a05ae0']
export const BATANG = '#c9d3e6'
/** Jari-jari bola tiap atom, dalam ångström. Lebih kecil dari ukuran sebenarnya supaya ikatannya terlihat. */
export const JARI: Record<Unsur, number> = { H: 0.27, C: 0.41, N: 0.4, O: 0.39, S: 0.47, F: 0.36, Cl: 0.47, Br: 0.53 }
const R1 = 0.085

export const ke3 = (p: P3) => v3(p[0], p[1], p[2])
const [ATAS, Z] = [v3(0, 1), v3(0, 0, 1)]
/** Arah menyamping sebuah ikatan, di bidang molekulnya. */
export const samping = (d: THREE.Vector3, hasil = v3(0, 0)) => {
  hasil.crossVectors(d, Z)
  return hasil.lengthSq() < 1e-4 ? hasil.set(1, 0, 0) : hasil.normalize()
}
/** Pergeseran tiap batang di ikatan tunggal, rangkap dua, dan rangkap tiga. */
export const GESER = [[], [0], [-0.13, 0.13], [-0.17, 0, 0.17]] as const
export const tongkat = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
  const d = b.clone().sub(a)
  return new THREE.CylinderGeometry(r, r, d.length(), 9).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(ATAS, d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)
}
type Gaya = {
  /** Warna lain untuk atom tertentu. */
  warna?: (i: number) => string | undefined
  /** Atom yang digambar. Tanpa ini, semuanya. */
  hanya?: (i: number) => boolean
  /** Cincin benzena digambar dengan ikatan yang sama kuat. */
  rata?: boolean
}
export function bentukMolekul(s: Struktur, { warna, hanya, rata }: Gaya = {}): Bagian[] {
  const p = s.p.map(ke3)
  const ada = (i: number) => !hanya || hanya(i)
  return [
    ...p.flatMap((x, i): Bagian[] => (ada(i) ? [[new THREE.SphereGeometry(JARI[s.u[i]], s.u[i] === 'H' ? 14 : 20, s.u[i] === 'H' ? 10 : 14).translate(x.x, x.y, x.z), warna?.(i) ?? ATOM[s.u[i]][0]]] : [])),
    ...s.ikat.flatMap(({ a, b, orde, harum }): Bagian[] => {
      if (!ada(a) || !ada(b)) return []
      const ke = samping(p[b].clone().sub(p[a]))
      return GESER[harum && rata ? 1 : orde].map((g) => [tongkat(p[a].clone().addScaledVector(ke, g), p[b].clone().addScaledVector(ke, g), orde > 1 && !(harum && rata) ? 0.062 : R1), BATANG])
    }),
  ]
}
/** Molekul bola dan batang. Atom selain hidrogen diberi lambangnya. */
export function buatMolekul(notasi: string | Struktur, gaya: Gaya & { cermin?: boolean; huruf?: boolean } = {}) {
  const asli = typeof notasi === 'string' ? susun(notasi) : notasi
  const s = gaya.cermin ? bayangan(asli) : asli
  const grup = new THREE.Group()
  grup.add(gambar(bentukMolekul(s, gaya)))
  if (gaya.huruf !== false)
    s.u.forEach((u, i) => {
      if (u === 'H' || (gaya.hanya && !gaya.hanya(i))) return
      const t = tulisan(u, ATOM[u][1], JARI[u])
      t.position.set(...s.p[i])
      grup.add(t)
    })
  const lebar = Math.max(...s.p.map((x) => Math.abs(x[0]))) + 0.35
  const tinggi = Math.max(...s.p.map((x) => Math.abs(x[1]))) + 0.35
  return { grup, s, lebar, tinggi, di: (i: number) => ke3(s.p[i]) }
}
export type BendaMolekul = ReturnType<typeof buatMolekul>

/** Tempat satu molekul yang bisa diganti-ganti. Yang baru membesar masuk, dan yang pernah dibuat disimpan. */
export function buatGanti<T extends { grup: THREE.Object3D }>(buat: (kunci: string) => T) {
  const grup = new THREE.Group()
  const simpan = new Map<string, T>()
  let kini: T | undefined
  let [kunci, u, w] = ['', 1, 0]
  return {
    grup,
    get isi() {
      return kini!
    },
    pilih(k: string, langsung = false) {
      if (k === kunci) return
      kunci = k
      if (kini) kini.grup.visible = false
      kini = simpan.get(k)
      if (!kini) {
        kini = buat(k)
        simpan.set(k, kini)
        grup.add(kini.grup)
      }
      kini.grup.visible = true
      u = langsung ? 1 : 0
      grup.scale.setScalar(langsung ? 1 : 0.6)
    },
    detak(waktu: number) {
      if (waktu) u = Math.min(1, u + clamp(waktu - w, 0, 0.1) * 3.4)
      if (waktu) w = waktu
      // Sedikit melewati ukurannya, lalu kembali.
      grup.scale.setScalar(0.6 + 0.4 * (1 - (1 - u) ** 3) + 0.06 * Math.sin(u * Math.PI))
    },
  }
}

/** Banyak batang yang ujungnya bisa dipindah tiap bingkai. */
export function buatBatang(n: number, r = R1, warna = BATANG) {
  const mesh = buatBanyak([[new THREE.CylinderGeometry(1, 1, 1, 9), warna]], n)
  const [m, d, q, s, c] = [new THREE.Matrix4(), v3(0, 0), new THREE.Quaternion(), v3(1, 1), v3(0, 0)]
  return {
    mesh,
    letak(i: number, a: THREE.Vector3, b: THREE.Vector3, tebal = 1) {
      d.subVectors(b, a)
      const l = d.length()
      q.setFromUnitVectors(ATAS, d.multiplyScalar(1 / Math.max(l, 1e-6)))
      const k = Math.max(tebal, 1e-4) * r
      mesh.setMatrixAt(i, m.compose(c.addVectors(a, b).multiplyScalar(0.5), q, s.set(k, tebal > 0.02 ? l : 1e-4, k)))
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}

// ---------------------------------------------------------------- Reaksi
type Tempat = readonly [x: number, y: number, putar?: number, balik?: boolean]
/** Letak molekul: saat masih berjauhan, dan saat berhadapan. `putar` dalam derajat. `balik` memutarnya setengah lingkaran, jadi kirinya menjadi kanan. */
const LETAK: Record<Reaksi, { jauh: Tempat[]; dekat: Tempat[]; hasil: Tempat[] }> = {
  bakar: { jauh: [[-3, 0.2], [1.6, 1.3, 20], [2.4, -1.2, -15]], dekat: [[-0.7, 0], [1.3, 1.5, 55], [1.5, -1.3, -50]], hasil: [[-2, 0], [2.2, 1.3], [2.5, -1.2]] },
  substitusi: { jauh: [[-2, 0, 75], [2.3, 0]], dekat: [[-1.3, 0, 75], [1.75, 0]], hasil: [[-1.9, 0], [2.5, 0]] },
  adisi: { jauh: [[-1.6, -0.5, -35], [2, 0.7]], dekat: [[0, -0.8, -35], [0, 1.25]], hasil: [[0, 0]] },
  eliminasi: { jauh: [[0, 0]], dekat: [[0, 0]], hasil: [[-1.5, -0.1], [2.4, 0.9]] },
  oksidasi: { jauh: [[-1.1, 0], [2.9, 1.2]], dekat: [[-0.8, 0], [2, 1.5]], hasil: [[-1.4, -0.1], [2.8, 0.9]] },
  ester: { jauh: [[-2.6, 0.2], [2.6, 0.1, 0, true]], dekat: [[-2.05, 0.1], [2.15, -0.1, 0, true]], hasil: [[-0.5, -0.8], [2.7, 1.5]] },
}
const matriks = ([x, y, putar = 0, balik]: Tempat) => new THREE.Matrix4().compose(v3(x, y), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, balik ? Math.PI : 0, (putar * Math.PI) / 180, 'ZYX')), v3(1, 1, 1))
/** Putaran hasil yang membuat tiap atomnya paling sedikit berpindah dari letaknya di pereaksi. */
function sejajarkan(s: Struktur, tuju: (THREE.Vector3 | undefined)[]) {
  const pasang = s.p.flatMap((p, i) => (tuju[i] ? [[ke3(p), tuju[i]] as const] : []))
  const pusat = (k: 0 | 1) => pasang.reduce((c, x) => c.add(x[k]), v3(0, 0)).multiplyScalar(1 / pasang.length)
  const [a, b] = [pusat(0), pusat(1)]
  let terbaik = { q: new THREE.Quaternion(), rugi: Infinity }
  for (const balik of [[0, 0], [Math.PI, 0], [0, Math.PI]])
    for (let k = 0; k < 24; k++) {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(balik[0], balik[1], (k * Math.PI) / 12, 'ZYX'))
      const rugi = pasang.reduce((n, [x, y]) => n + x.clone().sub(a).applyQuaternion(q).add(b).distanceToSquared(y), 0)
      if (rugi < terbaik.rugi - 1e-6) terbaik = { q, rugi }
    }
  return new THREE.Matrix4().compose(b.sub(a.applyQuaternion(terbaik.q)), terbaik.q, v3(1, 1, 1))
}
/** Reaksi yang bisa digeser dari pereaksi (t = 0) sampai hasilnya terpisah (t = 3). */
export function buatReaksi(r: Reaksi) {
  const { awal, akhir } = REAKSI[r]
  const L = LETAK[r]
  const [SA, SB] = [awal, akhir].map((p) => p.map(([n]) => susun(n)))
  const atom = pasangAtom(r)
  const diA = (m: number, i: number, k: 'jauh' | 'dekat') => ke3(SA[m].p[i]).applyMatrix4(matriks(L[k][m]))
  const [A0, A1] = (['jauh', 'dekat'] as const).map((k) => atom.map((x) => diA(...x.dari, k)))
  const letakB = SB.map((s, m) => {
    const tuju: (THREE.Vector3 | undefined)[] = []
    atom.forEach((x, j) => x.ke[0] === m && x.u !== 'H' && (tuju[x.ke[1]] = A1[j]))
    // Molekul dengan satu atom utama memakai hidrogennya juga supaya putarannya pasti.
    if (s.utama < 2) atom.forEach((x, j) => x.ke[0] === m && (tuju[x.ke[1]] = A1[j]))
    return sejajarkan(s, tuju)
  })
  const B0 = atom.map((x) => ke3(SB[x.ke[0]].p[x.ke[1]]).applyMatrix4(letakB[x.ke[0]]))
  const geser = letakB.map((m, i) => v3(L.hasil[i][0], L.hasil[i][1]).sub(v3(0, 0).setFromMatrixPosition(m)))
  const B1 = atom.map((x, j) => B0[j].clone().add(geser[x.ke[0]]))

  const nomor = (pihak: 'dari' | 'ke') => new Map(atom.map((x, j) => [x[pihak].join(), j]))
  const [nA, nB] = [nomor('dari'), nomor('ke')]
  const ikat = new Map<string, { a: number; b: number; oa: number; ob: number }>()
  const catatIkat = (S: Struktur[], n: Map<string, number>, k: 'oa' | 'ob') =>
    S.forEach((s, m) =>
      s.ikat.forEach((x) => {
        const [a, b] = [n.get(`${m},${x.a}`)!, n.get(`${m},${x.b}`)!].sort((p, q) => p - q)
        const ada = ikat.get(`${a},${b}`) ?? { a, b, oa: 0, ob: 0 }
        ada[k] = x.orde
        ikat.set(`${a},${b}`, ada)
      }),
    )
  catatIkat(SA, nA, 'oa')
  catatIkat(SB, nB, 'ob')
  const daftar = [...ikat.values()]

  const grup = new THREE.Group()
  const p = atom.map(() => v3(0, 0))
  const jenis = [...new Set(atom.map((x) => x.u as Unsur))]
  const bola = jenis.map((u) => {
    const milik = atom.flatMap((x, j) => (x.u === u ? [j] : []))
    const mesh = buatBanyak([[new THREE.SphereGeometry(JARI[u], 18, 13), ATOM[u][0]]], milik.length)
    grup.add(mesh)
    return { mesh, milik }
  })
  const huruf = atom.flatMap((x, j) => {
    if (x.u === 'H') return []
    const t = tulisan(x.u, ATOM[x.u as Unsur][1], JARI[x.u as Unsur])
    grup.add(t)
    return [[t, j] as const]
  })
  const batang = buatBatang(daftar.length * 3)
  grup.add(batang.mesh)
  const [d, k, a, b] = [v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0)]
  const tengah = (S: Struktur[], n: Map<string, number>, m: number) => S[m].p.reduce((c, _, i) => c.add(p[n.get(`${m},${i}`)!]), v3(0, 0)).multiplyScalar(1 / S[m].p.length)
  return {
    grup,
    /** Atom yang sedang dilihat, untuk label. `u` unsurnya. */
    p,
    atom,
    /** Pusat molekul ke-`m` di pihak pereaksi atau hasil. */
    pusat: (pihak: 'awal' | 'akhir', m: number) => (pihak === 'awal' ? tengah(SA, nA, m) : tengah(SB, nB, m)),
    /** Ikatan yang putus dan yang terbentuk, sebagai pasangan titik. */
    berubah: () => daftar.filter((x) => x.oa !== x.ob),
    atur(t: number, waktu = 0) {
      const [u1, u2, u3] = [smoothstep(t, 0, 0.9), smoothstep(t, 1, 2), smoothstep(t, 2.05, 3)]
      atom.forEach((x, j) => {
        p[j].lerpVectors(A0[j], A1[j], u1)
        if (u2) p[j].lerp(B0[j], u2)
        if (u3) p[j].lerp(B1[j], u3)
        const m = u2 < 0.5 ? x.dari[0] : x.ke[0]
        if (waktu) p[j].y += Math.sin(waktu * 1.5 + m * 2.1) * 0.05
        // Sedikit bergetar saat ikatannya diatur ulang.
        if (waktu) p[j].x += Math.sin(waktu * 24 + j * 1.7) * 0.03 * Math.sin(Math.PI * u2)
      })
      bola.forEach(({ mesh, milik }) => milik.forEach((j, i) => taruh(mesh, i, p[j])))
      for (const [t2, j] of huruf) t2.position.copy(p[j])
      const [putus, jadi] = [1 - smoothstep(t, 0.95, 1.4), smoothstep(t, 1.55, 2)]
      daftar.forEach((x, i) => {
        d.subVectors(p[x.b], p[x.a])
        samping(d, k)
        const campur = Math.max(x.oa * putus, x.ob * jadi, Math.min(x.oa, x.ob))
        const orde = Math.max(1, Math.ceil(campur - 0.01))
        for (let j = 0; j < 3; j++) {
          const g = GESER[orde][j]
          const kuat = clamp(campur - j, 0, 1)
          batang.letak(i * 3 + j, a.copy(p[x.a]).addScaledVector(k, g ?? 0), b.copy(p[x.b]).addScaledVector(k, g ?? 0), g === undefined ? 0 : kuat * (orde > 1 ? 0.75 : 1))
        }
      })
    },
  }
}

// ---------------------------------------------------------------- Pelengkap
/** Gelas berisi molekul kecil: menumpuk di dasar kalau cair, beterbangan kalau gas. */
export function buatWujud(r = 0.95, h = 1.7, n = 30) {
  const grup = new THREE.Group()
  const gelas = buatGelas(r, h, '#ffe2b8', 0.42)
  const biji = buatBanyak([[new THREE.SphereGeometry(0.1, 12, 9), JINGGA]], n)
  grup.add(gelas.grup, biji)
  const [p, q] = [v3(0, 0), v3(0, 0)]
  return {
    grup,
    /** `gas`: 0 cair, 1 gas. */
    atur(gas: number, waktu: number) {
      for (const m of gelas.cairan) m.visible = gas < 0.5
      for (let i = 0; i < n; i++) {
        const s = i * 2.4
        const j = Math.sqrt((i + 0.5) / n) * r * 0.76
        p.set(Math.cos(s) * j, 0.16 + 0.5 * acak(i) * h * 0.42 + 0.02 * Math.sin(waktu * 3 + i), Math.sin(s) * j)
        const u = waktu * (0.35 + 0.3 * acak(i + 9)) + acak(i + 3) * 9
        q.set(Math.sin(u * 2.1 + i) * r * 0.7, h * (0.5 + 0.42 * Math.sin(u * 1.7 + i * 2)), Math.cos(u * 1.9 + i * 3) * r * 0.6)
        taruh(biji, i, p.lerp(q, gas))
      }
    },
  }
}
/** Gelembung tembus pandang yang membungkus beberapa atom. */
export function buatSorot(titik: THREE.Vector3[], warna = KUNING) {
  const kotak = new THREE.Box3().setFromPoints(titik)
  const [c, s] = [kotak.getCenter(v3(0, 0)), kotak.getSize(v3(0, 0))]
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 26), selaput(warna, 0.8, 0.3))
  m.position.copy(c)
  m.scale.set(s.x * 0.62 + 0.62, s.y * 0.62 + 0.62, s.z * 0.62 + 0.62)
  m.renderOrder = 2
  return m
}
/** Awan elektron benzena: dua donat di atas dan di bawah cincinnya. */
export function buatDonat(R = 1.39, warna = '#5cc4ff') {
  const grup = new THREE.Group()
  for (const z of [-0.78, 0.78]) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(R, 0.3, 18, 60), selaput(warna, 0.76, 0.34))
    m.position.z = z
    m.renderOrder = 2
    grup.add(m)
  }
  return {
    grup,
    muncul(u: number) {
      grup.visible = u > 0.02
      grup.children.forEach((m, i) => {
        ;((m as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uAda.value = u
        m.position.z = (i ? 1 : -1) * lerp(0.2, 0.78, u)
      })
    },
  }
}
