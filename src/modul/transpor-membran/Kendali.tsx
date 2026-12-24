import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown } from '@fortawesome/free-solid-svg-icons'
import { Tombol } from '../../beranda/komponen.tsx'
import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, Waktu, tulis } from '../kendali.tsx'
import type { KendaliProps } from '../lab.ts'
import { BUTIR, NASIB, diKanan, kadar, nasib, volume, type JenisSel } from './hitung.ts'

const SUSUN = ['Fosfolipid tercerai', 'Dua lapis', 'Protein tertanam', 'Membran lengkap'] as const
const SEBAR = ['Mulai', 'Menyebar', 'Hampir rata', 'Seimbang'] as const
const TONIK = ['Hipotonik', 'Isotonik', 'Hipertonik'] as const
const PUTARAN = { pompa: ['Tiga Na⁺ menempel', 'ATP dipecah', 'Na⁺ dilepas ke luar', 'Dua K⁺ menempel', 'Fosfat lepas', 'K⁺ dilepas ke dalam'], gandeng: ['Natrium menumpuk di luar', 'Dua Na⁺ dan glukosa menempel', 'Membuka ke dalam', 'Dilepas, air menyusul'] } as const
const TELAN = ['Menempel', 'Melekuk', 'Menutup', 'Menjadi vesikel'] as const
const CARA = { fagositosis: TELAN, reseptor: TELAN, eksositosis: ['Vesikel mendekat', 'Menempel', 'Menyatu', 'Isinya keluar'] } as const
const ZAT = { O2: ['O₂', 'kecil, nonpolar', 'lewat'], air: ['Air', 'kecil, polar', 'lewat, pelan'], glukosa: ['Glukosa', 'besar, polar', 'terpental'], Na: ['Ion Na⁺', 'bermuatan', 'terpental'] } as const

const kini = (henti: readonly string[], t: unknown) => henti[Math.min(henti.length - 1, Math.round(Number(t)))]

export function nama(bagian: string, a: Atur): string {
  if (bagian === 'membran') return kini(SUSUN, a.t)
  if (bagian === 'difusi') return a.zat !== 'O2' && !a.protein ? 'Tertahan' : kini(SEBAR, a.t)
  if (bagian === 'osmosis') return NASIB[nasib(a.sel as JenisSel, kadar(Number(a.t)))]
  if (bagian === 'aktif') return a.mesin === 'pompa' && a.atp === false && Number(a.t) > 0.3 ? 'Macet tanpa ATP' : kini(PUTARAN[a.mesin as 'pompa'], a.t)
  return kini(CARA[a.cara as 'reseptor'], a.t)
}

