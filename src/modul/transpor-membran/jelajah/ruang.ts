import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanDarah, ruangDarah } from './darah.ts'
import { ruangDinding } from './dinding.ts'
import { latihanGerbang, ruangGerbang } from './gerbang.ts'
import { latihanPompa, ruangPompa } from './pompa.ts'
import { latihanPutih, ruangPutih } from './putih.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { gerbang: latihanGerbang, darah: latihanDarah, pompa: latihanPompa, putih: latihanPutih }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  dinding: ruangDinding,
  gerbang: ruangGerbang,
  darah: ruangDarah,
  pompa: ruangPompa,
  putih: ruangPutih,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
