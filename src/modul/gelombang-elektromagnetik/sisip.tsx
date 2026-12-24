import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { useState, type ReactNode } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { energiFoton, getaran, panjang } from './Kendali.tsx'
import { BATAS_ION, SPEKTRUM, foton, frekuensi, jarakGema, jenisDari, lambda, malus, pita, resonansi, type Jenis } from './hitung.ts'

type Titik = readonly [number, number]
const jalur = (titik: readonly Titik[]) => titik.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
const deret = (n: number, f: (u: number) => Titik) => jalur(Array.from({ length: n + 1 }, (_, i) => f(i / n)))
const Centang = () => <FontAwesomeIcon icon={faCircleCheck} aria-hidden />
const Gambar = ({ label, tinggi = 176, children, ket }: { label: string; tinggi?: number; children: ReactNode; ket?: string }) => (
  <figure>
    <svg viewBox={`0 0 320 ${tinggi}`} role="img" aria-label={label}>
      {children}
    </svg>
    {ket && <figcaption>{ket}</figcaption>}
  </figure>
)
type GeserProps = { label: string; tampil: string; min: number; maks: number; langkah?: number; nilai: number; onUbah: (n: number) => void }
const Geser = ({ label, tampil, min, maks, langkah = 1, nilai, onUbah }: GeserProps) => (
  <label className="m-titik">
    <span>
      {label} {tampil}
    </span>
    <input type="range" min={min} max={maks} step={langkah} value={nilai} aria-valuetext={tampil} onChange={(e) => onUbah(e.target.valueAsNumber)} />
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

// ================================================================ Antrean kasus
const Pancar = ({ onAtur }: SisipProps) => (
  <Antre
    label="Muatannya"
    bantuan="Coba lagi. Apakah laju atau arah gerak muatannya berubah?"
    pilihan={[['ya', 'Memancar'], ['tidak', 'Tidak memancar']]}
    kasus={[
      { nama: 'Muatan yang diam di atas meja', jawab: 'tidak', sebab: 'Hanya ada medan listrik yang tenang.', atur: { gerak: 'diam', f: 1 } },
      { nama: 'Elektron yang naik turun di antena', jawab: 'ya', sebab: 'Lajunya terus berubah, jadi ia dipercepat.', atur: { gerak: 'getar', f: 2 } },
      { nama: 'Arus searah yang tetap di kabel baterai', jawab: 'tidak', sebab: 'Rata-rata muatannya mengalir dengan laju tetap. Ada medan magnet, tetapi tidak berubah.', atur: { gerak: 'tetap', f: 1 } },
      { nama: 'Elektron cepat yang direm mendadak oleh logam', jawab: 'ya', sebab: 'Pengereman juga percepatan. Dari sinilah sinar-X di tabung rontgen berasal.', atur: { gerak: 'getar', f: 3 } },
      { nama: 'Proton yang melaju lurus dengan laju tetap', jawab: 'tidak', sebab: 'Medannya ikut bergeser utuh, tanpa lekukan yang lepas.', atur: { gerak: 'tetap', f: 1 } },
      { nama: 'Elektron yang berputar dalam lingkaran', jawab: 'ya', sebab: 'Lajunya boleh tetap, tetapi arahnya terus berubah. Itu juga percepatan.', atur: { gerak: 'getar', f: 1 } },
    ]}
    onAtur={onAtur}
  />
)
const Arah = ({ onAtur }: SisipProps) => (
  <Antre
    label="Arah medan magnetnya"
    bantuan="Coba lagi. Luruskan jari searah medan listrik, lalu putar pergelangan sampai ibu jari searah rambatan. Jarimu menekuk ke arah medan magnet."
    pilihan={[['keluar', 'Keluar dari layar'], ['masuk', 'Masuk ke layar'], ['atas', 'Ke atas'], ['bawah', 'Ke bawah']]}
    kasus={[
      { nama: 'Merambat ke kanan, medan listriknya ke atas', jawab: 'keluar', sebab: 'Jari ke atas, ibu jari ke kanan, lalu jari menekuk ke arahmu.', atur: { lihat: 'dua', f: 1, bahan: 'hampa' } },
      { nama: 'Merambat ke kanan, medan listriknya ke bawah', jawab: 'masuk', sebab: 'Medan listriknya berbalik, jadi medan magnetnya juga berbalik.' },
      { nama: 'Merambat ke kiri, medan listriknya ke atas', jawab: 'masuk', sebab: 'Arah rambatnya berbalik, sedangkan medan listriknya tetap. Medan magnetnya ikut berbalik.' },
      { nama: 'Merambat ke kanan, medan listriknya keluar dari layar', jawab: 'bawah', sebab: 'Jari ke arahmu, ibu jari ke kanan, lalu jari menekuk ke bawah.' },
      { nama: 'Merambat ke atas, medan listriknya ke kanan', jawab: 'masuk', sebab: 'Jari ke kanan, ibu jari ke atas, lalu jari menekuk menjauhimu.' },
    ]}
    onAtur={onAtur}
  />
)
const Polar = ({ onAtur }: SisipProps) => (
  <Antre
    label="Keadaannya"
    bantuan="Coba lagi. Hanya gelombang transversal yang bisa dipolarisasi. Tanyakan juga apakah arah getarnya sudah dipilih."
    pilihan={[['sudah', 'Terpolarisasi'], ['belum', 'Belum, tetapi bisa'], ['tidak', 'Tidak bisa']]}
    kasus={[
      { nama: 'Cahaya langsung dari Matahari', jawab: 'belum', sebab: 'Arah getarnya acak. Satu filter sudah cukup untuk memilih satu arah.', atur: { susun: 'satu', sudut: 0 } },
      { nama: 'Bunyi gitar', jawab: 'tidak', sebab: 'Bunyi di udara adalah gelombang longitudinal. Getarannya searah rambatan, jadi tidak ada arah samping untuk dipilih.' },
      { nama: 'Cahaya dari layar kalkulator', jawab: 'sudah', sebab: 'Lapisan terluar layar kristal cair adalah filter polarisasi.', atur: { susun: 'dua', sudut: 0 } },
      { nama: 'Pantulan silau di permukaan danau', jawab: 'sudah', sebab: 'Sebagian besar getarannya mendatar. Karena itu kacamata berfilter tegak bisa menahannya.', atur: { susun: 'dua', sudut: 90 } },
      { nama: 'Cahaya lilin', jawab: 'belum', sebab: 'Tiap atom memancar sendiri-sendiri, jadi arah getarnya bercampur.' },
      { nama: 'Gelombang radio dari antena tegak', jawab: 'sudah', sebab: 'Elektronnya hanya bergerak naik turun, jadi medan listriknya juga tegak.' },
    ]}
    onAtur={onAtur}
  />
)
const Mengion = ({ onAtur }: SisipProps) => (
  <Antre
    label="Radiasinya"
    bantuan="Coba lagi. Banyaknya foton tidak menolong. Lihat energi satu fotonnya."
    pilihan={[['ya', 'Mengion'], ['tidak', 'Tidak mengion']]}
    kasus={[
      { nama: 'Menara pemancar televisi yang sangat kuat', jawab: 'tidak', sebab: 'Fotonnya banyak sekali, tetapi masing-masing jutaan kali terlalu lemah.', atur: { t: 0, lindung: 'tanpa' } },
      { nama: 'Satu kali foto rontgen gigi', jawab: 'ya', sebab: 'Dosisnya kecil, tetapi tiap fotonnya sanggup melepas elektron.', atur: { t: 5, lindung: 'tanpa' } },
      { nama: 'WiFi di kamar', jawab: 'tidak', sebab: 'Gelombang mikro hanya bisa menggoyang molekul, bukan melepas elektronnya.', atur: { t: 1, lindung: 'tanpa' } },
      { nama: 'Panas dari api unggun', jawab: 'tidak', sebab: 'Itu inframerah. Bisa membakar kulit, tetapi lewat panas.', atur: { t: 2, lindung: 'tanpa' } },
      { nama: 'Sinar gamma kobalt untuk terapi kanker', jawab: 'ya', sebab: 'Kerusakan yang ditimbulkannya diarahkan ke sel kanker.', atur: { t: 6, lindung: 'tanpa' } },
      { nama: 'Senter ponsel yang menyilaukan', jawab: 'tidak', sebab: 'Foton cahaya tampak hanya sekitar 2 sampai 3 elektronvolt.', atur: { t: 3, lindung: 'tanpa' } },
    ]}
    onAtur={onAtur}
  />
)

// ================================================================ Percobaan Hertz
/** Gelombang berdiri di depan dinding seng: medannya nol di dinding dan di tiap setengah panjang gelombang. */
function Hertz() {
  const f = 75e6
  const lam = lambda(f)
  const [x, setX] = useState(0.8)
  const [tanda, setTanda] = useState<number[]>([])
  const kuat = Math.abs(Math.sin((2 * Math.PI * x) / lam))
  const gelap = kuat < 0.1
  const X = (m: number) => 292 - m * 36
  const Y = 84
  const urut = [...tanda].sort((a, b) => a - b)
  const jarak = urut.length === 2 ? urut[1] - urut[0] : 0
  const beres = Math.abs(jarak - lam / 2) < 0.15
  return (
    <div className="m-grafik">
      <Gambar label={`Penerima ${tulis(x)} meter dari dinding seng, percikannya ${gelap ? 'hilang' : kuat > 0.7 ? 'terang' : 'redup'}`} ket="Pemancarnya 75 MHz. Gelombang yang datang dan yang dipantulkan dinding saling bertumpuk">
        <rect className="dinding" x={X(0)} y="22" width="12" height="124" />
        <line className="kisi" x1="16" x2={X(0)} y1={Y} y2={Y} />
        {tanda.map((m) => (
          <g key={m}>
            <line className="patok" x1={X(m)} x2={X(m)} y1={Y + 30} y2={Y + 50} />
            <text x={X(m)} y={Y + 66} textAnchor="middle">
              {tulis(m)} m
            </text>
          </g>
        ))}
        {beres && <path className="tujuan" d={`M${X(urut[0])} ${Y + 40}H${X(urut[1])}`} />}
        <circle className="cincin" cx={X(x)} cy={Y} r="20" />
        {!gelap && <path className="kilat" d={`M${X(x) - 5} ${Y - 20 - kuat * 14}l7 ${kuat * 12}h-6l7 ${kuat * 14}`} />}
        <text x={X(x)} y="20" textAnchor="middle" className="kini">
          {gelap ? 'gelap' : kuat > 0.7 ? 'terang' : 'redup'}
        </text>
      </Gambar>
      <Geser label="Jarak dari dinding" tampil={`${tulis(x)} m`} min={0.4} maks={7.2} langkah={0.1} nilai={x} onUbah={setX} />
      <div className="m-pilihan">
        <button type="button" disabled={!gelap || tanda.includes(x) || beres} onClick={() => setTanda([...tanda, x].slice(-2))}>
          Tandai tempat gelap ini
        </button>
        {tanda.length > 0 && (
          <button type="button" onClick={() => setTanda([])}>
            Hapus tanda
          </button>
        )}
      </div>
      <Cerita beres={beres} judul={beres ? `Lajunya ${tulis((2 * jarak * f) / 1e8, 1)} × 10⁸ m/s` : `${tanda.length} dari 2 tempat gelap ditandai`}>
        {beres
          ? `Jaraknya ${tulis(jarak)} m, yaitu setengah panjang gelombang. Jadi λ = ${tulis(jarak * 2)} m, dan ${tulis(jarak * 2)} m × 75 MHz sama dengan laju cahaya.`
          : tanda.length === 2
            ? 'Dua tanda ini bukan tempat gelap yang berurutan. Coba cari yang ada di antaranya.'
            : gelap
              ? 'Tidak ada percikan di sini. Dua gelombang saling menghapus. Tandai tempatnya.'
              : 'Geser penerimanya pelan-pelan sampai percikannya hilang.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Panjang gelombang yang pas
const MHZ = [10, 15, 20, 30, 50, 60, 75, 100, 150, 200, 300, 500, 600, 1000, 1500, 2000, 3000, 5000, 6000, 10000, 15000, 30000]
const BENDA = [
  { nama: 'tinggi pintu', ukuran: 2, guna: 'Frekuensi ini dipakai radio kapal dan petugas.' },
  { nama: 'panjang ponsel', ukuran: 0.15, guna: 'Sinyal ponsel dan GPS berada di sekitar sini.' },
  { nama: 'lebar kuku', ukuran: 0.01, guna: 'Sudah masuk wilayah radar yang sangat teliti.' },
  { nama: 'tinggi rumah dua lantai', ukuran: 10, guna: 'Radio gelombang pendek memakainya untuk siaran antarnegara.' },
]
function Pas() {
  const [i, setI] = useState(7)
  const [ke, setKe] = useState(0)
  const f = MHZ[i] * 1e6
  const lam = lambda(f)
  const b = BENDA[ke]
  const pas = b && Math.abs(lam / b.ukuran - 1) < 0.02
  const L = Math.min(2400, (lam / (b?.ukuran ?? lam)) * 120)
  return (
    <div className="m-grafik">
      <Gambar label={`Panjang gelombang ${panjang(lam)}${b ? `, bendanya ${b.nama} ${panjang(b.ukuran)}` : ''}`} tinggi={150}>
        <defs>
          <clipPath id="pas-bingkai">
            <rect x="6" y="0" width="308" height="100" />
          </clipPath>
        </defs>
        <path clipPath="url(#pas-bingkai)" d={deret(L < 14 ? 1500 : 500, (u) => [6 + u * 308, 52 - 34 * Math.cos((2 * Math.PI * (u * 308 - 94)) / Math.max(L, 3))])} />
        {b && (
          <>
            <rect className="cukup" x="100" y="106" width="120" height="16" rx="4" />
            <text x="160" y="142" textAnchor="middle">
              {b.nama}, {panjang(b.ukuran)}
            </text>
          </>
        )}
      </Gambar>
      <Geser label="Frekuensi" tampil={getaran(f)} min={0} maks={MHZ.length - 1} nilai={i} onUbah={setI} />
      <Cerita beres={pas || !b} judul={!b ? 'Keempatnya pas' : `Panjang gelombangnya ${panjang(lam)}`}>
        {!b ? 'Makin besar frekuensinya, makin kecil benda yang seukuran dengannya. Hasil kalinya selalu laju cahaya.' : pas ? `Pas dengan ${b.nama}. ${b.guna}` : `Buat gelombangnya sepanjang ${b.nama}, yaitu ${panjang(b.ukuran)}. ${lam > b.ukuran ? 'Masih terlalu panjang, jadi naikkan frekuensinya.' : 'Masih terlalu pendek, jadi turunkan frekuensinya.'}`}
      </Cerita>
      {b ? pas && <Tombol onClick={() => setKe(ke + 1)}>{ke + 1 === BENDA.length ? 'Lihat hasilnya' : 'Benda berikutnya'}</Tombol> : (
        <Tombol jenis="kedua" onClick={() => setKe(0)}>
          Ulangi
        </Tombol>
      )}
    </div>
  )
}

// ================================================================ Mengurutkan spektrum
const ACAK: Jenis[] = ['tampak', 'gamma', 'mikro', 'ultraviolet', 'radio', 'sinarx', 'inframerah']
function Urut({ onAtur }: SisipProps) {
  const [ke, setKe] = useState(0)
  const [keliru, setKeliru] = useState<Jenis | ''>('')
  const selesai = ke === SPEKTRUM.length
  const ketuk = (id: Jenis) => {
    if (SPEKTRUM[ke].id !== id) return setKeliru(id)
    setKeliru('')
    onAtur({ t: ke })
    setKe(ke + 1)
  }
  const lebar = 308 / SPEKTRUM.length
  return (
    <div className="m-grafik">
      <Gambar label={`${ke} dari 7 jenis sudah berurutan`} tinggi={74} ket="Dari yang terpanjang di kiri sampai yang terpendek di kanan">
        {SPEKTRUM.map((p, i) => (
          <g key={p.id}>
            <rect className={i < ke ? 'pita' : 'palung'} style={i < ke ? { fill: p.warna } : undefined} x={8 + i * lebar} y="12" width={lebar - 5} height="50" rx="7" />
            {i < ke && <path className="putih" d={deret(60, (u) => [13 + i * lebar + u * (lebar - 15), 37 + 13 * Math.sin(u * Math.PI * 2 * (1 + i * 1.1))])} />}
          </g>
        ))}
      </Gambar>
      <div className="m-pilihan" role="group" aria-label="Jenis gelombang">
        {ACAK.filter((id) => SPEKTRUM.findIndex((p) => p.id === id) >= ke).map((id) => (
          <button key={id} type="button" onClick={() => ketuk(id)}>
            {pita(id).nama}
          </button>
        ))}
      </div>
      <Cerita beres={selesai} judul={selesai ? 'Ketujuhnya berurutan' : keliru ? 'Belum tepat' : `${ke} dari 7`}>
        {selesai
          ? 'Dari radio sampai gamma, panjang gelombangnya mengecil, sedangkan frekuensi dan energi fotonnya membesar.'
          : keliru
            ? `${pita(keliru).nama} seukuran ${pita(keliru).seukur}. Masih ada yang lebih panjang.`
            : ke
              ? `${SPEKTRUM[ke - 1].nama} seukuran ${SPEKTRUM[ke - 1].seukur}. Mana yang berikutnya?`
              : 'Mana yang paling panjang?'}
      </Cerita>
      {selesai && (
        <Tombol jenis="kedua" onClick={() => setKe(0)}>
          Ulangi
        </Tombol>
      )}
    </div>
  )
}

// ================================================================ Penjelajah spektrum
const CONTOH: readonly (readonly [number, string])[] = [
  [3, 'sepanjang gunung, dipakai kapal selam untuk menerima pesan'],
  [2.2, 'siaran radio AM, sepanjang beberapa lapangan bola'],
  [0.9, 'radio gelombang pendek, setinggi rumah'],
  [0.2, 'siaran radio FM, sepanjang mobil'],
  [-0.6, 'ponsel dan GPS, sepanjang penggaris'],
  [-1.6, 'WiFi, oven, dan radar cuaca, seukuran cangkir'],
  [-3, 'jaringan 5G tercepat dan pemindai tubuh di bandara'],
  [-4.6, 'panas tubuhmu, setipis rambut'],
  [-6.15, 'remote televisi dan serat optik, seukuran bakteri'],
  [-6.4, 'cahaya yang bisa kamu lihat'],
  [-6.9, 'ultraviolet yang membakar kulit dan membunuh kuman'],
  [-8, 'ultraviolet terpendek, seluruhnya diserap udara'],
  [-9, 'sinar-X lembut, seukuran molekul kecil'],
  [-11, 'sinar-X untuk rontgen, seukuran atom'],
  [-13, 'sinar gamma dari kobalt, lebih kecil dari atom'],
  [-16, 'sinar gamma paling kuat, seukuran inti atom'],
]
function Jelajah() {
  const [n, setN] = useState(5)
  // Penggesernya berjalan dari 10⁴ sampai 10⁻¹⁵ meter, sepuluh langkah tiap pangkat.
  const e = 4 - n / 10
  const lam = 10 ** e
  const p = jenisDari(lam)
  const X = (l: number) => 10 + ((4 - Math.log10(l)) / 19) * 300
  const [temu, setTemu] = useState<Jenis[]>([p.id])
  const ubah = (x: number) => {
    setN(x)
    const id = jenisDari(10 ** (4 - x / 10)).id
    if (!temu.includes(id)) setTemu([...temu, id])
  }
  return (
    <div className="m-grafik">
      <Gambar label={`${p.nama}, panjang gelombang ${panjang(lam)}`} tinggi={92}>
        {SPEKTRUM.map((s) => {
          const [a, b] = [Math.max(10, X(s.dari)), Math.min(310, X(s.sampai))]
          return <rect key={s.id} className="pita" style={{ fill: s.warna }} x={a} y={s.id === p.id ? 18 : 26} width={Math.max(3, b - a)} height={s.id === p.id ? 40 : 24} rx="3" />
        })}
        <path className="patok" d={`M${X(lam)} 10V64`} />
        <text x="10" y="86">
          10 km
        </text>
        <text x="310" y="86" textAnchor="end">
          inti atom
        </text>
      </Gambar>
      <Geser label="Panjang gelombang" tampil={lam < 1e-12 ? `${tulis(lam * 1e15, 1)} fm` : panjang(lam)} min={0} maks={190} nilai={n} onUbah={ubah} />
      <Hitungan isi={[['Jenisnya', p.nama], ['Frekuensi', getaran(frekuensi(lam))], ['Satu foton', energiFoton(lam)]]} />
      <Cerita beres={temu.length === 7} judul={`${temu.length} dari 7 jenis dikunjungi`}>
        {`Di sini: ${CONTOH.find(([batas]) => e >= batas)?.[1] ?? CONTOH[CONTOH.length - 1][1]}.`}
        {temu.length === 7 && ' Perhatikan betapa sempitnya bagian yang bisa dilihat mata.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Kuadrat terbalik
function Kuadrat({ onAtur }: SisipProps) {
  const [r, setR] = useState(1)
  const X = (x: number) => 34 + ((x - 1) / 4) * 270
  const Y = (I: number) => 148 - I * 130
  const pas = r === 3
  const ubah = (x: number) => {
    setR(x)
    if (x <= 3) onAtur({ r: x, P: 60 })
  }
  return (
    <div className="m-grafik">
      <Gambar label={`Pada jarak ${tulis(r)} meter, intensitasnya ${tulis(1 / (r * r), 3)} kali intensitas pada 1 meter`}>
        <line className="kisi" x1="34" x2="304" y1="148" y2="148" />
        <line className="kisi" x1="34" x2="34" y1="10" y2="148" />
        <path className="tujuan" d={`M34 ${Y(1 / 9)}H304`} />
        <text x="300" y={Y(1 / 9) - 6} textAnchor="end">
          sepersembilan
        </text>
        <path d={deret(60, (u) => [X(1 + u * 4), Y(1 / (1 + u * 4) ** 2)])} />
        <circle cx={X(r)} cy={Y(1 / (r * r))} r="7" />
        {[1, 2, 3, 4, 5].map((x) => (
          <text key={x} x={X(x)} y="168" textAnchor={x === 5 ? 'end' : 'middle'}>
            {x === 5 ? '5 m' : x}
          </text>
        ))}
      </Gambar>
      <Geser label="Jarak" tampil={`${tulis(r)} m`} min={1} maks={5} langkah={0.5} nilai={r} onUbah={ubah} />
      <Cerita beres={pas} judul={`Jaraknya ${tulis(r)} kali, terangnya ${tulis(1 / (r * r), 2)} kali`}>
        {pas ? 'Tepat. Tiga kali lebih jauh berarti cahayanya menutupi sembilan kali luas.' : r > 3 ? 'Sudah lebih redup dari sepersembilan. Mundur sedikit.' : 'Cari jarak yang titiknya menyentuh garis putus-putus.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Satu foton
function Foton() {
  const [id, setId] = useState<Jenis>('radio')
  const [coba, setCoba] = useState<Jenis[]>([])
  const E = foton(pita(id).contoh)
  // Skala logaritma dari 10⁻⁸ sampai 10⁸ eV.
  const X = (e: number) => 14 + ((Math.log10(e) + 8) / 16) * 292
  const cukup = E >= BATAS_ION
  const semua = coba.length === 7
  return (
    <div className="m-grafik">
      <Gambar label={`Energi satu foton ${pita(id).nama.toLowerCase()} ${energiFoton(pita(id).contoh)}, ${cukup ? 'di atas' : 'di bawah'} batas pengion`} tinggi={118} ket="Tiap garis kecil berarti 100 kali lebih besar">
        <rect className="palung" x="14" y="44" width="292" height="26" rx="6" />
        <rect className="pita" style={{ fill: pita(id).warna }} x="14" y="44" width={Math.max(4, X(E) - 14)} height="26" rx="6" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} className="kisi" x1={14 + i * 36.5} x2={14 + i * 36.5} y1="74" y2="82" />
        ))}
        <path className="patok" d={`M${X(BATAS_ION)} 32V84`} />
        <text x={X(BATAS_ION)} y="24" textAnchor="middle">
          batas pengion, 10 eV
        </text>
        <text x={Math.min(262, Math.max(56, X(E)))} y="104" textAnchor="middle" className="kini">
          {energiFoton(pita(id).contoh)}
        </text>
      </Gambar>
      <Pilihan label="Jenis gelombang" nilai={id} isi={SPEKTRUM.map((p) => [p.id, p.nama] as const)} onUbah={(x) => (setId(x), coba.includes(x) || setCoba([...coba, x]))} />
      <Cerita beres={semua} judul={semua ? 'Ketujuhnya sudah ditimbang' : cukup ? 'Elektronnya terlepas' : 'Elektronnya tetap di atom'}>
        {id === 'ultraviolet'
          ? 'Ultraviolet 100 nm sedikit melewati batasnya. Ultraviolet Matahari yang sampai ke tanah hanya 3 sampai 4 eV, jadi tidak mengion.'
          : cukup
            ? `Satu fotonnya ${baca(E / BATAS_ION)} kali batas itu.`
            : `Butuh ${baca(BATAS_ION / E)} foton sekaligus di satu elektron, dan itu hampir tidak pernah terjadi.`}
      </Cerita>
    </div>
  )
}
const baca = (x: number) => (x < 1000 ? `sekitar ${tulis(Number(x.toPrecision(2)), 0)}` : x < 1e6 ? `sekitar ${tulis(Math.round(x / 1000), 0)} ribu` : `lebih dari ${tulis(Math.floor(x / 1e6), 0)} juta`)

// ================================================================ Hukum Malus
function Malus({ onAtur }: SisipProps) {
  const [a, setA] = useState(0)
  const lolos = malus(a)
  const pas = a === 45
  const rad = (a * Math.PI) / 180
  const ubah = (x: number) => (setA(x), onAtur({ susun: 'dua', sudut: x }))
  return (
    <div className="m-grafik">
      <Gambar label={`Filter diputar ${a} derajat, ${tulis(lolos * 100, 0)} persen cahayanya lolos`} tinggi={150}>
        <circle className="saring" cx="86" cy="74" r="58" />
        {[-36, -18, 0, 18, 36].map((d) => {
          const p = Math.sqrt(54 ** 2 - d * d)
          const [c, s] = [Math.cos(rad), Math.sin(rad)]
          return <line key={d} className="kisi" x1={86 + d * c - p * s} y1={74 + d * s + p * c} x2={86 + d * c + p * s} y2={74 + d * s - p * c} />
        })}
        <path className="medan-e" d="M86 126V22m-7 10 7-11 7 11" />
        <path className="lolos" d={`M86 74l${(48 * Math.cos(rad) * Math.sin(rad)).toFixed(1)} ${(-48 * Math.cos(rad) * Math.cos(rad)).toFixed(1)}`} />
        <text x="86" y="146" textAnchor="middle">
          {a}°
        </text>
        <rect className="palung" x="196" y="16" width="64" height="116" rx="8" />
        <rect className="isi" x="196" y={132 - 116 * lolos} width="64" height={Math.max(0.01, 116 * lolos)} rx="8" />
        <path className="tujuan" d="M188 74H268" />
        <text x="228" y="148" textAnchor="middle" className="kini">
          {tulis(lolos * 100, 0)}% lolos
        </text>
      </Gambar>
      <Geser label="Sudut filter" tampil={`${a}°`} min={0} maks={90} langkah={5} nilai={a} onUbah={ubah} />
      <Cerita beres={pas} judul={pas ? 'Tepat setengahnya' : lolos > 0.5 ? 'Masih lebih dari setengah' : 'Sudah kurang dari setengah'}>
        {pas ? 'Kosinus 45° sekitar 0,71. Kuadratnya 0,5, jadi intensitasnya tinggal setengah.' : 'Panah merah medan yang datang, panah gelap bagian yang searah sumbu filter. Cari sudut yang isinya menyentuh garis tengah.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Penala radio
const SIARAN = [
  { f: 90, nama: 'Suara Nelayan', isi: 'gelombang laut setinggi satu meter' },
  { f: 98, nama: 'Radio Sekolah', isi: 'pengumuman lomba sains' },
  { f: 105, nama: 'Musik Senja', isi: 'lagu keroncong' },
]
function Tala() {
  const L = 0.1e-6
  const [kap, setKap] = useState(35)
  const [temu, setTemu] = useState<number[]>([])
  const f = resonansi(L, kap * 1e-12) / 1e6
  const dapat = SIARAN.find((s) => Math.abs(s.f - f) < 0.3)
  const X = (m: number) => 16 + ((m - 84) / 26) * 288
  // Ayunan rangkaian: tinggi di frekuensi yang cocok, kecil di yang lain.
  const ayun = (m: number) => 1 / Math.sqrt(1 + (60 * (m / f - f / m)) ** 2)
  const ubah = (x: number) => {
    setKap(x)
    const g = resonansi(L, x * 1e-12) / 1e6
    const s = SIARAN.find((y) => Math.abs(y.f - g) < 0.3)
    if (s && !temu.includes(s.f)) setTemu([...temu, s.f])
  }
  return (
    <div className="m-grafik">
      <Gambar label={`Rangkaian berayun paling kuat di ${tulis(f)} megahertz`} tinggi={150}>
        <line className="kisi" x1="16" x2="304" y1="112" y2="112" />
        {SIARAN.map((s) => (
          <g key={s.f}>
            <line className={temu.includes(s.f) ? 'patok' : 'kisi'} x1={X(s.f)} x2={X(s.f)} y1="28" y2="112" />
            <text x={X(s.f)} y="20" textAnchor="middle">
              {temu.includes(s.f) ? s.nama : '?'}
            </text>
          </g>
        ))}
        <path d={deret(120, (u) => [16 + u * 288, 112 - 78 * ayun(84 + u * 26)])} />
        {[85, 90, 95, 100, 105].map((m) => (
          <text key={m} x={X(m)} y="130" textAnchor="middle">
            {m}
          </text>
        ))}
        <text x="304" y="146" textAnchor="end">
          MHz
        </text>
      </Gambar>
      <Geser label="Kapasitor" tampil={`${tulis(kap)} pF`} min={22} maks={35} langkah={0.1} nilai={kap} onUbah={ubah} />
      <Hitungan isi={[['Kumparan', '0,1 µH'], ['Frekuensi yang dipilih', `${tulis(f)} MHz`]]} />
      <Cerita beres={temu.length === 3} judul={temu.length === 3 ? 'Ketiga siaran ditemukan' : dapat ? `${dapat.nama}, ${dapat.f} MHz` : 'Hanya desis'}>
        {temu.length === 3 ? 'Kapasitor yang lebih kecil memilih frekuensi yang lebih tinggi. Siaran lain tetap ada, tetapi ayunannya terlalu kecil untuk terdengar.' : dapat ? `Terdengar ${dapat.isi}. ${3 - temu.length} siaran lagi.` : 'Puncak kurvanya belum mengenai siaran mana pun.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Layar radar
const GEMA = [
  { t: 20, nama: 'Perahu nelayan', sudut: 40 },
  { t: 100, nama: 'Hujan deras', sudut: 150 },
  { t: 180, nama: 'Kapal barang', sudut: 285 },
]
function Gema() {
  const [ke, setKe] = useState(0)
  const [d, setD] = useState(9)
  const [periksa, setPeriksa] = useState(false)
  const g = GEMA[ke]
  const benar = (t: number) => jarakGema(t * 1e-6) / 1000
  const tepat = g && Math.abs(benar(g.t) - d) < 0.2
  const kena = periksa && tepat
  const [cx, cy] = [160, 92]
  const R = (km: number) => (km / 30) * 82
  const titik = (km: number, a: number): Titik => [cx + R(km) * Math.cos((a * Math.PI) / 180), cy - R(km) * Math.sin((a * Math.PI) / 180)]
  return (
    <div className="m-grafik">
      <Gambar label={`Layar radar, ${ke} dari 3 benda sudah dipetakan`} tinggi={184}>
        {[10, 20, 30].map((km) => (
          <circle key={km} className="lingkar" cx={cx} cy={cy} r={R(km)} />
        ))}
        <path className="kisi" d={`M${cx - 82} ${cy}h164M${cx} ${cy - 82}v164`} />
        {[10, 20, 30].map((km) => (
          <text key={km} x={cx + 3} y={cy - R(km) + 12}>
            {km}
          </text>
        ))}
        {GEMA.slice(0, ke + (kena ? 1 : 0)).map((x) => {
          const [px, py] = titik(benar(x.t), x.sudut)
          return (
            <g key={x.t}>
              <circle cx={px} cy={py} r="7" />
              <text className="alas" x={px} y={py + 20} textAnchor="middle">
                {x.nama}
              </text>
            </g>
          )
        })}
      </Gambar>
      {g ? (
        <>
          <Geser label="Jaraknya" tampil={`${d} km`} min={1} maks={30} nilai={d} onUbah={(x) => (setD(x), setPeriksa(false))} />
          <Cerita beres={kena} judul={kena ? `${g.nama}, ${tulis(benar(g.t), 0)} km` : periksa ? 'Belum tepat' : `Gema ${ke + 1} kembali setelah ${g.t} µs`}>
            {kena
              ? `Gelombangnya menempuh 0,3 × ${g.t} = ${tulis(g.t * 0.3, 0)} km pergi dan pulang. Jaraknya separuhnya.`
              : periksa
                ? Math.abs(benar(g.t) * 2 - d) < 0.2
                  ? 'Itu jarak pergi dan pulang. Bagi dua.'
                  : `Gemanya kembali setelah ${g.t} µs. Kalikan dengan 0,3 km tiap mikrodetik, lalu bagi dua.`
                : 'Cahaya menempuh 0,3 km tiap mikrodetik. Geser jaraknya, lalu kunci.'}
          </Cerita>
          {kena ? <Tombol onClick={() => (setKe(ke + 1), setPeriksa(false))}>{ke === 2 ? 'Lihat hasilnya' : 'Gema berikutnya'}</Tombol> : <Tombol onClick={() => setPeriksa(true)}>Kunci jaraknya</Tombol>}
        </>
      ) : (
        <>
          <Cerita beres judul="Ketiga benda dipetakan">
            Perahu 3 km, hujan 15 km, kapal barang 27 km. Radar mengulang pekerjaan ini ratusan kali tiap detik sambil berputar.
          </Cerita>
          <Tombol jenis="kedua" onClick={() => setKe(0)}>
            Ulangi
          </Tombol>
        </>
      )}
    </div>
  )
}

// ================================================================ Indeks UV
const UV = [
  { sampai: 2, nama: 'Rendah', warna: '#4fae6a', isi: 'Aman bermain di luar. Kacamata hitam berguna kalau silau.' },
  { sampai: 5, nama: 'Sedang', warna: '#f0c02f', isi: 'Mulai lindungi diri. Pakai topi dan baju yang menutup bahu, dan cari tempat teduh di sekitar tengah hari.' },
  { sampai: 7, nama: 'Tinggi', warna: '#f08a2f', isi: 'Pakai topi lebar, baju lengan panjang, kacamata, dan tabir surya di kulit yang masih terbuka.' },
  { sampai: 10, nama: 'Sangat tinggi', warna: '#e0483c', isi: 'Hindari Matahari di sekitar tengah hari. Kalau harus keluar, pakai semua pelindung dan tetap di tempat teduh.' },
  { sampai: 12, nama: 'Ekstrem', warna: '#8a5be0', isi: 'Sebisa mungkin tetap di dalam ruangan pada tengah hari. Kulit yang terbuka bisa cepat terbakar.' },
]
function Indeks() {
  const [n, setN] = useState(1)
  const i = UV.findIndex((u) => n <= u.sampai)
  const [temu, setTemu] = useState([0])
  const ubah = (x: number) => {
    setN(x)
    const k = UV.findIndex((u) => x <= u.sampai)
    if (!temu.includes(k)) setTemu([...temu, k])
  }
  const X = (x: number) => 14 + (x / 13) * 292
  const a = Math.PI * (0.94 - (n / 12) * 0.44)
  return (
    <div className="m-grafik">
      <Gambar label={`Indeks UV ${n}, ${UV[i].nama.toLowerCase()}`} tinggi={160}>
        <path className="tujuan" d={deret(30, (u) => [160 + 134 * Math.cos(Math.PI * (1 - u)), 112 - 92 * Math.sin(Math.PI * (1 - u))])} />
        <circle cx={160 + 134 * Math.cos(a)} cy={112 - 92 * Math.sin(a)} r="14" />
        <circle className="orang" cx="160" cy="74" r="9" />
        <path className="orang" d="M160 84v18m0 0-7 12m7-12 7 12m-7-22-10 6m10-6 10 6" />
        {i > 0 && <path className="topi" d="M145 68h30M152 67q8-13 16 0" />}
        {UV.map((u, k) => {
          const dari = k ? UV[k - 1].sampai + 1 : 0
          return <rect key={u.nama} className="pita" style={{ fill: u.warna }} x={X(dari)} y={k === i ? 122 : 126} width={X(u.sampai + 1) - X(dari) - 2} height={k === i ? 18 : 10} rx="3" />
        })}
        <path className="patok" d={`M${X(n + 0.5)} 118v24`} />
        {[0, 3, 6, 8, 11].map((x) => (
          <text key={x} x={X(x + 0.5)} y="156" textAnchor="middle">
            {x === 11 ? '11+' : x}
          </text>
        ))}
      </Gambar>
      <Geser label="Indeks UV" tampil={n > 11 ? '12' : String(n)} min={0} maks={12} nilai={n} onUbah={ubah} />
      <Cerita beres={temu.length === UV.length} judul={`${UV[i].nama}${temu.length === UV.length ? ', semua tingkat dilihat' : ''}`}>
        {UV[i].isi}
      </Cerita>
      <p className="m-ket">Di Indonesia yang dekat khatulistiwa, indeks siang hari yang cerah sering masuk tingkat sangat tinggi atau ekstrem.</p>
    </div>
  )
}

export const SISIP: Record<string, (p: SisipProps) => ReactNode> = { pancar: Pancar, hertz: Hertz, arah: Arah, pas: Pas, urut: Urut, geser: Jelajah, kuadrat: Kuadrat, foton: Foton, malus: Malus, polar: Polar, tala: Tala, gema: Gema, mengion: Mengion, indeks: Indeks }
