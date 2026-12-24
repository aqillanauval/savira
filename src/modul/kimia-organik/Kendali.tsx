import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { DINAMAI, GUGUS, HOMOLOG, ISOMER, MAKS_C, POSISI, REAKSI, TURUNAN, kerangka, maksBentuk, minBentuk, minC, minGugus, namaDeret, namaTerbalik, persamaan, rumusDeret, senyawa, tulisSuhu, wujud, type Bentuk, type Deret, type Dinamai, type Gugus, type JenisIsomer, type Posisi, type Reaksi, type Turunan } from './hitung.ts'
import { awalan, namaHidrokarbon, rantaiInduk, rumus, rumusMampat } from './struktur.ts'

const TAHAP = ['Kerangkanya', 'Rantai induk', 'Diberi nomor', 'Cabangnya disebut'] as const
const LANGKAH = ['Masih berjauhan', 'Saling berhadapan', 'Ikatannya berganti', 'Hasilnya terpisah'] as const
const CINCIN = ['Gambar pertama', 'Gambar kedua', 'Semua ikatannya sama', 'Awan elektron'] as const
const besar = (s: string) => s[0].toUpperCase() + s.slice(1)
const namaKerangka = (b: Bentuk, n: number, orde: number) => (b === 'cincin' ? `siklo${awalan(n)}ana` : namaHidrokarbon(kerangka(b, n, orde)))
/** Jumlah karbon dan ikatan yang benar-benar dipakai model, karena tiap bentuk punya batasnya. */
const karbon = (a: Atur) => {
  const bentuk = a.bentuk as Bentuk
  const orde = bentuk === 'cincin' ? 1 : Number(a.orde)
  return { bentuk, orde, n: Math.min(maksBentuk(bentuk), Math.max(minBentuk(bentuk, orde), Number(a.n))) }
}

export function nama(bagian: string, a: Atur): string {
  const t = Math.round(Number(a.t))
  if (bagian === 'karbon') {
    const { bentuk, n, orde } = karbon(a)
    return besar(namaKerangka(bentuk, n, orde))
  }
  if (bagian === 'deret') return besar(namaDeret(a.deret as Deret, Math.max(minC(a.deret as Deret), Number(a.n))))
  if (bagian === 'nama') return TAHAP[t]
  if (bagian === 'isomer') return ISOMER[a.jenis as JenisIsomer].nama
  if (bagian === 'gugus') return besar(senyawa(a.gugus as Gugus, Number(a.n))[0])
  if (bagian === 'reaksi') return `${REAKSI[a.reaksi as Reaksi].nama}, ${LANGKAH[t].toLowerCase()}`
  return a.lihat === 'ikatan' ? CINCIN[t] : a.lihat === 'turunan' ? TURUNAN[a.zat as Turunan][0] : `${besar(a.posisi as string)}-diklorobenzena`
}

