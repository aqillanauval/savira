import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { useState, type ReactNode } from 'react'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { kaliC } from './Kendali.tsx'
import { gamma, jumlah, kinetik, kinetikLama, sisaMuon } from './hitung.ts'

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
/** Beberapa sasaran yang dicari bergantian. `ke`: sasaran yang sedang dicari, sama dengan banyaknya kalau semua sudah ketemu. */
function useSasaran(pas: readonly ((x: number) => boolean)[]) {
  const [ke, setKe] = useState(0)
  return { ke, semua: ke === pas.length, periksa: (x: number) => pas[ke]?.(x) && setKe(ke + 1) }
}
/** Panah mendatar sepanjang `p` piksel dari (x, y). */
const Panah = ({ x, y, p, kelas = 'medan-e' }: { x: number; y: number; p: number; kelas?: string }) => (Math.abs(p) < 4 ? null : <path className={kelas} d={`M${x} ${y}h${p}m${-8 * Math.sign(p)} -6l${8 * Math.sign(p)} 6l${-8 * Math.sign(p)} 6`} />)
const Orang = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle className="orang" cx="0" cy="-38" r="8" />
    <path className="orang" d="M0 -29v16m0 0l-7 13m7 -13l7 13m-15 -20l8 -5l8 5" />
  </g>
)

