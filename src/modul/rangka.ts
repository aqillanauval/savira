import * as THREE from 'three'
import type { Adegan, Label } from '../scenes/label.ts'

const { clamp, damp } = THREE.MathUtils

/** Adegan dengan satu penggeser `t`, yang mengejar nilainya dengan halus. `batas`: sejauh mana ia boleh berjalan sekarang. */
export function rangkaAdegan(kotak: Adegan['kotak'], awal: Adegan['awal'], grup: THREE.Group, maks: number, letak: (t: number, waktu: number) => Label[], saatDiatur?: (a: Parameters<Adegan['atur']>[0], langsung: boolean) => boolean | void, batas?: () => number): Adegan {
  let [t, tuju] = [0, 0]
  const ujungnya = () => Math.min(tuju, batas?.() ?? maks)
  const adegan: Adegan = {
    grup,
    kotak,
    awal,
    tetap: true,
    label: [],
    atur(a, langsung) {
      if (a.t !== undefined) tuju = clamp(Number(a.t), 0, maks)
      const loncat = saatDiatur?.(a, langsung)
      if (langsung || loncat) t = ujungnya()
      adegan.label = letak(t, 0)
    },
    detak(dt, waktu) {
      if (!dt) return
      t = damp(t, ujungnya(), 9, dt)
      adegan.label = letak(t, waktu)
    },
  }
  return adegan
}
