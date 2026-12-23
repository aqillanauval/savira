import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { BIRU, KUNING, MERAH, datar } from '../../scenes/benda.ts'
import type { Adegan, Label } from '../../scenes/label.ts'
import { bola, cat, gambar, panah, rakit, v3, type Bagian } from '../../scenes/tinta.ts'
import { ATOM, WARNA_BALON, arahkan, balon, batang, buatAwan, buatBusur, buatRangka, cocokkan, ke3, lambang, atom, type Busur, type Rangka } from './benda.ts'
import { EN, MOLEKUL, PENGIKAT, PILIH_POLAR, arahDomain, banyakDomain, cariMolekul, dorongan, jelas, jumlahTarikan, keKamera, pandang, pasanganBebas, sudut, sudutUtama, tenang, tolak, type Arah, type IdMolekul, type Molekul, type Pandang, type Pengikat } from './susunan.ts'

const { clamp, damp, lerp } = THREE.MathUtils
const halus = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1)
const angka = (a: unknown) => Number(a)
/** Terbaca di latar terang maupun gelap, keduanya di atas 3:1. */
const BIRU_GARIS = '#2a78e0'
const derajat = (x: number) => `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(x)}°`

// ================================================================ 1. Domain
/** Tempat balon baru muncul. Sengaja tidak sebidang, karena susunan yang datar tidak akan pernah terdorong keluar dari bidangnya. */
const MUNCUL: Arah[] = [[-1, 0, 0], [1, 0, 0], [0.1, 0.96, 0.26], [0.2, -0.4, 0.89], [-0.3, 0.5, -0.81], [0.42, -0.78, -0.46]]
const PANDANG_BALON: Pandang = [0.34, 0.6]
function adeganDomain(): Adegan {
  const grup = new THREE.Group()
  const isi = new THREE.Group()
  grup.add(isi)
  const pusat = new THREE.Group()
  pusat.add(gambar([[bola(0.78), '#dfe6f3']]))
  isi.add(pusat)
  const butir = WARNA_BALON.map((w) => {
    const g = new THREE.Group()
    g.add(balon(w))
    const awan = buatAwan(0.86)
    isi.add(g, awan.grup)
    return { g, awan, besar: 0 }
  })
  const busur = buatBusur()
  isi.add(busur.grup)

  let n = 2
  let acak = 0
  let elektron = 0
  let tujuElektron = 0
  let pas = false
  const P: Arah[] = MUNCUL.map((a) => [...a])
  const tuju = new THREE.Quaternion()
  const hidup = () => butir.findLastIndex((b, i) => i < n || b.besar > 0.02) + 1
  const hadap = (p: Arah[]) => tuju.copy(cocokkan(p, arahDomain(n, 0), isi.quaternion))
  const satu = () => Array<number>(n).fill(1)
  function letak() {
    butir.forEach((b, i) => {
      arahkan(b.g, P[i])
      arahkan(b.awan.grup, P[i])
      b.g.visible = b.besar > 0.02 && elektron < 0.98
      b.g.scale.setScalar(Math.max(0.01, b.besar * (1 - elektron)))
      b.awan.muncul(b.besar * elektron)
    })
    pusat.visible = elektron > 0.02
    pusat.scale.setScalar(Math.max(0.01, elektron))
    // Dua domain yang paling berdekatan, dipilih yang sudutnya paling terbuka ke kamera.
    const kamera = ke3(keKamera(PANDANG_BALON)).applyQuaternion(isi.quaternion.clone().invert()).toArray()
    let [a, b, kecil] = [0, 1, 999]
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const s = sudut(P[i], P[j]) - jelas(P[i], P[j], kamera) * 1.5
        if (s < kecil) [a, b, kecil] = [i, j, s]
      }
    busur.grup.visible = elektron > 0.5
    busur.letak(P[a], P[b], 1.12)
    const di = busur.tengah(elektron > 0.5 ? 1.35 : 2.1).applyQuaternion(isi.quaternion)
    adegan.label = [{ teks: derajat(sudut(P[a], P[b])), di, ke: [0, 0], jenis: 'gen' }]
  }
  const adegan: Adegan = {
    grup,
    kotak: [5.5, 5, 0],
    awal: PANDANG_BALON,
    tetap: true,
    label: [],
    atur(at, langsung) {
      const baru = 2 + Math.round(clamp(angka(at.t), 0, 4))
      const diacak = angka(at.acak ?? 0) !== acak
      if (diacak)
        for (let i = 0; i < baru; i++) {
          // Semuanya diikat berdesakan di satu sisi.
          const [x, z] = [Math.random() - 0.5, Math.random() - 0.5]
          const l = Math.hypot(x, 0.7, z)
          P[i] = [x / l, 0.7 / l, z / l]
        }
      if (diacak || baru !== n) {
        for (let i = n; i < baru; i++) if (!diacak) P[i] = [...MUNCUL[i]]
        n = baru
        pas = false
        hadap(tenang(P.slice(0, n), satu(), 5000))
      }
      acak = angka(at.acak ?? 0)
      tujuElektron = at.lihat === 'elektron' ? 1 : 0
      if (langsung) {
        tenang(P.slice(0, n), satu(), 5000).forEach((a, i) => (P[i] = a))
        butir.forEach((b, i) => (b.besar = i < n ? 1 : 0))
        hadap(P.slice(0, n))
        isi.quaternion.copy(tuju)
        elektron = tujuElektron
      }
      letak()
    },
    detak(dt) {
      if (!dt) return
      butir.forEach((b, i) => (b.besar = damp(b.besar, i < n ? 1 : 0, 6, dt)))
      elektron = damp(elektron, tujuElektron, 8, dt)
      const aktif = P.slice(0, hidup())
      const gerak = tolak(aktif, butir.slice(0, aktif.length).map((b) => Math.max(0.05, b.besar)), dt * 3)
      if (!pas && aktif.length === n && gerak < 0.0015) {
        pas = true
        hadap(aktif)
      }
      isi.quaternion.slerp(tuju, 1 - Math.exp(-3.4 * dt))
      letak()
    },
  }
  letak()
  return adegan
}

