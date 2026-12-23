/** Isi Rakit Molekul. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import type { RuangMain } from '../../jelajah/aturan.ts'
import { banyakDomain, molekul } from '../susunan.ts'

/** Molekul beratom tepi dua yang bentuknya ditiru dengan jari. */
export const TIRU = ['CO2', 'SO2', 'H2O', 'XeF2'] as const
/** Yang ditimbang kepolarannya. Minyak digambar sebagai sepotong rantai C dan H. */
export const KUTUB = ['CO2', 'H2O', 'CHCl3', 'minyak'] as const
export const polar = (id: (typeof KUTUB)[number]) => id !== 'minyak' && molekul(id).polar

const KATA_TIRU: Record<(typeof TIRU)[number], [benar: string, keliru: string]> = {
  CO2: ['Dua domain menjauh sampai 180°. Ikatan rangkap ke tiap O tetap dihitung satu domain.', 'Hanya ada dua domain, dan tidak ada yang mendorong dari samping. Keduanya menjauh sampai berseberangan.'],
  SO2: ['Domain ketiganya pasangan bebas yang ikut mendorong. Kedua ikatannya tersisa di sudut sekitar 119°.', 'Tiga domain membagi satu lingkaran, dan satu di antaranya pasangan bebas. Kedua ikatannya tidak bisa berseberangan.'],
  H2O: ['Dua dari empat arah tetrahedral ditempati pasangan bebas. Kedua ikatannya tersisa di sudut 104,5°.', 'Kamu baru saja merakitnya. Empat domain mengarah ke sudut tetrahedron, jadi kedua ikatannya tidak berseberangan.'],
  XeF2: ['Tiga pasangan bebasnya mengisi sabuk tengah dan saling mengimbangi. Kedua F berhadapan di dua ujung.', 'Ketiga pasangan bebasnya membagi rata sabuk tengah. Kedua F terdorong ke dua ujung yang berhadapan.'],
}
function tiru(aksi: string, sudah: number) {
  if (aksi !== 'lurus' && aksi !== 'v') return null
  const id = TIRU[sudah]
  const benar = (aksi === 'lurus') === (molekul(id).bentuk === 'Linear')
  return benar ? { benar, judul: aksi === 'lurus' ? 'Benar, lurus' : 'Benar, bentuk V', teks: KATA_TIRU[id][0] } : { benar, teks: KATA_TIRU[id][1] }
}

const KATA_KUTUB: Record<(typeof KUTUB)[number], [soal: string, benar: string, keliru: string]> = {
  CO2: ['CO₂ lurus, dengan dua tarikan yang sama kuat.', 'Kedua tarikannya sama besar dan berlawanan arah, jadi jumlahnya nol. Medan listrik tidak memutarnya.', 'Tiap ikatannya memang polar, tetapi keduanya menarik ke arah berlawanan. Coba jumlahkan kedua panahnya.'],
  H2O: ['H₂O berbentuk V.', 'Kedua tarikannya condong ke oksigen dan tidak saling meniadakan. Sisi oksigennya berputar ke pelat positif.', 'Kedua panahnya tidak berlawanan arah, karena molekulnya bengkok. Jumlahnya tidak nol.'],
  CHCl3: ['CHCl₃ tetrahedral, tetapi satu atom tepinya H.', 'Ketiga Cl menarik elektron lebih kuat daripada H, jadi jumlahnya tidak nol. Bentuk yang simetris saja belum cukup.', 'Keempat atom tepinya tidak sama. Tarikan ke arah Cl jauh lebih kuat daripada ke arah H.'],
  minyak: ['Minyak sebagian besar berupa rantai C dan H.', 'C dan H menarik elektron hampir sama kuat, jadi minyak nonpolar. Inilah yang membuatnya tidak bergaul dengan air.', 'C dan H menarik elektron hampir sama kuat. Tidak ada ujung yang jelas positif atau negatif.'],
}
function kutub(aksi: string, sudah: number) {
  if (aksi !== 'polar' && aksi !== 'nonpolar') return null
  const id = KUTUB[sudah]
  const benar = (aksi === 'polar') === polar(id)
  return benar ? { benar, judul: `Benar, ${aksi}`, teks: KATA_KUTUB[id][1] } : { benar, teks: KATA_KUTUB[id][2] }
}

