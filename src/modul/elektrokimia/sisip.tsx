import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { useState, type ReactNode } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { F, LOGAM, eSel, elektrolisis, elektronSetara, pasangan, tetap, volt, type Anion, type Kation, type Logam } from './hitung.ts'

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
const tanda = (x: number) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : '0')
/** Bola elektron kecil bertanda minus. */
const Elektron = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle className="titik" cx={x} cy={y} r="6.5" />
    <line className="tanda" x1={x - 3} x2={x + 3} y1={y} y2={y} />
  </>
)

// ================================================================ Antrean kasus
const Pelaku = ({ onAtur }: SisipProps) => (
  <Antre
    label="Peran zatnya"
    bantuan="Coba lagi. Bandingkan muatannya sebelum dan sesudah. Yang melepas elektron disebut reduktor."
    pilihan={[['oks', 'Oksidator'], ['red', 'Reduktor'], ['diam', 'Tidak berubah']]}
    kasus={[
      { nama: 'Zn di reaksi Zn + Cu²⁺ → Zn²⁺ + Cu', jawab: 'red', sebab: 'Muatannya naik dari 0 ke +2, jadi ia melepas elektron untuk ion tembaga.', atur: { logam: 'Zn', larutan: 'Cu', t: 1 } },
      { nama: 'Cu²⁺ di reaksi yang sama', jawab: 'oks', sebab: 'Ia mengambil dua elektron dari seng, jadi sengnya teroksidasi.', atur: { logam: 'Zn', larutan: 'Cu', t: 1.3 } },
      { nama: 'SO₄²⁻ di larutan itu', jawab: 'diam', sebab: 'Muatannya tetap 2− dari awal sampai akhir. Ia hanya ion penonton.', atur: { logam: 'Zn', larutan: 'Cu', t: 3 } },
      { nama: 'Ag⁺ di reaksi Cu + 2Ag⁺ → Cu²⁺ + 2Ag', jawab: 'oks', sebab: 'Tiap ion perak menerima satu elektron dan menjadi atom perak.', atur: { logam: 'Cu', larutan: 'Ag', t: 1.1 } },
      { nama: 'C di reaksi 2Fe₂O₃ + 3C → 4Fe + 3CO₂', jawab: 'red', sebab: 'Bilangan oksidasinya naik dari 0 ke +4. Begitulah bijih besi diolah.' },
      { nama: 'Cl₂ di reaksi Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂', jawab: 'oks', sebab: 'Bilangan oksidasinya turun dari 0 ke −1.' },
    ]}
    onAtur={onAtur}
  />
)
const Lewat = ({ onAtur }: SisipProps) => (
  <Antre
    label="Jalannya"
    bantuan="Coba lagi. Di logam yang bergerak elektron. Di dalam cairan yang bergerak ion."
    pilihan={[['kabel', 'Kabel'], ['jembatan', 'Jembatan garam'], ['tidak', 'Bukan keduanya']]}
    kasus={[
      { nama: 'Elektron dari seng ke tembaga', jawab: 'kabel', sebab: 'Logam kabelnya mengalirkan elektron, dan di tengah jalan ia menyalakan lampu.', atur: { jembatan: true, saklar: true, t: 0.4 } },
      { nama: 'Ion NO₃⁻ yang menuju gelas seng', jawab: 'jembatan', sebab: 'Di gelas seng ion positifnya bertambah, jadi perlu ion negatif untuk menetralkannya.', atur: { jembatan: true, saklar: true, t: 0.8 } },
      { nama: 'Ion K⁺ yang menuju gelas tembaga', jawab: 'jembatan', sebab: 'Ion Cu²⁺ di sana berkurang, dan K⁺ menggantikannya.', atur: { jembatan: true, saklar: true, t: 1.2 } },
      { nama: 'Atom tembaga yang baru terbentuk', jawab: 'tidak', sebab: 'Atomnya langsung menempel di katode, jadi tidak ke mana-mana.', atur: { jembatan: true, saklar: true, t: 2 } },
      { nama: 'Elektron yang berenang di dalam larutan', jawab: 'tidak', sebab: 'Itu tidak terjadi. Di dalam larutan, muatan hanya dibawa oleh ion.' },
      { nama: 'Arus listrik dari tembaga ke seng', jawab: 'kabel', sebab: 'Arah arus adalah kebalikan arah elektron, tetapi jalannya sama.', atur: { jembatan: true, saklar: true, t: 0.4 } },
    ]}
    onAtur={onAtur}
  />
)
const Ramal = ({ onAtur }: SisipProps) => (
  <Antre
    label="Hasilnya"
    bantuan="Coba lagi. Logam yang dicelupkan harus lebih di kiri di deret Volta daripada ion di larutannya."
    pilihan={[['ya', 'Bereaksi'], ['tidak', 'Tidak bereaksi']]}
    kasus={[
      { nama: 'Paku besi di larutan CuSO₄', jawab: 'ya', sebab: 'Besi di kiri tembaga. Pakunya terlapisi tembaga merah.', atur: { a: 'Fe', b: 'Cu' } },
      { nama: 'Kawat tembaga di larutan FeSO₄', jawab: 'tidak', sebab: 'Tembaga di kanan besi, jadi ia tidak mau memberikan elektronnya.', atur: { a: 'Cu', b: 'Fe' } },
      { nama: 'Kawat tembaga di larutan AgNO₃', jawab: 'ya', sebab: 'Tembaga di kiri perak. Kristal perak tumbuh di kawatnya.', atur: { a: 'Cu', b: 'Ag' } },
      { nama: 'Pita magnesium di asam klorida encer', jawab: 'ya', sebab: 'Magnesium jauh di kiri hidrogen, jadi gelembung H₂ muncul deras.', atur: { a: 'Mg', b: 'H' } },
      { nama: 'Cincin perak di asam klorida encer', jawab: 'tidak', sebab: 'Perak di kanan hidrogen, jadi ion H⁺ tidak bisa mengambil elektronnya.', atur: { a: 'Ag', b: 'H' } },
      { nama: 'Lempeng seng di larutan MgSO₄', jawab: 'tidak', sebab: 'Magnesium lebih suka tetap menjadi ion daripada seng.', atur: { a: 'Zn', b: 'Mg' } },
    ]}
    onAtur={onAtur}
  />
)
const Alat = ({ onAtur }: SisipProps) => (
  <Antre
    label="Baterainya"
    bantuan="Coba lagi. Perhatikan apakah alatnya sering diisi ulang, harus ringan, atau butuh arus besar."
    pilihan={[['kering', 'Baterai kering'], ['aki', 'Aki'], ['litium', 'Ion litium'], ['bahan', 'Sel bahan bakar']]}
    kasus={[
      { nama: 'Jam dinding yang arusnya sangat kecil', jawab: 'kering', sebab: 'Murah, sekali pakai, dan cukup untuk berbulan-bulan.', atur: { lihat: 'kering', t: 1 } },
      { nama: 'Memutar mesin mobil waktu dinyalakan', jawab: 'aki', sebab: 'Aki bisa memberi arus besar sesaat, lalu diisi lagi oleh mobilnya.', atur: { lihat: 'aki', t: 1 } },
      { nama: 'Ponsel yang diisi tiap malam', jawab: 'litium', sebab: 'Ringan, menyimpan banyak energi, dan bisa diisi berkali-kali.', atur: { lihat: 'litium', t: 4.5 } },
      { nama: 'Bus yang tangkinya diisi hidrogen', jawab: 'bahan', sebab: 'Selama gasnya ada, listriknya terus keluar. Yang dibuang hanya air.', atur: { lihat: 'bahan', t: 2.8 } },
      { nama: 'Senter yang disimpan untuk keadaan darurat', jawab: 'kering', sebab: 'Tidak perlu diisi dulu, dan muatannya tahan lama selama disimpan.', atur: { lihat: 'kering', t: 0 } },
    ]}
    onAtur={onAtur}
  />
)
const Banding = ({ onAtur }: SisipProps) => (
  <Antre
    label="Berlaku untuk"
    bantuan="Coba lagi. Tanyakan: reaksinya berjalan sendiri atau dipaksa sumber listrik?"
    pilihan={[['volta', 'Sel Volta'], ['elektro', 'Elektrolisis'], ['dua', 'Keduanya']]}
    kasus={[
      { nama: 'Energi kimia berubah menjadi energi listrik.', jawab: 'volta', sebab: 'Reaksinya berjalan sendiri dan mendorong elektron.' },
      { nama: 'Reduksi terjadi di katode.', jawab: 'dua', sebab: 'Katode selalu tempat reduksi, apa pun jenis selnya.', atur: { zat: 'tembaga', t: 2 } },
      { nama: 'Anodenya bertanda positif.', jawab: 'elektro', sebab: 'Anodenya disambung ke kutub positif sumber listrik, yang menarik elektron.', atur: { zat: 'garam', t: 1 } },
      { nama: 'Ponsel yang sedang diisi.', jawab: 'elektro', sebab: 'Pengisi daya memaksa reaksinya berjalan mundur.' },
      { nama: 'Muatan dibawa ion di dalam cairannya.', jawab: 'dua', sebab: 'Tanpa ion yang bergerak, tidak ada sel yang bekerja.', atur: { zat: 'sulfat', t: 1 } },
      { nama: 'E° selnya negatif.', jawab: 'elektro', sebab: 'Reaksinya tidak mau berjalan sendiri, jadi perlu didorong.' },
    ]}
    onAtur={onAtur}
  />
)
const Cegah = ({ onAtur }: SisipProps) => (
  <Antre
    label="Cara kerjanya"
    bantuan="Coba lagi. Adakah logam lain yang ikut habis? Atau besinya hanya ditutupi?"
    pilihan={[['halang', 'Hanya menghalangi'], ['korban', 'Ada logam yang dikorbankan'], ['campur', 'Logamnya dicampur']]}
    kasus={[
      { nama: 'Pagar besi yang dicat', jawab: 'halang', sebab: 'Catnya menahan air dan oksigen. Kalau terkelupas, karatnya mulai di sana.' },
      { nama: 'Balok seng di lambung kapal', jawab: 'korban', sebab: 'Sengnya larut sedikit demi sedikit, dan lambungnya selamat.', atur: { lihat: 'gores', t: 3 } },
      { nama: 'Sendok baja tahan karat', jawab: 'campur', sebab: 'Kromium di dalamnya membentuk lapisan oksida tipis yang rapat.' },
      { nama: 'Kaleng makanan berlapis timah', jawab: 'halang', sebab: 'Timah lebih sulit teroksidasi daripada besi, jadi ia tidak bisa berkorban.', atur: { lihat: 'gores', t: 3 } },
      { nama: 'Atap berlapis seng yang tergores paku', jawab: 'korban', sebab: 'Selama masih ada seng di sekitar goresan, sengnya yang teroksidasi.', atur: { lihat: 'gores', t: 2 } },
      { nama: 'Rantai sepeda yang diberi oli', jawab: 'halang', sebab: 'Olinya mencegah air menyentuh logamnya, jadi harus diberi lagi kalau habis.' },
    ]}
    onAtur={onAtur}
  />
)

