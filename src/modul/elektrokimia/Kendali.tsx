import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu, tulis } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { LOGAM, hasilWadah, massa, mendesak, molElektron, muatan, pasangan, tetap, volt, type Logam, type Wadah } from './hitung.ts'

const REAKSI = ['Baru dicelup', 'Elektron pindah', 'Mulai mengendap', 'Endapan menebal'] as const
const DIAM = ['Baru dicelup', 'Ditunggu', 'Ditunggu lebih lama', 'Tetap sama'] as const
const PAKAI = ['Sel baru', 'Dipakai sebentar', 'Dipakai lama', 'Seng hampir habis'] as const
const BATERAI = {
  kering: ['Baru', 'Dipakai', 'Hampir habis', 'Habis'],
  aki: ['Penuh', 'Dipakai', 'Hampir habis', 'Kosong', 'Mulai diisi', 'Terus diisi', 'Penuh lagi'],
  litium: ['Penuh', 'Dipakai', 'Hampir habis', 'Kosong', 'Mulai diisi', 'Terus diisi', 'Penuh lagi'],
  bahan: ['Gas masuk', 'Hidrogen terurai', 'Bertemu oksigen', 'Menjadi air'],
} as const
const LISTRIK = ['Belum dialiri', 'Ion bergerak', 'Hasil terkumpul', 'Hasil menumpuk'] as const
const KOROSI = {
  tabung: ['Hari pertama', 'Hari ke-5', 'Hari ke-10', 'Hari ke-15'],
  tetes: ['Air menetes', 'Besi larut', 'Oksigen menerima elektron', 'Karat terbentuk'],
  gores: ['Lapisannya utuh', 'Digores dan basah', 'Mulai terkikis', 'Setelah lama'],
} as const
export const NAMA_BATERAI = { kering: 'Baterai kering', aki: 'Aki', litium: 'Baterai ion litium', bahan: 'Sel bahan bakar' } as const
const ZAT = [['leleh', 'NaCl leleh'], ['garam', 'Larutan NaCl'], ['iodida', 'Larutan KI'], ['sulfat', 'Larutan Na₂SO₄'], ['tembaga', 'CuSO₄, anode karbon'], ['murni', 'CuSO₄, anode tembaga']] as const
const kecil = (s: string) => s[0].toLowerCase() + s.slice(1)