export function Kendali({ bagian, atur, onAtur }: KendaliProps) {
  const t = Number(atur.t)
  const geser = (x: number) => onAtur({ t: x })
  if (bagian === 'membran') {
    const [zat, sifat, hasil] = ZAT[atur.uji as keyof typeof ZAT]
    const siap = t > 0.9
    return (
      <>
        <Waktu label="Tahap penyusunan membran" nilai={t} henti={SUSUN} onUbah={geser} />
        <Pilihan label="Zat yang diuji" nilai={atur.uji as keyof typeof ZAT} isi={(Object.keys(ZAT) as (keyof typeof ZAT)[]).map((z) => [z, ZAT[z][0]] as const)} onUbah={(uji) => onAtur({ uji, lepas: 0 })} />
        <div className="m-tombol-baris">
          <Tombol jenis="kedua" disabled={!siap} onClick={() => onAtur({ lepas: Number(atur.lepas) + 1 })}>
            <FontAwesomeIcon icon={faArrowDown} aria-hidden /> {siap ? `Lepaskan ${zat}` : 'Susun membrannya dulu'}
          </Tombol>
        </div>
        <Hitungan isi={[['Zat', zat], ['Sifatnya', sifat], ['Di lapisan lemak', Number(atur.lepas) ? hasil : 'belum diuji']]} />
      </>
    )
  }
  if (bagian === 'difusi') {
    const lewat = atur.zat === 'O2' || atur.protein === true
    const kanan = diKanan(t, lewat, atur.panas === true)
    return (
      <>
        <Waktu label="Waktu" nilai={t} henti={SEBAR} onUbah={geser} />
        <Pilihan label="Zat" nilai={atur.zat as 'O2'} isi={[['O2', 'Oksigen'], ['glukosa', 'Glukosa'], ['Na', 'Ion Na⁺']] as const} onUbah={(zat) => onAtur({ zat, t: 0 })} />
        <div className="m-sebaris">
          <Pilihan label="Protein membran" nilai={atur.protein ? 'ada' : 'tanpa'} isi={[['tanpa', 'Tanpa protein'], ['ada', 'Pasang protein']] as const} onUbah={(p) => onAtur({ protein: p === 'ada' })} />
          <Pilihan label="Suhu" nilai={atur.panas ? 'panas' : 'biasa'} isi={[['biasa', 'Suhu biasa'], ['panas', 'Dipanaskan']] as const} onUbah={(p) => onAtur({ panas: p === 'panas' })} />
        </div>
        <Hitungan isi={[['Kiri', BUTIR - kanan], ['Kanan', kanan], ['Selisih', BUTIR - 2 * kanan]]} />
      </>
    )
  }
  if (bagian === 'osmosis') {
    const c = kadar(t)
    return (
      <>
        <Waktu label="Larutan di luar sel" nilai={t} henti={TONIK} onUbah={geser} />
        <Pilihan label="Sel" nilai={atur.sel as JenisSel} isi={[['darah', 'Sel darah merah'], ['tumbuhan', 'Sel tumbuhan']] as const} onUbah={(sel) => onAtur({ sel })} />
        <Hitungan isi={[['Garam di luar', `${tulis(c)}%`], ['Volume isi sel', atur.sel === 'tumbuhan' && volume(c) > 1 ? 'penuh, ditahan dinding' : volume(c) > 1.6 ? 'lewat batas' : `${tulis(volume(c) * 100, 0)}%`], ['Larutannya', t < 0.85 ? 'hipotonik' : t > 1.15 ? 'hipertonik' : 'isotonik']]} />
      </>
    )
  }
  if (bagian === 'aktif') {
    const mesin = atur.mesin as 'pompa' | 'gandeng'
    const macet = mesin === 'pompa' && !atur.atp
    return (
      <>
        <Waktu key={mesin} label={mesin === 'pompa' ? 'Tahap pompa' : 'Tahap kotranspor'} nilai={t} henti={PUTARAN[mesin]} onUbah={geser} />
        <Pilihan label="Mesin" nilai={mesin} isi={[['pompa', 'Pompa Na⁺/K⁺'], ['gandeng', 'Kotranspor glukosa']] as const} onUbah={(m) => onAtur({ mesin: m, t: 0 })} />
        {mesin === 'pompa' && <Pilihan label="Persediaan ATP" nilai={atur.atp ? 'ada' : 'habis'} isi={[['ada', 'ATP tersedia'], ['habis', 'ATP habis']] as const} onUbah={(p) => onAtur({ atp: p === 'ada', t: 0 })} />}
        <Hitungan isi={mesin === 'pompa' ? [['ATP terpakai', !macet && t > 0.75 ? 1 : 0], ['Na⁺ keluar', !macet && t > 1.9 ? 3 : 0], ['K⁺ masuk', !macet && t > 4.9 ? 2 : 0]] : [['Na⁺ masuk', t > 2.8 ? 2 : 0], ['Glukosa masuk', t > 2.8 ? 1 : 0], ['ATP langsung', 'tidak dipakai']]} />
      </>
    )
  }
  const cara = atur.cara as keyof typeof CARA
  return (
    <>
      <Waktu key={cara} label="Tahap" nilai={t} henti={CARA[cara]} onUbah={geser} />
      <Pilihan label="Cara" nilai={cara} isi={[['fagositosis', 'Fagositosis'], ['reseptor', 'Dengan reseptor'], ['eksositosis', 'Eksositosis']] as const} onUbah={(c) => onAtur({ cara: c, t: 0 })} />
      <Hitungan isi={[['Arahnya', cara === 'eksositosis' ? 'keluar dari sel' : 'masuk ke sel'], ['Muatannya', { fagositosis: 'bakteri', reseptor: 'LDL', eksositosis: 'hormon' }[cara]], ['Energi sel', 'dipakai']]} />
    </>
  )
}
