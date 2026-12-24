import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { useState, type ReactNode } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { ALKOHOL, ASAM, AROMA, FRAKSI, GUGUS, HOMOLOG, ISOMER_ALKANA, KAMAR, LARUT_ALKOHOL, MAKS_C, ORDE, aroma, jumlahH, minC, namaDeret, namaEster, notasiDeret, notasiEster, rumusDeret, tulisSuhu, wujud, type Alkohol, type Asam, type Deret, type Gugus } from './hitung.ts'
import { KEDUDUKAN, awalan, bawah, denah, kedudukan, mr, namaHidrokarbon, rantaiInduk, susun } from './struktur.ts'

const Centang = () => <FontAwesomeIcon icon={faCircleCheck} aria-hidden />
const Gambar = ({ label, tinggi = 176, children, atas }: { label: string; tinggi?: number; children: ReactNode; atas?: ReactNode }) => (
  <figure>
    <svg viewBox={`0 0 320 ${tinggi}`} role="img" aria-label={label}>
      {children}
    </svg>
    {atas}
  </figure>
)
type GeserProps = { label: string; tampil: string; min: number; maks: number; nilai: number; onUbah: (n: number) => void }
const Geser = ({ label, tampil, min, maks, nilai, onUbah }: GeserProps) => (
  <label className="m-titik">
    <span>
      {label} {tampil}
    </span>
    <input type="range" min={min} max={maks} step={1} value={nilai} aria-valuetext={tampil} onChange={(e) => onUbah(e.target.valueAsNumber)} />
  </label>
)
const Cerita = ({ beres, judul, children }: { beres?: boolean; judul: string; children: ReactNode }) => (
  <p className="m-cerita" aria-live="polite">
    <strong>
      {beres && <Centang />} {judul}
    </strong>
    {children}
  </p>
)
const besar = (s: string) => s[0].toUpperCase() + s.slice(1)
const DERET = [['alkana', 'Alkana'], ['alkena', 'Alkena'], ['alkuna', 'Alkuna']] as const

// ================================================================ Rumus garis
type Kotak = readonly [x: number, y: number, w: number, h: number]
/** Letak tiap atom utama di dalam kotak, dalam satuan gambar. */
function letak(notasi: string, [x, y, w, h]: Kotak, maks = 40): [number, number][] {
  const t = denah(notasi)
  const [xs, ys] = [t.map((p) => p[0]), t.map((p) => p[1])]
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const s = Math.min(maks, w / Math.max(0.1, x1 - x0), h / Math.max(0.1, y1 - y0))
  return t.map(([a, b]) => [x + w / 2 + (a - (x0 + x1) / 2) * s, y + h / 2 - (b - (y0 + y1) / 2) * s])
}
/** Kerangka molekul sebagai garis. Karbon tidak ditulis, kecuali `huruf` dinyalakan. */
function Garis({ notasi, kotak, huruf, maks }: { notasi: string; kotak: Kotak; huruf?: boolean; maks?: number }) {
  const s = susun(notasi)
  const p = letak(notasi, kotak, maks)
  return (
    <>
      {s.ikat
        .filter((k) => k.b < s.utama)
        .flatMap(({ a, b, orde }) => {
          const [dx, dy] = [p[b][0] - p[a][0], p[b][1] - p[a][1]]
          const l = Math.hypot(dx, dy)
          return (orde === 1 ? [0] : orde === 2 ? [-3.5, 3.5] : [-6, 0, 6]).map((g) => {
            const [ox, oy] = [(-dy / l) * g, (dx / l) * g]
            return <line key={`${a},${b},${g}`} className="patok" strokeLinecap="round" x1={p[a][0] + ox} y1={p[a][1] + oy} x2={p[b][0] + ox} y2={p[b][1] + oy} />
          })
        })}
      {p.map(([x, y], i) => {
        const [u, h] = [s.u[i], s.h[i].length]
        if (u === 'C' && !huruf) return null
        return (
          <text key={i} className="alas" x={x} y={y + 5} textAnchor="middle">
            {u === 'C' || h === 0 ? u : `${u}H${h > 1 ? bawah(h) : ''}`}
          </text>
        )
      })}
    </>
  )
}
const LUAS: Kotak = [30, 24, 260, 92]
/** Titik karbon yang bisa diketuk. */
const Ketuk = ({ p, tinggi, nama, dipilih, onPilih }: { p: [number, number][]; tinggi: number; nama: (i: number) => string; dipilih: (i: number) => boolean; onPilih: (i: number) => void }) =>
  p.map(([x, y], i) => <button key={i} type="button" style={{ left: `${x / 3.2}%`, top: `${(y / tinggi) * 100}%` }} aria-label={nama(i)} aria-pressed={dipilih(i)} onClick={() => onPilih(i)} />)

