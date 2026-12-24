/** Isi Penjinak Petir. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'
import { coulomb, type Bahan } from '../hitung.ts'

// ---------------------------------------------------------------- 2. Bengkel muatan
/** Banyaknya elektron yang dipindahkan dari kaca ke sutra. */
export const ELEKTRON = 3
export const TANDA = [
  { aksi: 'tolak', tugas: 'Dua balon yang sama-sama digosok ke rambut. Tarik-menarik atau tolak-menolak?', judul: 'Benar, tolak-menolak', benar: 'Keduanya kelebihan elektron, jadi sama-sama negatif. Muatan sejenis selalu saling menolak.', keliru: 'Keduanya mendapat muatan dari cara yang sama. Bandingkan tandanya.' },
  { aksi: 'tarik', tugas: 'Rambut dan balon yang baru saja menggosoknya. Tarik-menarik atau tolak-menolak?', judul: 'Benar, tarik-menarik', benar: 'Elektron yang hilang dari rambut ada di balon. Yang satu positif, yang satu negatif.', keliru: 'Elektronnya berpindah dari yang satu ke yang lain. Jadi tandanya tidak mungkin sama.' },
  { aksi: 'tarik', tugas: 'Balon negatif dan dinding yang netral. Tarik-menarik atau tolak-menolak?', judul: 'Benar, tarik-menarik', benar: 'Muatan di dalam dinding bergeser sedikit, jadi yang positif lebih dekat ke balon. Ini disebut polarisasi.', keliru: 'Dindingnya memang netral, tetapi muatan di dalamnya bisa bergeser. Ingat balon yang menempel.' },
  { aksi: 'tolak', tugas: 'Dua helai rambut yang sama-sama kehilangan elektron. Tarik-menarik atau tolak-menolak?', judul: 'Benar, tolak-menolak', benar: 'Keduanya positif, jadi saling menjauh. Karena itu rambutmu berdiri.', keliru: 'Ingat bentuk rambutnya setelah digosok. Tiap helainya seperti ingin menjauh.' },
  { aksi: 'tarik', tugas: 'Sisir bermuatan dan serpihan kertas yang netral. Tarik-menarik atau tolak-menolak?', judul: 'Benar, tarik-menarik', benar: 'Kertasnya terpolarisasi, sama seperti dinding tadi. Benda netral selalu ditarik, tidak pernah ditolak.', keliru: 'Coba ingat percobaan sisir di kelas. Serpihan kertasnya melompat ke arah mana?' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 3. Neraca Coulomb
/** Bola di rak, dalam mikrocoulomb. Bola yang tetap di neraca +2 µC. */
export const BOLA = [
  { aksi: 'plus4', nama: '+4 µC', q: 4 },
  { aksi: 'plus1', nama: '+1 µC', q: 1 },
  { aksi: 'nol', nama: 'Netral', q: 0 },
  { aksi: 'minus2', nama: '\u22122 µC', q: -2 },
] as const
export const NERACA = { q: 2, jauh: 40, dekat: 20, dari: 17.5, sampai: 22.5, rapat: 11, maks: 1.8 } as const
/** Gaya neraca dalam newton pada jarak `r` sentimeter. */
export const gayaNeraca = (r: number, q1 = NERACA.q as number, q2 = NERACA.q as number) => coulomb(q1 * 1e-6, q2 * 1e-6, r / 100)
const PASANG_BOLA = [
  { aksi: 'plus4', tugas: 'Pasang bola yang ditolak paling kuat', judul: 'Tolakannya paling kuat', benar: 'Gayanya sebanding dengan hasil kali kedua muatan. Bola 4 µC memberi gaya empat kali lebih besar daripada bola 1 µC.', keliru: { plus1: 'Bola ini memang ditolak, tetapi lemah. Cari muatan sejenis yang lebih besar.', nol: 'Tanpa muatan, hasil kalinya nol. Jarumnya tidak bergerak.', minus2: 'Tandanya berlawanan, jadi bolanya malah ditarik.' } as Record<string, string> },
  { aksi: 'minus2', tugas: 'Sekarang pasang bola yang ditarik', judul: 'Bolanya tertarik', benar: 'Positif dan negatif saling menarik. Kedua bola merasakan gaya yang sama besar, dengan arah berlawanan.', keliru: { plus4: 'Bola ini sejenis, jadi ditolak seperti tadi.', plus1: 'Bola ini juga positif. Muatannya kecil, tetapi tetap ditolak.', nol: 'Bola netral dan ringan bisa sedikit tertarik karena polarisasi, tetapi neracamu tidak membacanya. Cari yang muatannya berlawanan.' } as Record<string, string> },
] as const
/** Keadaan neraca sebelum dan sesudah tiap soal: q1, q2 dalam µC dan jaraknya dalam cm. */
export const UBAH_GAYA = [
  { aksi: 'dua', dari: [2, 2, 40], ke: [4, 2, 40], tugas: 'Satu muatannya dibuat dua kali lebih besar. Gayanya menjadi berapa kali?', judul: 'Benar, 2 kali', benar: 'Gayanya sebanding dengan tiap muatan. Satu muatan dua kali, gayanya juga dua kali.', keliru: 'Lihat pembilang rumusnya. Hanya satu muatan yang berubah.' },
  { aksi: 'seperempat', dari: [2, 2, 30], ke: [2, 2, 60], tugas: 'Jaraknya dibuat dua kali lebih jauh. Gayanya menjadi berapa kali?', judul: 'Benar, seperempat', benar: 'Jaraknya dikuadratkan di penyebut. Dua kali dua sama dengan empat, jadi gayanya dibagi empat.', keliru: 'Makin jauh, makin lemah. Jangan lupa jaraknya dikuadratkan.' },
  { aksi: 'empat', dari: [2, 2, 40], ke: [2, 2, 20], tugas: 'Jaraknya dibuat setengahnya. Gayanya menjadi berapa kali?', judul: 'Benar, 4 kali', benar: 'Inilah yang kamu rasakan saat menarik bolanya tadi. Dari 0,22 N menjadi 0,9 N.', keliru: 'Ingat neraca yang baru kamu tarik dari 40 ke 20 sentimeter.' },
  { aksi: 'empat', dari: [2, 2, 40], ke: [4, 4, 40], tugas: 'Kedua muatannya dibuat dua kali lebih besar. Gayanya menjadi berapa kali?', judul: 'Benar, 4 kali', benar: 'Tiap muatan menyumbang dua kali, dan keduanya dikalikan.', keliru: 'Kedua muatan itu dikalikan di rumusnya. Hitung dua kali dua.' },
  { aksi: 'tetap', dari: [2, 2, 25], ke: [4, 4, 50], tugas: 'Kedua muatan dan jaraknya dibuat dua kali semua. Gayanya menjadi berapa kali?', judul: 'Benar, tetap', benar: 'Pembilangnya empat kali dan penyebutnya juga empat kali. Hasil baginya tidak berubah.', keliru: 'Hitung pembilang dan penyebutnya sendiri-sendiri, lalu bagi.' },
] as const satisfies readonly (Soal & { dari: readonly number[]; ke: readonly number[] })[]

// ---------------------------------------------------------------- 4. Peta medan
export const MUATAN = [
  { aksi: 'plus', nama: 'Positif', q: 1 },
  { aksi: 'nol', nama: 'Netral', q: 0 },
  { aksi: 'minus', nama: 'Negatif', q: -1 },
] as const
const PASANG_MUATAN = [
  { aksi: 'plus', tugas: 'Di kiri, garis medannya harus keluar. Pasang muatannya', judul: 'Garisnya keluar', benar: 'Garis medan selalu berawal dari muatan positif. Tanpa pasangan, garisnya menyebar lurus ke segala arah.', keliru: { nol: 'Benda netral tidak punya garis medan sendiri.', minus: 'Pada muatan negatif, garisnya justru masuk.' } as Record<string, string> },
  { aksi: 'minus', tugas: 'Di kanan, garis medannya harus masuk. Pasang muatannya', judul: 'Dipolnya jadi', benar: 'Garisnya melengkung dari yang positif ke yang negatif. Paling rapat di antara keduanya, jadi di sana medannya paling kuat.', keliru: { nol: 'Benda netral tidak bisa menjadi ujung garis medan.', plus: 'Kalau keduanya positif, garisnya saling menghindar.' } as Record<string, string> },
] as const
export const ARAH = [
  { aksi: 'searah', isi: 'proton', tugas: 'Proton dilepas di antara dua keping. Ke mana ia terdorong?', judul: 'Benar, searah medan', benar: 'Proton positif, jadi gayanya searah medan. Ia dipercepat menuju keping negatif.', keliru: 'Proton bermuatan positif. Arah medan memang ditentukan dengan muatan positif.' },
  { aksi: 'lawan', isi: 'elektron', tugas: 'Elektron dilepas di tempat yang sama. Ke mana ia terdorong?', judul: 'Benar, melawan medan', benar: 'Muatannya negatif, jadi arah gayanya terbalik. Ia menuju keping positif.', keliru: 'Tanda muatannya berbeda dari proton tadi. Arah gayanya ikut terbalik.' },
  { aksi: 'lawan', isi: 'debu', tugas: 'Debu di cerobong tadi kelebihan elektron. Ke mana ia terdorong?', judul: 'Benar, melawan medan', benar: 'Kelebihan elektron berarti negatif. Karena itu, debunya terkumpul di keping positif.', keliru: 'Ingat keping mana yang tertutup debu. Kelebihan elektron membuatnya negatif.' },
  { aksi: 'diam', isi: 'neutron', tugas: 'Neutron dilepas di medan yang sangat kuat. Ke mana ia terdorong?', judul: 'Benar, tidak terdorong', benar: 'Gayanya muatan dikali medan. Muatan nol membuat gayanya nol, sekuat apa pun medannya.', keliru: 'Medannya memang kuat, tetapi kalikan dulu dengan muatan neutron.' },
  { aksi: 'diam', isi: 'tengah', tugas: 'Muatan positif tepat di tengah dua muatan positif yang sama besar. Ke mana ia terdorong?', judul: 'Benar, tidak terdorong', benar: 'Dorongan dari kiri dan kanan sama kuat. Medan di titik tengahnya nol.', keliru: 'Ada dua dorongan yang arahnya berlawanan. Bandingkan besarnya.' },
] as const satisfies readonly (Soal & { isi: string })[]

// ---------------------------------------------------------------- 5. Kapasitor
/** Tegangan akhir, putaran engkol yang diminta, luas keping (cm²), dan jarak keping (mm) sebelum dan sesudah dirapatkan. */
export const KAPASITOR = { V: 400, putaran: 3, A: 200, jauh: 4, dekat: 2 } as const
export const PENYEKAT: readonly { aksi: Exclude<Bahan, 'udara'>; nama: string }[] = [
  { aksi: 'kertas', nama: 'Kertas' },
  { aksi: 'teflon', nama: 'Teflon' },
  { aksi: 'kaca', nama: 'Kaca' },
]
/** Syarat di soal kedua: tebal penyekat dalam mm dan tegangan yang harus ditahan. */
export const TAHAN = { tebal: 0.5, V: 20000 } as const
const PASANG_PENYEKAT = [
  { aksi: 'kaca', tugas: 'Selipkan penyekat yang menyimpan muatan paling banyak', judul: 'Muatannya 5,6 kali', benar: 'Molekul kaca paling mudah berjajar mengikuti medan. Tetapan dielektriknya paling besar di antara ketiganya.', keliru: { kertas: 'Muatannya menjadi 3,7 kali. Masih ada yang lebih baik.', teflon: 'Muatannya hanya 2,1 kali. Teflon unggul di hal lain.' } as Record<string, string> },
  { aksi: 'teflon', tugas: 'Tebalnya hanya 0,5 mm dan harus menahan 20.000 V. Pilih yang tidak tembus', judul: 'Teflon bertahan', benar: 'Teflon sanggup menahan sekitar 60 juta volt tiap meter. Setebal 0,5 mm, batasnya 30.000 V.', keliru: { kaca: 'Setebal itu, kaca sudah tembus di sekitar 7.000 V.', kertas: 'Setebal itu, kertas sudah tembus di sekitar 8.000 V.' } as Record<string, string> },
] as const
type Keadaan = { A: number; d: number; V: number; k: Bahan }
const biasa: Keadaan = { A: 200, d: 2, V: 200, k: 'udara' }
export const UBAH_KAPASITOR = [
  { aksi: 'naik', dari: biasa, ke: { ...biasa, A: 400 }, tugas: 'Kepingnya dibuat dua kali lebih luas. Kapasitasnya bagaimana?', judul: 'Benar, naik', benar: 'Tempat untuk muatannya lebih luas. Luas dua kali membuat kapasitasnya dua kali.', keliru: 'Bayangkan tempat parkir yang diperluas. Muatannya punya lebih banyak tempat.' },
  { aksi: 'turun', dari: biasa, ke: { ...biasa, d: 4 }, tugas: 'Jarak kepingnya diperlebar. Kapasitasnya bagaimana?', judul: 'Benar, turun', benar: 'Tarikan antara muatan di kedua keping melemah, jadi lebih sedikit yang tertahan.', keliru: 'Tadi kamu merapatkan kepingnya dan muatannya bertambah. Sekarang kebalikannya.' },
  { aksi: 'turun', dari: { ...biasa, k: 'kaca' }, ke: biasa, tugas: 'Kaca di antara kepingnya dicabut. Kapasitasnya bagaimana?', judul: 'Benar, turun', benar: 'Tetapan dielektriknya kembali dari 5,6 menjadi 1. Muatan yang bisa disimpan ikut berkurang.', keliru: 'Ingat jumlah muatannya saat kaca diselipkan. Sekarang kacanya hilang.' },
  { aksi: 'tetap', dari: { ...biasa, V: 150 }, ke: { ...biasa, V: 400 }, tugas: 'Tegangan baterainya dinaikkan. Kapasitasnya bagaimana?', judul: 'Benar, tetap', benar: 'Yang bertambah adalah muatannya. Kapasitas hanya bergantung pada bentuk keping dan bahan di antaranya.', keliru: 'Muatannya memang bertambah, tetapi kapasitas adalah muatan dibagi tegangan. Adakah bagian kapasitornya yang berubah?' },
  { aksi: 'naik', dari: { ...biasa, d: 3 }, ke: { ...biasa, d: 1.5 }, tugas: 'Kepingnya dirapatkan sampai jaraknya setengah. Kapasitasnya bagaimana?', judul: 'Benar, naik', benar: 'Jarak ada di penyebut rumusnya. Setengah jarak berarti dua kali kapasitas.', keliru: 'Makin dekat, makin kuat muatannya saling menahan.' },
] as const satisfies readonly (Soal & { dari: Keadaan; ke: Keadaan })[]

// ---------------------------------------------------------------- 6. Menara petir
export const BAGIAN = 3
export const AMAN = [
  { aksi: 'bahaya', tugas: 'Berteduh di bawah pohon tinggi di tengah sawah. Aman atau berbahaya?', judul: 'Benar, berbahaya', benar: 'Pohon yang tinggi sendirian mudah tersambar. Arusnya bisa meloncat ke tubuhmu atau lewat tanah di sekitarnya.', keliru: 'Pohon itu benda tertinggi di sana. Pikirkan tempat sambutannya berawal.' },
  { aksi: 'aman', tugas: 'Duduk di mobil beratap logam dengan jendela tertutup. Aman atau berbahaya?', judul: 'Benar, aman', benar: 'Arusnya mengalir di bodi logamnya, bukan lewat penumpang. Itulah sangkar Faraday.', keliru: 'Yang melindungi adalah logam di sekelilingmu. Ingat tempat muatan pada konduktor.' },
  { aksi: 'aman', tugas: 'Masuk ke gedung sekolah dan menjauhi jendela. Aman atau berbahaya?', judul: 'Benar, aman', benar: 'Bangunan yang kokoh adalah tempat terbaik. Kabel dan pipanya ikut menyalurkan arus ke tanah.', keliru: 'Kamu baru saja memasang pelindung di gedung ini.' },
  { aksi: 'bahaya', tugas: 'Kembali ke lapangan 10 menit setelah guntur terakhir. Aman atau berbahaya?', judul: 'Benar, berbahaya', benar: 'Badai yang menjauh masih bisa menyambar. Tunggu sampai 30 menit sejak guntur terakhir.', keliru: 'Sepuluh menit terasa lama, tetapi badainya belum tentu jauh.' },
  { aksi: 'bahaya', tugas: 'Berenang di sungai saat guntur mulai terdengar. Aman atau berbahaya?', judul: 'Benar, berbahaya', benar: 'Air sungai menghantarkan listrik, jadi arusnya menyebar ke mana-mana. Segera naik dan cari bangunan.', keliru: 'Air sungai mengandung ion yang bebas bergerak. Ingat pengertian konduktor.' },
] as const satisfies readonly Soal[]

/** Menilai benda yang dipilih dari sebuah rak. */
const nilaiRak = (daftar: readonly { aksi: string; judul: string; benar: string; keliru: Record<string, string> }[]) => (aksi: string, n: number) => {
  const x = daftar[n]
  if (aksi === x.aksi) return { benar: true, judul: x.judul, teks: x.benar }
  return aksi in x.keliru ? { benar: false, teks: x.keliru[aksi] } : null
}

export const RUANG: RuangMain[] = [
  {
    id: 'awan',
    nama: 'Awan badai',
    fase: 'Isi awan',
    latar: '--latar-molekul',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Cari tahu dari mana petir mendapat muatannya',
    temuan: [
      { id: 'arus', nama: 'Arus udara naik', isi: 'Udara hangat dan lembap terus terdorong ke atas. Arus ini mengangkat butiran es sampai saling bertabrakan.' },
      { id: 'graupel', nama: 'Graupel', isi: 'Butiran es lunak yang cukup berat. Setelah bertabrakan, sebagian besar menjadi negatif dan berkumpul di tengah awan.' },
      { id: 'kristal', nama: 'Kristal es', isi: 'Kristal kecil yang ringan dan kehilangan elektron saat bertabrakan. Arus udara membawanya ke puncak awan, jadi puncaknya positif.' },
      { id: 'tanah', nama: 'Tanah di bawah awan', isi: 'Bagian bawah awan yang negatif mendorong elektron di tanah menjauh. Permukaan tanahnya menjadi positif karena induksi.' },
      { id: 'lidah', nama: 'Lidah petir', isi: 'Saluran bermuatan negatif yang turun dari awan. Ia melangkah kira-kira 45 meter setiap kali.' },
      { id: 'sambut', nama: 'Lidah sambutan', isi: 'Lidah bermuatan positif yang naik dari benda tinggi, misalnya atap sekolah itu. Kalau bertemu lidah petir, terjadilah sambaran.' },
    ],
    tanya: [
      { soal: 'Butiran es tidak bertabrakan dengan sendirinya. Tunjukkan yang menggerakkannya', jawab: 'arus', alasan: 'Tanpa arus udara naik, butirannya langsung jatuh menjadi hujan. Makin kuat arusnya, makin cepat muatannya terpisah.' },
      { soal: 'Tunjukkan bagian yang menjadi bermuatan tanpa menyentuh awan', jawab: 'tanah', alasan: 'Muatannya hanya bergeser karena didorong dari jauh. Sebentar lagi kamu akan melakukan induksi ini sendiri.' },
      { soal: 'Sekolah sering tersambar. Tunjukkan yang berawal dari atapnya', jawab: 'sambut', alasan: 'Sambutan lebih mudah berawal dari benda yang tinggi. Di ruang terakhir, kamu akan memberinya tempat yang aman.' },
    ],
    tutup: 'Jadi petir berawal dari butiran es yang saling bertabrakan. Sekarang buat muatanmu sendiri di bengkel.',
    lanjut: 'Ke bengkel muatan',
  },
  {
    id: 'bengkel',
    nama: 'Bengkel muatan',
    fase: 'Muatan listrik',
    latar: '--latar-sel',
    guna: { kepal: 'menggosok balon', cubit: 'mengambil elektron', telapak: 'menghubungkan ke tanah', tunjuk: 'tolak-menolak', dua: 'tarik-menarik', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada balon, lalu gosokkan ke kiri dan kanan.', lalu: 'Sekarang gosokkan ke kiri dan kanan.', ayun: 'geser' },
      cubit: { cara: 'Cubit satu elektron, geser ke kain, lalu buka jarimu.', lalu: 'Geser ke kain, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'mengambil elektron', cara: 'Seret satu elektron ini ke kainnya.' },
      tahan: { guna: 'menghubungkan ke tanah', cara: 'Tahan di mana saja sampai elektronnya sampai di tanah.', peraga: 'telapak' },
    },
    misi: 'Muati benda dengan tiga cara',
    langkah: [
      {
        id: 'gosok',
        teks: 'Gosokkan balon ke rambut',
        fase: 'Gosokan',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada balon, lalu gosokkan ke kiri dan kanan.', lain: 'Seret balonnya ke kiri dan kanan di atas rambut.' },
        hasil: { judul: 'Rambutnya berdiri', teks: 'Elektron pindah dari rambut ke balon. Tiap helai rambut kini positif, jadi semuanya saling menjauh.' },
      },
      {
        id: 'elektron',
        teks: 'Buat kacanya bermuatan +3e',
        fase: 'Kekekalan muatan',
        kali: ELEKTRON,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu elektron',
        ke: 'kain sutra',
        sisa: (n) => `Kacanya +${ELEKTRON - n}e dan kainnya \u2212${ELEKTRON - n}e. Pindahkan ${n} elektron lagi.`,
        hasil: { judul: 'Kaca +3e, kain \u22123e', teks: 'Kalau dijumlahkan, hasilnya tetap nol. Muatan tidak pernah tercipta, hanya berpindah.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di atas kain sutranya. Elektron tidak bisa hilang di jalan.' } },
      },
      {
        id: 'induksi',
        teks: 'Hubungkan bolanya ke tanah',
        fase: 'Induksi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 3,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai elektronnya sampai di tanah.', lain: 'Tahan di mana saja sampai elektronnya sampai di tanah.' },
        hasil: { judul: 'Bolanya positif', teks: 'Batangnya tidak pernah menyentuh bola. Awan badai memuati tanah dengan cara yang mirip.' },
      },
      {
        id: 'tanda',
        teks: 'Tentukan gayanya',
        fase: 'Tarik atau tolak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari untuk tolak-menolak, dua jari untuk tarik-menarik.', lain: 'Pilih tolak-menolak atau tarik-menarik.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'tolak', teks: 'Tolak-menolak' },
          { isyarat: 'dua', aksi: 'tarik', teks: 'Tarik-menarik' },
        ],
        ...jawabSoal(TANDA, ['tolak', 'tarik']),
      },
    ],
    akhir: {
      soal: 'Kaca yang digosok sutra menjadi positif. Apa yang terjadi?',
      jawab: 'Elektron kaca pindah ke sutra',
      alasan: 'Yang berpindah hanya elektron. Protonnya terkunci di dalam inti atom.',
      pilihan: [
        { teks: 'Proton sutra pindah ke kaca', keliru: 'Proton terikat di inti atom, jadi tidak bisa pindah karena digosok.' },
        { teks: 'Gosokan menciptakan muatan positif', keliru: 'Jumlah muatan selalu tetap. Ingat kaca +3e dan kain \u22123e tadi.' },
        { teks: 'Elektron kaca pindah ke sutra' },
      ],
    },
    tutup: 'Kamu bisa memuati benda sesukamu. Sekarang ukur seberapa kuat tarikan dan tolakannya.',
    lanjut: 'Ke neraca Coulomb',
  },
  {
    id: 'neraca',
    nama: 'Neraca Coulomb',
    fase: 'Hukum Coulomb',
    latar: '--latar-medan',
    guna: { cubit: 'memasang bola', kepal: '\u00BC kali', dua: '2 kali', telapak: '4 kali', tunjuk: 'tetap', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit satu bola, geser ke tiang kosong, lalu buka jarimu.', lalu: 'Geser ke tiang kosong, lalu buka jarimu.' },
      kepal: { guna: 'menggeser bola', cara: 'Kepalkan tangan pada bola kanan, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memasang bola', cara: 'Seret bola ini ke tiang yang kosong.' } },
    misi: 'Temukan aturan yang mengatur kuatnya gaya listrik',
    langkah: [
      {
        id: 'pasang',
        teks: 'Pasang bola yang tepat di neraca',
        fase: 'Besar dan tanda muatan',
        kali: PASANG_BOLA.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu bola dari rak',
        ke: 'tiang kosong',
        tugas: (n) => PASANG_BOLA[n].tugas,
        nilai: nilaiRak(PASANG_BOLA),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di atas tiang neraca yang kosong.' } },
      },
      {
        id: 'jarak',
        teks: 'Dekatkan bolanya sampai gayanya empat kali',
        fase: 'Jarak',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada bola kanan, geser sampai jarumnya di 0,9 N, lalu tahan.', lain: 'Seret bola kanan sampai jarumnya di 0,9 N, lalu diamkan.' },
        hasil: { judul: '20 cm, 0,9 N', teks: 'Jaraknya setengah, tetapi gayanya empat kali. Itulah kuadrat terbalik.' },
        lain: { lewat: { nada: 'info', teks: 'Terlalu dekat, jadi gayanya sudah melewati 0,9 N. Jauhkan sedikit.' } },
      },
      {
        id: 'ubah',
        teks: 'Ramalkan perubahan gayanya',
        fase: 'Berapa kali?',
        isyarat: 'dua',
        cara: { tangan: 'Dua jari 2 kali, telapak 4 kali, kepal \u00BC kali, satu jari tetap.', lain: 'Pilih gayanya menjadi berapa kali.' },
        jawab: [
          { isyarat: 'dua', aksi: 'dua', teks: '2 kali' },
          { isyarat: 'telapak', aksi: 'empat', teks: '4 kali' },
          { isyarat: 'kepal', aksi: 'seperempat', teks: '\u00BC kali' },
          { isyarat: 'tunjuk', aksi: 'tetap', teks: 'Tetap' },
        ],
        ...jawabSoal(UBAH_GAYA, ['dua', 'empat', 'seperempat', 'tetap']),
      },
    ],
    akhir: {
      soal: 'Gaya dua muatan pada jarak 30 cm adalah 0,1 N. Pada jarak 10 cm?',
      jawab: '0,9 N',
      alasan: 'Jaraknya sepertiga, jadi gayanya tiga kali tiga, yaitu sembilan kali.',
      pilihan: [
        { teks: '0,3 N', keliru: 'Kamu baru mengalikan tiga satu kali. Jaraknya harus dikuadratkan.' },
        { teks: '0,9 N' },
        { teks: '0,03 N', keliru: 'Makin dekat, gayanya makin kuat. Angkanya harus lebih besar dari 0,1.' },
      ],
    },
    tutup: 'Gayanya sudah bisa kamu ramalkan. Sekarang lihat ruang di sekitar muatannya.',
    lanjut: 'Ke peta medan',
  },
  {
    id: 'peta',
    nama: 'Peta medan',
    fase: 'Medan listrik',
    latar: '--latar-kota',
    guna: { cubit: 'memasang muatan', tunjuk: 'searah medan', telapak: 'menyalakan medan', kepal: 'melawan medan', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit muatannya, geser ke lingkaran kosong, lalu buka jarimu.', lalu: 'Geser ke lingkaran kosong, lalu buka jarimu.' },
      tunjuk: { guna: 'menelusuri garis', cara: 'Angkat telunjukmu di bola kuning, lalu ikuti garisnya.', lalu: 'Sekarang ikuti garisnya.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'memasang muatan', cara: 'Seret muatan ini ke lingkaran kosong.' },
      tahan: { guna: 'menyalakan medan', cara: 'Tahan di mana saja sampai medannya menyala.', peraga: 'telapak' },
    },
    misi: 'Baca medan yang tidak terlihat',
    langkah: [
      {
        id: 'muatan',
        teks: 'Susun muatan sesuai garis medannya',
        fase: 'Garis medan',
        kali: PASANG_MUATAN.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'muatan yang tepat',
        ke: 'lingkaran kosong',
        tugas: (n) => PASANG_MUATAN[n].tugas,
        nilai: nilaiRak(PASANG_MUATAN),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di lingkaran yang kosong.' } },
      },
      {
        id: 'telusur',
        teks: 'Telusuri garis medan dari positif ke negatif',
        fase: 'Arah medan',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Angkat telunjukmu di bola kuning, lalu ikuti garisnya ke muatan negatif.', lain: 'Seret bola kuning mengikuti garisnya sampai ke muatan negatif.' },
        hasil: { judul: 'Dari positif ke negatif', teks: 'Panah di bola kuning selalu menyinggung garisnya. Itulah arah medan di titik itu.' },
      },
      {
        id: 'asap',
        teks: 'Nyalakan medan di cerobong',
        fase: 'Penangkap debu',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 3.4,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai asapnya bersih.', lain: 'Tahan di mana saja sampai asapnya bersih.' },
        hasil: { judul: 'Debunya tertangkap', teks: 'Debunya diberi muatan negatif, lalu ditarik ke keping positif. Banyak pembangkit listrik membersihkan asapnya dengan cara ini.' },
      },
      {
        id: 'arah',
        teks: 'Ramalkan arah dorongannya',
        fase: 'Gaya di dalam medan',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari searah medan, kepal melawan medan, telapak tidak terdorong.', lain: 'Pilih arah dorongannya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'searah', teks: 'Searah medan' },
          { isyarat: 'kepal', aksi: 'lawan', teks: 'Melawan medan' },
          { isyarat: 'telapak', aksi: 'diam', teks: 'Tidak terdorong' },
        ],
        ...jawabSoal(ARAH, ['searah', 'lawan', 'diam']),
      },
    ],
    akhir: {
      soal: 'Kenapa dua garis medan tidak pernah berpotongan?',
      jawab: 'Di satu titik, medan hanya punya satu arah',
      alasan: 'Kalau berpotongan, muatan di titik itu harus terdorong ke dua arah sekaligus. Itu tidak mungkin.',
      pilihan: [
        { teks: 'Garisnya saling menolak seperti muatan', keliru: 'Garis medan hanya alat bantu gambar. Garis tidak bermuatan.' },
        { teks: 'Di satu titik, medan hanya punya satu arah' },
        { teks: 'Jaraknya terlalu jauh untuk bertemu', keliru: 'Di dekat muatan, garisnya justru sangat rapat. Pikirkan arah panahnya.' },
      ],
    },
    tutup: 'Kamu bisa membaca medan. Sekarang simpan energinya untuk menolong orang.',
    lanjut: 'Ke ruang kapasitor',
  },
  {
    id: 'kapasitor',
    nama: 'Ruang kapasitor',
    fase: 'Kapasitor',
    latar: '--latar-medan',
    guna: { kepal: 'memutar engkol', telapak: 'merapatkan keping', cubit: 'menyelipkan penyekat', dua: 'melepas muatan', tunjuk: 'naik', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada engkol, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
      telapak: { cara: 'Buka telapakmu di atas keping, lalu naik dan turunkan.', lalu: 'Sekarang naik dan turunkan.', ayun: 'naik' },
      cubit: { cara: 'Cubit penyekatnya, geser ke celah keping, lalu buka jarimu.', lalu: 'Geser ke celah keping, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'menyelipkan penyekat', cara: 'Seret penyekat ini ke celah di antara keping.' },
      tahan: { guna: 'melepas muatan', cara: 'Tahan di mana saja sampai muatannya lepas.', peraga: 'dua' },
    },
    misi: 'Isi alat kejut jantung milik UKS sekolah',
    langkah: [
      {
        id: 'isi',
        teks: 'Putar engkolnya sampai 400 V',
        fase: 'Mengisi muatan',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada engkol, lalu putar searah jarum jam.', lain: 'Seret gagang engkolnya memutar searah jarum jam.' },
        hasil: { judul: 'Terisi 400 V', teks: 'Engkolmu memindahkan elektron dari keping atas ke keping bawah. Kedua keping kini saling menahan muatannya.' },
      },
      {
        id: 'rapat',
        teks: 'Rapatkan kepingnya sampai 2 mm',
        fase: 'Jarak keping',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu di atas keping, lalu turunkan pelan-pelan.', lain: 'Seret keping atasnya ke bawah sampai 2 mm.' },
        hasil: { judul: 'Muatannya dua kali', teks: 'Tegangannya dijaga tetap 400 V dan jaraknya setengah. Karena itu, kapasitasnya dua kali.' },
      },
      {
        id: 'sekat',
        teks: 'Pilih bahan penyekatnya',
        fase: 'Bahan dielektrik',
        kali: PASANG_PENYEKAT.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu penyekat',
        ke: 'celah keping',
        tugas: (n) => PASANG_PENYEKAT[n].tugas,
        nilai: nilaiRak(PASANG_PENYEKAT),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di celah antara kedua keping.' } },
      },
      {
        id: 'kejut',
        teks: 'Uji pada boneka latihan',
        fase: 'Melepas energi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2.6,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai muatannya lepas.', lain: 'Tahan di mana saja sampai muatannya lepas.' },
        hasil: { judul: 'Lepas dalam sekejap', teks: 'Baterai mengisinya pelan-pelan, lalu kapasitor melepas semuanya sekaligus. Alat sungguhan memeriksa irama jantung dulu dan hanya dipakai sesuai petunjuknya.' },
      },
      {
        id: 'kapasitas',
        teks: 'Ramalkan kapasitasnya',
        fase: 'Naik, turun, atau tetap',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari naik, kepal turun, telapak tetap.', lain: 'Pilih naik, turun, atau tetap.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'naik', teks: 'Naik' },
          { isyarat: 'kepal', aksi: 'turun', teks: 'Turun' },
          { isyarat: 'telapak', aksi: 'tetap', teks: 'Tetap' },
        ],
        ...jawabSoal(UBAH_KAPASITOR, ['naik', 'turun', 'tetap']),
      },
    ],
    akhir: {
      soal: 'Tegangan kapasitor dibuat dua kali lipat. Energinya menjadi?',
      jawab: '4 kali',
      alasan: 'Energinya setengah dikali kapasitas dikali kuadrat tegangan. Dua dikuadratkan menjadi empat.',
      pilihan: [
        { teks: '2 kali', keliru: 'Muatannya memang dua kali, tetapi tegangannya juga ikut naik. Lihat pangkat di rumus energinya.' },
        { teks: 'Tetap', keliru: 'Yang tetap adalah kapasitasnya. Energinya bertambah.' },
        { teks: '4 kali' },
      ],
    },
    tutup: 'Alat di UKS sudah siap dipakai. Awannya makin gelap, jadi kita harus cepat ke atap sekolah.',
    lanjut: 'Ke menara petir',
  },
  {
    id: 'menara',
    nama: 'Menara petir',
    fase: 'Penangkal petir',
    latar: '--latar-kota',
    guna: { cubit: 'memasang penangkal', kepal: 'membunyikan lonceng', tunjuk: 'mengamati petir', dua: 'aman', telapak: 'berbahaya', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit batangnya, geser ke puncak atap, lalu buka jarimu.', lalu: 'Geser ke puncak atap, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada tali lonceng, lalu tarik naik dan turun.', lalu: 'Sekarang tarik naik dan turun.', ayun: 'naik' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'memasang penangkal', cara: 'Seret batang ini ke puncak atap.' },
      tahan: { guna: 'mengamati petir', cara: 'Tahan di mana saja sampai petirnya menyambar.', peraga: 'tunjuk' },
    },
    misi: 'Lindungi sekolah sebelum petir berikutnya datang',
    langkah: [
      {
        id: 'rakit',
        teks: 'Pasang tiga bagian penangkal petir',
        fase: 'Jalan ke tanah',
        kali: BAGIAN,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu bagian',
        ke: 'tempat yang bertanda',
        sisa: (n) => (n === 1 ? 'Tinggal satu bagian lagi. Tanpa bagian ini, jalannya terputus.' : 'Bagian ini sudah kencang. Tinggal dua bagian lagi.'),
        hasil: { judul: 'Jalannya tersambung', teks: 'Batang penerima, kabel penyalur, lalu batang pentanahan. Arus petir akan memilih jalan yang mudah ini.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang bertanda di sekolahnya.' } },
      },
      {
        id: 'lonceng',
        teks: 'Bunyikan lonceng supaya semua masuk',
        fase: 'Guntur terdengar',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada talinya, lalu tarik naik dan turun.', lain: 'Seret tali loncengnya naik dan turun.' },
        hasil: { judul: 'Semua sudah di dalam', teks: 'Kalau guntur terdengar, petirnya cukup dekat untuk menyambar. Bangunan yang kokoh adalah tempat terbaik.' },
      },
      {
        id: 'sambar',
        teks: 'Amati petirnya menyambar',
        fase: 'Sambaran balik',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'tunjuk',
        lama: 4,
        cara: { tangan: 'Tunjuk awannya, lalu tahan sampai petirnya menyambar.', lain: 'Tahan di mana saja sampai petirnya menyambar.' },
        hasil: { judul: 'Arusnya masuk ke tanah', teks: 'Sambutannya naik dari batang penerima, bukan dari atap. Arus puluhan ribu ampere lewat di kabel, dan semua orang selamat.' },
      },
      {
        id: 'aman',
        teks: 'Latih warga desa',
        fase: 'Aman atau berbahaya',
        isyarat: 'dua',
        cara: { tangan: 'Dua jari untuk aman, telapak untuk berbahaya.', lain: 'Pilih aman atau berbahaya.' },
        jawab: [
          { isyarat: 'dua', aksi: 'aman', teks: 'Aman' },
          { isyarat: 'telapak', aksi: 'bahaya', teks: 'Berbahaya' },
        ],
        ...jawabSoal(AMAN, ['aman', 'bahaya']),
      },
    ],
    akhir: {
      soal: 'Kenapa penangkal petir melindungi sekolah?',
      jawab: 'Menyediakan jalan mudah ke tanah',
      alasan: 'Petirnya tetap menyambar, tetapi arusnya lewat kabel. Dinding dan isi bangunannya tidak dilewati.',
      pilihan: [
        { teks: 'Mencegah petir menyambar', keliru: 'Kamu baru saja melihat petirnya tetap menyambar. Perhatikan jalan arusnya.' },
        { teks: 'Menyediakan jalan mudah ke tanah' },
        { teks: 'Menghabiskan muatan awan', keliru: 'Muatan awan terlalu banyak untuk dihabiskan sebatang logam.' },
      ],
    },
    tutup: 'Sekolahnya aman, dan warga desa tahu harus berbuat apa. Kamu resmi menjadi penjinak petir.',
    lanjut: 'Lihat hasilnya',
  },
]

export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
