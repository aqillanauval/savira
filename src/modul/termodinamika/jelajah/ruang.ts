import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanGerbong, ruangGerbong } from './gerbong.ts'
import { latihanKetel, ruangKetel } from './ketel.ts'
import { latihanKorek, ruangKorek } from './korek.ts'
import { ruangLokomotif } from './lokomotif.ts'
import { latihanRoda, ruangRoda } from './roda.ts'
import { latihanSilinder, ruangSilinder } from './silinder.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { korek: latihanKorek, ketel: latihanKetel, silinder: latihanSilinder, roda: latihanRoda, gerbong: latihanGerbong }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  lokomotif: ruangLokomotif,
  korek: ruangKorek,
  ketel: ruangKetel,
  silinder: ruangSilinder,
  roda: ruangRoda,
  gerbong: ruangGerbong,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