// ================================================================ 1. Karbon
const Organik = ({ onAtur }: SisipProps) => (
  <Antre
    label="Golongannya"
    bantuan="Coba lagi. Senyawa organik punya kerangka karbon, dan hampir selalu ada C yang memegang H."
    pilihan={[['org', 'Organik'], ['an', 'Anorganik']]}
    kasus={[
      { nama: 'CH₄, isi utama gas alam', jawab: 'org', sebab: 'Metana adalah senyawa organik paling sederhana.', atur: { bentuk: 'lurus', n: 1, orde: 1, tanda: false } },
      { nama: 'CaCO₃, kapur dan cangkang telur', jawab: 'an', sebab: 'Ada karbonnya, tetapi garam karbonat digolongkan anorganik.' },
      { nama: 'CO(NH₂)₂, urea di pupuk', jawab: 'org', sebab: 'Inilah zat yang dibuat Wöhler tahun 1828. Karbonnya memegang nitrogen dan oksigen.' },
      { nama: 'CO₂, gas yang kamu embuskan', jawab: 'an', sebab: 'Oksida karbon termasuk pengecualian, walaupun dihasilkan makhluk hidup.' },
      { nama: 'C₄H₁₀, isi korek api', jawab: 'org', sebab: 'Rantai empat karbon yang semua sisanya diisi hidrogen.', atur: { bentuk: 'lurus', n: 4, orde: 1, tanda: false } },
      { nama: 'NaCl, garam dapur', jawab: 'an', sebab: 'Tidak ada karbon sama sekali, dan ikatannya ionik.' },
    ]}
    onAtur={onAtur}
  />
)
/** Kerangka dengan huruf C dan satu karbon yang dilingkari. */
const Lingkari = ({ notasi, i }: { notasi: string; i: number }) => {
  const [x, y] = letak(notasi, LUAS, 58)[i]
  return (
    <Gambar label={`Kerangka ${namaHidrokarbon(notasi)}. Satu karbonnya dilingkari.`} tinggi={140}>
      <Garis notasi={notasi} kotak={LUAS} huruf maks={58} />
      <circle className="cincin" cx={x} cy={y} r="17" />
    </Gambar>
  )
}
const LENGAN: readonly [notasi: string, i: number, nama: string, sebab: string, atur?: Record<string, string | number | boolean>][] = [
  ['CC', 0, 'Karbon di etana', 'Satu tangan dipakai untuk karbon lain, jadi sisanya tiga.', { bentuk: 'lurus', n: 2, orde: 1, tanda: false }],
  ['CCC', 1, 'Karbon tengah di propana', 'Dua tangan dipakai untuk dua karbon tetangganya.', { bentuk: 'lurus', n: 3, orde: 1, tanda: false }],
  ['C=CC', 1, 'Karbon tengah di propena', 'Ikatan rangkap memakai dua tangan, dan tetangga satunya memakai satu lagi.', { bentuk: 'lurus', n: 3, orde: 2, tanda: false }],
  ['CC(C)(C)C', 1, 'Karbon pusat di 2,2-dimetilpropana', 'Keempat tangannya sudah memegang karbon. Ini karbon kuartener.'],
  ['C=CC', 0, 'Karbon ujung di propena', 'Ikatan rangkap memakai dua tangan, jadi masih ada dua yang kosong.', { bentuk: 'lurus', n: 3, orde: 2, tanda: false }],
  ['C#CC', 0, 'Karbon ujung di propuna', 'Ikatan rangkap tiga memakai tiga tangan sekaligus.', { bentuk: 'lurus', n: 3, orde: 3, tanda: false }],
]
const Lengan = ({ onAtur }: SisipProps) => (
  <Antre
    label="Hidrogen yang menempel"
    bantuan="Coba lagi. Hitung semua batang di karbon itu, lalu kurangkan dari empat."
    pilihan={[['0', 'Nol'], ['1', 'Satu'], ['2', 'Dua'], ['3', 'Tiga']]}
    kasus={LENGAN.map(([notasi, i, nama, sebab, atur]) => ({ nama: `${nama}: berapa hidrogennya?`, jawab: String(susun(notasi).h[i].length) as '0', sebab, atur, gambar: <Lingkari notasi={notasi} i={i} /> }))}
    onAtur={onAtur}
  />
)
const RUMIT = 'CC(C)(C)CC(C)CC'
const URUT_KEDUDUKAN = [3, 1, 4, 2] as const
function Kedudukan() {
  const [ke, setKe] = useState(0)
  const [pilih, setPilih] = useState(-1)
  const s = susun(RUMIT)
  const p = letak(RUMIT, LUAS, 52)
  const selesai = ke === URUT_KEDUDUKAN.length
  const n = pilih < 0 ? 0 : kedudukan(s, pilih)
  const tepat = pilih >= 0 && n === URUT_KEDUDUKAN[ke - 1]
  return (
    <div className="m-grafik">
      <p className="m-ket">
        {Math.min(ke + 1, 4)} dari 4
      </p>
      <Gambar
        label="Rumus garis molekul dengan sembilan karbon"
        tinggi={140}
        atas={
          <Ketuk
            p={p}
            tinggi={140}
            nama={(i) => `Karbon ${i + 1}`}
            dipilih={(i) => i === pilih}
            onPilih={(i) => {
              if (selesai) return
              setPilih(i)
              if (kedudukan(s, i) === URUT_KEDUDUKAN[ke]) setKe(ke + 1)
            }}
          />
        }
      >
        <Garis notasi={RUMIT} kotak={LUAS} maks={52} />
      </Gambar>
      <strong>{selesai ? 'Keempat kedudukan sudah ketemu' : `Ketuk satu karbon ${KEDUDUKAN[URUT_KEDUDUKAN[ke]]}`}</strong>
      <Cerita beres={selesai} judul={pilih < 0 ? 'Hitung garis yang bertemu di tiap titik' : `${tepat ? 'Tepat' : 'Belum tepat'}, itu karbon ${KEDUDUKAN[n]}`}>
        {pilih < 0 ? 'Satu garis berarti satu karbon tetangga.' : `Titik itu terhubung ke ${n} karbon lain, jadi ${n === 4 ? 'tidak memegang hidrogen' : `masih memegang ${4 - n} hidrogen`}.`}
      </Cerita>
      {selesai && (
        <Tombol jenis="kedua" onClick={() => (setKe(0), setPilih(-1))}>
          Ulangi
        </Tombol>
      )}
    </div>
  )
}

