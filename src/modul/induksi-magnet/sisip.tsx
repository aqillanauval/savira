import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown, faArrowRight, faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Hitungan, Pilihan } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { FLUKS_MAKS, JAUH, LAJU, fluksRelatif, ggl, gglPuncak, jatuh, saluran } from './gerak.ts'
import { tulis } from './Kendali.tsx'

const RUAS = 160
const jalur = (f: (u: number) => [number, number]) => Array.from({ length: RUAS + 1 }, (_, i) => f(i / RUAS)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

// ---------------------------------------------------------------- Fluks dan ggl selama magnet lewat
const [LEBAR, LAMA, LILIT] = [320, 6, 200]
const X = (detik: number) => 8 + (detik / LAMA) * (LEBAR - 16)
/** Magnet lewat di tengah kumparan tepat di detik ketiga. */
const letak = (detik: number, v: number) => (LAMA / 2 - detik) * v
function Lewat({ onAtur }: SisipProps) {
  const [detik, setDetik] = useState(2.4)
  const [laju, setLaju] = useState<'pelan' | 'cepat'>('pelan')
  const v = LAJU[laju] * (laju === 'cepat' ? 0.5 : 1)
  const phi = (t: number) => fluksRelatif(letak(t, v))
  const volt = (t: number) => ggl(letak(t, v), -v, LILIT)
  const skala = 30 / gglPuncak(LAJU.cepat * 0.5, LILIT)
  const [y1, y2] = [(t: number) => 58 - phi(t) * 44, (t: number) => 42 - volt(t) * skala]
  const kini = volt(detik)
  const xMagnet = letak(detik, v)
  return (
    <div className="m-grafik">
      <Pilihan label="Laju magnet" nilai={laju} isi={[['pelan', 'Lewat pelan'], ['cepat', 'Dua kali lebih cepat']] as const} onUbah={setLaju} />
      <figure>
        <svg viewBox={`0 0 ${LEBAR} 58`} aria-hidden>
          <g transform={`translate(${160 + Math.max(-200, Math.min(200, xMagnet * 34))} 29)`}>
            <rect x="-30" y="-9" width="30" height="18" fill="#f66554" stroke="#1f1c1d" strokeWidth="2.5" />
            <rect x="0" y="-9" width="30" height="18" fill="#33a4f8" stroke="#1f1c1d" strokeWidth="2.5" />
          </g>
          {[-22, -11, 0, 11, 22].map((x) => (
            <ellipse key={x} cx={160 + x} cy="29" rx="7" ry="25" className="lilit" />
          ))}
        </svg>
        <figcaption className="m-ket">{xMagnet > 0.05 ? 'Magnet mendekat' : xMagnet < -0.05 ? 'Magnet menjauh di sisi lain' : 'Magnet tepat di tengah'}</figcaption>
      </figure>
      <figure>
        <svg viewBox={`0 0 ${LEBAR} 68`} role="img" aria-label="Grafik fluks terhadap waktu: naik, mencapai puncak saat magnet di tengah, lalu turun">
          <line className="kisi" x1="8" x2={LEBAR - 8} y1="58" y2="58" />
          <text x="8" y="12">
            Fluks
          </text>
          <path d={jalur((u) => [X(u * LAMA), y1(u * LAMA)])} />
          <circle cx={X(detik)} cy={y1(detik)} r="7" />
        </svg>
        <svg viewBox={`0 0 ${LEBAR} 84`} role="img" aria-label="Grafik ggl terhadap waktu: positif saat fluks naik, nol saat fluks di puncak, negatif saat fluks turun">
          <line className="kisi" x1="8" x2={LEBAR - 8} y1="42" y2="42" />
          <text x="8" y="14">
            GGL
          </text>
          <path d={jalur((u) => [X(u * LAMA), y2(u * LAMA)])} />
          <circle cx={X(detik)} cy={y2(detik)} r="7" />
        </svg>
      </figure>
      <label className="m-titik">
        <span>Geser waktunya</span>
        <input
          type="range"
          min={0}
          max={LAMA}
          step={0.05}
          value={detik}
          aria-valuetext={`${tulis(detik)} detik`}
          onChange={(e) => {
            const t = e.target.valueAsNumber
            setDetik(t)
            onAtur({ laju: 'bebas', N: LILIT, x: Math.min(JAUH, Math.abs(letak(t, v))) })
          }}
        />
      </label>
      <p className="m-cerita" aria-live="polite">
        <strong>
          Fluks {tulis(phi(detik) * FLUKS_MAKS * 1000)} mWb, ggl {tulis(kini, 2)} V
        </strong>
        {Math.abs(xMagnet) < 0.12
          ? 'Fluksnya di puncak dan sesaat tidak berubah, jadi ggl-nya nol.'
          : Math.abs(kini) < 0.08
            ? 'Magnetnya masih jauh. Fluksnya hampir tidak berubah.'
            : kini > 0
              ? 'Fluksnya sedang naik. Makin curam grafik atas, makin tinggi grafik bawah.'
              : 'Fluksnya sedang turun, jadi ggl-nya berbalik arah.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Batang yang memotong garis gaya
const [B, PANJANG, JARAK] = [0.4, 0.5, 2]
function Batang() {
  const [v, setV] = useState(2)
  const [geser, setGeser] = useState(0.2)
  const diam = useReducedMotion()
  const jalan = useRef<ReturnType<typeof animate>>(null)
  useEffect(() => () => jalan.current?.stop(), [])
  const luncur = () => {
    jalan.current?.stop()
    if (diam) return setGeser(1)
    jalan.current = animate(0.02, 1, { duration: JARAK / v, ease: 'linear', onUpdate: setGeser })
  }
  const x = 44 + geser * 236
  return (
    <div>
      <svg className="m-rel" viewBox="0 0 320 130" role="img" aria-label="Batang logam di atas dua rel di dalam medan magnet. Luas rangkaian bertambah saat batangnya bergerak ke kanan.">
        <rect x="44" y="26" width={x - 44} height="78" className="luas" />
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} d="M-4 -4L4 4M4 -4L-4 4" transform={`translate(${64 + (i % 8) * 30} ${45 + Math.floor(i / 8) * 20})`} className="masuk" />
        ))}
        <path d="M304 26H30V104H304" className="rel" />
        <rect x="20" y="48" width="20" height="34" rx="4" className="beban" />
        <rect x={x - 5} y="14" width="10" height="102" rx="4" className="batang" />
      </svg>
      <p>Tanda silang berarti garis gayanya masuk ke layar. Bagian kuning adalah luas rangkaiannya.</p>
      <label className="m-titik">
        <span>Laju batang {v} m/s</span>
        <input type="range" min={1} max={8} value={v} onChange={(e) => setV(e.target.valueAsNumber)} />
      </label>
      <Tombol onClick={luncur}>
        Luncurkan batang <FontAwesomeIcon icon={faArrowRight} aria-hidden />
      </Tombol>
      <Hitungan
        isi={[
          ['Luas bertambah', `${tulis(PANJANG * v)} m² tiap detik`],
          ['Fluks bertambah', `${tulis(B * PANJANG * v)} Wb tiap detik`],
          ['GGL = B ℓ v', `${tulis(B)} × ${tulis(PANJANG)} × ${v} = ${tulis(B * PANJANG * v)} V`],
        ]}
      />
    </div>
  )
}

