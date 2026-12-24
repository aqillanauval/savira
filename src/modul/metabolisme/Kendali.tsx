import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { jumlah } from './hitung.ts'

const ENERGI = ['ATP siap pakai', 'Fosfat lepas', 'Tinggal ADP', 'Diisi ulang'] as const
const KERJA = ['Substrat mendekat', 'Menempel dan merapat', 'Ikatannya putus', 'Produk lepas'] as const
const GAGAL = ['Substrat mendekat', 'Tidak bisa masuk', 'Substrat tetap utuh', 'Tidak ada produk'] as const
const PECAH = ['Satu glukosa', 'Glikolisis', 'Oksidasi piruvat', 'Siklus Krebs'] as const
const RANTAI = ['NADH membongkar muatan', 'Proton dipompa', 'Oksigen menerima elektron', 'ATP dirakit'] as const
const FERMEN = ['Glukosa dan truk kosong', 'Glikolisis selesai', 'Piruvat menerima elektron', 'NAD⁺ kosong lagi'] as const
const TERANG = ['Cahaya mengenai fotosistem II', 'Air dipecah', 'Proton menumpuk', 'ATP dan NADPH jadi'] as const
const CALVIN = ['Bahannya siap', 'Fiksasi', 'Reduksi', 'Regenerasi'] as const

const kini = (henti: readonly string[], t: unknown) => henti[Math.min(henti.length - 1, Math.round(Number(t)))]

