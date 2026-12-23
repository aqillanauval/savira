/** Isi dan aturan main Jelajah Sel. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. */
import type { Isyarat } from '../../../engine/tangan.ts'

export type Temuan = { id: string; nama: string; isi: string }
export type Tanya = { soal: string; jawab: string; alasan: string }
type Umum = {
  nama: string
  fase: string
  misi: string
  /** Kata Vira saat ruangnya selesai. */
  tutup: string
  lanjut: string
}
export type RuangCari = Umum & { id: 'sel' | 'kromosom'; temuan: Temuan[]; tanya: Tanya[] }
/** `tahan`: gerakannya cukup ditahan. `seret`: bendanya diambil lalu dipindahkan. */
export type Langkah = { id: string; teks: string; fase: string; kali: number; jenis: 'tahan' | 'seret'; isyarat: Isyarat }
export type Pilihan = { soal: string; jawab: string; alasan: string; pilihan: { teks: string; keliru?: string }[] }
export type RuangIsi = Umum & { id: 'dna' | 'belah'; langkah: Langkah[]; akhir: Pilihan }
export type RuangMain = RuangCari | RuangIsi
export type IdRuang = RuangMain['id']
export type Basa = 'A' | 'T' | 'G' | 'C'

export const PASANGAN: Record<Basa, Basa> = { A: 'T', T: 'A', G: 'C', C: 'G' }
/** Untai lama yang disalin siswa, dari kiri ke kanan. */
export const CETAKAN = [...'ATGCCAGT'] as Basa[]

