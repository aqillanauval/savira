import { motion } from 'motion/react'
import { useState } from 'react'
import { Pilihan } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { Kaya } from '../teks.tsx'
import { hitung, type Proses } from './gerak.ts'
import { Kro } from './Kendali.tsx'

const angka = new Intl.NumberFormat('id-ID')
const pegas = { type: 'spring', stiffness: 260, damping: 26 } as const

// ---------------------------------------------------------------- 23 pasang kromosom
// Panjang dalam juta pasang basa: NCBI, GRCh38.p14. Letak sentromernya kira-kira.
const PANJANG = [249, 242, 198, 190, 182, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51]
const SENTRO = [0.5, 0.39, 0.46, 0.26, 0.27, 0.35, 0.38, 0.31, 0.31, 0.3, 0.4, 0.27, 0.16, 0.16, 0.19, 0.41, 0.3, 0.23, 0.45, 0.44, 0.26, 0.3]
const X = [156, 0.39] as const
const Y = [57, 0.18] as const
const CERITA: Record<number, string> = {
  1: 'Kromosom terpanjang di sel manusia.',
  2: 'Diperkirakan terbentuk dari dua kromosom leluhur yang menyatu.',
  9: 'Memuat gen penentu golongan darah ABO.',
  11: 'Memuat gen beta globin, salah satu bahan hemoglobin.',
  15: 'Memuat gen yang ikut menentukan warna mata.',
  17: 'Memuat gen p53, rem yang menahan sel dengan DNA rusak.',
  19: 'Pendek, tetapi gennya paling rapat.',
  21: 'Kromosom terpendek. Tiga salinan kromosom ini menyebabkan sindrom Down.',
}
// Contoh campuran: 0 berasal dari ibu, 1 dari ayah.
const CAMPUR = [1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 1]
type JenisSel = 'tubuh' | 'telur' | 'sperma'
const KET: Record<JenisSel, string> = {
  tubuh: '46 kromosom, 23 pasang: diploid (2n)',
  telur: '23 kromosom, tanpa pasangan: haploid (n)',
  sperma: '23 kromosom, tanpa pasangan: haploid (n)',
}