/** Kalimat untuk langkah yang diselesaikan dengan mengangkat dua jari. */
const DUA = { tangan: 'Angkat dua jari, lalu tahan. Dua jari untuk dua elektron.', lain: 'Tahan di mana saja sampai garisnya penuh.' }

export const RUANG: RuangMain[] = [
  {
    id: 'air',
    nama: 'Dalam tetes air',
    fase: 'Bagian molekul',
    latar: '--latar-molekul',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Kenali bagian-bagian molekul air raksasa',
    temuan: [
      { id: 'pusat', nama: 'Atom pusat', isi: 'Oksigen mengikat atom lain di sekelilingnya. Bentuk molekul ditentukan oleh pasangan elektron di sekitar atom ini.' },
      { id: 'tepi', nama: 'Atom tepi', isi: 'Di air, atom tepinya dua hidrogen. Nama bentuk molekul dibaca dari letak atom-atomnya saja.' },
      { id: 'ikatan', nama: 'Pasangan ikatan', isi: 'Dua elektron yang dipakai bersama, satu dari oksigen dan satu dari hidrogen. Pasangan ini menahan kedua atom tetap berdekatan.' },
      { id: 'bebas', nama: 'Pasangan bebas', isi: 'Dua elektron yang hanya milik oksigen dan tidak mengikat atom mana pun. Air punya dua pasang seperti ini.' },
      { id: 'sudut', nama: 'Sudut ikatan', isi: 'Sudut antara dua ikatan pada atom pusat. Di air besarnya 104,5°, jadi molekulnya tidak lurus.' },
    ],
    tanya: [
      { soal: 'Tunjukkan elektron yang tidak mengikat atom mana pun', jawab: 'bebas', alasan: 'Pasangan bebas tidak terlihat sebagai atom. Walau begitu, pasangan ini ikut menentukan bentuk molekul.' },
      { soal: 'Tunjukkan elektron yang dipakai bersama oleh O dan H', jawab: 'ikatan', alasan: 'Pasangan ikatan selalu berada di antara dua atom.' },
    ],
    tutup: 'Satu molekul air sudah kamu kenal. Sekarang cari tahu kenapa ikatannya tidak lurus.',
    lanjut: 'Masuk ke awan elektron',
  },
  {
    id: 'tolak',
    nama: 'Awan elektron',
    fase: 'Domain elektron',
    latar: '--latar-medan',
    guna: { dua: 'menambah sepasang elektron', telapak: 'mendorong elektron', kepal: 'tetap di tempat', jempol: 'lanjut' },
    coba: { telapak: { cara: 'Buka telapakmu, lalu gerakkan mendekati awannya.', lalu: 'Sekarang gerakkan di sekitar awannya.', ayun: 'putar' } },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menambah sepasang elektron', cara: 'Tahan di mana saja sampai awannya bertambah.', peraga: 'dua' },
      seret: { guna: 'mendorong elektron', cara: 'Seret muatan negatif ini di sekitar awannya sampai garisnya penuh.' },
    },
    misi: 'Cari susunan yang membuat pasangan elektron paling berjauhan',
    langkah: [
      {
        id: 'tambah',
        teks: 'Tambah pasangan elektron',
        fase: 'Domain elektron',
        kali: 2,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 1.2,
        cara: DUA,
        sisa: () => 'Dua pasang berhenti berseberangan, sudutnya 180°. Tambah sekali lagi.',
        hasil: { judul: 'Tiga pasang, 120°', teks: 'Ketiganya membagi rata satu lingkaran. Semuanya masih muat di satu bidang datar.' },
      },
      {
        id: 'usir',
        teks: 'Dorong awannya',
        fase: 'Domain elektron',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu gerakkan di sekitar awannya.', lain: 'Seret muatan negatif di sekitar awannya.' },
        hasil: { judul: 'Awannya menghindar', teks: 'Telapakmu bermuatan negatif, sama seperti elektron, jadi keduanya saling menolak. Antar awan pun begitu.' },
      },
      {
        id: 'empat',
        teks: 'Tambah pasangan keempat',
        fase: 'Domain elektron',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 1.2,
        cara: DUA,
        hasil: { judul: 'Empat pasang, 90°', teks: 'Di bidang datar, jarak terjauhnya hanya 90°. Mungkin masih ada tempat yang lebih lapang.' },
      },
      {
        id: 'ruang',
        teks: 'Cari tempat lebih lapang',
        fase: 'Domain elektron',
        kali: 1,
        jenis: 'jawab',
        isyarat: 'telapak',
        tugas: () => 'Bisakah keempatnya lebih berjauhan lagi?',
        cara: { tangan: 'Buka telapak kalau bisa, atau kepalkan kalau tidak.', lain: 'Pilih jawabanmu.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'ruang', teks: 'Bisa, keluar dari bidangnya' },
          { isyarat: 'kepal', aksi: 'datar', teks: 'Tidak, sudah paling jauh' },
        ],
        nilai: (aksi) =>
          aksi === 'ruang'
            ? { benar: true, judul: 'Benar, 109,5°', teks: 'Awannya menyebar ke segala arah, tidak lagi sebidang. Susunan ini disebut tetrahedral.' }
            : aksi === 'datar'
              ? { benar: false, teks: 'Itu jarak terjauh di bidang datar. Awannya masih bisa bergeser ke depan dan ke belakang.' }
              : null,
      },
      {
        id: 'enam',
        teks: 'Lengkapi enam pasang',
        fase: 'Domain elektron',
        kali: 2,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 1.2,
        cara: DUA,
        sisa: () => 'Lima pasang: tiga di sabuk tengah, dua di kedua ujung. Sudutnya 120° dan 90°.',
        hasil: { judul: 'Enam pasang, 90°', teks: 'Setiap pasang bersudut 90° dengan tetangganya. Susunan ini disebut oktahedral.' },
      },
    ],
    akhir: {
      soal: 'Apa yang menentukan susunan pasangan elektron?',
      jawab: 'Tolakan antar pasangan',
      alasan: 'Semua pasangan bermuatan negatif, jadi masing-masing mencari tempat terjauh dari yang lain. Gagasan ini disebut teori VSEPR.',
      pilihan: [
        { teks: 'Berat atom di tepinya', keliru: 'Tadi tidak ada atom di tepinya, dan susunannya tetap terbentuk. Yang bekerja hanya tolakan muatan.' },
        { teks: 'Tolakan antar pasangan' },
        { teks: 'Tarikan inti atom', keliru: 'Inti menarik semua pasangan ke tengah, tanpa memilih arah. Arahnya terbentuk karena pasangan itu saling mendorong.' },
      ],
    },
    tutup: 'Sekarang kamu tahu cara elektron membagi ruang. Pakai aturan itu untuk merakit molekul.',
    lanjut: 'Ke meja rakit',
  },
  {
    id: 'rakit',
    nama: 'Meja rakit',
    fase: 'Pasangan bebas',
    latar: '--latar-sel',
    guna: { cubit: 'memasang atom', dua: 'sepasang elektron, atau bentuk V', telapak: 'membuka sudut', kepal: 'menutup sudut', tunjuk: 'bentuk lurus', jempol: 'lanjut' },
    coba: { cubit: { cara: 'Cubit hidrogennya, geser ke lingkaran di karbon, lalu buka jarimu.', lalu: 'Geser ke lingkarannya, lalu buka jarimu.' } },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'memasang atom', cara: 'Seret hidrogen ini ke lingkaran di karbon.' },
      tahan: { guna: 'memberi sepasang elektron', cara: 'Tahan di mana saja sampai awannya muncul.', peraga: 'dua' },
    },
    misi: 'Rakit metana, ubah menjadi amonia dan air, lalu tebak bentuk molekul lain',
    langkah: [
      {
        id: 'pasang',
        teks: 'Pasang hidrogen ke karbon',
        fase: 'Metana',
        kali: 4,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu hidrogen',
        ke: 'lingkarannya',
        sisa: (n) => (n === 3 ? 'Satu elektron karbon dan satu elektron hidrogen menjadi pasangan ikatan. Pasang 3 lagi.' : `Pasang ${n} lagi.`),
        hasil: { judul: 'Metana, CH₄', teks: 'Empat ikatan tanpa pasangan bebas. Bentuknya tetrahedral dengan sudut 109,5°.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di lingkarannya, tepat di dekat elektron karbon.' } },
      },
      {
        id: 'nitrogen',
        teks: 'Ganti karbon dengan nitrogen',
        fase: 'Nitrogen',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 1.5,
        cara: DUA,
        hasil: { judul: 'Satu pasangan bebas', teks: 'Nitrogen punya 5 elektron valensi. Tiga dipakai untuk mengikat, dua sisanya menjadi pasangan bebas.' },
      },
      {
        id: 'jepit',
        teks: 'Tebak perubahan sudutnya',
        fase: 'Amonia',
        kali: 1,
        jenis: 'jawab',
        isyarat: 'kepal',
        tugas: () => 'Pasangan bebas mendorong lebih kuat. Sudut antar ikatannya membuka atau menutup?',
        cara: { tangan: 'Buka telapak untuk membuka, atau kepalkan untuk menutup.', lain: 'Pilih yang terjadi pada sudutnya.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'buka', teks: 'Membuka' },
          { isyarat: 'kepal', aksi: 'tutup', teks: 'Menutup' },
        ],
        nilai: (aksi) =>
          aksi === 'tutup'
            ? { benar: true, judul: 'Benar, menutup sampai 107°', teks: 'Awan pasangan bebas lebih lebar, jadi ketiga ikatannya terdorong saling mendekat. Inilah amonia, NH₃.' }
            : aksi === 'buka'
              ? { benar: false, teks: 'Pasangan bebas mendorong semua ikatan menjauh darinya. Akibatnya ketiga ikatan itu saling mendekat.' }
              : null,
      },
      {
        id: 'oksigen',
        teks: 'Ganti nitrogen dengan oksigen',
        fase: 'Air',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 1.5,
        cara: DUA,
        hasil: { judul: 'Air, H₂O', teks: 'Oksigen punya 6 elektron valensi, jadi pasangan bebasnya dua. Dorongannya menutup sudut sampai 104,5°.' },
      },
      {
        id: 'tiru',
        teks: 'Tiru bentuk molekulnya',
        fase: 'Lurus atau V',
        kali: TIRU.length,
        jenis: 'jawab',
        isyarat: 'tunjuk',
        tugas: (n) => {
          const x = molekul(TIRU[n])
          return `${x.rumus}: ${banyakDomain(x)} domain, ${x.bebas || 'tanpa'} pasangan bebas. Lurus atau V?`
        },
        cara: { tangan: 'Satu telunjuk untuk lurus, dua jari untuk bentuk V.', lain: 'Pilih bentuk yang terjadi setelah semua domainnya saling menjauh.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'lurus', teks: 'Lurus' },
          { isyarat: 'dua', aksi: 'v', teks: 'Bentuk V' },
        ],
        nilai: tiru,
      },
    ],
    akhir: {
      soal: 'Kenapa sudut di air lebih kecil daripada di metana?',
      jawab: 'Pasangan bebas mendorong kuat',
      alasan: 'Air punya dua pasangan bebas, metana tidak punya. Dorongannya menutup sudut dari 109,5° menjadi 104,5°.',
      pilihan: [
        { teks: 'Atom tepinya tinggal dua', keliru: 'CO₂ juga punya dua atom tepi, tetapi sudutnya 180°. Yang membedakan adalah pasangan bebasnya.' },
        { teks: 'Oksigen lebih besar dari karbon', keliru: 'Oksigen justru sedikit lebih kecil daripada karbon. Coba ingat apa yang muncul setiap kali atom pusatnya diganti.' },
        { teks: 'Pasangan bebas mendorong kuat' },
      ],
    },
    tutup: 'Kamu sudah bisa menebak bentuk dari jumlah domainnya. Di galeri ada bentuk yang lebih besar.',
    lanjut: 'Buka galeri bentuk',
  },
  {
    id: 'galeri',
    nama: 'Galeri bentuk',
    fase: 'Bentuk molekul',
    latar: '--latar-kota',
    guna: { tunjuk: 'terbang ke sana', cubit: 'memeriksa', dua: 'ke bagian berikutnya', jempol: 'lanjut' },
    misi: 'Kenali lima bentuk molekul dari dekat',
    temuan: [
      { id: 'BF3', nama: 'Segitiga datar', isi: 'BF₃ punya tiga ikatan tanpa pasangan bebas. Semua atomnya sebidang, dengan sudut 120°.' },
      { id: 'NH3', nama: 'Piramida segitiga', isi: 'NH₃ punya tiga ikatan dan satu pasangan bebas. Pasangan bebasnya mendorong ketiga ikatan ke satu sisi, jadi tidak datar.' },
      { id: 'SF4', nama: 'Jungkat-jungkit', isi: 'SF₄ punya empat ikatan dan satu pasangan bebas. Dua F menjadi papannya, dua F lain menjadi kakinya.' },
      { id: 'XeF4', nama: 'Segi empat datar', isi: 'XeF₄ punya empat ikatan dan dua pasangan bebas. Kedua pasangan bebasnya berseberangan, jadi keempat F tetap sebidang.' },
      { id: 'SF6', nama: 'Oktahedral', isi: 'SF₆ punya enam ikatan tanpa pasangan bebas. Kalau keenam F dihubungkan, terbentuk bangun dengan delapan sisi.' },
    ],
    tanya: [
      { soal: 'Tunjukkan molekul yang keempat atom tepinya sebidang', jawab: 'XeF4', alasan: 'Dua pasangan bebasnya berada di atas dan di bawah bidang itu, dan dorongannya seimbang.' },
      { soal: 'Tunjukkan molekul dengan tiga atom tepi yang tidak sebidang dengan atom pusatnya', jawab: 'NH3', alasan: 'Ada satu pasangan bebas yang mendorong dari satu sisi. Di BF₃ dorongan seperti itu tidak ada, jadi bentuknya datar.' },
      { soal: 'Tunjukkan molekul tanpa pasangan bebas yang tidak datar', jawab: 'SF6', alasan: 'Enam ikatan terlalu banyak untuk satu bidang. BF₃ juga tidak punya pasangan bebas, tetapi bentuknya datar.' },
    ],
    tutup: 'Sekarang kamu bisa membaca bentuk. Waktunya mencari tahu kenapa air tidak mempan melawan minyak.',
    lanjut: 'Kembali ke piring',
  },
  {
    id: 'piring',
    nama: 'Piring berminyak',
    fase: 'Kepolaran',
    latar: '--latar-molekul',
    guna: { dua: 'polar, punya dua kutub', kepal: 'nonpolar, atau menggosok', telapak: 'menyiram air', cubit: 'mengambil sabun', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan untuk memegang spons, lalu gosok ke kiri dan kanan.', lalu: 'Sekarang gosok ke kiri dan kanan.', ayun: 'geser' },
      cubit: { cara: 'Cubit sabunnya, geser ke minyak, lalu buka jarimu.', lalu: 'Geser ke minyaknya, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'mengambil sabun', cara: 'Seret sabun ini ke minyaknya.' },
      tahan: { guna: 'menyiram air', cara: 'Tahan di mana saja sampai airnya mengalir.', peraga: 'telapak' },
    },
    misi: 'Cari tahu siapa yang polar, lalu bersihkan piringnya',
    langkah: [
      {
        id: 'kutub',
        teks: 'Timbang tarikan elektronnya',
        fase: 'Kepolaran',
        kali: KUTUB.length,
        jenis: 'jawab',
        isyarat: 'dua',
        tugas: (n) => `${KATA_KUTUB[KUTUB[n]][0]} Polar atau nonpolar?`,
        cara: { tangan: 'Dua jari untuk polar, kepalan untuk nonpolar.', lain: 'Jumlahkan panahnya, lalu pilih jawabanmu.' },
        jawab: [
          { isyarat: 'dua', aksi: 'polar', teks: 'Polar' },
          { isyarat: 'kepal', aksi: 'nonpolar', teks: 'Nonpolar' },
        ],
        nilai: kutub,
      },
      {
        id: 'siram',
        teks: 'Siram minyaknya dengan air',
        fase: 'Air saja',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 2.4,
        hasil: { judul: 'Minyaknya tidak ikut', teks: 'Molekul air saling menarik jauh lebih kuat daripada menarik minyak. Airnya lewat, minyaknya tetap menempel.' },
      },
      {
        id: 'sabun',
        teks: 'Tancapkan sabun ke minyak',
        fase: 'Sabun',
        kali: 3,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu molekul sabun',
        ke: 'minyaknya',
        sisa: (n) => (n === 2 ? 'Ekornya nonpolar, jadi masuk ke minyak. Kepalanya bermuatan, jadi menghadap ke air.' : 'Pasang satu lagi.'),
        hasil: { judul: 'Minyaknya terkepung', teks: 'Sabun lain ikut berdatangan. Sekarang permukaan minyaknya penuh kepala sabun, dan kepala itu tertarik ke air.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di dekat minyaknya, supaya ekornya bisa masuk.' } },
      },
      {
        id: 'gosok',
        teks: 'Gosok sampai minyaknya lepas',
        fase: 'Misel',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan untuk memegang spons, lalu gosok ke kiri dan kanan.', lain: 'Seret sponsnya ke kiri dan kanan di atas minyak.' },
        hasil: { judul: 'Misel terbentuk', teks: 'Minyaknya pecah menjadi butiran kecil yang terbungkus sabun. Butiran seperti ini disebut misel.' },
      },
      {
        id: 'bilas',
        teks: 'Bilas sampai bersih',
        fase: 'Bilas',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 2.4,
        hasil: { judul: 'Piringnya bersih', teks: 'Air menarik kepala sabunnya, dan minyak di dalam misel ikut hanyut.' },
      },
    ],
    akhir: {
      soal: 'Kenapa sabun bisa mengangkat minyak?',
      jawab: 'Ekornya ke minyak, kepalanya ke air',
      alasan: 'Satu ujung nonpolar, ujung lain bermuatan. Karena itu sabun bisa menggandeng minyak dan air sekaligus.',
      pilihan: [
        { teks: 'Ekornya ke minyak, kepalanya ke air' },
        { teks: 'Sabun mengubah minyak jadi air', keliru: 'Minyaknya tetap minyak. Yang berubah hanya tempatnya, sekarang terkurung di dalam misel.' },
        { teks: 'Sabun membuat air jadi nonpolar', keliru: 'Air tetap polar. Justru karena itu air bisa menarik kepala sabun.' },
      ],
    },
    tutup: 'Dari elektron yang saling menolak, kamu sampai ke piring yang bersih. Bentuk menentukan kepolaran, dan kepolaran menentukan siapa bercampur dengan siapa.',
    lanjut: 'Lihat hasilnya',
  },
]
