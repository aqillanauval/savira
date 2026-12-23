/** Susunan domain elektron di sekitar atom pusat. Hanya hitungan dan data, jadi bisa diuji tanpa WebGL. */
export type Arah = [x: number, y: number, z: number]

const RAD = Math.PI / 180
/** Sudut antara dua arah, dalam derajat. */
export const sudut = (a: Arah, b: Arah) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / RAD
export const TETRAHEDRAL = Math.acos(-1 / 3) / RAD

export const DOMAIN = {
  2: { nama: 'Linear', sudut: '180°', hibrida: 'sp', orbital: ['s', 'p'] },
  3: { nama: 'Segitiga datar', sudut: '120°', hibrida: 'sp²', orbital: ['s', 'p', 'p'] },
  4: { nama: 'Tetrahedral', sudut: '109,5°', hibrida: 'sp³', orbital: ['s', 'p', 'p', 'p'] },
  5: { nama: 'Bipiramida segitiga', sudut: '90° dan 120°', hibrida: 'sp³d', orbital: ['s', 'p', 'p', 'p', 'd'] },
  6: { nama: 'Oktahedral', sudut: '90°', hibrida: 'sp³d²', orbital: ['s', 'p', 'p', 'p', 'd', 'd'] },
} as const
export type Banyak = keyof typeof DOMAIN

/** Keelektronegatifan menurut skala Pauling. */
export const EN = { H: 2.2, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, Xe: 2.6 }
export type Unsur = keyof typeof EN

export type Molekul = {
  rumus: string
  nama: string
  pusat: Unsur
  /** Atom di tiap domain ikatan. */
  tepi: Unsur[]
  /** Ikatan rangkap dua dihitung satu domain. */
  rangkap?: 2
  bebas: number
  bentuk: string
  /** Sudut terukur, atau sudut ideal bila susunannya simetris. */
  sudut: string
  polar: boolean
  /** Momen dipol terukur dalam debye. */
  dipol?: number
}
const m = (rumus: string, nama: string, pusat: Unsur, tepi: Unsur[], bebas: number, bentuk: string, sudutnya: string, polar: boolean, lain: Partial<Molekul> = {}): Molekul => ({ rumus, nama, pusat, tepi, bebas, bentuk, sudut: sudutnya, polar, ...lain })
const F = (n: number) => Array<Unsur>(n).fill('F')

