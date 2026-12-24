import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu, tulis } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { U, gamma, jumlah, kinetik, tiba } from './hitung.ts'

const TEMPAT = [['peron', 'Dari peron'], ['kereta', 'Dari dalam kereta']] as const
const PINTU = {
  serentak: ['Lampu menyala', 'Cahaya menyebar', 'Hampir sampai', 'Kedua pintu terbuka'],
  beda: ['Lampu menyala', 'Cahaya menyebar', 'Pintu belakang terbuka', 'Pintu depan terbuka'],
} as const
const FUSI = ['Empat hidrogen', 'Saling mendekat', 'Menempel', 'Menjadi helium'] as const
const FISI = ['Neutron datang', 'Neutron ditangkap', 'Inti terbelah', 'Energi keluar'] as const

/** Laju dalam satuan c: 0,6c. */
export const kaliC = (b: number, n = 2) => (b === 1 ? 'c' : b === 0 ? 'diam' : `${tulis(b, n)}c`)
const beda = (a: Atur) => a.lihat === 'peron' && Number(a.v) > 0

export function nama(bagian: string, a: Atur): string {
  const dari = a.lihat === 'peron' ? 'Dilihat dari peron' : 'Dilihat dari dalam kereta'
  if (bagian === 'postulat') return `${a.kirim === 'bola' ? 'Bola' : 'Cahaya'}, ${dari.toLowerCase()}`
  if (bagian === 'serentak') return (beda(a) ? PINTU.beda : PINTU.serentak)[Math.round(Number(a.t))]
  if (bagian === 'kecepatan') return Number(a.u) === 1 ? 'Kereta dan cahayanya' : 'Kereta dan bolanya'
  if (bagian === 'energi') return a.lihat === 'laju' ? 'Elektron yang dipacu' : (a.lihat === 'fusi' ? FUSI : FISI)[Math.round(Number(a.t))]
  return dari
}

