import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { ruangInti } from './inti.ts'
import { latihanKemas, ruangKemas } from './kemas.ts'
import { latihanKlinik, ruangKlinik } from './klinik.ts'
import { latihanRibosom, ruangRibosom } from './ribosom.ts'
import { latihanSalin, ruangSalin } from './salin.ts'
import { latihanSunting, ruangSunting } from './sunting.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { salin: latihanSalin, sunting: latihanSunting, ribosom: latihanRibosom, kemas: latihanKemas, klinik: latihanKlinik }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  inti: ruangInti,
  salin: ruangSalin,
  sunting: ruangSunting,
  ribosom: ruangRibosom,
  kemas: ruangKemas,
  klinik: ruangKlinik,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
