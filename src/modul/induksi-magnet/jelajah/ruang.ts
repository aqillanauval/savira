import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanKota, ruangKota } from './kota.ts'
import { latihanMagnet, ruangKumparan, ruangLenz } from './meja.ts'
import { ruangMedan, ruangPembangkit } from './terbang.ts'

const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  medan: ruangMedan,
  kumparan: ruangKumparan,
  lenz: ruangLenz,
  pembangkit: ruangPembangkit,
  kota: ruangKota,
  latihan: (alat, untuk) => (untuk === 'kota' ? latihanKota(alat) : latihanMagnet(alat, untuk)),
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
