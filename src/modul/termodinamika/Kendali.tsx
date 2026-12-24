import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu, tulis } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { GAS, carnot, energiKinetik, otto, proses, siklus, tekanan, vrms, type Gas, type Mesin, type Proses } from './hitung.ts'

const USAHA = ['Volume awal', 'Setengah jalan', 'Volume akhir'] as const
const PROSES = ['Keadaan awal', 'Setengah jalan', 'Keadaan akhir'] as const
const OTTO = ['Campuran siap', 'Kompresi selesai', 'Bahan bakar terbakar', 'Langkah kerja selesai', 'Kembali ke awal'] as const
const CARNOT = ['Gas panas dan sempit', 'Kalor sudah masuk', 'Memuai sampai dingin', 'Kalor sudah dibuang', 'Kembali ke awal'] as const
const CAMPUR = ['Sekat tertutup', 'Sekat dibuka', 'Partikel menyebar', 'Suhunya merata'] as const
const KULKAS = ['Evaporator', 'Kompresor', 'Kondensor', 'Katup ekspansi'] as const
export const NAMA_PROSES: Record<Proses, string> = { isobar: 'Isobarik', isokhor: 'Isokhorik', isoterm: 'Isotermal', adiabat: 'Adiabatik' }

const kini = (henti: readonly string[], t: unknown) => henti[Math.min(henti.length - 1, Math.round(Number(t)))]

