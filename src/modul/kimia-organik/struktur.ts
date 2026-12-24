/**
 * Molekul organik dari notasi pendek mirip SMILES, misalnya `CC(C)O`: bentuk 3D, denah rumus garis, rumus, dan namanya.
 * Yang dikenal: H C N O S F Cl Br, cabang `( )`, rangkap `=` dan `#`, cincin dengan angka, benzena `c1ccccc1`, `\` untuk sisi yang sama (cis),
 * dan `!` untuk atom yang tidak diberi H tambahan.
 */
export type Unsur = 'H' | 'C' | 'N' | 'O' | 'S' | 'F' | 'Cl' | 'Br'
export type P3 = [number, number, number]
export type Ikatan = { a: number; b: number; orde: 1 | 2 | 3; harum?: true }
type Butir = { u: Unsur; induk: number; anak: number[]; cis?: true; harum?: true; polos?: true }
export type Struktur = {
  u: Unsur[]
  p: P3[]
  ikat: Ikatan[]
  /** Banyaknya atom yang ditulis di notasinya. Atom H tambahan ada setelahnya. */
  utama: number
  /** Atom H tambahan milik tiap atom utama. */
  h: number[][]
  /** Anggota tiap cincin, berurutan. */
  cincin: number[][]
  /** Atom utama yang terikat pada tiap atom utama, dengan ordenya. */
  tetangga: { ke: number; orde: number }[][]
}

const VALENSI: Record<Unsur, number> = { H: 1, C: 4, N: 3, O: 2, S: 2, F: 1, Cl: 1, Br: 1 }
/** Massa atom relatif yang dibulatkan seperti di soal sekolah. */
export const AR: Record<Unsur, number> = { H: 1, C: 12, N: 14, O: 16, S: 32, F: 19, Cl: 35.5, Br: 80 }
const JARI: Record<Unsur, number> = { H: 0.33, C: 0.77, N: 0.7, O: 0.66, S: 1.05, F: 0.64, Cl: 0.99, Br: 1.14 }
/** Panjang ikatan dalam ångström. */
const PANJANG: Record<string, number> = { 'C1C': 1.54, 'C2C': 1.34, 'C3C': 1.2, 'C1H': 1.09, 'C1O': 1.43, 'C2O': 1.21, 'H1O': 0.96, 'C1N': 1.47, 'H1N': 1.01, 'H1H': 0.74, 'N2O': 1.22 }
const panjang = (a: Unsur, b: Unsur, orde: number, harum = false) => (harum ? 1.39 : (PANJANG[[a, b].sort().join(String(orde))] ?? JARI[a] + JARI[b]))

const kali = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k]
const tambah = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const titik = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const silang = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const satuan = (a: P3): P3 => kali(a, 1 / Math.hypot(...a))
/** Bagian `a` yang tegak lurus pada arah `d`, atau `ganti` kalau keduanya searah. */
const tegak = (a: P3, d: P3, ganti: P3): P3 => {
  const t = tambah(a, kali(d, -titik(a, d)))
  return Math.hypot(...t) < 0.01 ? ganti : satuan(t)
}
/** `a` diputar sebesar `s` radian mengelilingi `n`, yang tegak lurus padanya. */
const putar = (a: P3, n: P3, s: number): P3 => tambah(kali(a, Math.cos(s)), kali(silang(n, a), Math.sin(s)))