// ================================================================ 2. Pasangan bebas
function adeganBebas(): Adegan {
  const grup = new THREE.Group()
  const ELEKTRON = 0.115
  const buat = (u: Pengikat) => {
    const g = new THREE.Group()
    const { sela, valensi } = PENGIKAT[u]
    const bebas = pasanganBebas(valensi, sela)
    const jari = ATOM[u][2] * 1.12
    const [rh, L] = [ATOM.H[2], jari + 0.44 + ATOM.H[2]]
    g.add(atom(u, jari))
    const arah = bebas === 3 ? [[0, -1, 0] as Arah, ...arahDomain(4, 0, false).slice(0, 3).map(([x, y, z]): Arah => [x, -y, z])] : arahDomain(4, bebas)
    const tangan = arah.slice(0, sela).map((a) => {
      const t = new THREE.Group()
      arahkan(t, a)
      const stik = gambar(batang(0.44 + 0.3))
      stik.position.y = jari - 0.15
      const h = new THREE.Group()
      h.add(gambar([[bola(rh), ATOM.H[0]]]), lambang('H', rh))
      const [milik, tamu] = [gambar([[bola(ELEKTRON), KUNING]]), gambar([[bola(ELEKTRON), '#ff8a7a']])]
      t.add(stik, h, milik, tamu)
      g.add(t)
      return { stik, h, milik, tamu }
    })
    const awan = arah.slice(sela).map((a) => {
      const w = buatAwan(jari)
      const t = gambar([[bola(ELEKTRON, -0.17), KUNING], [bola(ELEKTRON, 0.17), KUNING]])
      t.position.y = jari + 0.2
      const wadah = new THREE.Group()
      arahkan(wadah, a)
      wadah.add(w.grup, t)
      g.add(wadah)
      return { w, t }
    })
    grup.add(g)
    return { g, tangan, awan, arah, jari, L, rh, sela }
  }
  const semua = new Map<Pengikat, ReturnType<typeof buat>>()
  let kini = buat('N')
  let [t, tuju] = [0, 0]
  function letak() {
    const { tangan, awan, arah, jari, L, rh, sela } = kini
    const [dekat, ikat, mekar] = [halus(clamp(t, 0, 1)), halus(clamp(t - 1, 0, 1)), halus(clamp(t - 2, 0, 1))]
    for (const x of tangan) {
      const y = lerp(lerp(L + 0.95, L + 0.42, dekat), L, ikat)
      x.h.position.y = y
      x.h.scale.setScalar(lerp(0.72, 1, dekat))
      x.stik.visible = ikat > 0.02
      x.stik.scale.set(1, Math.max(0.01, ikat), 1)
      // Saat berikatan, kedua elektronnya bertemu di tengah dan menjadi milik bersama.
      const tengah = jari + 0.24
      x.milik.position.set(lerp(0, -0.17, ikat), lerp(jari + 0.17, tengah, ikat), 0.12 * ikat)
      x.tamu.position.set(lerp(0, 0.17, ikat), lerp(y - rh * lerp(0.72, 1, dekat) - 0.15, tengah, ikat), 0.12 * ikat)
    }
    for (const x of awan) {
      x.w.muncul(mekar)
      x.t.visible = mekar < 0.6
      x.t.position.y = jari + 0.2 + mekar * 0.5
    }
    const pusat = ke3(arah[0], jari + 0.2)
    const bebas = arah.length > sela ? ke3(arah.at(-1)!, jari + 0.3 + mekar * 0.5) : null
    const label: Label[] = []
    // Labelnya di sisi luar, supaya tidak menutupi hidrogennya.
    label.push({ teks: t < 1.5 ? 'Elektron tunggal' : 'Pasangan ikatan', di: pusat, ke: [arah[0][0] < -0.1 ? -92 : 92, arah[0][1] < -0.9 ? 8 : -52] })
    if (bebas) label.push({ teks: 'Pasangan bebas', di: bebas, ke: [-104, -34] })
    adegan.label = label
  }
  const adegan: Adegan = {
    grup,
    kotak: [6.4, 6.2, 0],
    // Tiga pasangan bebas fluorin baru tampak semua kalau dilihat sedikit dari bawah.
    get awal(): Pandang {
      return kini.awan.length === 3 ? [-0.35, 0.5] : pandang(kini.awan.length === 2 ? 'H2O' : 'NH3')
    },
    tetap: true,
    label: [],
    atur(a, langsung) {
      const u = (a.unsur as Pengikat) in PENGIKAT ? (a.unsur as Pengikat) : 'N'
      if (!semua.has(u)) semua.set(u, buat(u))
      const lain = semua.get(u)!
      if (lain !== kini) kini.g.visible = false
      kini = lain
      kini.g.visible = true
      tuju = clamp(angka(a.t), 0, 3)
      if (langsung) t = tuju
      letak()
    },
    detak(dt) {
      if (t === tuju) return
      t = Math.abs(tuju - t) < 0.004 ? tuju : damp(t, tuju, 9, dt)
      letak()
    },
  }
  semua.set('N', kini)
  letak()
  return adegan
}

