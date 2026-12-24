/** Markdown ringan yang boleh dipakai Vira. Hasilnya pohon data, bukan HTML, jadi teks AI tidak pernah bisa menjadi kode halaman. */
export type Sebaris = string | { tebal: Sebaris[] } | { miring: Sebaris[] } | { kode: string } | { rumus: string }
export type Balok = { p: Sebaris[] } | { judul: Sebaris[] } | { butir: Sebaris[][]; urut: boolean; mulai: number } | { rumus: string } | { tabel: Sebaris[][][] }

const POLA = /\$\$([^$]+)\$\$|\$([^$\n]+)\$|\\\((.+?)\\\)|`([^`\n]+)`|\*\*(.+?)\*\*|(?<![\w*])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?![\w*])|!?\[([^\]\n]+)\]\([^)\s]+\)/g

export function sebaris(teks: string): Sebaris[] {
  const hasil: Sebaris[] = []
  let akhir = 0
  for (const m of teks.matchAll(POLA)) {
    if (m.index > akhir) hasil.push(teks.slice(akhir, m.index))
    akhir = m.index + m[0].length
    const [, blok, dolar, kurung, kode, tebal, miring, tautan] = m
    const rumus = blok ?? dolar ?? kurung
    // Tautan dari AI hanya ditulis namanya: alamatnya bisa keliru atau dikarang.
    hasil.push(rumus !== undefined ? { rumus: rumus.trim() } : kode !== undefined ? { kode } : tebal !== undefined ? { tebal: sebaris(tebal) } : miring !== undefined ? { miring: sebaris(miring) } : tautan)
  }
  if (akhir < teks.length) hasil.push(teks.slice(akhir))
  return hasil
}

const BUTIR = /^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/
const sel = (b: string) => b.trim().replace(/^\||\|$/g, '').split('|').map((s) => sebaris(s.trim()))

export function urai(teks: string): Balok[] {
  const baris = teks.replace(/\r/g, '').replace(/\\\[([\s\S]+?)\\\]/g, (_, r) => `$$${r}$$`).split('\n')
  const hasil: Balok[] = []
  let p: string[] = []
  const tutup = () => {
    if (p.length) hasil.push({ p: sebaris(p.join(' ')) })
    p = []
  }
  for (let i = 0; i < baris.length; i++) {
    const b = baris[i]
    if (!b.trim() || /^\s*(?:-{3,}|\*{3,}|`{3}\w*)\s*$/.test(b)) {
      tutup()
      continue
    }
    if (b.trim().startsWith('$$')) {
      let isi = b.trim().slice(2)
      while (!isi.includes('$$') && i + 1 < baris.length) isi += `\n${baris[++i]}`
      const ujung = isi.indexOf('$$')
      tutup()
      hasil.push({ rumus: (ujung < 0 ? isi : isi.slice(0, ujung)).trim() })
      if (ujung >= 0 && isi.slice(ujung + 2).trim()) p.push(isi.slice(ujung + 2).trim())
      continue
    }
    const judul = b.match(/^\s{0,3}#{1,6}\s+(.*)$/)
    if (judul) {
      tutup()
      hasil.push({ judul: sebaris(judul[1].replace(/\*\*/g, '')) })
      continue
    }
    const butir = b.match(BUTIR)
    if (butir) {
      tutup()
      const urut = butir[1] !== undefined
      const lama = hasil.at(-1)
      if (lama && 'butir' in lama && lama.urut === urut) lama.butir.push(sebaris(butir[2]))
      else hasil.push({ butir: [sebaris(butir[2])], urut, mulai: Number(butir[1] ?? 1) })
      continue
    }
    if (b.includes('|') && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(baris[i + 1] ?? '')) {
      tutup()
      const tabel = [sel(b)]
      i++
      while (baris[i + 1]?.includes('|')) tabel.push(sel(baris[++i]))
      hasil.push({ tabel })
      continue
    }
    p.push(b.trim())
  }
  tutup()
  return hasil
}

/** Selama jawabannya masih mengalir, tanda yang belum ditutup disembunyikan dulu supaya tidak berkedip. */
export function potongUjung(teks: string): string {
  const dolar = teks.lastIndexOf('$')
  if ((teks.match(/\$/g)?.length ?? 0) % 2) return teks.slice(0, dolar)
  const baris = teks.slice(teks.lastIndexOf('\n') + 1)
  return (baris.match(/\*\*/g)?.length ?? 0) % 2 ? `${teks}**` : teks
}
