import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanRakit, latihanTolak, ruangRakit, ruangTolak } from './meja.ts'
import { latihanPiring, ruangPiring } from './piring.ts'
import { ruangAir, ruangGaleri } from './terbang.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { tolak: latihanTolak, rakit: latihanRakit, piring: latihanPiring }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  air: ruangAir,
  tolak: ruangTolak,
  rakit: ruangRakit,
  galeri: ruangGaleri,
  piring: ruangPiring,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