// ================================================================ Bilangan oksidasi
/** `tahu`: jumlah bilangan oksidasi unsur yang sudah pasti. `n`: banyaknya atom yang dicari. */
const RUMUS = [
  { zat: 'MnO₄⁻', cari: 'Mn', n: 1, ket: 'empat oksigen: −8', tahu: -8, muatan: -1, x: 7 },
  { zat: 'Fe₂O₃', cari: 'Fe', n: 2, ket: 'tiga oksigen: −6', tahu: -6, muatan: 0, x: 3 },
  { zat: 'NH₄⁺', cari: 'N', n: 1, ket: 'empat hidrogen: +4', tahu: 4, muatan: 1, x: -3 },
  { zat: 'H₂SO₄', cari: 'S', n: 1, ket: 'dua hidrogen: +2, empat oksigen: −8', tahu: -6, muatan: 0, x: 6 },
  { zat: 'H₂O₂', cari: 'O', n: 2, ket: 'dua hidrogen: +2', tahu: 2, muatan: 0, x: -1 },
] as const
function Biloks() {
  const [ke, setKe] = useState(0)
  const [x, setX] = useState(0)
  const r = RUMUS[ke]
  const jumlah = r.n * x + r.tahu
  const pas = jumlah === r.muatan
  const akhir = ke === RUMUS.length - 1
  const px = (n: number) => 160 + n * 10
  return (
    <div className="m-grafik">
      <p className="m-ket">
        {ke + 1} dari {RUMUS.length}
      </p>
      <Gambar label={`Jumlah bilangan oksidasinya ${tanda(jumlah)}. Yang dituju ${tanda(r.muatan)}.`} tinggi={92}>
        <line className="kisi" x1="16" x2="304" y1="50" y2="50" />
        {[-10, -5, 0, 5, 10].map((n) => (
          <g key={n}>
            <line className="kisi" x1={px(n)} x2={px(n)} y1="44" y2="56" />
            <text x={px(n)} y="76" textAnchor="middle">
              {tanda(n)}
            </text>
          </g>
        ))}
        <path className="patok" d={`M${px(r.muatan)} 22V60`} />
        <text x={px(r.muatan)} y="16" textAnchor="middle">
          tujuan {tanda(r.muatan)}
        </text>
        <circle cx={px(Math.max(-14, Math.min(14, jumlah)))} cy="50" r="8" />
      </Gambar>
      <strong>
        Berapa bilangan oksidasi {r.cari} di {r.zat}?
      </strong>
      <Geser label={`${r.cari}:`} tampil={tanda(x)} min={-4} maks={7} nilai={x} onUbah={setX} />
      <Cerita beres={pas} judul={pas ? `Pas, ${r.cari} di ${r.zat} bernilai ${tanda(x)}` : `Jumlahnya ${tanda(jumlah)}, harus ${tanda(r.muatan)}`}>
        {pas && r.zat === 'H₂O₂' ? 'Ini pengecualian: di peroksida, oksigen bernilai −1.' : `Yang sudah pasti, ${r.ket}. ${r.n > 1 ? `Atom ${r.cari} ada ${r.n === 2 ? 'dua' : r.n}, jadi nilainya dikali ${r.n}.` : `Atom ${r.cari} hanya satu.`}`}
      </Cerita>
      <Tombol disabled={!pas} onClick={() => (setKe(akhir ? 0 : ke + 1), setX(0))}>
        {akhir ? 'Ulangi dari awal' : 'Berikutnya'}
      </Tombol>
    </div>
  )
}

