import * as THREE from 'three'
import type { Adegan, Label } from '../../scenes/label.ts'
import { TINTA, gambar, selaput, v3, type Bagian } from '../../scenes/tinta.ts'
import { tulisan } from '../bentuk-molekul/benda.ts'
import { buatKejar } from '../metabolisme/adegan.ts'
import { rangkaAdegan } from '../rangka.ts'
import { naik } from '../sintesis-protein/benda.ts'
import { buatTermo } from '../termodinamika/benda.ts'
import { BIRU, KUNING, MERAH, WARNA_KEDUDUKAN, balok, buatDonat, buatGanti, buatMolekul, buatReaksi, buatSorot, buatWujud, ke3, samping, tongkat, type BendaMolekul } from './benda.ts'
import { DINAMAI, GUGUS, HOMOLOG, ISOMER, KAMAR, MAKS_C, POSISI, REAKSI, TURUNAN, atomGugus, kerangka, maksBentuk, minBentuk, minC, minGugus, notasiDeret, senyawa, tulisSuhu, wujud, type Bentuk, type Deret, type Dinamai, type Gugus, type JenisIsomer, type Posisi, type Reaksi, type Turunan } from './hitung.ts'
import { KEDUDUKAN, denah, kedudukan, rantaiInduk, susun } from './struktur.ts'

const { clamp, lerp } = THREE.MathUtils
/** Molekul yang dipaskan ke bidang selebar `w` dan setinggi `h`. */
export function pasMolekul(notasi: string, w: number, h: number, maks = 1.25, gaya: Parameters<typeof buatMolekul>[1] = {}) {
  const m = buatMolekul(notasi, gaya)
  const skala = Math.min(maks, w / 2 / m.lebar, h / 2 / m.tinggi)
  m.grup.scale.setScalar(skala)
  return { ...m, skala, titik: (i: number) => m.di(i).multiplyScalar(skala), antara: (a: number, b: number) => m.di(a).add(m.di(b)).multiplyScalar(skala / 2) }
}

// ================================================================ 1. Atom karbon
const TANGAN = ['', 'Ikatan tunggal', 'Ikatan rangkap dua', 'Ikatan rangkap tiga'] as const
function adeganKarbon(): Adegan {
  const grup = new THREE.Group()
  const model = buatGanti((k) => {
    const [notasi, tanda] = k.split('|')
    const s = susun(notasi)
    return pasMolekul(notasi, 7.2, 4.4, 1.3, tanda ? { warna: (i) => (s.u[i] === 'C' ? WARNA_KEDUDUKAN[kedudukan(s, i)] : undefined) } : {})
  })
  grup.add(model.grup)
  let [bentuk, n, orde, tanda]: [Bentuk, number, number, boolean] = ['lurus', 1, 1, false]
  return rangkaAdegan([8.2, 5.6, 0], [0.12, -0.28], grup, 0, (_, waktu) => {
    model.detak(waktu)
    const m = model.isi as ReturnType<typeof pasMolekul>
    const { s, titik } = m
    if (tanda) {
      // Satu label untuk tiap jenis kedudukan yang ada.
      const lihat = new Map<number, number>()
      for (let i = 0; i < s.utama; i++) if (!lihat.has(kedudukan(s, i)) || kedudukan(s, i) === 1) lihat.set(kedudukan(s, i), i)
      return [...lihat].map(([k, i]) => ({ teks: KEDUDUKAN[k][0].toUpperCase() + KEDUDUKAN[k].slice(1), di: titik(i), ke: [titik(i).x > 0.4 ? 40 : -40, titik(i).y >= 0 ? -62 : 62] }))
    }
    const label: Label[] = []
    const rangkap = s.ikat.find((x) => x.orde > 1)
    if (rangkap) label.push({ teks: TANGAN[rangkap.orde], di: m.antara(rangkap.a, rangkap.b), ke: [-36, -84] })
    else if (n > 1) label.push({ teks: 'Ikatan tunggal C dan C', di: m.antara(0, 1), ke: [-30, -88] })
    const ujung = s.utama - 1
    const h = s.h[ujung].at(-1)
    if (h !== undefined) label.push({ teks: 'Hidrogen', di: titik(h), ke: [54, 40] })
    if (n === 1) label.push({ teks: 'Karbon, empat tangan', di: titik(0), ke: [-104, -12] })
    return label
  }, (a, langsung) => {
    if (a.bentuk) bentuk = a.bentuk as Bentuk
    if (a.n !== undefined) n = Number(a.n)
    if (a.orde !== undefined) orde = Number(a.orde)
    if (a.tanda !== undefined) tanda = Boolean(a.tanda)
    const o = bentuk === 'cincin' ? 1 : orde
    model.pilih(`${kerangka(bentuk, clamp(n, minBentuk(bentuk, o), maksBentuk(bentuk)), o)}${tanda ? '|x' : ''}`, langsung)
  })
}