function urai(notasi: string) {
  const butir: Butir[] = []
  const ikat: Ikatan[] = []
  const cincin: number[][] = []
  const cabang: number[] = []
  const buka = new Map<string, number>()
  let [kini, orde, cis] = [-1, 1, false]
  for (const [t] of notasi.matchAll(/Cl|Br|[HCNOSFc]|[()=#\\!]|\d/g)) {
    if (t === '(') cabang.push(kini)
    else if (t === ')') kini = cabang.pop()!
    else if (t === '=') orde = 2
    else if (t === '#') orde = 3
    else if (t === '\\') cis = true
    else if (t === '!') butir[kini].polos = true
    else if (/\d/.test(t)) {
      const awal = buka.get(t)
      if (awal === undefined) buka.set(t, kini)
      else {
        buka.delete(t)
        const anggota = [kini]
        while (anggota[0] !== awal) anggota.unshift(butir[anggota[0]].induk)
        cincin.push(anggota)
        ikat.push({ a: awal, b: kini, orde: 1, ...(butir[kini].harum && { harum: true }) })
      }
    } else {
      const harum = t === 'c'
      const i = butir.length
      butir.push({ u: (harum ? 'C' : t) as Unsur, induk: kini, anak: [], ...(harum && { harum }), ...(cis && { cis: true }) })
      if (kini >= 0) {
        butir[kini].anak.push(i)
        ikat.push({ a: kini, b: i, orde: orde as 1, ...(harum && butir[kini].harum && { harum: true }) })
      }
      ;[kini, orde, cis] = [i, 1, false]
    }
  }
  // Ikatan di cincin benzena ditulis berselang-seling, seperti rumus Kekulé.
  for (const c of cincin)
    if (butir[c[0]].harum)
      c.forEach((a, k) => {
        const b = c[(k + 1) % c.length]
        ikat.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))!.orde = k % 2 ? 1 : 2
      })
  return { butir, ikat, cincin }
}

/** Jarak terdekat dua atom yang tidak berikatan dan tidak bertetangga lewat satu atom, paling jauh 2,2. */
function sesak(s: Struktur) {
  const dekat = new Set(s.ikat.map((x) => Math.min(x.a, x.b) * 999 + Math.max(x.a, x.b)))
  let d = 2.2
  for (let i = 0; i < s.p.length; i++)
    for (let j = i + 1; j < s.p.length; j++) if (!dekat.has(i * 999 + j) && !s.ikat.some((x) => (x.a === i || x.b === i) && dekat.has(Math.min(x.a === i ? x.b : x.a, j) * 999 + Math.max(x.a === i ? x.b : x.a, j)))) d = Math.min(d, Math.hypot(...tambah(s.p[i], kali(s.p[j], -1))))
  return d
}
/** Memutar cabang di ikatan tunggal sampai atomnya tidak lagi berdesakan, seperti yang dilakukan molekul sungguhan. */
function longgarkan(s: Struktur) {
  for (const { a, b, orde } of [...s.ikat, ...s.ikat, ...s.ikat]) {
    if (sesak(s) > 1.7) return
    const tetrahedral = (i: number) => s.u[i] === 'C' && s.tetangga[i].length + s.h[i]?.length === 4
    if (orde > 1 || b >= s.utama || !tetrahedral(a) || !tetrahedral(b) || s.cincin.some((c) => c.includes(a) && c.includes(b))) continue
    const ujung = [b]
    for (const i of ujung) for (const x of s.ikat) for (const [m, n] of [[x.a, x.b], [x.b, x.a]]) if (m === i && n !== a && !ujung.includes(n)) ujung.push(n)
    const awal = ujung.map((i) => s.p[i])
    const [o, d] = [s.p[a], satuan(tambah(s.p[b], kali(s.p[a], -1)))]
    let [terbaik, letak] = [sesak(s), awal]
    for (const sudut of [120, -120, 180, 60, -60]) {
      const baru = awal.map((p) => {
        const v = tambah(p, kali(o, -1))
        const sejajar = kali(d, titik(v, d))
        return tambah(o, tambah(sejajar, putar(tambah(v, kali(sejajar, -1)), d, (sudut * Math.PI) / 180)))
      })
      ujung.forEach((i, k) => (s.p[i] = baru[k]))
      const kini = sesak(s)
      if (kini > terbaik + 0.05) [terbaik, letak] = [kini, baru]
    }
    ujung.forEach((i, k) => (s.p[i] = letak[k]))
  }
}