type GeserProps = { label: string; tampil: string; nilai: number; min: number; maks: number; langkah?: number; onUbah: (n: number) => void }
const Geser = ({ label, tampil, nilai, min, maks, langkah = 1, onUbah }: GeserProps) => (
  <label className="m-titik">
    <span>
      {label} {tampil}
    </span>
    <input type="range" min={min} max={maks} step={langkah} value={nilai} aria-valuetext={tampil} onChange={(e) => onUbah(e.target.valueAsNumber)} />
  </label>
)

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const waktu = (label: string, henti: readonly string[], kunci?: string) => <Waktu key={kunci} label={label} nilai={t} henti={henti} onUbah={(n) => onAtur({ t: n })} />
  if (bagian === 'karbon') {
    const { bentuk, n, orde } = karbon(atur)
    const notasi = kerangka(bentuk, n, orde)
    return (
      <>
        <Pilihan label="Bentuk rantai" nilai={bentuk} isi={[['lurus', 'Lurus'], ['cabang', 'Bercabang'], ['cincin', 'Cincin']] as const} onUbah={(b) => onAtur({ bentuk: b })} />
        <Geser label="Jumlah karbon:" tampil={String(n)} min={minBentuk(bentuk, orde)} maks={maksBentuk(bentuk)} nilai={n} onUbah={(x) => onAtur({ n: x })} />
        {bentuk !== 'cincin' && (
          <Pilihan label="Ikatan pertama" nilai={String(orde) as '1'} isi={[['1', 'Tunggal'], ['2', 'Rangkap dua'], ['3', 'Rangkap tiga']] as const} onUbah={(o) => onAtur({ orde: Number(o), n: Math.max(n, minBentuk(bentuk, Number(o))) })} />
        )}
        <Pilihan label="Warna karbon" nilai={atur.tanda ? 'ya' : 'tidak'} isi={[['tidak', 'Warna biasa'], ['ya', 'Warnai kedudukannya']] as const} onUbah={(x) => onAtur({ tanda: x === 'ya' })} />
        <Hitungan isi={[['Nama', namaKerangka(bentuk, n, orde)], ['Rumus', rumus(notasi)], ['Ikatannya', orde > 1 ? 'tak jenuh' : 'jenuh']]} />
      </>
    )
  }
  if (bagian === 'deret') {
    const deret = atur.deret as Deret
    const n = Math.max(minC(deret), Number(atur.n))
    const didih = HOMOLOG[deret].didih[n - 1]
    return (
      <>
        <Pilihan label="Deretnya" nilai={deret} isi={[['alkana', 'Alkana'], ['alkena', 'Alkena'], ['alkuna', 'Alkuna']] as const} onUbah={(d) => onAtur({ deret: d, n: Math.max(minC(d), n) })} />
        <Geser label="Jumlah karbon:" tampil={String(n)} min={minC(deret)} maks={MAKS_C} nilai={n} onUbah={(x) => onAtur({ n: x })} />
        <Hitungan isi={[['Nama', namaDeret(deret, n)], ['Rumus', rumusDeret(deret, n)], ['Titik didih', tulisSuhu(didih)], ['Di suhu kamar', wujud(didih)]]} />
      </>
    )
  }
  if (bagian === 'nama') {
    const notasi = DINAMAI[atur.mol as Dinamai]
    const balik = Boolean(atur.balik)
    return (
      <>
        <Pilihan label="Molekulnya" nilai={atur.mol as Dinamai} isi={[['siku', 'Molekul pertama'], ['dua', 'Bercabang dua'], ['rangkap', 'Berikatan rangkap']] as const} onUbah={(m) => onAtur({ mol: m, t: 0, balik: false })} />
        {waktu('Tahap memberi nama', TAHAP, atur.mol as string)}
        {t > 1.5 && <Pilihan label="Arah penomoran" nilai={balik ? 'jauh' : 'dekat'} isi={[['dekat', 'Dari ujung yang dekat'], ['jauh', 'Dari ujung yang jauh']] as const} onUbah={(x) => onAtur({ balik: x === 'jauh' })} />}
        <Hitungan isi={[['Rantai induk', t > 0.5 ? `${rantaiInduk(notasi).jalur.length} karbon` : '?'], [balik ? 'Nama, angkanya terlalu besar' : 'Nama', t > 2.5 ? (balik ? namaTerbalik(notasi) : namaHidrokarbon(notasi)) : '?']]} />
      </>
    )
  }
  if (bagian === 'isomer') {
    const x = ISOMER[atur.jenis as JenisIsomer]
    const putar = Number(atur.putar)
    return (
      <>
        <Pilihan label="Jenis isomer" nilai={atur.jenis as JenisIsomer} isi={[['rangka', 'Rangka'], ['posisi', 'Posisi'], ['gugus', 'Gugus fungsi'], ['geometri', 'Geometri'], ['optis', 'Optis']] as const} onUbah={(j) => onAtur({ jenis: j, putar: 0, tumpuk: false })} />
        <Geser label="Putar yang kanan:" tampil={`${putar}°`} min={0} maks={360} langkah={10} nilai={putar} onUbah={(p) => onAtur({ putar: p })} />
        <Pilihan label="Letaknya" nilai={atur.tumpuk ? 'tumpuk' : 'jajar'} isi={[['jajar', 'Berdampingan'], ['tumpuk', 'Ditumpuk']] as const} onUbah={(l) => onAtur({ tumpuk: l === 'tumpuk' })} />
        <Hitungan isi={[['Rumus keduanya', rumus(x.a[1])], ['Yang berbeda', x.beda]]} />
      </>
    )
  }
  if (bagian === 'gugus') {
    const g = atur.gugus as Gugus
    const n = Math.max(minGugus(g), Number(atur.n))
    const [zat, notasi, didih] = senyawa(g, n)
    return (
      <>
        <Pilihan label="Golongannya" nilai={g} isi={(Object.keys(GUGUS) as Gugus[]).map((k) => [k, GUGUS[k].nama] as const)} onUbah={(k) => onAtur({ gugus: k, n: Math.max(minGugus(k), n) })} />
        <Geser label="Jumlah karbon:" tampil={String(n)} min={minGugus(g)} maks={4} nilai={n} onUbah={(x) => onAtur({ n: x })} />
        <Hitungan isi={[['Nama', zat], ['Rumus', rumusMampat(notasi)], ['Titik didih', tulisSuhu(didih)], ['Ikatan hidrogen', GUGUS[g].ikat ? 'ada' : 'tidak ada']]} />
      </>
    )
  }
  if (bagian === 'reaksi') {
    const r = atur.reaksi as Reaksi
    return (
      <>
        <Pilihan label="Reaksinya" nilai={r} isi={(Object.keys(REAKSI) as Reaksi[]).map((k) => [k, REAKSI[k].nama] as const)} onUbah={(k) => onAtur({ reaksi: k, t: 0 })} />
        {waktu('Jalannya reaksi', LANGKAH, r)}
        <Hitungan isi={[['Persamaan', persamaan(r)], ['Syaratnya', REAKSI[r].syarat]]} />
      </>
    )
  }
  const lihat = atur.lihat as 'ikatan' | 'turunan' | 'posisi'
  const zat = atur.zat as Turunan
  const posisi = atur.posisi as Posisi
  return (
    <>
      <Pilihan label="Yang dilihat" nilai={lihat} isi={[['ikatan', 'Ikatannya'], ['turunan', 'Turunannya'], ['posisi', 'Letak dua gugus']] as const} onUbah={(l) => onAtur({ lihat: l, t: l === 'ikatan' ? 0 : 3 })} />
      {lihat === 'ikatan' && waktu('Dari gambar ke kenyataan', CINCIN)}
      {lihat === 'turunan' && <Pilihan label="Turunannya" nilai={zat} isi={(Object.keys(TURUNAN) as Turunan[]).map((k) => [k, TURUNAN[k][0]] as const)} onUbah={(z) => onAtur({ zat: z })} />}
      {lihat === 'posisi' && <Pilihan label="Letak klorinnya" nilai={posisi} isi={[['orto', 'Orto'], ['meta', 'Meta'], ['para', 'Para']] as const} onUbah={(p) => onAtur({ posisi: p })} />}
      {lihat === 'ikatan' && <Hitungan isi={[['Panjang ikatan', t < 1.5 ? 'seolah berselang' : '139\u00a0pm semua'], ['Rumus', rumus(TURUNAN.benzena[1])]]} />}
      {lihat === 'turunan' && <Hitungan isi={[['Rumus', rumus(TURUNAN[zat][1])], ['Gunanya', TURUNAN[zat][2]]]} />}
      {lihat === 'posisi' && <Hitungan isi={[['Nomornya', `${POSISI[posisi][1].replace(',', ' dan ')}`], ['Nama lain', `${POSISI[posisi][1]}-diklorobenzena`]]} />}
    </>
  )
}