export const MOLEKUL = {
  CO2: m('CO₂', 'Karbon dioksida', 'C', ['O', 'O'], 0, 'Linear', '180°', false, { rangkap: 2, dipol: 0 }),
  BF3: m('BF₃', 'Boron trifluorida', 'B', F(3), 0, 'Segitiga datar', '120°', false, { dipol: 0 }),
  SO2: m('SO₂', 'Sulfur dioksida', 'S', ['O', 'O'], 1, 'Bentuk V', 'sekitar 119°', true, { rangkap: 2, dipol: 1.63 }),
  CH4: m('CH₄', 'Metana', 'C', ['H', 'H', 'H', 'H'], 0, 'Tetrahedral', '109,5°', false, { dipol: 0 }),
  NH3: m('NH₃', 'Amonia', 'N', ['H', 'H', 'H'], 1, 'Piramida segitiga', 'sekitar 107°', true, { dipol: 1.48 }),
  H2O: m('H₂O', 'Air', 'O', ['H', 'H'], 2, 'Bentuk V', '104,5°', true, { dipol: 1.86 }),
  PCl5: m('PCl₅', 'Fosforus pentaklorida', 'P', ['Cl', 'Cl', 'Cl', 'Cl', 'Cl'], 0, 'Bipiramida segitiga', '90° dan 120°', false),
  SF4: m('SF₄', 'Sulfur tetrafluorida', 'S', F(4), 1, 'Jungkat-jungkit', 'sekitar 102° dan 173°', true, { dipol: 0.63 }),
  ClF3: m('ClF₃', 'Klorin trifluorida', 'Cl', F(3), 2, 'Bentuk T', '87,5°', true, { dipol: 0.6 }),
  XeF2: m('XeF₂', 'Xenon difluorida', 'Xe', F(2), 3, 'Linear', '180°', false),
  SF6: m('SF₆', 'Sulfur heksafluorida', 'S', F(6), 0, 'Oktahedral', '90°', false, { dipol: 0 }),
  BrF5: m('BrF₅', 'Bromin pentafluorida', 'Br', F(5), 1, 'Piramida segi empat', 'sekitar 85°', true),
  XeF4: m('XeF₄', 'Xenon tetrafluorida', 'Xe', F(4), 2, 'Segi empat datar', '90°', false),
  CHCl3: m('CHCl₃', 'Kloroform', 'C', ['Cl', 'Cl', 'Cl', 'H'], 0, 'Tetrahedral', 'mendekati 109,5°', true, { dipol: 1.04 }),
} as const satisfies Record<string, Molekul>
export type IdMolekul = keyof typeof MOLEKUL
export const molekul = (id: string): Molekul => MOLEKUL[id as IdMolekul] ?? MOLEKUL.H2O
export const banyakDomain = (x: Molekul) => (x.tepi.length + x.bebas) as Banyak
const kecil = (n: number) => (n > 1 ? '₀₁₂₃₄₅₆₇₈₉'[n] : '')
/** Notasi AXE, misalnya AX₂E₂ untuk air. */
export const tipe = (x: Molekul) => `AX${kecil(x.tepi.length)}${x.bebas ? `E${kecil(x.bebas)}` : ''}`
/** Molekul di bagian kepolaran: empat polar, empat nonpolar. */
export const PILIH_POLAR = ['H2O', 'CO2', 'NH3', 'BF3', 'CHCl3', 'CH4', 'SO2', 'SF6'] as const satisfies readonly IdMolekul[]
/** Contoh molekul untuk tiap pasangan banyaknya domain dan pasangan bebas. Kloroform tidak ikut, karena susunannya sama dengan metana. */
export const cariMolekul = (domain: number, bebas: number) => (Object.keys(MOLEKUL) as IdMolekul[]).find((id) => id !== 'CHCl3' && banyakDomain(MOLEKUL[id]) === domain && MOLEKUL[id].bebas === bebas)

const datar = (derajat: number, y = 0): Arah => {
  const s = Math.sqrt(1 - y * y)
  return [Math.sin(derajat * RAD) * s, y, Math.cos(derajat * RAD) * s]
}
/** Tiga ikatan yang mengitari sumbu tegak, dengan sudut `a` antara dua ikatan. */
const payung = (a: number): Arah[] => {
  const y = -Math.sqrt(1 - ((1 - Math.cos(a * RAD)) * 2) / 3)
  return [datar(90, y), datar(330, y), datar(210, y)]
}
/** Dua ikatan ke bawah di bidang layar, dengan sudut `a`. */
const vau = (a: number): Arah[] => [-1, 1].map((s) => [s * Math.sin((a / 2) * RAD), -Math.cos((a / 2) * RAD), 0])
/** Dua domain ke atas, satu di depan dan satu di belakang. */
const kelinci = (a: number): Arah[] => [1, -1].map((s) => [0, Math.cos((a / 2) * RAD), s * Math.sin((a / 2) * RAD)])

/**
 * Arah tiap domain: ikatan dulu, pasangan bebas di belakang. Pasangan bebas menghadap ke atas, kecuali di piramida segi empat.
 * `nyata`: sudutnya mengikuti pengukuran, bukan susunan ideal.
 */
