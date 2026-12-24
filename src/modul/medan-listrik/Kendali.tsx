import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu, tulis } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { BAHAN, coulomb, energiKapasitor, fluksTertutup, kapasitas, medanSusun, type Bahan, type Susun } from './hitung.ts'

const GOSOK = ['Masih netral', 'Digosok', 'Dipisahkan', 'Menempel di dinding'] as const
const INDUKSI = ['Bola netral', 'Batang didekatkan', 'Dihubungkan ke tanah', 'Bola bermuatan positif'] as const
const JATUH = ['Baru dilepas', 'Di tengah jalan', 'Sudah tiba'] as const
const PETIR = ['Muatan awan terpisah', 'Lidah petir turun', 'Sambutan dari bawah', 'Sambaran balik'] as const
export const NAMA_SUSUN: Record<Susun, string> = { satu: 'Satu muatan', dipol: 'Berlawanan', sejenis: 'Sejenis', keping: 'Dua keping' }
export const NAMA_SASARAN = { pohon: 'Pohon', rumah: 'Rumah berpenangkal', mobil: 'Mobil' } as const
const LERENG = { plus: 'Muatan positif', minus: 'Muatan negatif', dipol: 'Dipol', keping: 'Dua keping' } as const

const kini = (henti: readonly string[], t: unknown) => henti[Math.min(henti.length - 1, Math.round(Number(t)))]
export const bertanda = (x: number, n = 0) => (x > 0 ? '+' : '') + tulis(x, n)

export function nama(bagian: string, a: Atur): string {
  if (bagian === 'muatan') return kini(a.lihat === 'induksi' ? INDUKSI : GOSOK, a.t)
  if (bagian === 'coulomb') {
    const k = Number(a.q1) * Number(a.q2)
    return k > 0 ? 'Tolak-menolak' : k < 0 ? 'Tarik-menarik' : 'Tidak ada gaya'
  }
  if (bagian === 'medan') return `Medan ${NAMA_SUSUN[a.susun as Susun].toLowerCase()}`
  if (bagian === 'gauss') return a.letak === 'luar' ? 'Muatan di luar permukaan' : `Muatan ${bertanda(Number(a.q))} nC di dalam`
  if (bagian === 'potensial') return `${LERENG[a.susun as 'plus']}: ${kini(JATUH, a.t).toLowerCase()}`
  if (bagian === 'kapasitor') return a.k === 'udara' ? 'Kapasitor udara' : `Kapasitor berisi ${BAHAN[a.k as Bahan].nama.toLowerCase()}`
  return kini(PETIR, a.t)
}