// ================================================================ 2. Deret homolog
const DICARI = [['alkana', 12, 'Cari alkana dengan 12 hidrogen'], ['alkena', 12, 'Cari alkena dengan 12 hidrogen'], ['alkuna', 12, 'Cari alkuna dengan 12 hidrogen']] as const
function Homolog({ onAtur }: SisipProps) {
  const [deret, setDeret] = useState<Deret>('alkana')
  const [n, setN] = useState(3)
  const [ke, setKe] = useState(0)
  const ubah = (d: Deret, x: number) => {
    const m = Math.max(minC(d), x)
    setDeret(d)
    setN(m)
    onAtur({ deret: d, n: m })
    if (ke < 3 && DICARI[ke][0] === d && jumlahH(d, m) === DICARI[ke][1]) setKe(ke + 1)
  }
  const kurang = 2 * (ORDE[deret] - 1)
  return (
    <div className="m-grafik">
      <Gambar label={`Rumus garis ${namaDeret(deret, n)}`} tinggi={92}>
        {n > 1 ? (
          <Garis notasi={notasiDeret(deret, n)} kotak={[30, 24, 260, 44]} />
        ) : (
          <text x="160" y="52" textAnchor="middle">
            CH₄, karbonnya hanya satu
          </text>
        )}
      </Gambar>
      <Pilihan label="Deretnya" nilai={deret} isi={DERET} onUbah={(d) => ubah(d, n)} />
      <Geser label="Jumlah karbon:" tampil={String(n)} min={minC(deret)} maks={MAKS_C} nilai={n} onUbah={(x) => ubah(deret, x)} />
      <Hitungan isi={[['Rumus', rumusDeret(deret, n)], ['Hidrogennya', `2 × ${n} ${kurang === 0 ? '+ 2' : kurang === 2 ? '' : '− 2'} = ${jumlahH(deret, n)}`], ['Mr', tulis(mr(notasiDeret(deret, n)), 0)]]} />
      <Cerita beres={ke === 3} judul={ke === 3 ? 'Ketiganya ketemu: C₅H₁₂, C₆H₁₂, dan C₇H₁₂' : DICARI[ke][2]}>
        {ke === 3 ? 'Hidrogennya sama banyak. Tiap ikatan tambahan harus dibayar dengan satu karbon lagi.' : 'Tiap satu karbon bertambah, hidrogennya bertambah dua dan Mr-nya bertambah 14.'}
      </Cerita>
    </div>
  )
}
function Didih({ onAtur }: SisipProps) {
  const [deret, setDeret] = useState<Deret>('alkana')
  const [n, setN] = useState(1)
  const [capai, setCapai] = useState(false)
  const D = HOMOLOG[deret].didih
  const [x, y] = [(k: number) => 52 + (k - 1) * 35, (t: number) => 20 + ((140 - t) / 320) * 130]
  const ubah = (d: Deret, k: number) => {
    const m = Math.max(minC(d), k)
    setDeret(d)
    setN(m)
    onAtur({ deret: d, n: m })
    if (HOMOLOG[d].didih[m - 1] > 100) setCapai(true)
  }
  const titik = D.flatMap((t, i) => (Number.isNaN(t) ? [] : [[x(i + 1), y(t)] as const]))
  return (
    <div className="m-grafik">
      <Gambar label={`Titik didih ${deret} dengan 1 sampai 8 karbon. ${besar(namaDeret(deret, n))} mendidih di ${tulisSuhu(D[n - 1])}.`} tinggi={184}>
        {[100, 0, -100].map((t) => (
          <g key={t}>
            <line className="kisi" x1="46" x2="306" y1={y(t)} y2={y(t)} />
            <text x="40" y={y(t) + 5} textAnchor="end">
              {t < 0 ? `−${-t}` : t}
            </text>
          </g>
        ))}
        <line className="tujuan" x1="46" x2="306" y1={y(KAMAR)} y2={y(KAMAR)} />
        <text x="306" y={y(KAMAR) - 6} textAnchor="end" className="alas">
          suhu kamar
        </text>
        <path d={`M${titik.map((p) => p.join(' ')).join('L')}`} />
        {titik.map(([a, b]) => (
          <circle key={a} className="butir" cx={a} cy={b} r="4" />
        ))}
        <circle cx={x(n)} cy={y(D[n - 1])} r="8" />
        {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <text key={k} className={k === n ? 'kini' : ''} x={x(k)} y="176" textAnchor="middle">
            {k}
          </text>
        ))}
      </Gambar>
      <Pilihan label="Deretnya" nilai={deret} isi={DERET} onUbah={(d) => ubah(d, n)} />
      <Geser label="Jumlah karbon:" tampil={String(n)} min={minC(deret)} maks={MAKS_C} nilai={n} onUbah={(k) => ubah(deret, k)} />
      <Cerita beres={capai} judul={`${besar(namaDeret(deret, n))} mendidih di ${tulisSuhu(D[n - 1])}`}>
        {`Titiknya di ${D[n - 1] < KAMAR ? 'bawah' : 'atas'} garis suhu kamar, jadi berupa ${wujud(D[n - 1]) === 'gas' ? 'gas' : 'cairan'}. `}
        {capai ? 'Kenaikannya makin landai, karena satu karbon tambahan makin tidak berarti di rantai yang sudah panjang.' : 'Coba cari yang titik didihnya di atas air mendidih.'}
      </Cerita>
    </div>
  )
}
function Fraksi() {
  const [i, setI] = useState(-1)
  const [lihat, setLihat] = useState<readonly number[]>([])
  const f = FRAKSI[i]
  const y = (k: number) => 34 + k * 32
  const semua = lihat.length === FRAKSI.length
  return (
    <div className="m-grafik">
      <Gambar
        label="Menara distilasi dengan lima lantai. Yang paling atas paling dingin."
        tinggi={196}
        atas={FRAKSI.map((x, k) => (
          <button
            key={x.id}
            type="button"
            style={{ left: '50%', top: `${(y(k) / 196) * 100}%` }}
            aria-label={x.nama}
            aria-pressed={k === i}
            onClick={() => {
              setI(k)
              if (!lihat.includes(k)) setLihat([...lihat, k])
            }}
          />
        ))}
      >
        <rect className="dinding" x="112" y="12" width="96" height="172" rx="26" />
        {FRAKSI.map((x, k) => (
          <g key={x.id}>
            <line className="patok" x1="118" x2="202" y1={y(k) + 16} y2={y(k) + 16} />
            <line className="patok" x1="208" x2="226" y1={y(k)} y2={y(k)} />
            <text className={k === i ? 'kini' : ''} x="232" y={y(k) + 5}>
              {x.nama}
            </text>
          </g>
        ))}
        <text x="104" y={y(0) + 5} textAnchor="end">
          dingin
        </text>
        <text x="104" y={y(4) + 5} textAnchor="end">
          panas
        </text>
        <path d={`M76 ${y(4) - 14}V${y(0) + 16}M68 ${y(0) + 26}L76 ${y(0) + 16}L84 ${y(0) + 26}`} />
      </Gambar>
      {f && <Hitungan isi={[['Karbonnya', f.C], ['Titik didih', f.didih], ['Dipakai untuk', f.guna]]} />}
      <Cerita beres={semua} judul={f ? f.nama : 'Mulai dari lantai mana saja'}>
        {semua ? 'Makin pendek rantainya, makin rendah titik didihnya, dan makin tinggi ia naik sebelum mengembun.' : f ? `Sudah ${lihat.length} dari ${FRAKSI.length} lantai.` : 'Minyak mentah masuk dari bawah dalam keadaan sangat panas.'}
      </Cerita>
    </div>
  )
}