export const RUANG: RuangMain[] = [
  {
    id: 'sel',
    nama: 'Sitoplasma',
    fase: 'Sebelum membelah',
    misi: 'Kenali empat bagian yang bekerja saat sel membelah',
    temuan: [
      { id: 'inti', nama: 'Selubung inti', isi: 'Pembungkus DNA, dengan pori sebagai pintunya. Saat sel membelah, selubung ini pecah supaya kromosom bisa dipindahkan.' },
      { id: 'sentrosom', nama: 'Sentrosom', isi: 'Isinya sepasang sentriol yang saling tegak lurus. Dari sinilah benang spindel tumbuh.' },
      { id: 'mitokondria', nama: 'Mitokondria', isi: 'Penyedia energi untuk kerja sel. Nanti mitokondria ikut terbagi ke kedua sel anak.' },
      { id: 'membran', nama: 'Membran sel', isi: 'Pembatas sel dengan lingkungannya. Di akhir pembelahan, bagian tengahnya menyempit sampai sel menjadi dua.' },
    ],
    tanya: [
      { soal: 'Tunjukkan tempat benang spindel tumbuh', jawab: 'sentrosom', alasan: 'Benang spindel tumbuh dari sentrosom, lalu menarik kromosom ke dua kutub sel.' },
      { soal: 'Tunjukkan bagian yang harus pecah dulu supaya benang spindel bisa mencapai kromosom', jawab: 'inti', alasan: 'Selama selubung inti masih utuh, kromosom terkurung di dalamnya.' },
    ],
    tutup: 'Kamu sudah kenal isi sel ini. Sekarang masuk ke inti, tempat DNA disimpan.',
    lanjut: 'Masuk lewat pori inti',
  },
  {
    id: 'dna',
    nama: 'Untai DNA',
    fase: 'Fase S',
    misi: 'Buka pilinan DNA, lalu salin dengan memasangkan basa yang cocok',
    langkah: [
      { id: 'buka', teks: 'Buka pilinan DNA', fase: 'Fase S', kali: 1, jenis: 'tahan', isyarat: 'dua' },
      { id: 'pasang', teks: 'Pasangkan 8 basa', fase: 'Fase S', kali: CETAKAN.length, jenis: 'seret', isyarat: 'cubit' },
    ],
    akhir: {
      soal: 'Setiap salinan DNA berisi untai apa saja?',
      jawab: 'Satu lama, satu baru',
      alasan: 'Kedua untai lama berpisah, dan masing-masing mendapat pasangan baru.',
      pilihan: [
        { teks: 'Dua untai baru', keliru: 'Untai lamanya tidak dibuang. Tiap untai lama menjadi cetakan bagi satu untai baru.' },
        { teks: 'Satu lama, satu baru' },
        { teks: 'Dua untai lama', keliru: 'Kedua untai lama sudah kamu pisahkan di awal. Sekarang keduanya ada di salinan yang berbeda.' },
      ],
    },
    tutup: 'Satu DNA menjadi dua salinan yang sama persis. Tiap salinan berisi satu untai lama dan satu untai baru.',
    lanjut: 'Lihat DNA menggulung',
  },
  {
    id: 'kromosom',
    nama: 'Kromosom',
    fase: 'Profase',
    misi: 'Kenali lima bagian kromosom yang sudah disalin',
    temuan: [
      { id: 'saudara', nama: 'Kromatid saudara', isi: 'Dua salinan yang sama persis, hasil kerjamu di fase S. Nanti keduanya berpisah ke sel yang berbeda.' },
      { id: 'sentromer', nama: 'Sentromer', isi: 'Bagian yang ramping di tengah. Di sinilah kedua kromatid saudara menempel paling erat.' },
      { id: 'kinetokor', nama: 'Kinetokor', isi: 'Protein tempat benang spindel menempel. Tiap kromatid punya satu, menghadap ke arah yang berlawanan.' },
      { id: 'telomer', nama: 'Telomer', isi: 'Ujung pelindung kromosom, seperti plastik di ujung tali sepatu.' },
      { id: 'nukleosom', nama: 'Nukleosom', isi: 'DNA yang melilit delapan protein histon. Gulungan kecil ini membuat DNA yang panjang muat di dalam inti.' },
    ],
    tanya: [
      { soal: 'Tunjukkan tempat benang spindel akan menempel', jawab: 'kinetokor', alasan: 'Benang spindel dari tiap kutub menempel di kinetokor yang menghadap ke arahnya.' },
      { soal: 'Tunjukkan bagian yang menyatukan kedua kromatid saudara', jawab: 'sentromer', alasan: 'Saat ikatan di sentromer lepas, kedua kromatid saudara bisa ditarik berpisah.' },
    ],
    tutup: 'Kromosomnya padat dan siap dipindahkan. Saatnya membelah sel.',
    lanjut: 'Belah selnya',
  },
  {
    id: 'belah',
    nama: 'Pembelahan',
    fase: 'Mitosis',
    misi: 'Jalankan pembelahannya dengan tanganmu, sampai satu sel menjadi dua',
    langkah: [
      { id: 'padat', teks: 'Padatkan kromosomnya', fase: 'Profase', kali: 1, jenis: 'tahan', isyarat: 'kepal' },
      { id: 'lepas', teks: 'Buka selubung inti', fase: 'Akhir profase', kali: 1, jenis: 'tahan', isyarat: 'telapak' },
      { id: 'jejer', teks: 'Jejerkan 4 kromosom di bidang ekuator', fase: 'Metafase', kali: 4, jenis: 'seret', isyarat: 'cubit' },
      { id: 'pisah', teks: 'Pisahkan kromatid saudara', fase: 'Anafase', kali: 1, jenis: 'tahan', isyarat: 'dua' },
      { id: 'tutup', teks: 'Tutup selubung kedua inti', fase: 'Telofase', kali: 1, jenis: 'tahan', isyarat: 'kepal' },
      { id: 'jepit', teks: 'Jepit bagian tengah sel', fase: 'Sitokinesis', kali: 1, jenis: 'tahan', isyarat: 'cubit' },
    ],
    akhir: {
      soal: 'Sel awal punya 4 kromosom. Berapa di tiap sel anak?',
      jawab: '4',
      alasan: 'Tiap kromosom disalin dulu, lalu kedua salinannya berpisah. Karena itu jumlahnya tetap 4 di setiap sel.',
      pilihan: [
        { teks: '2', keliru: 'Jumlahnya tidak menjadi separuh. Itu terjadi pada meiosis, saat tubuh membuat sel kelamin.' },
        { teks: '4' },
        { teks: '8', keliru: 'Delapan adalah jumlah kromatid yang kamu pisahkan. Kedua sel anak membaginya sama rata.' },
      ],
    },
    tutup: 'Dua sel anak, masing-masing dengan kromosom yang sama seperti sel awalnya. Lukanya mulai menutup.',
    lanjut: 'Lihat hasilnya',
  },
]

export type Pesan = { nada: 'temuan' | 'benar' | 'keliru' | 'info'; judul?: string; teks: string }
export type Main = {
  temuan: string[]
  langkah: number
  /** Dijawab benar pada percobaan pertama. */
  tepat: number
  keliru: boolean
  pesan: Pesan | null
}
export const awalMain = (): Main => ({ temuan: [], langkah: 0, tepat: 0, keliru: false, pesan: null })

