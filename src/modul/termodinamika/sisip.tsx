import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { NAMA_PROSES } from './Kendali.tsx'
import { AWAL, GAS, carnot, entropi, kelvin, proses, sebaran, susunan, vrms, type Gas, type Proses } from './hitung.ts'

const jalur = (titik: readonly (readonly [number, number])[]) => titik.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
const deret = (n: number, f: (u: number) => readonly [number, number]) => jalur(Array.from({ length: n + 1 }, (_, i) => f(i / n)))
const Centang = () => <FontAwesomeIcon icon={faCircleCheck} aria-hidden />

// ---------------------------------------------------------------- Kelvin melawan Celsius
function Kelvin({ onAtur }: SisipProps) {
  const [c, setC] = useState(27)
  const kali = kelvin(c) / 300
  const keliru = c / 27
  const X = (t: number) => 26 + ((t + 100) / 500) * 280
  const Y = (k: number) => 150 - k * 56
  const pas = Math.abs(kali - 2) < 0.02
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 180" role="img" aria-label={`Pada ${c} derajat Celsius, tekanannya ${tulis(kali, 2)} kali tekanan pada 27 derajat`}>
          <line className="kisi" x1="26" x2="306" y1={Y(0)} y2={Y(0)} />
          <line className="kisi" x1="26" x2="306" y1={Y(1)} y2={Y(1)} />
          <line className="kisi" x1="26" x2="306" y1={Y(2)} y2={Y(2)} />
          <path d={jalur([[X(-100), Y(kelvin(-100) / 300)], [X(400), Y(kelvin(400) / 300)]])} />
          <circle cx={X(c)} cy={Y(kali)} r="7" />
          {[0, 1, 2].map((k) => (
            <text key={k} x="20" y={Y(k) + 4} textAnchor="end">
              {k}
            </text>
          ))}
          {[-100, 27, 200, 327].map((t) => (
            <text key={t} x={X(t)} y="172" textAnchor="middle">
              {tulis(t, 0)}
            </text>
          ))}
        </svg>
        <figcaption>Tekanan dibanding tekanan pada 27 °C</figcaption>
      </figure>
      <label className="m-titik">
        <span>Suhu {tulis(c, 0)} °C</span>
        <input type="range" min={-100} max={327} value={c} aria-valuetext={`${c} derajat Celsius`} onChange={(e) => (setC(e.target.valueAsNumber), onAtur({ T: Math.max(150, kelvin(e.target.valueAsNumber)), V: 4, n: 1 }))} />
      </label>
      <Hitungan isi={[['Memakai kelvin', `${tulis(kali, 2)} kali`], ['Memakai Celsius', `${tulis(keliru, 2)} kali`]]} />
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <Centang />} {tulis(kelvin(c), 0)} K
        </strong>
        {pas ? 'Inilah dua kali yang sebenarnya: 300 K menjadi 600 K. Hitungan dengan Celsius bilang 12 kali, dan itu meleset jauh.' : c <= 0 ? 'Di sini hitungan Celsius menghasilkan nol atau tekanan negatif. Gas tidak mungkin begitu.' : 'Cari suhu yang membuat tekanannya tepat dua kali.'}
      </p>
    </div>
  )
}

