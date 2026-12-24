/** Isi Kereta Es Krim. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'
import { SIKLUS } from '../hitung.ts'

// ---------------------------------------------------------------- 2. Korek api piston
/** Suhu nyala kawul, suhu awal udaranya, dan sejauh mana udaranya bisa dimampatkan. */
export const KOREK = { nyala: 260 + 273, awal: 293, rasio: 6 } as const
export const PINTU_KALOR = [
  { aksi: 'adiabat', tugas: 'Udara ban bocor menyembur dalam sekejap. Adiabatik atau isotermal?', judul: 'Benar, adiabatik', benar: 'Pemuaiannya terlalu cepat, jadi kalor dari luar terlambat masuk. Udaranya mendingin.', keliru: 'Perhatikan kata sekejap. Kalor butuh waktu untuk melewati dinding.' },
  { aksi: 'isoterm', tugas: 'Suntikan tertutup ditekan sangat pelan di dalam air. Adiabatik atau isotermal?', judul: 'Benar, isotermal', benar: 'Kalornya sempat keluar ke air sedikit demi sedikit. Karena itu, suhunya hampir tidak berubah.', keliru: 'Gerakannya pelan, dan ada air yang siap menerima kalor. Suhunya sempat menyamai air.' },
  { aksi: 'isoterm', tugas: 'Q dan W sama besar, jadi energi dalamnya tetap. Adiabatik atau isotermal?', judul: 'Benar, isotermal', benar: 'Semua kalor yang masuk keluar lagi sebagai usaha. Energi dalam gas ideal tetap kalau suhunya tetap.', keliru: 'Pada proses adiabatik, Q harus nol. Di sini kalornya justru mengalir.' },
  { aksi: 'adiabat', tugas: 'Udara lembap naik ke puncak gunung lalu mendingin. Adiabatik atau isotermal?', judul: 'Benar, adiabatik', benar: 'Udaranya memuai karena tekanan di atas lebih rendah. Energinya terpakai untuk mendorong udara di sekitarnya.', keliru: 'Udaranya mendingin, jadi suhunya berubah. Isotermal berarti suhunya tetap.' },
  { aksi: 'adiabat', tugas: 'Mesin diesel menyalakan solar tanpa busi. Adiabatik atau isotermal?', judul: 'Benar, adiabatik', benar: 'Cara kerjanya sama dengan korek api piston. Udara yang dimampatkan cepat sudah cukup panas untuk membakar solar.', keliru: 'Ingat yang baru kamu lakukan pada kawul. Panasnya datang dari dorongan yang cepat.' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 3. Ketel
export const KAYU = 3
/** Suhu ketel dalam kelvin. Volumenya tetap, jadi tekanannya sebanding dengan suhunya: 300 K memberi 100 kPa. */
export const KETEL = { awal: 300, maks: 760, dari: 560, sampai: 640, lepas: 690 } as const
export const tekananKetel = (T: number) => (T / KETEL.awal) * 100
export const TEKANAN = [
  { aksi: 'naik', tugas: 'Ban motor makin panas di jalan siang hari. Tekanannya naik atau turun?', judul: 'Benar, naik', benar: 'Volume bannya hampir tetap, jadi tekanannya ikut suhu mutlaknya. Karena itu, tekanan ban diukur saat bannya masih dingin.', keliru: 'Partikel yang lebih cepat menabrak dinding lebih keras. Ingat jarum ketelmu tadi.' },
  { aksi: 'turun', tugas: 'Gas dipindahkan ke tabung yang dua kali lebih besar, suhunya sama. Tekanannya naik atau turun?', judul: 'Benar, turun', benar: 'Jarak antardinding lebih jauh, jadi tabrakannya lebih jarang. Tekanannya menjadi setengahnya.', keliru: 'Bayangkan partikel yang sama di ruang yang lebih luas. Dindingnya lebih jarang tersentuh.' },
  { aksi: 'turun', tugas: 'Botol kosong ditutup rapat lalu masuk kulkas. Tekanan di dalamnya naik atau turun?', judul: 'Benar, turun', benar: 'Partikelnya melambat, lalu udara luar menekan botol plastiknya sampai penyok.', keliru: 'Botolnya nanti terlihat penyok. Cari sisi yang tekanannya lebih kecil.' },
  { aksi: 'naik', tugas: 'Udara dipompa lagi ke ban yang sudah kencang. Tekanannya naik atau turun?', judul: 'Benar, naik', benar: 'Jumlah partikelnya bertambah di ruang yang hampir sama. Dindingnya ditabrak lebih sering.', keliru: 'Volume dan suhunya hampir sama. Yang bertambah adalah jumlah partikelnya.' },
  { aksi: 'naik', tugas: 'Suntikan yang tertutup ditekan sampai isinya tinggal separuh. Tekanannya naik atau turun?', judul: 'Benar, naik', benar: 'Volumenya setengah, jadi tekanannya dua kali. Ini hukum Boyle.', keliru: 'Coba rasakan lewat jarimu. Makin dalam ditekan, makin kuat dorongan baliknya.' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 4. Silinder
export const TUJUAN = [
  { aksi: 'dalam', nama: 'Energi dalam' },
  { aksi: 'usaha', nama: 'Usaha piston' },
] as const
/** Ke mana 100 J pergi pada tiga keadaan silinder. */
export const KIRIM = [
  { ke: 'dalam', proses: 'isokhor', tugas: 'Pistonnya dikunci. Kirim 100 J kalor ini ke tempatnya', judul: 'Semuanya menjadi energi dalam', benar: 'Piston diam berarti usahanya nol. Seluruh kalornya memanaskan gas.', keliru: 'Pistonnya terkunci, jadi tidak ada yang terdorong. Tanpa gerakan, usahanya nol.' },
  { ke: 'usaha', proses: 'isoterm', tugas: 'Suhunya dijaga tetap dan pistonnya bebas. Kirim 100 J kalor ini ke tempatnya', judul: 'Semuanya menjadi usaha', benar: 'Suhu yang tetap berarti energi dalamnya tetap. Kalornya langsung diteruskan ke piston.', keliru: 'Kalau energi dalamnya bertambah, suhunya akan naik. Di sini suhunya dijaga tetap.' },
  { ke: 'usaha', proses: 'adiabat', tugas: 'Silindernya dibungkus rapat dan pistonnya bebas. Pindahkan 100 J dari dalam gas ini', judul: 'Energi dalamnya terpakai', benar: 'Tidak ada kalor yang masuk, jadi gas membayar dari tabungannya sendiri. Akibatnya, gasnya mendingin.', keliru: 'Pistonnya bergerak keluar, jadi ada usaha yang harus dibayar. Balok ini sudah berada di dalam gas sejak awal.' },
] as const
/** Volume awal dan akhir silinder dalam liter, pada tekanan tetap dalam kPa. */
export const DORONG = { P: 100, dari: 2, ke: 4 } as const
export const PROSES = [
  { aksi: 'isobar', tugas: 'Uap dari ketel terus masuk sambil mendorong piston. Tekanannya tetap', judul: 'Benar, isobarik', benar: 'Tekanannya dijaga ketel, sedangkan volumenya bertambah. Garisnya mendatar di grafik P terhadap V.', keliru: 'Cari besaran yang disebut tetap. Bar adalah satuan tekanan.' },
  { aksi: 'adiabat', tugas: 'Katupnya menutup, lalu uap yang terkurung memuai sekejap', judul: 'Benar, adiabatik', benar: 'Kalor tidak sempat masuk, jadi uapnya mendingin sambil mendorong. Masinis menghemat uap dengan cara ini.', keliru: 'Perhatikan kata sekejap dan terkurung. Tidak ada waktu untuk kalor.' },
  { aksi: 'adiabat', tugas: 'Udara di dalam pompa sepeda ditekan cepat sampai ujungnya panas', judul: 'Benar, adiabatik', benar: 'Usahamu langsung menjadi energi dalam udaranya. Ini kebalikan dari uap yang memuai tadi.', keliru: 'Suhunya naik padahal tidak ada api. Energinya datang dari tanganmu.' },
  { aksi: 'isokhor', tugas: 'Kaleng yang tertutup rapat tertinggal di dekat tungku', judul: 'Benar, isokhorik', benar: 'Volumenya tidak bisa berubah, jadi tekanannya yang naik. Itulah bahayanya memanaskan kaleng tertutup.', keliru: 'Kalengnya kaku dan tertutup. Cari besaran yang tidak bisa berubah di sana.' },
  { aksi: 'isoterm', tugas: 'Gas memuai sangat pelan di dalam bak air yang besar', judul: 'Benar, isotermal', benar: 'Air memberi kalor sedikit demi sedikit, jadi suhunya selalu sama dengan bak airnya.', keliru: 'Bak airnya besar dan gerakannya pelan. Pikirkan besaran yang dijaga oleh air itu.' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 5. Roda
/** Putaran roda yang diminta. Satu putaran sama dengan satu siklus penuh. */
export const PUTARAN = 2
/** Letak di siklus Carnot (0 sampai 4) saat rodanya sudah berputar sejauh `f` (0 sampai 1), supaya engkolnya tepat mengikuti tangan. */
export function letakSiklus(f: number) {
  const [a, b, c, d] = SIKLUS.carnot.sudut.map((s) => s.V)
  const V = a + ((1 - Math.cos(f * Math.PI * 2)) / 2) * (c - a)
  if (f < 0.5) return V < b ? (V - a) / (b - a) : 1 + (V - b) / (c - b)
  return V > d ? 2 + (c - V) / (c - d) : 3 + (d - V) / (d - a)
}
export const SUHU = [
  { aksi: 'uap', nama: 'Uap 450 K', T: 450 },
  { aksi: 'kabut', nama: 'Kabut 280 K', T: 280 },
  { aksi: 'bara', nama: 'Bara 900 K', T: 900 },
  { aksi: 'kolam', nama: 'Kolam 300 K', T: 300 },
] as const
const KELIRU_SUHU: Record<string, string>[] = [
  { uap: 'Bisa berputar, tetapi efisiensinya paling tinggi 38%. Cari yang lebih panas lagi.', kabut: 'Kabut gunung terlalu dingin untuk memberi kalor. Simpan untuk sisi satunya.', kolam: 'Air kolam terlalu dingin untuk memberi kalor. Cari yang membara.' },
  { uap: 'Uapnya masih panas, jadi kalornya sulit dibuang. Efisiensinya hanya bisa 50%.', kolam: 'Sudah dekat, paling tinggi 67%. Masih ada yang lebih dingin.' },
]
export const KLAIM = [
  { aksi: 'mungkin', tugas: 'Menerima 800 J, memberi usaha 200 J, dan membuang 600 J. Mungkin atau mustahil?', judul: 'Benar, mungkin', benar: 'Jumlahnya pas dan ada yang dibuang. Efisiensinya 25%, masih wajar untuk sebuah mesin.', keliru: 'Jumlahkan dulu usaha dan buangannya. Setelah itu, bandingkan dengan kalor yang masuk.' },
  { aksi: 'mustahil', tugas: 'Menerima 800 J, lalu semuanya menjadi usaha. Mungkin atau mustahil?', judul: 'Benar, mustahil', benar: 'Hukum kedua melarangnya. Mesin yang berputar terus harus membuang sebagian kalornya.', keliru: 'Energinya memang tidak hilang, tetapi ada satu syarat lagi. Ingat yang terjadi di sisi dingin.' },
  { aksi: 'mustahil', tugas: 'Menerima 800 J, memberi usaha 500 J, dan membuang 500 J. Mungkin atau mustahil?', judul: 'Benar, mustahil', benar: 'Keluar 1.000 J padahal yang masuk hanya 800 J. Hukum pertama langsung menolaknya.', keliru: 'Hitung energi yang keluar seluruhnya. Dari mana lebihannya?' },
  { aksi: 'mungkin', tugas: 'Antara 600 K dan 300 K, efisiensinya 45%. Mungkin atau mustahil?', judul: 'Benar, mungkin', benar: 'Batas Carnotnya 50%, jadi 45% masih di bawahnya. Mesin sungguhan jarang sedekat itu dengan batasnya.', keliru: 'Hitung dulu batas Carnotnya, yaitu satu dikurangi 300 per 600.' },
  { aksi: 'mustahil', tugas: 'Menarik gerbong selamanya tanpa bahan bakar. Mungkin atau mustahil?', judul: 'Benar, mustahil', benar: 'Menarik gerbong adalah usaha, dan usaha harus dibayar dengan energi. Mesin seperti ini disebut mesin abadi.', keliru: 'Gerbongnya terus ditarik, jadi usahanya terus bertambah. Cari sumber energinya.' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 6. Gerbong
/** Suhu gerbong es dalam derajat Celsius, sebelum dan sesudah kompresornya dipompa. */
export const DINGIN = { awal: 20, akhir: -18 } as const
export const ARAH = [
  { aksi: 'sendiri', tugas: 'Es krim meleleh di bangku stasiun. Terjadi sendiri atau butuh usaha?', judul: 'Benar, terjadi sendiri', benar: 'Kalor mengalir dari udara yang hangat ke es yang dingin. Entropi totalnya bertambah.', keliru: 'Tidak ada yang perlu kamu lakukan. Cukup tinggalkan es krimnya di sana.' },
  { aksi: 'usaha', tugas: 'Kalor pindah dari gerbong es ke udara luar yang lebih hangat. Terjadi sendiri atau butuh usaha?', judul: 'Benar, butuh usaha', benar: 'Arahnya berlawanan dengan aliran alaminya. Karena itu, kompresornya harus terus dipompa.', keliru: 'Kalornya bergerak dari yang dingin ke yang panas. Ingat yang tadi kamu lakukan dengan pompanya.' },
  { aksi: 'usaha', tugas: 'Air menjadi es di siang hari yang panas. Terjadi sendiri atau butuh usaha?', judul: 'Benar, butuh usaha', benar: 'Kalor airnya harus dibuang ke udara yang lebih hangat. Entropi airnya turun, tetapi entropi udaranya naik lebih banyak.', keliru: 'Air di gelas tidak membeku sendiri di siang hari. Harus ada mesin yang mengambil kalornya.' },
  { aksi: 'sendiri', tugas: 'Asap lokomotif menyebar di langit. Terjadi sendiri atau butuh usaha?', judul: 'Benar, terjadi sendiri', benar: 'Susunan yang tersebar jauh lebih banyak daripada susunan yang berkumpul. Asapnya tidak akan masuk lagi ke cerobong.', keliru: 'Bayangkan filmnya diputar mundur. Asap yang kembali ke cerobong pasti terlihat aneh.' },
  { aksi: 'sendiri', tugas: 'Rem yang panas mendingin setelah keretanya berhenti. Terjadi sendiri atau butuh usaha?', judul: 'Benar, terjadi sendiri', benar: 'Kalornya menyebar ke udara sampai suhunya sama. Energinya masih ada, tetapi sulit dikumpulkan lagi.', keliru: 'Remnya panas dan udaranya lebih sejuk. Kalor memang suka ke arah itu.' },
] as const satisfies readonly Soal[]

export const RUANG: RuangMain[] = [
  {
    id: 'lokomotif',
    nama: 'Bengkel lokomotif',
    fase: 'Isi lokomotif',
    latar: '--latar-sel',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Kenali bagian lokomotif yang mengubah panas menjadi gerak',
    temuan: [
      { id: 'tungku', nama: 'Tungku', isi: 'Kayu dibakar di sini. Inilah tempat panas mesinnya, asal semua kalor di kereta ini.' },
      { id: 'ketel', nama: 'Ketel', isi: 'Tabung besar berisi air yang ditembus pipa-pipa api. Airnya mendidih menjadi uap bertekanan.' },
      { id: 'silinder', nama: 'Silinder dan piston', isi: 'Uap mendorong piston maju dan mundur. Di sinilah kalor berubah menjadi usaha.' },
      { id: 'roda', nama: 'Roda dan batang engkol', isi: 'Gerak maju mundur piston diubah menjadi putaran. Setiap putaran, siklusnya kembali ke awal.' },
      { id: 'cerobong', nama: 'Cerobong', isi: 'Uap bekas dan asap dibuang lewat sini. Kalor yang ikut keluar tidak sempat menjadi usaha.' },
      { id: 'katup', nama: 'Katup pengaman', isi: 'Katup yang terbuka sendiri saat tekanannya terlalu tinggi. Tanpa ini, ketelnya bisa meledak.' },
    ],
    tanya: [
      { soal: 'Tunjukkan tempat kalor berubah menjadi usaha', jawab: 'silinder', alasan: 'Piston terdorong sejauh langkahnya, jadi gasnya melakukan usaha. Di tungku dan ketel belum ada yang bergerak.' },
      { soal: 'Lokomotif ini juga butuh tempat dingin. Tunjukkan tempat kalor sisanya dibuang', jawab: 'cerobong', alasan: 'Udara luar adalah tempat dinginnya. Mesin kalor selalu membuang sebagian kalor yang diterimanya.' },
      { soal: 'Tekanan ketel naik terlalu tinggi. Tunjukkan yang mencegahnya meledak', jawab: 'katup', alasan: 'Katupnya melepas uap sampai tekanannya aman lagi. Nanti kamu akan mengatur tekanan ini sendiri.' },
    ],
    tutup: 'Semua bagiannya lengkap, tetapi tungkunya masih dingin. Koreknya basah, jadi kita pakai cara lama.',
    lanjut: 'Ke korek api piston',
  },
  {
    id: 'korek',
    nama: 'Korek api piston',
    fase: 'Proses adiabatik',
    latar: '--latar-medan',
    guna: { telapak: 'meniup bara', cubit: 'memasang kawul', kepal: 'menghantam piston', tunjuk: 'adiabatik', dua: 'isotermal', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit kawulnya, geser ke ujung piston, lalu buka jarimu.', lalu: 'Geser ke ujung piston, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan, lalu dorong ke bawah dengan cepat.', lalu: 'Sekarang dorong ke bawah dengan cepat.', ayun: 'naik' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'memasang kawul', cara: 'Seret kawul ini ke ujung pistonnya.' },
      tahan: { guna: 'meniup bara', cara: 'Tahan di mana saja sampai baranya menyala.', peraga: 'telapak' },
    },
    misi: 'Nyalakan api tanpa korek, hanya dengan udara',
    langkah: [
      {
        id: 'kawul',
        teks: 'Pasang kawul di ujung piston',
        fase: 'Kawul',
        kali: 1,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'kawulnya',
        ke: 'ujung piston',
        hasil: { judul: 'Kawulnya siap', teks: 'Kawul adalah serat kering yang mudah terbakar. Suhunya harus melewati sekitar 260 °C supaya menyala.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di ujung bawah pistonnya. Di sana ada cekungan kecil.' } },
      },
      {
        id: 'hantam',
        teks: 'Hantam pistonnya ke bawah',
        fase: 'Memampatkan udara',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada gagangnya, lalu dorong ke bawah dengan cepat.', lain: 'Tarik gagang pistonnya ke bawah dengan cepat.' },
        hasil: { judul: 'Kawulnya menyala', teks: 'Volumenya tinggal seperenam dan suhunya melewati 260 °C. Tidak ada kalor dari luar, hanya usaha dari tanganmu.' },
        lain: { pelan: { nada: 'info', teks: 'Terlalu pelan, jadi kalornya sempat keluar lewat dinding tabung. Naikkan gagangnya, lalu hantam lebih cepat.' } },
      },
      {
        id: 'bara',
        teks: 'Tiup baranya sampai menjadi api',
        fase: 'Bara menjadi api',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 2.4,
        cara: { tangan: 'Buka telapakmu di depan bara, lalu tahan.', lain: 'Tahan di mana saja sampai baranya menjadi api.' },
        hasil: { judul: 'Apinya jadi', teks: 'Orang Nusantara sudah lama memakai korek seperti ini. Mesin diesel menyala dengan cara yang sama.' },
      },
      {
        id: 'pintu',
        teks: 'Bedakan adiabatik dan isotermal',
        fase: 'Kalor sempat lewat?',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari untuk adiabatik, dua jari untuk isotermal.', lain: 'Pilih proses yang tepat.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'adiabat', teks: 'Adiabatik' },
          { isyarat: 'dua', aksi: 'isoterm', teks: 'Isotermal' },
        ],
        ...jawabSoal(PINTU_KALOR, ['adiabat', 'isoterm']),
      },
    ],
    akhir: {
      soal: 'Kenapa udara di dalam tabung menjadi sangat panas?',
      jawab: 'Usaha dari luar menjadi energi dalam',
      alasan: 'Kalornya nol dan usaha gasnya negatif. Jadi energi dalamnya naik, dan suhunya ikut naik.',
      pilihan: [
        { teks: 'Pistonnya bergesekan dengan tabung', keliru: 'Gesekannya ada, tetapi hanya memanaskan dinding. Yang menyala justru kawul di tengah udara.' },
        { teks: 'Usaha dari luar menjadi energi dalam' },
        { teks: 'Kalor dari tangan masuk ke udara', keliru: 'Kulitmu jauh lebih dingin daripada 260 °C, jadi kalornya tidak mungkin dari sana. Tanganmu memberi hal lain.' },
      ],
    },
    tutup: 'Apinya sudah ada. Bawa hati-hati ke tungku lokomotif.',
    lanjut: 'Ke ketel uap',
  },
  {
    id: 'ketel',
    nama: 'Ketel uap',
    fase: 'Gas bertekanan',
    latar: '--latar-kota',
    guna: { telapak: 'membesarkan api', cubit: 'memasukkan kayu', dua: 'membuka katup', kepal: 'tekanan turun', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit kayunya, geser ke tungku, lalu buka jarimu.', lalu: 'Geser ke tungku, lalu buka jarimu.' },
      telapak: { cara: 'Buka telapakmu, lalu naik dan turunkan untuk mengatur api.', lalu: 'Sekarang naik dan turunkan.', ayun: 'naik' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'memasukkan kayu', cara: 'Seret kayu ini ke mulut tungku.' },
      tahan: { guna: 'membuka katup', cara: 'Tahan di mana saja sampai katupnya terbuka.', peraga: 'dua' },
    },
    misi: 'Buat tekanannya tepat dua kali lipat',
    langkah: [
      {
        id: 'kayu',
        teks: 'Masukkan kayu ke tungku',
        fase: 'Bahan bakar',
        kali: KAYU,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu batang kayu',
        ke: 'mulut tungku',
        sisa: (n) => `Energi kimianya berubah menjadi kalor. Tinggal ${n} batang lagi.`,
        hasil: { judul: 'Tungkunya menyala', teks: 'Ketelnya diuji dulu dengan udara kering di dalamnya. Suhunya 300 K dan tekanannya 100 kPa.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di mulut tungkunya. Bagian itu yang menyala jingga.' } },
      },
      {
        id: 'suhu',
        teks: 'Naikkan suhunya sampai tekanannya dua kali lipat',
        fase: 'Suhu dan tekanan',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, naikkan sampai jarumnya di 200 kPa, lalu tahan.', lain: 'Geser tuas api ke atas sampai jarumnya di 200 kPa, lalu diamkan.' },
        hasil: { judul: '600 K, 200 kPa', teks: 'Suhu mutlaknya dua kali, jadi tekanannya dua kali. Dalam Celsius angkanya dari 27 ke 327, bukan dua kali.' },
        lain: { lewat: { nada: 'info', teks: 'Terlalu tinggi, jadi katup pengamannya terbuka. Turunkan sedikit apinya.' } },
      },
      {
        id: 'klep',
        teks: 'Buka katup ke silinder',
        fase: 'Katup utama',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai katupnya terbuka.', lain: 'Tahan di mana saja sampai katupnya terbuka.' },
        hasil: { judul: 'Gasnya mengalir', teks: 'Gas bergerak dari tekanan tinggi ke tekanan rendah. Selisih inilah yang nanti mendorong piston.' },
      },
      {
        id: 'tekanan',
        teks: 'Tebak perubahan tekanannya',
        fase: 'Naik atau turun',
        isyarat: 'kepal',
        cara: { tangan: 'Buka telapak kalau tekanannya naik, kepalkan kalau turun.', lain: 'Pilih naik atau turun.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'naik', teks: 'Naik' },
          { isyarat: 'kepal', aksi: 'turun', teks: 'Turun' },
        ],
        ...jawabSoal(TEKANAN, ['naik', 'turun']),
      },
    ],
    akhir: {
      soal: 'Udara tertutup dipanaskan dari 27 °C ke 327 °C. Tekanannya menjadi berapa kali?',
      jawab: '2 kali',
      alasan: 'Ubah dulu ke kelvin: 300 K menjadi 600 K. Perbandingannya tepat dua.',
      pilihan: [
        { teks: 'Sekitar 12 kali', keliru: 'Itu hasil membagi 327 dengan 27. Rumus gas hanya berlaku untuk suhu dalam kelvin.' },
        { teks: '2 kali' },
        { teks: 'Tetap', keliru: 'Volumenya memang tetap, tetapi suhunya naik. Ingat gerak jarumnya tadi.' },
      ],
    },
    tutup: 'Ketelnya lulus uji. Sekarang airnya boleh masuk, dan uapnya siap mendorong piston.',
    lanjut: 'Ke silinder',
  },
  {
    id: 'silinder',
    nama: 'Silinder',
    fase: 'Hukum pertama',
    latar: '--latar-medan',
    guna: { telapak: 'isotermal', cubit: 'mengirim energi', kepal: 'menarik piston', tunjuk: 'isobarik', dua: 'isokhorik', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit balok energinya, geser ke dalam gas, lalu buka jarimu.', lalu: 'Geser ke dalam gas, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada batang piston, lalu tarik ke kanan.', lalu: 'Sekarang tarik ke kanan.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'mengirim energi', cara: 'Seret balok energi ini ke dalam gasnya.' } },
    misi: 'Catat ke mana setiap joule pergi',
    langkah: [
      {
        id: 'kirim',
        teks: 'Kirim 100 J ke tempat yang tepat',
        fase: 'Energi dalam atau usaha',
        kali: KIRIM.length,
        jenis: 'seret',
        isyarat: 'cubit',
        cara: { tangan: 'Cubit baloknya, geser ke salah satu tempat, lalu buka jarimu.', lain: 'Seret baloknya ke energi dalam atau ke usaha piston.' },
        tugas: (n) => KIRIM[n].tugas,
        nilai(aksi, n) {
          if (!TUJUAN.some((t) => t.aksi === aksi)) return null
          const x = KIRIM[n]
          return aksi === x.ke ? { benar: true, judul: x.judul, teks: x.benar } : { benar: false, teks: x.keliru }
        },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di atas salah satu tempatnya. Energi tidak bisa hilang di jalan.' } },
      },
      {
        id: 'dorong',
        teks: 'Tarik pistonnya dari 2 sampai 4 liter',
        fase: 'Luas di bawah grafik',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada batangnya, lalu ikuti piston ke kanan.', lain: 'Seret batang pistonnya ke kanan sampai 4 liter.' },
        hasil: { judul: 'Usahanya 200 J', teks: 'Luas daerah kuning adalah 100 kPa dikali 2 liter. Kilopascal dikali liter langsung menjadi joule.' },
      },
      {
        id: 'proses',
        teks: 'Kenali empat prosesnya',
        fase: 'Empat proses',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari isobarik, dua jari isokhorik, telapak isotermal, kepal adiabatik.', lain: 'Pilih nama prosesnya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'isobar', teks: 'Isobarik' },
          { isyarat: 'dua', aksi: 'isokhor', teks: 'Isokhorik' },
          { isyarat: 'telapak', aksi: 'isoterm', teks: 'Isotermal' },
          { isyarat: 'kepal', aksi: 'adiabat', teks: 'Adiabatik' },
        ],
        ...jawabSoal(PROSES, ['isobar', 'isokhor', 'isoterm', 'adiabat']),
      },
    ],
    akhir: {
      soal: 'Gas menerima 500 J dan mendorong piston dengan usaha 200 J. Energi dalamnya?',
      jawab: 'Naik 300 J',
      alasan: 'Yang masuk 500 J dan yang keluar 200 J. Sisanya tinggal di dalam gas.',
      pilihan: [
        { teks: 'Naik 700 J', keliru: 'Usaha tadi keluar dari gas, jadi tidak ditambahkan. Bayangkan tabungan yang sebagiannya dipakai.' },
        { teks: 'Naik 300 J' },
        { teks: 'Turun 300 J', keliru: 'Kalor yang masuk lebih banyak daripada usaha yang keluar. Tabungannya pasti bertambah.' },
      ],
    },
    tutup: 'Setiap joule sudah tercatat. Sekarang ubah dorongan piston menjadi putaran roda.',
    lanjut: 'Ke roda penggerak',
  },
  {
    id: 'roda',
    nama: 'Roda penggerak',
    fase: 'Mesin kalor',
    latar: '--latar-kota',
    guna: { telapak: 'mustahil', cubit: 'memilih suhu', kepal: 'memutar roda', dua: 'mungkin', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit baranya, geser ke atas mesin, lalu buka jarimu.', lalu: 'Geser ke atas mesin, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada roda, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memilih suhu', cara: 'Seret bara ini ke tempat di atas mesin.' } },
    misi: 'Ambil usaha sebanyak mungkin dari api yang sama',
    langkah: [
      {
        id: 'putar',
        teks: 'Putar rodanya dua kali',
        fase: 'Satu siklus',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada roda, lalu putar searah jarum jam.', lain: 'Seret tepi rodanya memutar searah jarum jam.' },
        hasil: { judul: 'Dua siklus penuh', teks: 'Tiap putaran, gasnya kembali ke keadaan awal. Luas di dalam lingkaran grafik itulah usaha bersihnya.' },
      },
      {
        id: 'pasang',
        teks: 'Pilih tempat panas dan tempat dingin terbaik',
        fase: 'Batas Carnot',
        kali: 2,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'yang paling tepat',
        ke: 'tempat yang bertanda',
        tugas: (n) => ['Pasang tempat panas supaya efisiensinya paling tinggi', 'Sekarang pasang tempat dinginnya'][n],
        nilai(aksi, n) {
          if (!SUHU.some((s) => s.aksi === aksi)) return null
          if (aksi === ['bara', 'kabut'][n]) return { benar: true, judul: ['Bara 900 K', 'Batasnya 69%'][n], teks: ['Makin panas sumbernya, makin besar bagian yang bisa menjadi usaha. Sekarang cari tempat membuang sisanya.', 'Satu dikurangi 280 per 900 sama dengan 0,69. Mesin mana pun tidak bisa melewatinya dengan dua suhu ini.'][n] }
          return { benar: false, teks: KELIRU_SUHU[n][aksi] ?? 'Bara sudah terpasang di tempat panas. Pilih yang lain.' }
        },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang bertanda di sebelah mesin.' } },
      },
      {
        id: 'klaim',
        teks: 'Periksa mesin buatan para penemu',
        fase: 'Mungkin atau mustahil',
        isyarat: 'dua',
        cara: { tangan: 'Dua jari untuk mungkin, telapak untuk mustahil.', lain: 'Pilih mungkin atau mustahil.' },
        jawab: [
          { isyarat: 'dua', aksi: 'mungkin', teks: 'Mungkin' },
          { isyarat: 'telapak', aksi: 'mustahil', teks: 'Mustahil' },
        ],
        ...jawabSoal(KLAIM, ['mungkin', 'mustahil']),
      },
    ],
    akhir: {
      soal: 'Lokomotif menerima 1.000 J dan membuang 750 J. Efisiensinya?',
      jawab: '25%',
      alasan: 'Usahanya 1.000 dikurangi 750, yaitu 250 J. Bagi dengan kalor yang masuk.',
      pilihan: [
        { teks: '75%', keliru: 'Itu bagian yang dibuang. Efisiensi menghitung bagian yang menjadi usaha.' },
        { teks: '33%', keliru: 'Itu 250 dibagi 750. Pembaginya harus kalor yang masuk.' },
        { teks: '25%' },
      ],
    },
    tutup: 'Kereta bergerak! Sekarang jaga es krimnya supaya tidak meleleh di jalan.',
    lanjut: 'Ke gerbong es',
  },
  {
    id: 'gerbong',
    nama: 'Gerbong es',
    fase: 'Hukum kedua',
    latar: '--latar-sel',
    guna: { telapak: 'membuka sekat', kepal: 'memompa', tunjuk: 'terjadi sendiri', dua: 'butuh usaha', jempol: 'lanjut' },
    coba: { kepal: { cara: 'Kepalkan tangan pada gagang pompa, lalu naik dan turunkan.', lalu: 'Sekarang naik dan turunkan.', ayun: 'naik' } },
    benda: 'layarnya',
    cobaAlat: { tahan: { guna: 'membuka sekat', cara: 'Tahan di mana saja sampai sekatnya terbuka.', peraga: 'telapak' } },
    misi: 'Antar es krimnya ke puncak tanpa meleleh',
    langkah: [
      {
        id: 'pompa',
        teks: 'Pompa kompresor sampai −18 °C',
        fase: 'Mesin pendingin',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada gagangnya, lalu naik dan turunkan.', lain: 'Seret gagang pompanya naik dan turun.' },
        hasil: { judul: 'Dingin di dalam, panas di luar', teks: 'Kalor dari es krim dan usaha pompamu keluar bersama di sisi panas. Jadi yang dibuang selalu lebih banyak daripada yang diambil.' },
      },
      {
        id: 'sekat',
        teks: 'Buka sekat gerbong penumpang',
        fase: 'Entropi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 3,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai udaranya merata.', lain: 'Tahan di mana saja sampai udaranya merata.' },
        hasil: { judul: 'Merata, dan tidak kembali', teks: 'Energi totalnya sama, tetapi entropinya bertambah. Udara panas dan dingin tidak akan memisah sendiri lagi.' },
      },
      {
        id: 'arah',
        teks: 'Tentukan arah alaminya',
        fase: 'Sendiri atau dipaksa',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari untuk terjadi sendiri, dua jari untuk butuh usaha.', lain: 'Pilih terjadi sendiri atau butuh usaha.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'sendiri', teks: 'Terjadi sendiri' },
          { isyarat: 'dua', aksi: 'usaha', teks: 'Butuh usaha' },
        ],
        ...jawabSoal(ARAH, ['sendiri', 'usaha']),
      },
      {
        id: 'puncak',
        teks: 'Jalankan keretanya sampai puncak',
        fase: 'Tanjakan terakhir',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'kepal',
        lama: 4,
        cara: { tangan: 'Kepalkan tangan pada tuas gas, lalu tahan sampai puncak.', lain: 'Tahan di mana saja sampai keretanya tiba di puncak.' },
        hasil: { judul: 'Sampai di puncak', teks: 'Energi kimia kayu menjadi kalor, lalu usaha, lalu energi potensial. Sebagiannya sudah tersebar di sepanjang rel.' },
      },
    ],
    akhir: {
      soal: 'Pintu kulkas dibiarkan terbuka di kamar yang tertutup. Suhu kamarnya?',
      jawab: 'Naik',
      alasan: 'Kalor yang diambil dibuang lagi ke kamar yang sama. Usaha listriknya ikut menjadi panas.',
      pilihan: [
        { teks: 'Turun', keliru: 'Di depan pintunya memang sejuk. Coba pegang bagian belakang kulkasnya.' },
        { teks: 'Tetap', keliru: 'Kalau hanya memindahkan kalor, memang seimbang. Tetapi kompresornya menambah energi dari listrik.' },
        { teks: 'Naik' },
      ],
    },
    tutup: 'Es krimnya sampai dalam keadaan beku. Seluruh warga desa menunggumu di peron.',
    lanjut: 'Lihat hasilnya',
  },
]

export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
