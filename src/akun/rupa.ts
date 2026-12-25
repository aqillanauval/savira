import type { CSSProperties } from 'react'
import type { Rupa } from './aturan.ts'

/** Warna tiap teman Vira. `alas`: papan kartu dan dinding di belakangnya. Badan langit memakai warna asli Vira di scenes/vira.ts. */
export const WARNA_RUPA: Record<Rupa, { alas: string; helm: string; tua: string; utama: string; muda: string; antena: string }> = {
  langit: { alas: '#a9d6fb', helm: '#fbfcff', tua: '#123c8f', utama: '#1967d6', muda: '#cfe8fd', antena: '#8fdcfb' },
  daun: { alas: '#a8e3a0', helm: '#a8e3a0', tua: '#12603c', utama: '#177a43', muda: '#d9f7b8', antena: '#c8f27e' },
  bara: { alas: '#ffb79b', helm: '#ff9c78', tua: '#8a2413', utama: '#c23a1c', muda: '#ffd3a1', antena: '#ffc53d' },
  lebah: { alas: '#ffe48a', helm: '#ffd94f', tua: '#3a2c12', utama: '#8f5a00', muda: '#fff1b0', antena: '#fff1b0' },
  anggur: { alas: '#d3c0ff', helm: '#c6adff', tua: '#3b2082', utama: '#7443d8', muda: '#e9ddff', antena: '#ff9ede' },
  salju: { alas: '#bdeaf0', helm: '#f7fdff', tua: '#2b5d70', utama: '#27798c', muda: '#cdf4f8', antena: '#ffffff' },
  arang: { alas: '#b9b3c0', helm: '#6c6672', tua: '#1f1c1d', utama: '#4a4550', muda: '#ffd48a', antena: '#ffc53d' },
  delima: { alas: '#ffc3d4', helm: '#ffafc6', tua: '#80163f', utama: '#c22258', muda: '#ffdbe6', antena: '#fff1b0' },
}
/** Warna dinding untuk CSS. */
export const gayaRupa = (r: Rupa) => ({ '--alas': WARNA_RUPA[r].alas, '--rupa': WARNA_RUPA[r].utama }) as CSSProperties
