import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCompress } from '@fortawesome/free-solid-svg-icons'
import { Tombol } from '../../beranda/komponen.tsx'
import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu, tulis } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { DOMAIN, PENGIKAT, PILIH_POLAR, cariMolekul, dorongan, molekul, pasanganBebas, sudutEmpat, tipe, type Banyak, type Pengikat } from './susunan.ts'

const BANYAK = ['2 domain', '3 domain', '4 domain', '5 domain', '6 domain'] as const
const TAHAP = ['Atom sendiri', 'Hidrogen mendekat', 'Berikatan', 'Pasangan bebas'] as const
const KEKUATAN = ['Sama kuat', 'Seperti kenyataan', 'Dua kali lipat'] as const
/** Pasangan bebas paling banyak yang punya contoh molekul. */
const PEB_MAKS: Record<Banyak, number> = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 2 }

const domainKini = (a: Atur) => (2 + Math.round(Number(a.t))) as Banyak
const bentukKini = (a: Atur) => molekul(cariMolekul(Number(a.n), Number(a.e)) ?? 'CO2')

export function nama(bagian: string, a: Atur): string {
  if (bagian === 'domain') return DOMAIN[domainKini(a)].nama
  if (bagian === 'bebas') {
    const u = PENGIKAT[a.unsur as Pengikat]
    return Number(a.t) < 1.5 ? `Atom ${u.nama}` : u.sebut
  }
  if (bagian === 'bentuk') return bentukKini(a).bentuk
  return molekul(String(a.mol)).nama
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  if (bagian === 'domain') {
    const n = domainKini(atur)
    return (
      <>
        <Waktu label="Banyaknya domain elektron" nilai={t} henti={BANYAK} onUbah={(x) => onAtur({ t: x })} />
        <div className="m-tombol-baris">
          <Tombol jenis="kedua" onClick={() => onAtur({ acak: Number(atur.acak) + 1 })}>
            <FontAwesomeIcon icon={faCompress} aria-hidden /> Desakkan ke satu sisi
          </Tombol>
        </div>
        <Pilihan label="Tampilan domain" nilai={atur.lihat as 'balon'} isi={[['balon', 'Balon'], ['elektron', 'Pasangan elektron']] as const} onUbah={(lihat) => onAtur({ lihat })} />
        <Hitungan isi={[['Banyaknya domain', n], ['Sudut antardomain', DOMAIN[n].sudut]]} />
      </>
    )
  }
  if (bagian === 'bebas') {
    const u = PENGIKAT[atur.unsur as Pengikat]
    const sisa = pasanganBebas(u.valensi, u.sela)
    return (
      <>
        <Waktu label="Tahap berikatan" nilai={t} henti={TAHAP} onUbah={(x) => onAtur({ t: x })} />
        <Pilihan label="Atom pusat" nilai={atur.unsur as Pengikat} isi={(Object.keys(PENGIKAT) as Pengikat[]).map((id) => [id, PENGIKAT[id].nama] as const)} onUbah={(unsur) => onAtur({ unsur })} />
        <Hitungan isi={[['Elektron valensi', u.valensi], ['Dipakai berikatan', u.sela], ['Pasangan bebas', `(${u.valensi} − ${u.sela}) : 2 = ${sisa}`]]} />
      </>
    )
  }
  if (bagian === 'bentuk') {
    const [n, e] = [Number(atur.n) as Banyak, Number(atur.e)]
    const x = bentukKini(atur)
    return (
      <>
        <Pilihan label="Banyaknya domain" nilai={String(n)} isi={[['2', '2 domain'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']] as const} onUbah={(b) => onAtur({ n: Number(b), e: Math.min(e, PEB_MAKS[Number(b) as Banyak]) })} />
        <Pilihan label="Banyaknya pasangan bebas" nilai={String(e)} isi={[PEB_MAKS[n] ? '0 PEB' : 'Tanpa pasangan bebas', '1', '2', '3'].slice(0, PEB_MAKS[n] + 1).map((k, i) => [String(i), k] as const)} onUbah={(b) => onAtur({ e: Number(b) })} />
        <Pilihan label="Yang ditampilkan" nilai={atur.awan === false ? 'atom' : 'semua'} isi={[['semua', 'Semua domain'], ['atom', 'Atomnya saja']] as const} onUbah={(b) => onAtur({ awan: b === 'semua' })} />
        <Hitungan isi={[['Molekul', x.rumus], ['Tipe', tipe(x)], ['Susunan domain', DOMAIN[n].nama], ['Sudut ikatan', x.sudut]]} />
      </>
    )
  }
  if (bagian === 'sudut') {
    const x = molekul(String(atur.mol))
    const kuat = dorongan(t)
    return (
      <>
        <Waktu label="Kekuatan dorong pasangan bebas" nilai={t} henti={KEKUATAN} onUbah={(b) => onAtur({ t: b })} />
        <Pilihan label="Molekul" nilai={atur.mol as 'H2O'} isi={[['CH4', 'CH₄'], ['NH3', 'NH₃'], ['H2O', 'H₂O']] as const} onUbah={(mol) => onAtur({ mol })} />
        <Hitungan isi={[['Pasangan bebas', x.bebas], ['Dorongannya', x.bebas ? `${tulis(kuat, 2)} kali` : 'tidak ada'], ['Sudut ikatan', `${tulis(sudutEmpat(x.bebas, kuat))}°`]]} />
      </>
    )
  }
  const x = molekul(String(atur.mol))
  return (
    <>
      <div className="m-molekul" role="group" aria-label="Molekul">
        {PILIH_POLAR.map((id) => (
          <button key={id} type="button" aria-pressed={atur.mol === id} onClick={() => onAtur({ mol: id })}>
            {molekul(id).rumus}
          </button>
        ))}
      </div>
      <div className="m-sebaris">
        <Pilihan label="Medan listrik" nilai={atur.medan ? 'nyala' : 'mati'} isi={[['mati', 'Tanpa medan'], ['nyala', 'Medan listrik']] as const} onUbah={(m) => onAtur({ medan: m === 'nyala' })} />
        <Pilihan label="Panah tarikan" nilai={atur.panah === false ? 'mati' : 'nyala'} isi={[['nyala', 'Dengan panah'], ['mati', 'Tanpa panah']] as const} onUbah={(p) => onAtur({ panah: p === 'nyala' })} />
      </div>
      <Hitungan isi={[['Bentuk', x.bentuk], ['Jumlah tarikan', x.polar ? 'ada sisanya' : 'nol'], ['Momen dipol', `${tulis(x.dipol ?? 0, 2)} D`]]} />
    </>
  )
}