export function nama(bagian: string, a: Atur): string {
  if (bagian === 'gas') return Number(a.T) > 480 ? 'Gas panas' : Number(a.T) < 240 ? 'Gas dingin' : Number(a.V) < 2.6 ? 'Gas termampat' : 'Gas di dalam silinder'
  if (bagian === 'kinetik') return `Partikel ${GAS[a.gas as Gas].nama.toLowerCase()}`
  if (bagian === 'usaha') return a.arah === 'muai' ? kini(USAHA, a.t) : `Dimampatkan: ${kini(USAHA, a.t).toLowerCase()}`
  if (bagian === 'pertama') {
    const u = Number(a.Q) - Number(a.W)
    return u > 0 ? 'Energi dalam bertambah' : u < 0 ? 'Energi dalam berkurang' : 'Energi dalam tetap'
  }
  if (bagian === 'proses') return `${NAMA_PROSES[a.p as Proses]}: ${kini(PROSES, a.t).toLowerCase()}`
  if (bagian === 'mesin') return kini(a.m === 'otto' ? OTTO : CARNOT, a.t)
  return kini(a.lihat === 'kulkas' ? KULKAS : CAMPUR, a.t)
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
const bertanda = (x: number) => (Math.round(x) > 0 ? '+' : '') + tulis(x, 0)

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const geser = (n: number) => onAtur({ t: n })
  if (bagian === 'gas') {
    const [T, V, n] = [Number(atur.T), Number(atur.V), Number(atur.n)]
    return (
      <>
        <Geser label="Suhu" nilai={T} min={150} maks={600} langkah={10} satuan="K" onUbah={(x) => onAtur({ T: x })} />
        <Geser label="Volume" nilai={V} min={2} maks={6} langkah={0.1} satuan="liter" onUbah={(x) => onAtur({ V: x })} />
        <Pilihan label="Jumlah gas" nilai={String(n) as '1'} isi={[['0.5', '0,5 mol'], ['1', '1 mol'], ['2', '2 mol']] as const} onUbah={(x) => onAtur({ n: Number(x) })} />
        <Hitungan isi={[['Tekanan', `${tulis(tekanan(n, T, V), 0)} kPa`], ['Dalam Celsius', `${tulis(T - 273, 0)} °C`], ['P V : n T', '8,31']]} />
      </>
    )
  }
  if (bagian === 'kinetik') {
    const T = Number(atur.T)
    const gas = atur.gas as Gas
    return (
      <>
        <Geser label="Suhu" nilai={T} min={100} maks={600} langkah={10} satuan="K" onUbah={(x) => onAtur({ T: x })} />
        <Pilihan label="Jenis gas" nilai={gas} isi={(Object.keys(GAS) as Gas[]).map((g) => [g, g === 'co2' ? 'CO₂' : GAS[g].nama] as const)} onUbah={(g) => onAtur({ gas: g })} />
        <Hitungan isi={[['Laju efektif', `${tulis(vrms(T, GAS[gas].M), 0)} m/s`], ['Energi rata-rata', `${tulis(energiKinetik(T) * 1e21, 2)} × 10⁻²¹ J`]]} />
      </>
    )
  }
  if (bagian === 'usaha') {
    const P = atur.tekan === 'tinggi' ? 200 : 100
    const muai = atur.arah === 'muai'
    const dV = (muai ? 1 : -1) * t
    return (
      <>
        <Waktu label="Jalannya proses" nilai={t} henti={USAHA} onUbah={geser} />
        <Pilihan label="Arahnya" nilai={atur.arah as 'muai'} isi={[['muai', 'Memuai'], ['mampat', 'Dimampatkan']] as const} onUbah={(arah) => onAtur({ arah, t: 0 })} />
        <Pilihan label="Beban di atas piston" nilai={atur.tekan as 'rendah'} isi={[['rendah', 'Beban ringan'], ['tinggi', 'Beban berat']] as const} onUbah={(tekan) => onAtur({ tekan })} />
        <Hitungan isi={[['Tekanan', `${P} kPa`], ['Perubahan volume', `${tulis(dV)} L`], ['Usaha gas', `${tulis(P * dV, 0)} J`]]} />
      </>
    )
  }
  if (bagian === 'pertama') {
    const [Q, W] = [Number(atur.Q), Number(atur.W)]
    const kata = (x: number, masuk: string, keluar: string) => (x > 0 ? masuk : x < 0 ? keluar : 'tidak ada')
    return (
      <>
        <Geser label="Kalor (Q)" nilai={Q * 100} min={-300} maks={400} langkah={100} satuan="J" onUbah={(x) => onAtur({ Q: x / 100 })} />
        <Geser label="Usaha gas (W)" nilai={W * 100} min={-300} maks={400} langkah={100} satuan="J" onUbah={(x) => onAtur({ W: x / 100 })} />
        <Hitungan isi={[['Kalor', kata(Q, 'masuk', 'keluar')], ['Usaha', kata(W, 'gas mendorong', 'gas didorong')], ['ΔU = Q − W', `${bertanda((Q - W) * 100)} J`]]} />
      </>
    )
  }
  if (bagian === 'proses') {
    const p = atur.p as Proses
    const k = proses(p, t / 2)
    return (
      <>
        <Waktu label="Jalannya proses" nilai={t} henti={PROSES} onUbah={geser} />
        <Pilihan label="Prosesnya" nilai={p} isi={(Object.keys(NAMA_PROSES) as Proses[]).map((x) => [x, NAMA_PROSES[x]] as const)} onUbah={(x) => onAtur({ p: x, t: 0 })} />
        <Hitungan isi={[['Tekanan', `${tulis(k.P, 0)} kPa`], ['Volume', `${tulis(k.V)} L`], ['Suhu', `${tulis(k.T, 0)} K`], ['Kalor Q', `${tulis(k.Q, 0)} J`], ['Usaha W', `${tulis(k.W, 0)} J`], ['ΔU', `${tulis(k.dU, 0)} J`]]} />
      </>
    )
  }
  if (bagian === 'mesin') {
    const m = atur.m as Mesin
    const k = siklus(m, Math.min(t, 3.999))
    return (
      <>
        <Waktu label="Tahap siklus" nilai={t} henti={m === 'otto' ? OTTO : CARNOT} onUbah={geser} />
        <Pilihan label="Mesinnya" nilai={m} isi={[['otto', 'Mesin bensin'], ['carnot', 'Mesin Carnot']] as const} onUbah={(x) => onAtur({ m: x, t: 0 })} />
        <Hitungan isi={[['Suhu gas', `${tulis(k.T, 0)} K`], ['Tekanan', `${tulis(k.P, 0)} kPa`], ['Efisiensi model ini', `${tulis((m === 'otto' ? otto(4) : carnot(300, 600)) * 100, 0)}%`]]} />
      </>
    )
  }
  const kulkas = atur.lihat === 'kulkas'
  const i = Math.round(t)
  return (
    <>
      <Pilihan label="Yang dilihat" nilai={atur.lihat as 'campur'} isi={[['campur', 'Dua ruang gas'], ['kulkas', 'Isi kulkas']] as const} onUbah={(lihat) => onAtur({ lihat, t: 0 })} />
      <Waktu label={kulkas ? 'Bagian kulkas' : 'Tahap pencampuran'} nilai={t} henti={kulkas ? KULKAS : CAMPUR} onUbah={geser} />
      {kulkas ? (
        <Hitungan isi={[['Refrigeran', ['menguap', 'dimampatkan', 'mengembun', 'memuai'][i]], ['Suhunya', ['sangat dingin', 'menjadi panas', 'masih hangat', 'dingin lagi'][i]], ['Energi', ['kalor masuk', 'listrik masuk', 'kalor keluar', 'tidak ada'][i]]]} />
      ) : (
        <Hitungan isi={[['Partikel', t < 0.9 ? 'terpisah' : t < 2.6 ? 'menyebar' : 'merata'], ['Energi total', 'tetap'], ['Entropi', t < 0.9 ? 'rendah' : t < 2.6 ? 'bertambah' : 'paling tinggi']]} />
      )}
    </>
  )
}