// ================================================================ 3. Bentuk
/** Di dua bentuk ini busurnya dikelilingi atom, jadi angkanya ditaruh di celahnya dengan garis penunjuk. */
const CELAH: Partial<Record<IdMolekul, Label['ke']>> = { SF6: [-26, -44], BrF5: [-26, -44] }
/** Molekul dengan busur di tiap sudut pentingnya. */
function buatPeraga(id: IdMolekul) {
  const x: Molekul = MOLEKUL[id]
  const r = buatRangka(x)
  const arah = arahDomain(banyakDomain(x), x.bebas)
  const kamera = keKamera(pandang(id))
  const skala = 2.55 / r.luas
  r.letak(arah)
  const label = sudutUtama(x, kamera).map((s, k): Label => {
    const b = buatBusur(k ? '#8fd0ff' : KUNING)
    // Sudut 180 derajat: busurnya lewat atas atau depan, supaya tidak tertutup atomnya.
    b.letak(arah[s.i], arah[s.j], r.jari * (k ? 1.36 : 1.24), Math.abs(arah[s.i][1]) > 0.9 ? [0.5, 0, 0.87] : [0, -1, 0])
    r.grup.add(b.grup)
    // Sudut kedua diberi garis penunjuk ke sisi kanan layar, karena di dekat busurnya sudah penuh atom.
    if (k) {
      const kanan = v3(Math.cos(pandang(id)[1]), 0, Math.sin(pandang(id)[1]))
      const [p, q] = [b.tengah(1, 0.2), b.tengah(1, 0.8)]
      return { teks: s.teks, di: (p.dot(kanan) > q.dot(kanan) ? p : q).multiplyScalar(skala), ke: [78, 36] }
    }
    const celah = CELAH[id]
    if (celah) return { teks: s.teks, di: b.tengah().multiplyScalar(skala), ke: celah }
    // Angka yang jatuh di depan atom pusat didorong ke tepinya, supaya hurufnya tetap terbaca.
    const di = b.tengah(1.32)
    const samping = di.clone().projectOnPlane(ke3(kamera))
    di.addScaledVector(samping.clone().normalize(), Math.max(0, r.jari * 0.88 - samping.length()))
    return { teks: s.teks, di: di.multiplyScalar(skala), ke: [0, 0], jenis: 'gen' }
  })
  return { r, label, skala }
}
function adeganBentuk(): Adegan {
  const grup = new THREE.Group()
  const ada = new Map<IdMolekul, ReturnType<typeof buatPeraga>>()
  let kini: ReturnType<typeof buatPeraga> | null = null
  let id: IdMolekul = 'CO2'
  let [u, tampak, tuju] = [0, 1, 1]
  function letak() {
    if (!kini) return
    const k = halus(u)
    kini.r.grup.scale.setScalar(kini.skala * (0.7 + 0.3 * k + Math.sin(k * Math.PI) * 0.05))
    kini.r.awan.forEach((a) => a.muncul(tampak))
    adegan.label = kini.label
  }
  const adegan: Adegan = {
    grup,
    kotak: [5.7, 5.4, 0],
    get awal() {
      return pandang(id)
    },
    tetap: true,
    label: [],
    atur(a, langsung) {
      const pilih = cariMolekul(angka(a.n), angka(a.e)) ?? 'CO2'
      tuju = a.awan === false ? 0 : 1
      if (pilih !== id || !kini) {
        if (kini) kini.r.grup.visible = false
        id = pilih
        if (!ada.has(id)) {
          const p = buatPeraga(id)
          ada.set(id, p)
          grup.add(p.r.grup)
        }
        kini = ada.get(id)!
        kini.r.grup.visible = true
        u = 0
      }
      if (langsung) [u, tampak] = [1, tuju]
      letak()
    },
    detak(dt) {
      if (u === 1 && Math.abs(tampak - tuju) < 0.002) return
      u = Math.min(1, u + dt * 2.6)
      tampak = damp(tampak, tuju, 9, dt)
      letak()
    },
  }
  return adegan
}

