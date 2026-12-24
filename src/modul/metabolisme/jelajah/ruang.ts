import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanCerna, ruangCerna } from './cerna.ts'
import { ruangDaun } from './daun.ts'
import { latihanKrista, ruangKrista } from './krista.ts'
import { latihanMitokondria, ruangMitokondria } from './mitokondria.ts'
import { latihanStroma, ruangStroma } from './stroma.ts'
import { latihanTilakoid, ruangTilakoid } from './tilakoid.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { tilakoid: latihanTilakoid, stroma: latihanStroma, cerna: latihanCerna, mitokondria: latihanMitokondria, krista: latihanKrista }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  daun: ruangDaun,
  tilakoid: ruangTilakoid,
  stroma: ruangStroma,
  cerna: ruangCerna,
  mitokondria: ruangMitokondria,
  krista: ruangKrista,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