/** Banyaknya tantangan yang dihitung ketepatannya. Gerakan yang diminta tidak dihitung, karena bukan soal. */
export const TANTANGAN = RUANG.reduce((n, r) => n + ('tanya' in r ? r.tanya.length : 1 + (r.id === 'dna' ? CETAKAN.length : 0)), 0)

const banyak = (r: RuangIsi) => r.langkah.reduce((n, l) => n + l.kali, 0)
/** Langkah yang sedang dikerjakan di ruang kerja, dan sudah berapa kali. Setelah langkah terakhir, `ke` sama dengan banyaknya langkah. */
export function langkahKini(r: RuangIsi, m: Main) {
  let sisa = m.langkah
  let ke = 0
  while (ke < r.langkah.length && sisa >= r.langkah[ke].kali) sisa -= r.langkah[ke++].kali
  return { ke, sudah: ke < r.langkah.length ? sisa : 0, langkah: r.langkah[ke] as Langkah | undefined }
}

export const tahap = (r: RuangMain, m: Main): 'cari' | 'tanya' | 'kerja' | 'pilih' | 'selesai' => {
  if ('tanya' in r) return m.temuan.length < r.temuan.length ? 'cari' : m.langkah < r.tanya.length ? 'tanya' : 'selesai'
  const n = banyak(r)
  return m.langkah < n ? 'kerja' : m.langkah === n ? 'pilih' : 'selesai'
}
export const faseKini = (r: RuangMain, m: Main) => (('langkah' in r && langkahKini(r, m).langkah?.fase) || r.fase)
/** Benar bila tindakan berikutnya adalah menjawab soal, jadi ketepatannya dihitung. */
export const dinilai = (r: RuangMain, m: Main) => ['tanya', 'pilih'].includes(tahap(r, m)) || ('langkah' in r && langkahKini(r, m).langkah?.id === 'pasang')
/** Gerakan yang cukup ditahan untuk menyelesaikan langkah ini. */
export const isyaratTahan = (r: RuangMain, m: Main): Isyarat | null => {
  const l = 'langkah' in r ? langkahKini(r, m).langkah : undefined
  return l?.jenis === 'tahan' ? l.isyarat : null
}

const ikatan = (b: Basa) => (b === 'A' || b === 'T' ? 'dua' : 'tiga')
const benar = (m: Main, pesan: Pesan): Main => ({ ...m, langkah: m.langkah + 1, tepat: m.tepat + (m.keliru ? 0 : 1), keliru: false, pesan })
const belum = (m: Main, teks: string): Main => ({ ...m, keliru: true, pesan: { nada: 'keliru', judul: 'Belum tepat', teks } })

/** Satu tindakan siswa: menunjuk sebuah bagian, memasang basa, atau menyelesaikan satu gerakan. */
export function tindak(r: RuangMain, m: Main, aksi: string): Main {
  const t = tahap(r, m)
  if (t === 'selesai') return m
  if ('tanya' in r) {
    const x = r.temuan.find((f) => f.id === aksi)
    if (!x) return m
    if (t === 'cari') return { ...m, temuan: m.temuan.includes(aksi) ? m.temuan : [...m.temuan, aksi], pesan: { nada: 'temuan', judul: x.nama, teks: x.isi } }
    const s = r.tanya[m.langkah]
    return aksi === s.jawab ? benar(m, { nada: 'benar', judul: `Benar, ${x.nama.toLowerCase()}`, teks: s.alasan }) : belum(m, `Itu ${x.nama.toLowerCase()}. ${x.isi.split('. ')[0].replace(/\.$/, '')}.`)
  }
  if (t === 'pilih') {
    const p = r.akhir.pilihan.find((x) => x.teks === aksi)
    if (!p) return m
    return p.keliru ? belum(m, p.keliru) : benar(m, { nada: 'benar', judul: 'Benar', teks: r.akhir.alasan })
  }
  const kini = langkahKini(r, m)
  const id = kini.langkah!.id
  if (id === 'pasang') {
    const lama = CETAKAN[kini.sudah]
    if (!(aksi in PASANGAN)) return m
    if (aksi !== PASANGAN[lama]) return belum(m, `Basa ${lama} hanya cocok dengan ${PASANGAN[lama]}, lewat ${ikatan(lama)} ikatan hidrogen.`)
    return benar(m, { nada: 'benar', judul: `${lama} cocok dengan ${aksi}`, teks: `Keduanya terikat oleh ${ikatan(lama)} ikatan hidrogen. Untai di bawah disalin pada saat yang sama.` })
  }
  if (id === 'jejer' && aksi === 'luar') return { ...m, pesan: { nada: 'info', teks: 'Lepaskan kromosomnya di garis putus-putus, tepat di tengah sel.' } }
  if (id === 'jejer' && aksi === 'pisah') return { ...m, pesan: { nada: 'info', judul: 'Sel masih menunggu', teks: 'Ada kromosom yang belum terpasang di tengah. Kalau dipisahkan sekarang, sel anak bisa kelebihan atau kekurangan kromosom.' } }
  if (aksi !== id) return m
  const sisa = kini.langkah!.kali - kini.sudah - 1
  const pesan: Pesan = sisa ? { nada: 'info', teks: `${sisa} kromosom lagi. Sel menunggu sampai semuanya terpasang.` } : { nada: 'benar', ...HASIL[id] }
  return { ...m, langkah: m.langkah + 1, pesan }
}