// ================================================================ 2. Deret homolog
/** Termometer titik didih yang rebah, dengan patok suhu kamar. Makin ke kanan makin panas. */
export function buatTermoDidih(panjang = 6.4) {
  const termo = buatTermo(panjang, -180, 170, 50)
  const patok = gambar([[balok(1.15, 0.07, 0.12, 0, 0, 0.05, 0.03), BIRU]])
  patok.position.y = termo.y(KAMAR)
  termo.grup.add(patok)
  termo.grup.rotation.z = -Math.PI / 2
  termo.grup.position.set(-panjang / 2, -2.35, 0)
  /** Titik di kolomnya pada suhu `T`. */
  const di = (T: number, y = 0) => v3(termo.y(T) - panjang / 2, y - 2.35, 0.2)
  return {
    ...termo,
    label: (T: number): Label[] => [
      { teks: `Mendidih di ${tulisSuhu(Math.round(T * 10) / 10)}`, di: di(T), ke: [T < -100 ? 34 : T > 100 ? -44 : 0, -46] },
      { teks: `Suhu kamar, ${KAMAR}\u00a0°C`, di: di(KAMAR, -0.4), ke: [0, 34] },
    ],
  }
}
function adeganDeret(): Adegan {
  const grup = new THREE.Group()
  const model = buatGanti((notasi) => pasMolekul(notasi, 5.4, 3.4, 1.05))
  model.grup.position.set(-1.3, 0.95, 0)
  const termo = buatTermoDidih()
  const gelas = buatWujud(0.95, 1.8)
  gelas.grup.position.set(2.75, -0.2, 0)
  grup.add(model.grup, termo.grup, gelas.grup)
  let [deret, n]: [Deret, number] = ['alkana', 1]
  const [kd, kg] = [buatKejar(5), buatKejar(4)]
  const didih = () => HOMOLOG[deret].didih[n - 1]
  const gas = () => +(wujud(didih()) === 'gas')
  return rangkaAdegan([8.4, 6.7, -0.3], [0.08, -0.1], grup, 0, (_, waktu) => {
    model.detak(waktu)
    const T = kd.ke(didih(), waktu)
    termo.baca(T)
    gelas.atur(kg.ke(gas(), waktu), waktu)
    const { s, antara } = model.isi as ReturnType<typeof pasMolekul>
    const x = s.ikat.find((k) => k.orde > 1)
    const label: Label[] = [
      ...termo.label(T),
      { teks: gas() ? 'Berupa gas' : 'Berupa cairan', di: v3(2.75, gas() ? 1.1 : 0.35, 0.7), ke: [0, gas() ? -62 : -96] },
    ]
    if (x) label.push({ teks: TANGAN[x.orde], di: antara(x.a, x.b).add(model.grup.position), ke: [-20, -72] })
    return label
  }, (a, langsung) => {
    if (a.deret) deret = a.deret as Deret
    if (a.n !== undefined) n = Number(a.n)
    n = clamp(n, minC(deret), MAKS_C)
    model.pilih(notasiDeret(deret, n), langsung)
    if (langsung) (kd.langsung(didih()), kg.langsung(gas()))
  })
}

