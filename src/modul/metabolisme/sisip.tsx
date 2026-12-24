import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { ENZIM, RESPIRASI_DAUN, aktivitas, butuhGlukosa, efisiensi, fotosintesis, jumlah, lajuEnzim, oksigenBersih, panen, pengaruhSuhu, serapan, serapanDaun, type Enzim, type Hambat, type Pembatas } from './hitung.ts'

const jalur = (f: (u: number) => readonly [number, number], n = 60) =>
  Array.from({ length: n + 1 }, (_, i) => f(i / n))
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('')

const Arah = ({ onAtur }: SisipProps) => (
  <Antre
    label="Arahnya"
    bantuan="Coba lagi. Apakah molekul besar menjadi kecil, atau sebaliknya?"
    pilihan={[['pecah', 'Memecah'], ['rakit', 'Merakit']]}
    kasus={[
      { nama: 'Otot memecah glukosa saat kamu berlari', jawab: 'pecah', sebab: 'Katabolisme. Energinya dipakai untuk mengisi ATP.', atur: { pakai: 'otot', t: 1 } },
      { nama: 'Daun membuat gula dari CO₂ dan air', jawab: 'rakit', sebab: 'Anabolisme. Energinya datang dari cahaya.' },
      { nama: 'Hati menyambung glukosa menjadi glikogen setelah kamu makan', jawab: 'rakit', sebab: 'Anabolisme. Glikogen adalah simpanan gula yang lebih besar.', atur: { pakai: 'rakit', t: 1 } },
      { nama: 'Amilase di ludah mengurai pati nasi', jawab: 'pecah', sebab: 'Katabolisme. Rantai pati yang panjang menjadi gula pendek.' },
      { nama: 'Ribosom merangkai asam amino menjadi protein', jawab: 'rakit', sebab: 'Anabolisme. Tiap sambungan memakai energi.' },
      { nama: 'Lemak tubuh dipakai saat kamu berpuasa', jawab: 'pecah', sebab: 'Katabolisme. Asam lemaknya dipecah untuk mengisi ATP.' },
    ]}
    onAtur={onAtur}
  />
)

const Tempat = ({ onAtur }: SisipProps) => (
  <Antre
    label="Tempatnya"
    bantuan="Coba lagi. Ingat urutan perjalanannya, dari luar mitokondria ke dalam."
    pilihan={[['sitosol', 'Sitosol'], ['matriks', 'Matriks'], ['dalam', 'Membran dalam']]}
    kasus={[
      { nama: 'Glukosa dipecah menjadi dua piruvat', jawab: 'sitosol', sebab: 'Glikolisis berjalan di luar mitokondria.', atur: { lihat: 'jalur', t: 1 } },
      { nama: 'Piruvat melepas CO₂ dan menjadi asetil-KoA', jawab: 'matriks', sebab: 'Piruvat masuk dulu ke mitokondria, baru dioksidasi.', atur: { lihat: 'jalur', t: 2 } },
      { nama: 'Elektron dioper dari protein ke protein sampai oksigen', jawab: 'dalam', sebab: 'Protein rantai elektron tertanam di membran dalam.', atur: { lihat: 'mitokondria' } },
      { nama: 'Siklus Krebs melepas empat CO₂ dari satu glukosa', jawab: 'matriks', sebab: 'Enzim siklus Krebs hampir semuanya larut di matriks.', atur: { lihat: 'jalur', t: 3 } },
      { nama: 'Sel darah merah membuat ATP padahal tidak punya mitokondria', jawab: 'sitosol', sebab: 'Ia hanya memakai glikolisis, yang memang tidak butuh mitokondria.' },
      { nama: 'ATP sintase berputar dan merakit ATP', jawab: 'dalam', sebab: 'Mesin ini menembus membran dalam, jadi proton bisa lewat di tengahnya.', atur: { lihat: 'mitokondria' } },
    ]}
    onAtur={onAtur}
  />
)

