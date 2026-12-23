/** Isi Nyalakan Kota. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import type { RuangMain } from '../../jelajah/aturan.ts'
import { lenz } from '../gerak.ts'

/** Banyaknya lilitan setelah tiap kali ditambah. */
export const LILITAN = [100, 200, 300, 400]
/** Magnet yang datang dan pergi di ruang Lenz. */
export const BABAK = [
  { kutub: 'U', gerak: 'dekat' },
  { kutub: 'U', gerak: 'jauh' },
  { kutub: 'S', gerak: 'jauh' },
  { kutub: 'S', gerak: 'dekat' },
] as const
/** Dalam volt: tegangan kirim setelah tiap kali lilitan sekundernya ditambah, lalu tegangan setelah tiap trafo penurun. */
export const NAIK = [10_000, 50_000, 100_000, 150_000]
export const TURUN = [150_000, 20_000, 220]
/** Daya yang dikirim (watt) dan hambatan kabelnya (ohm). Sama dengan contoh di modulnya. */
export const KIRIM = { daya: 20e6, hambatan: 2 }
export const volt = (v: number) => (v >= 1000 ? `${v / 1000} kilovolt` : `${v} volt`)

const NAMA = { U: 'utara', S: 'selatan' }
function melawan(aksi: string, sudah: number) {
  if (aksi !== 'tolak' && aksi !== 'tarik') return null
  const { kutub, gerak } = BABAK[sudah]
  const l = lenz(kutub, gerak)
  if (aksi !== l.gaya)
    return {
      benar: false,
      teks:
        gerak === 'dekat'
          ? 'Kalau kumparan menarik magnet yang mendekat, magnetnya makin cepat tanpa ada yang bekerja. Kumparan selalu melawan.'
          : 'Magnetnya sedang pergi. Melawan berarti menahannya, bukan mendorongnya pergi.',
    }
  const tolak = l.gaya === 'tolak'
  return {
    benar: true,
    judul: tolak ? 'Benar, kumparan menolak' : 'Benar, kumparan menahan',
    teks: `Sisi yang menghadap magnet menjadi kutub ${NAMA[l.kutub]}, dan kutub yang ${tolak ? 'sama saling tolak' : 'berbeda saling tarik'}. Dilihat dari magnet, arusnya ${l.arus === 'searah' ? 'searah' : 'berlawanan arah'} jarum jam.`,
  }
}

const GENGGAM = { cara: 'Kepalkan tangan di mana saja, lalu gerakkan magnetnya cepat-cepat melewati kumparan.', lain: 'Seret magnetnya cepat-cepat melewati kumparan.' }