// ================================================================ 3. Tata nama
const CABANG = '#ff8f7a'
/** Kerangka karbon tanpa hidrogen yang direbahkan di bidang datar, supaya rantainya mudah dihitung. */
export function buatNama(notasi: string, w: number, h: number) {
  const s = susun(notasi)
  const { jalur } = rantaiInduk(notasi)
  const r = 0.5
  const titik2 = denah(notasi)
  const [xs, ys] = [0, 1].map((k) => titik2.map((p) => p[k]))
  const tengah = [Math.min(...xs) + Math.max(...xs), Math.min(...ys) + Math.max(...ys)].map((x) => x / 2)
  const p = titik2.map(([x, y]) => v3(x - tengah[0], y - tengah[1]).multiplyScalar(1.62))
  const cabang = (i: number) => !jalur.includes(i)
  const lukis = (warna: (i: number) => string) =>
    gambar([
      ...p.map((x, i): Bagian => [new THREE.SphereGeometry(r, 24, 16).translate(x.x, x.y, 0), warna(i)]),
      ...s.ikat.flatMap(({ a, b, orde }): Bagian[] => (b < s.utama ? (orde > 1 ? [-0.17, 0.17] : [0]).map((g): Bagian => [tongkat(p[a].clone().addScaledVector(samping(p[b].clone().sub(p[a])), g), p[b].clone().addScaledVector(samping(p[b].clone().sub(p[a])), g), orde > 1 ? 0.08 : 0.12), warna(a) === warna(b) ? warna(a) : '#c9d3e6']) : [])),
    ])
  const polos = lukis(() => '#565c6e')
  const rantai = lukis((i) => (cabang(i) ? '#565c6e' : KUNING))
  const lengkap = lukis((i) => (cabang(i) ? CABANG : KUNING))
  const tulis = (teks: (i: number) => string, warna: (i: number) => string) => {
    const g = new THREE.Group()
    p.forEach((x, i) => {
      if (!teks(i)) return
      const t = tulisan(teks(i), warna(i), r)
      t.position.copy(x)
      g.add(t)
    })
    return g
  }
  const di = (i: number) => jalur.indexOf(i)
  const gelap = (i: number) => (cabang(i) ? '#ffffff' : TINTA)
  const hurufPolos = tulis(() => 'C', () => '#ffffff')
  const huruf = tulis(() => 'C', gelap)
  const [maju, mundur] = [false, true].map((balik) => tulis((i) => (cabang(i) ? '' : String(balik ? jalur.length - di(i) : di(i) + 1)), gelap))
  const isi = new THREE.Group()
  isi.add(polos, rantai, lengkap, hurufPolos, huruf, maju, mundur)
  const skala = Math.min(1.15, w / (Math.max(...p.map((x) => x.x)) * 2 + 1.1), h / (Math.max(...p.map((x) => x.y)) * 2 + 1.1))
  isi.scale.setScalar(skala)
  const grup = new THREE.Group()
  grup.add(isi)
  return {
    grup,
    s,
    jalur,
    titik: (i: number) => p[i].clone().multiplyScalar(skala),
    cabang: p.flatMap((_, i) => (cabang(i) ? [i] : [])),
    /** `tahap`: 0 polos, 1 rantai terpanjang, 2 diberi nomor, 3 cabangnya diberi warna. */
    tahap(t: number, balik: boolean) {
      const k = Math.round(t)
      polos.visible = hurufPolos.visible = k === 0
      rantai.visible = k === 1 || k === 2
      lengkap.visible = k === 3
      huruf.visible = k === 1
      maju.visible = k >= 2 && !balik
      mundur.visible = k >= 2 && balik
    },
  }
}
function adeganNama(): Adegan {
  const grup = new THREE.Group()
  const model = buatGanti((k) => buatNama(DINAMAI[k as Dinamai], 7.2, 4))
  grup.add(model.grup)
  let [mol, balik]: [Dinamai, boolean] = ['siku', false]
  return rangkaAdegan([8.4, 6, 0], [0.1, -0.14], grup, 3, (t, waktu) => {
    model.detak(waktu)
    const m = model.isi as ReturnType<typeof buatNama>
    m.tahap(t, balik)
    const label: Label[] = []
    if (t < 0.5) label.push({ teks: 'Rantai mana yang terpanjang?', di: m.titik(m.jalur[1]), ke: [40, -84] })
    else if (t < 1.5) label.push({ teks: `Rantai induk, ${m.jalur.length} karbon`, di: m.titik(m.jalur[1]), ke: [40, -84] })
    else if (t < 2.5) {
      const [ujung, dalam] = (balik ? [m.jalur.at(-1)!, m.jalur.at(-2)!] : [m.jalur[0], m.jalur[1]]).map((i) => m.titik(i))
      // Menjauh dari nomor 2, supaya angkanya tidak tertutup.
      label.push({ teks: balik ? 'Mulai dari ujung yang jauh' : 'Mulai dari ujung yang dekat', di: ujung, ke: [-40, ujung.y > dalam.y ? -46 : 46] })
    } else {
      // Karbon cabang yang menempel di rantai induk.
      const pangkal = m.cabang.filter((i) => m.s.tetangga[i].some((x) => m.jalur.includes(x.ke)))
      pangkal.forEach((i, k) => {
        const p = m.titik(i)
        label.push({ teks: m.s.tetangga[i].some((x) => m.s.u[x.ke] === 'C' && !m.jalur.includes(x.ke)) ? 'Etil' : 'Metil', di: p, ke: [p.x > 0 ? 58 : -58, p.y > 0 ? -46 - k * 12 : 46] })
      })
    }
    return label
  }, (a, langsung) => {
    if (a.mol) mol = a.mol as Dinamai
    if (a.balik !== undefined) balik = Boolean(a.balik)
    model.pilih(mol, langsung)
  })
}

