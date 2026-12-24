import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBolt, faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { useEffect, useState } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { BAHAN, fluksBidang, garisMedan, jarakPetir, kapasitas, pangkalGaris, paralel, seri, simpangan, tembus, type Bahan } from './hitung.ts'

type Titik = readonly [number, number]
const jalur = (titik: readonly Titik[]) => titik.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
const deret = (n: number, f: (u: number) => Titik) => jalur(Array.from({ length: n + 1 }, (_, i) => f(i / n)))
const Centang = () => <FontAwesomeIcon icon={faCircleCheck} aria-hidden />
/** Muatan kecil di gambar datar. Tandanya selalu tertulis, jadi tidak bergantung pada warna. */
const Muatan = ({ x, y, q, r = 12 }: { x: number; y: number; q: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} className={q > 0 ? 'plus' : q < 0 ? 'minus' : 'netral'} />
    {q !== 0 && <path className="tanda" d={`M${x - r * 0.45} ${y}h${r * 0.9}${q > 0 ? `M${x} ${y - r * 0.45}v${r * 0.9}` : ''}`} />}
  </>
)
/** Kepala panah di (x, y) yang menghadap sudut `a`. */
const ujung = (x: number, y: number, a: number, s = 7) => jalur([[x - s * Math.cos(a - 0.55), y - s * Math.sin(a - 0.55)], [x, y], [x - s * Math.cos(a + 0.55), y - s * Math.sin(a + 0.55)]])

const Jenis = ({ onAtur }: SisipProps) => (
  <Antre
    label="Jenis bahannya"
    bantuan="Coba lagi. Apakah bahan ini punya muatan yang bebas berpindah?"
    pilihan={[['konduktor', 'Konduktor'], ['isolator', 'Isolator']]}
    kasus={[
      { nama: 'Kabel tembaga', jawab: 'konduktor', sebab: 'Elektron luarnya bebas berpindah dari atom ke atom.' },
      { nama: 'Gagang obeng dari plastik', jawab: 'isolator', sebab: 'Elektronnya terikat. Karena itu gagangnya aman dipegang.' },
      { nama: 'Balon karet yang digosok rambut', jawab: 'isolator', sebab: 'Muatannya diam di tempat yang tergosok, tidak menyebar ke seluruh balon.', atur: { lihat: 'gosok', t: 2 } },
      { nama: 'Air laut', jawab: 'konduktor', sebab: 'Garam yang larut menjadi ion, dan ion bebas bergerak.' },
      { nama: 'Tubuh manusia', jawab: 'konduktor', sebab: 'Cairan tubuh penuh ion. Karena itu listrik berbahaya bagi kita.' },
      { nama: 'Kaca jendela yang kering', jawab: 'isolator', sebab: 'Elektronnya terikat kuat di atomnya.' },
      { nama: 'Bola logam di atas tiang plastik', jawab: 'konduktor', sebab: 'Muatannya langsung menyebar di permukaan bola. Tiang plastiknya yang mencegah muatan itu lari ke tanah.', atur: { lihat: 'induksi', t: 1 } },
    ]}
    onAtur={onAtur}
  />
)

