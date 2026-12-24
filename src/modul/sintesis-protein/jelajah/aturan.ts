/** Isi Pabrik Insulin. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'
import { PESAN, asam, kodon, namaAsam, pasangan, singkat, type BasaRna, type Mutasi } from '../hitung.ts'

/** Lima basa pertama untai cetakan gen insulin, yang dipasangi satu per satu. */
export const CETAKAN = ['T', 'A', 'C', 'C', 'G'] as const
/** Basa yang tersedia di rak. Timin sengaja ikut, karena RNA tidak memakainya. */
export const BASA_RAK = ['A', 'U', 'G', 'C', 'T'] as const
const NAMA_BASA: Record<string, string> = { A: 'adenin', U: 'urasil', G: 'guanin', C: 'sitosin', T: 'timin' }

export const BEDA = [
  { aksi: 'RNA', tugas: 'Memakai urasil. DNA atau RNA?', judul: 'Benar, RNA', benar: 'DNA memakai timin di tempat yang sama. Itu sebabnya timin di rak tadi tidak pernah cocok.', keliru: 'Ingat basa di rak tadi. Yang satu ini hanya cocok untuk salinannya.' },
  { aksi: 'DNA', tugas: 'Tetap tinggal di dalam inti. DNA atau RNA?', judul: 'Benar, DNA', benar: 'Aslinya disimpan aman. Yang keluar hanya salinannya.', keliru: 'Pikirkan buku resep dan salinannya. Yang boleh dibawa pergi hanya salinannya.' },
  { aksi: 'DNA', tugas: 'Dua untai yang saling berpilin. DNA atau RNA?', judul: 'Benar, DNA', benar: 'Dua untainya saling melengkapi. Kamu tadi harus membukanya dulu sebelum menyalin.', keliru: 'Hitung untainya. Salinan yang kamu buat tadi hanya satu untai.' },
  { aksi: 'RNA', tugas: 'Dibuat saat dibutuhkan, lalu dihancurkan. DNA atau RNA?', judul: 'Benar, RNA', benar: 'mRNA hanya pesan sementara. Dengan begitu, sel bisa berhenti membuat protein yang tidak lagi diperlukan.', keliru: 'Petunjuk aslinya disimpan seumur hidup sel. Yang sementara adalah pesannya.' },
] as const satisfies readonly Soal[]

/** `bagian`: yang ditunjuk panah di pesan yang belum disunting. */
export const PILAH = [
  { bagian: 'intron1', aksi: 'buang', tugas: 'Ruas ini diawali GU dan diakhiri AG. Simpan atau buang?', judul: 'Benar, intron', benar: 'GU di awal dan AG di akhir adalah tanda potong. Spliseosom mencari tanda itu.', keliru: 'GU dan AG di kedua ujungnya adalah tanda potong. Ruas seperti ini disebut intron.' },
  { bagian: 'ekson2', aksi: 'simpan', tugas: 'Ekson 2, berisi kodon untuk protein. Simpan atau buang?', judul: 'Benar, disimpan', benar: 'Ekson adalah ruas yang tetap ada di mRNA matang.', keliru: 'Kalau ruas ini hilang, sebagian petunjuk proteinnya ikut hilang.' },
  { bagian: 'ekor', aksi: 'simpan', tugas: 'Ekor yang baru kamu pasang. Simpan atau buang?', judul: 'Benar, disimpan', benar: 'Ekor memperlambat perusakan mRNA. Pesannya jadi bertahan lebih lama.', keliru: 'Ekornya memang bukan kodon, tetapi pesannya cepat rusak tanpa ekor.' },
  { bagian: 'intron2', aksi: 'buang', tugas: 'Ruas kelabu di antara ekson 2 dan ekson 3. Simpan atau buang?', judul: 'Benar, intron juga', benar: 'Gen insulin punya dua intron, dan keduanya harus dibuang.', keliru: 'Lihat ujungnya: GU dan AG lagi. Tandanya sama dengan ruas pertama tadi.' },
] as const satisfies readonly (Soal & { bagian: string })[]

/** Kodon yang harus dilayani siswa, dan tiga tRNA yang menunggu di rak pada tiap giliran. */
export const GILIRAN = [
  { kodon: 'GCC', rak: ['CUG', 'GCC', 'UGG'] },
  { kodon: 'CUG', rak: ['UGG', 'AAC', 'CUG'] },
  { kodon: 'UGG', rak: ['UGG', 'CUG', 'GCC'] },
  { kodon: 'AAC', rak: ['CUG', 'AAC', 'GCC'] },
] as const
/** Nama tindakan untuk tRNA pembaca kodon itu. */
export const muatan = (k: string) => singkat(asam(k))
const eja = (k: string) => [...k].join(' ')