const Hukum = ({ onAtur }: SisipProps) => (
  <Antre
    label="Hukum gasnya"
    bantuan="Coba lagi. Besaran apa yang tidak berubah: suhu, volume, atau tekanan?"
    pilihan={[['boyle', 'Boyle'], ['charles', 'Charles'], ['gay', 'Gay-Lussac']]}
    kasus={[
      { nama: 'Ujung suntikan ditutup, lalu pendorongnya ditekan pelan', jawab: 'boyle', sebab: 'Suhunya tetap. Volume mengecil, jadi tekanannya naik.', atur: { T: 300, V: 2, n: 1 } },
      { nama: 'Kaleng semprot tertutup terkena panas matahari', jawab: 'gay', sebab: 'Volumenya tetap. Suhu naik, jadi tekanannya naik.', atur: { T: 450, V: 4, n: 1 } },
      { nama: 'Balon mengerut di dalam kulkas', jawab: 'charles', sebab: 'Tekanannya hampir tetap. Suhu turun, jadi volumenya mengecil.', atur: { T: 260, V: 3.5, n: 1 } },
      { nama: 'Gelembung penyelam membesar saat naik ke permukaan', jawab: 'boyle', sebab: 'Suhu airnya hampir sama. Tekanannya turun, jadi volumenya membesar.', atur: { T: 300, V: 6, n: 1 } },
      { nama: 'Tekanan ban mobil naik setelah lama di jalan tol', jawab: 'gay', sebab: 'Volume ban hampir tetap, sedangkan udaranya makin panas.', atur: { T: 340, V: 4, n: 1 } },
      { nama: 'Balon udara mengembang saat apinya dinyalakan', jawab: 'charles', sebab: 'Bagian bawahnya terbuka, jadi tekanannya tetap dan udaranya memuai.', atur: { T: 450, V: 6, n: 1 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Sebaran laju
function Sebaran({ onAtur }: SisipProps) {
  const [T, setT] = useState(300)
  const [gas, setGas] = useState<Gas>('nitrogen')
  const MAKS = 2400
  const X = (v: number) => 14 + (v / MAKS) * 296
  const v = vrms(T, GAS[gas].M)
  // Luas di bawah tiap garis sama, karena jumlah partikelnya sama.
  const tinggi = (kec: number, t: number) => {
    const w = vrms(t, GAS[gas].M)
    return (sebaran(kec / w) / w) * (gas === 'helium' ? 420000 : 165000)
  }
  const garis = (t: number) => deret(90, (u) => [X(u * MAKS), 150 - tinggi(u * MAKS, t) * 0.42])
  const BATAS = 1000
  const cepat = (() => {
    let [lebih, semua] = [0, 0]
    for (let i = 0; i < 600; i++) {
      const x = (i / 600) * 4
      const s = sebaran(x)
      semua += s
      if (x * v > BATAS) lebih += s
    }
    return (lebih / semua) * 100
  })()
  const ubah = (t: number, g: Gas) => (setT(t), setGas(g), onAtur({ T: t, gas: g }))
  return (
    <div className="m-grafik">
      <Pilihan label="Jenis gas" nilai={gas} isi={(Object.keys(GAS) as Gas[]).map((g) => [g, g === 'co2' ? 'CO₂' : GAS[g].nama] as const)} onUbah={(g) => ubah(T, g)} />
      <figure>
        <svg viewBox="0 0 320 178" role="img" aria-label={`Sebaran laju ${GAS[gas].nama} pada ${T} kelvin. Laju efektifnya ${tulis(v, 0)} meter per detik.`}>
          <line className="kisi" x1="14" x2="310" y1="150" y2="150" />
          {T !== 300 && <path className="tujuan" d={garis(300)} />}
          <path d={garis(T)} />
          <line className="kisi" x1={X(BATAS)} x2={X(BATAS)} y1="20" y2="150" />
          <text x={X(BATAS) + 6} y="28">
            lebih dari 1.000 m/s
          </text>
          {[0, 500, 1500, 2000].map((s) => (
            <text key={s} x={X(s)} y="170" textAnchor={s ? 'middle' : 'start'}>
              {tulis(s, 0)}
            </text>
          ))}
        </svg>
        <figcaption>Laju partikel dalam m/s. Garis putus-putus: 300 K</figcaption>
      </figure>
      <label className="m-titik">
        <span>Suhu {T} K</span>
        <input type="range" min={100} max={600} step={20} value={T} aria-valuetext={`${T} kelvin`} onChange={(e) => ubah(e.target.valueAsNumber, gas)} />
      </label>
      <Hitungan isi={[['Laju efektif', `${tulis(v, 0)} m/s`], ['Lebih dari 1.000 m/s', cepat < 0.1 ? 'hampir tidak ada' : `${tulis(cepat, cepat < 10 ? 1 : 0)}%`]]} />
      <p className="m-ket">Saat dipanaskan, puncaknya bergeser ke kanan dan melebar. Bahan kimia bereaksi lebih cepat saat panas karena partikel yang sangat cepat menjadi lebih banyak.</p>
    </div>
  )
}

// ---------------------------------------------------------------- Dua jalan di grafik PV
const LEWAT = {
  atas: { nama: 'Muai dulu', titik: [[2, 300], [6, 300], [6, 100]] as const, W: 1200, cerita: 'Gas memuai saat tekanannya masih tinggi, lalu didinginkan. Bidangnya paling luas.' },
  lurus: { nama: 'Garis lurus', titik: [[2, 300], [6, 100]] as const, W: 800, cerita: 'Tekanannya turun sambil memuai. Luasnya di tengah-tengah.' },
  bawah: { nama: 'Dinginkan dulu', titik: [[2, 300], [2, 100], [6, 100]] as const, W: 400, cerita: 'Tekanannya diturunkan dulu, baru gasnya memuai. Bidangnya paling kecil.' },
}
type Lewat = keyof typeof LEWAT
function Luas() {
  const [p, setP] = useState<Lewat>('atas')
  const [lihat, setLihat] = useState<Lewat[]>(['atas'])
  const X = (v: number) => 34 + (v / 7) * 272
  const Y = (k: number) => 150 - (k / 350) * 134
  const { titik, W, cerita } = LEWAT[p]
  const gambar = titik.map(([v, k]) => [X(v), Y(k)] as const)
  const sudah = lihat.length === 3
  return (
    <div className="m-grafik m-luas-pv">
      <Pilihan label="Jalannya" nilai={p} isi={(Object.keys(LEWAT) as Lewat[]).map((k) => [k, LEWAT[k].nama] as const)} onUbah={(k) => (setP(k), !lihat.includes(k) && setLihat([...lihat, k]))} />
      <figure>
        <svg viewBox="0 0 320 180" role="img" aria-label={`Dari A ke B lewat ${LEWAT[p].nama.toLowerCase()}, usahanya ${tulis(W, 0)} joule`}>
          <path className="luas" d={jalur([[X(2), Y(0)], ...gambar, [X(6), Y(0)]]) + 'Z'} />
          <line className="kisi" x1="34" x2="306" y1="150" y2="150" />
          <line className="kisi" x1="34" x2="34" y1="10" y2="150" />
          {(Object.keys(LEWAT) as Lewat[]).filter((k) => k !== p).map((k) => (
            <path key={k} className="tujuan" d={jalur(LEWAT[k].titik.map(([v, q]) => [X(v), Y(q)] as const))} />
          ))}
          <path d={jalur(gambar)} />
          <circle cx={X(2)} cy={Y(300)} r="7" />
          <circle cx={X(6)} cy={Y(100)} r="7" />
          <text x={X(2) - 14} y={Y(300) - 2} textAnchor="end">
            A
          </text>
          <text x={X(6) + 14} y={Y(100) + 5}>
            B
          </text>
          <text x={X(4)} y={Y(38)} textAnchor="middle" className="kini">
            {tulis(W, 0)} J
          </text>
          <text x="306" y="170" textAnchor="end">
            volume
          </text>
          <text x="28" y="20" textAnchor="end">
            P
          </text>
        </svg>
      </figure>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {sudah && <Centang />} Usaha {tulis(W, 0)} J
        </strong>
        {cerita} {sudah && 'Titik awal dan akhirnya sama, tetapi usahanya berbeda. Perubahan energi dalamnya tetap sama di ketiga jalan.'}
      </p>
    </div>
  )
}

const Tanda = ({ onAtur }: SisipProps) => (
  <Antre
    label="Tandanya"
    bantuan="Coba lagi. Q positif kalau kalor masuk ke gas, dan W positif kalau gas yang mendorong."
    pilihan={[['plus', 'Positif'], ['minus', 'Negatif'], ['nol', 'Nol']]}
    kasus={[
      { nama: 'Q saat api memanaskan gas di dalam panci', jawab: 'plus', sebab: 'Kalor masuk ke gas.', atur: { Q: 3, W: 0 } },
      { nama: 'W saat kamu menekan pompa sepeda', jawab: 'minus', sebab: 'Gasnya didorong, bukan mendorong. Volumenya mengecil.', atur: { Q: 0, W: -3 } },
      { nama: 'W saat gas dipanaskan di tabung baja yang kaku', jawab: 'nol', sebab: 'Tidak ada yang bergeser, jadi tidak ada usaha.', atur: { Q: 4, W: 0 } },
      { nama: 'Q saat gas panas dibiarkan mendingin di udara', jawab: 'minus', sebab: 'Kalor keluar dari gas ke lingkungan.', atur: { Q: -3, W: 0 } },
      { nama: 'ΔU saat suhu gas ideal tidak berubah', jawab: 'nol', sebab: 'Energi dalam gas ideal hanya bergantung pada suhu.', atur: { Q: 3, W: 3 } },
      { nama: 'ΔU saat gas mendorong piston tanpa menerima kalor', jawab: 'minus', sebab: 'Tenaganya diambil dari tabungannya sendiri, jadi gasnya mendingin.', atur: { Q: 0, W: 3 } },
      { nama: 'W saat uap mendorong piston kereta', jawab: 'plus', sebab: 'Gasnya memuai dan melakukan usaha.', atur: { Q: 4, W: 3 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Keempat garis sekaligus
const URUT = Object.keys(NAMA_PROSES) as Proses[]
const UJUNG: Record<Proses, { x: number; y: number; rata: 'start' | 'end' }> = { isobar: { x: 6, y: -10, rata: 'end' }, isokhor: { x: 10, y: 4, rata: 'start' }, isoterm: { x: 10, y: 0, rata: 'start' }, adiabat: { x: 10, y: 8, rata: 'start' } }
function Grafik({ onAtur }: SisipProps) {
  const [p, setP] = useState<Proses>('isobar')
  const X = (v: number) => 34 + (v / 5.4) * 276
  const Y = (k: number) => 156 - (k / 220) * 144
  const lintas = (x: Proses) => deret(30, (u) => {
    const k = proses(x, u)
    return [X(k.V), Y(k.P)]
  })
  const a = proses(p, 1)
  const batang = [['Kalor masuk (Q)', a.Q], ['Usaha gas (W)', a.W], ['Energi dalam (ΔU)', a.dU]] as const
  return (
    <div className="m-grafik">
      <Pilihan label="Prosesnya" nilai={p} isi={URUT.map((x) => [x, NAMA_PROSES[x]] as const)} onUbah={(x) => (setP(x), onAtur({ p: x, t: 2 }))} />
      <figure>
        <svg viewBox="0 0 320 180" role="img" aria-label={`Grafik tekanan terhadap volume. ${NAMA_PROSES[p]} berakhir di ${tulis(a.V)} liter dan ${tulis(a.P, 0)} kilopascal.`}>
          <line className="kisi" x1="34" x2="310" y1="156" y2="156" />
          <line className="kisi" x1="34" x2="34" y1="8" y2="156" />
          {URUT.filter((x) => x !== p).map((x) => (
            <path key={x} className="tujuan" d={lintas(x)} />
          ))}
          <path d={lintas(p)} />
          <circle cx={X(AWAL.V)} cy={Y(AWAL.P)} r="7" />
          {URUT.map((x) => {
            const k = proses(x, 1)
            const u = UJUNG[x]
            return (
              <text key={x} x={X(k.V) + u.x} y={Y(k.P) + u.y} textAnchor={u.rata} className={x === p ? 'kini' : ''}>
                {NAMA_PROSES[x]}
              </text>
            )
          })}
          <text x="28" y="18" textAnchor="end">
            P
          </text>
          <text x="310" y="174" textAnchor="end">
            V
          </text>
        </svg>
      </figure>
      <dl className="m-neraca">
        {batang.map(([nama, n]) => (
          <div key={nama}>
            <dt>{nama}</dt>
            <dd>
              <i style={{ '--isi': Math.abs(n) / 500 } as React.CSSProperties} className={n < 0 ? 'kurang' : ''} aria-hidden />
              <span>{tulis(n, 0)} J</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="m-ket" aria-live="polite">
        {{ isobar: 'Sebagian kalornya mendorong piston, sisanya memanaskan gas.', isokhor: 'Tidak ada usaha. Semua kalornya memanaskan gas.', isoterm: 'Semua kalornya menjadi usaha, jadi suhunya tetap.', adiabat: 'Tidak ada kalor. Usahanya dibayar dari energi dalam.' }[p]}
      </p>
    </div>
  )
}

const Kenali = ({ onAtur }: SisipProps) => (
  <Antre
    label="Prosesnya"
    bantuan="Coba lagi. Cari kata kunci: tertutup rapat, pelan, sangat cepat, atau bebas bergerak."
    pilihan={[['isobar', 'Isobarik'], ['isokhor', 'Isokhorik'], ['isoterm', 'Isotermal'], ['adiabat', 'Adiabatik']]}
    kasus={[
      { nama: 'Korek api piston dihantam dalam sekejap', jawab: 'adiabat', sebab: 'Terlalu cepat untuk kalornya keluar.' },
      { nama: 'Panci presto tertutup rapat di atas api', jawab: 'isokhor', sebab: 'Volumenya tidak berubah, jadi tekanannya naik.', atur: { p: 'isokhor', t: 2 } },
      { nama: 'Gas dipanaskan di bawah piston yang bebas naik', jawab: 'isobar', sebab: 'Berat pistonnya tetap, jadi tekanannya juga tetap.', atur: { p: 'isobar', t: 2 } },
      { nama: 'Gas memuai sangat pelan di dalam bak air bersuhu tetap', jawab: 'isoterm', sebab: 'Kalor dari air sempat masuk dan menjaga suhunya.', atur: { p: 'isoterm', t: 2 } },
      { nama: 'Udara naik cepat di lereng gunung dan mendingin', jawab: 'adiabat', sebab: 'Memuai tanpa sempat bertukar kalor.', atur: { p: 'adiabat', t: 2 } },
      { nama: 'Suhu gas tetap, dan semua kalornya menjadi usaha', jawab: 'isoterm', sebab: 'ΔU nol, jadi Q sama dengan W.', atur: { p: 'isoterm', t: 2 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Rancang mesin
function RancangMesin() {
  const [panas, setPanas] = useState(600)
  const [dingin, setDingin] = useState(300)
  const e = carnot(dingin, panas)
  const usaha = Math.round(e * 1000)
  const jadi = e >= 0.6
  /** Tebal aliran yang dibuang. */
  const d = (1 - e) * 90
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 170" className="m-alir" role="img" aria-label={`Dari 1.000 joule kalor, paling banyak ${usaha} joule menjadi usaha dan ${1000 - usaha} joule dibuang`}>
          <path className="buang" d={`M20 ${20 + e * 90} H190 Q${190 + d} ${20 + e * 90} ${190 + d} 110 V146 L${190 + d / 2} 164 L190 146 V110 H20 Z`} />
          <path className="guna" d={`M20 20 L270 20 L270 ${20 + e * 90} L20 ${20 + e * 90} Z M270 8 L306 ${20 + e * 45} L270 ${32 + e * 90} Z`} />
          <text x="28" y="16">
            1.000 J dari tempat panas
          </text>
          <text x="180" y={24 + e * 45} className="kini">
            {tulis(usaha, 0)} J usaha
          </text>
          <text x="182" y="136" textAnchor="end">
            {tulis(1000 - usaha, 0)} J dibuang
          </text>
        </svg>
      </figure>
      <label className="m-titik">
        <span>Tempat panas {tulis(panas, 0)} K</span>
        <input type="range" min={400} max={1200} step={20} value={panas} aria-valuetext={`${panas} kelvin`} onChange={(k) => setPanas(k.target.valueAsNumber)} />
      </label>
      <label className="m-titik">
        <span>Tempat dingin {tulis(dingin, 0)} K</span>
        <input type="range" min={260} max={390} step={10} value={dingin} aria-valuetext={`${dingin} kelvin`} onChange={(k) => setDingin(k.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {jadi && <Centang />} Paling tinggi {tulis(e * 100, 0)}%
        </strong>
        {jadi ? 'Batasnya sudah lewat 60%. Mesin sungguhan tetap di bawah angka ini karena ada gesekan dan kebocoran panas.' : panas < 700 ? 'Panaskan tempat panasnya. Beda suhu yang besar menaikkan batasnya.' : 'Hampir. Panaskan lagi, atau dinginkan tempat dinginnya.'}
      </p>
    </div>
  )
}

const KLAIM = [
  { nama: 'Mesin A', klaim: 'Menerima 1.000 J pada 600 K dan membuang 700 J pada 300 K. Usahanya 300 J.', jawab: 'bisa', sebab: 'Efisiensinya 30%, masih di bawah batas 50%.' },
  { nama: 'Mesin B', klaim: 'Menerima 1.000 J dan menghasilkan usaha 1.200 J.', jawab: 'satu', sebab: 'Energinya bertambah 200 J tanpa sumber.' },
  { nama: 'Mesin C', klaim: 'Mengambil panas dari air laut dan mengubah semuanya menjadi usaha, tanpa membuang kalor.', jawab: 'dua', sebab: 'Energinya kekal, tetapi mesin bersiklus harus membuang sebagian kalornya.' },
  { nama: 'Mesin D', klaim: 'Bekerja di antara 500 K dan 400 K dengan efisiensi 40%.', jawab: 'dua', sebab: 'Batas Carnot-nya hanya 20%.' },
  { nama: 'Mesin E', klaim: 'Berputar selamanya dan menyalakan lampu, tanpa bahan bakar apa pun.', jawab: 'satu', sebab: 'Lampu terus memakai energi, jadi harus ada energi yang masuk.' },
] as const
const Klaim = ({ onAtur }: SisipProps) => (
  <Antre
    label="Pendapatmu"
    bantuan="Coba lagi. Hitung dulu energinya: apakah yang keluar lebih banyak daripada yang masuk? Kalau tidak, periksa batas Carnot-nya."
    pilihan={[['bisa', 'Mungkin'], ['satu', 'Melanggar hukum pertama'], ['dua', 'Melanggar hukum kedua']]}
    kasus={KLAIM.map(({ nama, klaim, jawab, sebab }) => ({ nama: `${nama}. ${klaim}`, jawab, sebab }))}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Koin
const BANYAK = 10
const TOTAL = 2 ** BANYAK
function Koin() {
  const [koin, setKoin] = useState<boolean[]>(() => Array(BANYAK).fill(true))
  const [hasil, setHasil] = useState<number[]>(() => Array(BANYAK + 1).fill(0))
  const angka = koin.filter(Boolean).length
  const jumlah = hasil.reduce((a, b) => a + b, 0)
  const lempar = (kali: number) => {
    let akhir = koin
    const baru = [...hasil]
    for (let i = 0; i < kali; i++) {
      akhir = Array.from({ length: BANYAK }, () => Math.random() < 0.5)
      baru[akhir.filter(Boolean).length]++
    }
    setKoin(akhir)
    setHasil(baru)
  }
  const maks = Math.max(1, ...hasil)
  const cara = susunan(BANYAK, angka)
  return (
    <div className="m-koin">
      <ul aria-label={`${angka} koin angka dan ${BANYAK - angka} koin gambar`}>
        {koin.map((k, i) => (
          <li key={`${i}${jumlah}`} className={k ? 'angka' : ''} aria-hidden>
            {k ? 'A' : 'G'}
          </li>
        ))}
      </ul>
      <div className="m-koin-tombol">
        <Tombol onClick={() => lempar(1)}>Lempar sekali</Tombol>
        <Tombol jenis="kedua" onClick={() => lempar(100)}>
          Lempar 100 kali
        </Tombol>
      </div>
      <ol aria-label="Banyaknya tiap hasil">
        {hasil.map((h, i) => (
          <li key={i}>
            <i style={{ '--isi': h / maks } as React.CSSProperties} className={i === angka && jumlah ? 'kini' : ''} aria-hidden />
            <span>
              {i}
              <span className="sr">
                {' '}
                koin angka: {h} kali
              </span>
            </span>
          </li>
        ))}
      </ol>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {angka} angka, {BANYAK - angka} gambar
        </strong>
        Ada {tulis(cara, 0)} susunan untuk hasil ini, dari {tulis(TOTAL, 0)} susunan yang mungkin.{' '}
        {jumlah > 90 ? 'Hasil yang campur jauh lebih sering, karena susunannya jauh lebih banyak. Itulah arah entropi.' : 'Lempar 100 kali dan lihat bentuk batangnya.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Arah kalor
function ArahKalor() {
  const [a, setA] = useState(500)
  const [b, setB] = useState(300)
  const dS = entropi(1200, a, b)
  const [izin, sama] = [dS > 0.02, Math.abs(dS) <= 0.02]
  return (
    <div className="m-grafik">
      <div className={`m-kalor ${sama ? 'diam' : izin ? '' : 'balik'}`} role="img" aria-label={`Benda A ${a} kelvin, benda B ${b} kelvin. ${sama ? 'Tidak ada aliran.' : izin ? 'Kalor mengalir dari A ke B.' : 'Kalor mengalir dari B ke A.'}`}>
        <span style={{ '--panas': (a - 200) / 500 } as React.CSSProperties}>
          <b>A</b>
          {a} K
        </span>
        <i aria-hidden />
        <span style={{ '--panas': (b - 200) / 500 } as React.CSSProperties}>
          <b>B</b>
          {b} K
        </span>
      </div>
      <label className="m-titik">
        <span>Suhu A {a} K</span>
        <input type="range" min={200} max={600} step={50} value={a} aria-valuetext={`${a} kelvin`} onChange={(e) => setA(e.target.valueAsNumber)} />
      </label>
      <label className="m-titik">
        <span>Suhu B {b} K</span>
        <input type="range" min={200} max={600} step={50} value={b} aria-valuetext={`${b} kelvin`} onChange={(e) => setB(e.target.valueAsNumber)} />
      </label>
      <Hitungan judul="Kalau 1.200 J pindah dari A ke B" isi={[['Entropi A', `${tulis(-1200 / a, 1)} J/K`], ['Entropi B', `+${tulis(1200 / b, 1)} J/K`], ['Totalnya', `${dS > 0 ? '+' : ''}${tulis(dS, 1)} J/K`]]} />
      <p className="m-cerita" aria-live="polite">
        <strong>{sama ? 'Setimbang' : izin ? 'Terjadi sendiri' : 'Tidak terjadi sendiri'}</strong>
        {sama ? 'Suhunya sama, jadi tidak ada aliran kalor.' : izin ? 'Entropi totalnya bertambah, jadi alam mengizinkannya.' : 'Entropi totalnya akan berkurang. Kalornya mengalir dari B ke A. Kalau mau dibalik, kamu butuh kulkas dan listrik.'}
      </p>
    </div>
  )
}

export const SISIP = { kelvin: Kelvin, hukum: Hukum, sebaran: Sebaran, luas: Luas, tanda: Tanda, grafik: Grafik, kenali: Kenali, carnot: RancangMesin, klaim: Klaim, koin: Koin, arah: ArahKalor }
