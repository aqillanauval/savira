import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faCircleCheck, faDeleteLeft, faPlus, faRotateLeft } from '@fortawesome/free-solid-svg-icons'
import { useState, type ReactNode } from 'react'
import { Tombol } from '../../beranda/komponen.tsx'
import { Antre } from '../Antre.tsx'
import { Hitungan, Pilihan, tulis } from '../kendali.tsx'
import type { SisipProps } from '../lab.ts'
import { ASAM, BASA_RNA, GLOBIN, HENTI, akibat, asam, keRna, kodon, kodonUntuk, lamaRangkai, namaAsam, panjangMrna, pasangan, potong, singkat, terjemah, type BasaRna } from './hitung.ts'

/** Satu basa sebagai ubin berwarna. Hurufnya selalu tertulis, jadi warnanya bukan satu-satunya petunjuk. */
const Ubin = ({ b, kelas = '' }: { b: string; kelas?: string }) => (
  <span className={`m-basa ${kelas}`} data-b={b}>
    {b}
  </span>
)
const tiga = (s: string) => s.match(/.{1,3}/g) ?? []
const Asam = ({ a }: { a: string }) => <span className={`m-asam ${a === HENTI ? 'henti' : ''}`}>{singkat(a)}</span>

// ---------------------------------------------------------------- DNA, RNA, atau protein
const Pilah = ({ onAtur }: SisipProps) => (
  <Antre
    label="Pemiliknya"
    bantuan="Coba lagi. Ingat gulanya, basanya, dan tempat kerjanya."
    pilihan={[['dna', 'DNA'], ['rna', 'RNA'], ['protein', 'Protein']]}
    kasus={[
      { nama: 'Memakai basa urasil', jawab: 'rna', sebab: 'Urasil hanya dipakai RNA. DNA memakai timin.', atur: { lihat: 'banding', buka: 1 } },
      { nama: 'Tersusun dari asam amino', jawab: 'protein', sebab: 'DNA dan RNA tersusun dari nukleotida, sedangkan protein dari asam amino.', atur: { lihat: 'alir', t: 3 } },
      { nama: 'Tidak pernah keluar dari inti', jawab: 'dna', sebab: 'Yang keluar hanya salinannya, yaitu mRNA.', atur: { lihat: 'alir', t: 0 } },
      { nama: 'Membawa pesan ke ribosom', jawab: 'rna', sebab: 'Itu tugas mRNA, satu dari beberapa jenis RNA.', atur: { lihat: 'alir', t: 2 } },
      { nama: 'Berupa pilinan ganda yang menyimpan petunjuk', jawab: 'dna', sebab: 'Dua untai DNA saling memilin dan menyimpan semua gen.', atur: { lihat: 'banding', buka: 0 } },
      { nama: 'Insulin yang menurunkan gula darah', jawab: 'protein', sebab: 'Insulin adalah protein kecil, hasil akhir dari gen insulin.', atur: { lihat: 'alir', t: 3 } },
    ]}
    onAtur={onAtur}
  />
)

