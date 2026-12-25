/** Ukuran tiap model, sebagai pangkat sepuluh dalam meter: magnet 5 cm, sel 20 µm, molekul air 0,3 nm. */
export const UKURAN = [5e-2, 2e-5, 3e-10].map(Math.log10)

const SATUAN = [
  [0, 'm'],
  [-2, 'cm'],
  [-3, 'mm'],
  [-6, 'µm'],
  [-9, 'nm'],
] as const
export const TANDA = SATUAN.map(([pangkat, nama]) => ({ pangkat, nama }))

/** Pangkat sepuluh pada kedalaman 0 sampai 2. */
export function pangkatPada(dalam: number) {
  const i = Math.min(Math.floor(dalam), UKURAN.length - 2)
  return UKURAN[i] + (UKURAN[i + 1] - UKURAN[i]) * (dalam - i)
}

/** Menulis ukuran dengan satuan yang wajar dibaca, misalnya "20 µm". */
export function bacaUkuran(pangkat: number) {
  const [dasar, nama] = SATUAN.find(([p]) => pangkat >= p - 1e-9) ?? SATUAN[SATUAN.length - 1]
  const nilai = Number((10 ** (pangkat - dasar)).toPrecision(pangkat - dasar >= 1 ? 2 : 1))
  // Angkanya tidak pernah sampai ribuan. Pemformat bawaan perlu puluhan milidetik saat pertama dipakai, tepat ketika halaman dibuka.
  return `${String(nilai).replace('.', ',')} ${nama}`
}
