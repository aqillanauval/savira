import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { WARNA_RUPA } from '../akun/rupa.ts'

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const read = (block: string) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
const [lightBlock, darkBlock] = css.split("[data-theme='dark']")
const light = read(lightBlock)
const themes: Record<string, Record<string, string>> = {
  terang: light,
  gelap: { ...light, ...read(darkBlock) },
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
  ['merah', 'bg'],
  ['merah', 'surface'],
  ['text', 'latar-sel'],
  ['text', 'latar-molekul'],
  ['text-redup', 'latar-sel'],
  ['text-redup', 'latar-molekul'],
  ['text', 'latar-medan'],
  ['text-redup', 'latar-medan'],
  ['text', 'latar-kota'],
  ['text-redup', 'latar-kota'],
  ...['biologi', 'kimia', 'fisika', 'benar', 'keliru', 'coral', 'sky', 'kuning', 'white'].map((c) => ['ink', c]),
]

for (const [name, t] of Object.entries(themes)) {
  test(`teks lolos 4,5:1 di tema ${name}`, () => {
    for (const [fg, bg] of text) {
      const ratio = contrast(t[fg], t[bg])
      assert.ok(ratio >= 4.5, `${fg} di atas ${bg}: ${ratio.toFixed(2)}`)
    }
  })
  test(`outline lolos 3:1 di tema ${name}`, () => {
    for (const bg of ['bg', 'surface', 'latar-sel', 'latar-molekul', 'latar-medan', 'latar-kota']) assert.ok(contrast(t.outline, t[bg]) >= 3, `outline di atas ${bg}`)
  })
}

test('tulisan di kartu tiap teman terbaca', () => {
  for (const [r, w] of Object.entries(WARNA_RUPA)) {
    assert.ok(contrast(light.ink, w.alas) >= 4.5, `${r}: tinta di atas alas`)
    assert.ok(contrast('#ffffff', w.utama) >= 4.5, `${r}: putih di atas utama ${contrast('#ffffff', w.utama).toFixed(2)}`)
    assert.ok(contrast(light.ink, w.muda) >= 4.5, `${r}: tinta di atas muda`)
  }
})