// ================================================================ 4. Sudut
/** Dua ikatan yang dibandingkan selalu di bidang layar, untuk ketiga molekulnya. Dua domain lainnya di atas: satu di belakang, satu di depan. */
function empatDomain() {
  const [a, b, depan, belakang] = arahDomain(4, 2, false)
  return [a, b, belakang, depan]
}
function adeganSudut(): Adegan {
  const grup = new THREE.Group()
  const buat = (id: 'CH4' | 'NH3' | 'H2O') => {
    const x = MOLEKUL[id] as Molekul
    const r = buatRangka(x)
    const P = empatDomain()
    r.letak(P)
    // Bayangan sudut 109,5 derajat, supaya bedanya terlihat.
    const bayang = P.slice(0, 2).map((a) => {
      const g = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2, 8).translate(0, r.jari + 1, 0), datar(BIRU_GARIS))
      arahkan(g, a)
      return g
    })
    const busur: Busur = buatBusur()
    r.grup.add(...bayang, busur.grup)
    r.grup.visible = false
    grup.add(r.grup)
    return { r, P, busur, bayang, bebas: x.bebas }
  }
  const semua = { CH4: buat('CH4'), NH3: buat('NH3'), H2O: buat('H2O') }
  let kini = semua.H2O
  let [kuat, tuju] = [1, 1]
  function letak() {
    const { r, P, busur, bayang, bebas } = kini
    r.letak(P)
    r.awan.forEach((a) => a.muncul(1, 1 + (kuat - 1) * 0.3))
    busur.letak(P[0], P[1], r.jari * 1.3)
    const s = sudut(P[0], P[1])
    bayang.forEach((b) => (b.visible = Math.abs(s - 109.47) > 0.4))
    adegan.label = [{ teks: derajat(s), di: busur.tengah(1.36), ke: [0, 0], jenis: 'gen' }]
    if (bebas) adegan.label.push({ teks: 'Pasangan bebas', di: ke3(P[3], r.jari * 1.75), ke: [96, -26] })
  }
  const bobot = () => [0, 1, 2, 3].map((i) => (i >= 4 - kini.bebas ? kuat : 1))
  const adegan: Adegan = {
    grup,
    kotak: [5.2, 5.1, 0.15],
    awal: [0.06, 0.48],
    tetap: true,
    label: [],
    atur(a, langsung) {
      const baru = semua[(a.mol as 'H2O') in semua ? (a.mol as 'H2O') : 'H2O']
      const ganti = baru !== kini
      kini.r.grup.visible = false
      kini = baru
      kini.r.grup.visible = true
      tuju = dorongan(clamp(angka(a.t), 0, 2))
      if (langsung || ganti) {
        kuat = tuju
        tenang(empatDomain(), bobot()).forEach((x, i) => (kini.P[i] = x))
      }
      letak()
    },
    detak(dt) {
      if (!dt) return
      kuat = damp(kuat, tuju, 12, dt)
      let gerak = 0
      for (let i = 0; i < 6; i++) gerak = tolak(kini.P, bobot(), 0.05)
      if (gerak > 1e-6 || Math.abs(kuat - tuju) > 1e-4) letak()
    },
  }
  return adegan
}