// ================================================================ 4. Isomer
function adeganIsomer(): Adegan {
  const grup = new THREE.Group()
  const buat = (k: string) => {
    const [jenis, sisi] = k.split('|') as [JenisIsomer, 'a' | 'b']
    const x = ISOMER[jenis]
    // Skala keduanya disamakan supaya bisa ditumpuk.
    const [ma, mb] = [susun(x.a[1]), susun(x.b[1])].map((s) => Math.max(...s.p.map((p) => Math.hypot(p[0], p[1]))) + 0.3)
    const m = buatMolekul(x[sisi][1], { cermin: jenis === 'optis' && sisi === 'b' })
    const skala = Math.min(1, 1.95 / Math.max(ma, mb))
    m.grup.scale.setScalar(skala)
    return { ...m, skala }
  }
  const [kiri, kanan] = [buatGanti(buat), buatGanti(buat)]
  const kaca = new THREE.Mesh(balok(0.1, 4.3, 2.6), selaput('#9fd0ff', 0.9, 0.42))
  kaca.renderOrder = 2
  const poros = new THREE.Group()
  poros.add(kanan.grup)
  const dua = new THREE.Group()
  dua.add(kiri.grup, poros)
  grup.add(dua, kaca)
  let [jenis, putar, tumpuk]: [JenisIsomer, number, boolean] = ['rangka', 0, false]
  const [kp, kt] = [buatKejar(9), buatKejar(5)]
  return rangkaAdegan([9, 5.4, 0], [0.14, 0], grup, 0, (_, waktu) => {
    kiri.detak(waktu)
    kanan.detak(waktu)
    const u = kt.ke(+tumpuk, waktu)
    const x = lerp(2.25, 0, u)
    kiri.grup.position.x = -x
    poros.position.x = x
    poros.rotation.y = (kp.ke(putar, waktu) * Math.PI) / 180
    // Dimiringkan saat ditumpuk supaya beda depan dan belakangnya terlihat.
    dua.rotation.set(0.75 * u, 0.5 * u, 0)
    kaca.visible = jenis === 'optis' && u < 0.05
    const i = ISOMER[jenis]
    if (u > 0.5) return [{ teks: jenis === 'optis' ? 'Tidak pernah tepat bertumpuk' : 'Susunan atomnya berbeda', di: v3(0, 1.5), ke: [0, -46] }]
    const label: Label[] = [
      { teks: i.a[0][0].toUpperCase() + i.a[0].slice(1), di: v3(-x, -1.35, 0.3), ke: [0, 62] },
      { teks: i.b[0][0].toUpperCase() + i.b[0].slice(1), di: v3(x, -1.35, 0.3), ke: [0, 62] },
    ]
    if (jenis === 'optis') label.push({ teks: 'Cermin', di: v3(0, 1.7), ke: [0, -26] }, { teks: 'C kiral', di: kiri.isi.di(1).multiplyScalar(kiri.isi.skala).add(kiri.grup.position), ke: [-40, -62] })
    return label
  }, (a, langsung) => {
    if (a.jenis) jenis = a.jenis as JenisIsomer
    if (a.putar !== undefined) putar = Number(a.putar)
    if (a.tumpuk !== undefined) tumpuk = Boolean(a.tumpuk)
    kiri.pilih(`${jenis}|a`, langsung)
    kanan.pilih(`${jenis}|b`, langsung)
    if (langsung) (kp.langsung(putar), kt.langsung(+tumpuk))
  })
}