export function nama(bagian: string, a: Atur): string {
  const t = Number(a.t)
  if (bagian === 'energi') return kini(ENERGI, t)
  if (bagian === 'enzim') return a.keadaan === 'normal' ? kini(KERJA, t) : t < 0.5 ? KERJA[0] : a.keadaan === 'panas' ? 'Bentuknya rusak' : a.keadaan === 'saing' ? 'Tempatnya direbut' : 'Sisi aktifnya menyempit'
  if (bagian === 'krebs') return a.lihat === 'mitokondria' ? 'Isi mitokondria' : kini(PECAH, t)
  if (bagian === 'elektron') return a.keadaan === 'tanpa' && t > 0.9 ? 'Macet tanpa oksigen' : a.keadaan === 'bocor' && t > 2.4 ? 'Menjadi panas' : kini(RANTAI, t)
  if (bagian === 'fermentasi') return kini(FERMEN, t)
  if (bagian === 'terang') return a.lihat === 'kloroplas' ? 'Isi kloroplas' : a.warna === 'hijau' && t > 0.5 ? 'Hijau dipantulkan' : kini(TERANG, t)
  return a.terang === false && t > 1.2 ? 'Berhenti di 3-PGA' : kini(CALVIN, t)
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const n = Math.round(t)
  const geser = (x: number) => onAtur({ t: x })
  if (bagian === 'energi') {
    return (
      <>
        <Waktu label="Tahap pemakaian ATP" nilai={t} henti={ENERGI} onUbah={geser} />
        <Pilihan label="ATP dipakai untuk" nilai={atur.pakai as 'otot'} isi={[['otot', 'Menggerakkan otot'], ['rakit', 'Merakit molekul']] as const} onUbah={(pakai) => onAtur({ pakai })} />
        <Hitungan isi={[['Fosfat yang menempel', t < 0.4 || t > 2.8 ? 3 : 2], ['Namanya', t < 0.4 || t > 2.8 ? 'ATP' : 'ADP'], ['Energinya', ['siap dipakai', 'sedang dipakai', 'sudah terpakai', 'diisi dari makanan'][n]]]} />
      </>
    )
  }
  if (bagian === 'enzim') {
    const normal = atur.keadaan === 'normal'
    return (
      <>
        <Waktu label="Tahap kerja enzim" nilai={t} henti={normal ? KERJA : GAGAL} onUbah={geser} />
        <Pilihan label="Keadaan enzim" nilai={atur.keadaan as 'normal'} isi={[['normal', 'Normal'], ['panas', 'Dipanaskan'], ['saing', 'Pesaing'], ['alosterik', 'Pengubah bentuk']] as const} onUbah={(keadaan) => onAtur({ keadaan })} />
        <Hitungan isi={[['Produk', normal && t > 2.4 ? 2 : 0], ['Sisi aktif', { normal: t > 0.8 && t < 2.2 ? 'terisi substrat' : 'kosong', panas: 'rusak', saing: 'terisi pesaing', alosterik: 'menyempit' }[atur.keadaan as 'normal']], ['Enzim yang habis', 0]]} />
      </>
    )
  }
  if (bagian === 'krebs') {
    const jalur = atur.lihat === 'jalur'
    return (
      <>
        <Pilihan label="Yang dilihat" nilai={atur.lihat as 'jalur'} isi={[['jalur', 'Jalur karbonnya'], ['mitokondria', 'Isi mitokondria']] as const} onUbah={(lihat) => onAtur({ lihat })} />
        {jalur && <Waktu label="Tahap pemecahan glukosa" nilai={t} henti={PECAH} onUbah={geser} />}
        {jalur ? <Hitungan isi={[['CO₂ lepas', jumlah('co2', n)], ['NADH terisi', jumlah('nadh', n)], ['FADH₂ terisi', jumlah('fadh', n)], ['ATP langsung', jumlah('atp', n)]]} /> : <Hitungan isi={[['Membran', 2], ['Siklus Krebs', 'di matriks'], ['Rantai elektron', 'di membran dalam']]} />}
      </>
    )
  }
  if (bagian === 'elektron') {
    const [macet, bocor] = [atur.keadaan === 'tanpa', atur.keadaan === 'bocor']
    return (
      <>
        <Waktu label="Tahap rantai elektron" nilai={t} henti={RANTAI} onUbah={geser} />
        <Pilihan label="Keadaan" nilai={atur.keadaan as 'normal'} isi={[['normal', 'Normal'], ['tanpa', 'Tanpa oksigen'], ['bocor', 'Membran bocor']] as const} onUbah={(keadaan) => onAtur({ keadaan })} />
        <Hitungan isi={[['Elektron', macet && t > 0.9 ? 'macet' : t < 0.1 ? 'masih di NADH' : t < 1.7 ? 'berjalan' : 'sampai di oksigen'], ['Proton', macet ? 'tidak dipompa' : t < 0.6 ? 'belum dipompa' : t < 2.2 ? 'menumpuk' : bocor ? 'bocor' : 'mengalir balik'], ['Energinya menjadi', t < 2.5 || macet ? 'belum ada' : bocor ? 'panas' : 'ATP']]} />
      </>
    )
  }
  if (bagian === 'fermentasi') {
    const alkohol = atur.jalur === 'alkohol'
    return (
      <>
        <Waktu label="Tahap fermentasi" nilai={t} henti={FERMEN} onUbah={geser} />
        <Pilihan label="Jalurnya" nilai={atur.jalur as 'laktat'} isi={[['laktat', 'Laktat'], ['alkohol', 'Alkohol']] as const} onUbah={(jalur) => onAtur({ jalur })} />
        <Hitungan isi={[['NAD⁺ kosong', t > 0.7 && t < 1.3 ? 0 : 2], ['ATP didapat', t > 0.7 ? 2 : 0], ['Hasilnya', t < 1.5 ? 'belum ada' : alkohol ? 'etanol dan CO₂' : 'laktat']]} />
      </>
    )
  }
  if (bagian === 'terang') {
    const membran = atur.lihat === 'membran'
    const jalan = atur.warna === 'hijau' ? 0 : t
    return (
      <>
        <Pilihan label="Yang dilihat" nilai={atur.lihat as 'membran'} isi={[['kloroplas', 'Isi kloroplas'], ['membran', 'Membran tilakoid']] as const} onUbah={(lihat) => onAtur({ lihat })} />
        {membran && <Waktu label="Tahap reaksi terang" nilai={t} henti={TERANG} onUbah={geser} />}
        {membran && <Pilihan label="Warna cahaya" nilai={atur.warna as 'merah'} isi={[['merah', 'Merah'], ['biru', 'Biru'], ['hijau', 'Hijau']] as const} onUbah={(warna) => onAtur({ warna })} />}
        {membran ? <Hitungan isi={[['Air dipecah', jalan > 0.8 ? 'ya' : 'belum'], ['O₂ lepas', jalan > 0.8 ? 1 : 0], ['NADP⁺', jalan > 2.75 ? 'menjadi NADPH' : 'masih kosong'], ['ATP', jalan > 2.75 ? 'jadi' : 'belum']]} /> : <Hitungan isi={[['Reaksi terang', 'di tilakoid'], ['Siklus Calvin', 'di stroma'], ['Satu tumpukan', 'granum']]} />}
      </>
    )
  }
  const terang = atur.terang !== false
  const jadi = terang ? t : Math.min(t, 1.25)
  return (
    <>
      <Waktu label="Tahap siklus Calvin" nilai={t} henti={CALVIN} onUbah={geser} />
      <Pilihan label="Cahaya" nilai={terang ? 'ada' : 'padam'} isi={[['ada', 'Terang'], ['padam', 'Gelap']] as const} onUbah={(x) => onAtur({ terang: x === 'ada' })} />
      <Hitungan isi={[['Molekulnya', jadi < 0.5 ? '3 RuBP dan 3 CO₂' : jadi < 1.5 ? '6 molekul 3-PGA' : jadi < 2.5 ? '6 molekul G3P' : '3 RuBP dan 1 G3P'], ['ATP terpakai', jadi < 1.5 ? 0 : jadi < 2.5 ? 6 : 9], ['NADPH terpakai', jadi < 1.5 ? 0 : 6]]} />
    </>
  )
}
