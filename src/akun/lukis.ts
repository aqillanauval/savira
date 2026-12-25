import type { Rupa } from './aturan.ts'

/** Tulisan di Kartu Lab. Digambar sekali di kanvas 2D, lalu ditempel ke model 3D dan dipakai lagi untuk kartu yang diunduh. */
export type DataKartu = { nama: string; kelas: string; rupa: Rupa; /** Misalnya pangkat. */ ket?: string; kode?: string }

const TINTA = '#1f1c1d'
const KERTAS = '#fffcf4'
const JUDUL = "Anton, Impact, sans-serif"
const ISI = "'Plus Jakarta Sans Variable', system-ui, sans-serif"

/** Huruf webnya harus sudah ada sebelum kanvasnya digambar. */
export const siapkanHuruf = () => Promise.all([document.fonts.load(`40px Anton`), document.fonts.load(`700 40px 'Plus Jakarta Sans Variable'`)]).catch(() => [])

function pas(c: CanvasRenderingContext2D, teks: string, huruf: string, besar: number, lebar: number) {
  for (let u = besar; u > 12; u -= 4) {
    c.font = `${u}px ${huruf}`
    if (c.measureText(teks).width <= lebar) return u
  }
  return 12
}

/** Pita gel elektroforesis yang selalu sama untuk nama yang sama, seperti sidik DNA. */
function pita(c: CanvasRenderingContext2D, nama: string, x: number, y: number, w: number, h: number, warna: string) {
  c.fillStyle = TINTA
  c.fillRect(x, y, w, h)
  c.fillStyle = warna
  let s = 7
  for (const k of nama.toLowerCase()) s = (s * 31 + k.charCodeAt(0)) % 2147483647
  for (let i = x + 14; i < x + w - 14; ) {
    s = (s * 48271) % 2147483647
    const tebal = 5 + (s % 4) * 5
    if (s % 5) c.fillRect(i, y + 10, Math.min(tebal, x + w - 14 - i), h - 20)
    i += tebal + 6 + ((s >> 5) % 3) * 6
  }
}

/** Muka saku: 1024 x 640. */
export function lukisDepan(c: CanvasRenderingContext2D, d: DataKartu, warna: { utama: string; muda: string }) {
  const [w, h] = [1024, 640]
  c.fillStyle = KERTAS
  c.fillRect(0, 0, w, h)
  c.fillStyle = warna.utama
  c.fillRect(0, 0, w, 104)
  c.fillStyle = '#ffffff'
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.font = `54px ${JUDUL}`
  c.fillText('KARTU LAB', 56, 56)
  c.textAlign = 'right'
  c.fillText('SAVIRA', w - 56, 56)
  c.fillStyle = TINTA
  c.fillRect(0, 100, w, 8)
  c.textAlign = 'left'
  const nama = d.nama || 'Namamu'
  c.globalAlpha = d.nama ? 1 : 0.32
  pas(c, nama, JUDUL, 184, w - 112)
  c.fillText(nama, 56, 262)
  c.globalAlpha = 1
  c.font = `700 52px ${ISI}`
  c.fillText(`Kelas ${d.kelas || '...'}`, 56, 420)
  if (d.ket) {
    c.textAlign = 'right'
    c.fillText(d.ket, w - 56, 420)
  }
  pita(c, nama, 56, 492, w - 112, 92, warna.muda)
}

/** Belakang kartu: 832 x 1280. Kode pemulihan, atau pesan untuk penemunya. */
export function lukisBelakang(c: CanvasRenderingContext2D, d: DataKartu, warna: { utama: string; muda: string }) {
  const [w, h] = [832, 1280]
  c.clearRect(0, 0, w, h)
  c.beginPath()
  c.roundRect(44, 150, w - 88, h - 200, 28)
  c.fillStyle = KERTAS
  c.fill()
  c.lineWidth = 9
  c.strokeStyle = TINTA
  c.stroke()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = TINTA
  if (d.kode) {
    c.font = `76px ${JUDUL}`
    c.fillText('KODE PEMULIHAN', w / 2, 236)
    pas(c, d.nama, ISI, 48, w - 200)
    c.fillText(d.nama, w / 2, 312)
    d.kode.split('-').forEach((k, i) => {
      const y = 420 + i * 158
      c.fillStyle = warna.muda
      c.fillRect(130, y - 66, w - 260, 132)
      c.fillStyle = TINTA
      c.font = `116px ${JUDUL}`
      // Hurufnya direnggangkan supaya tidak tertukar saat disalin.
      ;[...k].forEach((x, j) => c.fillText(x, w / 2 + (j - 1.5) * 122, y + 4))
    })
    c.font = `700 40px ${ISI}`
    c.fillText('Pembuka akun kalau lupa', w / 2, 1066)
    c.fillText('kata sandi. Jangan dibagikan.', w / 2, 1120)
    return
  }
  c.font = `120px ${JUDUL}`
  c.fillText('SAVIRA', w / 2, 470)
  c.font = `700 44px ${ISI}`
  c.fillText('Kalau kamu menemukan', w / 2, 660)
  c.fillText('kartu ini, kembalikan ke', w / 2, 718)
  const nama = d.nama || 'pemiliknya'
  pas(c, nama, JUDUL, 104, w - 200)
  c.fillText(nama, w / 2, 830)
  pita(c, nama, 130, 960, w - 260, 110, warna.muda)
}

/** Mengunduh sisi belakang kartu sebagai gambar, supaya kodenya bisa disimpan di galeri. */
export async function unduhKode(d: DataKartu, warna: { alas: string; utama: string; muda: string }) {
  await siapkanHuruf()
  const k = Object.assign(document.createElement('canvas'), { width: 832, height: 1280 })
  const c = k.getContext('2d')!
  lukisBelakang(c, d, warna)
  c.globalCompositeOperation = 'destination-over'
  c.fillStyle = warna.alas
  c.fillRect(0, 0, 832, 1280)
  const isi = await new Promise<Blob | null>((r) => k.toBlob(r, 'image/png'))
  if (!isi) return false
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(isi), download: `kode-savira-${d.nama}.png` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  return true
}