// ================================================================ 5. Gugus fungsi
/** Letak molekul tetangga yang menerima hidrogen dari molekul pertama. */
function tetangga(m: BendaMolekul, notasi: string) {
  const { s } = m
  const utama = Array.from({ length: s.utama }, (_, i) => i)
  const beri = utama.find((i) => s.u[i] !== 'C' && s.h[i].length)!
  const terima = utama.find((i) => s.u[i] === 'O' && s.tetangga[i][0]?.orde === 2) ?? beri
  const ke = (h: number) => m.di(h).sub(m.di(beri)).normalize()
  // Hidrogen yang paling mengarah ke kanan, jadi tetangganya tidak menutupi molekul pertama.
  const hd = s.h[beri].toSorted((a, b) => ke(b).x - ke(a).x)[0]
  const arah = ke(hd)
  const belakang = m.di(s.tetangga[terima][0].ke).sub(m.di(terima)).normalize()
  const b = buatMolekul(notasi, { huruf: true })
  b.grup.quaternion.setFromUnitVectors(belakang, arah)
  const ujung = m.di(hd).addScaledVector(arah, 1.75)
  b.grup.position.copy(ujung).sub(m.di(terima).applyQuaternion(b.grup.quaternion))
  const titik = Array.from({ length: 4 }, (_, k) => m.di(hd).lerp(ujung, 0.26 + k * 0.15))
  return { grup: b.grup, titik, tengah: m.di(hd).lerp(ujung, 0.5) }
}
function adeganGugus(): Adegan {
  const grup = new THREE.Group()
  const model = buatGanti((k) => {
    const [g, n] = k.split('|') as [Gugus, string]
    const notasi = senyawa(g, Number(n))[1]
    const m = buatMolekul(notasi)
    const isi = new THREE.Group()
    isi.add(m.grup)
    const sorot = buatSorot(atomGugus(notasi).map(m.di))
    isi.add(sorot)
    const teman = GUGUS[g].ikat ? tetangga(m, notasi) : null
    if (teman) isi.add(teman.grup, gambar(teman.titik.map((t) => [new THREE.SphereGeometry(0.09, 12, 9).translate(t.x, t.y, t.z), MERAH])))
    const kotak = new THREE.Box3().setFromObject(isi)
    const [c, s] = [kotak.getCenter(v3(0, 0)), kotak.getSize(v3(0, 0))]
    const skala = Math.min(1.1, 7.2 / s.x, 3.4 / s.y)
    isi.position.copy(c).multiplyScalar(-skala)
    isi.scale.setScalar(skala)
    const bungkus = new THREE.Group()
    bungkus.add(isi)
    const luar = (p: THREE.Vector3) => p.clone().sub(c).multiplyScalar(skala)
    return { grup: bungkus, sorot: luar(sorot.position), jari: sorot.scale.y * skala, hidrogen: teman && luar(teman.tengah) }
  })
  model.grup.position.set(0, 0.95, 0)
  const termo = buatTermoDidih()
  grup.add(model.grup, termo.grup)
  let [gugus, n]: [Gugus, number] = ['alkohol', 2]
  const kd = buatKejar(5)
  const isi = () => senyawa(gugus, n)
  return rangkaAdegan([7.8, 6.9, -0.25], [0.08, -0.1], grup, 0, (_, waktu) => {
    model.detak(waktu)
    const T = kd.ke(isi()[2], waktu)
    termo.baca(T)
    const m = model.isi
    const label: Label[] = [
      { teks: `Gugus ${GUGUS[gugus].gugus}`, di: m.sorot.clone().add(model.grup.position).add(v3(-m.jari * 0.5, m.jari * 0.5)), ke: [-66, -34] },
      ...termo.label(T),
    ]
    if (m.hidrogen) label.push({ teks: 'Ikatan hidrogen', di: m.hidrogen.clone().add(model.grup.position), ke: [86, 34] })
    return label
  }, (a, langsung) => {
    if (a.gugus) gugus = a.gugus as Gugus
    if (a.n !== undefined) n = Number(a.n)
    n = clamp(n, minGugus(gugus), 4)
    model.pilih(`${gugus}|${n}`, langsung)
    if (langsung) kd.langsung(isi()[2])
  })
}

