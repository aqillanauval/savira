import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faRightLeft, faRotate } from '@fortawesome/free-solid-svg-icons'
import { useId } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import type { KendaliProps } from '../lab.ts'
import { Hitungan, Pilihan, Waktu } from '../kendali.tsx'
import { GEN, alel, gamet, hitung, waktuBanding, type Proses } from './gerak.ts'

const TINGKAT = ['Kromosom', 'Serat kromatin', 'Nukleosom', 'DNA'] as const
const TEBAL = ['700 nm', '30 nm', '11 nm', '2 nm']
const MITOSIS = ['G1', 'Fase S', 'G2', 'Profase', 'Metafase', 'Anafase', 'Telofase', 'Sitokinesis'] as const
const MEIOSIS = ['Interfase', 'Profase I', 'Metafase I', 'Anafase I', 'Telofase I', 'Profase II', 'Metafase II', 'Anafase II', 'Telofase II'] as const
const BANDING = ['Awal', 'Metafase', 'Anafase', 'Akhir'] as const
const PROFASE = ['Leptoten', 'Zigoten', 'Pakiten', 'Diploten', 'Diakinesis'] as const

const prosesDari = (a: KendaliProps['atur']): Proses => (a.proses as Proses) ?? (a.mode === 'meiosis' ? 'meiosis' : 'mitosis')

export function nama(bagian: string, a: KendaliProps['atur']): string {
  if (bagian === 'kromosom') return TINGKAT[Math.round(Number(a.zoom))]
  if (a.mode === 'tukar') return PROFASE[Math.round(Number(a.tahap))]
  if (a.mode === 'acak') return 'Metafase I'
  if (a.mode === 'banding') return BANDING[Math.round(Number(a.t))]
  return (prosesDari(a) === 'mitosis' ? MITOSIS : MEIOSIS)[Math.round(Number(a.t))]
}