function Kariotipe() {
  const [jenis, setJenis] = useState<JenisSel>('tubuh')
  const [pilih, setPilih] = useState(1)
  const isi = (n: number) => {
    const satu = (dari: 0 | 1, [mb, s]: readonly [number, number]) => <Kro key={dari} dari={dari} panjang={mb / 3} sentro={s} />
    if (n === 23) return jenis === 'tubuh' ? [satu(0, X), satu(1, Y)] : satu(jenis === 'telur' ? 0 : 1, jenis === 'telur' ? X : Y)
    const k = [PANJANG[n - 1], SENTRO[n - 1]] as const
    return jenis === 'tubuh' ? [satu(0, k), satu(1, k)] : satu((jenis === 'telur' ? CAMPUR[n - 1] : 1 - CAMPUR[(n * 5) % 22]) as 0, k)
  }
  const kelamin = { tubuh: 'Kromosom kelamin. Umumnya XX pada perempuan dan XY pada laki-laki; di gambar ini XY.', telur: 'Sel telur selalu membawa X.', sperma: 'Sperma membawa X atau Y. Di gambar ini Y.' }[jenis]
  return (
    <div className="m-kariotipe">
      <Pilihan label="Jenis sel" nilai={jenis} isi={[['tubuh', 'Sel tubuh'], ['telur', 'Sel telur'], ['sperma', 'Sperma']] as const} onUbah={setJenis} />
      <p className="m-ket" aria-live="polite">
        {KET[jenis]}
      </p>
      <div className="m-pasangan">
        {Array.from({ length: 23 }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" aria-pressed={pilih === n} aria-label={n === 23 ? 'Kromosom kelamin X/Y' : `Kromosom ${n}`} onClick={() => setPilih(n)}>
            <span>{isi(n)}</span>
            {n === 23 ? 'X/Y' : n}
          </button>
        ))}
      </div>
      <p className="m-cerita" aria-live="polite">
        <strong>{pilih === 23 ? 'Kromosom kelamin' : `Kromosom ${pilih}`}</strong>
        {pilih === 23 ? `Panjang X sekitar ${X[0]} juta pasang basa, Y sekitar ${Y[0]} juta. ${kelamin}` : `Panjangnya sekitar ${PANJANG[pilih - 1]} juta pasang basa. ${CERITA[pilih] ?? ''}`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Siklus 24 jam
const SIKLUS = [
  { nama: 'G1', jam: 9, warna: 'var(--sky)', t: 0, isi: 'Sel tumbuh, membuat protein dan organel, serta menimbun bahan untuk menyalin DNA.' },
  { nama: 'S', jam: 10, warna: 'var(--kuning)', t: 1, isi: 'Seluruh DNA disalin. Setelah ini tiap kromosom punya dua kromatid saudara. Pada sel hewan, sentrosomnya juga digandakan.' },
  { nama: 'G2', jam: 4.5, warna: 'var(--fisika)', t: 2, isi: 'Sel memeriksa hasil salinannya, mengisi lagi cadangan energi, dan menyiapkan protein untuk benang spindel.' },
  { nama: 'M', jam: 0.5, warna: 'var(--coral)', t: 4, isi: 'Mitosis, lalu sitokinesis. Kalau 24 jam dipadatkan menjadi satu jam pelajaran 45 menit, bagian ini hanya sekitar 1 menit.' },
]
const titik = (jam: number, r: number) => {
  const a = (jam / 24) * Math.PI * 2 - Math.PI / 2
  return [130 + Math.cos(a) * r, 130 + Math.sin(a) * r]
}
const POTONG = SIKLUS.map((s, i) => {
  const a = SIKLUS.slice(0, i).reduce((n, x) => n + x.jam, 0)
  const b = a + s.jam
  return { d: `M${titik(a, 116)}A116 116 0 0 1 ${titik(b, 116)}L${titik(b, 66)}A66 66 0 0 0 ${titik(a, 66)}Z`, tengah: (a + b) / 2 }
})
function Siklus({ onAtur }: SisipProps) {
  const [pilih, setPilih] = useState(0)
  const ambil = (i: number) => {
    setPilih(i)
    onAtur({ t: SIKLUS[i].t })
  }
  const s = SIKLUS[pilih]
  return (
    <div className="m-siklus">
      <svg viewBox="0 0 260 260" aria-hidden>
        {SIKLUS.map((x, i) => {
          const [dx, dy] = titik(POTONG[i].tengah, 9).map((v) => v - 130)
          const [tx, ty] = titik(POTONG[i].tengah, 91)
          return (
            <motion.g key={x.nama} animate={{ x: pilih === i ? dx : 0, y: pilih === i ? dy : 0 }} transition={pegas} onClick={() => ambil(i)}>
              <path d={POTONG[i].d} fill={x.warna} stroke="#1f1c1d" strokeWidth="3" strokeLinejoin="round" />
              {x.jam > 1 && (
                <text x={tx} y={ty + 8} textAnchor="middle">
                  {x.nama}
                </text>
              )}
            </motion.g>
          )
        })}
        <text className="tengah" x="130" y="128" textAnchor="middle">
          {angka.format(s.jam)} jam
        </text>
        <text className="bawah" x="130" y="152" textAnchor="middle">
          dari 24 jam
        </text>
      </svg>
      <div>
        <div className="m-siklus-pilih" role="group" aria-label="Potongan siklus sel">
          {SIKLUS.map((x, i) => (
            <button key={x.nama} type="button" aria-pressed={pilih === i} onClick={() => ambil(i)}>
              <i style={{ background: x.warna }} aria-hidden /> <b>{x.nama}</b> {angka.format(x.jam)} jam
            </button>
          ))}
        </div>
        <p className="m-cerita" aria-live="polite">
          <strong>{s.nama === 'M' ? 'Fase M' : s.nama === 'S' ? 'Fase S' : `${s.nama}, bagian dari interfase`}</strong>
          {s.isi}
        </p>
        <small>Angkanya kira-kira. Lamanya berbeda menurut jenis sel dan sumbernya.</small>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- 2 pangkat n
const lama = (detik: number) => (detik < 120 ? `${detik} detik` : detik < 7200 ? `${Math.round(detik / 60)} menit` : detik < 172800 ? `${Math.round(detik / 3600)} jam` : `${Math.round(detik / 86400)} hari`)
function Kombinasi() {
  const [n, setN] = useState(2)
  const banyak = 2 ** n
  return (
    <div className="m-kombinasi">
      <Pilihan label="Contoh makhluk" nilai={String(n)} isi={[['2', 'Sel di model'], ['4', 'Lalat buah'], ['23', 'Manusia']] as const} onUbah={(x) => setN(Number(x))} />
      <label>
        <span>Banyak pasangan homolog (n)</span>
        <input type="range" min={1} max={23} value={n} onChange={(e) => setN(e.target.valueAsNumber)} />
      </label>
      <p className="m-pangkat" aria-live="polite">
        <span>
          2<sup>{n}</sup> =
        </span>
        <strong>{angka.format(banyak)}</strong>
        <span>macam sel kelamin</span>
      </p>
      {n <= 3 ? (
        <div className="m-semua">
          {Array.from({ length: banyak }, (_, k) => (
            <span key={k}>
              {Array.from({ length: n }, (_, i) => (
                <Kro key={i} dari={((k >> i) & 1) as 0} panjang={42 - i * 11} />
              ))}
            </span>
          ))}
        </div>
      ) : (
        <p>Kalau satu macam disebut setiap detik tanpa berhenti, perlu sekitar {lama(banyak)} untuk menyebut semuanya.</p>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Grafik jumlah DNA dan kromosom
type Titik = { singkat: string; nama: string; t?: number }
const JALUR: Record<'mitosis' | 'meiosis', Titik[]> = {
  mitosis: [{ singkat: 'G1', nama: 'G1', t: 0 }, { singkat: 'S', nama: 'Fase S' }, { singkat: 'G2', nama: 'G2', t: 2 }, { singkat: 'P', nama: 'Profase', t: 3 }, { singkat: 'M', nama: 'Metafase', t: 4 }, { singkat: 'A', nama: 'Anafase', t: 5 }, { singkat: 'T', nama: 'Telofase', t: 6 }, { singkat: '2 sel', nama: 'Setelah sitokinesis', t: 7 }],
  meiosis: [{ singkat: 'G1', nama: 'G1' }, { singkat: 'S', nama: 'Fase S' }, { singkat: 'G2', nama: 'G2', t: 0 }, { singkat: 'P I', nama: 'Profase I', t: 1 }, { singkat: 'M I', nama: 'Metafase I', t: 2 }, { singkat: 'A I', nama: 'Anafase I', t: 3 }, { singkat: 'T I', nama: 'Setelah meiosis I', t: 4 }, { singkat: 'P II', nama: 'Profase II', t: 5 }, { singkat: 'M II', nama: 'Metafase II', t: 6 }, { singkat: 'A II', nama: 'Anafase II', t: 7 }, { singkat: '4 sel', nama: 'Setelah meiosis II', t: 8 }],
}
const nilaiDi = (proses: Proses, ukur: 'dna' | 'kromosom', p: Titik) => {
  const h = hitung(proses, p.t ?? 0)
  // Hanya G1 dan fase S yang tidak punya titik di model meiosis: DNA-nya masih 2C.
  if (ukur === 'dna') return p.t === undefined ? 2 : parseInt(h.dna)
  return h.kromosom[0] / 2
}
function Grafik({ onAtur }: SisipProps) {
  const [proses, setProses] = useState<'mitosis' | 'meiosis'>('meiosis')
  const [ukur, setUkur] = useState<'dna' | 'kromosom'>('dna')
  const [pilih, setPilih] = useState<number | null>(null)
  const jalur = JALUR[proses]
  const satuan = ukur === 'dna' ? 'C' : 'n'
  const sebut = (v: number) => (v === 1 ? satuan : `${v}${satuan}`)
  const nilai = jalur.map((p) => nilaiDi(proses, ukur, p))
  const [K, W, H] = [34, 440, 210]
  const lebar = (W - K - 6) / jalur.length
  const x = (i: number) => K + lebar * (i + 0.5)
  const y = (v: number) => 176 - (v / 4) * 146
  // Naik miring selama fase S, turun tegak saat sel terbagi.
  let d = `M${K} ${y(nilai[0])}`
  jalur.forEach((p, i) => {
    const tepi = K + lebar * i
    if (p.singkat === 'S') d += `H${tepi}L${tepi + lebar} ${y(nilai[i + 1])}`
    else d += `H${tepi}V${y(nilai[i])}H${tepi + lebar}`
  })
  const ganti = (f: () => void) => {
    setPilih(null)
    f()
  }
  return (
    <div className="m-grafik">
      <div className="m-dua-pilihan">
        <Pilihan label="Pembelahan" nilai={proses} isi={[['mitosis', 'Mitosis'], ['meiosis', 'Meiosis']] as const} onUbah={(p) => ganti(() => setProses(p))} />
        <Pilihan label="Yang diukur" nilai={ukur} isi={[['dna', 'Jumlah DNA'], ['kromosom', 'Jumlah kromosom']] as const} onUbah={(u) => ganti(() => setUkur(u))} />
      </div>
      <figure aria-label={`Grafik ${ukur === 'dna' ? 'jumlah DNA' : 'jumlah kromosom'} per sel selama ${proses}`}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
          {[1, 2, 4].map((v) => (
            <g key={v}>
              <line className="kisi" x1={K} x2={W} y1={y(v)} y2={y(v)} />
              <text x={K - 8} y={y(v) + 5} textAnchor="end">
                {sebut(v)}
              </text>
            </g>
          ))}
          <motion.path key={proses + ukur} d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
          {jalur.map((p, i) => (
            <text key={p.singkat} x={x(i)} y={H - 8} textAnchor="middle" className={pilih === i ? 'kini' : ''}>
              {p.singkat}
            </text>
          ))}
        </svg>
        {jalur.map(
          (p, i) =>
            p.t !== undefined && (
              <button
                key={proses + p.singkat}
                type="button"
                aria-pressed={pilih === i}
                aria-label={`${p.nama}: ${sebut(nilai[i])}`}
                style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(nilai[i]) / H) * 100}%` }}
                onClick={() => {
                  setPilih(i)
                  onAtur({ proses, t: p.t! })
                }}
              />
            ),
        )}
      </figure>
      <p className="m-cerita" aria-live="polite">
        {pilih === null ? (
          `Garis ini menghitung ${ukur === 'dna' ? 'DNA' : 'kromosom'} di dalam satu sel. Ketuk sebuah titik untuk melihat selnya.`
        ) : (
          <>
            <strong>
              {jalur[pilih].nama}: {sebut(nilai[pilih])}
            </strong>
            {ukur === 'kromosom' && jalur[pilih].singkat.startsWith('A') && proses + jalur[pilih].singkat !== 'meiosisA I' ? 'Jumlahnya naik sebentar, karena tiap kromatid yang terpisah dihitung sebagai satu kromosom.' : `Satu sel berisi ${sebut(nilai[pilih])} ${ukur === 'dna' ? 'DNA' : 'kromosom'} pada saat ini.`}
          </>
        )}
      </p>
      <details>
        <summary>Lihat sebagai tabel</summary>
        <table>
          <thead>
            <tr>
              <th>Saat</th>
              <th>{ukur === 'dna' ? 'DNA per sel' : 'Kromosom per sel'}</th>
            </tr>
          </thead>
          <tbody>
            {jalur.map((p, i) => (
              <tr key={p.nama}>
                <td>{p.nama}</td>
                <td>{ukur === 'dna' && p.singkat === 'S' ? 'naik dari 2C ke 4C' : sebut(nilai[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

// ---------------------------------------------------------------- Sperma dan sel telur
const LANGKAH = [
  { id: '0', nama: 'Sel induk', sperma: [1], telur: [1], isi: ['Spermatosit primer, diploid.', 'Oosit primer, diploid.'] },
  { id: '1', nama: 'Meiosis I', sperma: [0.72, 0.72], telur: [0.94, 0.34], isi: ['Dua spermatosit sekunder yang sama besar.', 'Satu oosit sekunder yang besar, dan satu [[badan polar]] yang kecil.'] },
  { id: '2', nama: 'Meiosis II', sperma: [0.5, 0.5, 0.5, 0.5], telur: [0.9, 0.3, 0.3, 0.3], isi: ['Empat spermatid. Masing-masing berubah bentuk menjadi satu sperma.', 'Satu sel telur. Badan polarnya kemudian luruh.'] },
] as const
function Gamet() {
  const [ke, setKe] = useState(0)
  const l = LANGKAH[ke]
  return (
    <div className="m-gamet">
      <Pilihan label="Tahap" nilai={l.id} isi={LANGKAH.map((x) => [x.id, x.nama] as const)} onUbah={(id) => setKe(Number(id))} />
      <div className="m-gamet-dua">
        {(['sperma', 'telur'] as const).map((j, k) => (
          <figure key={j}>
            <figcaption>{k ? 'Sel telur' : 'Sperma'}</figcaption>
            <div>
              {l[j].map((r, i) => (
                <motion.span key={i} layout initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={pegas} className={r < 0.4 ? 'polar' : ''} style={{ width: `${r * 100}px`, height: `${r * 100}px` }}>
                  {ke ? 'n' : '2n'}
                </motion.span>
              ))}
            </div>
            <p>
              <Kaya isi={l.isi[k]} />
            </p>
          </figure>
        ))}
      </div>
      <p>
        Pembagiannya sengaja tidak rata: sel telur menyimpan hampir semua sitoplasma sebagai bekal awal embrio. Waktunya juga berbeda. Sperma dibuat terus sejak pubertas. Calon sel telur memulai meiosis sebelum lahir, berhenti di profase I, lalu satu demi satu melanjutkannya menjelang ovulasi. Meiosis II baru selesai kalau ada sperma yang membuahi.
      </p>
    </div>
  )
}

export const SISIP = { kariotipe: Kariotipe, siklus: Siklus, kombinasi: Kombinasi, grafik: Grafik, gamet: Gamet }