// ================================================================ 6. Reaksi
function adeganReaksi(): Adegan {
  const grup = new THREE.Group()
  const model = buatGanti((k) => buatReaksi(k as Reaksi))
  grup.add(model.grup)
  let r: Reaksi = 'adisi'
  return rangkaAdegan([9.6, 6.6, 0], [0.06, 0], grup, 3, (t, waktu) => {
    model.detak(waktu)
    model.isi.atur(t, waktu)
    const { awal, akhir } = REAKSI[r]
    const nama = (pihak: 'awal' | 'akhir', daftar: readonly (readonly [string, string])[]) => {
      const lihat = new Set<string>()
      return daftar.flatMap(([, n], m): Label[] => {
        if (lihat.has(n)) return []
        lihat.add(n)
        const p = model.isi.pusat(pihak, m)
        return [{ teks: n[0].toUpperCase() + n.slice(1), di: p, ke: [p.x * -7, p.y > 0.6 ? -70 : 80] }]
      })
    }
    if (t < 0.95) return nama('awal', awal)
    if (t > 2.1) return nama('akhir', akhir)
    const x = model.isi.berubah().find((b) => (t < 1.5 ? b.oa > b.ob : b.ob > b.oa))
    return x ? [{ teks: t < 1.5 ? 'Ikatan lama putus' : 'Ikatan baru terbentuk', di: model.isi.p[x.a].clone().add(model.isi.p[x.b]).multiplyScalar(0.5), ke: [40, -96] }] : []
  }, (a, langsung) => {
    const ganti = a.reaksi !== undefined && a.reaksi !== r
    if (a.reaksi) r = a.reaksi as Reaksi
    model.pilih(r, langsung)
    return ganti
  })
}