// ================================================================ 5. Kepolaran
const UNGU = '#8a63d2'
/** Putaran molekul pada poros tegaknya, supaya huruf, panah jumlah tarikan, dan atom belakangnya tidak tertutup. */
const PILIN: Partial<Record<IdMolekul, number>> = { H2O: 0.5, CHCl3: 0.6, SF6: 0.25 }
/** Mata panah di tiap ikatan, menunjuk ke atom yang lebih kuat menarik elektron. Makin besar bedanya, makin besar panahnya. */
export function panahIkatan(x: Molekul, r: Rangka, jeda: number) {
  return x.tepi.map((u, i) => {
    const beda = EN[u] - EN[x.pusat]
    const besar = (x.rangkap ? 0.32 : 0.22) + Math.abs(beda) * 0.08
    const p = gambar([[new THREE.ConeGeometry(besar, 0.44, 18), '#f5a800']])
    if (beda < 0) p.rotation.x = Math.PI
    p.position.y = r.jari + jeda / 2
    r.ikatan[i].add(p)
    return p
  })
}
/** Pelat bermuatan. Yang positif di kanan. */
export function buatPelat(tinggi: number, muatan: 1 | -1) {
  const g = new THREE.Group()
  const isi = [muatan > 0 ? MERAH : BIRU, '#cfd6e4'].map((w) => gambar([[new RoundedBoxGeometry(0.34, tinggi, 1.5, 3, 0.1), w], ...tanda(muatan, tinggi)]))
  g.add(...isi)
  const nyala = (on: boolean) => isi.forEach((m, i) => (m.visible = (i === 0) === on))
  nyala(false)
  return { g, nyala }
}
const tanda = (muatan: 1 | -1, tinggi: number) =>
  [-0.32, 0, 0.32].flatMap((t) =>
    // Di sisi depan dan di kedua sisi lebarnya, jadi terbaca dari mana pun dilihat.
    ([[0, 0.76, 0.24], [Math.PI / 2, 0.18, 0.5], [-Math.PI / 2, 0.18, 0.5]] as const).flatMap(([putar, maju, besar]) =>
      [[besar, besar / 3], ...(muatan > 0 ? [[besar / 3, besar]] : [])].map(([w, h]): Bagian => [new RoundedBoxGeometry(w, h, 0.05, 2, 0.02).translate(0, 0, maju).rotateY(putar).translate(0, t * tinggi, 0), '#ffffff']),
    ),
  )