/** Kata Vira setelah satu langkah selesai. */
const HASIL: Record<string, { judul: string; teks: string }> = {
  buka: { judul: 'Pilinannya terbuka', teks: 'Di dalam sel, ini kerja enzim helikase. Sekarang tiap untai lama bisa menjadi cetakan.' },
  padat: { judul: 'Profase', teks: 'Kromatin yang longgar memadat menjadi kromosom. Dalam bentuk padat, kromosom bisa dipindahkan tanpa kusut.' },
  lepas: { judul: 'Selubung inti terurai', teks: 'Benang spindel dari kedua sentrosom kini bisa mencapai kromosom, lalu menempel di kinetokornya.' },
  jejer: { judul: 'Metafase', teks: 'Semua kromosom sejajar dan terikat benang spindel dari dua kutub. Baru setelah itu sel boleh melanjutkan.' },
  pisah: { judul: 'Anafase', teks: 'Kromatid saudara berpisah dan ditarik ke kutub yang berlawanan. Sekarang masing-masing disebut kromosom.' },
  tutup: { judul: 'Telofase', teks: 'Selubung inti terbentuk lagi di sekeliling tiap kelompok. Kromosomnya mulai mengendur.' },
  jepit: { judul: 'Sitokinesis', teks: 'Cincin protein aktin di bawah membran menyempit seperti tali serut, sampai sitoplasmanya terbagi dua.' },
}

export type Kontrol = 'mouse' | 'sentuh' | 'tangan'
/** Tugas yang sedang berjalan, satu kalimat. */
export function tugas(r: RuangMain, m: Main): string {
  const t = tahap(r, m)
  if (t === 'selesai') return `${r.nama} selesai`
  if ('tanya' in r) return t === 'cari' ? `Temukan ${r.temuan.length - m.temuan.length} bagian lagi` : r.tanya[m.langkah].soal
  const { langkah, sudah } = langkahKini(r, m)
  if (!langkah) return r.akhir.soal
  return langkah.id === 'pasang' ? `Pasangkan basa ${CETAKAN[sudah]}` : langkah.teks
}

export const GERAK: Record<Isyarat, { nama: string; cara: string }> = {
  tunjuk: { nama: 'Tunjuk', cara: 'Angkat telunjukmu, lipat jari yang lain.' },
  telapak: { nama: 'Buka telapak', cara: 'Hadapkan telapak ke kamera dengan jari lurus.' },
  cubit: { nama: 'Cubit', cara: 'Pertemukan ujung ibu jari dan telunjukmu.' },
  dua: { nama: 'Dua jari', cara: 'Angkat telunjuk dan jari tengah, lipat yang lain.' },
  kepal: { nama: 'Kepal', cara: 'Lipat semua jari seperti menggenggam.' },
  jempol: { nama: 'Jempol', cara: 'Kepalkan tangan, lalu angkat ibu jari.' },
}
/** Arti tiap gerakan di ruang itu, sesuai urutan latihannya. */
export const GUNA: Record<IdRuang, Partial<Record<Isyarat, string>>> = {
  sel: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
  dna: { dua: 'membuka pilinan DNA', cubit: 'memindahkan basa', jempol: 'lanjut' },
  kromosom: { tunjuk: 'terbang ke sana', cubit: 'memeriksa', dua: 'ke bagian berikutnya', jempol: 'lanjut' },
  belah: { kepal: 'memadatkan dan menutup', telapak: 'membuka selubung inti', cubit: 'menggeser dan menjepit', dua: 'memisahkan kromatid', jempol: 'lanjut' },
}