// ================================================================ 7. Benzena
function adeganBenzena(): Adegan {
  const grup = new THREE.Group()
  const cincin = new THREE.Group()
  const notasi = TURUNAN.benzena[1]
  const [a, b] = [buatMolekul(notasi), buatMolekul(notasi)]
  b.grup.rotation.z = Math.PI / 3
  const rata = buatMolekul(notasi, { rata: true })
  const donat = buatDonat()
  cincin.add(a.grup, b.grup, rata.grup, donat.grup)
  cincin.scale.setScalar(1.02)
  const model = buatGanti((k) => pasMolekul(k, 6.4, 4.3, 1.1, { rata: true }))
  grup.add(cincin, model.grup)
  let [lihat, zat, posisi]: [string, Turunan, Posisi] = ['ikatan', 'toluena', 'orto']
  return rangkaAdegan([7.6, 5.8, 0], [0.5, -0.4], grup, 3, (t, waktu) => {
    model.detak(waktu)
    const ikatan = lihat === 'ikatan'
    cincin.visible = ikatan
    model.grup.visible = !ikatan
    if (!ikatan) {
      const m = model.isi as ReturnType<typeof pasMolekul>
      if (lihat === 'posisi') return m.s.u.flatMap((u, i): Label[] => (u === 'Cl' ? [{ teks: 'Klorin', di: m.titik(i), ke: [m.titik(i).x >= 0 ? 46 : -46, m.titik(i).y >= 0 ? -30 : 34] }] : []))
      const luar = m.s.cincin[0]
      const ganti = Array.from({ length: m.s.utama }, (_, i) => i).filter((i) => !luar.includes(i))
      const label: Label[] = [{ teks: 'Cincin benzena', di: luar.reduce((c, i) => c.add(m.titik(i)), v3(0, 0)).multiplyScalar(1 / 6), ke: [104, 78] }]
      if (ganti.length) label.push({ teks: { toluena: 'Gugus metil', fenol: 'Gugus -OH', anilina: 'Gugus -NH₂', benzoat: 'Gugus -COOH', stirena: 'Gugus vinil', benzena: '' }[zat], di: m.titik(ganti[0]), ke: [-70, -44] })
      return label
    }
    a.grup.visible = t < 0.5
    b.grup.visible = t >= 0.5 && t < 1.5
    rata.grup.visible = t >= 1.5
    donat.muncul(naik(t, 1.9, 3))
    const label: Label[] = []
    if (t < 1.5) label.push({ teks: 'Rangkap dua', di: ke3(a.s.p[t < 0.5 ? 0 : 1]).add(ke3(a.s.p[t < 0.5 ? 1 : 2])).multiplyScalar(0.51), ke: t < 0.5 ? [-78, 6] : [-72, -52] })
    else label.push({ teks: 'Keenam ikatan sama kuat', di: ke3(a.s.p[0]).add(ke3(a.s.p[1])).multiplyScalar(0.51), ke: [-60, -96] })
    if (t > 2.4) label.push({ teks: 'Awan elektron', di: v3(-1.2, -0.9, 0.9), ke: [-60, 62] })
    return label
  }, (x, langsung) => {
    if (x.lihat) lihat = String(x.lihat)
    if (x.zat) zat = x.zat as Turunan
    if (x.posisi) posisi = x.posisi as Posisi
    model.pilih(lihat === 'posisi' ? POSISI[posisi][2] : TURUNAN[zat][1], langsung)
  })
}

const ADEGAN: Record<string, () => Adegan> = { karbon: adeganKarbon, deret: adeganDeret, nama: adeganNama, isomer: adeganIsomer, gugus: adeganGugus, reaksi: adeganReaksi, benzena: adeganBenzena }
export const buatAdegan = (bagian: string): Adegan => ADEGAN[bagian]()