// ================================================================ Menyamakan elektron
const PASANGAN: readonly [anode: Logam, katode: Logam][] = [['Zn', 'Ag'], ['Al', 'Cu'], ['Fe', 'Au']]
const e = (n: number) => `${n > 1 ? n : ''}e⁻`
function Setara() {
  const [ke, setKe] = useState(0)
  const [kali, setKali] = useState([1, 1])
  const [a, k] = PASANGAN[ke]
  const [la, lk] = [LOGAM[a], LOGAM[k]]
  const [lepas, terima] = [kali[0] * la.n, kali[1] * lk.n]
  const sama = lepas === terima
  const pas = sama && lepas === elektronSetara(a, k)
  const akhir = ke === PASANGAN.length - 1
  const baris = (n: number, y: number) => Array.from({ length: n }, (_, i) => <Elektron key={i} x={92 + (i % 14) * 16} y={y + Math.floor(i / 14) * 16} />)
  const koef = (n: number, zat: string) => `${n > 1 ? n : ''}${zat}`
  return (
    <div className="m-grafik">
      <p className="m-ket">
        {ke + 1} dari {PASANGAN.length}
      </p>
      <Gambar label={`${lepas} elektron dilepas dan ${terima} elektron diterima`} tinggi={92}>
        <text x="4" y="25">
          Dilepas
        </text>
        <text x="4" y="71">
          Diterima
        </text>
        {baris(lepas, 20)}
        {baris(terima, 66)}
      </Gambar>
      <div className="m-sel">
        <Geser label="Oksidasi:" tampil={`${koef(kali[0], a)} → ${koef(kali[0], la.ion)} + ${e(lepas)}`} min={1} maks={6} nilai={kali[0]} onUbah={(n) => setKali([n, kali[1]])} />
        <Geser label="Reduksi:" tampil={`${koef(kali[1], lk.ion)} + ${e(terima)} → ${koef(kali[1], k)}`} min={1} maks={6} nilai={kali[1]} onUbah={(n) => setKali([kali[0], n])} />
      </div>
      <Cerita beres={pas} judul={pas ? 'Elektronnya sudah sama' : sama ? 'Sama, tetapi masih bisa diperkecil' : `Dilepas ${lepas}, diterima ${terima}`}>
        {pas ? `${koef(kali[0], a)} + ${koef(kali[1], lk.ion)} → ${koef(kali[0], la.ion)} + ${koef(kali[1], k)}` : sama ? 'Bagi kedua pengalinya dengan angka yang sama.' : 'Geser pengalinya sampai kedua baris sama panjang.'}
      </Cerita>
      <Tombol disabled={!pas} onClick={() => (setKe(akhir ? 0 : ke + 1), setKali([1, 1]))}>
        {akhir ? 'Ulangi dari awal' : 'Berikutnya'}
      </Tombol>
    </div>
  )
}