// ---------------------------------------------------------------- Lomba jatuh
// Hambatannya contoh: cukup untuk menunjukkan urutannya, bukan hasil pengukuran.
const PIPA = [
  { id: 'plastik', nama: 'Plastik', hambat: 0, isi: 'Plastik tidak menghantarkan listrik, jadi tidak ada arus yang menahan.' },
  { id: 'celah', nama: 'Tembaga bercelah', hambat: 9, isi: 'Celahnya memutus pusaran arus, jadi hambatannya kecil.' },
  { id: 'tembaga', nama: 'Tembaga utuh', hambat: 40, isi: 'Arus Eddy mengalir penuh mengelilingi pipa dan melawan gerak magnet.' },
] as const
/** Lama jatuh sejauh satu meter. */
const waktuJatuh = (hambat: number) => {
  let t = 0
  while (jatuh(t, hambat) < 1) t += 0.01
  return t
}
const TIBA = PIPA.map((p) => waktuJatuh(p.hambat))
function LombaPipa() {
  const [tebak, setTebak] = useState<(typeof PIPA)[number]['id'] | null>(null)
  const [t, setT] = useState(0)
  const diam = useReducedMotion()
  const jalan = useRef<ReturnType<typeof animate>>(null)
  useEffect(() => () => jalan.current?.stop(), [])
  const akhir = Math.max(...TIBA)
  const selesai = t >= akhir
  const lepas = () => {
    jalan.current?.stop()
    if (diam) return setT(akhir)
    jalan.current = animate(0, akhir, { duration: akhir, ease: 'linear', onUpdate: setT })
  }
  return (
    <div>
      <Pilihan label="Menurutmu, siapa yang sampai paling akhir?" nilai={tebak ?? ('' as never)} isi={PIPA.map((p) => [p.id, p.nama] as const)} onUbah={(id) => (setTebak(id), setT(0))} />
      <div className="m-pipa">
        {PIPA.map((p, i) => (
          <figure key={p.id}>
            <svg viewBox="0 0 70 176" aria-hidden>
              <rect x="14" y="12" width="42" height="150" className={p.id === 'plastik' ? 'plastik' : 'tembaga'} />
              {p.id === 'celah' && <rect x="31" y="12" width="8" height="150" className="celah" />}
              <g transform={`translate(35 ${2 + Math.min(1, jatuh(t, p.hambat)) * 150})`}>
                <rect x="-13" y="0" width="26" height="11" fill="#f66554" stroke="#1f1c1d" strokeWidth="2.5" />
                <rect x="-13" y="11" width="26" height="11" fill="#33a4f8" stroke="#1f1c1d" strokeWidth="2.5" />
              </g>
            </svg>
            <figcaption>
              {p.nama}
              <b>{t >= TIBA[i] ? `${tulis(TIBA[i])} detik` : t ? 'masih jatuh' : 'siap'}</b>
            </figcaption>
          </figure>
        ))}
      </div>
      <Tombol onClick={lepas} disabled={!tebak}>
        <FontAwesomeIcon icon={faArrowDown} aria-hidden /> {t ? 'Jatuhkan lagi' : 'Jatuhkan ketiganya'}
      </Tombol>
      <p className="m-cerita" aria-live="polite">
        {!tebak ? (
          'Pilih tebakanmu dulu, lalu jatuhkan magnetnya.'
        ) : selesai ? (
          <>
            <strong>{tebak === 'tembaga' ? 'Tebakanmu tepat' : 'Belum tepat, yang terakhir tembaga utuh'}</strong>
            {PIPA.find((p) => p.id === tebak)!.isi} {tebak !== 'tembaga' && PIPA[2].isi}
          </>
        ) : null}
      </p>
      <small>Waktunya contoh hitungan. Hasil sebenarnya bergantung pada kuat magnet dan tebal pipanya.</small>
    </div>
  )
}

