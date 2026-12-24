import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { HENTI, asam, keRna, kodon, mutasikan, namaAsam, terjemah, type Mutasi } from './hitung.ts'

/** Sama dengan pesan pendek di mesin.ts, yang memuat three.js. */
const PESAN = 'AUGGCCCUGUGGAACUAG'
const ALIR = ['Gen di dalam inti', 'Disalin menjadi mRNA', 'mRNA keluar dari inti', 'Protein jadi'] as const
const SALIN = ['Gen tertutup', 'Inisiasi', 'Elongasi', 'Terminasi'] as const
const RAPI = ['Pra-mRNA', 'Tudung 5′', 'Ekor poli-A', 'Intron dibuang', 'mRNA matang'] as const
const BACA = ['Belum dibaca', 'Kodon pertama', 'Kodon kedua', 'Kodon ketiga', 'Kodon keempat', 'Kodon kelima', 'Kodon keenam'] as const
const RANGKAI = ['Mulai', 'Ribosom lengkap', 'tRNA masuk ke A', 'Rantai disambung', 'Ribosom bergeser', 'Rantai memanjang', 'Berhenti'] as const
const KURSI = [
  ['kosong', 'belum terisi', 'belum terisi'],
  ['kosong', 'metionin', 'kosong'],
  ['kosong', 'metionin', 'alanin'],
  ['kosong', 'tRNA kosong', 'dua asam amino'],
  ['tRNA kosong', 'dua asam amino', 'kosong'],
  ['tRNA kosong', 'lima asam amino', 'kodon henti'],
  ['kosong', 'rantai lepas', 'faktor pelepas'],
] as const
const JENIS: Record<Mutasi, string> = { normal: 'Normal', senyap: 'Senyap', ganti: 'Ganti makna', henti: 'Henti', geser: 'Geser bingkai' }

const kini = (henti: readonly string[], t: unknown) => henti[Math.min(henti.length - 1, Math.round(Number(t)))]
const pesanKode = (a: Atur) => PESAN.slice(0, 8) + a.ketiga + PESAN.slice(9)