// ================================================================ Notasi sel
const SEL: readonly { a: Logam; k: Logam; ubin: readonly number[] }[] = [
  { a: 'Zn', k: 'Cu', ubin: [2, 0, 3, 1] },
  { a: 'Ni', k: 'Ag', ubin: [3, 1, 0, 2] },
  { a: 'Mg', k: 'Fe', ubin: [1, 3, 2, 0] },
]
const PETUNJUK = ['Mulai dari logam anodenya, yang E°-nya lebih kecil.', 'Setelah logamnya, tulis ion di gelas yang sama.', 'Seberangi jembatan garam: tulis ion di gelas katode.', 'Terakhir, logam katodenya.'] as const
function Notasi() {
  const [ke, setKe] = useState(0)
  const [isi, setIsi] = useState(0)
  const [meleset, setMeleset] = useState(false)
  const { a, k, ubin } = SEL[ke]
  const urut = [a, LOGAM[a].ion, LOGAM[k].ion, k]
  const kotak = urut.map((u, i) => (i < isi ? u : '\u2007?\u2007'))
  const beres = isi === 4
  const akhir = ke === SEL.length - 1
  const pilih = (i: number) => {
    setMeleset(i !== isi)
    if (i === isi) setIsi(isi + 1)
  }
  return (
    <div className="m-grafik">
      <p className="m-ket">
        {ke + 1} dari {SEL.length}. {LOGAM[a].nama} {tanda2(LOGAM[a].E)} dan {LOGAM[k].nama.toLowerCase()} {tanda2(LOGAM[k].E)}
      </p>
      <p className="m-notasi" aria-label={`Notasi: ${urut.map((u, i) => (i < isi ? u : 'kosong')).join(', ')}`}>
        {kotak[0]} | {kotak[1]} || {kotak[2]} | {kotak[3]}
      </p>
      <div className="m-pilihan" role="group" aria-label="Isi kotak berikutnya">
        {ubin.map((i) => (
          <button key={i} type="button" aria-pressed={i < isi} disabled={i < isi} onClick={() => pilih(i)}>
            {urut[i]}
          </button>
        ))}
      </div>
      <Cerita beres={beres} judul={beres ? `E° sel ${volt(eSel(k, a))}` : meleset ? 'Belum tepat' : `Kotak ke-${isi + 1}`}>
        {beres ? `Dibaca: ${LOGAM[a].nama.toLowerCase()} teroksidasi di kiri, ${LOGAM[k].nama.toLowerCase()} terbentuk di kanan.` : PETUNJUK[isi]}
      </Cerita>
      <Tombol disabled={!beres} onClick={() => (setKe(akhir ? 0 : ke + 1), setIsi(0))}>
        {akhir ? 'Ulangi dari awal' : 'Berikutnya'}
      </Tombol>
    </div>
  )
}
const tanda2 = (E: number) => `(${E > 0 ? '+' : ''}${volt(E)})`

