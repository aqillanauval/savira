import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAnglesLeft, faAnglesRight, faAngleLeft, faAngleRight } from '@fortawesome/free-solid-svg-icons'
import { Tombol } from '../../beranda/komponen.tsx'
import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { JAUH, LAJU, fluks, gglGenerator, gglMaks, gglPuncak, lenz, teganganSekunder } from './gerak.ts'

/** Angka gaya Indonesia, paling banyak `n` angka di belakang koma. */
export const tulis = (x: number, n = 1) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: n }).format(x).replace('-', '\u2212')

const SUDUT = ['0°', '30°', '60°', '90°', '120°', '150°', '180°'] as const
const PUTAR = ['Fluks terbesar', 'Fluks nol', 'Fluks terbalik', 'Fluks nol lagi', 'Satu putaran'] as const
/** Medan dalam tesla dan luas dalam meter persegi. */
export const medan = (a: Atur) => Number(a.B) * 0.2
export const luas = (a: Atur) => (a.luas === 'besar' ? 0.02 : 0.01)
export const fluksKini = (a: Atur) => fluks(medan(a), luas(a), Number(a.t) * 30)
const jenisTrafo = (a: Atur) => (a.sumber === 'DC' ? 'Baterai' : Number(a.Ns) > Number(a.Np) ? 'Trafo penaik tegangan' : Number(a.Ns) < Number(a.Np) ? 'Trafo penurun tegangan' : 'Tegangan sama')