export function arahDomain(domain: number, bebas: number, nyata = true): Arah[] {
  const a = (terukur: number, ideal: number) => (nyata ? terukur : ideal)
  switch (`${domain}-${bebas}`) {
    case '2-0':
      return [[-1, 0, 0], [1, 0, 0]]
    case '3-0':
      return [...vau(120), [0, 1, 0]]
    case '3-1':
      return [...vau(a(119, 120)), [0, 1, 0]]
    case '4-0':
      return [...payung(TETRAHEDRAL), [0, 1, 0]]
    case '4-1':
      return [...payung(a(107, TETRAHEDRAL)), [0, 1, 0]]
    case '4-2':
      return [...vau(a(104.5, TETRAHEDRAL)), ...kelinci(a(115, TETRAHEDRAL))]
    case '5-0':
      return [datar(90), datar(210), datar(330), [0, 1, 0], [0, -1, 0]]
    case '5-1': {
      const [e, t] = [a(101.6, 120), a(173.1, 180)]
      return [...vau(t), ...kelinci(e).map(([x, y, z]): Arah => [x, -y, z]), [0, 1, 0]]
    }
    case '5-2':
      return [...vau(a(175, 180)), [0, -1, 0], ...kelinci(120)]
    case '5-3':
      return [[-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, -0.5, 0.75 ** 0.5], [0, -0.5, -(0.75 ** 0.5)]]
    case '6-0':
      return [datar(90), datar(270), datar(0), datar(180), [0, 1, 0], [0, -1, 0]]
    case '6-1': {
      const y = Math.cos(a(84.8, 90) * RAD)
      return [datar(90, y), datar(270, y), datar(0, y), datar(180, y), [0, 1, 0], [0, -1, 0]]
    }
    case '6-2':
      return [datar(90), datar(270), datar(0), datar(180), [0, 1, 0], [0, -1, 0]]
  }
  throw new Error(`Tidak ada susunan ${domain} domain dengan ${bebas} pasangan bebas`)
}

/** Putaran awal model, dalam radian. Dipilih supaya tidak ada atom atau pasangan bebas yang tersembunyi di balik atom pusat. */
export type Pandang = [x: number, y: number]
const PANDANG: Partial<Record<IdMolekul, Pandang>> = {
  H2O: [0.08, 0.7],
  SF4: [0.08, 0.7],
  ClF3: [0.08, 0.7],
  XeF2: [0.08, 0.7],
  PCl5: [0.5, 0.08],
  SF6: [0.44, 0.74],
  BrF5: [0.44, 0.74],
  XeF4: [0.44, 0.74],
}
export const pandang = (id: IdMolekul): Pandang => PANDANG[id] ?? [0.3, 0.5]
/** Arah ke kamera, dilihat dari model yang diputar `x` dan `y` radian. */
export const keKamera = ([x, y]: Pandang): Arah => [-Math.cos(x) * Math.sin(y), Math.sin(x), Math.cos(x) * Math.cos(y)]
/** Seberapa jelas busur antara dua arah terlihat dari `kamera`: bidangnya terbuka, dan sebisa mungkin di depan atom pusat. */
export const jelas = ([a, b, c]: Arah, [d, e, f]: Arah, [x, y, z]: Arah) =>
  Math.abs((b * f - c * e) * x + (c * d - a * f) * y + (a * e - b * d) * z) + 0.3 * ((a + d) * x + (b + e) * y + (c + f) * z)
/** Pasangan ikatan yang membentuk tiap sudut di `x.sudut`, dipilih yang busurnya paling jelas dari `kamera`. */
export function sudutUtama(x: Molekul, kamera: Arah): { teks: string; i: number; j: number }[] {
  const arah = arahDomain(banyakDomain(x), x.bebas).slice(0, x.tepi.length)
  return [...x.sudut.matchAll(/([\d,]+)°/g)].map(([teks, angka]) => {
    const calon = arah.flatMap((a, j) => arah.slice(0, j).map((b, i) => ({ i, j, beda: Math.abs(sudut(a, b) - Number(angka.replace(',', '.'))), nilai: jelas(a, b, kamera) })))
    const { i, j } = calon.filter((c) => c.beda <= 0.6).reduce((p, q) => (q.nilai > p.nilai ? q : p))
    return { teks, i, j }
  })
}

/** Seberapa kuat pasangan bebas mendorong dibandingkan pasangan ikatan. Dengan angka ini, sudut NH3 dan H2O keduanya cocok dengan pengukuran. */
export const KUAT = 1.245
/**
 * Satu langkah saling menolak di permukaan bola, seperti muatan sejenis. Mengubah `p` di tempatnya.
 * Mengembalikan gerak terbesar, untuk tahu kapan semuanya sudah tenang. `pegang`: yang sedang dipegang siswa tidak ikut terdorong.
 */