export const TANDA = [
  { kodon: 'UGG', aksi: 'lanjut', tugas: 'Kodonnya UGG. Lanjut atau berhenti?', judul: 'Benar, lanjut', benar: 'UGG berarti triptofan. Kodon ini satu-satunya untuk triptofan.', keliru: 'Mirip UGA, tetapi huruf ketiganya G. Kamu baru saja mengantar tRNA untuk kodon ini.' },
  { kodon: 'UAA', aksi: 'henti', tugas: 'Kodonnya UAA. Lanjut atau berhenti?', judul: 'Benar, berhenti', benar: 'UAA adalah kodon henti. Tidak ada tRNA yang membacanya.', keliru: 'Ingat tiga kodon tanpa tRNA: UAA, UAG, dan UGA.' },
  { kodon: 'UGA', aksi: 'henti', tugas: 'Kodonnya UGA. Lanjut atau berhenti?', judul: 'Benar, berhenti', benar: 'Beda satu huruf dari UGG, tetapi artinya sangat lain. UGA menghentikan ribosom.', keliru: 'Huruf ketiganya A, bukan G. Karena itu, UGA termasuk kodon henti.' },
  { kodon: 'AUG', aksi: 'lanjut', tugas: 'AUG muncul di tengah pesan. Lanjut atau berhenti?', judul: 'Benar, lanjut', benar: 'Di tengah pesan, AUG dibaca sebagai metionin biasa. Yang memulai rantai hanya AUG pertama.', keliru: 'AUG memang istimewa, tetapi tugasnya memulai, bukan menghentikan.' },
] as const satisfies readonly (Soal & { kodon: string })[]

export const TEMPAT = [
  { aksi: 'inti', tugas: 'Menyalin gen menjadi RNA. Di dalam atau di luar inti?', judul: 'Benar, di dalam inti', benar: 'DNA tidak pernah keluar, jadi penyalinnya yang bekerja di sana.', keliru: 'Penyalinnya harus menempel pada DNA. Di mana DNA disimpan?' },
  { aksi: 'inti', tugas: 'Membuang intron. Di dalam atau di luar inti?', judul: 'Benar, di dalam inti', benar: 'Pesannya dirapikan dulu sebelum lewat pori. Ribosom tidak boleh sampai membaca intron.', keliru: 'Ingat, pesannya baru kamu dorong keluar setelah selesai disunting.' },
  { aksi: 'luar', tugas: 'Merangkai asam amino. Di dalam atau di luar inti?', judul: 'Benar, di luar inti', benar: 'Ribosom bekerja di sitoplasma dan di permukaan retikulum endoplasma.', keliru: 'Bagian ribosom memang dibuat di inti, tetapi pekerjaannya di luar.' },
  { aksi: 'luar', tugas: 'Memotong bagian tengah proinsulin. Di dalam atau di luar inti?', judul: 'Benar, di luar inti', benar: 'Itu terjadi di jalur pengiriman, setelah rantainya dilipat.', keliru: 'Yang dipotong ini protein, bukan RNA. Protein sudah jauh dari inti.' },
  { aksi: 'inti', tugas: 'Memasang tudung dan ekor. Di dalam atau di luar inti?', judul: 'Benar, di dalam inti', benar: 'Tudungnya bahkan dipasang saat RNA masih disalin.', keliru: 'Keduanya dipasang pada pesan yang belum lewat pori.' },
] as const satisfies readonly Soal[]

