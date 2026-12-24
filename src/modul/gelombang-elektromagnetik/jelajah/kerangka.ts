/** Kerangka ruang kerja, diisi aturan dan model pelajaran modul ini. */
import { kerjaUntuk, modelUntuk } from '../../jelajah/kerangka.ts'
import { buatAdegan } from '../adegan.ts'
import { ruangIsi } from './aturan.ts'

export * from '../../jelajah/kerangka.ts'
export const buatKerja = kerjaUntuk(ruangIsi)
export const buatModel = modelUntuk(buatAdegan)
