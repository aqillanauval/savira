import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faCircleCheck, faJar, faRotateLeft } from '@fortawesome/free-solid-svg-icons'
import { useState } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import type { Atur } from '../jenis.ts'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { kentang, lajuDifusi, lajuPembawa, pompa } from './hitung.ts'

const jalur = (f: (u: number) => readonly [number, number], n = 60) =>
  Array.from({ length: n + 1 }, (_, i) => f(i / n))
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('')

// ---------------------------------------------------------------- Memilah satu per satu
type Kasus<J extends string> = { nama: string; jawab: J; sebab: string; atur?: Atur }
/** Kasus datang satu per satu. Jawaban yang belum tepat boleh dicoba lagi, dan sebabnya baru tampil setelah tepat. */
function Antre<J extends string>({ kasus, pilihan, label, onAtur }: { kasus: readonly Kasus<J>[]; pilihan: readonly (readonly [J, string])[]; label: string } & SisipProps) {
  const [ke, setKe] = useState(0)
  const [jawab, setJawab] = useState<J | ''>('')
  const [sekali, setSekali] = useState(0)
  const [meleset, setMeleset] = useState(false)
  const x = kasus[ke]
  if (!x)
    return (
      <div>
        <p className="m-cerita" aria-live="polite">
          <strong>
            <FontAwesomeIcon icon={faCircleCheck} aria-hidden /> Semua {kasus.length} selesai, {sekali} tepat sekali coba
          </strong>
          {kasus.map((k) => `${k.nama.replace(/\.$/, '')}: ${pilihan.find(([id]) => id === k.jawab)![1].toLowerCase()}`).join('. ')}.
        </p>
        <Tombol jenis="kedua" onClick={() => (setKe(0), setSekali(0), setJawab(''), setMeleset(false))}>
          <FontAwesomeIcon icon={faRotateLeft} aria-hidden /> Ulangi
        </Tombol>
      </div>
    )
  const tepat = jawab === x.jawab
  return (
    <div>
      <p className="m-ket">
        {ke + 1} dari {kasus.length}
      </p>
      <p className="m-cerita">
        <strong>{x.nama}</strong>
      </p>
      <Pilihan
        label={label}
        nilai={jawab}
        isi={pilihan as readonly (readonly [J | '', string])[]}
        onUbah={(j) => {
          if (tepat) return
          setJawab(j)
          if (j !== x.jawab) return setMeleset(true)
          if (!meleset) setSekali(sekali + 1)
          if (x.atur) onAtur(x.atur)
        }}
      />
      <p className="m-cerita" aria-live="polite">
        {jawab ? (
          <>
            <strong>{tepat ? 'Tepat' : 'Belum tepat'}</strong>
            {tepat ? x.sebab : 'Coba lagi. Pikirkan sifat zatnya dan arah geraknya.'}
          </>
        ) : (
          'Pilih jawabanmu.'
        )}
      </p>
      <Tombol onClick={() => (setKe(ke + 1), setJawab(''), setMeleset(false))} disabled={!tepat}>
        {ke + 1 === kasus.length ? 'Lihat hasilnya' : 'Berikutnya'}
      </Tombol>
    </div>
  )
}

const lepas = (uji: string): Atur => ({ t: 1, uji, lepas: Date.now() % 1e6 })
const Pilah = ({ onAtur }: SisipProps) => (
  <Antre
    label="Jalannya"
    pilihan={[['langsung', 'Langsung lewat'], ['protein', 'Butuh protein']]}
    kasus={[
      { nama: 'Oksigen, kecil dan nonpolar', jawab: 'langsung', sebab: 'Oksigen cocok dengan ekor lemak, jadi menyelinap begitu saja.', get atur() { return lepas('O2') } },
      { nama: 'Ion natrium, sangat kecil dan bermuatan', jawab: 'protein', sebab: 'Muatannya membuat ion ini terus dikelilingi air, jadi ditolak lapisan lemak.', get atur() { return lepas('Na') } },
      { nama: 'Glukosa, besar dan larut dalam air', jawab: 'protein', sebab: 'Glukosa terlalu besar dan terlalu suka air untuk menembus lemak.', get atur() { return lepas('glukosa') } },
      { nama: 'Vitamin D, besar dan larut dalam lemak', jawab: 'langsung', sebab: 'Ukurannya besar, tetapi vitamin D bisa bercampur dengan ekor lemak.' },
      { nama: 'Asam amino, larut dalam air', jawab: 'protein', sebab: 'Asam amino tertahan di sisi kepala, jadi butuh protein pembawa.' },
      { nama: 'Karbon dioksida, kecil dan nonpolar', jawab: 'langsung', sebab: 'Karbon dioksida keluar dari selmu dengan cara ini setiap saat.' },
    ]}
    onAtur={onAtur}
  />
)