/** Satu latihan sebelum misi. Selain gerakan tangan, ada latihan untuk mouse dan sentuhan. */
export type IdLatih = Isyarat | 'toleh' | 'maju' | 'dekat' | 'tahan' | 'seret'
export type Latih = { id: IdLatih; nama: string; guna: string; cara: string }
export function latihan(r: RuangMain, kontrol: Kontrol): Latih[] {
  if (kontrol === 'tangan')
    return (Object.entries(GUNA[r.id]) as [Isyarat, string][]).map(([id, guna]) => ({ id, ...GERAK[id], guna, ...(id === 'cubit' && 'langkah' in r ? { cara: 'Cubit kromosom ini, geser ke lingkaran, lalu buka jarimu.' } : {}) }))
  const mouse = kontrol === 'mouse'
  const tekan = mouse ? 'Klik' : 'Ketuk'
  if ('langkah' in r)
    return [
      { id: 'tahan', nama: `${mouse ? 'Klik' : 'Sentuh'} dan tahan`, guna: r.id === 'dna' ? 'membuka pilinan DNA' : 'menjalankan tiap fase', cara: 'Tahan kromosom ini sampai garisnya penuh.' },
      { id: 'seret', nama: 'Seret', guna: 'memindahkan benda', cara: 'Tarik kromosom ini ke lingkaran, lalu lepaskan.' },
    ]
  const dekat: Latih = { id: 'dekat', nama: `${tekan} tanda tanya`, guna: 'terbang ke sana', cara: 'Pilih salah satu tanda tanya, lalu tunggu sampai kamu tiba.' }
  if (r.id === 'kromosom') return [dekat]
  return [
    { id: 'toleh', nama: 'Geser layarnya', guna: 'melihat sekeliling', cara: mouse ? 'Klik di mana saja, tahan, lalu geser. Tombol panah juga bisa.' : 'Sentuh di mana saja, lalu geser jarimu.' },
    { id: 'maju', nama: 'Maju', guna: 'mendekat', cara: mouse ? 'Tahan tombol Maju, atau putar roda mouse.' : 'Tahan tombol Maju di layar.' },
    dekat,
  ]
}

/** Cara melakukannya dengan alat yang sedang dipakai. */
export function cara(r: RuangMain, m: Main, kontrol: Kontrol): string {
  const tangan = kontrol === 'tangan'
  const tekan = kontrol === 'mouse' ? 'Klik' : 'Ketuk'
  const t = tahap(r, m)
  if (t === 'pilih') return tangan ? 'Arahkan tanganmu ke jawabannya, lalu cubit.' : `${tekan} jawabannya.`
  if ('tanya' in r) {
    if (t === 'tanya') return tangan ? 'Tunjuk bagian yang kamu maksud, lalu cubit.' : `${tekan} bagian yang kamu maksud, lalu ${tekan.toLowerCase()} lagi untuk menjawab.`
    return tangan ? 'Tunjuk tanda tanya sampai kamu terbang ke sana, lalu cubit untuk memeriksanya.' : `${tekan} tanda tanya untuk terbang ke sana, lalu ${tekan.toLowerCase()} lagi untuk memeriksanya.`
  }
  const { langkah } = langkahKini(r, m)
  if (!langkah) return ''
  if (langkah.jenis === 'tahan') {
    if (!tangan) return `${kontrol === 'mouse' ? 'Klik' : 'Sentuh'} dan tahan ${r.id === 'dna' ? 'DNA-nya' : 'selnya'} sampai garisnya penuh.`
    return { kepal: 'Kepalkan tanganmu, lalu tahan.', telapak: 'Buka telapakmu, lalu tahan.', dua: 'Angkat dua jari, lalu tahan.', cubit: 'Cubit, lalu tahan.', tunjuk: '', jempol: '' }[langkah.isyarat]
  }
  const [benda, ke] = langkah.id === 'pasang' ? ['basa di bawah', 'tempat kosong di untai atas'] : ['kromosom', 'garis putus-putus di tengah']
  return tangan ? `Cubit ${benda}, geser ke ${ke}, lalu buka jarimu.` : `Seret ${benda} ke ${ke}. ${tekan} saja juga bisa.`
}
/** Letak kursor (-1 sampai 1 dari tengah layar) menjadi putaran dan laju. Di tengah lurus, di tepi hampir berputar di tempat. */
export function kemudi(x: number, y: number) {
  const n = Math.min(1, Math.hypot(x, y))
  if (n < 0.1) return { x: 0, y: 0, maju: 1 }
  const kuat = ((n - 0.1) / 0.9) ** 1.3 / n
  return { x: x * kuat, y: y * kuat, maju: 1 - 0.8 * Math.max(0, (n - 0.35) / 0.65) }
}