type GeserProps = { label: string; tampil: string; nilai: number; min?: number; maks: number; langkah: number; onUbah: (n: number) => void }
const Geser = ({ label, tampil, nilai, min = 0, maks, langkah, onUbah }: GeserProps) => (
  <label className="m-titik">
    <span>
      {label} {tampil}
    </span>
    <input type="range" min={min} max={maks} step={langkah} value={nilai} aria-valuetext={tampil} onChange={(e) => onUbah(e.target.valueAsNumber)} />
  </label>
)
const lempar = (u: number) => (u ? `${Math.abs(u)} m/s ke ${u > 0 ? 'depan' : 'belakang'}` : 'diam')
const menit = (g: number) => {
  const m = Math.round(g * 60)
  return `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} menit` : ''}`
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const [t, v] = [Number(atur.t), Number(atur.v)]
  const tempat = <Pilihan label="Tempat berdiri" nilai={atur.lihat as 'peron'} isi={TEMPAT} onUbah={(lihat) => onAtur({ lihat })} />
  const laju = (maks: number, langkah: number, label = 'Laju kereta') => <Geser label={label} tampil={kaliC(v)} nilai={v} maks={maks} langkah={langkah} onUbah={(n) => onAtur({ v: n })} />
  if (bagian === 'kerangka') {
    const u = Number(atur.bola)
    const dariPeron = atur.lihat === 'peron'
    return (
      <>
        <Geser label="Laju kereta" tampil={v ? `${v} m/s` : 'diam'} nilai={v} maks={20} langkah={5} onUbah={(n) => onAtur({ v: n })} />
        <Geser label="Lemparan bola" tampil={lempar(u)} nilai={u} min={-10} maks={10} langkah={5} onUbah={(n) => onAtur({ bola: n })} />
        {tempat}
        <Hitungan isi={[['Bola menurut kereta', `${tulis(u, 0)} m/s`], ['Bola menurut peron', `${tulis(u + v, 0)} m/s`], ['Yang kamu lihat', `${tulis(dariPeron ? u + v : u, 0)} m/s`]]} />
      </>
    )
  }
  if (bagian === 'postulat') {
    const bola = atur.kirim === 'bola'
    const ukur = (s: number) => (bola ? (atur.lihat === 'peron' ? jumlah(s * 0.3, v) : s * 0.3) : s)
    const isi = (s: number) => {
      const w = ukur(s)
      return `${kaliC(Math.abs(w))} ke ${w > 0 ? 'depan' : 'belakang'}`
    }
    return (
      <>
        <Pilihan label="Yang dikirim" nilai={atur.kirim as 'bola'} isi={[['bola', 'Bola'], ['cahaya', 'Cahaya']] as const} onUbah={(kirim) => onAtur({ kirim })} />
        {laju(0.6, 0.3)}
        {tempat}
        <Hitungan isi={[[`${bola ? 'Bola' : 'Cahaya'} depan`, isi(1)], [`${bola ? 'Bola' : 'Cahaya'} belakang`, isi(-1)]]} />
      </>
    )
  }
  if (bagian === 'serentak') {
    const d = tiba(atur.lihat === 'peron' ? v : 0)
    return (
      <>
        <Waktu label="Perjalanan cahaya" nilai={t} henti={beda(atur) ? PINTU.beda : PINTU.serentak} onUbah={(n) => onAtur({ t: n })} />
        {tempat}
        {laju(0.6, 0.3)}
        <Hitungan isi={[['Pintu belakang', `${tulis(d.belakang, 2)} satuan`], ['Pintu depan', `${tulis(d.depan, 2)} satuan`], ['Serentak?', d.belakang === d.depan ? 'ya' : 'tidak']]} />
      </>
    )
  }
  if (bagian === 'waktu') {
    const g = gamma(v)
    return (
      <>
        {laju(0.99, 0.01)}
        {tempat}
        <Hitungan isi={[['Faktor Lorentz', tulis(g, 2)], [atur.lihat === 'peron' ? '1 jam di kereta' : '1 jam di peron', `${menit(g)} menurutmu`]]} />
      </>
    )
  }
  if (bagian === 'panjang') {
    const p = `${tulis(100 / gamma(v), 0)} m`
    const dariPeron = atur.lihat === 'peron'
    return (
      <>
        {laju(0.99, 0.01)}
        {tempat}
        <Hitungan isi={[['Panjang kereta', dariPeron ? p : '100 m'], ['Panjang peron', dariPeron ? '100 m' : p], ['Faktor Lorentz', tulis(gamma(v), 2)]]} />
      </>
    )
  }
  if (bagian === 'kecepatan') {
    const u = Number(atur.u)
    const w = jumlah(u, v)
    return (
      <>
        {laju(0.9, 0.1)}
        <Geser label="Laju bola menurut kereta" tampil={u === 1 ? 'c, yaitu cahaya' : kaliC(u)} nilai={u} maks={1} langkah={0.1} onUbah={(n) => onAtur({ u: n })} />
        <Hitungan isi={[['Cara Galileo', kaliC(u + v)], ['Cara Einstein', kaliC(w, w > 0.99 ? 3 : 2)]]} />
      </>
    )
  }
  const lihat = atur.lihat as 'laju' | 'fusi' | 'fisi'
  return (
    <>
      <Pilihan label="Yang dilihat" nilai={lihat} isi={[['laju', 'Dorong elektron'], ['fusi', 'Fusi'], ['fisi', 'Fisi']] as const} onUbah={(l) => onAtur({ lihat: l, t: 0 })} />
      {lihat === 'laju' ? laju(0.99, 0.01, 'Laju elektron') : <Waktu key={lihat} label={lihat === 'fusi' ? 'Jalannya fusi' : 'Jalannya fisi'} nilai={t} henti={lihat === 'fusi' ? FUSI : FISI} onUbah={(n) => onAtur({ t: n })} />}
      {lihat === 'laju' ? (
        <Hitungan isi={[['Energi kinetik', `${tulis(kinetik(v), 2)} mc²`], ['Dalam MeV', tulis(kinetik(v) * 0.511, 2)], ['Energi total', `${tulis(gamma(v), 2)} mc²`]]} />
      ) : lihat === 'fusi' ? (
        <Hitungan isi={[['Massa awal', `${tulis(4 * U.hidrogen, 4)} u`], ['Massa akhir', t > 1.8 ? `${tulis(U.helium, 4)} u` : 'belum ada'], ['Energi keluar', t > 1.8 ? '26,7 MeV' : 'belum ada']]} />
      ) : (
        <Hitungan isi={[['Massa yang berubah', t > 1.9 ? 'sekitar 0,1%' : 'belum ada'], ['Energi keluar', t > 1.9 ? 'sekitar 200 MeV' : 'belum ada']]} />
      )}
    </>
  )
}
