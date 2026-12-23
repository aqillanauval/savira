import type { Camera, Vector3 } from 'three'
import type { Atur } from '../modul/jenis.ts'
import type { Isi } from './studio.ts'

/** Label yang menunjuk ke satu titik. `ke`: jarak tulisannya dari titik itu, dalam piksel di kanvas selebar 460 px. */
export type Label = { teks: string; di: Vector3; ke: readonly [number, number]; jenis?: 'gen' | 'judul' }

/** Model pelajaran: bisa diatur lewat `Atur`, dan menyebut nama bagian-bagiannya. */
export type Adegan = Isi & {
  label: Label[]
  /** `langsung` untuk pengunjung yang meminta gerak dikurangi. */
  atur: (a: Atur, langsung: boolean) => void
}

/** Menempelkan label HTML di atas kanvas. Dipasang di `usai`, jadi letaknya selalu sebingkai dengan modelnya. */
export function pasangLabel(wadah: HTMLElement, a: Pick<Adegan, 'grup' | 'label'>) {
  const garis = wadah.querySelector('svg')!
  let lama = ''
  let el: { teks: HTMLElement; garis?: SVGLineElement; w: number; h: number }[] = []
  return (kamera: Camera, lebar: number, tinggi: number) => {
    // Angka yang sedang berjalan ditulis ulang di label yang sama. Label baru selalu memudar masuk, jadi angkanya tidak akan sempat terbaca.
    const kunci = a.label.map((l) => l.teks.replace(/\d+(,\d+)?/g, '0') + l.jenis).join('|')
    if (kunci !== lama) {
      lama = kunci
      for (const e of el) (e.teks.remove(), e.garis?.remove())
      el = a.label.map((l) => {
        const teks = document.createElement('span')
        teks.className = `label-model ${l.jenis ?? ''}`
        teks.textContent = l.teks
        wadah.append(teks)
        let g: SVGLineElement | undefined
        if (!l.jenis) garis.append((g = document.createElementNS('http://www.w3.org/2000/svg', 'line')))
        return { teks, garis: g, w: teks.offsetWidth, h: teks.offsetHeight }
      })
    }
    const s = Math.min(1.25, Math.max(0.72, lebar / 460))
    a.label.forEach((l, i) => {
      const p = l.di.clone().applyMatrix4(a.grup.matrixWorld).project(kamera)
      const [x, y] = [((p.x + 1) / 2) * lebar, ((1 - p.y) / 2) * tinggi]
      const e = el[i]
      if (e.teks.textContent !== l.teks) {
        e.teks.textContent = l.teks
        e.w = e.teks.offsetWidth
      }
      const { teks, garis: g, w, h } = e
      // Di belakang kamera atau di luar layar.
      const tampak = p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2 ? '' : 'hidden'
      teks.style.visibility = tampak
      if (g) g.style.visibility = tampak
      const tx = Math.min(lebar - w / 2 - 6, Math.max(w / 2 + 6, x + l.ke[0] * s))
      const ty = Math.min(tinggi - h / 2 - 6, Math.max(h / 2 + 6, y + l.ke[1] * s))
      teks.style.transform = `translate(${tx - w / 2}px, ${ty - h / 2}px)`
      if (!g) return
      g.setAttribute('x1', String(x))
      g.setAttribute('y1', String(y))
      g.setAttribute('x2', String(tx))
      g.setAttribute('y2', String(ty))
    })
  }
}