export const KASUS = [
  { jenis: 'senyap', aksi: 'sama', tugas: 'GAG menjadi GAA, dan keduanya berarti Glu. Apa akibatnya?', judul: 'Benar, tidak berubah', benar: 'Namanya mutasi senyap. Beberapa kodon punya arti yang sama, jadi proteinnya tetap.', keliru: 'Hurufnya memang berubah. Sekarang bandingkan arti kedua kodonnya.' },
  { jenis: 'geser', aksi: 'geser', tugas: 'Satu huruf A di tengah GAG hilang. Apa akibatnya?', judul: 'Benar, bingkainya bergeser', benar: 'Ribosom tetap membaca tiga-tiga, jadi semua kodon sesudahnya ikut berubah.', keliru: 'Ribosom tidak tahu ada huruf yang hilang. Coba kelompokkan lagi tiga-tiga dari titik itu.' },
  { jenis: 'henti', aksi: 'henti', tugas: 'GAG menjadi UAG. Apa akibatnya?', judul: 'Benar, berhenti lebih awal', benar: 'UAG adalah kodon henti, jadi proteinnya terpotong. Protein sependek ini biasanya tidak berfungsi.', keliru: 'Ingat tiga kodon yang tidak punya tRNA. UAG salah satunya.' },
  { jenis: 'ganti', aksi: 'ganti', tugas: 'GAG menjadi GUG, dan GUG berarti Val. Apa akibatnya?', judul: 'Benar, satu asam berganti', benar: 'Glu yang suka air berganti menjadi Val yang menghindari air. Inilah penyebab sel sabit.', keliru: 'Panjangnya tetap dan bingkainya tetap. Yang berubah hanya arti satu kodon.' },
] as const satisfies readonly (Soal & { jenis: Mutasi })[]
/** Akibat menaruh basa itu di tengah kodon G_G. */
export const PERBAIKAN: readonly BasaRna[] = ['G', 'U', 'A', 'C']

