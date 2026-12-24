import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu, tulis } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { BAHAN, SPEKTRUM, foton, frekuensi, lambda, lewatTiga, malus, mengion, sebar, waktuGema, type Bahan } from './hitung.ts'

const JENIS = SPEKTRUM.map((p) => p.nama)
const SIARAN = ['Suara penyiar', 'Gelombang pembawa', 'Suara ditumpangkan', 'Diterima radio'] as const
const RADAR = ['Radar siap', 'Pulsa dikirim', 'Pulsa memantul', 'Gema kembali'] as const
const GERAK = { diam: 'Diam', tetap: 'Laju tetap', getar: 'Bergetar' } as const
const LINDUNG = { tanpa: 'Tanpa pelindung', kain: 'Kain', timbal: 'Timbal' } as const

const PANGKAT = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** Angka baku: 3 × 10⁸. */
export function baku(x: number, n = 1) {
  const e = Math.floor(Math.log10(x) + 1e-9)
  return `${tulis(x / 10 ** e, n)} × 10${e < 0 ? '⁻' : ''}${[...String(Math.abs(e))].map((c) => PANGKAT[Number(c)]).join('')}`
}
const satuan = (x: number, isi: readonly (readonly [number, string])[], n = 1) => {
  const [k, nama] = isi.find(([k]) => x >= k * 0.9995) ?? isi[isi.length - 1]
  return `${tulis(x / k, n)} ${nama}`
}
export const panjang = (lam: number) => satuan(lam, [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-10, 'nm'], [1e-12, 'pm']].map(([k, s]) => [s === 'nm' ? 1e-9 : Number(k), String(s)] as const))
export const getaran = (f: number) => (f < 1e15 ? satuan(f, [[1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']]) : `${baku(f, 0)} Hz`)
export const energiFoton = (lam: number) => {
  const E = foton(lam)
  return E < 0.01 ? `${baku(E, 0)} eV` : satuan(E, [[1e6, 'MeV'], [1e3, 'keV'], [1, 'eV'], [1, 'eV']], E < 1 ? 2 : 1)
}

export function nama(bagian: string, a: Atur): string {
  const t = Number(a.t)
  if (bagian === 'lahir') return { diam: 'Muatan diam', tetap: 'Muatan berlaju tetap', getar: 'Muatan bergetar' }[a.gerak as keyof typeof GERAK]
  if (bagian === 'bentuk') return `${{ dua: 'Kedua medan', E: 'Medan listrik', B: 'Medan magnet' }[a.lihat as 'dua']} di ${BAHAN[a.bahan as Bahan].nama.toLowerCase()}`
  if (bagian === 'spektrum') return JENIS[Math.round(t)]
  if (bagian === 'energi') return `Layar sejauh ${tulis(Number(a.r))} meter`
  if (bagian === 'polarisasi') return { satu: 'Satu filter', dua: `Dua filter, ${tulis(Number(a.sudut), 0)}°`, tiga: `Tiga filter, tengah ${tulis(Number(a.sudut), 0)}°` }[a.susun as 'satu']
  if (bagian === 'sinyal') return a.lihat === 'radar' ? RADAR[Math.round(t)] : `${String(a.lihat).toUpperCase()}: ${SIARAN[Math.round(t)].toLowerCase()}`
  return `${JENIS[Math.round(t)]}, ${LINDUNG[a.lindung as 'tanpa'].toLowerCase()}`
}

type GeserProps = { label: string; tampil: string; nilai: number; min: number; maks: number; langkah: number; onUbah: (n: number) => void }
const Geser = ({ label, tampil, nilai, min, maks, langkah, onUbah }: GeserProps) => (
  <label className="m-titik">
    <span>
      {label} {tampil}
    </span>
    <input type="range" min={min} max={maks} step={langkah} value={nilai} aria-valuetext={tampil} onChange={(e) => onUbah(e.target.valueAsNumber)} />
  </label>
)

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const geser = (n: number) => onAtur({ t: n })
  if (bagian === 'lahir') {
    const gerak = atur.gerak as keyof typeof GERAK
    const f = Number(atur.f)
    return (
      <>
        <Pilihan label="Gerak muatannya" nilai={gerak} isi={Object.entries(GERAK) as [keyof typeof GERAK, string][]} onUbah={(g) => onAtur({ gerak: g })} />
        <Geser label="Cepatnya getaran" tampil={`${tulis(f)} kali`} nilai={f} min={1} maks={3} langkah={0.5} onUbah={(n) => onAtur({ f: n })} />
        <Hitungan isi={[['Medan listrik', 'ada'], ['Medan magnet', gerak === 'diam' ? 'tidak ada' : 'ada'], ['Gelombang', gerak === 'getar' ? 'dipancarkan' : 'tidak ada']]} />
      </>
    )
  }
  if (bagian === 'bentuk') {
    const f = Number(atur.f)
    const bahan = atur.bahan as Bahan
    const n = BAHAN[bahan].n
    return (
      <>
        <Geser label="Frekuensi" tampil={`${tulis(f * 100, 0)} MHz`} nilai={f} min={1} maks={3} langkah={0.5} onUbah={(x) => onAtur({ f: x })} />
        <Pilihan label="Medan yang ditampilkan" nilai={atur.lihat as 'dua'} isi={[['dua', 'Keduanya'], ['E', 'Listrik'], ['B', 'Magnet']] as const} onUbah={(lihat) => onAtur({ lihat })} />
        <Pilihan label="Bahan di sisi kanan" nilai={bahan} isi={(Object.keys(BAHAN) as Bahan[]).map((b) => [b, BAHAN[b].nama] as const)} onUbah={(b) => onAtur({ bahan: b })} />
        <Hitungan isi={[['Panjang gelombang', `${tulis(lambda(f * 1e8, n), 2)} m`], ['Laju', `${tulis(3 / n, 2)} × 10⁸ m/s`], ['Frekuensi', `${tulis(f * 100, 0)} MHz`]]} />
      </>
    )
  }
  if (bagian === 'spektrum') {
    const p = SPEKTRUM[Math.round(t)]
    return (
      <>
        <Waktu label="Jenis gelombang, dari yang terpanjang" nilai={t} henti={JENIS} onUbah={geser} />
        <Hitungan isi={[['Panjang gelombang', panjang(p.contoh)], ['Frekuensi', getaran(frekuensi(p.contoh))], ['Energi satu foton', energiFoton(p.contoh)]]} />
      </>
    )
  }
  if (bagian === 'energi') {
    const [r, P] = [Number(atur.r), Number(atur.P)]
    return (
      <>
        <Geser label="Jarak layar" tampil={`${tulis(r)} m`} nilai={r} min={1} maks={3} langkah={0.5} onUbah={(x) => onAtur({ r: x })} />
        <Geser label="Daya sumber" tampil={`${tulis(P, 0)} W`} nilai={P} min={20} maks={100} langkah={20} onUbah={(x) => onAtur({ P: x })} />
        <Hitungan isi={[['Luas yang disinari', `${tulis(r * r, 2)} petak`], ['Intensitas', `${tulis(sebar(P, r), 2)} W/m²`], ['Dibanding di 1 m', r === 1 ? 'sama' : `${tulis(1 / (r * r), 2)} kali`]]} />
      </>
    )
  }
  if (bagian === 'polarisasi') {
    const susun = atur.susun as 'satu' | 'dua' | 'tiga'
    const sudut = Number(atur.sudut)
    const akhir = susun === 'satu' ? 0.5 : susun === 'dua' ? malus(sudut) / 2 : lewatTiga(sudut) / 2
    return (
      <>
        <Pilihan label="Banyak filter" nilai={susun} isi={[['satu', 'Satu filter'], ['dua', 'Dua filter'], ['tiga', 'Tiga filter']] as const} onUbah={(s) => onAtur({ susun: s })} />
        {susun !== 'satu' && <Geser label={susun === 'dua' ? 'Sudut filter kedua' : 'Sudut filter tengah'} tampil={`${tulis(sudut, 0)}°`} nilai={sudut} min={0} maks={90} langkah={5} onUbah={(x) => onAtur({ sudut: x })} />}
        <Hitungan
          isi={[
            ['Setelah filter 1', '50%'],
            ...(susun === 'satu' ? [] : [['Setelah filter 2', `${tulis(malus(sudut) * 50)}%`] as [string, string]]),
            ...(susun === 'tiga' ? [['Setelah filter 3', `${tulis(akhir * 100)}%`] as [string, string]] : []),
          ]}
        />
      </>
    )
  }
  if (bagian === 'sinyal') {
    const radar = atur.lihat === 'radar'
    const r = Number(atur.r)
    return (
      <>
        <Waktu key={radar ? 'radar' : 'siaran'} label={radar ? 'Perjalanan pulsa radar' : 'Perjalanan suara penyiar'} nilai={t} henti={radar ? RADAR : SIARAN} onUbah={geser} />
        <Pilihan label="Yang dikirim" nilai={atur.lihat as 'am'} isi={[['am', 'Siaran AM'], ['fm', 'Siaran FM'], ['radar', 'Radar']] as const} onUbah={(lihat) => onAtur({ lihat, t: 0 })} />
        {radar && <Geser label="Jarak kapal" tampil={`${tulis(r)} km`} nilai={r} min={3} maks={9} langkah={0.5} onUbah={(x) => onAtur({ r: x })} />}
        {radar ? (
          <Hitungan isi={[['Gema kembali setelah', `${tulis(waktuGema(r * 1000) * 1e6, 0)} µs`], ['Gelombang menempuh', `${tulis(r * 2)} km`], ['Jarak kapal', t > 2.9 ? `${tulis(r)} km` : 'belum tahu']]} />
        ) : (
          <Hitungan isi={[['Yang diubah suara', atur.lihat === 'am' ? 'tinggi gelombang' : 'kerapatan gelombang'], ['Pita siaran', atur.lihat === 'am' ? 'ratusan kHz' : '87,5 sampai 108 MHz']]} />
        )}
      </>
    )
  }
  const p = SPEKTRUM[Math.round(t)]
  return (
    <>
      <Waktu label="Jenis gelombang yang dikirim" nilai={t} henti={JENIS} onUbah={geser} putar={false} />
      <Pilihan label="Pelindung" nilai={atur.lindung as 'tanpa'} isi={Object.entries(LINDUNG) as ['tanpa', string][]} onUbah={(lindung) => onAtur({ lindung })} />
      <Hitungan isi={[['Energi satu foton', energiFoton(p.contoh)], ['Radiasi pengion', p.id === 'ultraviolet' ? 'sebagian' : mengion(p.id) ? 'ya' : 'tidak']]} />
      <p className="m-ket">{p.tubuh}</p>
    </>
  )
}