type GeserProps = { label: string; nilai: number; min: number; maks: number; langkah: number; satuan: string; onUbah: (n: number) => void }
const Geser = ({ label, nilai, min, maks, langkah, satuan, onUbah }: GeserProps) => (
  <label className="m-titik">
    <span>
      {label} {tulis(nilai)} {satuan}
    </span>
    <input type="range" min={min} max={maks} step={langkah} value={nilai} aria-valuetext={`${tulis(nilai)} ${satuan}`} onChange={(e) => onUbah(e.target.valueAsNumber)} />
  </label>
)
/** Arah mata angin sederhana untuk panah medan. */
function arah(x: number, y: number) {
  const mendatar = Math.abs(x) > Math.hypot(x, y) * 0.38 ? (x > 0 ? 'kanan' : 'kiri') : ''
  const tegak = Math.abs(y) > Math.hypot(x, y) * 0.38 ? (y > 0 ? 'atas' : 'bawah') : ''
  return [mendatar, tegak].filter(Boolean).join(' ')
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const geser = (n: number) => onAtur({ t: n })
  if (bagian === 'muatan') {
    const induksi = atur.lihat === 'induksi'
    const pindah = Math.round(8 * Math.min(1, Math.max(0, t - (induksi ? 1 : 0.15))))
    return (
      <>
        <Waktu key={String(atur.lihat)} label={induksi ? 'Tahap induksi' : 'Tahap menggosok'} nilai={t} henti={induksi ? INDUKSI : GOSOK} onUbah={geser} />
        <Pilihan label="Percobaan" nilai={atur.lihat as 'gosok'} isi={[['gosok', 'Digosok'], ['induksi', 'Tanpa disentuh']] as const} onUbah={(lihat) => onAtur({ lihat, t: 0 })} />
        {induksi ? (
          <Hitungan isi={[['Bola logam', `${bertanda(pindah)} e`], ['Tanah', `${bertanda(-pindah)} e`], ['Jumlahnya', '0']]} />
        ) : (
          <Hitungan isi={[['Rambut', `${bertanda(pindah)} e`], ['Balon', `${bertanda(-pindah)} e`], ['Jumlahnya', '0']]} />
        )}
      </>
    )
  }
  if (bagian === 'coulomb') {
    const [q1, q2, r] = [Number(atur.q1), Number(atur.q2), Number(atur.r)]
    const F = coulomb(q1 * 1e-6, q2 * 1e-6, r / 100)
    return (
      <>
        <Geser label="Jarak" nilai={r} min={10} maks={60} langkah={1} satuan="cm" onUbah={(x) => onAtur({ r: x })} />
        <Geser label="Muatan kiri" nilai={q1} min={-4} maks={4} langkah={1} satuan="µC" onUbah={(x) => onAtur({ q1: x })} />
        <Geser label="Muatan kanan" nilai={q2} min={-4} maks={4} langkah={1} satuan="µC" onUbah={(x) => onAtur({ q2: x })} />
        <Hitungan isi={[['Gaya pada tiap bola', `${tulis(Math.abs(F), 2)} N`], ['Sifatnya', F > 0 ? 'menolak' : F < 0 ? 'menarik' : 'tidak ada']]} />
      </>
    )
  }
  if (bagian === 'medan') {
    const [x, y] = [Number(atur.x), Number(atur.y)]
    const [ex, ey] = medanSusun(atur.susun as Susun, x, y)
    const E = Math.hypot(ex, ey)
    return (
      <>
        <Pilihan label="Susunan muatan" nilai={atur.susun as Susun} isi={Object.entries(NAMA_SUSUN) as [Susun, string][]} onUbah={(susun) => onAtur({ susun })} />
        <Geser label="Muatan uji, kiri ke kanan" nilai={x} min={-15} maks={15} langkah={1} satuan="cm" onUbah={(n) => onAtur({ x: n })} />
        <Geser label="Muatan uji, bawah ke atas" nilai={y} min={-10} maks={10} langkah={1} satuan="cm" onUbah={(n) => onAtur({ y: n })} />
        <Hitungan isi={[['Kuat medan', `${tulis(E, 0)} N/C`], ['Arahnya', E < 1 ? 'tidak ada' : `ke ${arah(ex, ey)}`]]} />
      </>
    )
  }
  if (bagian === 'gauss') {
    const q = Number(atur.q)
    const luar = atur.letak === 'luar'
    return (
      <>
        <Pilihan label="Letak muatan" nilai={atur.letak as 'dalam'} isi={[['dalam', 'Di dalam'], ['luar', 'Di luar']] as const} onUbah={(letak) => onAtur({ letak })} />
        <Geser label="Muatan" nilai={q} min={-3} maks={3} langkah={1} satuan="nC" onUbah={(x) => onAtur({ q: x })} />
        <Geser label="Jari-jari permukaan" nilai={Number(atur.R)} min={1} maks={2.4} langkah={0.1} satuan="dm" onUbah={(x) => onAtur({ R: x })} />
        <Hitungan isi={[['Muatan di dalam', `${bertanda(luar ? 0 : q)} nC`], ['Fluks total', `${bertanda(luar ? 0 : Math.round(fluksTertutup(q * 1e-9)))} N m²/C`]]} />
      </>
    )
  }
  if (bagian === 'potensial') {
    const plus = atur.uji === 'plus'
    // Muatan positif turun ke potensial rendah, muatan negatif naik ke potensial tinggi.
    return (
      <>
        <Waktu key={`${String(atur.susun)}${String(atur.uji)}`} label="Gerak muatan uji" nilai={t} henti={JATUH} onUbah={geser} />
        <Pilihan label="Sumber medannya" nilai={atur.susun as 'plus'} isi={Object.entries(LERENG) as ['plus', string][]} onUbah={(susun) => onAtur({ susun, t: 0 })} />
        <Pilihan label="Muatan uji" nilai={atur.uji as 'plus'} isi={[['plus', 'Uji positif'], ['minus', 'Uji negatif']] as const} onUbah={(uji) => onAtur({ uji, t: 0 })} />
        <Hitungan isi={[['Potensial', t < 0.1 ? (plus ? 'tinggi' : 'rendah') : plus ? 'turun' : 'naik'], ['Energi potensial', t < 0.1 ? 'paling besar' : 'berkurang'], ['Energi gerak', t < 0.1 ? 'nol' : 'bertambah']]} />
      </>
    )
  }
  if (bagian === 'kapasitor') {
    const [A, d, V] = [Number(atur.A), Number(atur.d), Number(atur.V)]
    const k = atur.k as Bahan
    const C = kapasitas(A / 1e4, d / 1000, BAHAN[k].kappa)
    return (
      <>
        <Geser label="Luas keping" nilai={A} min={100} maks={400} langkah={50} satuan="cm²" onUbah={(x) => onAtur({ A: x })} />
        <Geser label="Jarak keping" nilai={d} min={1} maks={4} langkah={0.5} satuan="mm" onUbah={(x) => onAtur({ d: x })} />
        <Geser label="Tegangan" nilai={V} min={0} maks={400} langkah={50} satuan="V" onUbah={(x) => onAtur({ V: x })} />
        <Pilihan label="Bahan di antara keping" nilai={k} isi={(Object.keys(BAHAN) as Bahan[]).map((b) => [b, BAHAN[b].nama] as const)} onUbah={(b) => onAtur({ k: b })} />
        <Hitungan isi={[['Kapasitas', `${tulis(C * 1e12, 0)} pF`], ['Muatan', `${tulis(C * V * 1e9)} nC`], ['Energi', `${tulis(energiKapasitor(C, V) * 1e6)} µJ`]]} />
      </>
    )
  }
  const sasaran = atur.sasaran as keyof typeof NAMA_SASARAN
  return (
    <>
      <Waktu key={sasaran} label="Jalannya petir" nilai={t} henti={PETIR} onUbah={geser} />
      <Pilihan label="Yang tersambar" nilai={sasaran} isi={[['pohon', 'Pohon'], ['rumah', 'Rumah'], ['mobil', 'Mobil']] as const} onUbah={(s) => onAtur({ sasaran: s, t: 0 })} />
      <Hitungan isi={[['Arus lewat', t < 2.6 ? 'belum mengalir' : { pohon: 'batang pohon', rumah: 'kabel penangkal', mobil: 'bodi mobil' }[sasaran]], ['Penghuninya', { pohon: 'jangan berteduh', rumah: 'terlindungi', mobil: 'terlindungi' }[sasaran]]]} />
    </>
  )
}
