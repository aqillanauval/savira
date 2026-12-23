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
export function keLayar(p: Titik, lebar: number, tinggi: number, area = 0.8, areaY = area) {
  const skala = (v: number, a: number) => Math.min(1, Math.max(0, (v - (1 - a) / 2) / a))
  return { x: skala(1 - p.x, area) * lebar, y: skala(p.y, areaY) * tinggi }
}

/** Gerakan tangan yang dikenali. Tiap gerakan punya satu arti di layar. */
export type Isyarat = 'tunjuk' | 'telapak' | 'cubit' | 'dua' | 'kepal' | 'jempol'

const ruas = (a: Titik, b: Titik) => Math.hypot(a.x - b.x, a.y - b.y, (a.z ?? 0) - (b.z ?? 0))

/**
 * Mengenali gerakan dari 21 titik tiga dimensi, dengan y ke bawah seperti `worldLandmarks` MediaPipe.
 * `celah`: hasil `rasioCubit` dari gambarnya. `lama`: gerakan sebelumnya, supaya cubitan tidak lepas karena getaran.
 * Ambangnya diukur dari 13 tangan di foto contoh MediaPipe: jari lurus 1,19 ke atas, jari terlipat 1,0 ke bawah.
 */
export function kenali(t: Titik[], celah: number, lama: Isyarat | null = null): Isyarat | null {
  const telapak = ruas(t[0], t[9]) || 1
  const [telunjuk, tengah, manis, kelingking] = [5, 9, 13, 17].map((p) => ruas(t[0], t[p + 3]) / (ruas(t[0], t[p + 1]) || 1) > 1.1)
  // Pada kepalan, ujung telunjuk masuk ke telapak. Pada cubitan, ujungnya tetap menjauh.
  const masuk = ruas(t[8], t[5]) / telapak < 0.45
  if (!masuk && cubitBerikut(lama === 'cubit', celah)) return 'cubit'
  if (!telunjuk && !tengah && !manis && !kelingking) {
    const keluar = ruas(t[4], t[5]) / telapak > 0.55 && ruas(t[4], t[17]) > ruas(t[2], t[17]) * 1.1
    if (!keluar) return masuk ? 'kepal' : null
    return (t[5].y - t[4].y) / telapak > 0.35 ? 'jempol' : null
  }
  if (telunjuk && !manis && !kelingking) return tengah ? 'dua' : 'tunjuk'
  return tengah && manis && (telunjuk || kelingking) ? 'telapak' : null
}

/** Gerakan baru dipakai setelah bertahan sebentar, jadi pose yang hanya terlewati tidak ikut terbaca. */
export function buatPenetap(tetap = 110, kosong = 260) {
  let kini: Isyarat | null = null
  let calon: Isyarat | null = null
  let sejak = 0
  return (baru: Isyarat | null, tMs: number) => {
    if (baru !== calon) [calon, sejak] = [baru, tMs]
    if (calon !== kini && tMs - sejak >= (calon ? tetap : kosong)) kini = calon
    return kini
  }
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
