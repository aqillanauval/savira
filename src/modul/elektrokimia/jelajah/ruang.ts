import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanBaterai, ruangBaterai } from './baterai.ts'
import { latihanKarat, ruangKarat } from './karat.ts'
import { ruangPantai } from './pantai.ts'
import { latihanRedoks, ruangRedoks } from './redoks.ts'
import { latihanSel, ruangSel } from './sel.ts'
import { latihanSepuh, ruangSepuh } from './sepuh.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { redoks: latihanRedoks, sel: latihanSel, baterai: latihanBaterai, sepuh: latihanSepuh, karat: latihanKarat }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  pantai: () => ruangPantai(),
  redoks: ruangRedoks,
  sel: ruangSel,
  baterai: ruangBaterai,
  sepuh: ruangSepuh,
  karat: ruangKarat,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