// ================================================================ 3. Tata nama
const JALUR = ['CC(CC)CC', 'CC(CC)CC(C)C', 'CCCC(CC(C)C)CC'] as const
function Rantai() {
  const [ke, setKe] = useState(0)
  const [jalur, setJalur] = useState<readonly number[]>([])
  const notasi = JALUR[ke]
  const s = susun(notasi)
  const p = letak(notasi, LUAS, 46)
  const target = rantaiInduk(notasi).jalur.length
  const beres = jalur.length === target
  const ujung = jalur.at(-1)
  const buntu = !beres && ujung !== undefined && s.tetangga[ujung].every((x) => s.u[x.ke] !== 'C' || jalur.includes(x.ke))
  const akhir = ke === JALUR.length - 1
  return (
    <div className="m-grafik">
      <p className="m-ket">
        {ke + 1} dari {JALUR.length}
      </p>
      <Gambar
        label={`Rumus garis dengan ${s.utama} karbon`}
        tinggi={140}
        atas={
          <Ketuk
            p={p}
            tinggi={140}
            nama={(i) => `Karbon ${i + 1}${jalur.includes(i) ? ', sudah di jalur' : ''}`}
            dipilih={(i) => jalur.includes(i)}
            onPilih={(i) => {
              if (beres || jalur.includes(i)) return
              setJalur(ujung !== undefined && s.tetangga[ujung].some((x) => x.ke === i) ? [...jalur, i] : [i])
            }}
          />
        }
      >
        <Garis notasi={notasi} kotak={LUAS} maks={46} />
        {jalur.length > 1 && <path d={`M${jalur.map((i) => p[i].join(' ')).join('L')}`} strokeLinecap="round" />}
      </Gambar>
      <Cerita beres={beres} judul={beres ? `${target} karbon, jadi induknya ${awalan(target)}ana` : jalur.length ? `Jalurmu ${jalur.length} karbon` : 'Mulai dari salah satu ujung'}>
        {beres ? 'Jalurnya berbelok, dan itu tidak apa-apa. Sisanya menjadi cabang.' : buntu ? 'Jalur ini sudah mentok, dan masih ada yang lebih panjang. Coba mulai dari ujung lain.' : 'Ketuk titik berikutnya yang terhubung langsung. Mengetuk titik yang jauh akan memulai jalur baru.'}
      </Cerita>
      <Tombol disabled={!beres} onClick={() => (setKe(akhir ? 0 : ke + 1), setJalur([]))}>
        {akhir ? 'Ulangi dari awal' : 'Berikutnya'}
      </Tombol>
    </div>
  )
}
/** Kerangka dengan nomor di tiap karbon rantai induknya. */
const Bernomor = ({ notasi, balik, kotak }: { notasi: string; balik: boolean; kotak: Kotak }) => {
  const { jalur } = rantaiInduk(notasi)
  const p = letak(notasi, kotak)
  return (
    <>
      <Garis notasi={notasi} kotak={kotak} />
      {jalur.map((i, k) => (
        <g key={i}>
          <circle className="butir" cx={p[i][0]} cy={p[i][1]} r="9" />
          <text x={p[i][0]} y={p[i][1] + 4.5} textAnchor="middle" className="pada">
            {balik ? jalur.length - k : k + 1}
          </text>
        </g>
      ))}
    </>
  )
}
const ARAH: readonly [notasi: string, tukar: boolean, sebab: string][] = [
  ['CC(C)CCC', false, 'Metilnya di nomor 2. Dari arah lain nomornya 4.'],
  ['CC(C)CC(CC)CC', true, 'Cabangnya di nomor 2 dan 4. Dari arah lain, 3 dan 5.'],
  ['CC(C)CC=C', true, 'Ikatan rangkapnya di nomor 1. Ia didahulukan, walaupun metilnya jadi bernomor 4.'],
  ['CC=CCC(C)C', false, 'Ikatan rangkapnya di nomor 2. Dari arah lain ia di nomor 4, walaupun metilnya bernomor 2.'],
]
const Nomor = ({ onAtur }: SisipProps) => (
  <Antre
    label="Penomoran yang benar"
    bantuan="Coba lagi. Kalau ada ikatan rangkap, dahulukan dia. Kalau tidak ada, bandingkan nomor cabang pertamanya."
    pilihan={[['atas', 'Yang atas'], ['bawah', 'Yang bawah']]}
    kasus={ARAH.map(([notasi, tukar, sebab]) => ({
      nama: 'Penomoran mana yang dipakai?',
      jawab: tukar ? 'bawah' : 'atas',
      sebab: `${sebab} Namanya ${namaHidrokarbon(notasi)}.`,
      gambar: (
        <Gambar label="Kerangka yang sama dinomori dari dua arah" tinggi={208}>
          <Bernomor notasi={notasi} balik={tukar} kotak={[50, 18, 220, 70]} />
          <line className="kisi" x1="16" x2="304" y1="104" y2="104" />
          <Bernomor notasi={notasi} balik={!tukar} kotak={[50, 122, 220, 70]} />
        </Gambar>
      ),
    }))}
    onAtur={onAtur}
  />
)
const Satu = ({ notasi, tinggi = 120 }: { notasi: string; tinggi?: number }) => (
  <Gambar label="Rumus garis molekulnya" tinggi={tinggi}>
    <Garis notasi={notasi} kotak={[40, 22, 240, tinggi - 44]} />
  </Gambar>
)
type Huruf = 'a' | 'b' | 'c'
const NAMA: readonly [notasi: string, benar: Huruf, lain: readonly [string, string], sebab: string][] = [
  ['CC(C)(C)C', 'b', ['2-dimetilpropana', 'pentana'], 'Rantainya tiga karbon. Tiap metil punya nomor, walaupun nomornya sama.'],
  ['CCC(CC)CC', 'a', ['2-etilbutana', '3-propilpentana'], 'Jalur lima karbon lewat arah mana pun, dan cabangnya etil di tengah.'],
  ['CC(C)C(C)C', 'c', ['2-metil-3-metilbutana', 'heksana'], 'Dua metil yang sama digabung dengan awalan di.'],
  ['C=CCC', 'b', ['3-butena', 'butana'], 'Penomorannya mulai dari ujung yang dekat ikatan rangkap.'],
  ['C#CC(C)C', 'a', ['2-metil-3-butuna', '1-pentuna'], 'Ikatan rangkap tiga didahulukan, jadi metilnya bernomor 3.'],
]
const Namai = ({ onAtur }: SisipProps) => (
  <Antre<Huruf>
    label="Namanya"
    bantuan="Coba lagi. Hitung rantai terpanjangnya, lalu periksa nomornya dari kedua arah."
    pilihan={[]}
    kasus={NAMA.map(([notasi, benar, lain, sebab], k) => {
      const sisa = [...lain]
      return { nama: `Molekul ${k + 1}: apa namanya?`, jawab: benar, sebab, gambar: <Satu notasi={notasi} />, pilihan: (['a', 'b', 'c'] as const).map((h) => [h, h === benar ? namaHidrokarbon(notasi) : sisa.shift()!] as const) }
    })}
    onAtur={onAtur}
  />
)