// ================================================================ Tangga potensial
const ANAK: readonly Logam[] = ['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Pb', 'H', 'Cu', 'Ag']
const DICARI = [0.79, 1.56, 2.71] as const
function Tangga({ onAtur }: SisipProps) {
  const [pilih, setPilih] = useState<Logam[]>([])
  const { ke, semua, periksa } = useSasaran(DICARI.map((d) => (x: number) => x === d))
  const p = pilih.length === 2 ? pasangan(pilih[0], pilih[1]) : null
  const px = (m: Logam) => 22 + ((LOGAM[m].E + 2.37) / 3.17) * 276
  const tekan = (m: Logam) => {
    const baru = pilih.length === 1 && pilih[0] !== m ? [pilih[0], m] : [m]
    setPilih(baru)
    if (baru.length < 2) return
    onAtur({ a: baru[0], b: baru[1] })
    periksa(pasangan(baru[0], baru[1]).E)
  }
  return (
    <div className="m-grafik">
      <Gambar label={p ? `${LOGAM[p.anode].nama} dan ${LOGAM[p.katode].nama} berjarak ${volt(p.E)}` : 'Garis potensial dari −2,37 sampai +0,80 volt'} tinggi={96}>
        <line className="kisi" x1="16" x2="304" y1="60" y2="60" />
        {ANAK.map((m) => (
          <circle key={m} className={pilih.includes(m) ? '' : 'nanti'} cx={px(m)} cy="60" r={pilih.includes(m) ? 7 : 4} />
        ))}
        <text x="14" y="88">
          −2,37 V
        </text>
        <text x={px('H')} y="88" textAnchor="middle">
          0
        </text>
        <text x="306" y="88" textAnchor="end">
          +0,80
        </text>
        {p && (
          <>
            <path className="patok" d={`M${px(p.anode)} 44V34H${px(p.katode)}V44`} />
            <text className="kini" x={Math.max(34, Math.min(286, (px(p.anode) + px(p.katode)) / 2))} y="24" textAnchor="middle">
              {volt(p.E)}
            </text>
          </>
        )}
      </Gambar>
      <div className="m-pilihan" role="group" aria-label="Pilih dua logam">
        {ANAK.map((m) => (
          <button key={m} type="button" aria-pressed={pilih.includes(m)} onClick={() => tekan(m)}>
            {m === 'H' ? 'H₂' : m}
          </button>
        ))}
      </div>
      <Cerita beres={semua} judul={semua ? 'Ketiga voltasenya tercapai' : `${ke + 1} dari 3: cari ${volt(DICARI[ke])}`}>
        {p ? `${LOGAM[p.anode].nama} menjadi anode dan ${LOGAM[p.katode].nama.toLowerCase()} menjadi katode. ` : pilih.length ? 'Pilih satu logam lagi. ' : 'Pilih dua logam. '}
        {semua ? 'Makin jauh jaraknya, makin besar voltasenya.' : p && p.E < DICARI[ke] ? 'Cari pasangan yang lebih berjauhan.' : p ? 'Cari pasangan yang lebih dekat.' : ''}
      </Cerita>
    </div>
  )
}