export const RUANG: RuangMain[] = [
  {
    id: 'inti',
    nama: 'Inti sel beta',
    fase: 'Isi inti',
    latar: '--latar-molekul',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Kenali para pekerja di dalam inti',
    temuan: [
      { id: 'histon', nama: 'DNA yang tergulung', isi: 'DNA melilit protein bernama histon. Bagian yang tergulung rapat tidak bisa dibaca.' },
      { id: 'gen', nama: 'Gen insulin', isi: 'Satu ruas pendek di kromosom 11. Gulungannya longgar di sini, karena sel beta sering membacanya.' },
      { id: 'polimerase', nama: 'RNA polimerase', isi: 'Mesin yang membuka DNA dan menyusun RNA dari satu untainya.' },
      { id: 'spliseosom', nama: 'Spliseosom', isi: 'Mesin yang membuang intron, lalu menyambung ekson. Badannya dari protein dan RNA kecil.' },
      { id: 'nukleolus', nama: 'Nukleolus', isi: 'Tempat membuat bagian-bagian ribosom. Bagian itu lalu dikirim keluar lewat pori.' },
      { id: 'pori', nama: 'Pori inti', isi: 'Pintu di selubung inti. mRNA matang boleh lewat, sedangkan DNA tetap di dalam.' },
    ],
    tanya: [
      { soal: 'Insulin harus segera dibuat. Tunjukkan mesin yang menyalin gennya', jawab: 'polimerase', alasan: 'RNA polimerase membaca satu untai DNA. Hasilnya pesan sementara, bukan gen baru.' },
      { soal: 'Salinannya masih berisi intron. Tunjukkan yang membuangnya', jawab: 'spliseosom', alasan: 'Spliseosom mengenali tanda di kedua ujung intron, lalu menyambung sisanya.' },
      { soal: 'Ribosom bekerja di luar inti. Tunjukkan tempat bagiannya dibuat', jawab: 'nukleolus', alasan: 'Sel yang banyak membuat protein biasanya punya nukleolus yang besar.' },
    ],
    tutup: 'Kamu sudah kenal semua pekerjanya. Sekarang gen insulinnya harus disalin.',
    lanjut: 'Ke meja salin',
  },
  {
    id: 'salin',
    nama: 'Meja salin',
    fase: 'Transkripsi',
    latar: '--latar-medan',
    guna: { cubit: 'memindahkan', dua: 'membuka DNA', kepal: 'menarik mesinnya', tunjuk: 'menjawab RNA', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit basanya, geser ke tempat kosong, lalu buka jarimu.', lalu: 'Geser ke tempat yang kosong, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan seperti menggenggam mesinnya, lalu geser ke samping.', lalu: 'Sekarang geser ke samping.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'membuka DNA', cara: 'Tahan di mana saja sampai kedua untainya terpisah.', peraga: 'dua' },
      seret: { guna: 'memasang basa', cara: 'Seret basa ini ke tempat yang kosong.' },
    },
    misi: 'Salin gen insulin menjadi RNA',
    langkah: [
      {
        id: 'mendarat',
        teks: 'Daratkan RNA polimerase di promotor',
        fase: 'Inisiasi',
        kali: 1,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'RNA polimerase',
        ke: 'promotor yang kuning',
        hasil: { judul: 'Tepat di promotor', teks: 'Promotor adalah tanda di depan gen. Dari situ mesinnya tahu harus mulai di mana.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di atas papan kuning. Itulah promotornya.' } },
      },
      {
        id: 'buka',
        teks: 'Buka kedua untai DNA',
        fase: 'Inisiasi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2.2,
        cara: { tangan: 'Angkat dua jari untuk dua untai, lalu tahan.', lain: 'Tahan di mana saja sampai kedua untainya terpisah.' },
        hasil: { judul: 'Untai cetakan terbuka', teks: 'Yang dibaca hanya satu untai, yaitu untai cetakan di bawah. Untai satunya minggir sebentar.' },
      },
      {
        id: 'pasang',
        teks: 'Pasang basa RNA yang cocok',
        fase: 'Elongasi',
        kali: CETAKAN.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'basa yang cocok',
        ke: 'tempat yang kosong',
        tugas: (n) => `Basa ke-${n + 1}: cetakannya ${CETAKAN[n]}. Pasang yang cocok`,
        nilai(b, n) {
          if (!(BASA_RAK as readonly string[]).includes(b)) return null
          const c = CETAKAN[n]
          const cocok = pasangan(c)
          if (b === cocok) {
            const teks = c === 'A' ? 'Di seberang A, RNA memakai urasil. Kalau ini DNA, isinya timin.' : n === 2 ? 'Tiga huruf pertama sudah jadi: AUG. Nanti ribosom mulai membaca dari sini.' : `${NAMA_BASA[c][0].toUpperCase()}${NAMA_BASA[c].slice(1)} selalu berpasangan dengan ${NAMA_BASA[b]}.`
            return { benar: true, judul: `${c} dengan ${b}`, teks }
          }
          return { benar: false, teks: b === 'T' ? 'Timin hanya dipakai DNA. RNA punya penggantinya.' : `${b} tidak berpasangan dengan ${c}. Coba hitung tonjolannya, keduanya harus sama banyak.` }
        },
      },
      {
        id: 'tarik',
        teks: 'Tarik mesinnya sampai ujung gen',
        fase: 'Elongasi',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada mesinnya, lalu tarik ke kanan.', lain: 'Seret mesin hijau ke kanan sampai ujung.' },
        hasil: { judul: 'RNA lepas, DNA menutup', teks: 'Di ujung gen, polimerase melepas salinannya. DNA-nya berpilin lagi tanpa berkurang sedikit pun.' },
      },
      {
        id: 'beda',
        teks: 'Bedakan DNA dan RNA',
        fase: 'Beda DNA dan RNA',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari untuk RNA yang satu untai, dua jari untuk DNA yang dua untai.', lain: 'Pilih pemilik ciri itu.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'RNA', teks: 'RNA' },
          { isyarat: 'dua', aksi: 'DNA', teks: 'DNA' },
        ],
        ...jawabSoal(BEDA, ['RNA', 'DNA']),
      },
    ],
    akhir: {
      soal: 'Cetakannya T A C. Bagaimana bunyi mRNA-nya?',
      jawab: 'A U G',
      alasan: 'T berpasangan dengan A, A dengan U, dan C dengan G. AUG adalah kodon mulai.',
      pilihan: [
        { teks: 'A T G', keliru: 'Itu bunyi untai DNA yang satunya. RNA tidak memakai T.' },
        { teks: 'U A C', keliru: 'Itu hanya mengganti T dengan U. Cari pasangannya, bukan hurufnya.' },
        { teks: 'A U G' },
      ],
    },
    tutup: 'Salinannya sudah jadi, tetapi masih kasar. Ada bagian yang tidak boleh sampai ke ribosom.',
    lanjut: 'Ke meja sunting',
  },
  {
    id: 'sunting',
    nama: 'Meja sunting',
    fase: 'Pematangan mRNA',
    latar: '--latar-sel',
    guna: { cubit: 'memasang ujungnya', kepal: 'menyimpan', telapak: 'membuang, atau mendorong', dua: 'menggunting', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit tudungnya, geser ke ujung depan, lalu buka jarimu.', lalu: 'Geser ke ujung depannya, lalu buka jarimu.' },
      telapak: { cara: 'Buka telapakmu, lalu dorong pesannya ke samping.', lalu: 'Sekarang dorong ke samping.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menggunting', cara: 'Tahan di mana saja sampai intronnya lepas.', peraga: 'dua' },
      seret: { guna: 'memasang tudung', cara: 'Seret tudung hijau ke ujung depan pesannya.' },
    },
    misi: 'Rapikan pesannya sebelum keluar dari inti',
    langkah: [
      {
        id: 'ujung',
        teks: 'Pasang tudung dan ekornya',
        fase: 'Tudung dan ekor',
        kali: 2,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'tudung atau ekornya',
        ke: 'ujung yang cocok',
        sisa: () => 'Satu ujung sudah terlindungi. Pasang yang satunya.',
        hasil: { judul: 'Kedua ujungnya aman', teks: 'Tudung menjadi tanda tempat ribosom memulai. Ekornya membuat pesan ini tidak cepat rusak.' },
        lain: { luar: { nada: 'info', teks: 'Tudung untuk ujung depan di kiri, ekor untuk ujung belakang di kanan.' } },
      },
      {
        id: 'pilah',
        teks: 'Tentukan yang disimpan',
        fase: 'Ekson dan intron',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan untuk menyimpan, buka telapak untuk membuang.', lain: 'Lihat ruas yang ditunjuk panah, lalu pilih.' },
        jawab: [
          { isyarat: 'kepal', aksi: 'simpan', teks: 'Simpan' },
          { isyarat: 'telapak', aksi: 'buang', teks: 'Buang' },
        ],
        ...jawabSoal(PILAH, ['simpan', 'buang']),
      },
      {
        id: 'gunting',
        teks: 'Gunting intronnya',
        fase: 'Penyambungan',
        kali: 2,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2.2,
        tugas: (n) => (n ? 'Gunting intron kedua, lalu sambung eksonnya' : 'Gunting intron pertama, lalu sambung eksonnya'),
        cara: { tangan: 'Angkat dua jari seperti gunting, lalu tahan.', lain: 'Tahan di mana saja sampai intronnya lepas.' },
        sisa: () => 'Intronnya melengkung menjadi simpul, lalu lepas. Masih ada satu lagi.',
        hasil: { judul: 'mRNA matang', teks: 'Sekarang isinya hanya ekson. Kalau meleset satu huruf saja, semua kodon sesudahnya ikut bergeser.' },
      },
      {
        id: 'keluar',
        teks: 'Dorong pesannya lewat pori inti',
        fase: 'Keluar dari inti',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu dorong pesannya ke kiri.', lain: 'Seret pesannya ke kiri sampai lewat pori.' },
        hasil: { judul: 'Sudah di sitoplasma', teks: 'Tudungnya keluar lebih dulu. DNA-nya tidak ikut, hanya pesannya.' },
      },
    ],
    akhir: {
      soal: 'Satu gen bisa menghasilkan beberapa protein. Kenapa bisa?',
      jawab: 'Ekson yang disambung bisa berbeda',
      alasan: 'Ini disebut penyambungan alternatif. Ekson tertentu bisa ikut dilewati, jadi pesannya berbeda walau gennya sama.',
      pilihan: [
        { teks: 'Ekson yang disambung bisa berbeda' },
        { teks: 'Urutan DNA-nya berubah tiap kali', keliru: 'DNA-nya tadi hanya dibaca dan tetap utuh. Yang bisa berbeda adalah hasil suntingannya.' },
        { teks: 'Intronnya dirangkai jadi protein lain', keliru: 'Intron yang kamu gunting tadi akan diurai. Lihat lagi bagian yang disambung.' },
      ],
    },
    tutup: 'Pesannya sudah rapi dan keluar dari inti. Di luar, ribosom sudah menunggu.',
    lanjut: 'Ke ribosom',
  },
  {
    id: 'ribosom',
    nama: 'Ribosom',
    fase: 'Translasi',
    latar: '--latar-kota',
    guna: { kepal: 'menggeser, atau lanjut', dua: 'menyatukan ribosom', cubit: 'mengantar tRNA', telapak: 'berhenti', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada bagian ungu, lalu geser ke samping.', lalu: 'Sekarang geser ke samping.', ayun: 'geser' },
      cubit: { cara: 'Cubit tRNA-nya, geser ke situs A, lalu buka jarimu.', lalu: 'Geser ke situs A, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'mengantar tRNA', cara: 'Seret tRNA ini ke situs A yang kosong.' },
      tahan: { guna: 'menyatukan ribosom', cara: 'Tahan di mana saja sampai kedua bagiannya bertemu.', peraga: 'dua' },
    },
    misi: 'Baca pesannya, lalu rangkai proteinnya',
    langkah: [
      {
        id: 'pindai',
        teks: 'Geser bagian kecil ribosom sampai AUG',
        fase: 'Inisiasi',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan, geser sampai jendelanya membaca AUG, lalu tahan.', lain: 'Seret bagian ungu sampai jendelanya membaca AUG, lalu tahan.' },
        hasil: { judul: 'Kodon mulai ketemu', teks: 'Bagian kecil ribosom menelusuri pesan dari tudungnya. Ia berhenti di AUG pertama.' },
      },
      {
        id: 'tangkup',
        teks: 'Satukan kedua bagian ribosom',
        fase: 'Inisiasi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2.2,
        cara: { tangan: 'Angkat dua jari untuk dua bagian ribosom, lalu tahan.', lain: 'Tahan di mana saja sampai keduanya bertemu.' },
        hasil: { judul: 'Ribosom lengkap', teks: 'tRNA pertama membawa metionin dan duduk di situs P. Situs A di sebelahnya masih kosong.' },
      },
      {
        id: 'antar',
        teks: 'Antar tRNA yang cocok ke situs A',
        fase: 'Elongasi',
        kali: GILIRAN.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'tRNA yang cocok',
        ke: 'situs A',
        tugas: (n) => `Kodon di situs A adalah ${GILIRAN[n].kodon}. Antar tRNA yang cocok`,
        nilai(aksi, n) {
          const { kodon: k, rak } = GILIRAN[n]
          const dipilih = rak.find((x) => muatan(x) === aksi)
          if (!dipilih) return null
          if (dipilih !== k) return { benar: false, teks: `Antikodon ${pasangan(dipilih)} cocok dengan ${dipilih}, bukan ${k}. Cari antikodon ${eja(pasangan(k))}.` }
          const teks = [
            'Rantainya pindah ke tRNA yang baru, lalu ribosom bergeser satu kodon. tRNA yang kosong keluar.',
            'Leusin punya enam kodon, dan CUG salah satunya. Rantainya sekarang tiga asam amino.',
            'Ikatan antar asam amino ini disebut ikatan peptida. Ribosomnya sendiri yang menyambungnya.',
            'Satu kodon selalu satu asam amino. Kodon berikutnya tidak punya tRNA.',
          ][n]
          return { benar: true, judul: `${k} berarti ${namaAsam(asam(k))}`, teks }
        },
      },
      {
        id: 'lepas',
        teks: 'Lepaskan proteinnya di kodon henti',
        fase: 'Terminasi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 2.6,
        cara: { tangan: 'Buka telapakmu seperti tanda berhenti, lalu tahan.', lain: 'Tahan di mana saja sampai rantainya lepas.' },
        hasil: { judul: 'Rantainya lepas', teks: 'Faktor pelepas masuk ke situs A dan memutus rantainya. Kodon henti ada tiga, yaitu UAA, UAG, dan UGA.' },
      },
      {
        id: 'tanda',
        teks: 'Lanjut atau berhenti',
        fase: 'Kodon henti',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan untuk lanjut, buka telapak untuk berhenti.', lain: 'Baca kodon di situs A, lalu pilih.' },
        jawab: [
          { isyarat: 'kepal', aksi: 'lanjut', teks: 'Lanjut' },
          { isyarat: 'telapak', aksi: 'henti', teks: 'Berhenti' },
        ],
        ...jawabSoal(TANDA, ['lanjut', 'henti']),
      },
    ],
    akhir: {
      soal: 'Siapa yang mencocokkan kodon dengan asam aminonya?',
      jawab: 'tRNA, lewat antikodonnya',
      alasan: 'Satu ujung tRNA membaca kodon, dan ujung lainnya membawa asam amino. tRNA-lah penerjemahnya.',
      pilihan: [
        { teks: 'DNA, langsung dari inti', keliru: 'DNA tidak pernah sampai ke ribosom. Yang datang hanya salinannya.' },
        { teks: 'tRNA, lewat antikodonnya' },
        { teks: 'Asam aminonya sendiri', keliru: 'Asam amino tidak bisa membaca basa. Lihat lagi siapa yang membawanya masuk.' },
      ],
    },
    tutup: 'Rantai insulinnya sudah jadi, tetapi belum bisa bekerja. Bentuknya harus dilipat dan dipotong dulu.',
    lanjut: 'Ke jalur pengiriman',
  },
  {
    id: 'kemas',
    nama: 'Jalur pengiriman',
    fase: 'Setelah translasi',
    latar: '--latar-molekul',
    guna: { dua: 'memotong', kepal: 'melipat, atau di dalam inti', cubit: 'mengemas', telapak: 'mengirim, atau di luar inti', jempol: 'lanjut' },
    coba: { cubit: { cara: 'Cubit insulinnya, geser ke vesikel, lalu buka jarimu.', lalu: 'Geser ke vesikelnya, lalu buka jarimu.' } },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'melipat rantai', cara: 'Tahan di mana saja sampai rantainya terlipat.', peraga: 'kepal' },
      seret: { guna: 'mengemas insulin', cara: 'Seret insulin ini ke vesikel yang bulat.' },
    },
    misi: 'Lipat insulinnya, kemas, lalu kirim ke darah',
    langkah: [
      {
        id: 'alamat',
        teks: 'Potong alamat di ujung rantainya',
        fase: 'Retikulum endoplasma',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2,
        cara: { tangan: 'Angkat dua jari seperti gunting, lalu tahan.', lain: 'Tahan di mana saja sampai ujung kelabunya lepas.' },
        hasil: { judul: 'Alamatnya dilepas', teks: 'Dua puluh empat asam amino pertama mengantar rantai ini ke retikulum endoplasma. Setelah sampai, alamatnya tidak dipakai lagi.' },
      },
      {
        id: 'lipat',
        teks: 'Lipat rantainya',
        fase: 'Retikulum endoplasma',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'kepal',
        lama: 2.6,
        cara: { tangan: 'Kepalkan tanganmu pelan-pelan, lalu tahan.', lain: 'Tahan di mana saja sampai ketiga ikatannya terkunci.' },
        hasil: { judul: 'Tiga ikatan terkunci', teks: 'Tiga ikatan belerang menahan lipatannya. Bentuk inilah yang membuat protein bisa bekerja.' },
      },
      {
        id: 'tengah',
        teks: 'Buang bagian tengahnya',
        fase: 'Vesikel',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2.2,
        cara: { tangan: 'Angkat dua jari seperti gunting, lalu tahan.', lain: 'Tahan di mana saja sampai bagian oranyenya lepas.' },
        hasil: { judul: 'Insulin yang aktif', teks: 'Yang tersisa dua rantai, berisi 30 dan 21 asam amino. Keduanya tetap bersatu karena ikatan belerang tadi.' },
      },
      {
        id: 'isi',
        teks: 'Kemas insulin ke dalam vesikel',
        fase: 'Vesikel',
        kali: 3,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu insulin',
        ke: 'vesikelnya',
        sisa: (n) => `Vesikelnya menyimpan insulin sampai dibutuhkan. Masukkan ${n} lagi.`,
        hasil: { judul: 'Siap dikirim', teks: 'Sel beta menyimpan banyak vesikel seperti ini. Begitu gula darah naik, isinya tinggal dilepas.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di dalam vesikel yang bulat.' } },
      },
      {
        id: 'kirim',
        teks: 'Lepaskan insulin ke darah',
        fase: 'Eksositosis',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 3,
        cara: { tangan: 'Buka telapakmu seperti melepas sesuatu, lalu tahan.', lain: 'Tahan di mana saja sampai insulinnya sampai ke darah.' },
        hasil: { judul: 'Gula darahmu turun', teks: 'Insulin memberi tahu sel otot dan lemak untuk mengambil glukosa. Gula dari nasi tadi sekarang masuk ke sel.' },
      },
      {
        id: 'tempat',
        teks: 'Ingat tempatnya',
        fase: 'Di dalam atau di luar inti',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan untuk di dalam inti, buka telapak untuk di luar inti.', lain: 'Ingat lagi ruang tempat kamu mengerjakannya.' },
        jawab: [
          { isyarat: 'kepal', aksi: 'inti', teks: 'Di dalam inti' },
          { isyarat: 'telapak', aksi: 'luar', teks: 'Di luar inti' },
        ],
        ...jawabSoal(TEMPAT, ['inti', 'luar']),
      },
    ],
    akhir: {
      soal: 'Kenapa rantai insulin harus dilipat dulu?',
      jawab: 'Bentuknya menentukan kerjanya',
      alasan: 'Insulin harus pas dengan penerimanya di permukaan sel. Rantai yang belum terlipat tidak akan pas.',
      pilihan: [
        { teks: 'Supaya urutan asam aminonya berubah', keliru: 'Urutannya tetap, sesuai pesan dari gennya. Yang berubah tadi bentuknya.' },
        { teks: 'Supaya warnanya berubah', keliru: 'Warna di model hanya penanda. Pikirkan bagaimana insulin dikenali sel lain.' },
        { teks: 'Bentuknya menentukan kerjanya' },
      ],
    },
    tutup: 'Tugas utamamu selesai, dan gula darahmu kembali normal. Tetapi ada satu pesan lagi dari klinik.',
    lanjut: 'Ke klinik gen',
  },
  {
    id: 'klinik',
    nama: 'Klinik gen',
    fase: 'Mutasi',
    latar: '--latar-medan',
    guna: { kepal: 'tetap sama', tunjuk: 'satu asam berganti', dua: 'semua bergeser', telapak: 'berhenti, atau mengalirkan', cubit: 'mengganti huruf', jempol: 'lanjut' },
    coba: { cubit: { cara: 'Cubit hurufnya, geser ke kodon yang kosong, lalu buka jarimu.', lalu: 'Geser ke kodon yang kosong, lalu buka jarimu.' } },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'mengganti huruf', cara: 'Seret huruf ini ke kodon yang kosong.' },
      tahan: { guna: 'mengalirkan darah', cara: 'Tahan di mana saja sampai darahnya mengalir lancar.', peraga: 'telapak' },
    },
    misi: 'Baca empat perubahan pada gen hemoglobin, lalu perbaiki satu',
    langkah: [
      {
        id: 'tebak',
        teks: 'Tentukan akibat perubahannya',
        fase: 'Jenis mutasi',
        isyarat: 'kepal',
        cara: { tangan: 'Kepal untuk tetap sama, satu jari untuk satu asam berganti, dua jari untuk semua bergeser, telapak untuk berhenti.', lain: 'Bandingkan kedua barisnya, lalu pilih akibatnya.' },
        jawab: [
          { isyarat: 'kepal', aksi: 'sama', teks: 'Tetap sama' },
          { isyarat: 'tunjuk', aksi: 'ganti', teks: 'Satu berganti' },
          { isyarat: 'dua', aksi: 'geser', teks: 'Semua bergeser' },
          { isyarat: 'telapak', aksi: 'henti', teks: 'Berhenti' },
        ],
        ...jawabSoal(KASUS, ['sama', 'ganti', 'geser', 'henti']),
      },
      {
        id: 'perbaiki',
        teks: 'Kembalikan kodonnya menjadi Glu',
        fase: 'Memperbaiki huruf',
        kali: 1,
        jenis: 'seret',
        isyarat: 'cubit',
        cara: { tangan: 'Cubit huruf yang tepat, geser ke kodon yang kosong, lalu buka jarimu.', lain: 'Seret huruf yang tepat ke kodon yang kosong.' },
        nilai(b) {
          if (!(PERBAIKAN as readonly string[]).includes(b)) return null
          const k = `G${b}G`
          if (b === 'A') return { benar: true, judul: 'GAG berarti Glu lagi', teks: 'Satu huruf kembali, dan proteinnya normal. Di tubuh, yang harus diperbaiki DNA-nya, dan itu jauh lebih sulit.' }
          return { benar: false, teks: b === 'U' ? 'GUG berarti Val. Justru itu kodon penyebab sel sabit.' : `${k} berarti ${singkat(asam(k))}. Yang dicari kodon untuk Glu.` }
        },
      },
      {
        id: 'alirkan',
        teks: 'Alirkan darahnya lagi',
        fase: 'Sel darah merah',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 3,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai alirannya lancar.', lain: 'Tahan di mana saja sampai alirannya lancar.' },
        hasil: { judul: 'Alirannya lancar', teks: 'Sel yang bulat dan lentur mudah lewat di pembuluh sempit. Sel sabit kaku, jadi mudah tersangkut.' },
      },
    ],
    akhir: {
      soal: 'Kenapa huruf yang hilang sering lebih berat akibatnya daripada huruf yang berganti?',
      jawab: 'Semua kodon sesudahnya ikut bergeser',
      alasan: 'Ribosom selalu membaca tiga-tiga. Satu huruf hilang mengubah kelompoknya sampai akhir pesan.',
      pilihan: [
        { teks: 'Semua kodon sesudahnya ikut bergeser' },
        { teks: 'Ribosomnya langsung rusak', keliru: 'Ribosomnya tetap bekerja seperti biasa. Justru karena itu ia terus membaca tiga-tiga.' },
        { teks: 'mRNA-nya tidak bisa keluar dari inti', keliru: 'Pesannya tetap bisa sampai ke ribosom. Masalahnya muncul saat dibaca.' },
      ],
    },
    tutup: 'Kamu sudah mengikuti satu gen dari inti sampai menjadi protein yang bekerja. Satu huruf saja ternyata bisa mengubah segalanya.',
    lanjut: 'Lihat hasilnya',
  },
]
export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
/** Kodon yang dilayani siswa: semuanya kecuali kodon mulai dan kodon henti. */
export const KODON_PESAN = kodon(PESAN).slice(1, -1)