const simpan = new Map<string, Struktur>()
export function susun(notasi: string): Struktur {
  const ada = simpan.get(notasi)
  if (ada) return ada
  const { butir, ikat, cincin } = urai(notasi)
  const utama = butir.length
  const tetangga = butir.map((_, i) => ikat.flatMap((x) => (x.a === i ? [{ ke: x.b, orde: x.orde }] : x.b === i ? [{ ke: x.a, orde: x.orde }] : [])))
  const kurang = butir.map((b, i) => b.polos ? 0 : Math.max(0, VALENSI[b.u] - tetangga[i].reduce((n, x) => n + x.orde, 0)))
  const u = butir.map((b) => b.u)
  const p: P3[] = butir.map(() => [0, 0, 0])
  const h: number[][] = butir.map(() => [])
  const hasil: Struktur = { u, p, ikat, utama, h, cincin, tetangga }
  const diCincin = (i: number) => cincin.find((c) => c.includes(i))

  /** Arah tetangga sebuah atom selain induknya. `d`: arah datang dari induk. `acuan`: arah menjauhi tetangga induknya. */
  const arahLain = (i: number, d: P3, acuan: P3): P3[] => {
    const banyak = tetangga[i].length + kurang[i]
    const amida = u[i] === 'N' && tetangga[i].some((x) => u[x.ke] === 'C' && tetangga[x.ke].some((y) => u[y.ke] === 'O' && y.orde === 2))
    const datar = (u[i] === 'C' && banyak === 3) || amida || (u[i] === 'N' && tetangga[i].some((x) => x.orde === 2))
    if (u[i] === 'C' && banyak === 2) return [d]
    const miring = datar ? Math.PI / 3 : 1.2310
    const kipas = datar ? [0, Math.PI] : [0, (2 * Math.PI) / 3, (-2 * Math.PI) / 3]
    return kipas.map((s) => tambah(kali(d, Math.cos(miring)), kali(putar(acuan, d, s), Math.sin(miring))))
  }
  const pasangH = (i: number, arah: P3[]) =>
    arah.slice(0, kurang[i]).forEach((a) => {
      h[i].push(u.length)
      ikat.push({ a: i, b: u.length, orde: 1 })
      p.push(tambah(p[i], kali(a, panjang(u[i], 'H', 1))))
      u.push('H')
    })
  const taruh = (i: number, dari: number, d: P3, acuan: P3) => {
    const x = tetangga[dari].find((t) => t.ke === i)!
    p[i] = tambah(p[dari], kali(d, panjang(u[dari], u[i], x.orde)))
    sebar(i, d, acuan)
  }
  function sebar(i: number, d: P3, acuan: P3) {
    const c = diCincin(i)
    if (c) return sebarCincin(c, d, acuan)
    const akar = butir[i].induk < 0
    // Rantai utama ditulis paling akhir, dan mendapat arah yang paling lurus.
    const anak = [...butir[i].anak.slice(-1), ...butir[i].anak.slice(0, -1)]
    const arah = akar ? [d, ...arahLain(i, kali(d, -1), kali(acuan, -1))] : arahLain(i, d, acuan)
    for (const a of anak) {
      const e = arah.splice(butir[a].cis && arah.length > 1 ? 1 : 0, 1)[0]
      taruh(a, i, e, akar && anak[0] === a ? acuan : tegak(akar && anak[0] !== a ? kali(anak.length ? d : e, -1) : d, e, acuan))
    }
    pasangH(i, arah)
  }
  function sebarCincin(c: number[], d: P3, acuan: P3) {
    const n = c.length
    const harum = !!butir[c[0]].harum
    const sisi = harum ? 1.39 : 1.54
    const kursi = n === 6 && !harum ? 0.25 : 0
    const r = harum ? sisi : kursi ? 1.455 : sisi / (2 * Math.sin(Math.PI / n))
    const sumbu = satuan(silang(d, acuan))
    const pusat = tambah(p[c[0]], kali(d, r))
    c.forEach((i, k) => {
      const luar = putar(kali(d, -1), sumbu, (k * 2 * Math.PI) / n)
      const s = k % 2 ? 1 : -1
      p[i] = tambah(tambah(pusat, kali(luar, r)), kali(sumbu, kursi * s))
      const arah: P3[] = harum
        ? [luar]
        : kursi
          ? [satuan(tambah(luar, kali(sumbu, -0.34 * s))), kali(sumbu, s)]
          : [1, -1].map((x) => tambah(kali(luar, Math.cos(0.95)), kali(sumbu, Math.sin(0.95) * x)))
      const datang = i === c[0] && butir[i].induk >= 0
      if (datang) arah.shift()
      for (const a of butir[i].anak) if (!c.includes(a)) taruh(a, i, arah.shift()!, silang(sumbu, luar))
      pasangH(i, arah)
    })
  }
  sebar(0, [Math.cos(0.6155), Math.sin(0.6155), 0], [Math.sin(0.6155), -Math.cos(0.6155), 0])
  longgarkan(hasil)
  // Pusatnya di titik nol.
  const tengah = kali(p.reduce(tambah, [0, 0, 0] as P3), 1 / p.length)
  p.forEach((x, i) => (p[i] = tambah(x, kali(tengah, -1))))
  simpan.set(notasi, hasil)
  return hasil
}
/** Bayangan cermin: sumbu x dibalik. */
export const cermin = (s: Struktur): Struktur => ({ ...s, p: s.p.map(([x, y, z]) => [-x, y, z]) })

