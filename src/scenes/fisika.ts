const LEBAR = 0.9

/** GGL relatif -1..1 dari magnet di posisi x (satuan adegan) dengan kecepatan v (-1..1).
    Fluks didekati kurva lonceng yang puncaknya di tengah kumparan; GGL = -dΦ/dt. */
export function gglRelatif(x: number, v: number) {
  const puncak = Math.SQRT1_2 * Math.exp(-0.5) // nilai terbesar u·exp(-u²)
  const u = x / LEBAR
  return ((u * Math.exp(-u * u)) / puncak) * v
}

const SETENGAH = ((104.5 / 2) * Math.PI) / 180
/** Arah kedua ikatan O-H pada molekul air, sudut H-O-H 104,5°. */
export const ARAH_H = [-1, 1].map((s) => [s * Math.sin(SETENGAH), -Math.cos(SETENGAH), 0] as const)