// ================================================================ Seri dan paralel
const BUTUH = [
  { s: 2, p: 1, perintah: 'Remote butuh 3 V' },
  { s: 3, p: 2, perintah: 'Senter butuh 4,5 V dan tahan dua kali lebih lama' },
  { s: 8, p: 1, perintah: 'Lampu taman butuh 12 V' },
] as const
function Susunsel() {
  const [s, setS] = useState(1)
  const [p, setP] = useState(1)
  const { ke, semua, periksa } = useSasaran(BUTUH.map((b) => (x: number) => x === b.s * 10 + b.p))
  const ubah = (a: number, b: number) => (setS(a), setP(b), periksa(a * 10 + b))
  const L = 272 / 8
  return (
    <div className="m-grafik">
      <Gambar label={`${s} baterai seri, ${p} baris paralel. Voltasenya ${tulis(s * 1.5)} volt.`} tinggi={116}>
        {Array.from({ length: p }, (_, b) => (
          <g key={b}>
            <line className="kabel" x1="8" x2="312" y1={22 + b * 36} y2={22 + b * 36} />
            {Array.from({ length: s }, (_, i) => (
              <g key={i}>
                <rect className="pita" style={{ fill: 'var(--kuning)' }} x={24 + i * L + ((8 - s) * L) / 2} y={11 + b * 36} width={L - 8} height="22" rx="4" />
                <rect className="pita" style={{ fill: 'var(--coral)' }} x={24 + i * L + ((8 - s) * L) / 2 + L - 9} y={17 + b * 36} width="5" height="10" rx="1.5" />
              </g>
            ))}
          </g>
        ))}
        <path className="kabel" d={`M8 22V${22 + (p - 1) * 36}M312 22V${22 + (p - 1) * 36}`} />
      </Gambar>
      <Geser label="Seri:" tampil={`${s} baterai`} min={1} maks={8} nilai={s} onUbah={(n) => ubah(n, p)} />
      <Geser label="Paralel:" tampil={`${p} baris`} min={1} maks={3} nilai={p} onUbah={(n) => ubah(s, n)} />
      <Hitungan isi={[['Voltase', `${tulis(s * 1.5)} V`], ['Tahan', p === 1 ? 'satu kali' : `${p} kali lebih lama`], ['Baterai terpakai', String(s * p)]]} />
      <Cerita beres={semua} judul={semua ? 'Ketiga alat menyala' : `${ke + 1} dari 3: ${BUTUH[ke].perintah}`}>
        {semua ? 'Seri menaikkan voltase. Paralel membuatnya tahan lebih lama.' : 'Satu baterai memberi 1,5 V.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Ramalan elektrolisis
const WADAH: readonly { nama: string; kation: Kation; anion: Anion; leleh?: boolean }[] = [
  { nama: 'NaBr, larutan', kation: 'Na⁺', anion: 'Br⁻' },
  { nama: 'MgCl₂, leleh', kation: 'Mg²⁺', anion: 'Cl⁻', leleh: true },
  { nama: 'MgCl₂, larutan', kation: 'Mg²⁺', anion: 'Cl⁻' },
  { nama: 'CuCl₂, larutan', kation: 'Cu²⁺', anion: 'Cl⁻' },
  { nama: 'KNO₃, larutan', kation: 'K⁺', anion: 'NO₃⁻' },
  { nama: 'NiSO₄, larutan', kation: 'Ni²⁺', anion: 'SO₄²⁻' },
]
function Ramalhasil() {
  const [i, setI] = useState(0)
  const [k, setK] = useState<'' | 'ion' | 'air'>('')
  const [a, setA] = useState<'' | 'ion' | 'air'>('')
  const [buka, setBuka] = useState(false)
  const [tepat, setTepat] = useState<number[]>([])
  const w = WADAH[i]
  const h = elektrolisis(w.kation, w.anion, w)
  const [bk, ba] = [k === h.katode.asal, a === h.anode.asal]
  const semua = tepat.length === WADAH.length
  const periksa = () => {
    setBuka(true)
    if (bk && ba && !tepat.includes(i)) setTepat([...tepat, i])
  }
  const ulang = <T,>(f: (x: T) => void) => (x: T) => (f(x), setBuka(false))
  return (
    <div className="m-grafik">
      <strong>Isi wadah, dengan elektrode karbon</strong>
      <Pilihan label="Isi wadah" nilai={String(i)} isi={WADAH.map((x, j) => [String(j), tepat.includes(j) ? `${x.nama} (selesai)` : x.nama] as const)} onUbah={(j) => (setI(Number(j)), setK(''), setA(''), setBuka(false))} />
      <strong>Di katode terbentuk</strong>
      <Pilihan label="Hasil di katode" nilai={k} isi={[['ion', `Logam dari ${w.kation}`], ['air', 'Gas H₂ dari air']] as const} onUbah={ulang(setK)} />
      <strong>Di anode terbentuk</strong>
      <Pilihan label="Hasil di anode" nilai={a} isi={[['ion', `Unsur dari ${w.anion}`], ['air', 'Gas O₂ dari air']] as const} onUbah={ulang(setA)} />
      <Tombol disabled={!k || !a} onClick={periksa}>
        Periksa
      </Tombol>
      <Cerita beres={buka && bk && ba} judul={!buka ? `${tepat.length} dari ${WADAH.length} wadah selesai` : bk && ba ? (semua ? 'Keenam wadah tepat' : 'Keduanya tepat') : bk || ba ? 'Baru satu yang tepat' : 'Belum tepat'}>
        {!buka
          ? 'Tanyakan dulu: ada airnya atau tidak?'
          : bk && ba
            ? `Katode: ${h.katode.reaksi}. Anode: ${h.anode.reaksi}.`
            : `${bk ? '' : w.leleh ? 'Di lelehan tidak ada air, jadi hanya ada ionnya. ' : h.katode.asal === 'air' ? `Air lebih mudah menerima elektron daripada ${w.kation}. ` : `${w.kation} lebih mudah menerima elektron daripada air. `}${ba ? '' : w.leleh ? 'Tanpa air tidak ada gas O₂.' : h.anode.asal === 'air' ? `Ion ${w.anion} sangat sulit melepas elektron, jadi airnya yang bereaksi.` : `Ion ${w.anion} pekat, jadi ia yang menjadi unsur.`}`}
      </Cerita>
    </div>
  )
}

// ================================================================ Massa lawan muatan
const TIGA = [['Ag', 'perak', 'p-a'], ['Cu', 'tembaga', 'p-b'], ['Al', 'aluminium', 'p-karotenoid']] as const
function Coulomb() {
  const [q, setQ] = useState(0)
  const mol = q / 100
  const gram = (m: Logam, x: number) => (LOGAM[m].Ar / LOGAM[m].n) * x
  const { ke, semua, periksa } = useSasaran([(x) => x === 10, (x) => x === 20])
  const [px, py] = [(x: number) => 34 + x * 1050, (g: number) => 150 - g * 5.9]
  return (
    <div className="m-grafik">
      <Gambar label={`Pada ${tulis(mol * F, 0)} coulomb: ${TIGA.map(([m, n]) => `${n} ${tetap(gram(m, mol))} gram`).join(', ')}`} tinggi={186}>
        {[0, 10, 20].map((g) => (
          <g key={g}>
            <line className="kisi" x1="34" x2="250" y1={py(g)} y2={py(g)} />
            <text x="28" y={py(g) + 4} textAnchor="end">
              {g}
            </text>
          </g>
        ))}
        <text x="2" y="14">
          gram
        </text>
        <text x="250" y="180" textAnchor="end">
          muatan, sampai 19.300 C
        </text>
        {TIGA.map(([m, n, kelas]) => (
          <g key={m}>
            <path className={kelas} d={`M34 ${py(0)}L${px(0.2)} ${py(gram(m, 0.2))}`} />
            <circle cx={px(mol)} cy={py(gram(m, mol))} r="6" />
            <text x={px(0.2) + 8} y={py(gram(m, 0.2)) + (m === 'Al' ? 8 : 4)}>
              {n}
            </text>
          </g>
        ))}
      </Gambar>
      <Geser label="Muatan:" tampil={`${tulis(mol * F, 0)} C`} min={0} maks={20} nilai={q} onUbah={(n) => (setQ(n), periksa(n))} />
      <Hitungan isi={TIGA.map(([m, n]) => [n[0].toUpperCase() + n.slice(1), `${tetap(gram(m, mol))} g`] as [string, string])} />
      <Cerita beres={semua} judul={semua ? 'Kedua sasaran tercapai' : ke ? '2 dari 2: endapkan 1,80 gram aluminium' : '1 dari 2: endapkan 10,79 gram perak'}>
        {semua ? 'Garis perak paling curam: atomnya berat, dan tiap ionnya hanya butuh satu elektron.' : 'Geser muatannya. Ketiga garisnya lurus, jadi muatan dua kali lipat memberi massa dua kali lipat.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Dua sel seri
function Seri() {
  const [jawab, setJawab] = useState<'' | 'Ag' | 'Cu' | 'sama'>('')
  const [nyala, setNyala] = useState(false)
  const [mol, setMol] = useState(0.1)
  const g = { Ag: LOGAM.Ag.Ar * mol, Cu: (LOGAM.Cu.Ar / 2) * mol }
  return (
    <div className="m-grafik">
      <Gambar label={nyala ? `Perak ${tetap(g.Ag)} gram dan tembaga ${tetap(g.Cu)} gram` : 'Gelas AgNO₃ dan gelas CuSO₄ dipasang seri, sakelarnya terbuka'} tinggi={170}>
        <path className="kabel" d={`M62 60V20H${nyala ? '258' : '140'}V${nyala ? '60' : '20'}M258 60V20H180M98 60V44H222V60`} />
        {!nyala && <path className="kabel" d="M140 20L174 4" />}
        {(['Ag', 'Cu'] as const).map((m, i) => {
          const x = 30 + i * 160
          const t = nyala ? g[m] * 2.9 : 0
          return (
            <g key={m}>
              <rect className="palung" x={x} y="62" width="100" height="72" rx="6" />
              <rect className="pita" style={{ fill: m === 'Ag' ? '#e9edf7' : '#e8893f' }} x={x + (i ? 58 : 22)} y={128 - t} width="20" height={t} rx="2" />
              <text x={x + 50} y="152" textAnchor="middle">
                {m === 'Ag' ? 'AgNO₃' : 'CuSO₄'}
              </text>
              {nyala && (
                <text className="kini" x={x + (i ? 30 : 70)} y="104" textAnchor="middle">
                  {tetap(g[m], 1)} g
                </text>
              )}
            </g>
          )
        })}
      </Gambar>
      <strong>Endapan mana yang lebih berat?</strong>
      <Pilihan label="Endapan mana yang lebih berat?" nilai={jawab} isi={[['Ag', 'Perak'], ['Cu', 'Tembaga'], ['sama', 'Sama berat']] as const} onUbah={(j) => !nyala && setJawab(j)} />
      {nyala ? (
        <Geser label="Elektron yang lewat:" tampil={`${tulis(mol, 2)} mol`} min={0.02} maks={0.2} langkah={0.02} nilai={mol} onUbah={setMol} />
      ) : (
        <Tombol disabled={!jawab} onClick={() => setNyala(true)}>
          Tutup sakelarnya
        </Tombol>
      )}
      <Cerita beres={nyala && jawab === 'Ag'} judul={!nyala ? 'Jawab dulu, baru dicoba' : jawab === 'Ag' ? 'Tepat, peraknya lebih berat' : 'Belum tepat, peraknya lebih berat'}>
        {nyala ? 'Elektron yang lewat di kedua gelas sama banyak. Satu ion Ag⁺ cukup satu elektron, sedangkan satu ion Cu²⁺ butuh dua. Atom perak juga lebih berat.' : 'Arusnya melewati kedua gelas bergantian, jadi tidak ada elektron yang hilang di jalan.'}
      </Cerita>
    </div>
  )
}

// ================================================================ Logam korban
const TEMPEL: readonly Logam[] = ['Mg', 'Zn', 'Sn', 'Cu']
function Korban() {
  const [m, setM] = useState<Logam | ''>('')
  const [coba, setCoba] = useState<string[]>([])
  const semua = coba.length === TEMPEL.length
  const selamat = m !== '' && LOGAM[m].E < LOGAM.Fe.E
  const pilih = (x: Logam) => {
    setM(x)
    if (!coba.includes(x)) setCoba([...coba, x])
  }
  const Gigit = ({ x, y }: { x: number; y: number }) => <path className="putih" d={`M${x} ${y}l10 12l12 -8l10 14l14 -12l10 10l10 -16`} />
  return (
    <div className="m-grafik">
      <Gambar label={m ? `${LOGAM[m].nama} menempel di besi. Yang terkikis ${selamat ? LOGAM[m].nama.toLowerCase() : 'besinya'}.` : 'Sebatang besi basah tanpa logam tempelan'} tinggi={140}>
        <path d="M10 40q12 -10 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" />
        <rect className="pita" style={{ fill: '#9aa3b8' }} x="12" y="62" width="190" height="56" rx="5" />
        <text className="alas" x="106" y="96" textAnchor="middle">
          Besi {volt(LOGAM.Fe.E)}
        </text>
        {m && (
          <>
            <rect className="pita" style={{ fill: { Mg: '#dfe5f2', Zn: '#b7c3dd', Sn: '#efe3b8', Cu: '#e8893f' }[m as 'Mg'] }} x="202" y="62" width="106" height="56" rx="5" />
            <text className="alas" x="255" y="96" textAnchor="middle">
              {m} {LOGAM[m].E > 0 ? '+' : ''}
              {volt(LOGAM[m].E)}
            </text>
            <Gigit x={selamat ? 222 : 70} y={62} />
            <Elektron x={selamat ? 182 : 222} y={106} />
            <Elektron x={selamat ? 160 : 244} y={106} />
          </>
        )}
      </Gambar>
      <Pilihan label="Logam yang ditempelkan" nilai={m} isi={TEMPEL.map((x) => [x, LOGAM[x].nama] as const)} onUbah={(x) => x && pilih(x)} />
      <Cerita beres={semua} judul={!m ? 'Pilih satu logam' : selamat ? `${LOGAM[m].nama} yang terkikis, besinya selamat` : 'Besinya yang terkikis, malah lebih cepat'}>
        {!m ? 'E° besi −0,45 V. Siapa yang akan menjadi anode?' : `${selamat ? `E° ${LOGAM[m].nama.toLowerCase()} lebih kecil, jadi elektronnya mengalir ke besi.` : `E° ${LOGAM[m].nama.toLowerCase()} lebih besar, jadi besinya yang memberi elektron.`}${semua ? ' Logam korban harus selalu di kiri besi di deret Volta.' : ''}`}
      </Cerita>
    </div>
  )
}

export const SISIP: Record<string, (p: SisipProps) => ReactNode> = {
  pelaku: Pelaku,
  biloks: Biloks,
  setara: Setara,
  lewat: Lewat,
  notasi: Notasi,
  tangga: Tangga,
  ramal: Ramal,
  susunsel: Susunsel,
  alat: Alat,
  banding: Banding,
  ramalhasil: Ramalhasil,
  coulomb: Coulomb,
  seri: Seri,
  cegah: Cegah,
  korban: Korban,
}
