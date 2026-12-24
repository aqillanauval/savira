import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { latihanBengkel, ruangBengkel } from './bengkel.ts'
import { latihanGardu, ruangGardu } from './gardu.ts'
import { latihanGerbong, ruangGerbong } from './gerbong.ts'
import { ruangKota } from './kota.ts'
import { latihanMenara, ruangMenara } from './menara.ts'
import { latihanTerowongan, ruangTerowongan } from './terowongan.ts'

const LATIHAN: Record<string, (alat: Alat) => Ruang> = { gerbong: latihanGerbong, bengkel: latihanBengkel, terowongan: latihanTerowongan, gardu: latihanGardu, menara: latihanMenara }
const BUAT: Record<string, (alat: Alat, untuk: string) => Ruang> = {
  latihan: (alat, untuk) => LATIHAN[untuk](alat),
  kota: ruangKota,
  gerbong: ruangGerbong,
  bengkel: ruangBengkel,
  terowongan: ruangTerowongan,
  gardu: ruangGardu,
  menara: ruangMenara,
}
export const buatRuang = (id: string, alat: Alat, untuk = id) => BUAT[id](alat, untuk)