// ================================================================ Antrean kasus
const Relatif = ({ onAtur }: SisipProps) => (
  <Antre
    label="Menurut siapa?"
    bantuan="Coba lagi. Cari pengamat yang tidak bergerak terhadap benda pembandingnya."
    pilihan={[['peron', 'Orang di peron'], ['kereta', 'Penumpang kereta'], ['dua', 'Keduanya']]}
    kasus={[
      { nama: 'Koper di rak melaju 20 m/s.', jawab: 'peron', sebab: 'Bagi penumpang, kopernya diam di rak.', atur: { lihat: 'peron', v: 20, bola: 0 } },
      { nama: 'Pohon di tepi rel bergerak ke belakang.', jawab: 'kereta', sebab: 'Bagi penumpang, pemandangan di luarlah yang bergerak.', atur: { lihat: 'kereta', v: 20, bola: 0 } },
      { nama: 'Bola yang dilempar 10 m/s ke belakang tampak diam.', jawab: 'peron', sebab: 'Keretanya maju 10 m/s, jadi kedua geraknya saling menghapus.', atur: { lihat: 'peron', v: 10, bola: -10 } },
      { nama: 'Bola yang dilepas jatuh mengikuti hukum Newton.', jawab: 'dua', sebab: 'Lintasannya terlihat berbeda, tetapi hukumnya sama.', atur: { lihat: 'kereta', v: 10, bola: 0 } },
      { nama: 'Penumpang yang duduk punya laju nol.', jawab: 'kereta', sebab: 'Terhadap kursinya, ia tidak ke mana-mana.', atur: { lihat: 'kereta', v: 20, bola: 0 } },
    ]}
    onAtur={onAtur}
  />
)
const Siapa = ({ onAtur }: SisipProps) => (
  <Antre
    label="Hasil pengukurannya"
    bantuan="Coba lagi. Tanyakan dulu: yang diukur cahaya di ruang hampa atau bukan?"
    pilihan={[['c', 'Pasti c'], ['tambah', 'Bergantung pengamat']]}
    kasus={[
      { nama: 'Cahaya senter penumpang, diukur dari peron', jawab: 'c', sebab: 'Gerak sumbernya tidak berpengaruh.', atur: { kirim: 'cahaya', lihat: 'peron', v: 0.6 } },
      { nama: 'Bola tenis penumpang, diukur dari peron', jawab: 'tambah', sebab: 'Laju keretanya ikut diperhitungkan.', atur: { kirim: 'bola', lihat: 'peron', v: 0.3 } },
      { nama: 'Cahaya mercusuar, diukur dari kapal yang mendekat', jawab: 'c', sebab: 'Gerak pengamatnya juga tidak berpengaruh.', atur: { kirim: 'cahaya', lihat: 'kereta', v: 0.6 } },
      { nama: 'Klakson kereta, diukur dari peron yang berangin', jawab: 'tambah', sebab: 'Bunyi butuh udara, jadi lajunya bergantung pada gerak udaranya.' },
      { nama: 'Sinar gamma dari partikel yang sangat cepat', jawab: 'c', sebab: 'Sinar gamma juga gelombang elektromagnetik.', atur: { kirim: 'cahaya', lihat: 'peron', v: 0.6 } },
    ]}
    onAtur={onAtur}
  />
)
const Urutan = ({ onAtur }: SisipProps) => (
  <Antre
    label="Apakah semua pengamat sepakat?"
    bantuan="Coba lagi. Lihat jarak kedua peristiwanya. Bisakah yang satu menyebabkan yang lain?"
    pilihan={[['ya', 'Semua sepakat'], ['tidak', 'Bisa berbeda']]}
    kasus={[
      { nama: 'Dua gelas beradu di satu titik, jadi keduanya tersentuh serentak.', jawab: 'ya', sebab: 'Tempatnya sama, jadi tidak ada jarak yang membuat waktunya berbeda.' },
      { nama: 'Kedua pintu ujung kereta terbuka serentak.', jawab: 'tidak', sebab: 'Tempatnya berjauhan. Pengamat di peron melihat urutannya.', atur: { t: 3, lihat: 'peron', v: 0.6 } },
      { nama: 'Bola ditendang, baru kemudian masuk gawang.', jawab: 'ya', sebab: 'Tendangannya menyebabkan golnya. Urutan sebab dan akibat tidak pernah terbalik.' },
      { nama: 'Lampu di Sabang dan di Merauke menyala pada saat yang persis sama.', jawab: 'tidak', sebab: 'Jaraknya ribuan kilometer dan yang satu tidak menyebabkan yang lain.' },
      { nama: 'Petir menyambar pohon, lalu pohon itu terbakar.', jawab: 'ya', sebab: 'Tempatnya sama dan yang satu menyebabkan yang lain.' },
    ]}
    onAtur={onAtur}
  />
)
const Proper = ({ onAtur }: SisipProps) => (
  <Antre
    label="Jam yang mengukur waktu proper"
    bantuan="Coba lagi. Sebutkan peristiwa awal dan akhirnya. Jam siapa yang hadir di tempat keduanya?"
    pilihan={[['kereta', 'Jam di kereta'], ['peron', 'Jam di peron']]}
    kasus={[
      { nama: 'Penumpang mulai makan sampai selesai makan.', jawab: 'kereta', sebab: 'Kedua peristiwa terjadi di kursi yang sama di dalam kereta.', atur: { lihat: 'peron', v: 0.6 } },
      { nama: 'Penjaga peron menyeduh teh sampai tehnya siap.', jawab: 'peron', sebab: 'Kedua peristiwa terjadi di meja yang sama di peron.', atur: { lihat: 'kereta', v: 0.6 } },
      { nama: 'Kereta berangkat dari Yogyakarta sampai tiba di Solo.', jawab: 'kereta', sebab: 'Hanya jam kereta yang hadir di kedua kota.', atur: { lihat: 'peron', v: 0.8 } },
      { nama: 'Ujung depan kereta melewati lampu peron, lalu ujung belakangnya melewati lampu yang sama.', jawab: 'peron', sebab: 'Kedua peristiwa terjadi di lampu itu, jadi jam di sampingnya hadir di keduanya.', atur: { lihat: 'kereta', v: 0.8 } },
      { nama: 'Lampu di langit-langit kereta berkedip dua kali.', jawab: 'kereta', sebab: 'Bagi penumpang, kedua kedipan terjadi di tempat yang sama.', atur: { lihat: 'peron', v: 0.9 } },
    ]}
    onAtur={onAtur}
  />
)
const Jumlah = ({ onAtur }: SisipProps) => (
  <Antre
    label="Laju menurut peron"
    bantuan="Coba lagi. Hasilnya harus di bawah c, kecuali yang dikirim adalah cahaya."
    pilihan={[['0.2', '0,2c'], ['0.8', '0,8c'], ['0.95', '0,95c'], ['1', 'c']]}
    kasus={[
      { nama: 'Kereta 0,1c, bola 0,1c ke depan', jawab: '0.2', sebab: 'Hasil tepatnya 0,198c. Pada laju kecil, menjumlah biasa sudah cukup baik.', atur: { v: 0.1, u: 0.1 } },
      { nama: 'Kereta 0,5c, bola 0,5c ke depan', jawab: '0.8', sebab: 'Satu dibagi 1,25 sama dengan 0,8.', atur: { v: 0.5, u: 0.5 } },
      { nama: 'Kereta 0,6c, senter dinyalakan ke depan', jawab: '1', sebab: 'Yang dikirim cahaya, jadi lajunya c.', atur: { v: 0.6, u: 1 } },
      { nama: 'Kereta 0,6c, bola 0,8c ke depan', jawab: '0.95', sebab: '1,4 dibagi 1,48 sama dengan 0,946.', atur: { v: 0.6, u: 0.8 } },
      { nama: 'Kereta 0,9c, senter dinyalakan ke belakang', jawab: '1', sebab: 'Arahnya terbalik, tetapi lajunya tetap c.', atur: { v: 0.9, u: 1 } },
    ]}
    onAtur={onAtur}
  />
)