// ================================================================ 4. Isomer
const DUA: readonly [a: string, b: string, jawab: 'sama' | 'isomer' | 'bukan', sebab: string][] = [
  ['CCCCC', 'CC(C)CC', 'isomer', 'Keduanya C₅H₁₂, tetapi yang kedua bercabang. Ini isomer rangka.'],
  ['CC(C)CC', 'CCC(C)C', 'sama', 'Yang kanan hanya digambar terbalik. Keduanya bernama 2-metilbutana.'],
  ['CCCC', 'CCCCC', 'bukan', 'Empat karbon dan lima karbon, jadi rumus molekulnya berbeda.'],
  ['C=CCC', 'CC=CC', 'isomer', 'Keduanya C₄H₈. Letak ikatan rangkapnya yang berpindah.'],
  ['CCCCCC', 'C1CCCCC1', 'bukan', 'Karbonnya sama-sama enam, tetapi cincinnya kehilangan dua hidrogen: C₆H₁₄ dan C₆H₁₂.'],
  ['CCCO', 'CCOC', 'isomer', 'Keduanya C₃H₈O. Yang kiri alkohol, yang kanan eter.'],
]
const Isomer = ({ onAtur }: SisipProps) => (
  <Antre
    label="Hubungan keduanya"
    bantuan="Coba lagi. Samakan dulu jumlah karbon dan hidrogennya. Kalau sama, telusuri rantai terpanjangnya."
    pilihan={[['sama', 'Molekul yang sama'], ['isomer', 'Isomer'], ['bukan', 'Bukan keduanya']]}
    kasus={DUA.map(([a, b, jawab, sebab], k) => ({
      nama: `Pasangan ${k + 1}: apa hubungannya?`,
      jawab,
      sebab,
      gambar: (
        <Gambar label="Dua rumus garis berdampingan" tinggi={116}>
          <Garis notasi={a} kotak={[22, 26, 116, 64]} maks={30} />
          <line className="kisi" x1="160" x2="160" y1="14" y2="102" />
          <Garis notasi={b} kotak={[182, 26, 116, 64]} maks={30} />
        </Gambar>
      ),
    }))}
    onAtur={onAtur}
  />
)
/** Semua isomer rangka yang masih muat digambar. */
const BENTUK: Record<number, readonly string[]> = {
  4: ['CCCC', 'CC(C)C'],
  5: ['CCCCC', 'CC(C)CC', 'CC(C)(C)C'],
  6: ['CCCCCC', 'CC(C)CCC', 'CCC(C)CC', 'CC(C)(C)CC', 'CC(C)C(C)C'],
}
function Jumlah() {
  const [n, setN] = useState(4)
  const banyak = ISOMER_ALKANA[n - 1]
  const gambar = BENTUK[n]
  return (
    <div className="m-grafik">
      <Gambar label={`${banyak} isomer untuk ${n} karbon`} tinggi={160}>
        {gambar
          ? gambar.map((x, i) => {
              const kolom = gambar.length > 3 ? 3 : gambar.length
              const [w, h] = [320 / kolom, gambar.length > 3 ? 80 : 160]
              return <Garis key={x} notasi={x} kotak={[(i % kolom) * w + 16, Math.floor(i / kolom) * h + 18, w - 32, h - 36]} maks={24} />
            })
          : Array.from({ length: banyak }, (_, i) => <circle key={i} className="butir" cx={20 + (i % 15) * 20} cy={24 + Math.floor(i / 15) * 27} r="7" />)}
      </Gambar>
      <Geser label="Jumlah karbon:" tampil={String(n)} min={4} maks={10} nilai={n} onUbah={setN} />
      <Cerita beres={n === 10} judul={`C${bawah(n)}H${bawah(2 * n + 2)} punya ${banyak} isomer`}>
        {gambar ? (n === 6 ? 'Coba beri nama kelimanya. Tidak ada dua yang namanya sama.' : 'Semuanya digambar di atas.') : n === 10 ? 'Satu titik berarti satu isomer. Itu baru sepuluh karbon.' : 'Sekarang sudah terlalu banyak untuk digambar, jadi satu titik mewakili satu isomer.'}
      </Cerita>
    </div>
  )
}