const Jalur = ({ onAtur }: SisipProps) => (
  <Antre
    label="Jalurnya"
    pilihan={[['difusi', 'Difusi sederhana'], ['fasilitas', 'Difusi terfasilitasi'], ['osmosis', 'Osmosis'], ['aktif', 'Transpor aktif'], ['endo', 'Endositosis'], ['ekso', 'Eksositosis']]}
    kasus={[
      { nama: 'Akar menyerap mineral dari tanah yang kadar mineralnya lebih sedikit daripada di dalam akar', jawab: 'aktif', sebab: 'Mineralnya bergerak dari encer ke pekat, jadi butuh energi.' },
      { nama: 'Sel pankreas melepas insulin ke darah', jawab: 'ekso', sebab: 'Insulin berupa protein yang besar, jadi dikirim di dalam vesikel.', atur: { cara: 'eksositosis', t: 3 } },
      { nama: 'Oksigen dari paru-paru masuk ke darah', jawab: 'difusi', sebab: 'Oksigen menembus lapisan lemak, dari pekat ke encer.' },
      { nama: 'Bayam layu segar lagi setelah direndam air', jawab: 'osmosis', sebab: 'Air masuk ke sel yang lebih pekat, dan turgornya kembali.' },
      { nama: 'Amoeba menelan alga kecil', jawab: 'endo', sebab: 'Alga dibungkus membran menjadi vesikel. Ini fagositosis.', atur: { cara: 'fagositosis', t: 3 } },
      { nama: 'Glukosa masuk ke sel darah merah dari plasma yang lebih pekat', jawab: 'fasilitas', sebab: 'Glukosa turun dari pekat ke encer lewat protein GLUT1.' },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Laju difusi
function Laju() {
  const [luas, setLuas] = useState(1)
  const [tebal, setTebal] = useState(1)
  const [beda, setBeda] = useState(1)
  const laju = lajuDifusi(beda, luas, tebal)
  const pas = Math.abs(laju - 8) < 0.01
  const [h, w] = [luas * 30 + 6, tebal * 22]
  const kiri = 150 - w / 2
  const garis = Math.max(1, Math.round(laju))
  return (
    <div>
      <svg className="m-difusi" viewBox="0 0 320 150" role="img" aria-label={`Membran seluas ${tulis(luas)} kali dan setebal ${tulis(tebal)} kali. Lajunya ${tulis(laju)} kali semula.`}>
        {Array.from({ length: Math.round(beda * 12) }, (_, i) => (
          <circle key={i} cx={kiri - 14 - (i % 6) * 17 - (Math.floor(i / 6) % 2) * 6} cy={75 - 45 + Math.floor(i / 6) * 28} r="5.5" />
        ))}
        <rect x={kiri} y={75 - h / 2} width={w} height={h} rx="7" />
        {Array.from({ length: garis }, (_, i) => {
          const y = 75 + (i - (garis - 1) / 2) * Math.min(20, 126 / garis)
          return <path key={i} d={`M${kiri + w + 8} ${y}h54m-9 -6l9 6l-9 6`} />
        })}
      </svg>
      <label className="m-titik">
        <span>Luas {tulis(luas)} kali</span>
        <input type="range" min={1} max={4} step={0.5} value={luas} onChange={(e) => setLuas(e.target.valueAsNumber)} />
      </label>
      <label className="m-titik">
        <span>Tebal {tulis(tebal)} kali</span>
        <input type="range" min={0.5} max={2} step={0.5} value={tebal} onChange={(e) => setTebal(e.target.valueAsNumber)} />
      </label>
      <label className="m-titik">
        <span>Beda konsentrasi {tulis(beda)} kali</span>
        <input type="range" min={0.5} max={2} step={0.5} value={beda} onChange={(e) => setBeda(e.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} Laju {tulis(laju, 2)} kali semula
        </strong>
        {pas ? 'Pas 8 kali. Paru-paru memakai cara yang sama: permukaannya sangat luas dan dindingnya sangat tipis.' : laju < 8 ? 'Belum 8 kali. Luas dan beda konsentrasi menaikkan lajunya, sedangkan tebal menurunkannya.' : 'Lebih dari 8 kali. Kurangi salah satunya.'}
      </p>
      <small>Ada beberapa cara mencapai 8 kali. Coba temukan lebih dari satu.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Pembawa yang jenuh
function Jenuh() {
  const [c, setC] = useState(4)
  const X = (k: number) => 30 + (k / 40) * 276
  const Y = (v: number) => 150 - v * 1.3
  const bawa = lajuPembawa(c)
  const sibuk = Math.round((bawa / 100) * 12)
  const langsung = c * 2.2
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 178" role="img" aria-label={`Pada konsentrasi ${c}, laju lewat pembawa ${tulis(bawa, 0)} persen dari laju tertingginya, dan ${sibuk} dari 12 pembawa sibuk`}>
          <line className="kisi" x1="30" x2="306" y1="150" y2="150" />
          <line className="kisi" x1="30" x2="30" y1="14" y2="150" />
          <path className="tujuan" d={jalur((u) => [X(u * 40), Y(u * 88)])} />
          <path d={jalur((u) => [X(u * 40), Y(lajuPembawa(u * 40))])} />
          <circle cx={X(c)} cy={Y(langsung)} r="7" />
          <circle cx={X(c)} cy={Y(bawa)} r="7" />
          <text x="112" y="34">
            Lewat pembawa
          </text>
          <text x="196" y="112">
            Menembus lemak
          </text>
          <text x="306" y="170" textAnchor="end">
            konsentrasi di luar sel
          </text>
        </svg>
      </figure>
      <svg className="m-elektron" viewBox="0 0 320 34" role="img" aria-label={`${sibuk} dari 12 pembawa sibuk`}>
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} className={i < sibuk ? '' : 'pakai'}>
            <rect x={i * 26 + 5} y="5" width="20" height="24" rx="8" />
            {i < sibuk && <circle cx={i * 26 + 15} cy="17" r="6" />}
          </g>
        ))}
      </svg>
      <label className="m-titik">
        <span>Konsentrasi {c}</span>
        <input type="range" min={0} max={40} value={c} onChange={(e) => setC(e.target.valueAsNumber)} />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>{sibuk} dari 12 pembawa sibuk</strong>
        {c === 0 ? 'Tidak ada glukosa, jadi tidak ada yang dibawa.' : sibuk < 7 ? 'Masih banyak pembawa kosong. Menambah glukosa langsung menaikkan lajunya.' : sibuk < 11 ? 'Pembawanya mulai penuh. Kenaikan lajunya makin kecil.' : 'Hampir semuanya sibuk. Menambah glukosa hanya memanjangkan antrean.'}
      </p>
      <small>Angkanya contoh, dipilih supaya bentuk grafiknya terlihat. Keadaan penuh ini disebut jenuh.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Percobaan kentang
const LARUTAN = [0, 0.2, 0.4, 0.6, 0.8, 1] as const
function Kentang() {
  const [uji, setUji] = useState<number[]>([])
  const [tebak, setTebak] = useState(0.5)
  const [cek, setCek] = useState(false)
  const akhir = uji.at(-1)
  const cukup = uji.length >= 4
  const X = (m: number) => 36 + m * 268
  const Y = (p: number) => 84 - p * 3.2
  const beda = Math.abs(tebak - 0.3)
  const massa = akhir === undefined ? 0 : kentang(akhir)
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 172" role="img" aria-label={uji.length ? `Hasil: ${uji.toSorted((a, b) => a - b).map((m) => `${tulis(m)} molar, massa ${tulis(kentang(m))} persen`).join('; ')}` : 'Grafik perubahan massa kentang, masih kosong'}>
          <line className="kisi" x1="36" x2="306" y1={Y(0)} y2={Y(0)} />
          <line className="kisi" x1="36" x2="36" y1="12" y2="146" />
          <text x="30" y={Y(0) + 5} textAnchor="end">
            0
          </text>
          <text x="42" y="20">
            massa naik
          </text>
          <text x="42" y="144">
            massa turun
          </text>
          {LARUTAN.map((m) => (
            <text key={m} x={X(m)} y="166" textAnchor="middle" className={m === akhir ? 'kini' : ''}>
              {tulis(m)}
            </text>
          ))}
          {cukup && <path d={jalur((u) => [X(u), Y(kentang(u))])} />}
          {cukup && <path className="tujuan" d={`M${X(tebak)} 12V146`} />}
          {uji.map((m) => (
            <circle key={m} cx={X(m)} cy={Y(kentang(m))} r="7" />
          ))}
        </svg>
        <figcaption>Kadar gula, dalam mol tiap liter</figcaption>
      </figure>
      <Pilihan label="Rendam di larutan gula" nilai={String(akhir ?? '')} isi={LARUTAN.map((m) => [String(m), `${tulis(m)} M`] as const)} onUbah={(m) => (setUji([...uji.filter((k) => k !== Number(m)), Number(m)]), setCek(false))} />
      {cukup && (
        <>
          <label className="m-titik">
            <span>Titik seimbang {tulis(tebak, 2)} M</span>
            <input type="range" min={0} max={1} step={0.05} value={tebak} aria-valuetext={`${tulis(tebak, 2)} molar`} onChange={(e) => (setTebak(e.target.valueAsNumber), setCek(false))} />
          </label>
          <Tombol onClick={() => setCek(true)} disabled={cek}>
            <FontAwesomeIcon icon={faCheck} aria-hidden /> Cocokkan
          </Tombol>
        </>
      )}
      <p className="m-cerita" aria-live="polite">
        {cek ? (
          <>
            <strong>{beda < 0.03 ? 'Tepat, sekitar 0,3 M' : beda < 0.11 ? 'Hampir. Cari tempat garisnya memotong nol' : 'Belum tepat'}</strong>
            {beda < 0.03 ? 'Di titik ini air yang masuk dan keluar sama banyak, jadi larutannya isotonik dengan sel kentang.' : 'Titik seimbang berarti massanya tidak berubah. Lihat di mana garisnya menyentuh angka 0.'}
          </>
        ) : akhir === undefined ? (
          <>
            <FontAwesomeIcon icon={faJar} aria-hidden /> Pilih kadar gulanya untuk merendam sepotong kentang. Tebak dulu: massanya naik atau turun?
          </>
        ) : (
          <>
            <strong>
              Massa {massa > 0 ? 'naik' : 'turun'} {tulis(Math.abs(massa))}%
            </strong>
            {massa > 0 ? 'Air masuk ke sel kentang. Kentangnya jadi keras dan kaku.' : 'Air keluar dari sel kentang. Kentangnya jadi lembek.'} {cukup ? 'Sekarang taksir larutan yang isotonik.' : `Coba ${4 - uji.length} larutan lagi.`}
          </>
        )}
      </p>
      <small>Data contoh. Hasil di kelasmu bisa berbeda, tergantung kentangnya.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Adu potensial air
const bar = (x: number) => `${tulis(x)} bar`
function Potensial() {
  const [sel, setSel] = useState([{ s: -8, p: 5 }, { s: -6, p: 2 }])
  const [tebak, setTebak] = useState<'kanan' | 'tetap' | 'kiri' | ''>('')
  const psi = sel.map((x) => x.s + x.p)
  const nyata = psi[0] > psi[1] ? 'kanan' : psi[0] < psi[1] ? 'kiri' : 'tetap'
  const ubah = (i: number, isi: Partial<{ s: number; p: number }>) => {
    setTebak('')
    setSel(sel.map((x, k) => (k === i ? { s: isi.s ?? x.s, p: Math.min(isi.p ?? x.p, -(isi.s ?? x.s)) } : x)))
  }
  const teks = { kanan: 'Dari A ke B', kiri: 'Dari B ke A', tetap: 'Seimbang' }
  return (
    <div>
      <svg className="m-potensial" viewBox="0 0 320 128" role="img" aria-label={tebak ? `Potensial air sel A ${bar(psi[0])}, sel B ${bar(psi[1])}` : 'Dua sel bertetangga, A dan B'}>
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x={8 + i * 156} y="8" width="148" height="92" rx="16" />
            <text x={82 + i * 156} y="46">
              Sel {'AB'[i]}
            </text>
            <text x={82 + i * 156} y="74" className="angka">
              {tebak ? bar(psi[i]) : 'Ψ = ?'}
            </text>
          </g>
        ))}
        {tebak && nyata !== 'tetap' && <path d="M118 116h84m-13 -9l13 9l-13 9" transform={nyata === 'kiri' ? 'rotate(180 160 116)' : undefined} />}
        {tebak && nyata === 'tetap' && <path d="M118 116h84" />}
      </svg>
      <div className="m-dua-hitung">
        {[0, 1].map((i) => (
          <fieldset key={i} className="m-sel">
            <legend>Sel {'AB'[i]}</legend>
            <label className="m-titik">
              <span>Zat terlarut {bar(sel[i].s)}</span>
              <input type="range" min={-10} max={-2} value={sel[i].s} onChange={(e) => ubah(i, { s: e.target.valueAsNumber })} />
            </label>
            <label className="m-titik">
              <span>Tekanan {bar(sel[i].p)}</span>
              <input type="range" min={0} max={8} value={sel[i].p} onChange={(e) => ubah(i, { p: e.target.valueAsNumber })} />
            </label>
          </fieldset>
        ))}
      </div>
      <p className="m-ket">Ke mana air bergerak?</p>
      <Pilihan label="Tebakan arah air" nilai={tebak} isi={(['kanan', 'tetap', 'kiri'] as const).map((k) => [k, teks[k]] as const)} onUbah={(k: 'kanan' | 'tetap' | 'kiri' | '') => setTebak(k)} />
      <p className="m-cerita" aria-live="polite">
        {tebak ? (
          <>
            <strong>{tebak === nyata ? 'Tepat' : `Belum tepat. ${teks[nyata]}`}</strong>
            {nyata === 'tetap' ? 'Kedua potensialnya sama, jadi tidak ada perpindahan bersih.' : `Air bergerak dari ${bar(Math.max(...psi))} ke ${bar(Math.min(...psi))}, dari potensial tinggi ke rendah.`}
          </>
        ) : (
          'Jumlahkan potensial zat terlarut dan tekanan di tiap sel, lalu bandingkan.'
        )}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Menghitung putaran pompa
function Putaran() {
  const [n, setN] = useState(20)
  const h = pompa(n)
  const pas = h.natrium === 600
  return (
    <div>
      <label className="m-titik">
        <span>Berputar {n} kali</span>
        <input type="range" min={0} max={250} step={10} value={n} onChange={(e) => setN(e.target.valueAsNumber)} />
      </label>
      <Hitungan isi={[['ATP terpakai', h.atp], ['Na⁺ keluar', h.natrium], ['K⁺ masuk', h.kalium], ['Muatan positif yang hilang dari sel', h.muatan]]} />
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} {pas ? 'Tepat, 200 putaran' : 'Tantangan: keluarkan tepat 600 Na⁺'}
        </strong>
        {pas ? '600 : 3 = 200 putaran, jadi butuh 200 ATP. Sambil jalan, 400 K⁺ ikut masuk.' : h.natrium < 600 ? 'Tambah putarannya. Sebelum menggeser, hitung dulu berapa yang dibutuhkan.' : 'Terlalu banyak. Kurangi putarannya.'}
      </p>
    </div>
  )
}

export const SISIP = { pilah: Pilah, laju: Laju, jenuh: Jenuh, kentang: Kentang, potensial: Potensial, putaran: Putaran, jalur: Jalur }