export function tolak(p: Arah[], bobot: number[], langkah = 0.05, pegang = -1): number {
  let terjauh = 0
  const gaya = p.map((a, i): Arah => {
    const g: Arah = [0, 0, 0]
    p.forEach((b, j) => {
      if (i === j) return
      const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
      const f = (bobot[i] * bobot[j]) / Math.max(0.02, Math.hypot(d[0], d[1], d[2])) ** 3
      for (let k = 0; k < 3; k++) g[k] += d[k] * f
    })
    return g
  })
  p.forEach((a, i) => {
    if (i === pegang) return
    const g = gaya[i]
    // Hanya bagian yang menyinggung bolanya: domain tidak bisa menjauh dari atom pusat.
    const luar = g[0] * a[0] + g[1] * a[1] + g[2] * a[2]
    for (let k = 0; k < 3; k++) g[k] -= luar * a[k]
    const kuat = Math.hypot(g[0], g[1], g[2])
    const jauh = Math.min(kuat * langkah, 0.12)
    if (kuat > 1e-9) for (let k = 0; k < 3; k++) a[k] += (g[k] / kuat) * jauh
    const n = Math.hypot(a[0], a[1], a[2])
    for (let k = 0; k < 3; k++) a[k] /= n
    terjauh = Math.max(terjauh, jauh)
  })
  return terjauh
}
/** Susunan akhir setelah semuanya saling menolak. */
export function tenang(awal: Arah[], bobot: number[], n = 900): Arah[] {
  const p = awal.map((a): Arah => [...a])
  for (let i = 0; i < n && tolak(p, bobot) > 1e-6; i++);
  return p
}
/** Empat domain dengan `bebas` pasangan bebas yang mendorong `kuat` kali pasangan ikatan. */
export function empatDomain(bebas: number, kuat: number): Arah[] {
  return tenang(arahDomain(4, bebas, false), [0, 1, 2, 3].map((i) => (i >= 4 - bebas ? kuat : 1)))
}
/** Kekuatan dorong untuk letak penggeser: 0 sama kuat, 1 seperti kenyataan, 2 dua kali lipat. */
export const dorongan = (t: number) => (t <= 1 ? 1 + t * (KUAT - 1) : KUAT + (t - 1) * (2 - KUAT))
export const sudutEmpat = (bebas: number, kuat: number) => {
  const p = empatDomain(bebas, kuat)
  return sudut(p[0], p[1])
}

/** Jumlah semua tarikan ikatan: tiap ikatan menarik elektron ke atom yang keelektronegatifannya lebih besar. Mendekati nol berarti nonpolar. */
export function jumlahTarikan(x: Molekul): Arah {
  const arah = arahDomain(banyakDomain(x), x.bebas)
  return x.tepi.reduce<Arah>((s, t, i) => {
    const beda = EN[t] - EN[x.pusat]
    return [s[0] + arah[i][0] * beda, s[1] + arah[i][1] * beda, s[2] + arah[i][2] * beda]
  }, [0, 0, 0])
}

/** Atom yang mengikat hidrogen di bagian pasangan bebas. `sela`: banyaknya elektron yang masih sendirian, jadi sebanyak itulah hidrogen yang diikat. */
export const PENGIKAT = {
  C: { nama: 'Karbon', valensi: 4, sela: 4, jadi: 'CH₄', sebut: 'metana' },
  N: { nama: 'Nitrogen', valensi: 5, sela: 3, jadi: 'NH₃', sebut: 'amonia' },
  O: { nama: 'Oksigen', valensi: 6, sela: 2, jadi: 'H₂O', sebut: 'air' },
  F: { nama: 'Fluorin', valensi: 7, sela: 1, jadi: 'HF', sebut: 'hidrogen fluorida' },
} as const
export type Pengikat = keyof typeof PENGIKAT
export const pasanganBebas = (valensi: number, dipakai: number) => (valensi - dipakai) / 2
