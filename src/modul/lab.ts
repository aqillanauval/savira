import type { ComponentType } from 'react'
import type { Adegan } from '../scenes/label.ts'
import type { Atur } from './jenis.ts'

export type SisipProps = { onAtur: (a: Atur) => void }
export type KendaliProps = SisipProps & { bagian: string; atur: Atur }

/** Bagian hidup sebuah modul: model 3D, kendalinya, dan alat kecil di dalam penjelasan. */
export type Lab = {
  /** Diimpor belakangan supaya teksnya tampil lebih dulu. */
  adegan: () => Promise<{ buatAdegan: (bagian: string) => Adegan }>
  Kendali: ComponentType<KendaliProps>
  /** Nama keadaan yang sedang tampil, misalnya "Metafase". */
  nama: (bagian: string, atur: Atur) => string
  /** Apa yang disederhanakan di model. */
  catatan: (bagian: string) => string
  sisip: Record<string, ComponentType<SisipProps>>
  /** Model di sampul modul. */
  sampul: { bagian: string; atur: Atur }
}