// ---------------------------------------------------------------- Rumus
const BAWAH = '₀₁₂₃₄₅₆₇₈₉'
export const bawah = (n: number) => String(n).replace(/\d/g, (d) => BAWAH[+d])
const kaliAtom = (u: string, n: number) => (n ? u + (n > 1 ? bawah(n) : '') : '')
export const hitungAtom = (s: Struktur, u: Unsur) => s.u.filter((x) => x === u).length
/** Rumus molekul: C, lalu H, lalu yang lain menurut abjad. */
export function rumus(notasi: string) {
  const s = susun(notasi)
  const urut = (['C', 'H', 'Br', 'Cl', 'F', 'N', 'O', 'S'] as const).filter((u) => s.u.includes(u))
  return urut.map((u) => kaliAtom(u, hitungAtom(s, u))).join('')
}
export const mr = (notasi: string) => susun(notasi).u.reduce((n, u) => n + AR[u], 0)

/** Rumus struktur yang dimampatkan, misalnya CH₃CH(OH)CH₃. Cincin tidak didukung, kecuali benzena sebagai C₆H₅. */
export function rumusMampat(notasi: string): string {
  const s = susun(notasi)
  if (s.utama === 1 || !s.u.includes('C')) return rumus(notasi)
  const { butir } = urai(notasi)
  const orde = (a: number, b: number) => s.tetangga[a].find((x) => x.ke === b)?.orde ?? 1
  const tulis = (i: number): string => {
    if (butir[i].harum) return 'C₆H₅'
    const anak = butir[i].anak
    const utama = anak.at(-1)
    const cabang = anak.slice(0, -1)
    const okso = anak.find((a) => s.u[a] === 'O' && orde(i, a) === 2)
    const H = kaliAtom('H', s.h[i].length)
    if (s.u[i] === 'C' && okso !== undefined) {
      const lain = anak.filter((a) => a !== okso)
      const depan = butir[i].induk < 0 && !lain.length ? 'HCHO' : s.h[i].length ? (butir[i].induk < 0 ? 'HCO' : 'CHO') : 'CO'
      return depan + lain.map(tulis).join('')
    }
    const jepit = cabang.map((a) => `(${tulis(a)})`)
    const sama = jepit.length > 1 && jepit.every((x) => x === jepit[0]) ? jepit[0] + bawah(jepit.length) : jepit.join('')
    const sambung = utama === undefined ? '' : (orde(i, utama) === 2 ? '=' : orde(i, utama) === 3 ? '≡' : '') + tulis(utama)
    return s.u[i] + H + sama + sambung
  }
  return tulis(0)
}

