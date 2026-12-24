import katex from 'katex'
import 'katex/contrib/mhchem'
import 'katex/dist/katex.min.css'

/** `trust: false` menolak perintah yang memuat tautan, gambar, atau HTML. Rumus yang keliru tampil sebagai teks aslinya. */
export const tulisRumus = (el: HTMLElement, isi: string, displayMode: boolean) => katex.render(isi, el, { displayMode, trust: false, strict: 'ignore', throwOnError: false, errorColor: 'inherit', maxSize: 20, maxExpand: 200 })