// ================================================================ Lantai berjalan
const LANGKAH = [
  { tuju: 0, perintah: 'Buat dirimu tampak diam' },
  { tuju: 1, perintah: 'Buat dirimu tampak maju 1 m/s' },
  { tuju: -3, perintah: 'Buat dirimu tampak mundur 3 m/s' },
] as const
function Eskalator() {
  const [u, setU] = useState(0)
  const w = u - 1
  const { ke, semua, periksa } = useSasaran(LANGKAH.map((l) => (x: number) => x - 1 === l.tuju))
  const arah = (x: number) => (x ? `${tulis(Math.abs(x), 0)} m/s ke ${x > 0 ? 'kanan' : 'kiri'}` : 'diam')
  return (
    <div className="m-grafik">
      <Gambar label={`Kamu berjalan ${arah(u)} di lantai yang bergerak 1 meter per sekon ke kiri. Orang di lantai biasa melihatmu ${arah(w)}.`} tinggi={150}>
        <rect className="palung" x="10" y="96" width="300" height="16" rx="8" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} className="kisi" d={`M${36 + i * 32} 99l-6 5l6 5`} fill="none" />
        ))}
        <Orang x={160} y={95} s={1.25} />
        <Panah x={160} y={26} p={u * 32} kelas="patok" />
        <text x="12" y="30">
          langkahmu
        </text>
        <Panah x={160} y={134} p={w * 32} />
        <text x="12" y="138">
          terlihat
        </text>
      </Gambar>
      <Geser label="Langkahmu" tampil={arah(u)} min={-3} maks={3} nilai={u} onUbah={(x) => (setU(x), periksa(x))} />
      <Cerita beres={semua} judul={semua ? 'Ketiganya sudah tepat' : `${ke + 1} dari 3: ${LANGKAH[ke].perintah}`}>
        {semua ? 'Kecepatan yang terlihat selalu langkahmu ditambah kecepatan lantainya. Lantainya ke kiri, jadi nilainya −1 m/s.' : `Sekarang kamu tampak ${arah(w)}. Lantainya bergerak 1 m/s ke kiri.`}
      </Cerita>
    </div>
  )
}