const Jalur = ({ onAtur }: SisipProps) => (
  <Antre
    label="Jalurnya"
    bantuan="Coba lagi. Cukupkah oksigennya, dan siapa yang mengerjakannya?"
    pilihan={[['aerob', 'Respirasi aerob'], ['laktat', 'Fermentasi laktat'], ['alkohol', 'Fermentasi alkohol']]}
    kasus={[
      { nama: 'Jalan santai selama satu jam', jawab: 'aerob', sebab: 'Oksigennya cukup, jadi mitokondria sanggup menyediakan hampir semua ATP.' },
      { nama: 'Adonan donat mengembang karena ragi', jawab: 'alkohol', sebab: 'Ragi melepas CO₂, dan gasnya terjebak di dalam adonan.', atur: { jalur: 'alkohol', t: 3 } },
      { nama: 'Susu menjadi yoghurt yang asam', jawab: 'laktat', sebab: 'Bakteri mengubah gula susu menjadi asam laktat.', atur: { jalur: 'laktat', t: 3 } },
      { nama: 'Sel darah merah yang tidak punya mitokondria', jawab: 'laktat', sebab: 'Tanpa mitokondria, NAD⁺ hanya bisa dikembalikan lewat laktat.', atur: { jalur: 'laktat', t: 2 } },
      { nama: 'Otakmu saat mengerjakan soal ini', jawab: 'aerob', sebab: 'Otak bergantung pada oksigen, jadi beberapa menit tanpa oksigen sudah berbahaya.' },
      { nama: 'Lari 100 meter sekencang mungkin', jawab: 'laktat', sebab: 'ATP dibutuhkan lebih cepat daripada yang bisa disediakan mitokondria.', atur: { jalur: 'laktat', t: 3 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Suhu dan pH
const SEMUA_ENZIM = Object.keys(ENZIM) as Enzim[]
function Suhu() {
  const [e, setE] = useState<Enzim>('amilase')
  const [suhu, setSuhu] = useState(15)
  const [ph, setPh] = useState(4)
  const [beres, setBeres] = useState<Enzim[]>([])
  const X = (p: number) => 24 + (p / 12) * 284
  const Y = (v: number) => 148 - v * 1.2
  const kerja = aktivitas(e, suhu, ph)
  const pas = kerja > 92
  const catat = (en: Enzim, s: number, p: number) => aktivitas(en, s, p) > 92 && !beres.includes(en) && setBeres([...beres, en])
  const x = ENZIM[e]
  const saran = suhu > 45 ? 'Terlalu panas. Bentuk enzimnya rusak, dan mendinginkannya tidak selalu mengembalikannya.' : pengaruhSuhu(suhu) < 0.85 ? 'Masih dingin, jadi tabrakannya jarang. Naikkan suhunya.' : ph < x.ph ? 'Suhunya sudah baik, tetapi terlalu asam untuk enzim ini.' : 'Suhunya sudah baik, tetapi terlalu basa untuk enzim ini.'
  return (
    <div className="m-grafik">
      <Pilihan label="Enzim" nilai={e} isi={SEMUA_ENZIM.map((k) => [k, ENZIM[k].nama] as const)} onUbah={(k) => (setE(k), catat(k, suhu, ph))} />
      <figure>
        <svg viewBox="0 0 320 178" role="img" aria-label={`${x.nama} pada ${suhu} derajat dan pH ${tulis(ph)} bekerja ${tulis(kerja, 0)} persen dari kerja terbaiknya`}>
          <line className="kisi" x1="24" x2="308" y1="148" y2="148" />
          {SEMUA_ENZIM.filter((k) => k !== e).map((k) => (
            <path key={k} className="tujuan" d={jalur((u) => [X(u * 12), Y(aktivitas(k, suhu, u * 12))])} />
          ))}
          <path d={jalur((u) => [X(u * 12), Y(aktivitas(e, suhu, u * 12))], 90)} />
          {SEMUA_ENZIM.map((k) => (
            <text key={k} x={X(ENZIM[k].ph) + { amilase: 10, pepsin: 0, tripsin: -6 }[k]} y={Math.max(16, Y(aktivitas(k, suhu, ENZIM[k].ph)) - 12)} textAnchor={({ amilase: 'end', pepsin: 'middle', tripsin: 'start' } as const)[k]} className={k === e ? 'kini' : ''}>
              {ENZIM[k].nama}
            </text>
          ))}
          <circle cx={X(ph)} cy={Y(kerja)} r="7" />
          {[0, 2, 4, 6, 8, 10, 12].map((p) => (
            <text key={p} x={X(p)} y="168" textAnchor="middle">
              {p}
            </text>
          ))}
        </svg>
        <figcaption>pH, dari asam ke basa</figcaption>
      </figure>
      <label className="m-titik">
        <span>Suhu {suhu} °C</span>
        <input type="range" min={0} max={70} value={suhu} onChange={(k) => (setSuhu(k.target.valueAsNumber), catat(e, k.target.valueAsNumber, ph))} />
      </label>
      <label className="m-titik">
        <span>pH {tulis(ph)}</span>
        <input type="range" min={0} max={12} step={0.2} value={ph} onChange={(k) => (setPh(k.target.valueAsNumber), catat(e, suhu, k.target.valueAsNumber))} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} {x.nama} bekerja {tulis(kerja, 0)}%
        </strong>
        {pas ? `Cocok dengan keadaan di ${x.tempat}. ${beres.length === 3 ? 'Ketiga enzim sudah kamu temukan.' : `${beres.length} dari 3 enzim ditemukan.`}` : saran}
      </p>
      <small>Bentuk kurvanya skema. Letak puncaknya mengikuti enzim manusia.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Detektif penghambat
const TABUNG: { nama: string; hambat: Exclude<Hambat, 'tanpa'>; sebab: string }[] = [
  { nama: 'Tabung A', hambat: 'saing', sebab: 'Lajunya mengejar garis putus-putus saat substratnya banyak. Pesaingnya kalah jumlah.' },
  { nama: 'Tabung B', hambat: 'alosterik', sebab: 'Lajunya mentok jauh di bawah garis putus-putus, sebanyak apa pun substratnya.' },
]
const KADAR = [5, 20, 60, 120, 200] as const
function Detektif() {
  const [ke, setKe] = useState(0)
  const [uji, setUji] = useState<number[]>([])
  const [jawab, setJawab] = useState<Hambat | ''>('')
  const x = TABUNG[ke]
  const X = (s: number) => 24 + (s / 210) * 284
  const Y = (v: number) => 148 - v * 1.25
  const cukup = uji.length >= 3
  const tepat = jawab === x.hambat
  const akhir = uji.at(-1)
  return (
    <div className="m-grafik">
      <p className="m-ket">
        {x.nama}, {ke + 1} dari {TABUNG.length}
      </p>
      <figure>
        <svg viewBox="0 0 320 178" role="img" aria-label={uji.length ? `Hasil: ${uji.map((s) => `substrat ${s}, laju ${tulis(lajuEnzim(s, x.hambat), 0)} persen`).join('; ')}. Tanpa penghambat, laju mendekati 100 persen.` : 'Grafik laju enzim, belum ada pengukuran'}>
          <line className="kisi" x1="24" x2="308" y1="148" y2="148" />
          <line className="kisi" x1="24" x2="24" y1="14" y2="148" />
          <path className="tujuan" d={jalur((u) => [X(u * 210), Y(lajuEnzim(u * 210))])} />
          {tepat && <path d={jalur((u) => [X(u * 210), Y(lajuEnzim(u * 210, x.hambat))])} />}
          {uji.map((s) => (
            <circle key={s} cx={X(s)} cy={Y(lajuEnzim(s, x.hambat))} r="7" />
          ))}
          <text x="306" y="16" textAnchor="end">
            tanpa penghambat
          </text>
          <text x="306" y="168" textAnchor="end">
            kadar substrat
          </text>
          <text x="30" y="24">
            laju
          </text>
        </svg>
      </figure>
      <Pilihan label="Tambahkan substrat" nilai={String(akhir ?? '')} isi={KADAR.map((s) => [String(s), String(s)] as const)} onUbah={(s) => setUji([...uji.filter((k) => k !== Number(s)), Number(s)])} />
      {cukup && <Pilihan label="Jenis penghambatnya" nilai={jawab} isi={[['saing', 'Kompetitif'], ['alosterik', 'Nonkompetitif']] as readonly (readonly [Hambat | '', string])[]} onUbah={(j) => !tepat && setJawab(j)} />}
      <p className="m-cerita" aria-live="polite">
        {jawab ? (
          <>
            <strong>{tepat ? 'Tepat' : 'Belum tepat'}</strong>
            {tepat ? x.sebab : 'Lihat titik dengan substrat paling banyak. Apakah ia mengejar garis putus-putus?'}
          </>
        ) : akhir === undefined ? (
          'Ukur lajunya pada beberapa kadar substrat, dari yang sedikit sampai yang banyak.'
        ) : (
          <>
            <strong>Laju {tulis(lajuEnzim(akhir, x.hambat), 0)}%</strong>
            {cukup ? 'Sekarang tentukan jenis penghambatnya.' : `Ukur ${3 - uji.length} kadar lagi.`}
          </>
        )}
      </p>
      {tepat && (
        <Tombol jenis={ke ? 'kedua' : undefined} onClick={() => (setKe((ke + 1) % TABUNG.length), setUji([]), setJawab(''))}>
          {ke ? 'Ulangi dari tabung A' : 'Tabung berikutnya'}
        </Tombol>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Panen ATP
function Panen() {
  const [tukar, setTukar] = useState<'baru' | 'lama'>('baru')
  const [ongkos, setOngkos] = useState<'tanpa' | 'ikut'>('tanpa')
  const [nadh, fadh] = tukar === 'baru' ? [2.5, 1.5] : [3, 2]
  const sitosol = ongkos === 'ikut' ? fadh : nadh
  const total = panen(nadh, fadh, sitosol)
  const isi = [['ATP langsung', jumlah('atp')], ['2 NADH sitosol', 2 * sitosol], ['8 NADH mitokondria', 8 * nadh], ['2 FADH₂', 2 * fadh]] as const
  let di = 0
  return (
    <div>
      <Pilihan label="Nilai tukar" nilai={tukar} isi={[['baru', 'NADH 2,5 dan FADH₂ 1,5'], ['lama', 'NADH 3 dan FADH₂ 2']] as const} onUbah={setTukar} />
      <Pilihan label="Ongkos mengoper NADH dari sitosol" nilai={ongkos} isi={[['tanpa', 'Tanpa ongkos'], ['ikut', 'Dengan ongkos']] as const} onUbah={setOngkos} />
      <svg className="m-panen" viewBox="0 0 320 40" role="img" aria-label={`Batang bersusun: ${isi.map(([n, v]) => `${n} ${tulis(v)} ATP`).join(', ')}`}>
        {isi.map(([n, v], i) => {
          const x = di
          di += (v / 38) * 318
          return (
            <g key={n}>
              <rect className={`k${i}`} x={x + 1} y="3" width={Math.max(2, (v / 38) * 318 - 2)} height="34" rx="6" />
              <text x={x + (v / 76) * 318} y="25">
                {tulis(v)}
              </text>
            </g>
          )
        })}
      </svg>
      <Hitungan isi={isi.map(([n, v]) => [n, tulis(v)])} />
      <p className="m-cerita" aria-live="polite">
        <strong>{total} ATP dari satu glukosa</strong>
        {tukar === 'baru' ? 'Ini hitungan yang dipakai sekarang.' : 'Ini hitungan di buku lama.'} Sekitar {tulis(efisiensi(total) * 100, 0)}% energi glukosa tersimpan di ATP, dan sisanya menjadi panas.
      </p>
      <small>Persennya dihitung pada keadaan baku. Di dalam sel nilainya bisa berbeda.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Berapa glukosa
function Boros() {
  const [atp, setAtp] = useState(32)
  const [a, f] = [butuhGlukosa(atp, 'aerob'), butuhGlukosa(atp, 'fermentasi')]
  const butir = (n: number, y: number) => Array.from({ length: n }, (_, i) => <circle key={y * 1000 + i} cx={10 + (i % 20) * 15.8} cy={y + Math.floor(i / 20) * 15} r="5.6" />)
  return (
    <div>
      <label className="m-titik">
        <span>Butuh {atp} ATP</span>
        <input type="range" min={32} max={256} step={32} value={atp} onChange={(e) => setAtp(e.target.valueAsNumber)} />
      </label>
      <p className="m-ket">Respirasi aerob: {a} glukosa</p>
      <svg className="m-elektron m-butir" viewBox="0 0 320 20" role="img" aria-label={`${a} glukosa`}>
        {butir(a, 10)}
      </svg>
      <p className="m-ket">Fermentasi: {f} glukosa</p>
      <svg className="m-elektron m-butir" viewBox="0 0 320 110" role="img" aria-label={`${f} glukosa`}>
        {butir(f, 10)}
      </svg>
      <p className="m-cerita" aria-live="polite">
        <strong>Fermentasi memakai {f / a} kali lebih banyak</strong>
        {atp < 128 ? 'Untuk pekerjaan singkat, borosnya belum terasa. Coba naikkan kebutuhannya.' : 'Untuk pekerjaan yang lama, simpanan gula cepat habis. Itu sebabnya kamu tidak bisa lari cepat sejauh maraton.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Spektrum
const WARNA = [[400, 'ungu'], [440, 'biru'], [490, 'biru kehijauan'], [510, 'hijau'], [570, 'kuning'], [595, 'jingga'], [620, 'merah'], [701, '']] as const
const warna = (nm: number) => WARNA.findLast(([n]) => n <= nm)![1]
const PIGMEN = [['a', 'Klorofil a'], ['b', 'Klorofil b'], ['karotenoid', 'Karotenoid']] as const
function Spektrum() {
  const [nm, setNm] = useState(530)
  const X = (n: number) => 14 + ((n - 400) / 300) * 294
  const Y = (v: number) => 128 - v * 106
  const kuat = PIGMEN.map(([id, n]) => [n, serapan(id, nm)] as const).filter(([, v]) => v > 0.3)
  const daun = serapanDaun(nm)
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 196" role="img" aria-label={`Pada ${nm} nanometer, ${PIGMEN.map(([id, n]) => `${n} menyerap ${tulis(serapan(id, nm) * 100, 0)} persen`).join(', ')}`}>
          <defs>
            <linearGradient id="pelangi">
              {[['0', '#7a3fd0'], ['.13', '#2f5df0'], ['.3', '#22a7c9'], ['.42', '#35ab4f'], ['.57', '#e8d23a'], ['.68', '#f08a2c'], ['.8', '#e2412f'], ['1', '#a3201f']].map(([o, w]) => (
                <stop key={o} offset={o} stopColor={w} />
              ))}
            </linearGradient>
          </defs>
          {PIGMEN.map(([id]) => (
            <path key={id} className={`p-${id}`} d={jalur((u) => [X(400 + u * 300), Y(serapan(id, 400 + u * 300))], 110)} />
          ))}
          <text x={X(664)} y={Y(0.78) - 8} textAnchor="middle">
            klorofil a
          </text>
          <text x={X(647) - 22} y={Y(0.36) + 2} textAnchor="end">
            klorofil b
          </text>
          <text x={X(508)} y={Y(0.62)}>
            karotenoid
          </text>
          <path className="tujuan" d={`M${X(nm)} 10V150`} />
          <rect x="14" y="134" width="294" height="16" rx="5" fill="url(#pelangi)" />
          {/* Bakteri yang mencari oksigen berkumpul di tempat daunnya paling giat, seperti percobaan Engelmann. */}
          {Array.from({ length: 42 }, (_, i) => {
            const n = 405 + i * 7
            return Array.from({ length: Math.round(serapanDaun(n) * 4) }, (_, k) => <circle key={`${i}-${k}`} className="bakteri" cx={X(n) + (k % 2) * 2} cy={158 + k * 7} r="2.6" />)
          })}
        </svg>
        <figcaption>Titik di bawah pita warna: bakteri yang berkumpul mencari oksigen</figcaption>
      </figure>
      <label className="m-titik">
        <span>{nm} nanometer</span>
        <input type="range" min={400} max={700} step={5} value={nm} aria-valuetext={`${nm} nanometer, ${warna(nm)}`} onChange={(e) => setNm(e.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          Cahaya {warna(nm)}: {daun > 0.55 ? 'banyak terpakai' : daun > 0.25 ? 'sebagian terpakai' : 'hampir tidak terpakai'}
        </strong>
        {kuat.length ? `Yang bekerja: ${kuat.map(([n]) => n.toLowerCase()).join(' dan ')}.` : 'Tidak ada pigmen yang kuat menyerap warna ini, jadi sebagian besar dipantulkan ke matamu.'}
      </p>
      <small>Bentuk kurvanya skema, dengan puncak klorofil di letak yang sebenarnya. Percobaan bakteri ini dilakukan Engelmann pada tahun 1882.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Faktor pembatas
const FAKTOR: Record<Pembatas, string> = { cahaya: 'Cahaya', co2: 'CO₂', suhu: 'Suhu' }
function Faktor() {
  const [c, setC] = useState(30)
  const [k, setK] = useState(0.04)
  const [s, setS] = useState(24)
  const { laju, batas } = fotosintesis(c, k, s)
  // Batas tiap faktor: lajunya kalau dua faktor lain berlimpah.
  const mampu: [Pembatas, number][] = [['cahaya', fotosintesis(c, 1, 30).laju], ['co2', fotosintesis(100, k, 30).laju], ['suhu', fotosintesis(100, 1, s).laju]]
  const pas = laju > 99
  const saran = { cahaya: 'Tambah cahayanya. Menambah yang lain belum ada gunanya.', co2: 'Tambah CO₂-nya. Lampu yang lebih terang tidak menolong.', suhu: s < 30 ? 'Terlalu dingin untuk enzimnya. Naikkan suhunya.' : 'Terlalu panas untuk enzimnya. Turunkan suhunya.' }[batas]
  return (
    <div className="m-grafik">
      <figure>
        <svg className="m-faktor" viewBox="0 0 320 124" role="img" aria-label={`Yang dimungkinkan tiap faktor: ${mampu.map(([n, v]) => `${FAKTOR[n]} ${tulis(v, 0)} persen`).join(', ')}. Laju nyatanya ${tulis(laju, 0)} persen.`}>
          {mampu.map(([n, v], i) => (
            <g key={n}>
              <rect className="alas" x="64" y={8 + i * 38} width="248" height="26" rx="8" />
              <rect className={!pas && n === batas ? 'kini' : ''} x="64" y={8 + i * 38} width={Math.max(8, v * 2.48)} height="26" rx="8" />
              <text x="56" y={26 + i * 38} textAnchor="end" className={!pas && n === batas ? 'kini' : ''}>
                {FAKTOR[n]}
              </text>
            </g>
          ))}
          <path className="tujuan" d={`M${64 + laju * 2.48} 2V118`} />
        </svg>
        <figcaption>Batang terpendek menentukan lajunya</figcaption>
      </figure>
      <label className="m-titik">
        <span>Cahaya {c}%</span>
        <input type="range" min={0} max={100} step={5} value={c} onChange={(e) => setC(e.target.valueAsNumber)} />
      </label>
      <label className="m-titik">
        <span>CO₂ {tulis(k, 2)}%</span>
        <input type="range" min={0} max={0.1} step={0.01} value={k} onChange={(e) => setK(e.target.valueAsNumber)} />
      </label>
      <label className="m-titik">
        <span>Suhu {s} °C</span>
        <input type="range" min={5} max={50} value={s} onChange={(e) => setS(e.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} {pas ? 'Laju 100%, tidak ada yang kurang' : `Laju ${tulis(laju, 0)}%, dibatasi ${batas === 'co2' ? 'CO₂' : FAKTOR[batas].toLowerCase()}`}
        </strong>
        {pas ? 'Rumah kaca memakai cara ini: lampu, CO₂ tambahan, dan suhu yang dijaga.' : saran}
      </p>
      <small>Angkanya contoh. Udara luar mengandung sekitar 0,04% CO₂.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Titik kompensasi
function Kompensasi() {
  const [c, setC] = useState(0)
  const bersih = oksigenBersih(c)
  const X = (v: number) => 24 + v * 2.84
  const Y = (v: number) => 128 - v * 1.2
  const pas = Math.abs(bersih) < 0.5
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 178" role="img" aria-label={`Pada cahaya ${c} persen, oksigen bersihnya ${tulis(bersih, 0)}`}>
          <line className="kisi" x1="24" x2="308" y1={Y(0)} y2={Y(0)} />
          <line className="kisi" x1="24" x2="24" y1="14" y2="146" />
          <path d={jalur((u) => [X(u * 100), Y(oksigenBersih(u * 100))], 50)} />
          <circle cx={X(c)} cy={Y(bersih)} r="7" />
          <text x="30" y="24">
            O₂ keluar dari daun
          </text>
          <text x="60" y="146">
            O₂ masuk ke daun
          </text>
          <text x="306" y="168" textAnchor="end">
            cahaya
          </text>
        </svg>
      </figure>
      <label className="m-titik">
        <span>Cahaya {c}%</span>
        <input type="range" min={0} max={100} value={c} onChange={(e) => setC(e.target.valueAsNumber)} />
      </label>
      <Hitungan isi={[['O₂ dari fotosintesis', tulis(bersih + RESPIRASI_DAUN, 0)], ['O₂ untuk respirasi', RESPIRASI_DAUN], ['O₂ bersih', tulis(bersih, 0)]]} />
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} {pas ? 'Titik kompensasi' : c === 0 ? 'Malam' : bersih < 0 ? 'Masih remang' : c > 80 ? 'Siang terik' : 'Siang'}
        </strong>
        {pas ? 'Oksigen yang dibuat pas dengan yang dipakai. Daunnya hidup, tetapi tidak bisa menabung gula.' : c === 0 ? 'Hanya respirasi yang berjalan, jadi daun mengambil oksigen dari udara.' : bersih < 0 ? 'Fotosintesis sudah mulai, tetapi belum menutup kebutuhan respirasi.' : c > 80 ? 'Cahayanya sudah berlebih. Sekarang faktor lain yang membatasi, jadi garisnya mendatar.' : 'Fotosintesis lebih cepat daripada respirasi. Kelebihan oksigennya keluar, dan gulanya disimpan.'}
      </p>
      <small>Satuannya contoh. Letak titik ini berbeda untuk tiap jenis tumbuhan.</small>
    </div>
  )
}

export const SISIP = { arah: Arah, suhu: Suhu, detektif: Detektif, tempat: Tempat, panen: Panen, boros: Boros, jalur: Jalur, spektrum: Spektrum, faktor: Faktor, kompensasi: Kompensasi }