type KroProps = { dari: 0 | 1; panjang?: number; sentro?: number; kembar?: boolean; /** Mulai titik ini warnanya milik pasangannya. */ tukar?: number; huruf?: [string, number][] }
/** Kromosom kecil untuk penghitung dan bagan: 0 dari ibu, 1 dari ayah. */
export function Kro({ dari, panjang = 40, sentro = 0.42, kembar = false, tukar, huruf = [] }: KroProps) {
  const id = useId()
  const T = panjang + 4
  const L = kembar ? 27 : 15
  const s = 2 + panjang * sentro
  const warna = (d: number) => (d ? 'var(--ayah)' : 'var(--ibu)')
  const batang = (x: number) => (
    <g key={x} fill={tukar === undefined ? warna(dari) : `url(#${id})`} stroke="#1f1c1d" strokeWidth="2">
      <rect x={x} y="2" width="11" height={s - 1} rx="5" />
      <rect x={x} y={s} width="11" height={panjang + 2 - s} rx="5" />
    </g>
  )
  return (
    <svg className="kro" viewBox={`0 0 ${L} ${T}`} width={L} height={T} aria-hidden>
      {tukar !== undefined && (
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="2" y2={panjang + 2}>
          <stop offset={tukar} stopColor={warna(dari)} />
          <stop offset={tukar} stopColor={warna(1 - dari)} />
        </linearGradient>
      )}
      {batang(2)}
      {kembar && batang(14)}
      <circle cx={L / 2} cy={s} r="3" fill="#fec633" stroke="#1f1c1d" strokeWidth="1.5" />
      {huruf.map(([h, v]) => (
        <g key={h}>
          <rect x="1" y={2 + panjang * v - 7} width="13" height="14" fill="#fffcf4" stroke="#1f1c1d" strokeWidth="1.5" />
          <text x="7.5" y={2 + panjang * v + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#1f1c1d">
            {h}
          </text>
        </g>
      ))}
    </svg>
  )
}

const hitungan = (proses: Proses, t: number): [string, string | number][] => {
  const h = hitung(proses, t)
  return [
    ['Sel', h.sel],
    ['Kromosom per sel', [...new Set(h.kromosom)].join(' dan ')],
    ['Kromatid per kromosom', h.kromatid],
    ['DNA per sel', h.dna],
  ]
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  if (bagian === 'kromosom') {
    const z = Number(atur.zoom)
    return (
      <>
        <Waktu label="Tingkat gulungan" nilai={z} henti={TINGKAT} putar={false} onUbah={(zoom) => onAtur({ zoom })} />
        <Hitungan isi={[['Yang terlihat', TINGKAT[Math.round(z)]], ['Tebalnya kira-kira', TEBAL[Math.round(z)]]]} />
      </>
    )
  }
  if (bagian === 'mitosis')
    return (
      <>
        <Waktu label="Waktu" nilai={t} henti={MITOSIS} onUbah={(n) => onAtur({ t: n })} />
        <Pilihan label="Jenis sel" nilai={atur.sel as 'hewan'} isi={[['hewan', 'Hewan'], ['tumbuhan', 'Tumbuhan']] as const} onUbah={(sel) => onAtur({ sel })} />
        <Hitungan isi={hitungan('mitosis', t)} />
      </>
    )
  if (bagian === 'meiosis') {
    const banding = atur.mode === 'banding'
    return (
      <>
        <Waktu key={String(atur.mode)} label="Waktu" nilai={t} henti={banding ? BANDING : MEIOSIS} onUbah={(n) => onAtur({ t: n })} />
        <Pilihan label="Tampilan" nilai={atur.mode as 'banding'} isi={[['banding', 'Bandingkan'], ['meiosis', 'Meiosis lengkap']] as const} onUbah={(mode) => onAtur({ mode, t: 0 })} />
        {banding ? (
          <div className="m-dua-hitung">
            <Hitungan judul="Mitosis" isi={hitungan('mitosis', waktuBanding(0, t)).slice(0, 3)} />
            <Hitungan judul="Meiosis I" isi={hitungan('meiosis', waktuBanding(1, t)).slice(0, 3)} />
          </div>
        ) : (
          <Hitungan isi={hitungan('meiosis', t)} />
        )}
      </>
    )
  }
  if (bagian === 'variasi') return <Variasi atur={atur} onAtur={onAtur} />
  const proses = atur.proses as Proses
  return (
    <>
      <Waktu key={proses} label="Waktu" nilai={t} henti={proses === 'mitosis' ? MITOSIS : MEIOSIS} onUbah={(n) => onAtur({ t: n })} />
      <Pilihan label="Pembelahan" nilai={proses} isi={[['mitosis', 'Mitosis'], ['meiosis', 'Meiosis'], ['gagal', 'Gagal berpisah']] as const} onUbah={(p) => onAtur({ proses: p, t: 0 })} />
      <Hitungan isi={hitungan(proses, t)} />
    </>
  )
}

function Variasi({ atur, onAtur }: Omit<KendaliProps, 'bagian'>) {
  const tukar = atur.tukar === true
  const titik = Number(atur.titik)
  const balik = [atur.balik1 === true, atur.balik2 === true] as const
  const mode = atur.mode as 'tukar' | 'acak'
  const pilihan = <Pilihan label="Cara mengocok" nilai={mode} isi={[['tukar', 'Pindah silang'], ['acak', 'Susunan acak']] as const} onUbah={(m) => onAtur({ mode: m })} />
  if (mode === 'acak')
    return (
      <>
        {pilihan}
        <div className="m-tombol-baris">
          <Tombol jenis="kedua" aria-pressed={balik[0]} onClick={() => onAtur({ balik1: !balik[0] })}>
            <FontAwesomeIcon icon={faRotate} aria-hidden /> Balik yang panjang
          </Tombol>
          <Tombol jenis="kedua" aria-pressed={balik[1]} onClick={() => onAtur({ balik2: !balik[1] })}>
            <FontAwesomeIcon icon={faRotate} aria-hidden /> Balik yang pendek
          </Tombol>
        </div>
        <div className="m-hasil" aria-live="polite">
          {gamet(balik).map(([p, q], i) => (
            <figure key={i}>
              <span>
                <Kro dari={p as 0} panjang={44} />
                <Kro dari={q as 0} panjang={28} />
              </span>
              <figcaption>
                2 sel kelamin: panjang dari {p ? 'ayah' : 'ibu'}, pendek dari {q ? 'ayah' : 'ibu'}
              </figcaption>
            </figure>
          ))}
        </div>
      </>
    )
  const hasil = alel(tukar, titik)
  return (
    <>
      <Waktu label="Tahap profase I" nilai={Number(atur.tahap)} henti={PROFASE} onUbah={(tahap) => onAtur({ tahap })} putar={false} />
      {pilihan}
      <div className="m-tombol-baris">
        <Tombol jenis={tukar ? 'kedua' : 'utama'} onClick={() => onAtur(tukar ? { tukar: false } : { tukar: true, tahap: Math.max(3, Number(atur.tahap)) })}>
          <FontAwesomeIcon icon={faRightLeft} aria-hidden /> {tukar ? 'Kembalikan' : 'Tukar ruas'}
        </Tombol>
        <label className="m-titik">
          <span>Titik tukar</span>
          <input type="range" min={0.46} max={0.92} step={0.01} value={titik} aria-valuetext={titik < GEN.B ? 'di antara gen A dan B' : 'di luar gen B'} onChange={(e) => onAtur({ titik: e.target.valueAsNumber })} />
          <small>{titik < GEN.B ? 'Di antara gen A dan B' : 'Di luar gen B'}</small>
        </label>
      </div>
      <div className="m-hasil empat" aria-live="polite">
        {hasil.map((h, i) => (
          <figure key={i}>
            <Kro dari={i < 2 ? 0 : 1} panjang={68} sentro={0.24} tukar={tukar && (i === 1 || i === 2) ? titik : undefined} huruf={[[h[0], GEN.A], [h[1], GEN.B]]} />
            <figcaption>
              {h}
              {(h === 'Ab' || h === 'aB') && <b>baru</b>}
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}
