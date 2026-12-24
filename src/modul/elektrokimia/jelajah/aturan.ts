/** Isi Robot Penjaga Penyu. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'
import { tetap, type Logam, type Tabung, type Wadah } from '../hitung.ts'

type Pasang = { aksi: string; tugas: string; judul: string; benar: string; keliru: Record<string, string> }

// ---------------------------------------------------------------- 2. Meja reaksi
/** Empat elektron yang dipindahkan: dua untuk satu ion tembaga, lalu masing-masing satu untuk dua ion perak. */
export const PINDAH = [
  { ion: 'Cu', n: 2 },
  { ion: 'Ag', n: 1 },
] as const satisfies readonly { ion: Logam; n: number }[]
export const NASIB = [
  { aksi: 'oksidasi', dari: 'Zn', ke: 'Zn²⁺', tugas: 'Lempeng seng di larutan tembaga: Zn menjadi Zn²⁺. Sengnya bagaimana?', judul: 'Benar, teroksidasi', benar: 'Muatannya naik dari 0 menjadi +2, jadi dua elektronnya pergi. Seng adalah reduktornya.', keliru: 'Bandingkan muatannya sebelum dan sesudah. Apakah elektronnya bertambah atau berkurang?' },
  { aksi: 'reduksi', dari: 'Cu²⁺', ke: 'Cu', tugas: 'Di gelas yang sama, Cu²⁺ menjadi Cu. Ion tembaganya bagaimana?', judul: 'Benar, tereduksi', benar: 'Muatannya turun dari +2 menjadi 0 karena menerima dua elektron. Elektron itulah yang tadi dilepas seng.', keliru: 'Muatan +2 menjadi 0 berarti ada elektron yang masuk. Apa nama perubahan itu?' },
  { aksi: 'reduksi', dari: 'Ag⁺', ke: 'Ag', tugas: 'Kawat tembaga masuk ke larutan perak, lalu Ag⁺ menjadi Ag. Ion peraknya bagaimana?', judul: 'Benar, tereduksi', benar: 'Tiap ion perak menerima satu elektron dari tembaga. Jadi tembaga yang tadi menerima, sekarang memberi.', keliru: 'Lihat ion peraknya saja, bukan kawatnya. Muatannya naik atau turun?' },
  { aksi: 'tetap', dari: 'NO₃⁻', ke: 'NO₃⁻', tugas: 'Di larutan perak itu ada NO₃⁻ sebelum dan sesudah reaksi. Ion nitratnya bagaimana?', judul: 'Benar, tidak berubah', benar: 'Nitrat hanya ikut hadir supaya larutannya netral. Ion seperti ini disebut ion penonton.', keliru: 'Bandingkan rumusnya sebelum dan sesudah. Apakah ada yang berbeda?' },
  { aksi: 'oksidasi', dari: 'Fe', ke: 'Fe²⁺', tugas: 'Di kaki robot, Fe menjadi Fe²⁺. Besinya bagaimana?', judul: 'Benar, teroksidasi', benar: 'Besi memberikan elektronnya kepada oksigen. Itulah langkah pertama menjadi karat.', keliru: 'Muatan besi naik dari 0 menjadi +2. Ke mana elektronnya?' },
] as const satisfies readonly (Soal & { dari: string; ke: string })[]