export function nama(bagian: string, a: Atur): string {
  const t = Math.round(Number(a.t))
  if (bagian === 'redoks') return `Lempeng ${kecil(LOGAM[a.logam as Logam].nama)} dan ion ${kecil(LOGAM[a.larutan as Logam].nama)}`
  if (bagian === 'volta') return a.jembatan && a.saklar ? PAKAI[t] : a.saklar ? 'Tanpa jembatan garam' : 'Sakelarnya terbuka'
  if (bagian === 'potensial') return `${LOGAM[a.a as Logam].nama} dan ${kecil(LOGAM[a.b as Logam].nama)}`
  if (bagian === 'baterai') return `${NAMA_BATERAI[a.lihat as 'aki']}, ${kecil(BATERAI[a.lihat as 'aki'][t] ?? '')}`
  if (bagian === 'elektrolisis') return ZAT.find(([id]) => id === a.zat)![1]
  if (bagian === 'faraday') return `${LOGAM[a.logam as Logam].nama}, ${tulis(Number(a.I))} ampere`
  return KOROSI[a.lihat as 'tabung'][t]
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
const SEL = [['Mg', 'Mg'], ['Al', 'Al'], ['Zn', 'Zn'], ['Fe', 'Fe'], ['Ni', 'Ni'], ['Pb', 'Pb'], ['H', 'H₂'], ['Cu', 'Cu'], ['Ag', 'Ag']] as const

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const waktu = (label: string, henti: readonly string[], kunci?: string) => <Waktu key={kunci} label={label} nilai={t} henti={henti} onUbah={(n) => onAtur({ t: n })} />
  if (bagian === 'redoks') {
    const [logam, larutan] = [atur.logam as Logam, atur.larutan as Logam]
    const jalan = mendesak(logam, larutan)
    return (
      <>
        <Pilihan label="Lempeng" nilai={logam as 'Zn'} isi={[['Zn', 'Lempeng seng'], ['Cu', 'Lempeng tembaga']] as const} onUbah={(l) => onAtur({ logam: l, t: 0 })} />
        <Pilihan label="Larutan" nilai={larutan as 'Zn'} isi={[['Cu', 'Ion Cu²⁺'], ['Zn', 'Ion Zn²⁺'], ['Ag', 'Ion Ag⁺']] as const} onUbah={(l) => onAtur({ larutan: l, t: 0 })} />
        {waktu('Jalannya reaksi', jalan ? REAKSI : DIAM)}
        <Hitungan isi={[['Teroksidasi', jalan ? LOGAM[logam].nama : 'tidak ada'], ['Tereduksi', jalan ? `Ion ${LOGAM[larutan].ion}` : 'tidak ada']]} />
      </>
    )
  }
  if (bagian === 'volta') {
    const jalan = Boolean(atur.jembatan && atur.saklar)
    return (
      <>
        <Pilihan label="Jembatan garam" nilai={atur.jembatan ? 'ya' : 'tidak'} isi={[['tidak', 'Tanpa jembatan'], ['ya', 'Jembatan dipasang']] as const} onUbah={(j) => onAtur({ jembatan: j === 'ya' })} />
        <Pilihan label="Sakelar" nilai={atur.saklar ? 'ya' : 'tidak'} isi={[['tidak', 'Sakelar terbuka'], ['ya', 'Sakelar tertutup']] as const} onUbah={(s) => onAtur({ saklar: s === 'ya' })} />
        {jalan && waktu('Lama dipakai', PAKAI)}
        <Hitungan isi={[['Lampu', jalan ? (t > 2.6 ? 'meredup' : 'menyala') : 'mati'], ['Lempeng seng', jalan && t > 0.2 ? 'menipis' : 'utuh'], ['Lempeng tembaga', jalan && t > 0.2 ? 'menebal' : 'utuh']]} />
      </>
    )
  }
  if (bagian === 'potensial') {
    const [a, b] = [atur.a as Logam, atur.b as Logam]
    const p = pasangan(a, b)
    const sama = a === b
    return (
      <>
        <strong>Gelas kiri</strong>
        <Pilihan label="Logam di gelas kiri" nilai={a as 'Zn'} isi={SEL} onUbah={(m) => onAtur({ a: m })} />
        <strong>Gelas kanan</strong>
        <Pilihan label="Logam di gelas kanan" nilai={b as 'Zn'} isi={SEL} onUbah={(m) => onAtur({ b: m })} />
        <Hitungan isi={[['Anode', sama ? 'tidak ada' : LOGAM[p.anode].nama], ['Katode', sama ? 'tidak ada' : LOGAM[p.katode].nama], ['E° sel', volt(p.E)]]} />
      </>
    )
  }
  if (bagian === 'baterai') {
    const lihat = atur.lihat as keyof typeof BATERAI
    const V = { kering: '1,5 V', aki: '2 V tiap sel', litium: 'sekitar 3,7 V', bahan: 'paling besar 1,23 V' }[lihat]
    return (
      <>
        <Pilihan label="Baterai" nilai={lihat} isi={Object.entries(NAMA_BATERAI) as [keyof typeof BATERAI, string][]} onUbah={(l) => onAtur({ lihat: l, t: 0 })} />
        {waktu('Lama dipakai', BATERAI[lihat], lihat)}
        <Hitungan isi={[['Voltase', V], ['Bisa diisi lagi?', lihat === 'kering' ? 'tidak' : lihat === 'bahan' ? 'ditambah gasnya' : 'ya']]} />
      </>
    )
  }
  if (bagian === 'elektrolisis') {
    const h = hasilWadah(atur.zat as Wadah)
    return (
      <>
        <Pilihan label="Isi wadah" nilai={atur.zat as 'garam'} isi={ZAT} onUbah={(zat) => onAtur({ zat, t: 0 })} />
        {waktu('Lama dialiri listrik', LISTRIK)}
        <Hitungan isi={[['Katode, reduksi', h.katode.reaksi], ['Anode, oksidasi', h.anode.reaksi]]} />
      </>
    )
  }
  if (bagian === 'faraday') {
    const [m, I] = [atur.logam as Logam, Number(atur.I)]
    const menit = Math.round(t)
    return (
      <>
        <Pilihan label="Logam pelapis" nilai={m as 'Ag'} isi={[['Ag', 'Perak'], ['Cu', 'Tembaga'], ['Ni', 'Nikel'], ['Au', 'Emas']] as const} onUbah={(logam) => onAtur({ logam })} />
        <Geser label="Arus" tampil={`${tulis(I)} A`} nilai={I} min={0.5} maks={5} langkah={0.1} onUbah={(n) => onAtur({ I: n })} />
        <Geser label="Lama" tampil={`${menit} menit`} nilai={menit} maks={60} langkah={1} onUbah={(n) => onAtur({ t: n })} />
        <Hitungan isi={[['Muatan', `${tulis(muatan(I, menit * 60), 0)} C`], ['Mol elektron', `${tetap(molElektron(I, menit * 60), 3)} mol`], ['Massa', `${tetap(massa(m, I, menit * 60))} g`]]} />
      </>
    )
  }
  const lihat = atur.lihat as keyof typeof KOROSI
  return (
    <>
      <Pilihan label="Yang dilihat" nilai={lihat} isi={[['tabung', 'Enam paku'], ['tetes', 'Setetes air'], ['gores', 'Dua pelat tergores']] as const} onUbah={(l) => onAtur({ lihat: l, t: 0 })} />
      {waktu(lihat === 'tabung' ? 'Lama ditunggu' : 'Jalannya korosi', KOROSI[lihat], lihat)}
      {lihat === 'tabung' ? (
        <Hitungan isi={[['Hari ke', String(Math.max(1, Math.round(t * 5)))], ['Paling parah', t > 0.3 ? 'Dililit tembaga' : 'belum terlihat'], ['Tetap bersih', 'Kering, tanpa oksigen, dililit seng']]} />
      ) : lihat === 'tetes' ? (
        <Hitungan isi={[['Anode', 'Fe → Fe²⁺ + 2e⁻'], ['Katode', 'O₂ + 2H₂O + 4e⁻ → 4OH⁻']]} />
      ) : (
        <Hitungan isi={[['Pelat berlapis seng', t > 1.4 ? 'sengnya terkikis' : 'utuh'], ['Pelat berlapis timah', t > 1.4 ? 'besinya berkarat' : 'utuh']]} />
      )}
    </>
  )
}