// ---------------------------------------------------------------- Denah rumus garis
/** Letak atom utama di bidang datar, berjarak 1. Sumbu y ke atas. */
export function denah(notasi: string): [number, number][] {
  const s = susun(notasi)
  const { butir } = urai(notasi)
  const p: [number, number][] = butir.map(() => [0, 0])
  const D = Math.PI / 180
  const maju = (i: number, sudut: number, belok: number) => {
    const c = s.cincin.find((x) => x.includes(i))
    const pasang = (a: number, sd: number, b: number) => {
      p[a] = [p[i][0] + Math.cos(sd * D), p[i][1] + Math.sin(sd * D)]
      maju(a, sd, b)
    }
    if (c) {
      const n = c.length
      const r = 1 / (2 * Math.sin(Math.PI / n))
      const pusat = [p[i][0] + r * Math.cos(sudut * D), p[i][1] + r * Math.sin(sudut * D)]
      c.forEach((a, k) => {
        const luar = sudut + 180 + (k * 360) / n
        p[a] = [pusat[0] + r * Math.cos(luar * D), pusat[1] + r * Math.sin(luar * D)]
        for (const x of butir[a].anak) {
          if (c.includes(x)) continue
          p[x] = [p[a][0] + Math.cos(luar * D), p[a][1] + Math.sin(luar * D)]
          maju(x, luar, 1)
        }
      })
      return
    }
    const anak = [...butir[i].anak.slice(-1), ...butir[i].anak.slice(0, -1)]
    const lurus = s.tetangga[i].some((x) => x.orde === 3) || s.tetangga[i].filter((x) => x.orde === 2).length > 1
    if (butir[i].induk < 0) return anak.forEach((a, k) => pasang(a, sudut + [0, 120, -120, 180][k], k === 1 ? -belok : belok))
    const kipas = lurus ? [0] : anak.length > 2 ? [0, 90, -90] : [-60 * belok, 60 * belok]
    anak.forEach((a, k) => {
      const kk = butir[a].cis ? 1 - k : k
      pasang(a, sudut + kipas[kk], (kipas[kk] || belok) < 0 ? -1 : 1)
    })
  }
  maju(0, s.cincin.some((c) => c.includes(0)) ? 90 : 30, 1)
  return p
}