// ---------------------------------------------------------------- 3. Bengkel sel
export const BAGIAN_SEL = [
  { aksi: 'kawat', nama: 'Kawat tembaga', pendek: 'Kawat' },
  { aksi: 'jembatan', nama: 'Jembatan garam', pendek: 'Jembatan' },
  { aksi: 'sedotan', nama: 'Sedotan plastik', pendek: 'Sedotan' },
] as const
export const PASANG_SEL = [
  { aksi: 'kawat', tugas: 'Elektron seng butuh jalan ke tembaga. Hubungkan kedua logamnya dari atas', judul: 'Elektronnya punya jalan', benar: 'Elektron bebas di dalam logam bisa bergerak lewat kawat. Tetapi lampunya baru berkedip sebentar.', keliru: { jembatan: 'Jembatan garam membawa ion, bukan elektron. Di antara dua logam dibutuhkan penghantar elektron.', sedotan: 'Plastik tidak punya elektron bebas. Lampunya tetap padam.' } },
  { aksi: 'jembatan', tugas: 'Lampunya padam lagi karena larutannya menjadi bermuatan. Sambungkan kedua larutannya', judul: 'Lampunya terus menyala', benar: 'Ion negatif mengalir ke sisi seng, dan ion positif ke sisi tembaga. Kedua larutan tetap netral, jadi elektronnya terus berjalan.', keliru: { kawat: 'Kawat hanya membawa elektron, sedangkan yang menumpuk di larutan adalah ion.', sedotan: 'Sedotan kosong tidak membawa ion apa pun. Muatan di larutannya tetap menumpuk.' } },
] as const satisfies readonly Pasang[]
/** Anodenya seng. Katodenya dinaikkan di tangga potensial sampai voltasenya cukup. */
export const TANGGA = [
  { logam: 'Cu', V: 1.1, untuk: 'Lampu mata' },
  { logam: 'Ag', V: 1.56, untuk: 'Motor leher' },
] as const satisfies readonly { logam: Logam; V: number; untuk: string }[]
export const TEMPAT = [
  { aksi: 'anode', tugas: 'Di mana logamnya berubah menjadi ion?', judul: 'Benar, di anode', benar: 'Anode selalu tempat oksidasi. Atom seng meninggalkan elektronnya di lempeng, lalu larut sebagai Zn²⁺.', keliru: 'Logam menjadi ion berarti kehilangan elektron. Di elektrode mana oksidasi terjadi?' },
  { aksi: 'anode', tugas: 'Dari mana elektron berangkat lewat kawat?', judul: 'Benar, dari anode', benar: 'Elektron ditinggalkan atom seng yang larut, lalu didorong ke kawat. Karena itu anode sel Volta bertanda negatif.', keliru: 'Cari tempat elektron dilepaskan, bukan tempat elektron diterima.' },
  { aksi: 'katode', tugas: 'Di mana atom logam yang baru menempel?', judul: 'Benar, di katode', benar: 'Ion Cu²⁺ di larutan menerima dua elektron dari lempeng ini. Lempeng tembaganya makin tebal.', keliru: 'Atom baru terbentuk saat ion menerima elektron. Ke mana elektronnya tiba?' },
  { aksi: 'jembatan', tugas: 'Bagian mana yang menjaga kedua larutan tetap netral?', judul: 'Benar, jembatan garam', benar: 'Di dalamnya ada ion yang bebas bergerak ke dua arah. Tanpa bagian ini, arusnya berhenti hampir seketika.', keliru: 'Kedua lempeng hanya bertukar elektron. Apa yang membawa ion di antara dua gelas?' },
  { aksi: 'katode', tugas: 'Elektrode mana yang menjadi kutub positif sel ini?', judul: 'Benar, katode', benar: 'Di sel Volta, katode menarik elektron, jadi tandanya positif. Di elektrolisis nanti tandanya terbalik.', keliru: 'Elektron bermuatan negatif dan ditarik ke kutub positif. Ke mana arah jalannya tadi?' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 4. Dada robot
/** Sel kering yang disusun berderet untuk radio robot. */
export const SERI = { sel: 1.5, banyak: 4 } as const
/** Banyaknya putaran engkol sampai akinya penuh. */
export const ENGKOL = 3
export const JENIS = [
  { aksi: 'primer', alat: 'remote', tugas: 'Baterai alkalin di remote televisi, termasuk yang mana?', judul: 'Benar, sekali pakai', benar: 'Reaksinya sulit dibalik, jadi baterai ini tidak dirancang untuk diisi ulang. Kumpulkan yang bekas, jangan dibuang ke pasir.', keliru: 'Kalau baterai remote habis, biasanya kamu mengisinya atau menggantinya?' },
  { aksi: 'sekunder', alat: 'motor', tugas: 'Aki sepeda motor, termasuk yang mana?', judul: 'Benar, isi ulang', benar: 'Saat mesin hidup, alternatornya mengalirkan arus balik ke aki. Pelat timbalnya pulih kembali.', keliru: 'Ingat yang baru saja kamu putar dengan engkol. Apa yang terjadi pada pelatnya?' },
  { aksi: 'sekunder', alat: 'ponsel', tugas: 'Baterai litium ion di ponsel, termasuk yang mana?', judul: 'Benar, isi ulang', benar: 'Ion litiumnya hanya pindah tempat, jadi bisa dikembalikan ratusan kali. Itulah yang kamu geser tadi.', keliru: 'Apa yang kamu lakukan tiap malam saat ponselmu hampir habis?' },
  { aksi: 'bakar', alat: 'bus', tugas: 'Sel di bus hidrogen, gasnya terus dialirkan dari tangki. Termasuk yang mana?', judul: 'Benar, sel bahan bakar', benar: 'Selama hidrogen dan oksigen masuk, arusnya tidak berhenti. Yang keluar hanya air.', keliru: 'Baterai menyimpan bahannya di dalam. Dari mana bahan sel yang ini datang?' },
  { aksi: 'primer', alat: 'jam', tugas: 'Baterai seng karbon di jam dinding, termasuk yang mana?', judul: 'Benar, sekali pakai', benar: 'Kaleng sengnya sendiri yang menjadi anode dan ikut habis. Karena itu baterai lama bisa bocor.', keliru: 'Kaleng sengnya terkikis selama dipakai. Bisakah kaleng itu dibentuk lagi dengan pengisi daya?' },
] as const satisfies readonly (Soal & { alat: string })[]

// ---------------------------------------------------------------- 5. Bak pelapis
export const ISI_BAK = [
  { aksi: 'gir', nama: 'Roda gigi', pendek: 'Roda gigi' },
  { aksi: 'perak', nama: 'Lempeng perak', pendek: 'Perak' },
  { aksi: 'karbon', nama: 'Batang karbon', pendek: 'Karbon' },
] as const
export const PASANG_BAK = [
  { aksi: 'gir', tugas: 'Larutannya berisi ion perak. Gantung yang ingin dilapisi di kutub negatif', judul: 'Roda gigi di katode', benar: 'Kutub negatif memberi elektron. Ion Ag⁺ datang ke sini, menerima elektron, lalu menempel.', keliru: { perak: 'Lempeng peraknya hanya makin tebal, dan giginya tidak terlapisi.', karbon: 'Sekarang karbonnya yang berlapis perak. Mana benda yang ingin dilapisi?' } },
  { aksi: 'perak', tugas: 'Ion perak di larutan akan terus berkurang. Gantung penggantinya di kutub positif', judul: 'Perak di anode', benar: 'Lempeng ini melepas elektron dan larut menjadi Ag⁺. Jadi ion yang menempel di roda gigi selalu diganti.', keliru: { karbon: 'Arusnya tetap jalan, tetapi karbon tidak melepas ion perak. Larutannya lama-lama kehabisan Ag⁺.', gir: 'Roda gigi di kutub positif malah kehilangan atom. Tempatnya sudah benar di kutub negatif.' } },
] as const satisfies readonly Pasang[]
/** Arus yang mengendapkan sekitar 4 g perak dalam satu jam. */
export const LAPIS = { logam: 'Ag', jam: 1, gram: 4, awal: 0.3, dari: 0.1, sampai: 2, sasaran: 1 } as const
export const HASIL = [
  { aksi: 'logam', wadah: 'tembaga', kutub: 'katode', tugas: 'Larutan CuSO₄, elektrode karbon. Apa yang terjadi di katode?', judul: 'Benar, tembaga mengendap', benar: 'Ion Cu²⁺ lebih mudah menerima elektron daripada air. Batang karbonnya berlapis tembaga.', keliru: 'Bandingkan Cu²⁺ dengan air. Mana yang lebih mudah tereduksi?' },
  { aksi: 'gas', wadah: 'tembaga', kutub: 'anode', tugas: 'Masih di CuSO₄ dengan karbon. Apa yang terjadi di anode?', judul: 'Benar, gas oksigen', benar: 'Sulfat sangat sulit dioksidasi, jadi airlah yang melepas elektron. Hasilnya gelembung O₂ dan ion H⁺.', keliru: 'Karbon tidak larut, dan sulfat sulit dioksidasi. Apa lagi yang ada di larutan?' },
  { aksi: 'gas', wadah: 'garam', kutub: 'katode', tugas: 'Larutan garam dapur, elektrode karbon. Apa yang terjadi di katode?', judul: 'Benar, gas hidrogen', benar: 'Potensial Na⁺ sangat rendah, jadi air yang menerima elektron. Hasilnya H₂ dan larutan yang basa.', keliru: 'Logam natrium tidak pernah terbentuk selama masih ada air. Lalu apa yang tereduksi?' },
  { aksi: 'logam', wadah: 'leleh', kutub: 'katode', tugas: 'Garamnya sekarang dilelehkan, tanpa air. Apa yang terjadi di katode?', judul: 'Benar, natrium terbentuk', benar: 'Tidak ada air yang menyaingi, jadi Na⁺ menerima elektron. Dengan cara serupa, aluminium dibuat dari lelehan oksidanya.', keliru: 'Tidak ada air sama sekali di wadah ini. Ion positif apa yang tersisa?' },
  { aksi: 'larut', wadah: 'murni', kutub: 'anode', tugas: 'Larutan CuSO₄, tetapi anodenya batang tembaga. Apa yang terjadi di anode?', judul: 'Benar, anodenya larut', benar: 'Atom tembaga melepas elektron lebih mudah daripada air. Cara ini dipakai untuk memurnikan tembaga.', keliru: 'Elektrodenya bukan karbon lagi. Bisakah tembaga sendiri melepas elektron?' },
] as const satisfies readonly (Soal & { wadah: Wadah; kutub: 'katode' | 'anode' })[]

// ---------------------------------------------------------------- 6. Kaki robot
export const PELINDUNG = [
  { aksi: 'seng', nama: 'Seng', pendek: 'Seng', logam: 'Zn' },
  { aksi: 'tembaga', nama: 'Tembaga', pendek: 'Tembaga', logam: 'Cu' },
  { aksi: 'timah', nama: 'Timah', pendek: 'Timah', logam: 'Sn' },
] as const satisfies readonly { aksi: string; nama: string; pendek: string; logam: Logam }[]
export const PASANG_PELINDUNG = [
  { aksi: 'seng', tugas: 'Kaki besinya sering terendam air laut. Tempelkan logam yang mau terkikis lebih dulu', judul: 'Seng menjadi korban', benar: 'Seng lebih mudah melepas elektron daripada besi, jadi kaki robotnya menjadi katode. Ganti sengnya kalau sudah hampir habis.', keliru: { tembaga: 'Tembaga malah menarik elektron besi, jadi kakinya lebih cepat berkarat.', timah: 'Potensial timah lebih besar daripada besi. Besinya yang akan terkikis lebih dulu.' } },
  { aksi: 'timah', tugas: 'Kaleng pakan tukik juga dari besi. Pasang pelapis yang umum dipakai untuk kaleng makanan', judul: 'Berlapis timah', benar: 'Timah lambat bereaksi dengan makanan dan menutup besinya rapat. Kalau tergores, besi di bawahnya justru cepat berkarat.', keliru: { seng: 'Seng melindungi besi, tetapi mudah larut di makanan yang asam.', tembaga: 'Tembaga juga bisa larut ke makanan yang asam, dan goresannya membuat besi cepat berkarat.' } },
] as const satisfies readonly Pasang[]
/** Dibandingkan dengan paku di air biasa. `bilas` dibandingkan dengan kaki yang dibiarkan basah air laut. */
export const LAJU = [
  { aksi: 'cepat', tabung: 'garam', tugas: 'Paku di air laut, dibanding paku di air tawar?', judul: 'Benar, lebih cepat', benar: 'Ion di air laut membuat arus kecil di permukaan besi mengalir lebih lancar. Itulah nasib kaki robot tadi.', keliru: 'Air laut penuh ion. Apa pengaruhnya pada arus di permukaan besi?' },
  { aksi: 'cepat', tabung: 'tembaga', tugas: 'Paku yang dililit kawat tembaga, dibanding paku biasa?', judul: 'Benar, lebih cepat', benar: 'Tembaga menjadi katode dan terus menerima elektron besi. Karena itu pipa besi dan tembaga tidak disambung langsung.', keliru: 'Bandingkan potensial besi dan tembaga. Siapa yang menjadi anode?' },
  { aksi: 'tidak', tabung: 'minyak', tugas: 'Paku di air yang sudah dididihkan, lalu ditutup minyak. Bagaimana karatnya?', judul: 'Benar, tidak berkarat', benar: 'Mendidihkan air mengusir oksigennya, dan minyak mencegahnya masuk lagi. Air saja tidak cukup untuk membuat karat.', keliru: 'Karat butuh dua hal sekaligus. Mana yang hilang dari tabung ini?' },
  { aksi: 'lambat', tabung: 'bilas', tugas: 'Kaki robot dibilas air tawar dan dikeringkan tiap pagi, dibanding dibiarkan asin?', judul: 'Benar, lebih lambat', benar: 'Garam dan airnya berkurang, jadi karatnya melambat. Belum berhenti, karena udara pantai tetap lembap.', keliru: 'Garamnya hilang, tetapi udara lembap masih ada. Jadi berhenti atau hanya melambat?' },
  { aksi: 'tidak', tabung: 'seng', tugas: 'Paku yang dililit pita seng di air. Bagaimana karat besinya?', judul: 'Benar, tidak berkarat', benar: 'Selama sengnya masih ada, seng yang terkikis dan besinya menjadi katode. Persis seperti kaki robotmu sekarang.', keliru: 'Ingat balok di kaki robot. Siapa yang terkikis lebih dulu?' },
] as const satisfies readonly (Soal & { tabung: Tabung | 'bilas' })[]

/** Menilai benda yang dipilih dari sebuah rak. */
const nilaiRak = (daftar: readonly Pasang[]) => (aksi: string, n: number) => {
  const x = daftar[n]
  if (aksi === x.aksi) return { benar: true, judul: x.judul, teks: x.benar }
  return aksi in x.keliru ? { benar: false, teks: x.keliru[aksi] } : null
}

export const RUANG: RuangMain[] = [
  {
    id: 'pantai',
    nama: 'Pantai penyu',
    fase: 'Robot yang berhenti',
    latar: '--latar-molekul',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Cari tahu kenapa robot penjaga penyu berhenti',
    temuan: [
      { id: 'robot', nama: 'Robot penjaga', isi: 'Ia menjaga sarang penyu tiap malam, sampai lampunya padam minggu lalu. Kamu mekanik yang baru.' },
      { id: 'karat', nama: 'Kaki yang berkarat', isi: 'Atom besi di sini kehilangan elektron kepada oksigen. Angin laut yang asin membuatnya makin cepat.' },
      { id: 'baterai', nama: 'Kotak aki', isi: 'Enam sel aki berderet di dalamnya, dan semuanya kosong. Tiap sel yang penuh memberi 2 V.' },
      { id: 'tambak', nama: 'Tambak garam', isi: 'Airnya penuh ion natrium dan klorida yang bebas bergerak. Petani menunggu airnya menguap sampai tersisa garam.' },
      { id: 'perahu', nama: 'Perahu besi', isi: 'Di lambungnya menempel balok seng yang sudah keropos. Lambung besinya sendiri masih mulus.' },
      { id: 'panel', nama: 'Panel surya', isi: 'Panel ini mengubah cahaya menjadi listrik. Listriknya dipakai untuk mengisi ulang aki di siang hari.' },
    ],
    tanya: [
      { soal: 'Tunjukkan tempat logam sedang teroksidasi menjadi karat', jawab: 'karat', alasan: 'Kehilangan elektron disebut oksidasi. Cokelat kemerahan itu oksida besi yang mengikat air.' },
      { soal: 'Tunjukkan cairan yang bisa menghantarkan listrik', jawab: 'tambak', alasan: 'Di dalam cairan, muatan dibawa oleh ion. Cairan seperti ini disebut elektrolit.' },
      { soal: 'Tunjukkan benda yang dilindungi logam korban', jawab: 'perahu', alasan: 'Balok sengnya terkikis lebih dulu, jadi lambung besinya selamat. Nanti kamu memasang yang sama di kaki robot.' },
    ],
    tutup: 'Ada dua masalah: akinya kosong dan kakinya berkarat. Keduanya soal elektron yang berpindah, jadi mulailah dari meja reaksi.',
    lanjut: 'Ke meja reaksi',
  },
  {
    id: 'redoks',
    nama: 'Meja reaksi',
    fase: 'Siapa memberi, siapa menerima',
    latar: '--latar-sel',
    guna: { kepal: 'mencelupkan logam', telapak: 'mempercepat waktu', cubit: 'memindahkan elektron', tunjuk: 'teroksidasi', dua: 'tereduksi', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada lempengnya, lalu ayunkan naik turun.', lalu: 'Sekarang ayunkan naik turun.', ayun: 'naik' },
      cubit: { cara: 'Cubit elektronnya, geser ke ion yang bertanda, lalu buka jarimu.', lalu: 'Geser ke ion yang bertanda, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'mempercepat waktu', cara: 'Tahan di mana saja sampai reaksinya selesai.', peraga: 'telapak' },
      seret: { guna: 'memindahkan elektron', cara: 'Seret elektron ini ke ion yang bertanda.' },
    },
    misi: 'Ikuti elektron yang berpindah dari satu zat ke zat lain',
    langkah: [
      {
        id: 'celup',
        teks: 'Celupkan lempeng seng ke larutan tembaga',
        fase: 'Seng dan tembaga',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada lempengnya, lalu turunkan sampai tercelup.', lain: 'Seret lempengnya ke bawah sampai tercelup.' },
        hasil: { judul: 'Lempengnya tercelup', teks: 'Warna biru larutan ini berasal dari ion Cu²⁺. Perhatikan warnanya, dan permukaan sengnya.' },
      },
      {
        id: 'tunggu',
        teks: 'Percepat waktu sampai warna birunya pudar',
        fase: 'Birunya memudar',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 4,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai birunya pudar.', lain: 'Tahan di mana saja sampai birunya pudar.' },
        hasil: { judul: 'Tembaganya pindah ke lempeng', teks: 'Ion Cu²⁺ yang biru berkurang karena berubah menjadi logam tembaga. Sengnya larut sebagai Zn²⁺ yang tidak berwarna.' },
      },
      {
        id: 'elektron',
        teks: 'Pindahkan elektron seng ke ion yang membutuhkan',
        fase: 'Elektron dihitung',
        kali: 4,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu elektron seng',
        ke: 'ion yang membutuhkan',
        tugas: (n) => ['Satu atom seng melepas dua elektron. Berikan yang pertama ke ion Cu²⁺', 'Ion tembaganya masih kurang satu elektron. Berikan yang kedua', 'Sekarang larutannya berisi ion Ag⁺. Berikan satu elektron ke salah satu ionnya', 'Ion perak itu sudah netral. Berikan elektron terakhir ke ion perak yang lain'][n],
        sisa: (n) => ['', 'Satu Ag⁺ hanya butuh satu elektron. Sengnya masih punya satu lagi.', 'Dua elektron untuk satu Cu²⁺, jadi tembaganya netral. Berapa yang dibutuhkan Ag⁺?', 'Ionnya menerima elektron, tetapi belum netral.'][n],
        hasil: { judul: 'Dilepas dua, diterima dua', teks: 'Satu atom seng cukup untuk satu Cu²⁺, atau untuk dua Ag⁺. Elektron yang dilepas selalu sama banyak dengan yang diterima.' },
        lain: {
          penonton: { nada: 'info', teks: 'Ion negatif ini hanya penonton dan tidak butuh elektron. Cari ion yang muatannya positif.' },
          penuh: { nada: 'info', teks: 'Atom ini sudah netral. Berikan elektronnya ke ion yang masih bermuatan positif.' },
          luar: { nada: 'info', teks: 'Lepaskan tepat di atas ionnya.' },
        },
      },
      {
        id: 'nasib',
        teks: 'Tentukan nasib zatnya',
        fase: 'Oksidasi, reduksi, atau tetap',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari teroksidasi, dua jari tereduksi, telapak tetap.', lain: 'Pilih teroksidasi, tereduksi, atau tetap.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'oksidasi', teks: 'Teroksidasi' },
          { isyarat: 'dua', aksi: 'reduksi', teks: 'Tereduksi' },
          { isyarat: 'telapak', aksi: 'tetap', teks: 'Tetap' },
        ],
        ...jawabSoal(NASIB, ['oksidasi', 'reduksi', 'tetap']),
      },
    ],
    akhir: {
      soal: 'Lempeng tembaga dicelupkan ke larutan seng sulfat. Kenapa tidak terjadi apa-apa?',
      jawab: 'Tembaga lebih sulit melepas elektron daripada seng',
      alasan: 'Elektron hanya berpindah dengan sendirinya dari logam yang lebih mudah melepasnya. Untuk arah sebaliknya dibutuhkan listrik dari luar.',
      pilihan: [
        { teks: 'Tembaga tidak punya elektron', keliru: 'Semua logam punya elektron. Pertanyaannya, seberapa mudah elektron itu dilepas.' },
        { teks: 'Larutannya kurang pekat', keliru: 'Dipekatkan pun hasilnya sama. Bandingkan logam mana yang lebih mudah melepas elektron.' },
        { teks: 'Tembaga lebih sulit melepas elektron daripada seng' },
      ],
    },
    tutup: 'Di gelas tadi elektronnya langsung melompat, jadi tidak bisa dipakai. Sekarang pisahkan kedua logamnya supaya elektron lewat kawat.',
    lanjut: 'Ke bengkel sel',
  },
  {
    id: 'sel',
    nama: 'Bengkel sel',
    fase: 'Sel Volta',
    latar: '--latar-medan',
    guna: { cubit: 'memasang bagian', telapak: 'mengalirkan elektron', kepal: 'menaikkan logam', tunjuk: 'anode', dua: 'katode', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit bagiannya, geser ke tempat yang bertanda, lalu buka jarimu.', lalu: 'Geser ke tempat yang bertanda, lalu buka jarimu.' },
      telapak: { cara: 'Buka telapakmu, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      kepal: { cara: 'Kepalkan tangan pada penunjuknya, lalu ayunkan naik turun.', lalu: 'Sekarang ayunkan naik turun.', ayun: 'naik' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memasang bagian', cara: 'Seret bagian ini ke tempat yang bertanda.' } },
    misi: 'Susun sel Volta untuk kepala robot',
    langkah: [
      {
        id: 'rakit',
        teks: 'Lengkapi selnya sampai lampunya menyala terus',
        fase: 'Kawat dan jembatan',
        kali: PASANG_SEL.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu bagian dari rak',
        ke: 'tempat yang bertanda',
        tugas: (n) => PASANG_SEL[n].tugas,
        nilai: nilaiRak(PASANG_SEL),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang bertanda di selnya.' } },
      },
      {
        id: 'alir',
        teks: 'Antar elektron lewat kawat ke tembaga',
        fase: 'Elektron di kawat, ion di jembatan',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu geser ke kanan mengikuti elektronnya.', lain: 'Seret elektronnya ke kanan sepanjang kawat.' },
        hasil: { judul: 'Tiga hal terjadi bersama', teks: 'Seng larut di kiri, tembaga menebal di kanan, dan ion bergeser di jembatan garam. Kalau satu berhenti, semuanya berhenti.' },
      },
      {
        id: 'tangga',
        teks: 'Pilih katode sampai voltasenya cukup',
        fase: 'Tangga potensial',
        kali: TANGGA.length,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada penunjuknya, naikkan sampai voltasenya pas, lalu tahan.', lain: 'Seret penunjuknya ke atas sampai voltasenya pas, lalu diamkan.' },
        tugas: (n) => `${TANGGA[n].untuk} butuh ${tetap(TANGGA[n].V)} V, dan anodenya tetap seng. Naikkan katodenya sampai pas`,
        sisa: () => 'Tembaga memberi 1,10 V, jadi lampu matanya menyala. Naikkan lagi untuk motor lehernya.',
        hasil: { judul: 'Perak memberi 1,56 V', teks: 'Voltase sel sama dengan jarak kedua logam di tangga potensial. Hitungannya, 0,80 dikurangi −0,76.' },
      },
      {
        id: 'tempat',
        teks: 'Tunjukkan bagian selnya',
        fase: 'Anode, katode, jembatan',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari anode, dua jari katode, telapak jembatan garam.', lain: 'Pilih anode, katode, atau jembatan garam.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'anode', teks: 'Anode' },
          { isyarat: 'dua', aksi: 'katode', teks: 'Katode' },
          { isyarat: 'telapak', aksi: 'jembatan', teks: 'Jembatan garam' },
        ],
        ...jawabSoal(TEMPAT, ['anode', 'katode', 'jembatan']),
      },
    ],
    akhir: {
      soal: 'Voltase sel seng dan perak 1,56 V. Bagaimana kalau lempeng sengnya dibuat dua kali lebih besar?',
      jawab: 'Voltasenya tetap 1,56 V, tetapi tahan lebih lama',
      alasan: 'Voltase ditentukan jenis logamnya, bukan ukurannya. Lempeng yang lebih besar hanya punya lebih banyak atom untuk dilepas.',
      pilihan: [
        { teks: 'Voltasenya tetap 1,56 V, tetapi tahan lebih lama' },
        { teks: 'Voltasenya menjadi 3,12 V', keliru: 'Jarak di tangga potensial tidak berubah karena ukuran lempengnya. Voltase baru naik kalau selnya disusun seri.' },
        { teks: 'Voltasenya turun setengah', keliru: 'Jenis logamnya masih sama. Apa yang menentukan letak logam di tangga potensial?' },
      ],
    },
    tutup: 'Kepala robotnya sudah bisa menoleh, tetapi dayanya kecil. Untuk badannya dibutuhkan baterai sungguhan.',
    lanjut: 'Ke dada robot',
  },
  {
    id: 'baterai',
    nama: 'Dada robot',
    fase: 'Baterai',
    latar: '--latar-kota',
    guna: { cubit: 'memasang sel', kepal: 'memutar engkol', telapak: 'menggeser ion litium', tunjuk: 'sekali pakai', dua: 'isi ulang', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit selnya, geser ke tempat yang kosong, lalu buka jarimu.', lalu: 'Geser ke tempat yang kosong, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada engkolnya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
      telapak: { cara: 'Buka telapakmu, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memasang sel', cara: 'Seret sel ini ke tempat yang kosong.' } },
    misi: 'Hidupkan lagi semua baterai robot',
    langkah: [
      {
        id: 'seri',
        teks: 'Susun sel kering untuk radio robot',
        fase: 'Seri menambah voltase',
        kali: SERI.banyak,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu sel',
        ke: 'tempat yang kosong',
        tugas: (n) => (n ? `Baru ${tetap(n * SERI.sel, 1)} V, dan radionya butuh 6 V. Pasang sel berikutnya` : 'Radionya butuh 6 V, sedangkan satu sel hanya 1,5 V. Pasang selnya berderet'),
        sisa: (n) => `Kutub positif bertemu kutub negatif, jadi voltasenya dijumlahkan. Tinggal ${n} sel lagi.`,
        hasil: { judul: 'Pas 6 volt', teks: 'Empat sel 1,5 V disusun seri, dan radionya hidup. Kalau disusun paralel, voltasenya tetap 1,5 V.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang kosong di wadahnya.' } },
      },
      {
        id: 'isi',
        teks: 'Isi ulang akinya dengan engkol',
        fase: 'Reaksi yang dibalik',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada engkolnya, lalu putar searah jarum jam sampai penuh.', lain: 'Seret gagang engkolnya memutar searah jarum jam sampai penuh.' },
        hasil: { judul: 'Akinya penuh', teks: 'Listrik dari engkol memaksa reaksinya berbalik. Lapisan timbal sulfat hilang dari pelat, dan asamnya pekat lagi.' },
      },
      {
        id: 'litium',
        teks: 'Geser ion litium di baterai lengan',
        fase: 'Ion yang bolak-balik',
        kali: 2,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu geser ionnya ke sisi seberang.', lain: 'Seret ionnya ke sisi seberang.' },
        tugas: (n) => (n ? 'Sekarang baterainya dipakai. Geser ionnya kembali ke oksida logam di kanan' : 'Isi dulu baterai lengannya. Geser semua ion litium ke grafit di kiri'),
        sisa: () => 'Ion litium sudah terselip di antara lapisan grafit. Baterainya penuh dan siap dipakai.',
        hasil: { judul: 'Lengannya bergerak', teks: 'Ion berjalan di dalam baterai, sedangkan elektronnya memutar lewat kawat. Karena itu motor lengannya mendapat arus.' },
      },
      {
        id: 'jenis',
        teks: 'Kelompokkan baterainya',
        fase: 'Sekali pakai, isi ulang, bahan bakar',
        isyarat: 'dua',
        cara: { tangan: 'Satu jari sekali pakai, dua jari isi ulang, telapak sel bahan bakar.', lain: 'Pilih jenis baterainya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'primer', teks: 'Sekali pakai' },
          { isyarat: 'dua', aksi: 'sekunder', teks: 'Isi ulang' },
          { isyarat: 'telapak', aksi: 'bakar', teks: 'Sel bahan bakar' },
        ],
        ...jawabSoal(JENIS, ['primer', 'sekunder', 'bakar']),
      },
    ],
    akhir: {
      soal: 'Apa yang sebenarnya dilakukan pengisi daya pada baterai?',
      jawab: 'Memaksa reaksinya berjalan ke arah sebaliknya',
      alasan: 'Saat dipakai, reaksinya berjalan sendiri dan memberi energi. Saat diisi, energi dari luar mengembalikan zat semula.',
      pilihan: [
        { teks: 'Menuangkan elektron baru ke baterai', keliru: 'Jumlah elektron di baterai tetap. Yang masuk di satu kutub keluar dari kutub yang lain.' },
        { teks: 'Memaksa reaksinya berjalan ke arah sebaliknya' },
        { teks: 'Mendinginkan larutannya supaya awet', keliru: 'Suhu bukan tujuannya, malah baterai biasanya menghangat. Ingat apa yang terjadi pada pelat aki tadi.' },
      ],
    },
    tutup: 'Dayanya sudah penuh, tetapi roda gigi di pinggangnya aus. Lapisi dengan perak di bak sebelah.',
    lanjut: 'Ke bak pelapis',
  },
  {
    id: 'sepuh',
    nama: 'Bak pelapis',
    fase: 'Elektrolisis',
    latar: '--latar-sel',
    guna: { cubit: 'menggantung benda', kepal: 'memutar pengatur arus', dua: 'menyalakan arus', tunjuk: 'logam mengendap', telapak: 'gas keluar', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit bendanya, geser ke pengait yang bertanda, lalu buka jarimu.', lalu: 'Geser ke pengait yang bertanda, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada kenopnya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menyalakan arus', cara: 'Tahan di mana saja selama arusnya mengalir.', peraga: 'dua' },
      seret: { guna: 'menggantung benda', cara: 'Seret benda ini ke pengait yang bertanda.' },
    },
    misi: 'Lapisi roda gigi robot dengan 4 g perak',
    langkah: [
      {
        id: 'gantung',
        teks: 'Gantung benda di kutub yang tepat',
        fase: 'Katode dan anode',
        kali: PASANG_BAK.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu benda dari rak',
        ke: 'pengait yang bertanda',
        tugas: (n) => PASANG_BAK[n].tugas,
        nilai: nilaiRak(PASANG_BAK),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di pengait yang bertanda.' } },
      },
      {
        id: 'arus',
        teks: 'Atur arusnya supaya 4 g perak menempel dalam satu jam',
        fase: 'Hukum Faraday',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada kenopnya, putar sampai massanya 4 g, lalu tahan.', lain: 'Seret kenopnya memutar sampai massanya 4 g, lalu diamkan.' },
        hasil: { judul: 'Arusnya 1 ampere', teks: 'Dalam satu jam lewat 3.600 coulomb. Muatan dua kali lipat berarti perak dua kali lipat.' },
      },
      {
        id: 'lapis',
        teks: 'Nyalakan arusnya selama satu jam',
        fase: 'Atom demi atom',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 4.4,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai jamnya berputar penuh.', lain: 'Tahan di mana saja sampai jamnya berputar penuh.' },
        hasil: { judul: 'Roda giginya berkilau', teks: 'Lempeng peraknya berkurang sebanyak yang menempel di roda gigi. Di larutan, banyaknya ion perak tetap.' },
      },
      {
        id: 'hasil',
        teks: 'Ramalkan hasil elektrolisisnya',
        fase: 'Siapa yang menang?',
        isyarat: 'telapak',
        cara: { tangan: 'Satu jari logam mengendap, telapak gas keluar, dua jari elektrodenya larut.', lain: 'Pilih yang terjadi di elektrode itu.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'logam', teks: 'Logam terbentuk' },
          { isyarat: 'telapak', aksi: 'gas', teks: 'Gas keluar' },
          { isyarat: 'dua', aksi: 'larut', teks: 'Elektrode larut' },
        ],
        ...jawabSoal(HASIL, ['logam', 'gas', 'larut']),
      },
    ],
    akhir: {
      soal: 'Roda gigi berikutnya butuh perak dua kali lebih banyak, dengan arus yang sama. Apa yang diubah?',
      jawab: 'Waktunya dibuat dua kali lebih lama',
      alasan: 'Massa endapan sebanding dengan muatan, dan muatan adalah arus dikali waktu. Jadi 1 A selama 2 jam menghasilkan sekitar 8 g.',
      pilihan: [
        { teks: 'Larutannya dibuat dua kali lebih banyak', keliru: 'Yang dihitung elektron yang lewat, bukan volume larutannya. Muatan bergantung pada apa saja?' },
        { teks: 'Kutub baterainya dibalik', keliru: 'Kalau dibalik, perak di roda gigi malah larut lagi. Ingat, benda yang dilapisi harus di kutub negatif.' },
        { teks: 'Waktunya dibuat dua kali lebih lama' },
      ],
    },
    tutup: 'Roda giginya sudah kembali ke pinggang robot. Tinggal satu musuh lagi, yaitu karat di kakinya.',
    lanjut: 'Ke kaki robot',
  },
  {
    id: 'karat',
    nama: 'Kaki robot',
    fase: 'Korosi',
    latar: '--latar-molekul',
    guna: { kepal: 'menggosok karat', cubit: 'memasang logam', telapak: 'mengecat', dua: 'menyalakan robot', tunjuk: 'lebih lambat', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada sikatnya, lalu gosok ke kiri dan kanan.', lalu: 'Sekarang gosok ke kiri dan kanan.', ayun: 'geser' },
      cubit: { cara: 'Cubit logamnya, geser ke tempat yang bertanda, lalu buka jarimu.', lalu: 'Geser ke tempat yang bertanda, lalu buka jarimu.' },
      telapak: { cara: 'Buka telapakmu, lalu ayunkan naik turun.', lalu: 'Sekarang ayunkan naik turun.', ayun: 'naik' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menyalakan robot', cara: 'Tahan di mana saja sampai robotnya bangun.', peraga: 'dua' },
      seret: { guna: 'memasang logam', cara: 'Seret logam ini ke tempat yang bertanda.' },
    },
    misi: 'Hentikan karatnya, lalu bangunkan robotnya',
    langkah: [
      {
        id: 'gosok',
        teks: 'Gosok karat di kaki robot sampai bersih',
        fase: 'Buang karatnya',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada sikatnya, lalu gosok ke kiri dan kanan.', lain: 'Seret sikatnya ke kiri dan kanan.' },
        hasil: { judul: 'Besinya terlihat lagi', teks: 'Karat berpori, jadi air dan oksigen tetap masuk ke besi di bawahnya. Karena itu karat harus dibuang sebelum dilapisi.' },
      },
      {
        id: 'korban',
        teks: 'Pilih logam pelindung yang tepat',
        fase: 'Logam korban',
        kali: PASANG_PELINDUNG.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu logam dari rak',
        ke: 'tempat yang bertanda',
        tugas: (n) => PASANG_PELINDUNG[n].tugas,
        nilai: nilaiRak(PASANG_PELINDUNG),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang bertanda.' } },
      },
      {
        id: 'cat',
        teks: 'Cat badan robot sampai rata',
        fase: 'Tutup dari udara dan air',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu ayunkan naik turun sampai badannya rata.', lain: 'Seret rolnya naik turun sampai badannya rata.' },
        hasil: { judul: 'Besinya tertutup rapat', teks: 'Karat butuh air dan oksigen sekaligus, dan cat menahan keduanya. Kalau tergores, balok sengnya masih berjaga.' },
      },
      {
        id: 'bangun',
        teks: 'Nyalakan robotnya',
        fase: 'Kembali berjaga',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 4,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai robotnya bangun.', lain: 'Tahan di mana saja sampai robotnya bangun.' },
        hasil: { judul: 'Robotnya bangun', teks: 'Akinya memberi arus, giginya berputar, dan kakinya terlindungi. Tukik pertama malam ini sudah keluar dari pasir.' },
      },
      {
        id: 'laju',
        teks: 'Ramalkan laju karatnya',
        fase: 'Cepat, lambat, atau tidak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Telapak lebih cepat, satu jari lebih lambat, dua jari tidak berkarat.', lain: 'Pilih lebih cepat, lebih lambat, atau tidak berkarat.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'cepat', teks: 'Lebih cepat' },
          { isyarat: 'tunjuk', aksi: 'lambat', teks: 'Lebih lambat' },
          { isyarat: 'dua', aksi: 'tidak', teks: 'Tidak berkarat' },
        ],
        ...jawabSoal(LAJU, ['cepat', 'lambat', 'tidak']),
      },
    ],
    akhir: {
      soal: 'Baterai, bak pelapis, dan karat. Apa yang sama dari ketiganya?',
      jawab: 'Elektron berpindah dari satu zat ke zat lain',
      alasan: 'Selalu ada yang teroksidasi di anode dan yang tereduksi di katode. Bedanya hanya apakah reaksinya berjalan sendiri atau dipaksa listrik.',
      pilihan: [
        { teks: 'Semuanya butuh listrik dari luar', keliru: 'Hanya bak pelapis yang butuh. Baterai malah menghasilkan listrik, dan karat berjalan sendiri.' },
        { teks: 'Elektron berpindah dari satu zat ke zat lain' },
        { teks: 'Semuanya hanya terjadi di air laut', keliru: 'Bateraimu bekerja tanpa air laut. Cari hal yang terjadi di ketiga ruang tadi.' },
      ],
    },
    tutup: 'Lampu robotnya menyala lagi di tepi pantai. Malam ini sarang penyu aman, berkat elektron yang kamu atur.',
    lanjut: 'Lihat hasilnya',
  },
]

export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