// ================================================================ 5. Gugus fungsi
const GOLONGAN: readonly [notasi: string, jawab: Gugus, lain: readonly Gugus[], sebab: string][] = [
  ['CCCO', 'alkohol', ['eter', 'aldehida', 'asam'], '-OH menempel di karbon yang semua ikatannya tunggal.'],
  ['CC(=O)CC', 'keton', ['aldehida', 'ester', 'alkohol'], 'C=O diapit dua karbon, jadi bukan di ujung.'],
  ['CC(=O)OCC', 'ester', ['eter', 'asam', 'keton'], 'Ada C=O, dan oksigen di sebelahnya memegang karbon lagi.'],
  ['CCC=O', 'aldehida', ['keton', 'alkohol', 'asam'], 'C=O berada di ujung rantai.'],
  ['CCOCC', 'eter', ['alkohol', 'ester', 'keton'], 'Oksigennya terjepit di antara dua karbon, tanpa ikatan rangkap.'],
  ['CCC(=O)O', 'asam', ['ester', 'aldehida', 'alkohol'], 'C=O dan -⁠OH menempel di karbon yang sama.'],
  ['CCCN', 'amina', ['alkohol', 'haloalkana', 'asam'], 'Ada nitrogen yang memegang hidrogen.'],
]
const GolonganApa = ({ onAtur }: SisipProps) => (
  <Antre<Gugus>
    label="Golongannya"
    bantuan="Coba lagi. Lihat atom apa yang ada selain karbon, lalu periksa apakah ada garis rangkap ke oksigen."
    pilihan={[]}
    kasus={GOLONGAN.map(([notasi, jawab, lain, sebab], k) => {
      const semua = [...lain]
      semua.splice((k * 2 + 1) % 4, 0, jawab)
      return { nama: `Molekul ${k + 1}: golongan apa?`, jawab, sebab, gambar: <Satu notasi={notasi} tinggi={104} />, pilihan: semua.map((g) => [g, GUGUS[g].nama] as const), atur: { gugus: jawab, n: Math.min(4, susun(notasi).u.filter((u) => u === 'C').length) } }
    })}
    onAtur={onAtur}
  />
)
function Air() {
  const [n, setN] = useState(1)
  const g = LARUT_ALKOHOL[n - 1]
  const penuh = g === Infinity
  const zat = `${n > 2 ? '1-' : ''}${awalan(n)}anol`
  return (
    <div className="m-grafik">
      <Gambar label={`${besar(zat)}: ${penuh ? 'bercampur berapa pun jumlahnya' : `${tulis(g, 1)} gram larut di satu liter air`}`} tinggi={150}>
        <Garis notasi={`${'C'.repeat(n)}O`} kotak={[40, 18, 240, 40]} />
        <rect className="pita kosong" x="20" y="88" width="280" height="24" rx="8" />
        <rect className={`isi ${penuh ? 'cukup' : ''}`} x="20" y="88" width={280 * Math.min(1, g / 100)} height="24" rx="8" />
        <text x="20" y="134">
          0
        </text>
        <text x="300" y="134" textAnchor="end">
          100 gram per liter
        </text>
      </Gambar>
      <Geser label="Jumlah karbon:" tampil={String(n)} min={1} maks={6} nilai={n} onUbah={setN} />
      <Cerita beres={n === 6} judul={penuh ? `${besar(zat)} bercampur tanpa batas` : `${besar(zat)} hanya larut ${tulis(g, 1)}\u00a0gram`}>
        {penuh ? 'Gugus -⁠OH berikatan hidrogen dengan air, dan rantainya masih cukup pendek untuk ikut masuk.' : n === 6 ? 'Rantai enam karbon jauh lebih besar pengaruhnya daripada satu -⁠OH. Alkohol ini hampir seperti minyak.' : 'Rantai nonpolarnya mulai mengganggu ikatan hidrogen di antara molekul air.'}
      </Cerita>
    </div>
  )
}

