import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanDek, ruangDek } from './dek.ts'
import { ruangGelombang } from './gelombang.ts'
import { latihanKlinik, ruangKlinik } from './klinik.ts'
import { latihanRadar, ruangRadar } from './radar.ts'
import { latihanRadio, ruangRadio } from './radio.ts'
import { latihanSuar, ruangSuar } from './suar.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { radio: latihanRadio, radar: latihanRadar, dek: latihanDek, klinik: latihanKlinik, suar: latihanSuar }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  gelombang: ruangGelombang,
  radio: ruangRadio,
  radar: ruangRadar,
  dek: ruangDek,
  klinik: ruangKlinik,
  suar: ruangSuar,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