export const RUANG: RuangMain[] = [
  {
    id: 'medan',
    nama: 'Medan magnet',
    fase: 'Fluks magnet',
    latar: '--latar-medan',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Kenali medan di sekitar magnet raksasa',
    temuan: [
      { id: 'utara', nama: 'Kutub utara', isi: 'Garis gaya keluar dari kutub ini. Garisnya paling rapat di dekat kutub, jadi medannya paling kuat di sini.' },
      { id: 'selatan', nama: 'Kutub selatan', isi: 'Garis gaya masuk ke kutub ini. Di dalam magnet, garisnya berlanjut sampai kembali ke kutub utara.' },
      { id: 'garis', nama: 'Garis gaya', isi: 'Garis khayal yang menunjukkan arah medan magnet. Jarum kompas selalu sejajar dengannya.' },
      { id: 'tegak', nama: 'Cincin tegak lurus', isi: 'Bidang cincin ini tegak lurus terhadap garis gaya, jadi banyak garis menembusnya. Fluksnya terbesar.' },
      { id: 'sejajar', nama: 'Cincin sejajar', isi: 'Bidang cincin ini sejajar dengan garis gaya, jadi tidak ada garis yang menembusnya. Fluksnya nol, walau medannya sama kuat.' },
    ],
    tanya: [
      { soal: 'Tunjukkan tempat garis gaya keluar dari magnet', jawab: 'utara', alasan: 'Di luar magnet, garis gaya selalu keluar dari utara dan masuk ke selatan.' },
      { soal: 'Tunjukkan cincin yang fluksnya nol', jawab: 'sejajar', alasan: 'Medannya ada, tetapi garisnya hanya lewat di sisi cincin. Fluks dihitung dari garis yang menembus bidangnya.' },
    ],
    tutup: 'Fluks sudah kamu lihat dari dekat. Sekarang ubah fluks itu, dan lihat listrik muncul.',
    lanjut: 'Masuk ke kumparan',
  },
  {
    id: 'kumparan',
    nama: 'Kumparan',
    fase: 'Hukum Faraday',
    latar: '--latar-medan',
    guna: { kepal: 'menggenggam magnet', telapak: 'melepas magnet', dua: 'menambah lilitan', jempol: 'lanjut' },
    coba: { kepal: { cara: 'Kepalkan tangan, lalu geser magnetnya ke kiri dan kanan.', lalu: 'Sekarang geser tanganmu ke kiri dan kanan.', ayun: 'geser' } },
    benda: 'kumparannya',
    cobaAlat: {
      seret: { guna: 'menggerakkan magnet', cara: 'Tarik magnet ini ke kiri dan kanan sampai garisnya penuh.' },
      tahan: { guna: 'menambah lilitan', cara: 'Tahan di mana saja sampai lilitannya bertambah.', peraga: 'dua' },
    },
    misi: 'Hasilkan listrik dari magnet yang bergerak',
    langkah: [
      {
        id: 'masuk',
        teks: 'Dorong magnetnya masuk',
        fase: 'Hukum Faraday',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan untuk menggenggam magnet, lalu geser ke kiri sampai masuk.', lain: 'Seret magnetnya ke kiri sampai masuk.' },
        hasil: { judul: 'Jarumnya bergerak', teks: 'Magnet yang mendekat membuat fluks di kumparan bertambah. Selama fluksnya berubah, muncul ggl induksi.' },
      },
      {
        id: 'diam',
        teks: 'Diamkan magnetnya',
        fase: 'Hukum Faraday',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 2.2,
        cara: { tangan: 'Buka telapakmu untuk melepas magnetnya, lalu perhatikan jarumnya.', lain: 'Lepaskan magnetnya dan perhatikan jarumnya. Tahan di mana saja sampai garisnya penuh.' },
        hasil: { judul: 'Jarumnya kembali ke nol', teks: 'Magnetnya masih di dalam dan medannya tetap kuat. Tetapi fluksnya tidak berubah, jadi tidak ada ggl.' },
      },
      {
        id: 'kocok',
        teks: 'Gerakkan bolak-balik',
        fase: 'Hukum Faraday',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: GENGGAM.cara, lain: GENGGAM.lain },
        hasil: { judul: 'Makin cepat, makin terang', teks: 'Dorongan cepat mengubah fluks dalam waktu lebih singkat, jadi ggl-nya lebih besar. Arah arusnya berbalik setiap kali magnetnya berbalik.' },
      },
      {
        id: 'lilit',
        teks: 'Tambah lilitannya',
        fase: 'Hukum Faraday',
        kali: 3,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 0.9,
        sisa: (n) => `Sekarang ${LILITAN[3 - n]} lilitan. Tambah ${n} kali lagi.`,
        hasil: { judul: '400 lilitan', teks: 'Fluks yang sama sekarang menembus empat kali lebih banyak lilitan. Tiap lilitan menyumbang ggl yang sama besar.' },
      },
      {
        id: 'terang',
        teks: 'Nyalakan lampu besar',
        fase: 'Hukum Faraday',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: GENGGAM.cara, lain: GENGGAM.lain },
        hasil: { judul: 'Lampu besarnya menyala', teks: 'Gerakanmu sama cepat, tetapi ggl-nya empat kali lipat karena lilitannya empat kali lipat.' },
      },
    ],
    akhir: {
      soal: 'Apa yang memperbesar ggl induksi?',
      jawab: 'Fluks berubah lebih cepat',
      alasan: 'GGL sebanding dengan laju perubahan fluks dan banyaknya lilitan. Itulah hukum Faraday.',
      pilihan: [
        { teks: 'Magnet lebih lama di dalam', keliru: 'Magnet yang diam tidak mengubah fluks, jadi ggl-nya nol. Kamu tadi melihat jarumnya kembali ke tengah.' },
        { teks: 'Fluks berubah lebih cepat' },
        { teks: 'Arah lilitan dibalik', keliru: 'Membalik lilitan hanya membalik arah arusnya. Besar ggl-nya tetap.' },
      ],
    },
    tutup: 'Kumparan ini bisa menyalakan lampu. Tetapi listriknya tidak gratis: kumparan selalu melawan gerakan magnetmu.',
    lanjut: 'Jadi kumparannya',
  },
  {
    id: 'lenz',
    nama: 'Kumparan yang melawan',
    fase: 'Hukum Lenz',
    latar: '--latar-sel',
    guna: { telapak: 'menolak magnet', kepal: 'menahan magnet', dua: 'melepas dua magnet', jempol: 'lanjut' },
    benda: 'layarnya',
    cobaAlat: { tahan: { guna: 'melepas dua magnet', cara: 'Tahan di mana saja sampai kedua magnetnya jatuh.', peraga: 'dua' } },
    misi: 'Jadilah kumparan, lalu lawan setiap perubahan fluks',
    langkah: [
      {
        id: 'lawan',
        teks: 'Lawan gerak magnetnya',
        fase: 'Hukum Lenz',
        kali: BABAK.length,
        jenis: 'jawab',
        isyarat: 'telapak',
        tugas: (n) => `Kutub ${NAMA[BABAK[n].kutub]} ${BABAK[n].gerak === 'dekat' ? 'mendekat' : 'menjauh'}. Tolak atau tahan?`,
        cara: { tangan: 'Buka telapak untuk menolak, atau kepalkan untuk menahan.', lain: 'Pilih apa yang dilakukan kumparan.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'tolak', teks: 'Tolak magnetnya' },
          { isyarat: 'kepal', aksi: 'tarik', teks: 'Tahan magnetnya' },
        ],
        nilai: melawan,
      },
      {
        id: 'jatuh',
        teks: 'Jatuhkan magnet ke dalam dua pipa',
        fase: 'Rem magnet',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 1.1,
        cara: { tangan: 'Angkat dua jari untuk melepas dua magnet bersamaan, lalu tahan.', lain: 'Tahan di mana saja untuk melepas dua magnet bersamaan.' },
        hasil: { judul: 'Pipa tembaga menahannya', teks: 'Magnet yang jatuh menimbulkan arus di dinding tembaga, dan arus itu melawan jatuhnya. Plastik tidak menghantarkan arus, jadi magnetnya jatuh biasa.' },
      },
    ],
    akhir: {
      soal: 'Mengapa kumparan melawan, bukan membantu?',
      jawab: 'Energi tidak muncul sendiri',
      alasan: 'Kalau kumparan membantu, gerak dan listrik bertambah tanpa ada yang bekerja. Listrik didapat karena ada yang mendorong melawan kumparan.',
      pilihan: [
        { teks: 'Kumparan jadi magnet tetap', keliru: 'Kutubnya hanya ada selama fluksnya berubah. Begitu magnetnya diam, kutub itu hilang.' },
        { teks: 'Energi tidak muncul sendiri' },
        { teks: 'Tembaga ditarik magnet', keliru: 'Magnet tidak menarik tembaga. Yang melawan adalah medan dari arus di dalam tembaganya.' },
      ],
    },
    tutup: 'Jadi harus ada yang terus mendorong magnetnya. Di pembangkit, tugas itu dikerjakan air.',
    lanjut: 'Terbang ke pembangkit',
  },
  {
    id: 'pembangkit',
    nama: 'Pembangkit listrik',
    fase: 'Generator',
    latar: '--latar-molekul',
    guna: { tunjuk: 'terbang ke sana', cubit: 'memeriksa', dua: 'ke bagian berikutnya', jempol: 'lanjut' },
    misi: 'Telusuri jalan energi dari air sampai listrik',
    temuan: [
      { id: 'pesat', nama: 'Pipa pesat', isi: 'Air dari bendungan meluncur turun lewat pipa ini. Makin tinggi jatuhnya, makin besar energinya.' },
      { id: 'turbin', nama: 'Turbin', isi: 'Air mendorong sudu-sudunya sampai berputar. Energi gerak air menjadi energi gerak putar.' },
      { id: 'poros', nama: 'Poros', isi: 'Batang yang meneruskan putaran turbin ke generator di atasnya.' },
      { id: 'rotor', nama: 'Rotor', isi: 'Bagian yang ikut berputar. Isinya elektromagnet, dengan kutub utara dan selatan berselang-seling.' },
      { id: 'stator', nama: 'Stator', isi: 'Kumparan yang diam mengelilingi rotor. Kutub utara dan selatan lewat bergantian, jadi fluksnya terus berubah.' },
    ],
    tanya: [
      { soal: 'Tunjukkan bagian tempat ggl induksi muncul', jawab: 'stator', alasan: 'Di statorlah kumparannya berada. Fluks yang berubah di situ menimbulkan ggl bolak-balik.' },
      { soal: 'Tunjukkan bagian yang membuat medan magnetnya berputar', jawab: 'rotor', alasan: 'Elektromagnet di rotor berputar bersama poros, sehingga medannya menyapu kumparan di sekelilingnya.' },
    ],
    tutup: 'Air memutar turbin, rotor memutar medan, stator menghasilkan listrik. Badai membuat mesin ini berhenti, dan kotanya masih gelap.',
    lanjut: 'Hidupkan lagi',
  },
  {
    id: 'kota',
    nama: 'Jalur ke kota',
    fase: 'Kirim ke kota',
    latar: '--latar-kota',
    guna: { cubit: 'memutar engkol', dua: 'menambah lilitan', tunjuk: 'mengirim listrik', kepal: 'mengurangi lilitan', telapak: 'menyalakan lampu', jempol: 'lanjut' },
    coba: { cubit: { cara: 'Cubit gagang engkolnya, lalu putar tanganmu melingkar.', lalu: 'Sekarang putar tanganmu melingkar.', ayun: 'putar' } },
    benda: 'layarnya',
    cobaAlat: {
      seret: { nama: 'Putar', guna: 'memutar engkol', cara: 'Tarik gagang engkolnya melingkar sampai garisnya penuh.' },
      tahan: { guna: 'menyalakan rumah', cara: 'Tahan di mana saja sampai jendelanya menyala.', peraga: 'telapak' },
    },
    misi: 'Antar listrik dari generator sampai ke rumah',
    langkah: [
      {
        id: 'putar',
        teks: 'Putar engkol generatornya',
        fase: 'Generator',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'cubit',
        cara: { tangan: 'Cubit untuk memegang engkolnya, lalu putar tanganmu melingkar.', lain: 'Seret gagangnya melingkar.' },
        hasil: { judul: 'Listrik bolak-balik', teks: 'Setiap setengah putaran, arah ggl-nya berbalik. Makin cepat kamu memutar, gelombangnya makin tinggi dan makin rapat.' },
      },
      {
        id: 'naik',
        teks: 'Tambah lilitan sekunder di trafo penaik',
        fase: 'Trafo penaik',
        kali: 3,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 0.9,
        sisa: (n) => `Tegangannya sekarang ${volt(NAIK[3 - n])}. Tambah ${n} kali lagi.`,
        hasil: { judul: '150 kilovolt', teks: 'Tegangannya naik 15 kali, jadi arusnya menjadi 15 kali lebih kecil. Dayanya tetap sama.' },
      },
      {
        id: 'kirim',
        teks: 'Kirim listriknya lewat menara',
        fase: 'Transmisi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'tunjuk',
        lama: 2.4,
        hasil: { judul: 'Hampir semuanya sampai', teks: 'Dari 20 megawatt, hanya 0,04 megawatt yang menjadi panas di kabel. Dengan 10 kilovolt, yang hilang 8 megawatt.' },
      },
      {
        id: 'turun',
        teks: 'Kurangi lilitan sekunder di trafo penurun',
        fase: 'Trafo penurun',
        kali: 2,
        jenis: 'tahan',
        isyarat: 'kepal',
        lama: 1.1,
        sisa: () => `Gardu induk menurunkannya menjadi ${volt(TURUN[1])}. Sekali lagi untuk trafo di tiang.`,
        hasil: { judul: '220 volt', teks: 'Trafo di tiang menurunkannya sampai cocok untuk peralatan di rumah.' },
      },
      {
        id: 'nyala',
        teks: 'Nyalakan lampu kotanya',
        fase: 'Kota',
        kali: 3,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 1.1,
        sisa: (n) => `${n} kampung lagi masih gelap. Tahan terus.`,
        hasil: { judul: 'Seluruh kota menyala', teks: 'Semua lampu ini berawal dari fluks yang berubah di generatormu.' },
      },
    ],
    akhir: {
      soal: 'Mengapa tegangannya dinaikkan sebelum dikirim jauh?',
      jawab: 'Supaya arus di kabel kecil',
      alasan: 'Daya yang hilang mengikuti kuadrat arus. Arus yang kecil membuat kabelnya hampir tidak panas.',
      pilihan: [
        { teks: 'Supaya lebih cepat sampai', keliru: 'Listrik merambat hampir secepat cahaya pada tegangan berapa pun. Yang dihemat adalah energinya.' },
        { teks: 'Supaya arus di kabel kecil' },
        { teks: 'Supaya dayanya bertambah', keliru: 'Trafo tidak menambah daya. Saat tegangannya naik, arusnya turun dengan perbandingan yang sama.' },
      ],
    },
    tutup: 'Kota ini menyala lagi berkat kamu. Magnet, kumparan, dan trafo bekerja dalam satu rangkaian.',
    lanjut: 'Lihat hasilnya',
  },
]
