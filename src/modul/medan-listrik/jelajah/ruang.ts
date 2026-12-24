import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { ruangAwan } from './awan.ts'
import { latihanBengkel, ruangBengkel } from './bengkel.ts'
import { latihanKapasitor, ruangKapasitor } from './kapasitor.ts'
import { latihanMenara, ruangMenara } from './menara.ts'
import { latihanNeraca, ruangNeraca } from './neraca.ts'
import { latihanPeta, ruangPeta } from './peta.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { bengkel: latihanBengkel, neraca: latihanNeraca, peta: latihanPeta, kapasitor: latihanKapasitor, menara: latihanMenara }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  awan: ruangAwan,
  bengkel: ruangBengkel,
  neraca: ruangNeraca,
  peta: ruangPeta,
  kapasitor: ruangKapasitor,
  menara: ruangMenara,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