// ---------------------------------------------------------------- Menyalin cetakan
/** Untai cetakan pada awal gen insulin, ditulis dari 3′ ke 5′. */
const CETAKAN = 'TACCGGGACACC'
function Salin({ onAtur }: SisipProps) {
  const [n, setN] = useState(0)
  const [meleset, setMeleset] = useState('')
  const [hitung, setHitung] = useState(0)
  const jawab = pasangan(CETAKAN)
  const tamat = n === CETAKAN.length
  const pilih = (b: string) => {
    if (tamat) return
    if (b !== jawab[n]) {
      setHitung(hitung + 1)
      return setMeleset(b)
    }
    setMeleset('')
    setN(n + 1)
    onAtur({ racun: false, t: 1 + ((n + 1) / CETAKAN.length) * 1.7 })
  }
  return (
    <div>
      <div className="m-pasang" role="img" aria-label={`Cetakan DNA dari 3 aksen: ${CETAKAN.split('').join(' ')}. RNA sejauh ini: ${n ? jawab.slice(0, n).split('').join(' ') : 'kosong'}`}>
        {[...CETAKAN].map((b, i) => (
          <span key={i} className={i === n ? 'kini' : ''}>
            {i < n ? <Ubin b={jawab[i]} kelas="baru" /> : <span className="m-basa kosong">{i === n ? '?' : ''}</span>}
            <Ubin b={b} />
          </span>
        ))}
      </div>
      <div className="m-tombol-basa" role="group" aria-label="Pilih basa RNA">
        {['A', 'U', 'G', 'C', 'T'].map((b) => (
          <button key={b} type="button" data-b={b} disabled={tamat} onClick={() => pilih(b)}>
            {b}
          </button>
        ))}
      </div>
      <p className="m-cerita" aria-live="polite">
        {tamat ? (
          <>
            <strong>
              <FontAwesomeIcon icon={faCircleCheck} aria-hidden /> {tiga(jawab).join(' ')}
            </strong>
            Itulah awal pesan insulin: metionin, alanin, leusin, triptofan. {hitung ? `Kamu mencoba ulang ${hitung} kali.` : 'Semuanya tepat sekali coba.'}
          </>
        ) : meleset ? (
          <>
            <strong>Belum tepat</strong>
            {meleset === 'T' ? 'RNA tidak punya timin. Pasangan adenin di RNA adalah urasil.' : `Di cetakan ada ${CETAKAN[n]}. Ingat pasangannya: A dengan U, T dengan A, G dengan C.`}
          </>
        ) : (
          `Basa ke-${n + 1} dari ${CETAKAN.length}. Di cetakan ada ${CETAKAN[n]}. Apa pasangannya di RNA?`
        )}
      </p>
      {tamat && (
        <Tombol jenis="kedua" onClick={() => (setN(0), setHitung(0))}>
          <FontAwesomeIcon icon={faRotateLeft} aria-hidden /> Ulangi
        </Tombol>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Menggunting intron
const PRA = 'AUGGCCGUAACGUUUCAGCUGUGGAACUAG'
function Gunting() {
  const [dari, setDari] = useState(9)
  const [ke, setKe] = useState(15)
  const buang = PRA.slice(dari, ke)
  const hasil = potong(PRA, dari, ke)
  const rantai = kodon(hasil).map(asam)
  const henti = rantai.indexOf(HENTI)
  const tepat = dari === 6 && ke === 18
  const kabar = tepat
    ? 'Dua huruf pertama GU, dua huruf terakhir AG. Pesannya sekarang bersih: metionin, alanin, leusin, triptofan, asparagin, lalu berhenti.'
    : !buang.startsWith('GU')
      ? 'Awal potongannya belum di GU. Cari GU pertama sesudah AUG GCC.'
      : !buang.endsWith('AG')
        ? 'Awalnya sudah GU. Akhir potongannya harus AG, dan AG itu ikut dibuang.'
        : 'Kedua ujungnya cocok, tetapi pesan sesudahnya ikut terpotong. Cari AG yang lebih dekat.'
  return (
    <div>
      <div className="m-untai" role="img" aria-label={`Pra-mRNA ${tiga(PRA).join(' ')}. Yang dibuang: ${buang}`}>
        {[...PRA].map((b, i) => (
          <Ubin key={i} b={b} kelas={i >= dari && i < ke ? 'buang' : ''} />
        ))}
      </div>
      <label className="m-titik">
        <span>Gunting sebelum huruf {dari + 1}</span>
        <input type="range" min={0} max={PRA.length - 2} value={dari} onChange={(e) => (setDari(e.target.valueAsNumber), setKe(Math.max(ke, e.target.valueAsNumber + 2)))} />
      </label>
      <label className="m-titik">
        <span>Gunting sesudah huruf {ke}</span>
        <input type="range" min={2} max={PRA.length} value={ke} onChange={(e) => (setKe(e.target.valueAsNumber), setDari(Math.min(dari, e.target.valueAsNumber - 2)))} />
      </label>
      <div className="m-kodon-baris" aria-label="Hasil terjemahannya">
        {tiga(hasil).map((k, i) => (
          <span key={i} className={henti >= 0 && i > henti ? 'pudar' : ''}>
            {k}
            {k.length === 3 ? <Asam a={rantai[i]} /> : <span className="m-asam">sisa</span>}
          </span>
        ))}
      </div>
      <p className="m-cerita" aria-live="polite">
        <strong>{tepat ? <><FontAwesomeIcon icon={faCircleCheck} aria-hidden /> Intronnya terbuang tepat</> : `Dibuang ${buang.length} huruf`}</strong>
        {kabar}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------- Tabel kodon
function TabelKodon() {
  const [k, setK] = useState<[BasaRna, BasaRna, BasaRna]>(['A', 'U', 'G'])
  const pilih = k.join('')
  const a = asam(pilih)
  const kembar = kodonUntuk(a)
  return (
    <div>
      {(['Basa pertama', 'Basa kedua', 'Basa ketiga'] as const).map((label, i) => (
        <div key={label} className="m-baris-basa">
          <span>{label}</span>
          <Pilihan label={label} nilai={k[i]} isi={BASA_RNA.map((b) => [b, b] as const)} onUbah={(b) => setK(k.with(i, b) as typeof k)} />
        </div>
      ))}
      <p className="m-cerita" aria-live="polite">
        <strong>
          {pilih}: {namaAsam(a)}
          {a !== HENTI && `, ${singkat(a)}`}
        </strong>
        {a === HENTI ? 'Tidak ada asam amino. Ribosom berhenti di sini.' : pilih === 'AUG' ? 'Kodon ini juga menjadi tanda mulai. Metionin hanya punya satu kodon.' : kembar.length === 1 ? 'Asam amino ini hanya punya satu kodon.' : `Ada ${kembar.length} kodon untuk ${namaAsam(a)}: ${kembar.join(', ')}.`}
      </p>
      <div className="m-tabel-kodon">
        <table>
          <caption>Tabel kodon mRNA. Baris: basa pertama. Kolom: basa kedua.</caption>
          <thead>
            <tr>
              <td />
              {BASA_RNA.map((b) => (
                <th key={b} scope="col">
                  {b}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BASA_RNA.map((x) => (
              <tr key={x}>
                <th scope="row">{x}</th>
                {BASA_RNA.map((y) => (
                  <td key={y}>
                    {BASA_RNA.map((z) => (
                      <span key={z} className={x + y + z === pilih ? 'kini' : asam(x + y + z) === a ? 'kembar' : ''}>
                        {x + y + z} <b>{singkat(asam(x + y + z))}</b>
                      </span>
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <small>Kodon yang ditandai garis bawah menyebut asam amino yang sama dengan pilihanmu.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Nama dari asam amino
function Nama() {
  const [isi, setIsi] = useState('SAVIRA')
  const huruf = [...isi.toUpperCase().replace(/[^A-Z]/g, '')]
  const ada = huruf.filter((h) => ASAM[h])
  const tidak = [...new Set(huruf.filter((h) => !ASAM[h]))]
  const basa = panjangMrna(ada.length + 1)
  return (
    <div>
      <label className="m-tulis-nama">
        <span>Namamu</span>
        <input type="text" maxLength={16} value={isi} autoComplete="off" spellCheck={false} onChange={(e) => setIsi(e.target.value)} />
      </label>
      <div className="m-kodon-baris" aria-label="Kodon dan asam amino untuk namamu">
        <span className="ujung">
          AUG
          <Asam a="M" />
        </span>
        {huruf.map((h, i) =>
          ASAM[h] ? (
            <span key={i}>
              {kodonUntuk(h)[0]}
              <Asam a={h} />
            </span>
          ) : (
            <span key={i} className="pudar">
              tidak ada
              <span className="m-asam">{h}</span>
            </span>
          ),
        )}
        <span className="ujung">
          UAA
          <Asam a={HENTI} />
        </span>
      </div>
      <p className="m-cerita" aria-live="polite">
        <strong>{ada.length ? `${ada.length} asam amino, ditambah metionin di awal` : 'Belum ada huruf yang bisa dipakai'}</strong>
        {ada.length > 0 && `Pesannya butuh ${basa} basa mRNA, termasuk kodon mulai dan kodon henti. `}
        {tidak.length > 0 && `Huruf ${tidak.join(', ')} tidak dipakai sebagai singkatan asam amino.`}
      </p>
      <small>Yang kamu ketik tidak disimpan dan tidak dikirim ke mana pun.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Pabrik protein
const PROTEIN = { insulin: ['Insulin', 110], globin: ['Beta-globin', 147], titin: ['Titin', 34350] } as const
const lama = (s: number) => (s < 60 ? `${tulis(s)} detik` : `${tulis(s / 60)} menit`)
function Pabrik({ onAtur }: SisipProps) {
  const [p, setP] = useState<keyof typeof PROTEIN>('insulin')
  const [r, setR] = useState(1)
  const [nama, n] = PROTEIN[p]
  const satu = lamaRangkai(n)
  const sejam = Math.floor((3600 / satu) * r)
  return (
    <div>
      <Pilihan label="Protein" nilai={p} isi={(Object.keys(PROTEIN) as (keyof typeof PROTEIN)[]).map((k) => [k, PROTEIN[k][0]] as const)} onUbah={setP} />
      <label className="m-titik">
        <span>{r} ribosom</span>
        <input type="range" min={1} max={10} value={r} onChange={(e) => (setR(e.target.valueAsNumber), onAtur({ lihat: e.target.valueAsNumber > 1 ? 'polisom' : 'satu' }))} />
      </label>
      <Hitungan isi={[['Panjangnya', `${tulis(n)} asam amino`], ['Satu protein', lama(satu)], ['Dalam satu jam', `${tulis(sejam)} buah`]]} />
      <p className="m-cerita" aria-live="polite">
        <strong>{nama}</strong>
        {r === 1 ? 'Satu ribosom mengerjakan satu protein sampai selesai, baru mulai lagi.' : `Waktu untuk satu protein tetap ${lama(satu)}. Yang bertambah adalah jumlah yang dikerjakan bersamaan, jadi hasilnya ${r} kali lipat.`}
      </p>
      <small>Dihitung dengan laju ribosom E. coli, 20 asam amino tiap detik, dan dianggap mRNA-nya tidak pernah habis.</small>
    </div>
  )
}

// ---------------------------------------------------------------- Bengkel mutasi
const AKIBAT: Record<ReturnType<typeof akibat>, [string, string]> = {
  normal: ['Belum ada perubahan', 'Ketuk satu huruf di atas, lalu pilih yang ingin kamu lakukan.'],
  senyap: ['Mutasi senyap', 'Hurufnya berubah, tetapi semua asam aminonya tetap sama.'],
  ganti: ['Mutasi ganti makna', 'Ada asam amino yang berganti. Panjang rantainya tetap.'],
  henti: ['Mutasi henti', 'Kodon henti muncul terlalu cepat, jadi rantainya terputus.'],
  geser: ['Mutasi geser bingkai', 'Jumlah basa yang bertambah atau berkurang bukan kelipatan tiga, jadi kodon sesudahnya bergeser.'],
  utuh: ['Bingkainya tetap', 'Jumlah basa yang bertambah atau berkurang tepat kelipatan tiga, jadi kodon sesudahnya masih terbaca.'],
}
const TANTANGAN = [
  ['senyap', 'Buat mutasi senyap'],
  ['henti', 'Hentikan rantainya terlalu cepat'],
  ['geser', 'Geser bingkai bacanya'],
  ['utuh', 'Hapus basa tanpa menggeser bingkai'],
] as const
const TAMPIL = 24
function Bengkel() {
  const [gen, setGen] = useState(GLOBIN)
  const [pilih, setPilih] = useState(19)
  const [sudah, setSudah] = useState<string[]>([])
  const hasil = akibat(GLOBIN, gen)
  const ubah = (baru: string) => {
    if (baru.length < GLOBIN.length - 9 || baru.length > GLOBIN.length + 9) return
    setGen(baru)
    const a = akibat(GLOBIN, baru)
    if (!sudah.includes(a)) setSudah([...sudah, a])
  }
  const asli = kodon(keRna(GLOBIN)).map(asam)
  const kini = kodon(keRna(gen)).map(asam)
  const henti = kini.indexOf(HENTI)
  return (
    <div>
      <div className="m-bengkel" role="group" aria-label="Delapan kodon pertama gen beta-globin. Pilih satu huruf.">
        {tiga(gen.slice(0, TAMPIL)).map((k, i) => (
          <span key={i} className={henti >= 0 && i > henti ? 'pudar' : ''}>
            <span>
              {[...k].map((b, j) => (
                <button key={j} type="button" data-b={b} aria-pressed={pilih === i * 3 + j} aria-label={`Huruf ke-${i * 3 + j + 1}, ${b}`} onClick={() => setPilih(i * 3 + j)}>
                  {b}
                </button>
              ))}
            </span>
            {kini[i] && <Asam a={kini[i]} />}
            {kini[i] !== asli[i] && <small>asalnya {singkat(asli[i])}</small>}
          </span>
        ))}
      </div>
      <div className="m-tombol-basa" role="group" aria-label={`Ubah huruf ke-${pilih + 1}`}>
        {['A', 'T', 'G', 'C'].map((b) => (
          <button key={b} type="button" data-b={b} aria-label={`Ganti dengan ${b}`} onClick={() => ubah(gen.slice(0, pilih) + b + gen.slice(pilih + 1))}>
            {b}
          </button>
        ))}
        <button type="button" onClick={() => ubah(gen.slice(0, pilih) + gen.slice(pilih + 1))}>
          <FontAwesomeIcon icon={faDeleteLeft} aria-hidden /> Hapus
        </button>
        <button type="button" onClick={() => ubah(`${gen.slice(0, pilih)}A${gen.slice(pilih)}`)}>
          <FontAwesomeIcon icon={faPlus} aria-hidden /> Sisipkan A
        </button>
      </div>
      <p className="m-cerita" aria-live="polite">
        <strong>{AKIBAT[hasil][0]}</strong>
        {AKIBAT[hasil][1]} {hasil !== 'normal' && `Rantainya sekarang ${henti < 0 ? 'tidak terputus di bagian ini' : `terputus setelah ${terjemah(keRna(gen)).length} asam amino`}.`}
      </p>
      <ul className="m-tantangan">
        {TANTANGAN.map(([id, teks]) => (
          <li key={id} className={sudah.includes(id) ? 'beres' : ''}>
            <FontAwesomeIcon icon={faCheck} aria-hidden /> {teks}
            {sudah.includes(id) && <span className="sr">, selesai</span>}
          </li>
        ))}
      </ul>
      <Tombol jenis="kedua" onClick={() => setGen(GLOBIN)} disabled={hasil === 'normal'}>
        <FontAwesomeIcon icon={faRotateLeft} aria-hidden /> Kembalikan ke asal
      </Tombol>
    </div>
  )
}

export const SISIP: Record<string, (p: SisipProps) => ReactNode> = { pilah: Pilah, salin: Salin, gunting: Gunting, kodon: TabelKodon, nama: Nama, pabrik: Pabrik, bengkel: Bengkel }
