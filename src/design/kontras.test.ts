import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const read = (block: string) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
const [lightBlock, darkBlock] = css.split("[data-theme='dark']")
const light = read(lightBlock)
const varian = readFileSync(new URL('../style-tile/varian.css', import.meta.url), 'utf8')
const blok = (selektor: string) => read(varian.split(`\n${selektor} {`)[1].split('\n}')[0])
const kertas = { ...light, ...blok("[data-gaya='kertas']") }
const themes: Record<string, Record<string, string>> = {
  terang: light,
  gelap: { ...light, ...read(darkBlock) },
  'kertas terang': kertas,
  'kertas gelap': { ...kertas, ...blok("[data-gaya='kertas'][data-theme='dark']") },
  semesta: { ...light, ...read(darkBlock), ...blok("[data-gaya='semesta']") },
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const text = [
  ['text', 'bg'],
  ['text', 'surface'],
  ['text-redup', 'bg'],
  ['text-redup', 'surface'],
  ['di-aksen', 'aksen'],
  ['aksen', 'bg'],
  ['malam-teks', 'malam'],
  ['malam-redup', 'malam'],
  ['malam-redup', 'malam-kartu'],
  ...['biologi', 'kimia', 'fisika', 'benar', 'keliru', 'coral', 'sky', 'kuning', 'white'].map((c) => ['ink', c]),
]

for (const [name, t] of Object.entries(themes)) {
  test(`teks lolos 4,5:1 di tema ${name}`, () => {
    for (const [fg, bg] of text) {
      const ratio = contrast(t[fg], t[bg])
      assert.ok(ratio >= 4.5, `${fg} di atas ${bg}: ${ratio.toFixed(2)}`)
    }
    for (const bg of ['opsi-a', 'opsi-b', 'opsi-c', 'opsi-d', 'benar-kuat', 'keliru-kuat'].filter((k) => t[k]))
      assert.ok(contrast('#ffffff', t[bg]) >= 4.5, `putih di atas ${bg}: ${contrast('#ffffff', t[bg]).toFixed(2)}`)
  })
  test(`outline lolos 3:1 di tema ${name}`, () => {
    for (const bg of ['bg', 'surface']) assert.ok(contrast(t.outline, t[bg]) >= 3, `outline di atas ${bg}`)
  })
}
