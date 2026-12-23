export type Titik = { x: number; y: number; z?: number }

const jarak = (a: Titik, b: Titik) => Math.hypot(a.x - b.x, a.y - b.y)

/** Jarak ibu jari ke telunjuk dibagi ukuran telapak, supaya tidak bergantung jarak ke kamera.
 *  `rasio` = lebar / tinggi frame, karena landmark dinormalisasi per sumbu. */
export function rasioCubit(t: Titik[], rasio = 1) {
  const k = (p: Titik) => ({ x: p.x * rasio, y: p.y })
  return jarak(k(t[4]), k(t[8])) / (jarak(k(t[0]), k(t[9])) || 1)
}

/** Dua ambang: aktif di bawah 0,28 dan baru lepas di atas 0,40. Disetel ulang dari hasil percobaan. */
export const cubitBerikut = (aktif: boolean, r: number, masuk = 0.28, lepas = 0.4) => (aktif ? r <= lepas : r < masuk)

/** Area tengah frame (80%) dipetakan ke seluruh layar, dengan sumbu x dicerminkan. */
export function keLayar(p: Titik, lebar: number, tinggi: number, area = 0.8) {
  const skala = (v: number) => Math.min(1, Math.max(0, (v - (1 - area) / 2) / area))
  return { x: skala(1 - p.x) * lebar, y: skala(p.y) * tinggi }
}

/** Filter One Euro (Casiez dkk., 2012): halus saat diam, cepat saat bergerak. */
export function buatOneEuro(minCutoff = 1.2, beta = 0.02, dCutoff = 1) {
  let x: number | undefined
  let dx = 0
  let t0 = 0
  const alpha = (cutoff: number, dt: number) => 1 / (1 + 1 / (2 * Math.PI * cutoff) / dt)
  return (nilai: number, tMs: number) => {
    const dt = (tMs - t0) / 1000
    if (x === undefined || dt <= 0) {
      x ??= nilai
      t0 = tMs
      return x
    }
    t0 = tMs
    dx += alpha(dCutoff, dt) * ((nilai - x) / dt - dx)
    x += alpha(minCutoff + beta * Math.abs(dx), dt) * (nilai - x)
    return x
  }
}
