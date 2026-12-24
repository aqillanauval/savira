/** Membaca aliran `text/event-stream` menjadi pasangan acara dan data. */
export async function* bacaSse(badan: ReadableStream<Uint8Array>): AsyncGenerator<{ acara: string; data: string }> {
  const pembaca = badan.getReader()
  const urai = new TextDecoder()
  let sisa = ''
  try {
    for (;;) {
      const { done, value } = await pembaca.read()
      sisa += done ? urai.decode() + '\n\n' : urai.decode(value, { stream: true })
      const blok = sisa.split(/\r?\n\r?\n/)
      sisa = blok.pop()!
      for (const b of blok) {
        const baris = b.split(/\r?\n/)
        const isi = (nama: string) => baris.filter((l) => l.startsWith(`${nama}:`)).map((l) => l.slice(nama.length + 1).replace(/^ /, ''))
        const data = isi('data')
        if (data.length) yield { acara: isi('event')[0] ?? 'message', data: data.join('\n') }
      }
      if (done) return
    }
  } finally {
    void pembaca.cancel().catch(() => {})
  }
}