export function nama(bagian: string, a: Atur): string {
  if (bagian === 'gen') return a.lihat === 'alir' ? kini(ALIR, a.t) : Number(a.buka) > 0.5 ? 'DNA terbuka' : 'DNA dan RNA'
  if (bagian === 'transkripsi') return a.racun && Number(a.t) > 1.3 ? 'Macet karena racun' : kini(SALIN, a.t)
  if (bagian === 'matang') return a.pilih === 'lewati' && Number(a.t) > 2.6 ? 'Ekson 2 dilewati' : kini(RAPI, a.t)
  if (bagian === 'kode') return kini(BACA, a.t)
  if (bagian === 'translasi') return a.lihat === 'polisom' ? 'Polisom' : kini(RANGKAI, a.t)
  return a.lihat === 'sel' ? 'Sel darah merah' : a.jenis === 'normal' ? 'Urutan normal' : `Mutasi ${JENIS[a.jenis as Mutasi].toLowerCase()}`
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const geser = (x: number) => onAtur({ t: x })
  if (bagian === 'gen') {
    const alir = atur.lihat === 'alir'
    const n = Math.round(t)
    return (
      <>
        <Pilihan label="Yang dilihat" nilai={atur.lihat as 'alir'} isi={[['alir', 'Alur pesannya'], ['banding', 'DNA dan RNA']] as const} onUbah={(lihat) => onAtur({ lihat })} />
        {alir ? <Waktu label="Perjalanan pesan" nilai={t} henti={ALIR} onUbah={geser} /> : <Waktu label="Pilinan DNA" nilai={Number(atur.buka)} henti={['Terpilin', 'Terbuka']} onUbah={(buka) => onAtur({ buka })} />}
        {alir ? (
          <Hitungan isi={[['Pesannya berupa', ['DNA', 'mRNA', 'mRNA', 'protein'][n]], ['Letaknya', ['inti', 'inti', 'sitoplasma', 'sitoplasma'][n]], ['Yang bekerja', ['belum ada', 'RNA polimerase', 'pori inti', 'ribosom'][n]]]} />
        ) : (
          <Hitungan isi={[['Untai DNA', 2], ['Untai RNA', 1], ['Basa pembeda', 'T dan U']]} />
        )}
      </>
    )
  }
  if (bagian === 'transkripsi') {
    const racun = atur.racun === true
    const jadi = racun ? Math.min(t, 1.35) : t
    const basa = jadi < 0.95 ? 0 : Math.round(1 + Math.min(1, Math.max(0, (jadi - 1) / 1.7)) * 11)
    return (
      <>
        <Waktu label="Tahap transkripsi" nilai={t} henti={SALIN} onUbah={geser} />
        <Pilihan label="Racun jamur" nilai={racun ? 'ada' : 'tanpa'} isi={[['tanpa', 'Tanpa racun'], ['ada', 'Beri alfa-amanitin']] as const} onUbah={(r) => onAtur({ racun: r === 'ada' })} />
        <Hitungan isi={[['Panjang RNA', `${basa} basa`], ['Untai DNA', t > 0.8 && t < 2.8 ? 'terbuka sebagian' : 'tertutup'], ['Mesinnya', racun && t > 1.3 ? 'macet' : t < 0.6 ? 'mendekat' : t > 2.8 ? 'sudah lepas' : 'bekerja']]} />
      </>
    )
  }
  if (bagian === 'matang') {
    const lewati = atur.pilih === 'lewati'
    const beres = t > 2.95
    return (
      <>
        <Waktu label="Tahap pematangan mRNA" nilai={t} henti={RAPI} onUbah={geser} />
        <Pilihan label="Ekson yang dipakai" nilai={lewati ? 'lewati' : 'semua'} isi={[['semua', 'Pakai semua ekson'], ['lewati', 'Lewati ekson 2']] as const} onUbah={(pilih) => onAtur({ pilih })} />
        <Hitungan isi={[['Intron', beres ? 0 : 2], ['Ekson', beres && lewati ? '1 dan 3' : '1, 2, dan 3'], ['Siap dibaca ribosom', t > 3.6 ? 'ya' : 'belum']]} />
      </>
    )
  }
  if (bagian === 'kode') {
    const isi = kodon(pesanKode(atur), Number(atur.bingkai))
    const ke = Math.min(isi.length, Math.ceil(t - 0.02)) - 1
    const artinya = ke < 0 ? 'belum dibaca' : namaAsam(asam(isi[ke]))
    return (
      <>
        <Waktu label="Kodon yang dibaca" nilai={t} henti={BACA} onUbah={geser} />
        <Pilihan label="Titik mulai" nilai={String(atur.bingkai) as '0'} isi={[['0', 'Mulai dari AUG'], ['1', 'Lewat 1 huruf'], ['2', 'Lewat 2 huruf']] as const} onUbah={(b) => onAtur({ bingkai: Number(b) })} />
        <Pilihan label="Huruf ketiga kodon leusin" nilai={atur.ketiga as 'G'} isi={[['G', 'CUG'], ['A', 'CUA'], ['C', 'CUC'], ['U', 'CUU']] as const} onUbah={(ketiga) => onAtur({ ketiga })} />
        <Hitungan isi={[['Kodon', ke < 0 ? 'belum' : isi[ke]], ['Artinya', artinya], ['Tanda berhenti', isi.some((k) => asam(k) === HENTI) ? 'ada' : 'tidak terbaca']]} />
      </>
    )
  }
  if (bagian === 'translasi') {
    const polisom = atur.lihat === 'polisom'
    const [e, p, a] = KURSI[Math.round(t)]
    return (
      <>
        <Pilihan label="Yang dilihat" nilai={polisom ? 'polisom' : 'satu'} isi={[['satu', 'Satu ribosom'], ['polisom', 'Banyak ribosom']] as const} onUbah={(lihat) => onAtur({ lihat })} />
        {!polisom && <Waktu label="Tahap translasi" nilai={t} henti={RANGKAI} onUbah={geser} />}
        {polisom ? <Hitungan isi={[['mRNA', 1], ['Ribosom', 5], ['Protein sekaligus', 5]]} /> : <Hitungan isi={[['Situs E', e], ['Situs P', p], ['Situs A', a]]} />}
      </>
    )
  }
  const jenis = atur.jenis as Mutasi
  const rna = keRna(mutasikan(jenis))
  const ke7 = kodon(rna)[6]
  const panjang = jenis === 'henti' || jenis === 'geser' ? terjemah(rna).length : 147
  return (
    <>
      <Pilihan label="Jenis mutasi" nilai={jenis} isi={(Object.keys(JENIS) as Mutasi[]).map((j) => [j, JENIS[j].split(' ')[0]] as const)} onUbah={(j) => onAtur({ jenis: j })} />
      <Pilihan label="Yang dilihat" nilai={atur.lihat as 'rantai'} isi={[['rantai', 'Rantai asam amino'], ['sel', 'Sel darah merah']] as const} onUbah={(lihat) => onAtur({ lihat })} />
      <Hitungan isi={[['Kodon ketujuh', ke7], ['Artinya', namaAsam(asam(ke7))], ['Panjang rantai', `${panjang} dari 147`]]} />
    </>
  )
}
