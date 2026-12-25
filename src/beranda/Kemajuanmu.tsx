import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight } from '@fortawesome/free-solid-svg-icons'
import type { Akun } from '../akun/aturan.ts'
import type { Ringkas } from '../modul/daftar.ts'
import { nyala, type Kemajuan } from '../modul/kemajuan.ts'
import { Lampu } from './komponen.tsx'

export type Diikuti = Ringkas & { k: Kemajuan }
type Props = { modul: Diikuti[]; lanjut: { judul: string; alamat: string } | null; akun: Akun | null }

/** Kemajuan siswa ini sendiri. */
export function Kemajuanmu({ modul, lanjut, akun }: Props) {
  const menyala = modul.reduce((n, m) => n + nyala(m.k), 0)
  const semua = modul.reduce((n, m) => n + m.bagian.length, 0)
  return (
    <section className="papan" aria-labelledby="kemajuanmu">
      <h3 id="kemajuanmu">Kemajuanmu</h3>
      <p>{menyala ? `${menyala} dari ${semua} lampu sudah menyala.` : 'Belum ada lampu yang menyala. Satu lampu menyala setelah kamu benar di 2 soal berbeda tanpa petunjuk.'}</p>
      <ul>
        {modul.map((m) => (
          <li key={m.id}>
            <a href={`/${m.id}.html`}>{m.judul}</a>
            <Lampu nyala={nyala(m.k)} total={m.bagian.length} />
            <small>
              {m.k.uji ? `Uji akhir ${m.k.uji.benar} dari ${m.k.uji.dari}` : 'Uji akhir belum dicoba'}, {m.permainan.judul} {m.k.jelajah?.ruang.length ?? 0} dari {m.permainan.ruang} ruang
            </small>
          </li>
        ))}
      </ul>
      <a className="tombol utama" href={lanjut?.alamat ?? '#lab'}>
        {lanjut ? `Lanjut ke ${lanjut.judul}` : 'Pilih lab'} <FontAwesomeIcon icon={faArrowRight} aria-hidden />
      </a>
      <small>
        {akun ? `Tersimpan di akun ${akun.nama}.` : 'Tersimpan di perangkat ini saja.'}{' '}
        <a className="tautan" href={akun ? '/dasbor.html' : '/daftar.html'}>
          {akun ? 'Buka dasbor' : 'Buat akun supaya ikut ke perangkat lain'}
        </a>
      </small>
    </section>
  )
}