// ================================================================ 6. Reaksi
const ReaksiApa = ({ onAtur }: SisipProps) => (
  <Antre
    label="Jenis reaksinya"
    bantuan="Coba lagi. Dua menjadi satu berarti adisi. Satu menjadi dua dengan ikatan rangkap baru berarti eliminasi. Bertukar bagian berarti substitusi."
    pilihan={[['adisi', 'Adisi'], ['eliminasi', 'Eliminasi'], ['substitusi', 'Substitusi'], ['ester', 'Esterifikasi']]}
    kasus={[
      { nama: 'C₂H₄ + H₂ → C₂H₆', jawab: 'adisi', sebab: 'Ikatan rangkapnya terbuka untuk memegang dua hidrogen. Begitulah margarin dibuat.', atur: { reaksi: 'adisi', t: 3 } },
      { nama: 'CH₄ + Br₂ → CH₃Br + HBr', jawab: 'substitusi', sebab: 'Satu hidrogen ditukar dengan satu bromin.', atur: { reaksi: 'substitusi', t: 3 } },
      { nama: 'C₃H₇OH → C₃H₆ + H₂O', jawab: 'eliminasi', sebab: 'Air dilepas, dan muncul ikatan rangkap.', atur: { reaksi: 'eliminasi', t: 3 } },
      { nama: 'HCOOH + CH₃OH → HCOOCH₃ + H₂O', jawab: 'ester', sebab: 'Asam dan alkohol bergabung sambil melepas air.', atur: { reaksi: 'ester', t: 3 } },
      { nama: 'C₃H₆ + HCl → C₃H₇Cl', jawab: 'adisi', sebab: 'Dua molekul menjadi satu tanpa zat sisa.', atur: { reaksi: 'adisi', t: 3 } },
      { nama: 'C₆H₆ + Cl₂ → C₆H₅Cl + HCl', jawab: 'substitusi', sebab: 'Benzena menukar hidrogennya, dan cincinnya tetap utuh.', atur: { reaksi: 'substitusi', t: 3 } },
    ]}
    onAtur={onAtur}
  />
)
const PESANAN = ['pisang', 'nanas', 'gandapura'] as const
function Ester({ onAtur }: SisipProps) {
  const [asam, setAsam] = useState<Asam>('etanoat')
  const [alkohol, setAlkohol] = useState<Alkohol>('metanol')
  const [ke, setKe] = useState(0)
  const a = aroma(asam, alkohol)
  const racik = (x: Asam, y: Alkohol) => {
    setAsam(x)
    setAlkohol(y)
    onAtur({ reaksi: 'ester', t: 3 })
    if (aroma(x, y) === PESANAN[ke]) setKe(ke + 1)
  }
  const selesai = ke === PESANAN.length
  return (
    <div className="m-grafik m-ester">
      <Gambar label={`Rumus garis ${namaEster(asam, alkohol)}`} tinggi={124}>
        <Garis notasi={notasiEster(asam, alkohol)} kotak={[34, 24, 252, 76]} maks={34} />
      </Gambar>
      <Pilihan label="Asamnya" nilai={asam} isi={(Object.keys(ASAM) as Asam[]).map((k) => [k, besar(ASAM[k][0])] as const)} onUbah={(x) => racik(x, alkohol)} />
      <Pilihan label="Alkoholnya" nilai={alkohol} isi={(Object.keys(ALKOHOL) as Alkohol[]).map((k) => [k, besar(ALKOHOL[k][0])] as const)} onUbah={(y) => racik(asam, y)} />
      <strong>{selesai ? 'Ketiga pesanan selesai' : `Pesanan ${ke + 1} dari 3: aroma ${PESANAN[ke]}`}</strong>
      <Cerita beres={selesai} judul={besar(namaEster(asam, alkohol))}>
        {a ? `Aromanya seperti ${a}. ` : 'Esternya bisa terbentuk, tetapi aromanya tidak kami catat di sini. '}
        {selesai ? `Dengan asam yang sama, alkohol lain memberi aroma lain. ${AROMA.length} aroma tersedia di alat ini.` : 'Namanya selalu dimulai dari alkoholnya.'}
      </Cerita>
    </div>
  )
}