export function nama(bagian: string, a: Atur): string {
  if (bagian === 'fluks') return `Sudut ${Math.round(Number(a.t) * 30)}°`
  if (bagian === 'faraday') return a.x === 0 ? 'Magnet di dalam' : a.x === JAUH ? 'Magnet di luar' : 'Digeser sendiri'
  if (bagian === 'lenz') return a.gerak === 'diam' ? 'Magnet diam' : `${a.kutub === 'U' ? 'Utara' : 'Selatan'} ${a.gerak === 'dekat' ? 'mendekat' : 'menjauh'}`
  if (bagian === 'generator') return PUTAR[Math.round(Number(a.t))]
  return jenisTrafo(a)
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  if (bagian === 'fluks')
    return (
      <>
        <Waktu label="Sudut garis normal terhadap medan" nilai={t} henti={SUDUT} onUbah={(n) => onAtur({ t: n })} />
        <div className="m-sebaris">
        <Pilihan label="Kuat medan" nilai={String(atur.B)} isi={[['1', '0,2 T'], ['2', '0,4 T'], ['3', '0,6 T']] as const} onUbah={(B) => onAtur({ B: Number(B) })} />
        <Pilihan label="Luas cincin" nilai={atur.luas as 'kecil'} isi={[['kecil', '0,01 m²'], ['besar', '0,02 m²']] as const} onUbah={(l) => onAtur({ luas: l })} />
        </div>
        <Hitungan isi={[['Medan B', `${tulis(medan(atur))} T`], ['Luas A', `${tulis(luas(atur), 2)} m²`], ['Sudut θ', `${Math.round(t * 30)}°`], ['Fluks Φ', `${tulis(fluksKini(atur) * 1000)} mWb`]]} />
      </>
    )
  if (bagian === 'faraday') {
    const N = Number(atur.N)
    const x = Number(atur.x)
    const dalam = x === 0
    const v = atur.laju === 'cepat' ? LAJU.cepat : LAJU.pelan
    const dorong = (laju: 'pelan' | 'cepat') => () => onAtur({ laju, x: dalam ? JAUH : 0 })
    const kata = dalam ? 'Tarik' : 'Dorong'
    return (
      <>
        <div className="m-tombol-baris">
          <Tombol jenis="kedua" onClick={dorong('pelan')}>
            <FontAwesomeIcon icon={dalam ? faAngleRight : faAngleLeft} aria-hidden /> {kata} pelan
          </Tombol>
          <Tombol onClick={dorong('cepat')}>
            <FontAwesomeIcon icon={dalam ? faAnglesRight : faAnglesLeft} aria-hidden /> {kata} cepat
          </Tombol>
        </div>
        <Pilihan label="Banyaknya lilitan" nilai={String(N)} isi={[['100', '100 lilitan'], ['200', '200'], ['400', '400']] as const} onUbah={(n) => onAtur({ N: Number(n), ...(dalam && { x: JAUH }) })} />
        <label className="m-titik">
          <span>Geser sendiri</span>
          <input type="range" min={0} max={JAUH} step={0.02} value={JAUH - x} aria-label="Letak magnet" aria-valuetext={dalam ? 'di dalam kumparan' : x === JAUH ? 'jauh di luar' : 'di dekat kumparan'} onChange={(e) => onAtur({ laju: 'bebas', x: Math.max(0, Number((JAUH - e.target.valueAsNumber).toFixed(2))) })} />
        </label>
        <Hitungan
          isi={
            atur.laju === 'bebas'
              ? [['Laju magnet', 'ikut jarimu'], ['GGL terbesar', 'lihat jarumnya']]
              : [['Lama dorongan', `${tulis(JAUH / v)} detik`], ['Perubahan fluks', '4 mWb'], ['GGL terbesar', `${tulis(gglPuncak(v, N))} V`]]
          }
        />
      </>
    )
  }
  if (bagian === 'lenz') {
    const gerak = atur.gerak as 'diam' | 'dekat' | 'jauh'
    const l = gerak === 'diam' ? null : lenz(atur.kutub as 'U', gerak)
    return (
      <>
        <Pilihan label="Gerak magnet" nilai={gerak} isi={[['dekat', 'Dekatkan'], ['diam', 'Diamkan'], ['jauh', 'Jauhkan']] as const} onUbah={(g) => onAtur({ gerak: g })} />
        <Pilihan label="Kutub yang menghadap kumparan" nilai={atur.kutub as 'U'} isi={[['U', 'Utara di depan'], ['S', 'Selatan di depan']] as const} onUbah={(kutub) => onAtur({ kutub })} />
        <Hitungan
          isi={[
            ['Fluks di kumparan', l ? (gerak === 'dekat' ? 'bertambah' : 'berkurang') : 'tetap'],
            ['Kutub di sisi magnet', l ? (l.kutub === 'U' ? 'utara' : 'selatan') : 'tidak ada'],
            ['Arus, dilihat dari magnet', l ? (l.arus === 'searah' ? 'searah jarum jam' : 'berlawanan jarum jam') : 'nol'],
          ]}
        />
      </>
    )
  }
  if (bagian === 'generator') {
    const rpm = atur.laju === 'cepat' ? 120 : 60
    const cincin = atur.cincin as 'geser' | 'belah'
    const maks = gglMaks(100, 0.5, 0.02, rpm)
    return (
      <>
        <Waktu label="Putaran kumparan" nilai={t} henti={PUTAR} onUbah={(n) => onAtur({ t: n })} />
        <Gelombang t={t} cincin={cincin} laju={rpm / 120} />
        <div className="m-sebaris">
        <Pilihan label="Sambungan ke luar" nilai={cincin} isi={[['geser', 'Cincin geser'], ['belah', 'Cincin belah']] as const} onUbah={(c) => onAtur({ cincin: c })} />
        <Pilihan label="Laju putaran" nilai={atur.laju as 'pelan'} isi={[['pelan', '60 rpm'], ['cepat', '120 rpm']] as const} onUbah={(laju) => onAtur({ laju })} />
        </div>
        <Hitungan isi={[['GGL saat ini', `${tulis(gglGenerator(t / 4, cincin) * maks)} V`], ['GGL terbesar', `${tulis(maks)} V`], ['Keluarannya', cincin === 'geser' ? 'bolak-balik (AC)' : 'searah (DC)']]} />
      </>
    )
  }
  const [Np, Ns] = [Number(atur.Np), Number(atur.Ns)]
  const dc = atur.sumber === 'DC'
  return (
    <>
      <label className="m-titik">
        <span>Lilitan sekunder</span>
        <input type="range" min={50} max={400} step={50} value={Ns} onChange={(e) => onAtur({ Ns: e.target.valueAsNumber })} />
      </label>
      <div className="m-sebaris">
      <Pilihan label="Lilitan primer" nilai={String(Np)} isi={[['100', 'Primer 100'], ['200', 'Primer 200']] as const} onUbah={(n) => onAtur({ Np: Number(n) })} />
      <Pilihan label="Sumber tegangan" nilai={atur.sumber as 'AC'} isi={[['AC', 'AC 12 V'], ['DC', 'Baterai 12 V']] as const} onUbah={(sumber) => onAtur({ sumber })} />
      </div>
      <Hitungan isi={[['Np : Ns', `${Np} : ${Ns}`], ['Tegangan sekunder', dc ? '0 V' : `${tulis(teganganSekunder(12, Np, Ns))} V`], ['Arus sekunder', dc ? 'tidak ada' : `${tulis(Np / Ns, 2)} kali arus primer`]]} />
    </>
  )
}

/** Grafik ggl terhadap waktu untuk satu detik. Titiknya mengikuti putaran di model. */
export function Gelombang({ t, cincin, laju }: { t: number; cincin: 'geser' | 'belah'; laju: number }) {
  const [W, H, T] = [440, 78, 38]
  const x = (u: number) => 8 + u * (W - 16)
  const y = (u: number) => T - gglGenerator(u * laju * 2, cincin) * laju * 30
  const jalur = Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${x(i / 120).toFixed(1)} ${y(i / 120).toFixed(1)}`).join('')
  const kini = t / 4 / (laju * 2)
  return (
    <div className="m-gelombang">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Grafik ggl selama satu detik: ${cincin === 'geser' ? 'naik turun melewati nol' : 'naik turun tanpa pernah minus'}, ${laju === 1 ? 'dua gelombang' : 'satu gelombang'}`}>
      <line className="kisi" x1="8" x2={W - 8} y1={T} y2={T} />
      <path d={jalur} />
      <text x="8" y="10">
        ggl
      </text>
      <text x={W - 8} y={H - 6} textAnchor="end">
        1 detik
      </text>
      <circle cx={x(kini)} cy={y(kini)} r="8" />
    </svg>
    </div>
  )
}