// ================================================================ Michelson dan Morley
function Michelson() {
  const [a, setA] = useState(0)
  const [cara, setCara] = useState<'eter' | 'nyata'>('eter')
  const [lihat, setLihat] = useState<string[]>([])
  const geser = cara === 'eter' ? 0.42 * Math.sin((a * Math.PI) / 180) ** 2 : 0
  const beres = lihat.length === 2
  const ubah = (x: number) => {
    setA(x)
    if (x === 90 && !lihat.includes(cara)) setLihat([...lihat, cara])
  }
  const rad = (a * Math.PI) / 180
  const di = (x: number, y: number) => `${(84 + x * Math.cos(rad) - y * Math.sin(rad)).toFixed(1)} ${(82 + x * Math.sin(rad) + y * Math.cos(rad)).toFixed(1)}`
  return (
    <div className="m-grafik">
      <Gambar label={`Alat diputar ${a} derajat. Garis interferensinya ${geser > 0.02 ? 'bergeser' : 'tidak bergeser'}.`} tinggi={170}>
        <circle className="lingkar" cx="84" cy="82" r="72" />
        <path className="kilat" d={`M${di(-62, 0)}L${di(58, 0)}M${di(0, 0)}L${di(0, -58)}`} />
        <path className="lolos" d={`M${di(58, -13)}L${di(58, 13)}M${di(-13, -58)}L${di(13, -58)}M${di(-11, 11)}L${di(11, -11)}`} />
        <rect className="palung" x="190" y="22" width="120" height="106" rx="8" />
        {Array.from({ length: 7 }, (_, i) => {
          const x = 200 + (i + geser) * 16
          return x < 303 && <rect key={i} className="pita" style={{ fill: 'var(--kuning)' }} x={x} y="30" width="8" height="90" rx="3" />
        })}
        <path className="patok" d="M252 14V134" />
        <text x="250" y="154" textAnchor="middle" className="kini">
          {geser > 0.02 ? `geser ${tulis(geser, 2)} garis` : 'tidak geser'}
        </text>
      </Gambar>
      <Pilihan label="Yang ditampilkan" nilai={cara} isi={[['eter', 'Ramalan teori eter'], ['nyata', 'Hasil pengukuran']] as const} onUbah={(c) => (setCara(c), setA(0))} />
      <Geser label="Alatnya diputar" tampil={`${a}°`} min={0} maks={90} langkah={5} nilai={a} onUbah={ubah} />
      <Cerita beres={beres} judul={beres ? 'Ramalan dan kenyataannya berbeda' : a === 90 ? 'Sekarang bandingkan dengan yang satu lagi' : 'Putar alatnya sampai 90°'}>
        {beres ? 'Garisnya tidak bergeser seperti yang diramalkan. Tidak ada angin eter, dan cahaya sama cepat ke segala arah.' : 'Garis kuning adalah pola interferensi. Garis tegak di tengah membantumu melihat pergeserannya.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Dua kilat
function Kilat({ onAtur }: SisipProps) {
  const [b, setB] = useState(0)
  const [depan, belakang] = [1 / (1 + b), 1 / (1 - b)]
  const pas = b === 0.6
  const X = (t: number) => 76 + t * 86
  return (
    <div className="m-grafik">
      <Gambar label={`Kereta ${kaliC(b)}. Cahaya depan sampai setelah ${tulis(depan, 2)} satuan waktu, cahaya belakang setelah ${tulis(belakang, 2)}.`} tinggi={176}>
        <rect className="palung" x="60" y="34" width="200" height="34" rx="8" />
        <circle className="orang" cx="160" cy="51" r="9" />
        <path className="kilat" d="M66 4l-8 14h10l-8 16M254 4l-8 14h10l-8 16" />
        <Panah x={180} y={51} p={b * 60} />
        <text x="10" y="108">
          depan
        </text>
        <text x="10" y="142">
          belakang
        </text>
        <rect className="isi" x="76" y="94" width={X(depan) - 76} height="18" rx="5" />
        <rect className="isi" x="76" y="128" width={X(belakang) - 76} height="18" rx="5" />
        <path className="tujuan" d={`M${X(1)} 86V152`} />
        <text x={X(1)} y="170" textAnchor="middle">
          kalau keretanya diam
        </text>
      </Gambar>
      <Geser label="Laju kereta" tampil={kaliC(b)} min={0} maks={0.6} langkah={0.1} nilai={b} onUbah={(x) => (setB(Number(x.toFixed(1))), x > 0.55 && onAtur({ t: 3, lihat: 'peron', v: 0.6 }))} />
      <Hitungan isi={[['Cahaya depan sampai', `${tulis(depan, 2)} satuan`], ['Cahaya belakang sampai', `${tulis(belakang, 2)} satuan`]]} />
      <Cerita beres={pas} judul={pas ? 'Cahaya depan sampai empat kali lebih cepat' : 'Cari laju yang membuat cahaya depan sampai empat kali lebih cepat'}>
        {pas ? 'Penumpang tahu ia tepat di tengah dan laju kedua cahaya sama. Jadi baginya, kilat depan memang menyambar lebih dulu.' : b ? 'Penumpangnya menyongsong cahaya dari depan dan menjauhi cahaya dari belakang.' : 'Keretanya diam, jadi kedua cahaya sampai bersamaan.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Faktor Lorentz
const CARI = [1.25, 2, 5] as const
function Gamma({ onAtur }: SisipProps) {
  const [b, setB] = useState(0.3)
  const g = gamma(b)
  const { ke, semua, periksa } = useSasaran(CARI.map((c) => (x: number) => Math.abs(gamma(x) / c - 1) < 0.025))
  const X = (x: number) => 30 + x * 270
  const Y = (y: number) => 156 - ((y - 1) / 6.2) * 144
  const ubah = (x: number) => (setB(x), periksa(x), onAtur({ v: x }))
  return (
    <div className="m-grafik">
      <Gambar label={`Pada laju ${kaliC(b)}, faktor Lorentz ${tulis(g, 2)}`} tinggi={186}>
        <line className="kisi" x1="30" x2="306" y1="156" y2="156" />
        <line className="kisi" x1="30" x2="30" y1="8" y2="156" />
        <path className="patok" d="M300 8V156" />
        {!semua && <path className="tujuan" d={`M30 ${Y(CARI[ke])}H300`} />}
        <path d={deret(120, (u) => [X(u * 0.99), Y(gamma(u * 0.99))])} />
        <circle cx={X(b)} cy={Y(g)} r="7" />
        {[1, 3, 5, 7].map((y) => (
          <text key={y} x="22" y={Y(y) + 4} textAnchor="end">
            {y}
          </text>
        ))}
        {[0, 0.5].map((x) => (
          <text key={x} x={X(x)} y="176" textAnchor="middle">
            {tulis(x)}
          </text>
        ))}
        <text x="300" y="176" textAnchor="middle">
          c
        </text>
      </Gambar>
      <Geser label="Laju" tampil={kaliC(b)} min={0} maks={0.99} langkah={0.01} nilai={b} onUbah={ubah} />
      <Cerita beres={semua} judul={semua ? 'Ketiganya ketemu' : `${ke + 1} dari 3: cari laju dengan γ = ${tulis(CARI[ke], 2)}`}>
        {semua ? 'Kurvanya hampir datar sampai setengah laju cahaya, lalu melonjak. Karena itu relativitas tidak terasa di jalan raya.' : `Sekarang γ = ${tulis(g, 2)}. Titiknya harus menyentuh garis putus-putus.`}
      </Cerita>
    </div>
  )
}

// ================================================================ Si kembar
function Kembar({ onAtur }: SisipProps) {
  const [b, setB] = useState(0)
  const lama = 10 / gamma(b)
  const pas = Math.abs(lama - 6) < 0.12
  const X = (th: number) => 84 + th * 20
  return (
    <div className="m-grafik">
      <Gambar label={`Rina menua 10 tahun. Rani menua ${tulis(lama)} tahun.`} tinggi={150}>
        <Orang x={36} y={62} />
        <Orang x={36} y={128} />
        {[lama, 10].map((th, i) => (
          <g key={i}>
            <rect className="palung" x="84" y={24 + i * 66} width="200" height="26" rx="6" />
            <rect className="isi" x="84" y={24 + i * 66} width={th * 20} height="26" rx="6" />
            <text x="84" y={16 + i * 66}>
              {i ? 'Rina, di Bumi' : 'Rani, di kapal'}
            </text>
            <text x="290" y={42 + i * 66} className="kini">
              {tulis(20 + th, 0)}
            </text>
          </g>
        ))}
        <path className="tujuan" d={`M${X(6)} 20V54`} />
      </Gambar>
      <Geser label="Laju kapal Rani" tampil={kaliC(b)} min={0} maks={0.99} langkah={0.01} nilai={b} onUbah={(x) => (setB(x), onAtur({ v: x, lihat: 'peron' }))} />
      <Hitungan isi={[['Umur Rina', '30 tahun'], ['Umur Rani', `${tulis(20 + lama)} tahun`], ['Selisih', `${tulis(10 - lama)} tahun`]]} />
      <Cerita beres={pas} judul={pas ? 'Rani empat tahun lebih muda' : 'Cari laju yang membuat Rani hanya menua 6 tahun'}>
        {pas ? 'Pada 0,8c, γ = 1,667, jadi 10 tahun di Bumi hanya 6 tahun di kapal. Bagi Rani, enam tahun itu terasa seperti enam tahun biasa.' : 'Keduanya berumur 20 tahun saat berpisah. Perjalanannya 10 tahun menurut Bumi, pergi dan pulang.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Kereta dan terowongan
function Garasi({ onAtur }: SisipProps) {
  const [b, setB] = useState(0)
  const [siapa, setSiapa] = useState<'penjaga' | 'masinis'>('penjaga')
  const s = 1 / gamma(b)
  const [kereta, lorong] = siapa === 'penjaga' ? [100 * s, 60] : [100, 60 * s]
  const muat = kereta <= lorong + 0.6
  const K = 2.7
  return (
    <div className="m-grafik">
      <Gambar label={`Kereta ${tulis(kereta, 0)} meter, terowongan ${tulis(lorong, 0)} meter`} tinggi={136}>
        <rect className="dinding" x={160 - (lorong * K) / 2} y="22" width={lorong * K} height="66" rx="10" />
        <rect className="pita" style={{ fill: 'var(--fisika)' }} x={160 - (kereta * K) / 2} y="50" width={kereta * K} height="26" rx="8" />
        <line className="kisi" x1="8" x2="312" y1="89" y2="89" />
        <text x="160" y="14" textAnchor="middle">
          terowongan {tulis(lorong, 0)} m
        </text>
        <text x="160" y="110" textAnchor="middle" className="kini">
          kereta {tulis(kereta, 0)} m
        </text>
      </Gambar>
      <Geser label="Laju kereta" tampil={kaliC(b)} min={0} maks={0.95} langkah={0.01} nilai={b} onUbah={(x) => (setB(x), onAtur({ lihat: siapa === 'penjaga' ? 'peron' : 'kereta', v: x }))} />
      <Pilihan label="Menurut" nilai={siapa} isi={[['penjaga', 'Penjaga terowongan'], ['masinis', 'Masinis']] as const} onUbah={(p) => (setSiapa(p), onAtur({ lihat: p === 'penjaga' ? 'peron' : 'kereta', v: b }))} />
      <Cerita beres={siapa === 'penjaga' && muat} judul={siapa === 'masinis' ? 'Menurut masinis, keretanya tidak pernah muat' : muat ? 'Muat seluruhnya' : 'Belum muat'}>
        {siapa === 'masinis'
          ? 'Terowongannya yang memendek. Lalu siapa yang benar? Keduanya. Kata muat berarti kedua ujungnya ada di dalam pada saat yang sama, dan mereka tidak sepakat soal serentak.'
          : muat
            ? 'Untuk sesaat, kedua ujung keretanya ada di dalam. Sekarang tanyakan pendapat masinisnya.'
            : `Keretanya masih ${tulis(kereta - lorong, 0)} meter lebih panjang. Naikkan lajunya.`}
      </Cerita>
    </div>
  )
}

// ================================================================ Muon
const LAJU_MUON = [0.9, 0.95, 0.98, 0.99, 0.995, 0.998, 0.999] as const
function Muon() {
  const [i, setI] = useState(0)
  const b = LAJU_MUON[i]
  const [ada, tanpa] = [sisaMuon(15000, b) * 1000, sisaMuon(15000, b, true) * 1000]
  const pas = ada >= 100
  const Y = (h: number) => 18 + h * 128
  return (
    <div className="m-grafik">
      <Gambar label={`Dari 1.000 muon berlaju ${kaliC(b, 3)}, sekitar ${tulis(ada, 0)} sampai di tanah`} tinggi={186}>
        <line className="kisi" x1="16" x2="304" y1={Y(0)} y2={Y(0)} />
        <rect className="dinding" x="16" y={Y(1)} width="288" height="10" rx="3" />
        {Array.from({ length: 24 }, (_, k) => {
          // Tiap titik mewakili sekitar 42 muon. Titik berhenti di ketinggian tempat bagiannya meluruh.
          const bagian = (k + 0.5) / 24
          const jauh = (sia: boolean) => Math.min(1, (Math.log(1 / bagian) / Math.log(1000 / (sia ? tanpa : ada))) * 1)
          return [false, true].map((sia) => {
            const d = jauh(sia)
            const x = (sia ? 176 : 28) + (k % 12) * 10.4 + (k > 11 ? 4 : 0)
            return (
              <g key={`${k}${sia}`}>
                <line className="kisi" x1={x} x2={x} y1={Y(0)} y2={Y(d)} />
                <circle className="titik" cx={x} cy={Y(d)} r="3.4" />
              </g>
            )
          })
        })}
        <text x="86" y="12" textAnchor="middle">
          kenyataan
        </text>
        <text x="234" y="12" textAnchor="middle">
          tanpa relativitas
        </text>
        <text x="86" y="178" textAnchor="middle" className="kini">
          {ada >= 1 ? `${tulis(ada, 0)} dari 1.000` : 'hampir nol'}
        </text>
        <text x="234" y="178" textAnchor="middle" className="kini">
          hampir nol
        </text>
      </Gambar>
      <Geser label="Laju muon" tampil={kaliC(b, 3)} min={0} maks={LAJU_MUON.length - 1} nilai={i} onUbah={setI} />
      <Hitungan isi={[['Faktor Lorentz', tulis(gamma(b))], ['Tebal udara menurut muon', `${tulis(15 / gamma(b))} km`]]} />
      <Cerita beres={pas} judul={pas ? 'Sepersepuluhnya atau lebih sampai di tanah' : 'Cari laju yang membuat 100 dari 1.000 muon sampai'}>
        {pas ? 'Tanpa relativitas, tidak satu pun dari seribu muon ini akan sampai.' : 'Semua muon dibuat 15 km di atas tanah. Makin cepat lajunya, makin lama ia bertahan menurut kita.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Galileo lawan Einstein
const MELESET = [0.1, 0.5, 0.9] as const
function Batas({ onAtur }: SisipProps) {
  const [x, setX] = useState(0.3)
  const [lama, baru] = [2 * x, jumlah(x, x)]
  const { ke, semua, periksa } = useSasaran(MELESET.map((m) => (n: number) => Math.abs(n - m) < 0.005))
  const X = (u: number) => 34 + u * 268
  const Y = (w: number) => 160 - w * 72
  const ubah = (n: number) => (setX(n), periksa(n), onAtur({ v: Math.min(0.9, Math.round(n * 10) / 10), u: Math.min(0.9, Math.round(n * 10) / 10) }))
  return (
    <div className="m-grafik">
      <Gambar label={`Dua kali ${kaliC(x)}. Galileo ${kaliC(lama)}, Einstein ${kaliC(baru, 3)}.`} tinggi={188}>
        <line className="kisi" x1="34" x2="306" y1="160" y2="160" />
        <line className="kisi" x1="34" x2="34" y1="10" y2="160" />
        <path className="patok" d={`M34 ${Y(1)}H302`} />
        <path className="medan-e" d={`M34 160L${X(1)} ${Y(2)}`} />
        <path d={deret(60, (u) => [X(u), Y(jumlah(u, u))])} />
        <circle className="plus" cx={X(x)} cy={Y(lama)} r="6" />
        <circle cx={X(x)} cy={Y(baru)} r="6" />
        <text x="26" y={Y(1) + 4} textAnchor="end">
          c
        </text>
        <text x="26" y={Y(2) + 4} textAnchor="end">
          2c
        </text>
        <text x={X(0.66)} y={Y(1.62)} textAnchor="end">
          Galileo
        </text>
        <text x={X(0.98)} y={Y(0.72)} textAnchor="end">
          Einstein
        </text>
      </Gambar>
      <Geser label="Kedua lajunya" tampil={kaliC(x)} min={0.05} maks={0.95} langkah={0.05} nilai={x} onUbah={ubah} />
      <Cerita beres={semua} judul={semua ? 'Ketiganya ketemu' : `${ke + 1} dari 3: cari saat Galileo meleset ${tulis(MELESET[ke] ** 2 * 100, 0)}%`}>
        {semua ? 'Melesetnya sama dengan kuadrat lajunya terhadap c. Untuk mobil di jalan tol, melesetnya kurang dari satu per triliun.' : `Dua kali ${kaliC(x)}: Galileo ${kaliC(lama)}, Einstein ${kaliC(baru, 3)}. Galileo meleset ${tulis(x * x * 100)}%.`}
      </Cerita>
    </div>
  )
}

// ================================================================ Energi kinetik
function Kinetik({ onAtur }: SisipProps) {
  const [b, setB] = useState(0.3)
  const [lama, baru] = [kinetikLama(b), kinetik(b)]
  const pas = Math.abs(lama / baru - 0.5) < 0.02
  const X = (x: number) => 34 + x * 266
  const Y = (k: number) => 158 - (Math.min(k, 3) / 3) * 146
  return (
    <div className="m-grafik">
      <Gambar label={`Pada ${kaliC(b)}, energi kinetik ${tulis(baru, 2)} menurut Einstein dan ${tulis(lama, 2)} menurut Newton, dalam satuan mc kuadrat`} tinggi={186}>
        <line className="kisi" x1="34" x2="306" y1="158" y2="158" />
        <line className="kisi" x1="34" x2="34" y1="10" y2="158" />
        <path className="patok" d="M300 10V158" />
        <path d={deret(90, (u) => [X(u * 0.968), Y(kinetik(u * 0.968))])} />
        <path className="medan-e" d={deret(40, (u) => [X(u), Y(kinetikLama(u))])} />
        <circle cx={X(b)} cy={Y(baru)} r="6" />
        <circle className="plus" cx={X(b)} cy={Y(lama)} r="6" />
        {[1, 2, 3].map((k) => (
          <text key={k} x="26" y={Y(k) + 4} textAnchor="end">
            {k}
          </text>
        ))}
        <text x={X(0.8)} y={Y(2.1)} textAnchor="end">
          Einstein
        </text>
        <text x={X(0.62)} y={Y(0.62)} textAnchor="end">
          Newton
        </text>
        <text x="300" y="178" textAnchor="middle">
          c
        </text>
      </Gambar>
      <Geser label="Laju" tampil={kaliC(b)} min={0.05} maks={0.96} langkah={0.01} nilai={b} onUbah={(x) => (setB(x), onAtur({ lihat: 'laju', v: x }))} />
      <Hitungan isi={[['Einstein', `${tulis(baru, 3)} mc²`], ['Newton', `${tulis(lama, 3)} mc²`], ['Bagian yang terhitung', `${tulis((lama / baru) * 100, 0)}%`]]} />
      <Cerita beres={pas} judul={pas ? 'Newton hanya menghitung setengahnya' : 'Cari laju saat Newton hanya menghitung setengahnya'}>
        {pas ? 'Di sekitar 0,79c, separuh energinya sudah luput dari rumus ½mv². Untuk laju di bawah 0,1c, bedanya kurang dari 1%.' : 'Kedua kurva berimpit di kiri, lalu berpisah makin jauh ke kanan.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Massa yang berubah
/** Dari 1 kg bahan: gram yang berubah menjadi energi, dan lamanya cukup untuk satu rumah yang memakai 200 kWh sebulan. */
const SUMBER = [
  { id: 'bensin', nama: 'Membakar bensin', gram: 0, massa: 'setengah mikrogram', lama: 'sekitar 2 hari', isi: 'Reaksi kimia juga mengubah massa menjadi energi, tetapi terlalu sedikit untuk ditimbang.' },
  { id: 'fisi', nama: 'Fisi uranium', gram: 1, massa: '0,9 gram', lama: 'sekitar 9.400 tahun', isi: 'Kurang dari satu gram, tetapi sudah jutaan kali energi bensin.' },
  { id: 'fusi', nama: 'Fusi hidrogen', gram: 7, massa: '7,1 gram', lama: 'sekitar 74.000 tahun', isi: 'Tujuh kali lebih hemat bahan daripada fisi. Matahari memakai cara ini.' },
  { id: 'musnah', nama: 'Materi bertemu antimateri', gram: 1000, massa: '1.000 gram', lama: 'sekitar 10 juta tahun', isi: 'Seluruh massanya berubah. Pemindai PET memakai cara ini dalam jumlah yang sangat kecil.' },
] as const
function Massa({ onAtur }: SisipProps) {
  const [id, setId] = useState<(typeof SUMBER)[number]['id']>('bensin')
  const [coba, setCoba] = useState<string[]>([])
  const s = SUMBER.find((x) => x.id === id)!
  const semua = coba.length === SUMBER.length
  const pilih = (x: typeof id) => {
    setId(x)
    if (!coba.includes(x)) setCoba([...coba, x])
    if (x === 'fusi' || x === 'fisi') onAtur({ lihat: x, v: 0.5, t: 3 })
  }
  return (
    <div className="m-grafik">
      <Gambar label={`Dari 1.000 gram, yang berubah menjadi energi ${s.massa}`} tinggi={166} ket="Satu kotak kecil mewakili 1 gram dari 1 kilogram bahan">
        {s.gram === 1000 ? (
          <rect className="isi" x="10" y="4" width="300" height="156" rx="4" />
        ) : (
          <>
            <rect className="palung" x="10" y="4" width="300" height="156" rx="4" />
            {Array.from({ length: s.gram }, (_, i) => (
              <rect key={i} className="isi" x={10 + i * 7.5} y="4" width="7.5" height="6.24" />
            ))}
          </>
        )}
        {Array.from({ length: 39 }, (_, i) => (
          <line key={i} className="kisi" x1={17.5 + i * 7.5} x2={17.5 + i * 7.5} y1="4" y2="160" />
        ))}
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} className="kisi" x1="10" x2="310" y1={10.24 + i * 6.24} y2={10.24 + i * 6.24} />
        ))}
      </Gambar>
      <Pilihan label="Sumber energi" nilai={id} isi={SUMBER.map((x) => [x.id, x.nama] as const)} onUbah={pilih} />
      <Hitungan isi={[['Massa yang berubah', s.massa], ['Cukup untuk satu rumah', s.lama]]} />
      <Cerita beres={semua} judul={semua ? 'Keempatnya sudah ditimbang' : s.nama}>
        {s.isi}
      </Cerita>
    </div>
  )
}

export const SISIP: Record<string, (p: SisipProps) => ReactNode> = {
  relatif: Relatif,
  siapa: Siapa,
  urutan: Urutan,
  proper: Proper,
  jumlah: Jumlah,
  eskalator: Eskalator,
  michelson: Michelson,
  kilat: Kilat,
  gamma: Gamma,
  kembar: Kembar,
  garasi: Garasi,
  muon: Muon,
  batas: Batas,
  kinetik: Kinetik,
  massa: Massa,
}