function adeganPolar(): Adegan {
  const grup = new THREE.Group()
  const JEDA = 0.82
  const pelat = ([1, -1] as const).map((m) => {
    const p = buatPelat(4.2, m)
    p.g.position.x = m * 3.15
    grup.add(p.g)
    return p
  })
  // Garis medan berjalan dari pelat positif ke pelat negatif, di belakang molekulnya.
  const garis = new THREE.Mesh(
    rakit([-1.7, -0.57, 0.57, 1.7].flatMap((y): Bagian[] => [[new THREE.CylinderGeometry(0.022, 0.022, 5.7, 6).rotateZ(Math.PI / 2).translate(0, y, -1.15), BIRU_GARIS], ...[-1.7, 1.5].map((x): Bagian => [new THREE.ConeGeometry(0.1, 0.28, 10).rotateZ(Math.PI / 2).translate(x, y, -1.15), BIRU_GARIS])])),
    cat,
  )
  grup.add(garis)
  const buat = (id: IdMolekul) => {
    const x = MOLEKUL[id] as Molekul
    const r = buatRangka(x, JEDA)
    const arah = arahDomain(banyakDomain(x), x.bebas).map((a) => ke3(a).applyAxisAngle(v3(0, 1), PILIN[id] ?? 0).toArray())
    r.letak(arah)
    const kecil = panahIkatan(x, r, JEDA)
    const total = ke3(jumlahTarikan(x))
    const besar = total.length()
    const jumlah = x.polar ? panah(1.15 + Math.min(0.7, besar * 0.5), UNGU, 0.15) : null
    if (jumlah) {
      jumlah.quaternion.setFromUnitVectors(v3(1, 0), total.clone().normalize())
      jumlah.position.copy(total).normalize().multiplyScalar(r.jari * 0.9)
      r.grup.add(jumlah)
    }
    const skala = Math.min(1, 2.3 / r.luas)
    const g = new THREE.Group()
    g.add(r.grup)
    r.grup.scale.setScalar(skala)
    g.visible = false
    grup.add(g)
    return { x, r, g, arah, kecil, jumlah, skala, dipol: x.polar ? total.normalize() : null }
  }
  const semua = new Map<IdMolekul, ReturnType<typeof buat>>()
  let kini: ReturnType<typeof buat> | null = null
  let [medan, lihat] = [false, true]
  let [th, laju] = [0, 0]
  /** Sudut tujuan: ujung negatif dipolnya menghadap pelat positif di kanan. */
  const tuju = () => (medan && kini?.dipol ? -Math.atan2(kini.dipol.y, kini.dipol.x) : 0)
  function letak() {
    if (!kini) return
    const { x, r, g, arah, skala, dipol } = kini
    g.rotation.z = th
    // Sambil rebah, molekulnya berputar sedikit pada porosnya. Tanpa ini satu tangan amonia berhenti di depan huruf N, dan satu pasangan bebas air di balik O.
    r.grup.rotation.y = x.tepi.length > 2 ? th / 3 : -th / 5
    kini.kecil.forEach((p) => (p.visible = lihat))
    if (kini.jumlah) kini.jumlah.visible = lihat
    const putar = (p: THREE.Vector3) => p.applyQuaternion(r.grup.quaternion).applyQuaternion(g.quaternion)
    const beda = EN[x.tepi[0]] - EN[x.pusat]
    adegan.label = [
      { teks: beda > 0 ? 'δ+' : 'δ−', di: v3(0, 0), ke: x.bentuk === 'Linear' ? [0, -58] : x.pusat === 'O' ? [-54, -8] : [-46, -42], jenis: 'gen' },
      // Atom yang menghadap lurus ke kamera tidak diberi label, supaya hurufnya tetap terbaca.
      ...arah.slice(0, x.tepi.length).flatMap((a, i): Label[] => {
        const d = putar(ke3(a))
        if (Math.hypot(d.x, d.y) < 0.4) return []
        return [{ teks: EN[x.tepi[i]] > EN[x.pusat] ? 'δ−' : 'δ+', di: d.clone().multiplyScalar((r.panjang[i] + ATOM[x.tepi[i]][2]) * skala), ke: [d.x * 18, d.y * -18], jenis: 'gen' }]
      }),
    ]
    if (lihat && dipol) {
      // Kanan atas kloroform sudah ditempati klorinnya, jadi labelnya di kanan bawah.
      const d = putar(dipol.clone())
      adegan.label.push({ teks: 'Jumlah tarikan', di: d.clone().multiplyScalar((r.jari + 1.2) * skala), ke: d.y < -0.5 ? [92, 34] : [66, x.pusat === 'C' ? 46 : -46] })
    }
  }
  const adegan: Adegan = {
    grup,
    kotak: [7.1, 5.4, 0],
    awal: [0.16, 0.28],
    tetap: true,
    label: [],
    atur(a, langsung) {
      const id = (PILIH_POLAR as readonly string[]).includes(String(a.mol)) ? (a.mol as IdMolekul) : 'H2O'
      if (!semua.has(id)) semua.set(id, buat(id))
      const lain = semua.get(id)!
      if (lain !== kini) {
        if (kini) kini.g.visible = false
        kini = lain
        kini.g.visible = true
        ;[th, laju] = [0, 0]
      }
      medan = a.medan === true
      lihat = a.panah !== false
      pelat.forEach((p) => p.nyala(medan))
      garis.visible = medan
      if (langsung) [th, laju] = [tuju(), 0]
      letak()
    },
    detak(dt, waktu) {
      if (!dt) return
      const goyang = medan && !kini?.dipol ? 0 : Math.sin(waktu * 1.1) * 0.03
      laju += (-9 * Math.sin(th - tuju() - goyang) - 2.2 * laju) * dt
      th += laju * dt
      letak()
    },
  }
  return adegan
}

const BUAT: Record<string, () => Adegan> = { domain: adeganDomain, bebas: adeganBebas, bentuk: adeganBentuk, sudut: adeganSudut, polar: adeganPolar }
export const buatAdegan = (bagian: string): Adegan => BUAT[bagian]()