// ================================================================ 7. Benzena
const CARI_POSISI = [['para', 4], ['orto', 2], ['meta', 3]] as const
const letakCincin = (no: number): [number, number] => {
  const s = (Math.PI / 3) * (no - 1)
  return [160 + 52 * Math.sin(s), 92 - 52 * Math.cos(s)]
}
/** Nomor terkecil dari gugus kedua: 6 sama dengan 2, dan 5 sama dengan 3. */
const nomorKecil = (no: number) => (no > 4 ? 8 - no : no)
function LetakGugus({ onAtur }: SisipProps) {
  const [ke, setKe] = useState(0)
  const [no, setNo] = useState(0)
  const selesai = ke === CARI_POSISI.length
  const p = [1, 2, 3, 4, 5, 6].map(letakCincin)
  const nama = no ? CARI_POSISI.find(([, n]) => n === nomorKecil(no))![0] : ''
  const tepat = ke > 0 && no > 0 && CARI_POSISI[ke - 1][0] === nama
  return (
    <div className="m-grafik">
      <Gambar
        label={`Cincin benzena dengan metil di nomor 1${no ? ` dan nitro di nomor ${no}` : ''}`}
        tinggi={184}
        atas={
          <Ketuk
            p={p.slice(1)}
            tinggi={184}
            nama={(i) => `Karbon nomor ${i + 2}`}
            dipilih={(i) => i + 2 === no}
            onPilih={(i) => {
              if (selesai) return
              const x = i + 2
              setNo(x)
              const k = CARI_POSISI.find(([, n]) => n === nomorKecil(x))![0]
              onAtur({ lihat: 'posisi', posisi: k, t: 3 })
              if (k === CARI_POSISI[ke][0]) setKe(ke + 1)
            }}
          />
        }
      >
        {p.map(([x, y], i) => {
          const [a, b] = p[(i + 1) % 6]
          return <line key={i} className="patok" strokeLinecap="round" x1={x} y1={y} x2={a} y2={b} />
        })}
        <circle className="lingkar" cx="160" cy="92" r="30" />
        <line className="patok" x1="160" y1="40" x2="160" y2="24" />
        <text className="alas" x="160" y="20" textAnchor="middle">
          CH₃
        </text>
        {no > 0 && (
          <text className="alas kini" x={160 + (p[no - 1][0] - 160) * 1.62} y={97 + (p[no - 1][1] - 92) * 1.45} textAnchor="middle">
            NO₂
          </text>
        )}
      </Gambar>
      <strong>{selesai ? 'Ketiga letaknya sudah benar' : `Tempelkan nitro di letak ${CARI_POSISI[ke][0]}`}</strong>
      <Cerita beres={selesai} judul={no ? `${tepat ? 'Tepat' : 'Belum tepat'}, itu letak ${nama}` : 'Karbon pemegang -⁠CH₃ adalah nomor 1'}>
        {no ? `Nomornya 1 dan ${nomorKecil(no)}${no > 4 ? ', karena dihitung dari arah yang lebih dekat' : ''}. Namanya ${nomorKecil(no)}-nitrotoluena.` : 'Hitung dari situ, searah atau berlawanan jarum jam.'}
      </Cerita>
      {selesai && (
        <Tombol jenis="kedua" onClick={() => (setKe(0), setNo(0))}>
          Ulangi
        </Tombol>
      )}
    </div>
  )
}

export const SISIP: Record<string, (p: SisipProps) => ReactNode> = {
  organik: Organik,
  lengan: Lengan,
  kedudukan: Kedudukan,
  homolog: Homolog,
  didih: Didih,
  fraksi: Fraksi,
  rantai: Rantai,
  nomor: Nomor,
  namai: Namai,
  isomer: Isomer,
  jumlah: Jumlah,
  gugus: GolonganApa,
  air: Air,
  reaksi: ReaksiApa,
  ester: Ester,
  posisi: LetakGugus,
}