// ---------------------------------------------------------------- Nama
const DEPAN = ['', 'met', 'et', 'prop', 'but', 'pent', 'heks', 'hept', 'okt', 'non', 'dek']
const BANYAK = ['', '', 'di', 'tri', 'tetra', 'penta']
export const awalan = (n: number) => DEPAN[n]
type Rantai = { jalur: number[]; rangkap: number; orde: number; cabang: { no: number; n: number }[] }
const bandingkan = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i]
  return a.length - b.length
}
/** Semua jalan dari satu ujung ke ujung lain di kerangka karbon. */
function semuaJalur(s: Struktur) {
  const hasil: number[][] = []
  const jalan = (jalur: number[]) => {
    const i = jalur.at(-1)!
    const lagi = s.tetangga[i].filter((x) => s.u[x.ke] === 'C' && !jalur.includes(x.ke))
    if (!lagi.length) hasil.push(jalur)
    for (const x of lagi) jalan([...jalur, x.ke])
  }
  for (let i = 0; i < s.utama; i++) if (s.u[i] === 'C' && s.tetangga[i].filter((x) => s.u[x.ke] === 'C').length < 2) jalan([i])
  return hasil
}
/** Rantai induk, nomor, dan cabang sebuah hidrokarbon terbuka dengan paling banyak satu ikatan rangkap. */
export function rantaiInduk(notasi: string): Rantai {
  const s = susun(notasi)
  const calon = semuaJalur(s).map((jalur): Rantai => {
    let [rangkap, orde] = [0, 1]
    const cabang: Rantai['cabang'] = []
    jalur.forEach((a, k) => {
      const x = s.tetangga[a].find((t) => t.ke === jalur[k + 1])
      if (x && x.orde > 1) [rangkap, orde] = [k + 1, x.orde]
      for (const t of s.tetangga[a]) if (!jalur.includes(t.ke)) cabang.push({ no: k + 1, n: panjangCabang(s, t.ke, a) })
    })
    return { jalur, rangkap, orde, cabang }
  })
  // Rantai yang memuat ikatan rangkap didahulukan, lalu yang terpanjang, yang cabangnya terbanyak, dan yang nomornya terkecil.
  const namaCabang = (r: Rantai) => [...r.cabang].sort((a, b) => abjad(a.n, b.n) || a.no - b.no).map((x) => x.no)
  return calon.sort(
    (a, b) =>
      +(b.orde > 1) - +(a.orde > 1) ||
      b.jalur.length - a.jalur.length ||
      b.cabang.length - a.cabang.length ||
      a.rangkap - b.rangkap ||
      bandingkan(a.cabang.map((x) => x.no), b.cabang.map((x) => x.no)) ||
      bandingkan(namaCabang(a), namaCabang(b)),
  )[0]
}
const panjangCabang = (s: Struktur, i: number, dari: number): number => 1 + s.tetangga[i].filter((x) => x.ke !== dari).reduce((n, x) => n + panjangCabang(s, x.ke, i), 0)
const abjad = (a: number, b: number) => DEPAN[a].localeCompare(DEPAN[b])
const AKHIR: Record<number, string> = { 1: 'ana', 2: 'ena', 3: 'una' }
/** Nama IUPAC hidrokarbon terbuka dengan cabang lurus, ditulis seperti di buku SMA: 4-metil-2-pentena. */
export function namaHidrokarbon(notasi: string): string {
  const r = rantaiInduk(notasi)
  const jenis = [...new Set(r.cabang.map((c) => c.n))].sort(abjad)
  const depan = jenis.map((n) => {
    const no = r.cabang.filter((c) => c.n === n).map((c) => c.no)
    return `${no.join(',')}-${BANYAK[no.length]}${DEPAN[n]}il`
  })
  const n = r.jalur.length
  const inti = (r.orde > 1 && n > 3 ? `${depan.length ? '-' : ''}${r.rangkap}-` : '') + DEPAN[n] + AKHIR[r.orde]
  return depan.join('-') + inti
}

/** Kedudukan tiap atom C: terikat pada berapa atom C lain. */
export const kedudukan = (s: Struktur, i: number) => s.tetangga[i].filter((x) => s.u[x.ke] === 'C').length
export const KEDUDUKAN = ['metana', 'primer', 'sekunder', 'tersier', 'kuartener'] as const

/** Atom C dengan empat gugus yang semuanya berbeda. */
export function pusatKiral(notasi: string): number[] {
  const s = susun(notasi)
  // Cincin ditelusuri sampai bertemu atom yang sudah dilewati, jadi dua arah di cincin yang tidak setangkup juga terbaca berbeda.
  const sidik = (i: number, lewat: number[]): string => `${s.u[i]}${s.h[i]?.length ?? 0}(${s.tetangga[i].filter((x) => !lewat.includes(x.ke)).map((x) => x.orde + sidik(x.ke, [...lewat, i])).sort().join()})`
  return Array.from({ length: s.utama }, (_, i) => i).filter((i) => s.u[i] === 'C' && s.tetangga[i].length + Math.min(1, s.h[i].length) === 4 && s.h[i].length < 2 && new Set(s.tetangga[i].map((x) => sidik(x.ke, [i]))).size === s.tetangga[i].length)
}

/** Alkana, alkena, atau alkuna lurus dengan ikatan rangkap di ujung. */
export const lurus = (n: number, orde: 1 | 2 | 3 = 1) => (orde === 1 || n < 2 ? 'C'.repeat(n) : `C${orde === 2 ? '=' : '#'}${'C'.repeat(n - 1)}`)
