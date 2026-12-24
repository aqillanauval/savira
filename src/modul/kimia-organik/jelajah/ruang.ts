import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanDapur, ruangDapur } from './dapur.ts'
import { latihanGugus, ruangGugus } from './gugus.ts'
import { latihanIsomer, ruangIsomer } from './isomer.ts'
import { ruangKebun } from './kebun.ts'
import { latihanMenara, ruangMenara } from './menara.ts'
import { latihanRantai, ruangRantai } from './rantai.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { rantai: latihanRantai, menara: latihanMenara, isomer: latihanIsomer, gugus: latihanGugus, dapur: latihanDapur }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  kebun: () => ruangKebun(),
  rantai: ruangRantai,
  menara: ruangMenara,
  isomer: ruangIsomer,
  gugus: ruangGugus,
  dapur: ruangDapur,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