// ---------------------------------------------------------------- 50 hertz
function Frekuensi() {
  const [rpm, setRpm] = useState(1000)
  const [kutub, setKutub] = useState<'2' | '4' | '12'>('2')
  const f = (rpm / 60) * (Number(kutub) / 2)
  const pas = Math.abs(f - 50) < 0.01
  const gelombang = (hz: number) => jalur((u) => [8 + u * 304, 40 - Math.sin(u * 0.04 * hz * Math.PI * 2) * 28])
  return (
    <div className="m-grafik">
      <figure>
        <svg viewBox="0 0 320 92" role="img" aria-label={`Gelombang ${tulis(f)} hertz dibandingkan dengan garis putus-putus 50 hertz`}>
          <line className="kisi" x1="8" x2="312" y1="40" y2="40" />
          <path className="tujuan" d={gelombang(50)} />
          <path d={gelombang(f)} />
          <text x="8" y="88">
            Putus-putus: 50 Hz
          </text>
          <text x="312" y="88" textAnchor="end">
            0,04 detik
          </text>
        </svg>
      </figure>
      <label className="m-titik">
        <span>Putaran {tulis(rpm)} per menit</span>
        <input type="range" min={500} max={3000} step={500} value={rpm} onChange={(e) => setRpm(e.target.valueAsNumber)} />
      </label>
      <Pilihan label="Banyaknya kutub magnet di rotor" nilai={kutub} isi={[['2', '2 kutub'], ['4', '4 kutub'], ['12', '12 kutub']] as const} onUbah={setKutub} />
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pas && <FontAwesomeIcon icon={faCircleCheck} aria-hidden />} {tulis(f)} hertz
        </strong>
        {pas
          ? { 2: 'Tepat. Turbin uap berputar secepat ini, jadi cukup 2 kutub.', 4: 'Tepat. Dengan 4 kutub, putarannya cukup setengahnya.', 12: 'Tepat. Turbin air berputar pelan, jadi rotornya diberi banyak kutub.' }[kutub]
          : f < 50
            ? 'Terlalu lambat. Percepat putarannya atau tambah kutubnya.'
            : 'Terlalu cepat. Perlambat putarannya atau kurangi kutubnya.'}
      </p>
      <small>Frekuensi = putaran per detik × banyaknya pasang kutub. Ada tiga cara mencapai 50 hertz di sini. Coba temukan semuanya.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Kirim daya ke kota
const DAYA = 20e6
function Kirim() {
  const [kv, setKv] = useState<'10' | '20' | '150' | '500'>('10')
  const s = saluran(DAYA, Number(kv) * 1000, 2)
  const persen = (s.sampai / DAYA) * 100
  const watt = (w: number) => (w >= 1e6 ? `${tulis(w / 1e6)} MW` : `${tulis(w / 1000)} kW`)
  return (
    <div>
      <Pilihan label="Tegangan kirim" nilai={kv} isi={[['10', '10 kV'], ['20', '20 kV'], ['150', '150 kV'], ['500', '500 kV']] as const} onUbah={setKv} />
      <div className="m-batang-daya" role="img" aria-label={`${tulis(persen)} persen sampai ke kota, sisanya hilang menjadi panas`}>
        <span style={{ transform: `scaleX(${persen / 100})` }} />
      </div>
      <Hitungan
        isi={[
          ['Arus di kabel', `${tulis(s.arus, 0)} A`],
          ['Sampai ke kota', `${tulis(s.sampai / 1e6, 2)} MW`],
          ['Hilang jadi panas', watt(s.hilang)],
        ]}
      />
      <p className="m-cerita" aria-live="polite">
        <strong>{persen > 99.99 ? 'Hampir semuanya' : `${tulis(persen)}%`} sampai ke kota</strong>
        {{ 10: 'Arusnya besar sekali. Hampir separuh dayanya hanya memanaskan kabel.', 20: 'Tegangannya dua kali lipat, arusnya setengah, dan panasnya tinggal seperempat.', 150: 'Inilah tegangan yang biasa dipakai antara pembangkit dan gardu induk.', 500: 'Untuk jarak yang sangat jauh, tegangannya dinaikkan lagi.' }[kv]}
      </p>
      <small>Hambatan kabelnya dianggap 2 ohm, dan rugi yang lain diabaikan.</small>
    </div>
  )
}

export const SISIP = { lewat: Lewat, batang: Batang, pipa: LombaPipa, frekuensi: Frekuensi, kirim: Kirim }
