import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown, faCheck, faCircleCheck, faJar } from '@fortawesome/free-solid-svg-icons'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { DOMAIN, cariMolekul, molekul, type Banyak } from './susunan.ts'

const RAD = Math.PI / 180

// ---------------------------------------------------------------- Menghitung domain di struktur Lewis
type Tepi = { u: string; a: number; ikat: 1 | 2; bebas?: number[] }
/** `a`: arah di gambar dalam derajat, 0 ke kanan dan 90 ke bawah. `bebas`: arah tiap pasangan bebas. `y`: tinggi atom pusatnya. */
const LEWIS: Record<string, { nama: string; pusat: string; y: number; tepi: Tepi[]; bebas: number[] }> = {
  CO2: { nama: 'CO₂', pusat: 'C', y: 85, tepi: [{ u: 'O', a: 180, ikat: 2, bebas: [120, 240] }, { u: 'O', a: 0, ikat: 2, bebas: [60, 300] }], bebas: [] },
  NH3: { nama: 'NH₃', pusat: 'N', y: 60, tepi: [{ u: 'H', a: 180, ikat: 1 }, { u: 'H', a: 90, ikat: 1 }, { u: 'H', a: 0, ikat: 1 }], bebas: [270] },
  H2O: { nama: 'H₂O', pusat: 'O', y: 85, tepi: [{ u: 'H', a: 180, ikat: 1 }, { u: 'H', a: 0, ikat: 1 }], bebas: [270, 90] },
  SO2: { nama: 'SO₂', pusat: 'S', y: 72, tepi: [{ u: 'O', a: 150, ikat: 2, bebas: [90, 210] }, { u: 'O', a: 30, ikat: 2, bebas: [90, 330] }], bebas: [270] },
}
const ke = (a: number, r: number, [x, y]: readonly [number, number]) => [x + Math.cos(a * RAD) * r, y + Math.sin(a * RAD) * r] as const
/** Dua titik elektron di arah `a` dari sebuah atom. */
const Pasang = ({ a, r, dari }: { a: number; r: number; dari: readonly [number, number] }) => {
  const [x, y] = ke(a, r, dari)
  const [dx, dy] = ke(a + 90, 5, [0, 0])
  return (
    <>
      <circle className="titik" cx={x + dx} cy={y + dy} r="3.6" />
      <circle className="titik" cx={x - dx} cy={y - dy} r="3.6" />
    </>
  )
}
function Lewis({ onAtur }: SisipProps) {
  const [id, setId] = useState('CO2')
  const [kena, setKena] = useState<string[]>([])
  const [kabar, setKabar] = useState('')
  const x = LEWIS[id]
  const tengah = [160, x.y] as const
  const semua = (x.tepi.length + x.bebas.length) as Banyak
  const selesai = kena.length === semua
  const domain = [
    ...x.tepi.map((t, i) => ({ id: `i${i}`, letak: ke(t.a, 43, tengah), nama: `Ikatan ${t.ikat === 2 ? 'rangkap dua' : 'tunggal'} ke ${t.u} ${i + 1}`, isi: t.ikat === 2 ? 'Dua garis, tetapi arahnya satu. Ikatan rangkap tetap dihitung satu domain.' : 'Satu ikatan tunggal, satu domain.' })),
    ...x.bebas.map((a, i) => ({ id: `b${i}`, letak: ke(a, 34, tengah), nama: `Pasangan bebas atom ${x.pusat} ${i + 1}`, isi: `Pasangan bebas atom ${x.pusat} ikut mengambil tempat, jadi dihitung.` })),
  ]
  const luar = x.tepi.flatMap((t, i) => (t.bebas ?? []).map((a, j) => ({ id: `l${i}${j}`, letak: ke(a, 28, ke(t.a, 84, tengah)), nama: `Pasangan bebas atom ${t.u} ${i + 1}` })))
  const ketuk = (d: (typeof domain)[number]) => {
    if (kena.includes(d.id)) return
    setKena([...kena, d.id])
    setKabar(d.isi)
    if (kena.length + 1 === semua) onAtur({ t: semua - 2, lihat: 'elektron' })
  }
  const gaya = ([a, b]: readonly [number, number]) => ({ left: `${a / 3.2}%`, top: `${b / 1.7}%` })
  return (
    <div>
      <Pilihan label="Molekul" nilai={id} isi={Object.entries(LEWIS).map(([k, l]) => [k, l.nama] as const)} onUbah={(k) => (setId(k), setKena([]), setKabar(''))} />
      <figure className="m-lewis">
        <svg viewBox="0 0 320 170" aria-hidden>
          {x.tepi.map((t, i) => {
            const [p, q, u] = [21, 65, 84].map((r) => ke(t.a, r, tengah))
            const [dx, dy] = ke(t.a + 90, 4.5, [0, 0])
            return (
              <g key={i}>
                {(t.ikat === 2 ? [1, -1] : [0]).map((s) => (
                  <line key={s} x1={p[0] + dx * s} y1={p[1] + dy * s} x2={q[0] + dx * s} y2={q[1] + dy * s} />
                ))}
                {t.bebas?.map((a) => <Pasang key={a} a={a} r={22} dari={u} />)}
                <text x={u[0]} y={u[1]}>
                  {t.u}
                </text>
              </g>
            )
          })}
          {x.bebas.map((a) => (
            <Pasang key={a} a={a} r={25} dari={tengah} />
          ))}
          <text x="160" y={x.y} className="pusat">
            {x.pusat}
          </text>
        </svg>
        {domain.map((d) => (
          <button key={d.id} type="button" style={gaya(d.letak)} aria-pressed={kena.includes(d.id)} aria-label={d.nama} onClick={() => ketuk(d)}>
            {kena.includes(d.id) && <b>{kena.indexOf(d.id) + 1}</b>}
          </button>
        ))}
        {luar.map((d) => (
          <button key={d.id} type="button" style={gaya(d.letak)} aria-label={d.nama} onClick={() => setKabar(`Belum tepat. Itu pasangan bebas atom tepi, sedangkan yang dihitung hanya yang mengelilingi atom ${x.pusat}.`)} />
        ))}
      </figure>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {selesai && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} {selesai ? `${semua} domain: ${DOMAIN[semua].nama.toLowerCase()}, ${DOMAIN[semua].sudut}` : `${kena.length} domain sudah ketemu`}
        </strong>
        {kabar || `Ketuk semua domain yang mengelilingi atom ${x.pusat}. Hati-hati, ada yang tidak ikut dihitung.`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Berapa pasangan bebasnya?
const HITUNG = [
  { id: 'NH3', nama: 'NH₃', pusat: 'N', v: 5, pakai: 3, cerita: 'N punya 5 elektron valensi, dan tiga ikatan tunggal memakai 3.' },
  { id: 'SO2', nama: 'SO₂', pusat: 'S', v: 6, pakai: 4, cerita: 'S punya 6 elektron valensi, dan dua ikatan rangkap dua memakai 4.' },
  { id: 'XeF4', nama: 'XeF₄', pusat: 'Xe', v: 8, pakai: 4, cerita: 'Xe punya 8 elektron valensi, dan empat ikatan tunggal memakai 4.' },
  { id: 'NH4', nama: 'NH₄⁺', pusat: 'N', v: 4, pakai: 4, cerita: 'N punya 5 elektron valensi, tetapi muatan +1 berarti satu sudah hilang. Empat ikatan tunggal memakai 4 sisanya.' },
] as const
function Peb() {
  const [id, setId] = useState<(typeof HITUNG)[number]['id']>('NH3')
  const [jawab, setJawab] = useState('')
  const x = HITUNG.find((h) => h.id === id)!
  const peb = (x.v - x.pakai) / 2
  const tepat = jawab === String(peb)
  const X = (i: number) => 160 + (i - (x.v - 1) / 2) * 36
  return (
    <div>
      <Pilihan label="Molekul" nilai={id} isi={HITUNG.map((h) => [h.id, h.nama] as const)} onUbah={(k) => (setId(k), setJawab(''))} />
      <svg className="m-elektron" viewBox="0 0 320 74" role="img" aria-label={`${x.v} elektron valensi atom ${x.pusat}${tepat ? `: ${x.pakai} dipakai berikatan, sisanya ${peb} pasang` : ''}`}>
        {Array.from({ length: x.v }, (_, i) => (
          <g key={i} className={tepat && i < x.pakai ? 'pakai' : ''}>
            {tepat && i < x.pakai && <line x1={X(i)} x2={X(i)} y1="6" y2="26" />}
            <circle cx={X(i)} cy="38" r="12" />
          </g>
        ))}
        {tepat && Array.from({ length: peb }, (_, i) => <rect key={i} x={X(x.pakai + i * 2) - 16} y="20" width="68" height="36" rx="18" />)}
      </svg>
      <p className="m-ket">
        Berapa pasangan bebas di atom {x.pusat}?
      </p>
      <Pilihan label="Banyaknya pasangan bebas" nilai={jawab} isi={[['0', '0'], ['1', '1'], ['2', '2'], ['3', '3']] as const} onUbah={(j: string) => setJawab(j)} />
      <p className="m-cerita" aria-live="polite">
        {jawab ? (
          <>
            <strong>{tepat ? `Tepat. (${x.v} − ${x.pakai}) : 2 = ${peb}` : 'Belum tepat'}</strong>
            {tepat ? `${x.cerita}${peb ? ' Yang bergaris terpakai, yang dilingkari berpasangan sendiri.' : ' Tidak ada yang tersisa.'}` : `${x.cerita} Bagi sisanya menjadi pasangan.`}
          </>
        ) : (
          'Tiap bulatan adalah satu elektron valensi atom pusat. Kurangi dengan yang dipakai berikatan, lalu pasangkan sisanya.'
        )}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Peta tiga belas bentuk
function Kisi({ onAtur }: SisipProps) {
  const [pilih, setPilih] = useState('')
  return (
    <div className="m-kisi">
      {([2, 3, 4, 5, 6] as const).map((n) => (
        <div key={n} role="group" aria-label={`${n} domain`}>
          <p>
            <strong>{n} domain</strong> {DOMAIN[n].nama}
          </p>
          <div>
            {[0, 1, 2, 3].map((e) => {
              const id = cariMolekul(n, e)
              if (!id) return null
              return (
                <button key={e} type="button" aria-pressed={pilih === id} onClick={() => (setPilih(id), onAtur({ n, e, awan: true }))}>
                  <b>{molekul(id).bentuk}</b>
                  {molekul(id).rumus}, {e || 'tanpa'} pasangan bebas
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- Mencampur orbital
type JenisOrbital = 's' | 'p' | 'd' | 'h'
const GAMBAR_ORBITAL: Record<JenisOrbital, readonly (readonly [cx: number, cy: number, rx: number, ry: number, putar?: number])[]> = {
  s: [[22, 22, 12, 12]],
  p: [[22, 12, 7, 10], [22, 32, 7, 10]],
  d: [[13, 13, 5.5, 9.5, -45], [31, 13, 5.5, 9.5, 45], [13, 31, 5.5, 9.5, 45], [31, 31, 5.5, 9.5, -45]],
  h: [[22, 37, 4, 5], [22, 17, 9, 14]],
}
const Orbital = ({ jenis, nama, redup }: { jenis: JenisOrbital; nama: string; redup?: boolean }) => (
  <span className={`${jenis} ${redup ? 'redup' : ''}`}>
    <svg viewBox="0 0 44 44" aria-hidden>
      {GAMBAR_ORBITAL[jenis].map(([cx, cy, rx, ry, putar = 0], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${putar} ${cx} ${cy})`} />
      ))}
    </svg>
    {nama}
  </span>
)
const CAMPURAN: Record<Banyak, string> = {
  2: 'Dua orbital p tidak ikut bercampur. Di CO₂, keduanya dipakai untuk ikatan pi.',
  3: 'Satu orbital p tidak ikut bercampur. Di formaldehida, CH₂O, orbital itu dipakai untuk ikatan pi ke oksigen.',
  4: 'Semua orbital p terpakai. Contohnya CH₄, NH₃, dan H₂O. Pasangan bebas juga menempati orbital campuran.',
  5: 'Perlu satu orbital d, jadi hanya untuk atom di periode 3 ke bawah. Contohnya PCl₅.',
  6: 'Perlu dua orbital d. Contohnya SF₆.',
}
function Hibrida() {
  const [pilih, setPilih] = useState<'2' | '3' | '4' | '5' | '6'>('4')
  const n = Number(pilih) as Banyak
  const kulit: JenisOrbital[] = ['s', 'p', 'p', 'p', ...(n > 4 ? (['d', 'd'] as const) : [])]
  return (
    <div>
      <p className="m-ket">Banyaknya domain</p>
      <Pilihan label="Banyaknya domain" nilai={pilih} isi={[['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6']] as const} onUbah={setPilih} />
      <div className="m-orbital" key={n}>
        <p className="m-ket">Orbital atom pusat</p>
        <div>
          {kulit.map((o, i) => (
            <Orbital key={i} jenis={o} nama={o} redup={i >= n} />
          ))}
        </div>
        <FontAwesomeIcon icon={faArrowDown} aria-hidden />
        <p className="m-ket">Setelah bercampur</p>
        <div className="jadi">
          {Array.from({ length: n }, (_, i) => (
            <Orbital key={i} jenis="h" nama={DOMAIN[n].hibrida} />
          ))}
          {kulit.slice(n).map((o, i) => (
            <Orbital key={`sisa${i}`} jenis={o} nama={o} redup />
          ))}
        </div>
      </div>
      <p className="m-cerita" aria-live="polite">
        <strong>
          {DOMAIN[n].orbital.join(' + ')} menjadi {n} orbital {DOMAIN[n].hibrida}
        </strong>
        {CAMPURAN[n]}
      </p>
      <small>Yang pudar tidak ikut bercampur. Banyaknya orbital baru selalu sama dengan banyaknya orbital yang dicampur.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Menaksir sudut
const TAKSIR = [
  { id: 'SO2', nama: 'SO₂', pusat: 'S', tepi: 'O', nyata: 119, petunjuk: 'Tiga domain, dan satu di antaranya pasangan bebas.', sebab: 'Patokannya 120°. Pasangan bebasnya hanya mempersempit sedikit.' },
  { id: 'CH2O', nama: 'CH₂O', pusat: 'C', tepi: 'H', nyata: 118, petunjuk: 'Tiga domain, dan satu di antaranya ikatan rangkap ke O. Taksir sudut antara kedua H.', sebab: 'Ikatan rangkap ke O mendorong lebih kuat daripada ikatan tunggal ke H.' },
  { id: 'NF3', nama: 'NF₃', pusat: 'N', tepi: 'F', nyata: 102, petunjuk: 'Empat domain, dan satu di antaranya pasangan bebas.', sebab: 'Lebih sempit daripada NH₃. Fluorin menarik elektron ikatannya menjauh dari N, jadi dorongan antarikatan melemah.' },
  { id: 'H2S', nama: 'H₂S', pusat: 'S', tepi: 'H', nyata: 92, petunjuk: 'Empat domain, dan dua di antaranya pasangan bebas.', sebab: 'Bentuknya memang V, tetapi jauh lebih sempit daripada H₂O. Teori VSEPR menebak bentuk, bukan angka yang tepat.' },
] as const
const kaki = (derajat: number, r = 98) => [-1, 1].map((s) => [160 + s * Math.sin((derajat / 2) * RAD) * r, 34 + Math.cos((derajat / 2) * RAD) * r])
function Taksir() {
  const [id, setId] = useState<(typeof TAKSIR)[number]['id']>('SO2')
  const [tebak, setTebak] = useState(145)
  const [cek, setCek] = useState(false)
  const x = TAKSIR.find((t) => t.id === id)!
  const beda = Math.abs(tebak - x.nyata)
  const tampil = cek ? x.nyata : tebak
  const [[x1, y1], [x2, y2]] = kaki(tampil, 40)
  return (
    <div>
      <Pilihan label="Molekul" nilai={id} isi={TAKSIR.map((t) => [t.id, t.nama] as const)} onUbah={(k) => (setId(k), setCek(false), setTebak(145))} />
      <p className="m-ket">{x.petunjuk}</p>
      <svg className="m-taksir" viewBox="0 0 320 152" role="img" aria-label={cek ? `Sudut hasil pengukuran ${x.nyata} derajat, tebakanmu ${tebak} derajat` : `Sudut tebakanmu ${tebak} derajat`}>
        {cek && kaki(tebak, 112).map(([a, b], i) => <line key={i} className="tebakan" x1="160" y1="34" x2={a} y2={b} />)}
        <path className="busur" d={`M160 34L${x1} ${y1}A40 40 0 0 0 ${x2} ${y2}Z`} />
        {kaki(tampil).map(([a, b], i) => (
          <g key={i}>
            <line x1="160" y1="34" x2={a} y2={b} />
            <circle cx={a} cy={b} r="16" className="tepi" />
            <text x={a} y={b}>
              {x.tepi}
            </text>
          </g>
        ))}
        <circle cx="160" cy="34" r="21" className="pusat" />
        <text x="160" y="34">
          {x.pusat}
        </text>
        <text x="160" y="98" className="angka">
          {tampil}°
        </text>
      </svg>
      <label className="m-titik">
        <span>Tebakanmu {tebak}°</span>
        <input type="range" min={80} max={180} value={tebak} aria-valuetext={`${tebak} derajat`} onChange={(e) => (setTebak(e.target.valueAsNumber), setCek(false))} />
      </label>
      <Tombol onClick={() => setCek(true)} disabled={cek}>
        <FontAwesomeIcon icon={faCheck} aria-hidden /> Cocokkan
      </Tombol>
      <p className="m-cerita" aria-live="polite">
        {cek ? (
          <>
            <strong>{beda <= 2 ? `${beda ? 'Hampir tepat' : 'Tepat'}. Hasil pengukurannya sekitar ${x.nyata}°` : `Hasil pengukurannya sekitar ${x.nyata}°, selisihnya ${beda}°`}</strong>
            {x.sebab}
          </>
        ) : (
          'Mulai dari patokan susunannya, lalu pikirkan siapa yang mendorong lebih kuat.'
        )}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Adu tarik
const CONTOH = { 180: 'CO₂', 119: 'SO₂', 104.5: 'H₂O' } as const
/** Panah dari pusat (160, 28). Panjangnya berskala, jadi panah jumlah bisa dibandingkan langsung dengan satu tarikan. */
const Panah = ({ ke: [x, y], kelas }: { ke: readonly number[]; kelas: string }) => {
  const [dx, dy] = [x - 160, y - 28]
  const besar = Math.min(1, Math.hypot(dx, dy) / 34)
  return (
    <g className={kelas}>
      <line x1="160" y1="28" x2={x - dx * 0.12} y2={y - dy * 0.12} />
      <path d="M0 0L-20 -11V11Z" transform={`translate(${x} ${y}) rotate(${Math.atan2(dy, dx) / RAD}) scale(${besar})`} />
    </g>
  )
}
function Tarik() {
  const [derajat, setDerajat] = useState(150)
  const jumlah = 2 * Math.cos((derajat / 2) * RAD)
  const nol = derajat > 179
  const ujung = kaki(derajat, 80).map(([x, y]) => [x, y - 6])
  const akhir = [160, 28 + jumlah * 80]
  const mirip = (Object.entries(CONTOH) as [string, string][]).find(([d]) => Math.abs(Number(d) - derajat) < 2.6)?.[1]
  return (
    <div>
      <svg className="m-tarik" viewBox="0 0 320 172" role="img" aria-label={`Dua tarikan sama kuat dengan sudut ${tulis(derajat)} derajat. Jumlahnya ${tulis(jumlah, 2)} kali satu tarikan.`}>
        {!nol && ujung.map(([x, y], i) => <line key={i} className="bantu" x1={x} y1={y} x2={akhir[0]} y2={akhir[1]} />)}
        {ujung.map((p, i) => (
          <Panah key={i} ke={p} kelas="satu" />
        ))}
        <circle cx="160" cy="28" r="16" className="pusat" />
        {!nol && <Panah ke={akhir} kelas="total" />}
      </svg>
      <label className="m-titik">
        <span>Sudut {tulis(derajat)}°</span>
        <input type="range" min={60} max={180} step={0.5} value={derajat} aria-valuetext={`${tulis(derajat)} derajat`} onChange={(e) => setDerajat(e.target.valueAsNumber)} />
      </label>
      <Pilihan label="Sudut molekul nyata" nilai={mirip ?? ''} isi={(Object.entries(CONTOH) as [string, string][]).toSorted(([a], [b]) => Number(b) - Number(a)).map(([, n]) => [n, `Sudut ${n}`] as const)} onUbah={(n) => setDerajat(Number((Object.entries(CONTOH) as [string, string][]).find(([, m]) => m === n)![0]))} />
      <Hitungan isi={[['Jumlah tarikan', nol ? 'nol' : `${tulis(jumlah, 2)} kali satu tarikan`], ['Molekulnya', nol ? 'nonpolar' : 'polar']]} />
      <p className="m-cerita" aria-live="polite">
        {nol ? 'Lurus dan berlawanan arah, jadi kedua tarikannya saling meniadakan.' : derajat > 150 ? 'Hampir berlawanan arah. Yang tersisa hanya sedikit.' : 'Kedua tarikan condong ke arah yang sama, jadi masih ada sisanya. Makin sempit sudutnya, makin besar sisanya.'}
      </p>
      <small>Panjang panah menunjukkan kuatnya. Kedua tarikan dibuat sama kuat supaya yang dibandingkan hanya sudutnya.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Kocok dua cairan
const CAMPUR = [
  { id: 'am', nama: 'Air dan minyak', atas: 'minyak', bawah: 'air', satu: false, sebab: 'Air polar, minyak nonpolar. Molekul air lebih kuat menarik sesamanya, jadi minyak tersisih.' },
  { id: 'aa', nama: 'Air dan alkohol', atas: 'alkohol', bawah: 'air', satu: true, sebab: 'Keduanya polar dan bisa membentuk ikatan hidrogen satu sama lain.' },
  { id: 'mb', nama: 'Minyak dan bensin', atas: 'bensin', bawah: 'minyak', satu: true, sebab: 'Keduanya nonpolar. Tarikannya sama-sama lemah, jadi tidak ada yang menyisihkan yang lain.' },
] as const
const letakButir = (i: number) => [94 + (i % 7) * 21.5 + (Math.floor(i / 7) % 2) * 3, 23 + Math.floor(i / 7) * 17]
/** Letak tiap butiran saat terpisah dan saat tercampur. Kelipatan 23 menukar tempatnya tanpa ada yang bertumpuk. */
const BUTIR = Array.from({ length: 56 }, (_, i) => ({ atas: i < 28, pisah: letakButir(i), campur: letakButir((i * 23 + 5) % 56) }))
function Campur() {
  const [id, setId] = useState<(typeof CAMPUR)[number]['id']>('am')
  const [tebak, setTebak] = useState<'satu' | 'pisah' | ''>('')
  const [u, setU] = useState(0)
  const [jadi, setJadi] = useState(false)
  const diam = useReducedMotion()
  const jalan = useRef<ReturnType<typeof animate>>(null)
  useEffect(() => () => jalan.current?.stop(), [])
  const x = CAMPUR.find((c) => c.id === id)!
  const ulang = () => {
    jalan.current?.stop()
    setU(0)
    setJadi(false)
  }
  const kocok = () => {
    ulang()
    const akhir = x.satu ? 1 : 0
    if (diam) return (setU(akhir), setJadi(true))
    jalan.current = animate(0, x.satu ? [0, 1, 1] : [0, 1, 1, 0], { duration: x.satu ? 1.8 : 4, times: x.satu ? [0, 0.6, 1] : [0, 0.28, 0.4, 1], ease: 'easeInOut', onUpdate: setU, onComplete: () => setJadi(true) })
  }
  const tepat = (tebak === 'satu') === x.satu
  const goyang = jadi || !u ? 0 : Math.sin(u * 34) * 5 * (u < 0.98 ? 1 : 0)
  return (
    <div>
      <Pilihan label="Dua cairan" nilai={id} isi={CAMPUR.map((c) => [c.id, c.nama] as const)} onUbah={(k) => (setId(k), setTebak(''), ulang())} />
      <svg className="m-campur" viewBox="0 0 320 168" role="img" aria-label={`Botol berisi ${x.nama.toLowerCase()}${jadi ? (x.satu ? ', keduanya menyatu' : ', keduanya berpisah lagi') : ''}`}>
        <g transform={`rotate(${goyang} 160 90)`}>
          <rect x="76" y="6" width="168" height="152" rx="14" className="botol" />
          {BUTIR.map((b, i) => {
            const cairan = b.atas ? x.atas : x.bawah
            const [px, py] = [0, 1].map((k) => b.pisah[k] + (b.campur[k] - b.pisah[k]) * u)
            return cairan === 'air' || cairan === 'alkohol' ? <circle key={i} className={cairan} cx={px} cy={py} r="7" /> : <rect key={i} className={cairan} x={px - 9} y={py - 5} width="18" height="10" rx="5" />
          })}
        </g>
        <text x="66" y="42" textAnchor="end">
          {u < 0.05 ? x.atas : ''}
        </text>
        <text x="66" y="124" textAnchor="end">
          {u < 0.05 ? x.bawah : ''}
        </text>
      </svg>
      <p className="m-ket">Setelah dikocok dan didiamkan, keduanya akan...</p>
      <Pilihan label="Tebakanmu" nilai={tebak} isi={[['satu', 'Menyatu'], ['pisah', 'Berpisah lagi']] as const} onUbah={(t: 'satu' | 'pisah' | '') => (setTebak(t), ulang())} />
      <Tombol onClick={kocok} disabled={!tebak || (u > 0 && !jadi)}>
        <FontAwesomeIcon icon={faJar} aria-hidden /> {jadi ? 'Kocok lagi' : 'Kocok'}
      </Tombol>
      <p className="m-cerita" aria-live="polite">
        {!tebak ? (
          'Tebak dulu, lalu kocok botolnya. Butiran bulat berarti polar, butiran lonjong berarti nonpolar.'
        ) : jadi ? (
          <>
            <strong>{tepat ? 'Tebakanmu tepat' : `Belum tepat, keduanya ${x.satu ? 'menyatu' : 'berpisah lagi'}`}</strong>
            {x.sebab}
          </>
        ) : u ? (
          'Perhatikan butirannya setelah botolnya didiamkan.'
        ) : (
          'Sekarang kocok botolnya.'
        )}
      </p>
    </div>
  )
}

export const SISIP = { lewis: Lewis, peb: Peb, kisi: Kisi, hibrida: Hibrida, taksir: Taksir, tarik: Tarik, campur: Campur }