const Tanda = ({ onAtur }: SisipProps) => (
  <Antre
    label="Muatannya"
    bantuan="Coba lagi. Tolakan hanya terjadi di antara muatan sejenis, tetapi benda netral pun bisa tertarik."
    pilihan={[['plus', 'Positif'], ['minus', 'Negatif'], ['netral', 'Netral']]}
    kasus={[
      { nama: 'Bola A ditolak oleh batang negatif', jawab: 'minus', sebab: 'Yang saling menolak pasti sejenis.' },
      { nama: 'Bola B ditolak oleh batang positif', jawab: 'plus', sebab: 'Sejenis dengan batangnya, yaitu positif.' },
      { nama: 'Bola C ditarik batang positif, dan juga ditarik batang negatif', jawab: 'netral', sebab: 'Muatan di dalamnya bergeser mengikuti batangnya. Benda netral bisa ditarik oleh keduanya.', atur: { lihat: 'gosok', t: 3 } },
      { nama: 'Bola D ditarik oleh bola A yang negatif, dan ditolak oleh bola B yang positif', jawab: 'plus', sebab: 'Tolakan dari B sudah cukup untuk memastikan bahwa D positif.' },
      { nama: 'Batang kaca setelah digosok kain sutra dan elektronnya pindah ke kain', jawab: 'plus', sebab: 'Kacanya kekurangan elektron.' },
      { nama: 'Kain sutra yang menerima elektron itu', jawab: 'minus', sebab: 'Kainnya kelebihan elektron, sebanyak yang hilang dari kaca.', atur: { lihat: 'gosok', t: 1 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Kuadrat terbalik
function Kuadrat({ onAtur }: SisipProps) {
  const [r, setR] = useState(20)
  const X = (x: number) => 30 + ((x - 10) / 50) * 276
  const Y = (f: number) => 150 - f * 132
  const f = (10 / r) ** 2
  const pas = r === 30
  const ubah = (x: number) => (setR(x), onAtur({ q1: 2, q2: 2, r: x }))
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 180" role="img" aria-label={`Pada jarak ${r} sentimeter, gayanya ${tulis(f, 2)} kali gaya pada jarak 10 sentimeter`}>
          <line className="kisi" x1="30" x2="306" y1="150" y2="150" />
          <line className="kisi" x1="30" x2="30" y1="10" y2="150" />
          <path className="tujuan" d={deret(50, (u) => [X(10 + u * 50), Y(10 / (10 + u * 50))])} />
          <path d={deret(50, (u) => [X(10 + u * 50), Y((10 / (10 + u * 50)) ** 2)])} />
          <circle cx={X(r)} cy={Y(f)} r="7" />
          <text x={X(24)} y={Y(0.56)}>
            kalau hanya 1/r
          </text>
          <text x="24" y="22" textAnchor="end">
            F
          </text>
          {[10, 20, 30, 40, 50, 60].map((x) => (
            <text key={x} x={X(x)} y="170" textAnchor={x === 60 ? 'end' : 'middle'}>
              {x === 60 ? '60 cm' : x}
            </text>
          ))}
        </svg>
      </figure>
      <label className="m-titik">
        <span>Jarak {r} cm</span>
        <input type="range" min={10} max={60} step={5} value={r} aria-valuetext={`${r} sentimeter`} onChange={(e) => ubah(e.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <Centang />} Jaraknya {tulis(r / 10)} kali, gayanya {tulis(f, 3)} kali
        </strong>
        {pas ? 'Tepat. Tiga kali lebih jauh membuat gayanya tinggal sepersembilan, karena 3 × 3 = 9.' : r === 20 ? 'Dua kali lebih jauh, gayanya tinggal seperempat. Sekarang cari jarak yang membuat gayanya sepersembilan.' : 'Cari jarak yang membuat gayanya sepersembilan dari gaya pada 10 cm.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Muatan ketiga
function Tiga() {
  const [x, setX] = useState(35)
  const [q1, q3, L] = [1, 4, 60]
  const X = (cm: number) => 34 + (cm / L) * 252
  // Gaya pada muatan tengah: dari kiri mendorong ke kanan, dari kanan mendorong ke kiri.
  const kiri = q1 / (x * x)
  const kanan = q3 / ((L - x) * (L - x))
  const panjang = (f: number) => Math.min(120, 26 * Math.sqrt(f / (1 / 400)))
  const pas = x === 20
  const Panah = ({ dx, y }: { dx: number; y: number }) => <path className="gaya" d={`M${X(x)} ${y}h${dx.toFixed(1)}${ujung(X(x) + dx, y, dx > 0 ? 0 : Math.PI, 9)}`} />
  const besar = Math.max(kiri, kanan) / Math.min(kiri, kanan)
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 160" role="img" aria-label={`Muatan tengah berjarak ${x} sentimeter dari muatan kiri. ${pas ? 'Gayanya seimbang.' : `Gaya totalnya ke ${kiri > kanan ? 'kanan' : 'kiri'}.`}`}>
          <line className="kisi" x1={X(0)} x2={X(L)} y1="86" y2="86" />
          <Muatan x={X(0)} y={86} q={1} r={13} />
          <Muatan x={X(L)} y={86} q={1} r={22} />
          <Panah dx={panjang(kiri)} y={48} />
          <Panah dx={-panjang(kanan)} y={62} />
          <circle cx={X(x)} cy="86" r="11" />
          <path className="tanda" d={`M${X(x) - 5} 86h10M${X(x)} 81v10`} />
          <text x={X(0)} y="134" textAnchor="middle">
            +1 µC
          </text>
          <text x={X(L)} y="134" textAnchor="middle">
            +4 µC
          </text>
          <text x={X(x)} y="154" textAnchor="middle" className="kini">
            {x} cm
          </text>
        </svg>
      </figure>
      <label className="m-titik">
        <span>Letaknya {x} cm</span>
        <input type="range" min={8} max={48} value={x} aria-valuetext={`${x} sentimeter dari kiri`} onChange={(e) => setX(e.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <Centang />} {pas ? 'Gaya totalnya nol' : `Terdorong ke ${kiri > kanan ? 'kanan' : 'kiri'}`}
        </strong>
        {pas ? 'Jarak ke muatan 4 µC dua kali lebih jauh, yaitu 40 cm. Muatannya empat kali, tetapi jarak dua kali membaginya dengan empat.' : `Dorongan dari ${kiri > kanan ? 'kiri' : 'kanan'} ${tulis(besar)} kali lebih kuat. Geser menjauhinya.`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Lapangan garis medan
const TEMPAT = ['Kiri', 'Tengah', 'Kanan'] as const
const POLA = { satu: 'satu muatan', lawan: 'dua muatan berlawanan', sejenis: 'dua muatan sejenis', tiga: 'tiga muatan' }
type Pola = keyof typeof POLA
const CERITA: Record<Pola | 'kosong', string> = {
  kosong: 'Tidak ada muatan, jadi tidak ada garis.',
  satu: 'Garisnya menyebar lurus ke segala arah. Makin jauh, makin renggang.',
  lawan: 'Garisnya keluar dari yang positif dan melengkung masuk ke yang negatif.',
  sejenis: 'Garisnya saling menghindar. Di antara keduanya ada tempat yang medannya nol.',
  tiga: 'Polanya lebih rumit, tetapi aturannya sama: keluar dari positif, masuk ke negatif, dan tidak pernah berpotongan.',
}
const polaDari = (q: readonly number[]): Pola | 'kosong' => {
  const ada = q.filter(Boolean)
  return ada.length === 0 ? 'kosong' : ada.length === 1 ? 'satu' : ada.length === 3 ? 'tiga' : ada[0] === ada[1] ? 'sejenis' : 'lawan'
}
function Lapangan() {
  const [q, setQ] = useState([1, 0, 0])
  const [temu, setTemu] = useState<Pola[]>(['satu'])
  const S = 50
  const batas = { x: 3.2, y: 1.8 }
  const muatan = q.map((n, i) => ({ q: n, x: (i - 1) * 1.8, y: 0 })).filter((m) => m.q)
  const garis = pangkalGaris(muatan, 12, 0.24).flatMap((g) => {
    const t = garisMedan(muatan, g.dari, g.arah, batas, 0.05, 0.22, 500)
    const [x, y] = t.at(-1)!
    // Garis di antara dua muatan sudah digambar dari sisi positifnya.
    if (g.arah < 0 && Math.abs(x) <= batas.x && Math.abs(y) <= batas.y) return []
    return [g.arah > 0 ? t : t.reverse()]
  })
  const P = ([x, y]: Titik): Titik => [160 + x * S, 90 - y * S]
  const pola = polaDari(q)
  const ganti = (i: number) => {
    const baru = q.map((n, k) => (k === i ? (n === 0 ? 1 : n === 1 ? -1 : 0) : n))
    setQ(baru)
    const p = polaDari(baru)
    if (p !== 'kosong' && !temu.includes(p)) setTemu([...temu, p])
  }
  const kata = (n: number) => (n > 0 ? 'positif' : n < 0 ? 'negatif' : 'kosong')
  return (
    <div className="m-grafik m-lapangan">
      <figure>
        <svg viewBox="0 0 320 180" role="img" aria-label={`Garis medan dengan tempat kiri ${kata(q[0])}, tengah ${kata(q[1])}, kanan ${kata(q[2])}`}>
          {garis.map((t, i) => {
            const k = Math.floor(t.length * 0.5)
            const [a, b] = [P(t[Math.max(0, k - 2)]), P(t[k])]
            return <path key={i} d={jalur(t.filter((_, j) => j % 3 === 0 || j === t.length - 1).map(P)) + ujung(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]))} />
          })}
          {q.map((n, i) => (
            <Muatan key={i} x={160 + (i - 1) * 90} y={90} q={n} r={n ? 13 : 8} />
          ))}
        </svg>
      </figure>
      <div className="m-pilihan" role="group" aria-label="Muatan di tiga tempat">
        {TEMPAT.map((t, i) => (
          <button key={t} type="button" aria-label={`${t}, sekarang ${kata(q[i])}. Tekan untuk mengganti.`} onClick={() => ganti(i)}>
            {t} {q[i] > 0 ? '+' : q[i] < 0 ? '\u2212' : 'kosong'}
          </button>
        ))}
      </div>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {temu.length === 4 && <Centang />} {temu.length} dari 4 pola ditemukan
        </strong>
        {CERITA[pola]} {temu.length < 4 && `Belum dicoba: ${(Object.keys(POLA) as Pola[]).filter((k) => !temu.includes(k)).map((k) => POLA[k]).join(', ')}.`}
      </p>
    </div>
  )
}

const Arah = ({ onAtur }: SisipProps) => (
  <Antre
    label="Arah dorongannya"
    bantuan="Coba lagi. Muatan positif terdorong searah medan, muatan negatif sebaliknya, dan yang netral tidak terdorong."
    pilihan={[['searah', 'Searah medan'], ['lawan', 'Melawan medan'], ['diam', 'Tidak terdorong']]}
    kasus={[
      { nama: 'Proton di antara dua keping', jawab: 'searah', sebab: 'Proton positif, jadi terdorong menuju keping negatif.', atur: { susun: 'keping', x: 0, y: 0 } },
      { nama: 'Elektron di antara dua keping', jawab: 'lawan', sebab: 'Elektron negatif, jadi terdorong menuju keping positif.', atur: { susun: 'keping', x: 3, y: 2 } },
      { nama: 'Neutron di dekat muatan positif', jawab: 'diam', sebab: 'Muatannya nol, jadi gayanya nol sekuat apa pun medannya.', atur: { susun: 'satu', x: 5, y: 0 } },
      { nama: 'Tetes tinta negatif di atas muatan positif', jawab: 'lawan', sebab: 'Medannya menjauhi muatan positif, sedangkan tetes negatif malah tertarik mendekat.', atur: { susun: 'satu', x: 0, y: 7 } },
      { nama: 'Muatan uji positif tepat di tengah dua muatan positif yang sama besar', jawab: 'diam', sebab: 'Dua medannya saling menghapus, jadi medannya nol di situ.', atur: { susun: 'sejenis', x: 0, y: 0 } },
      { nama: 'Ion natrium (Na⁺) di tengah dipol', jawab: 'searah', sebab: 'Ion positif terdorong searah medan, menuju muatan negatif.', atur: { susun: 'dipol', x: 0, y: 0 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Fluks lewat bidang miring
function Fluks() {
  const [a, setA] = useState(0)
  const [E, A] = [500, 0.2]
  const F = fluksBidang(E, A, a)
  const rad = (a * Math.PI) / 180
  const tinggi = 70 * Math.cos(rad)
  const garis = Array.from({ length: 9 }, (_, i) => (i - 4) * 17)
  const kena = garis.filter((d) => Math.abs(d) <= tinggi + 0.5 && a < 90)
  const [dx, dy] = [70 * Math.sin(rad), 70 * Math.cos(rad)]
  const pas = a === 60
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 180" role="img" aria-label={`Bidang dimiringkan ${a} derajat dan menangkap ${kena.length} dari 9 garis`}>
          {garis.map((d) => (
            <path key={d} className={kena.includes(d) ? '' : 'pudar'} d={`M14 ${90 - d}H306${ujung(70, 90 - d, 0)}`} />
          ))}
          <line className="jaring" x1={160 - dx} y1={90 - dy} x2={160 + dx} y2={90 + dy} />
          <path className="tujuan" d={`M160 90L${160 + 60 * Math.cos(rad)} ${90 - 60 * Math.sin(rad)}`} />
          {a > 0 && (
            <text x={160 + 74 * Math.cos(rad / 2)} y={94 - 52 * Math.sin(rad / 2)} className="alas">
              {a}°
            </text>
          )}
        </svg>
        <figcaption>Garis putus-putus: garis normal. Sudutnya diukur dari arah medan</figcaption>
      </figure>
      <label className="m-titik">
        <span>Sudut {a}°</span>
        <input type="range" min={0} max={90} step={5} value={a} aria-valuetext={`${a} derajat`} onChange={(e) => setA(e.target.valueAsNumber)} />
      </label>
      <Hitungan isi={[['Garis tertangkap', `${kena.length} dari 9`], ['Fluks', `${tulis(F, 0)} N m²/C`]]} />
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <Centang />} {a === 0 ? 'Tertangkap semua' : a === 90 ? 'Tidak ada yang tertangkap' : pas ? 'Tepat separuh' : 'Sebagian lolos'}
        </strong>
        {pas ? 'Kosinus 60° adalah ½, jadi fluksnya setengah dari yang terbesar.' : a === 90 ? 'Bidangnya sejajar dengan medan, jadi garisnya hanya lewat di sampingnya.' : 'Cari sudut yang membuat fluksnya tinggal separuh, yaitu 50 N m²/C.'}
      </p>
    </div>
  )
}

const Tertutup = ({ onAtur }: SisipProps) => (
  <Antre
    label="Fluks totalnya"
    bantuan="Coba lagi. Jumlahkan muatan yang ada di dalam permukaan. Yang di luar tidak dihitung."
    pilihan={[['plus', 'Positif'], ['minus', 'Negatif'], ['nol', 'Nol']]}
    kasus={[
      { nama: 'Bola khayal berisi muatan +2 nC', jawab: 'plus', sebab: 'Semua garisnya keluar.', atur: { q: 2, R: 1.8, letak: 'dalam' } },
      { nama: 'Bola khayal yang sama, tetapi muatannya di luar', jawab: 'nol', sebab: 'Tiap garis yang masuk akan keluar lagi.', atur: { q: 2, R: 1.4, letak: 'luar' } },
      { nama: 'Kotak berisi satu dipol, +3 nC dan −3 nC', jawab: 'nol', sebab: 'Jumlah muatannya nol, walaupun medannya tidak nol.' },
      { nama: 'Kubus berisi muatan +1 nC dan −3 nC', jawab: 'minus', sebab: 'Jumlahnya −2 nC, jadi lebih banyak garis yang masuk.', atur: { q: -2, R: 1.8, letak: 'dalam' } },
      { nama: 'Bola berisi +1 nC, dengan muatan −100 nC di luarnya', jawab: 'plus', sebab: 'Yang di luar tidak dihitung, sebesar apa pun.', atur: { q: 1, R: 1.4, letak: 'dalam' } },
      { nama: 'Bola berisi −1 nC yang jari-jarinya dibesarkan', jawab: 'minus', sebab: 'Ukurannya tidak berpengaruh. Muatan di dalamnya tetap −1 nC.', atur: { q: -1, R: 2.4, letak: 'dalam' } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Printer tinta
const SASARAN = [1, -0.6, 0.3]
function Tembak() {
  const [V, setV] = useState(0)
  const [ke, setKe] = useState(0)
  // Muatan per massa 1,15 × 10⁻³ C/kg, laju 18 m/s, keping 1,6 cm yang berjarak 1,5 mm, kertas 2,4 cm di belakangnya.
  const [qm, L, D, v, celah] = [1.15e-3, 0.016, 0.024, 18, 0.0015]
  const E = V / celah
  const mm = simpangan(qm, E, L, D, v) * 1000
  const S = 45
  const X = (m: number) => 40 + (m / (L + D)) * 240
  const Y = (y: number) => 88 - y * S
  const a = (qm * E) / (v * v)
  const lintas = deret(40, (u) => {
    const x = u * (L + D)
    const y = x < L ? (a * x * x) / 2 : a * L * (x - L / 2)
    return [X(x), Y(y * 1000)]
  })
  const selesai = ke >= SASARAN.length
  const kena = !selesai && Math.abs(mm - SASARAN[ke]) < 0.06
  const pelat = (y: number, q: number) => (
    <>
      <line className="pelat" x1={X(0)} x2={X(L)} y1={y} y2={y} />
      {V !== 0 && [0.25, 0.75].map((u) => <Muatan key={u} x={X(L * u)} y={y} q={q} r={8} />)}
    </>
  )
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 176" role="img" aria-label={`Tetes jatuh ${tulis(Math.abs(mm), 2)} milimeter di ${mm < 0 ? 'bawah' : 'atas'} garis tengah${selesai ? '' : `. Sasarannya ${tulis(Math.abs(SASARAN[ke]), 1)} milimeter di ${SASARAN[ke] < 0 ? 'bawah' : 'atas'} garis tengah`}`}>
          <line className="kisi" x1={X(0)} x2={X(L + D)} y1={Y(0)} y2={Y(0)} />
          <line className="kertas" x1={X(L + D) + 4} x2={X(L + D) + 4} y1="14" y2="152" />
          {pelat(Y(0.75), Math.sign(V))}
          {pelat(Y(-0.75), -Math.sign(V))}
          {SASARAN.map((s, i) => (
            <circle key={s} cx={X(L + D) + 4} cy={Y(s)} r="7" className={i < ke ? 'jadi' : i === ke ? 'incar' : 'nanti'} />
          ))}
          <path d={lintas} />
          <Muatan x={X(0) - 14} y={Y(0)} q={-1} r={9} />
          <text x={X(L + D) + 4} y="172" textAnchor="middle">
            kertas
          </text>
        </svg>
      </figure>
      <label className="m-titik">
        <span>Tegangan {tulis(V, 0)} V</span>
        <input type="range" min={-1100} max={1100} step={25} value={V} aria-valuetext={`${V} volt`} onChange={(e) => setV(e.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {(kena || selesai) && <Centang />} {selesai ? 'Ketiga titik tercetak' : kena ? 'Tepat di sasaran' : `Sasaran ${ke + 1} dari ${SASARAN.length}`}
        </strong>
        {selesai ? 'Kalau tegangannya dua kali, simpangannya juga dua kali. Deretan titik seperti inilah yang membentuk huruf.' : kena ? 'Cetak titiknya, lalu lanjut ke sasaran berikutnya.' : V === 0 ? 'Tanpa tegangan, tetesnya lurus. Tetesnya negatif, jadi tertarik ke keping positif.' : `Tetesnya jatuh ${tulis(Math.abs(mm), 2)} mm di ${mm < 0 ? 'bawah' : 'atas'} garis tengah. ${mm < SASARAN[ke] ? 'Naikkan sedikit lagi.' : 'Turunkan sedikit.'}`}
      </p>
      {selesai ? (
        <Tombol jenis="kedua" onClick={() => (setKe(0), setV(0))}>
          Ulangi
        </Tombol>
      ) : (
        kena && <Tombol onClick={() => setKe(ke + 1)}>Cetak titik ini</Tombol>
      )}
      <p className="m-ket">Di printer sungguhan, yang diubah-ubah biasanya muatan tetesnya, sedangkan tegangan kepingnya tetap.</p>
    </div>
  )
}

const Energi = ({ onAtur }: SisipProps) => (
  <Antre
    label="Energi potensialnya"
    bantuan="Coba lagi. Kalau muatannya harus didorong melawan gaya, energinya naik. Kalau bergerak sendiri, energinya turun."
    pilihan={[['naik', 'Naik'], ['turun', 'Turun'], ['tetap', 'Tetap']]}
    kasus={[
      { nama: 'Muatan positif didorong mendekati muatan positif lain', jawab: 'naik', sebab: 'Kamu mendorongnya menaiki bukit.', atur: { susun: 'plus', uji: 'plus', t: 0 } },
      { nama: 'Muatan positif itu dilepaskan', jawab: 'turun', sebab: 'Ia menggelinding turun. Energi potensialnya menjadi energi gerak.', atur: { susun: 'plus', uji: 'plus', t: 2 } },
      { nama: 'Elektron bergerak sendiri mendekati muatan positif', jawab: 'turun', sebab: 'Potensialnya makin tinggi, tetapi muatannya negatif, jadi energinya makin rendah.', atur: { susun: 'plus', uji: 'minus', t: 2 } },
      { nama: 'Muatan digeser di sepanjang garis ekuipotensial', jawab: 'tetap', sebab: 'Tingginya sama, jadi tidak ada usaha.', atur: { susun: 'dipol', uji: 'plus', t: 1 } },
      { nama: 'Elektron ditarik dari keping positif ke keping negatif', jawab: 'naik', sebab: 'Elektron lebih suka di keping positif. Memindahkannya butuh usaha.', atur: { susun: 'keping', uji: 'minus', t: 0 } },
      { nama: 'Dua elektron yang berdekatan saling menjauh', jawab: 'turun', sebab: 'Muatan sejenis saling menolak, jadi menjauh terjadi dengan sendirinya.', atur: { susun: 'minus', uji: 'minus', t: 2 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Seri dan paralel
function Rangkai() {
  const [susun, setSusun] = useState<'paralel' | 'seri'>('paralel')
  const [C2, setC2] = useState(4)
  const [C1, V] = [2, 12]
  const sejajar = susun === 'paralel'
  const C = sejajar ? paralel(C1, C2) : seri(C1, C2)
  const q = sejajar ? [C1 * V, C2 * V] : [C * V, C * V]
  const v = q.map((x, i) => x / (i ? C2 : C1))
  // Satu titik mewakili 4 µC.
  const Kapasitor = ({ x, y, n, nama }: { x: number; y: number; n: number; nama: string }) => {
    const titik = Math.round(n / 4)
    return (
      <>
        <line className="pelat" x1={x - 48} x2={x + 48} y1={y - 8} y2={y - 8} />
        <line className="pelat" x1={x - 48} x2={x + 48} y1={y + 8} y2={y + 8} />
        {Array.from({ length: titik }, (_, i) => [x + (i - (titik - 1) / 2) * 7.6, i] as const).map(([px, i]) => (
          <g key={i}>
            <circle className="plus butir" cx={px} cy={y - 16} r="3.4" />
            <circle className="minus butir" cx={px} cy={y + 16} r="3.4" />
          </g>
        ))}
        <text x={x + 54} y={y + 5}>
          {nama}
        </text>
      </>
    )
  }
  return (
    <div className="m-grafik">
      <Pilihan label="Susunannya" nilai={susun} isi={[['paralel', 'Paralel'], ['seri', 'Seri']] as const} onUbah={setSusun} />
      <figure>
        <svg viewBox="0 0 320 180" role="img" aria-label={`Dua kapasitor ${susun}, 2 dan ${C2} mikrofarad. Kapasitas totalnya ${tulis(C, 2)} mikrofarad.`}>
          {sejajar ? (
            <>
              <path className="kabel" d="M24 78V24H246V82M124 24V82M24 102V156H246V98M124 156V98" />
              <Kapasitor x={124} y={90} n={q[0]} nama="C₁" />
              <Kapasitor x={246} y={90} n={q[1]} nama="C₂" />
            </>
          ) : (
            <>
              <path className="kabel" d="M24 78V14H180V42M180 58V122M180 138V170H24V102" />
              <Kapasitor x={180} y={50} n={q[0]} nama="C₁" />
              <Kapasitor x={180} y={130} n={q[1]} nama="C₂" />
            </>
          )}
          <line className="pelat" x1="10" x2="38" y1="80" y2="80" />
          <line className="pelat" x1="16" x2="32" y1="100" y2="100" />
          <text x="44" y="95">
            12 V
          </text>
        </svg>
        <figcaption>Satu titik mewakili 4 µC</figcaption>
      </figure>
      <label className="m-titik">
        <span>
          C₁ tetap 2 µF, C₂ {C2} µF
        </span>
        <input type="range" min={1} max={4} value={C2} aria-label="Besar kapasitor kedua" aria-valuetext={`${C2} mikrofarad`} onChange={(e) => setC2(e.target.valueAsNumber)} />
      </label>
      <Hitungan isi={[['Kapasitas total', `${tulis(C, 2)} µF`], ['Muatan C₁, C₂', `${tulis(q[0])} dan ${tulis(q[1])} µC`], ['Tegangan C₁, C₂', `${tulis(v[0])} dan ${tulis(v[1])} V`]]} />
      <p className="m-ket" aria-live="polite">
        {sejajar ? 'Keduanya tersambung langsung ke baterai, jadi tegangannya sama. Totalnya lebih besar dari kapasitor mana pun.' : 'Muatannya harus sama, karena keping di tengah hanya saling memindahkan elektron. Totalnya lebih kecil dari kapasitor mana pun.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Merancang penyekat
function Rancang({ onAtur }: SisipProps) {
  const [bahan, setBahan] = useState<Bahan>('udara')
  const [t, setT] = useState(1)
  const C = kapasitas(0.01, t / 1000, BAHAN[bahan].kappa) * 1e9
  const tahan = tembus(bahan, t / 1000)
  const [cukup, kuat] = [C >= 1, tahan >= 5999]
  const ubah = (b: Bahan, d: number) => (setBahan(b), setT(d), onAtur({ A: 100, d: Math.max(1, Math.min(4, d * 2)), k: b, V: 400 }))
  const batang = (y: number, nama: string, nilai: number, maks: number, ok: boolean, teks: string) => (
    <>
      <text x="10" y={y - 10}>
        {nama}
      </text>
      <text x="310" y={y - 10} textAnchor="end" className={ok ? 'kini' : ''}>
        {teks}
      </text>
      <rect className="palung" x="10" y={y} width="300" height="22" rx="11" />
      <rect className={ok ? 'isi cukup' : 'isi'} x="10" y={y} width={Math.max(14, Math.min(1, nilai / maks) * 300)} height="22" rx="11" />
      <line className="patok" x1={10 + 300 * 0.5} x2={10 + 300 * 0.5} y1={y - 5} y2={y + 27} />
    </>
  )
  return (
    <div className="m-grafik">
      <Pilihan label="Bahan penyekat" nilai={bahan} isi={(Object.keys(BAHAN) as Bahan[]).map((b) => [b, BAHAN[b].nama] as const)} onUbah={(b) => ubah(b, t)} />
      <figure>
        <svg viewBox="0 0 320 150" role="img" aria-label={`Kapasitasnya ${tulis(C, 2)} nanofarad, butuh 1. Sanggup menahan ${tulis(tahan, 0)} volt, butuh 6.000.`}>
          {batang(30, 'Kapasitas, butuh 1 nF', C, 2, cukup, `${tulis(C, 2)} nF`)}
          {batang(104, 'Sanggup menahan, butuh 6.000 V', tahan, 12000, kuat, `${tulis(tahan, 0)} V`)}
        </svg>
      </figure>
      <label className="m-titik">
        <span>Tebal penyekat {tulis(t, 2)} mm</span>
        <input type="range" min={0.05} max={2} step={0.05} value={t} aria-valuetext={`${tulis(t, 2)} milimeter`} onChange={(e) => ubah(bahan, Math.round(e.target.valueAsNumber * 100) / 100)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {cukup && kuat && <Centang />} {cukup && kuat ? 'Rancanganmu aman' : cukup ? 'Akan tembus' : kuat ? 'Kapasitasnya kurang' : 'Dua-duanya belum cukup'}
        </strong>
        {cukup && kuat
          ? bahan === 'teflon'
            ? 'Tetapan dielektrik teflon kecil, tetapi bahannya sangat kuat, jadi boleh dibuat tipis sekali.'
            : 'Kaca menang karena tetapan dielektriknya besar. Bahan lain yang juga berhasil adalah teflon yang sangat tipis.'
          : cukup
            ? 'Penyekatnya terlalu tipis untuk 6.000 V. Tebalkan, atau pilih bahan yang lebih kuat.'
            : kuat
              ? 'Penyekatnya terlalu tebal. Tipiskan, atau pilih bahan dengan tetapan dielektrik lebih besar.'
              : 'Bahan ini belum cocok di ketebalan ini. Coba bahan lain.'}
      </p>
      <p className="m-ket">Luas kepingnya 100 cm². Garis tegak menandai kebutuhannya.</p>
    </div>
  )
}

// ---------------------------------------------------------------- Kilat dan guntur
const JEDA = [6, 3, 9]
function Jarak() {
  const [ke, setKe] = useState(0)
  const [detik, setDetik] = useState(-1)
  const [jawab, setJawab] = useState(0)
  const jeda = JEDA[ke % JEDA.length]
  const [jalan, tiba] = [detik >= 0 && detik < jeda, detik >= jeda]
  useEffect(() => {
    if (!jalan) return
    const j = setTimeout(() => setDetik((d) => d + 1), 1000)
    return () => clearTimeout(j)
  }, [jalan, detik])
  const km = jarakPetir(jeda)
  const benar = Math.round(km)
  const X = (k: number) => 44 + (k / 3.4) * 246
  const bunyi = Math.max(0, km - jarakPetir(Math.max(0, detik)))
  const tepat = jawab === benar
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 150" role="img" aria-label={detik < 0 ? 'Kamu berdiri di kiri, awan badai di kejauhan' : tiba ? `Guntur terdengar ${jeda} detik setelah kilat` : `${detik} detik setelah kilat, guntur belum sampai`}>
          <line className="kisi" x1="16" x2="306" y1="124" y2="124" />
          <circle className="orang" cx={X(0)} cy="78" r="9" />
          <path className="orang" d={`M${X(0)} 88v20M${X(0) - 9} 96h18M${X(0)} 108l-8 15M${X(0)} 108l8 15`} />
          {detik >= 0 && (
            <>
              <path className="awan" d={`M${X(km) - 28} 48a13 13 0 0 1 6-24a18 18 0 0 1 34-3a14 14 0 0 1 14 27z`} />
              <path className="kilat" d={`M${X(km) + 2} 50l-9 28h12l-8 44`} />
              {/* Muka bunyi yang merambat ke arah pengamat */}
              {!tiba && [0, 9, 18].map((g) => <path key={g} className="bunyi" d={`M${Math.min(X(km) - 8, X(bunyi) + g)} 78q-10 22 0 44`} />)}
              <text x="160" y="144" textAnchor="middle" className="kini">
                {tiba ? `Guntur! ${jeda} detik` : `${detik} detik`}
              </text>
            </>
          )}
        </svg>
      </figure>
      {detik < 0 ? (
        <Tombol onClick={() => setDetik(0)}>
          <FontAwesomeIcon icon={faBolt} aria-hidden /> Nyalakan kilat
        </Tombol>
      ) : (
        <Pilihan label="Jarak petirnya" nilai={jawab ? String(jawab) : ''} isi={[['1', '1 km'], ['2', '2 km'], ['3', '3 km']] as [string, string][]} onUbah={(j) => tiba && !tepat && setJawab(Number(j))} />
      )}
      <p className="m-cerita" aria-live="polite">
        {detik < 0 ? (
          'Cahaya sampai seketika, bunyi menyusul 343 meter tiap detik. Hitung jedanya.'
        ) : jalan ? (
          'Bunyinya masih di jalan. Hitung terus.'
        ) : jawab ? (
          <>
            <strong>
              {tepat && <Centang />} {tepat ? `Tepat, kira-kira ${tulis(km)} km` : 'Belum tepat'}
            </strong>
            {tepat ? 'Bagi detiknya dengan tiga. Pada jarak ini kamu harus sudah berada di dalam bangunan, dan tetap di sana sampai 30 menit setelah guntur terakhir.' : 'Bunyi butuh sekitar 3 detik untuk menempuh 1 km.'}
          </>
        ) : (
          `Gunturnya terdengar setelah ${jeda} detik. Berapa jauh petirnya?`
        )}
      </p>
      {tepat && tiba && (
        <Tombol jenis="kedua" onClick={() => (setKe(ke + 1), setDetik(-1), setJawab(0))}>
          Petir berikutnya
        </Tombol>
      )}
    </div>
  )
}

const Aman = ({ onAtur }: SisipProps) => (
  <Antre
    label="Pilihanmu"
    bantuan="Coba lagi. Pikirkan jalan arusnya ke tanah: lewat tubuhmu, atau lewat benda lain?"
    pilihan={[['aman', 'Aman'], ['bahaya', 'Berbahaya']]}
    kasus={[
      { nama: 'Berteduh di bawah pohon tinggi yang berdiri sendiri', jawab: 'bahaya', sebab: 'Pohon tinggi mudah tersambar, dan arusnya bisa meloncat ke tubuhmu atau lewat tanah di sekitarnya.', atur: { sasaran: 'pohon', t: 3 } },
      { nama: 'Duduk di mobil beratap logam dengan jendela tertutup', jawab: 'aman', sebab: 'Bodinya bekerja sebagai sangkar Faraday. Jangan menyentuh bagian logamnya.', atur: { sasaran: 'mobil', t: 3 } },
      { nama: 'Meneruskan main bola di lapangan karena belum hujan', jawab: 'bahaya', sebab: 'Petir bisa menyambar di luar daerah hujannya. Di lapangan, kamulah benda tertingginya.' },
      { nama: 'Masuk ke gedung sekolah dan menjauhi jendela', jawab: 'aman', sebab: 'Bangunan yang kokoh adalah tempat terbaik.', atur: { sasaran: 'rumah', t: 3 } },
      { nama: 'Berenang karena air tidak setinggi pohon', jawab: 'bahaya', sebab: 'Air yang tidak murni menghantarkan arus ke segala arah.' },
      { nama: 'Terus naik sepeda motor supaya cepat sampai', jawab: 'bahaya', sebab: 'Tidak ada logam yang mengelilingimu. Berhentilah dan masuk ke bangunan.' },
      { nama: 'Keluar 10 menit setelah guntur terakhir', jawab: 'bahaya', sebab: 'Tunggu sampai 30 menit. Badai yang pergi masih bisa menyambar.' },
    ]}
    onAtur={onAtur}
  />
)

export const SISIP = { bahan: Jenis, tanda: Tanda, kuadrat: Kuadrat, tiga: Tiga, lapangan: Lapangan, arah: Arah, fluks: Fluks, tertutup: Tertutup, tembak: Tembak, energi: Energi, rangkai: Rangkai, rancang: Rancang, jarak: Jarak, aman: Aman }
