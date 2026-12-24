/** Isi Jejak Energi. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'

// ---------------------------------------------------------------- 2. Membran tilakoid
/** Foton yang jatuh satu per satu. Hanya merah dan biru yang diserap klorofil. */
export const HUJAN = ['merah', 'biru', 'hijau', 'merah', 'hijau', 'biru', 'merah', 'biru'] as const
/** Banyaknya foton yang harus tertangkap. */
export const TANGKAP = 6
/** Perhentian elektron sesudah fotosistem II, sesuai urutannya. */
export const HENTIAN = [
  { aksi: 'sitokrom', nama: 'Kompleks sitokrom' },
  { aksi: 'fs1', nama: 'Fotosistem I' },
  { aksi: 'nadp', nama: 'NADP⁺' },
] as const
const SAMPAI = [
  'Sambil menerima elektron, kompleks ini memompa proton ke dalam lumen.',
  'Energinya tinggal sedikit. Foton kedua mengangkatnya lagi di sini.',
  'NADP⁺ menerima dua elektron, lalu menjadi NADPH. Truk ini dipakai di ruang berikutnya.',
]
export const CAHAYA = [
  { aksi: 'serap', warna: 'merah', tugas: 'Cahaya merah. Diserap atau dipantulkan klorofil?', judul: 'Benar, diserap', benar: 'Klorofil a paling kuat menyerap di sekitar 430 dan 664 nanometer. Yang kedua itu merah.', keliru: 'Ingat foton yang tadi berhasil kamu tangkap. Yang merah tidak memantul.' },
  { aksi: 'pantul', warna: 'hijau', tugas: 'Cahaya hijau. Diserap atau dipantulkan klorofil?', judul: 'Benar, dipantulkan', benar: 'Sebagian besar cahaya hijau dipantulkan atau diteruskan. Itu yang sampai ke matamu.', keliru: 'Pikirkan warna daunnya. Mata hanya melihat cahaya yang tidak diambil daun.' },
  { aksi: 'serap', warna: 'biru', tugas: 'Cahaya biru, 430 nanometer. Diserap atau dipantulkan klorofil?', judul: 'Benar, diserap', benar: 'Foton biru membawa energi lebih besar daripada foton merah. Keduanya sama-sama mengangkat elektron.', keliru: 'Ada dua warna yang ditangkap klorofil. Yang satu merah, yang satunya di ujung lain pelangi.' },
  { aksi: 'serap', warna: 'merah', tugas: 'Lampu ungu di rumah tanaman, campuran merah dan biru. Diserap atau dipantulkan klorofil?', judul: 'Benar, diserap', benar: 'Petani memilih warna itu karena hampir semuanya terpakai. Energinya tidak terbuang untuk cahaya hijau.', keliru: 'Lampunya sengaja dibuat dari warna yang disukai klorofil. Tadi keduanya kamu tangkap.' },
  { aksi: 'pantul', warna: 'hijau', tugas: 'Cahaya di bawah pohon rindang, sebagian besar hijau. Diserap atau dipantulkan klorofil?', judul: 'Benar, dipantulkan', benar: 'Merah dan birunya sudah diambil daun di atas. Karena itu, rumput sulit tumbuh di bawah pohon rindang.', keliru: 'Daun di atasnya sudah mengambil merah dan biru. Yang tersisa adalah warna yang tidak disukai klorofil.' },
] as const satisfies readonly (Soal & { warna: 'merah' | 'biru' | 'hijau' })[]

// ---------------------------------------------------------------- 3. Stroma
export const TAHAP_FOTO = [
  { aksi: 'calvin', tugas: 'Mengikat karbon dioksida. Reaksi terang atau siklus Calvin?', judul: 'Benar, siklus Calvin', benar: 'Yang mengikatnya RuBisCO, di stroma. Kamu baru saja mengantar tiga CO₂ kepadanya.', keliru: 'Ingat tempat kamu mengantar CO₂ tadi. Di membran tilakoid tidak ada RuBisCO.' },
  { aksi: 'terang', tugas: 'Melepas oksigen. Reaksi terang atau siklus Calvin?', judul: 'Benar, reaksi terang', benar: 'Oksigennya berasal dari air yang dipecah di fotosistem II.', keliru: 'Ingat saat kamu memecah air. Waktu itu kamu sedang berada di membran.' },
  { aksi: 'terang', tugas: 'Menghasilkan ATP dan NADPH. Reaksi terang atau siklus Calvin?', judul: 'Benar, reaksi terang', benar: 'Keduanya diisi di tilakoid, lalu dipakai di stroma. Jadi kedua tahap ini saling membutuhkan.', keliru: 'Di stroma, ATP dan NADPH tadi habis kamu pakai. Cari tempat keduanya diisi.' },
  { aksi: 'calvin', tugas: 'Menghasilkan G3P, bahan gula. Reaksi terang atau siklus Calvin?', judul: 'Benar, siklus Calvin', benar: 'Dua G3P cukup untuk satu glukosa. Tumbuhan juga memakainya untuk sukrosa, pati, dan selulosa.', keliru: 'Gula tersusun dari karbon. Cari tahap yang bekerja dengan rantai karbon.' },
  { aksi: 'calvin', tugas: 'Berhenti beberapa saat setelah gelap, karena bahannya habis. Reaksi terang atau siklus Calvin?', judul: 'Benar, siklus Calvin', benar: 'Tahap ini tidak menyentuh cahaya, tetapi bergantung pada ATP dan NADPH darinya.', keliru: 'Yang satunya langsung berhenti saat gelap. Yang ini masih punya sisa bahan sebentar.' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 4. Saluran cerna
export const SUBSTRAT = [
  { aksi: 'pati', nama: 'Pati' },
  { aksi: 'protein', nama: 'Protein' },
  { aksi: 'lemak', nama: 'Lemak' },
] as const
export type Substrat = (typeof SUBSTRAT)[number]['aksi']
export const ENZIM_MEJA = [
  { nama: 'Pepsin', cocok: 'protein', tempat: 'lambung', teks: 'Pepsin memotong protein di lambung. Rantai pati lewat begitu saja di depannya.' },
  { nama: 'Lipase', cocok: 'lemak', tempat: 'usus halus', teks: 'Lipase melepas asam lemak dari gliserolnya. Kerjanya terutama di usus halus.' },
  { nama: 'Amilase', cocok: 'pati', tempat: 'mulut', teks: 'Amilase ada di air liurmu. Itu sebabnya nasi terasa manis kalau dikunyah lama.' },
] as const satisfies readonly { nama: string; cocok: Substrat; tempat: string; teks: string }[]
/** Suhu di termometer: ujung bawah, ujung atas, rentang yang dicari, dan batas bentuk enzimnya rusak. */
export const SUHU = { min: 5, maks: 65, awal: 12, dari: 34, sampai: 40, rusak: 52 } as const
export const HAMBAT = [
  { aksi: 'saing', tugas: 'Bentuknya mirip substrat dan duduk di sisi aktif. Penghambat yang mana?', judul: 'Benar, bersaing', benar: 'Selama ia duduk di sana, substrat yang asli tidak bisa masuk.', keliru: 'Lihat tempat duduknya. Sisi aktif hanya punya satu kursi.' },
  { aksi: 'lain', tugas: 'Menempel di pinggir, lalu sisi aktifnya menyempit. Penghambat yang mana?', judul: 'Benar, dari tempat lain', benar: 'Ia mengubah bentuk enzimnya dari jauh. Cara ini disebut alosterik.', keliru: 'Penghambat ini tidak pernah menyentuh sisi aktif. Ia mengubah bentuknya dari pinggir.' },
  { aksi: 'lain', tugas: 'Substratnya ditambah banyak, tetapi lajunya tetap rendah. Penghambat yang mana?', judul: 'Benar, dari tempat lain', benar: 'Masalahnya bukan rebutan tempat, tetapi bentuk yang berubah. Menambah substrat tidak menolong.', keliru: 'Kalau hanya rebutan kursi, yang jumlahnya lebih banyak akan menang. Di sini tidak begitu.' },
  { aksi: 'saing', tugas: 'Substratnya ditambah banyak, lalu lajunya hampir normal lagi. Penghambat yang mana?', judul: 'Benar, bersaing', benar: 'Substrat yang jauh lebih banyak hampir selalu menang berebut sisi aktif.', keliru: 'Di sini jumlah menentukan pemenangnya. Itu tanda bahwa keduanya berebut tempat yang sama.' },
  { aksi: 'lain', tugas: 'ATP yang berlebihan mengerem enzim glikolisis dari pinggirnya. Penghambat yang mana?', judul: 'Benar, dari tempat lain', benar: 'Hasil akhirnya mengerem jalurnya sendiri. Jadi glukosa tidak dipecah sia-sia saat ATP masih banyak.', keliru: 'Perhatikan kata pinggir. ATP di sini tidak menduduki sisi aktif.' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 5. Mitokondria
/** Putaran siklus Krebs untuk satu glukosa. */
export const PUTARAN = 2
export const KEJADIAN = [
  { aksi: 'oksigen', tugas: 'Kamu berjalan santai ke sekolah. Pakai oksigen atau fermentasi?', judul: 'Benar, pakai oksigen', benar: 'Oksigennya cukup, jadi piruvat masuk ke mitokondria. Satu glukosa menghasilkan sekitar 30 ATP.', keliru: 'Napasmu masih teratur. Oksigen sampai ke ototmu tepat waktu.' },
  { aksi: 'fermentasi', tugas: 'Kamu lari secepatnya sejauh 100 meter. Yang menutup kekurangannya oksigen atau fermentasi?', judul: 'Benar, fermentasi', benar: 'ATP dibutuhkan lebih cepat daripada kerja mitokondria. Glikolisis dikebut, dan piruvat menjadi laktat.', keliru: 'Mitokondriamu sudah bekerja penuh, tetapi masih kurang cepat. Cari jalur yang singkat.' },
  { aksi: 'fermentasi', tugas: 'Ragi terkurung di dalam adonan donat. Pakai oksigen atau fermentasi?', judul: 'Benar, fermentasi', benar: 'Hasilnya etanol dan CO₂. Gas itu yang membuat adonannya mengembang.', keliru: 'Di dalam adonan hampir tidak ada udara. Raginya harus mencari jalan lain.' },
  { aksi: 'oksigen', tugas: 'Jantungmu berdetak seharian tanpa berhenti. Pakai oksigen atau fermentasi?', judul: 'Benar, pakai oksigen', benar: 'Otot jantung penuh mitokondria dan selalu disuplai darah. Karena itu, sumbatan sebentar saja sudah berbahaya.', keliru: 'Pekerjaan seumur hidup butuh ATP yang banyak dan terus-menerus. Dua ATP per glukosa tidak akan cukup.' },
  { aksi: 'fermentasi', tugas: 'Dari satu glukosa hanya didapat 2 ATP. Pakai oksigen atau fermentasi?', judul: 'Benar, fermentasi', benar: 'Dua ATP itu semuanya dari glikolisis. Tugas fermentasi hanya mengosongkan NADH supaya glikolisisnya jalan terus.', keliru: 'Bandingkan dengan 30 ATP dari jalur yang lengkap. Yang ini berhenti setelah glikolisis.' },
] as const satisfies readonly Soal[]

// ---------------------------------------------------------------- 6. Krista
/** Proton yang dipompa siswa, dan ATP yang dirakit. */
export const [PROTON_POMPA, ATP_JADI] = [12, 6]
export const PENERIMA = [
  { aksi: 'co2', nama: 'CO₂', keliru: 'CO₂ adalah sisa, dan akan kamu hembuskan. Ia tidak menerima elektron di sini.' },
  { aksi: 'o2', nama: 'O₂', keliru: '' },
  { aksi: 'air', nama: 'H₂O', keliru: 'Air justru hasil akhirnya. Cari pasangan elektron dan proton yang belum menjadi air.' },
] as const
export const GANGGUAN = [
  { aksi: 'macet', tugas: 'Oksigennya habis. Elektron macet atau proton bocor?', judul: 'Benar, elektron macet', benar: 'Tidak ada yang menerima elektron di ujung. Seluruh rantainya antre, dan pompanya berhenti.', keliru: 'Membrannya baik-baik saja. Yang hilang adalah penerima di ujung rantai.' },
  { aksi: 'macet', tugas: 'Sianida menempel di kompleks IV. Elektron macet atau proton bocor?', judul: 'Benar, elektron macet', benar: 'Oksigen ada, tetapi pintunya tertutup. Karena itu, sianida bisa mematikan dalam hitungan menit.', keliru: 'Kompleks IV adalah pintu terakhir bagi elektron. Bayangkan kalau pintu itu dikunci.' },
  { aksi: 'bocor', tugas: 'Bayi baru lahir tetap hangat berkat lemak cokelatnya. Elektron macet atau proton bocor?', judul: 'Benar, proton bocor', benar: 'Protein termogenin membuka jalan pintas bagi proton. Energinya sengaja dijadikan panas.', keliru: 'Rantainya tetap jalan dan makanannya tetap terbakar. Hanya saja, hasilnya panas.' },
  { aksi: 'macet', tugas: 'NADH menumpuk karena tidak bisa membongkar muatannya. Elektron macet atau proton bocor?', judul: 'Benar, elektron macet', benar: 'Siklus Krebs ikut berhenti karena kehabisan NAD⁺. Semua tahapnya saling bergantung.', keliru: 'Truk hanya antre kalau tempat bongkarnya penuh. Itu tanda elektronnya tidak berjalan.' },
  { aksi: 'bocor', tugas: 'Oksigen terus terpakai, tetapi ATP-nya hampir tidak ada. Elektron macet atau proton bocor?', judul: 'Benar, proton bocor', benar: 'Elektronnya sampai ke oksigen, tetapi protonnya pulang tanpa memutar mesin.', keliru: 'Oksigen terpakai berarti elektronnya lancar. Cari yang hilang sesudahnya.' },
] as const satisfies readonly Soal[]

export const RUANG: RuangMain[] = [
  {
    id: 'daun',
    nama: 'Kloroplas daun padi',
    fase: 'Isi kloroplas',
    latar: '--latar-sel',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Kenali para pekerja di dalam kloroplas',
    temuan: [
      { id: 'tilakoid', nama: 'Tilakoid', isi: 'Kantong pipih yang ditumpuk seperti koin. Tumpukannya disebut granum, dan reaksi terang terjadi di membrannya.' },
      { id: 'klorofil', nama: 'Klorofil', isi: 'Pigmen yang menangkap cahaya merah dan biru. Yang hijau dipantulkan, jadi daunnya terlihat hijau.' },
      { id: 'rubisco', nama: 'RuBisCO', isi: 'Enzim yang mengikat karbon dioksida. Ia melayang di stroma, cairan yang sedang kamu jelajahi.' },
      { id: 'pati', nama: 'Butir pati', isi: 'Gula yang disambung panjang untuk disimpan. Malam hari, simpanan ini dibongkar lagi.' },
      { id: 'membran', nama: 'Membran ganda', isi: 'Dua lapis pembungkus kloroplas. Karbon dioksida masuk dan bahan gula keluar lewat sini.' },
      { id: 'dna', nama: 'DNA kloroplas', isi: 'Kloroplas punya DNA sendiri, berbentuk lingkaran. Nenek moyangnya diduga bakteri yang bisa berfotosintesis.' },
    ],
    tanya: [
      { soal: 'Cahaya matahari baru masuk. Tunjukkan yang menangkapnya', jawab: 'klorofil', alasan: 'Klorofil menyerap energinya, lalu salah satu elektronnya terangkat. Dari situ semuanya dimulai.' },
      { soal: 'Karbon dioksida sudah sampai. Tunjukkan yang mengikatnya', jawab: 'rubisco', alasan: 'RuBisCO menyambungkan karbon dari udara ke molekul berkarbon lima. Hampir semua karbon di makananmu pernah lewat enzim ini.' },
      { soal: 'Malam nanti tidak ada cahaya. Tunjukkan bekal yang disimpan', jawab: 'pati', alasan: 'Tumbuhan juga bernapas di malam hari. Patinya dipecah dulu menjadi gula.' },
    ],
    tutup: 'Kamu sudah kenal semua pekerjanya. Sekarang waktunya menangkap cahaya.',
    lanjut: 'Ke membran tilakoid',
  },
  {
    id: 'tilakoid',
    nama: 'Membran tilakoid',
    fase: 'Reaksi terang',
    latar: '--latar-molekul',
    guna: { telapak: 'menangkap foton', dua: 'memecah air', cubit: 'mengantar elektron', kepal: 'menyerap', jempol: 'lanjut' },
    coba: {
      telapak: { cara: 'Buka telapakmu, lalu geser antenanya ke kiri dan ke kanan.', lalu: 'Sekarang geser ke kiri dan ke kanan.', ayun: 'geser' },
      cubit: { cara: 'Cubit elektronnya, geser ke perhentian berikutnya, lalu buka jarimu.', lalu: 'Geser ke perhentian berikutnya, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'mengantar elektron', cara: 'Seret elektron ini ke perhentian yang ditandai.' },
      tahan: { guna: 'memecah air', cara: 'Tahan di mana saja sampai airnya pecah.', peraga: 'dua' },
    },
    misi: 'Ubah cahaya menjadi ATP dan NADPH',
    langkah: [
      {
        id: 'tangkap',
        teks: `Tangkap ${TANGKAP} foton merah dan biru`,
        fase: 'Menangkap cahaya',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu geser antenanya ke bawah foton merah dan biru.', lain: 'Seret antena hijau ke bawah foton merah dan biru.' },
        hasil: { judul: 'Elektronnya terangkat', teks: 'Energi foton mendorong elektron keluar dari klorofil. Fotosistem II sekarang kekurangan elektron.' },
        lain: { hijau: { nada: 'info', teks: 'Foton hijau memantul, karena klorofil hampir tidak menyerapnya. Kejar yang merah dan biru.' } },
      },
      {
        id: 'air',
        teks: 'Pecah air untuk mengganti elektronnya',
        fase: 'Memecah air',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2.4,
        cara: { tangan: 'Angkat dua jari untuk dua molekul air, lalu tahan.', lain: 'Tahan di mana saja sampai kedua molekul airnya pecah.' },
        hasil: { judul: 'Oksigen lepas', teks: 'Dua air menjadi satu O₂, empat proton, dan empat elektron. Oksigen inilah yang kamu hirup.' },
      },
      {
        id: 'antar',
        teks: 'Antar elektron ke perhentian berikutnya',
        fase: 'Jalan elektron',
        kali: HENTIAN.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'elektronnya',
        ke: 'perhentian berikutnya',
        tugas: (n) => `Elektron ada di ${['fotosistem II', 'kompleks sitokrom', 'fotosistem I'][n]}. Antar ke perhentian berikutnya`,
        nilai(aksi, n) {
          const i = HENTIAN.findIndex((h) => h.aksi === aksi)
          if (i < 0) return null
          if (i === n) return { benar: true, judul: HENTIAN[n].nama, teks: SAMPAI[n] }
          return { benar: false, teks: i < n ? 'Elektronnya sudah lewat di sana. Lanjutkan ke kanan.' : `${HENTIAN[i].nama} masih terlalu jauh. Ada perhentian lain sebelum itu.` }
        },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di atas salah satu perhentiannya.' } },
      },
      {
        id: 'cahaya',
        teks: 'Pilih cahaya yang berguna',
        fase: 'Warna cahaya',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan kalau diserap, buka telapak kalau dipantulkan.', lain: 'Pilih nasib cahaya itu.' },
        jawab: [
          { isyarat: 'kepal', aksi: 'serap', teks: 'Diserap' },
          { isyarat: 'telapak', aksi: 'pantul', teks: 'Dipantulkan' },
        ],
        ...jawabSoal(CAHAYA, ['serap', 'pantul']),
      },
    ],
    akhir: {
      soal: 'Oksigen yang keluar dari daun berasal dari mana?',
      jawab: 'Dari air yang dipecah',
      alasan: 'Fotosistem II mengambil elektron dari air. Sisanya proton dan oksigen.',
      pilihan: [
        { teks: 'Dari karbon dioksida', keliru: 'Dugaan ini sangat umum. Tadi yang kamu pecah adalah molekul lain.' },
        { teks: 'Dari air yang dipecah' },
        { teks: 'Dari klorofil yang rusak', keliru: 'Klorofilnya tetap utuh dan dipakai berulang kali. Yang hilang hanya elektronnya, dan itu segera diganti.' },
      ],
    },
    tutup: 'ATP dan NADPH sudah terisi. Keduanya tidak bisa disimpan lama, jadi segera pakai untuk merakit gula.',
    lanjut: 'Ke stroma',
  },
  {
    id: 'stroma',
    nama: 'Stroma',
    fase: 'Siklus Calvin',
    latar: '--latar-sel',
    guna: { telapak: 'memberi energi', cubit: 'mengantar karbon', kepal: 'menarik sisanya', tunjuk: 'reaksi terang', dua: 'siklus Calvin', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit CO₂ ini, geser ke RuBisCO, lalu buka jarimu.', lalu: 'Geser ke RuBisCO, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan seperti menggenggam tuas, lalu tarik ke samping.', lalu: 'Sekarang tarik ke samping.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'mengantar CO₂', cara: 'Seret CO₂ ini ke RuBisCO yang hijau.' },
      tahan: { guna: 'memberi energi', cara: 'Tahan di mana saja sampai energinya berpindah.', peraga: 'telapak' },
    },
    misi: 'Rakit bahan gula dari karbon dioksida',
    langkah: [
      {
        id: 'fiksasi',
        teks: 'Antar CO₂ ke RuBisCO',
        fase: 'Fiksasi',
        kali: 3,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu CO₂',
        ke: 'RuBisCO yang hijau',
        sisa: (n) => `Lima karbon ditambah satu menjadi enam, lalu langsung terbelah dua. Tinggal ${n} CO₂ lagi.`,
        hasil: { judul: 'Enam molekul 3-PGA', teks: 'Karbonnya tetap 18: 15 dari RuBP dan 3 dari udara. Hanya susunannya yang berubah.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di atas RuBisCO. Tanpa enzim ini, CO₂ tidak menempel.' } },
      },
      {
        id: 'reduksi',
        teks: 'Beri energi dari reaksi terang',
        fase: 'Reduksi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 2.6,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai ATP dan NADPH terpakai.', lain: 'Tahan di mana saja sampai ATP dan NADPH terpakai.' },
        hasil: { judul: 'Enam G3P', teks: 'Enam ATP dan enam NADPH habis di sini. Energi cahaya tadi sekarang tersimpan di dalam G3P.' },
      },
      {
        id: 'keluar',
        teks: 'Kirim satu G3P keluar',
        fase: 'Panen',
        kali: 1,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu G3P',
        ke: 'wadah gula',
        hasil: { judul: 'Hanya satu yang boleh keluar', teks: 'Tiga karbon masuk, tiga karbon keluar. Kalau diambil lebih banyak, siklusnya berhenti.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di atas wadah gula. Dua G3P nanti cukup untuk satu glukosa.' } },
      },
      {
        id: 'daur',
        teks: 'Tarik lima sisanya kembali menjadi RuBP',
        fase: 'Regenerasi',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada G3P-nya, lalu tarik ke kiri.', lain: 'Seret G3P yang tersisa ke kiri sampai tersusun lagi.' },
        hasil: { judul: 'Siklusnya siap berputar lagi', teks: 'Lima molekul berkarbon tiga menjadi tiga molekul berkarbon lima. Biayanya tiga ATP lagi.' },
      },
      {
        id: 'beda',
        teks: 'Bedakan kedua tahap fotosintesis',
        fase: 'Dua tahap',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari untuk reaksi terang, dua jari untuk siklus Calvin.', lain: 'Pilih tahap yang melakukannya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'terang', teks: 'Reaksi terang' },
          { isyarat: 'dua', aksi: 'calvin', teks: 'Siklus Calvin' },
        ],
        ...jawabSoal(TAHAP_FOTO, ['terang', 'calvin']),
      },
    ],
    akhir: {
      soal: 'Batang padi bertambah berat selama tumbuh. Sebagian besar beratnya dari mana?',
      jawab: 'Karbon dioksida di udara',
      alasan: 'Karbon dan oksigen di dalam gula berasal dari CO₂. Tanah menyumbang mineral, tetapi hanya sedikit.',
      pilihan: [
        { teks: 'Tanah yang diserap akar', keliru: 'Akar menyerap air dan mineral, bukan tanahnya. Ingat bahan yang kamu antar ke RuBisCO.' },
        { teks: 'Karbon dioksida di udara' },
        { teks: 'Cahaya yang menjadi benda', keliru: 'Cahaya hanya memberi energi. Atomnya harus datang dari bahan lain.' },
      ],
    },
    tutup: 'Gulanya disimpan sebagai pati di dalam beras. Beberapa bulan kemudian, nasinya sampai di piringmu.',
    lanjut: 'Ke saluran cerna',
  },
  {
    id: 'cerna',
    nama: 'Saluran cerna',
    fase: 'Kerja enzim',
    latar: '--latar-medan',
    guna: { telapak: 'mengatur suhu', cubit: 'memberi substrat', kepal: 'merapatkan enzim', tunjuk: 'penghambat bersaing', dua: 'penghambat lain', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit molekulnya, geser ke sisi aktif, lalu buka jarimu.', lalu: 'Geser ke sisi aktif, lalu buka jarimu.' },
      telapak: { cara: 'Buka telapakmu, lalu naik dan turunkan tanganmu.', lalu: 'Sekarang naik dan turunkan.', ayun: 'naik' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'memberi substrat', cara: 'Seret molekul ini ke lekukan di atas enzimnya.' },
      tahan: { guna: 'merapatkan enzim', cara: 'Tahan di mana saja sampai enzimnya merapat.', peraga: 'kepal' },
    },
    misi: 'Bongkar sarapanmu dengan enzim yang tepat',
    langkah: [
      {
        id: 'cocok',
        teks: 'Beri enzimnya substrat yang cocok',
        fase: 'Sisi aktif',
        kali: ENZIM_MEJA.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'molekul yang cocok',
        ke: 'sisi aktif enzim',
        tugas: (n) => `Ini ${ENZIM_MEJA[n].nama.toLowerCase()} dari ${ENZIM_MEJA[n].tempat}. Beri substrat yang pas di lekukannya`,
        nilai(aksi, n) {
          if (!SUBSTRAT.some((s) => s.aksi === aksi)) return null
          const e = ENZIM_MEJA[n]
          return aksi === e.cocok ? { benar: true, judul: `${e.nama} dan ${aksi}`, teks: e.teks } : { benar: false, teks: `Bentuk ${aksi} tidak pas di lekukan ini. Bandingkan jumlah dan bentuk lekuknya.` }
        },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di atas lekukan enzimnya. Tempat itu disebut sisi aktif.' } },
      },
      {
        id: 'potong',
        teks: 'Potong rantai pati',
        fase: 'Mengurai pati',
        kali: 3,
        jenis: 'tahan',
        isyarat: 'kepal',
        lama: 1.2,
        tugas: (n) => ['Rapatkan amilasenya untuk memotong pati', 'Enzimnya kosong lagi. Potong sekali lagi', 'Satu potongan terakhir'][n],
        cara: { tangan: 'Kepalkan tangan seperti enzim yang merapat, lalu tahan.', lain: 'Tahan di mana saja sampai patinya terpotong.' },
        sisa: (n) => `Lepas satu maltosa, dan enzimnya tidak berubah. Masih ${n} potongan lagi.`,
        hasil: { judul: 'Satu enzim, tiga potongan', teks: 'Enzim yang sama bisa bekerja ribuan kali. Ia mempercepat reaksi tanpa ikut habis.' },
      },
      {
        id: 'suhu',
        teks: 'Cari suhu terbaik untuk amilase',
        fase: 'Pengaruh suhu',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, naikkan sampai enzimnya paling cepat, lalu tahan.', lain: 'Seret penanda di termometer sampai enzimnya paling cepat, lalu tahan.' },
        hasil: { judul: 'Paling cepat di suhu tubuhmu', teks: 'Di suhu rendah, molekulnya jarang bertabrakan. Di sekitar 37 °C, amilase bekerja paling cepat.' },
        lain: { panas: { nada: 'info', judul: 'Bentuknya rusak', teks: 'Terlalu panas, jadi lekukannya terurai dan tidak pulih walau didinginkan. Ini enzim yang baru, coba lagi.' } },
      },
      {
        id: 'hambat',
        teks: 'Kenali penghambatnya',
        fase: 'Penghambat',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari untuk yang bersaing, dua jari untuk yang menempel di tempat lain.', lain: 'Pilih jenis penghambatnya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'saing', teks: 'Bersaing' },
          { isyarat: 'dua', aksi: 'lain', teks: 'Dari tempat lain' },
        ],
        ...jawabSoal(HAMBAT, ['saing', 'lain']),
      },
    ],
    akhir: {
      soal: 'Setelah memotong pati, apa yang terjadi pada amilasenya?',
      jawab: 'Tetap utuh dan siap dipakai lagi',
      alasan: 'Enzim adalah katalis. Ia menurunkan energi aktivasi, tetapi tidak ikut menjadi hasil reaksi.',
      pilihan: [
        { teks: 'Ikut menjadi gula', keliru: 'Enzim adalah protein, bukan gula. Tadi enzim yang sama kamu pakai tiga kali.' },
        { teks: 'Habis, lalu harus dibuat baru', keliru: 'Kalau begitu, tiap potongan butuh satu enzim. Tadi satu enzim cukup untuk tiga potongan.' },
        { teks: 'Tetap utuh dan siap dipakai lagi' },
      ],
    },
    tutup: 'Patinya sudah menjadi glukosa dan masuk ke darah. Lomba sebentar lagi, dan ototmu mulai mengambilnya.',
    lanjut: 'Ke otot kakimu',
  },
  {
    id: 'mitokondria',
    nama: 'Mitokondria otot',
    fase: 'Memecah glukosa',
    latar: '--latar-kota',
    guna: { dua: 'membelah glukosa', cubit: 'mengantar piruvat', kepal: 'memutar siklus', tunjuk: 'fermentasi', telapak: 'pakai oksigen', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit piruvatnya, geser ke pintu mitokondria, lalu buka jarimu.', lalu: 'Geser ke pintunya, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada rodanya, lalu putar tanganmu melingkar.', lalu: 'Sekarang putar tanganmu melingkar.', ayun: 'putar' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'mengantar piruvat', cara: 'Seret piruvat ini ke pintu mitokondria.' },
      tahan: { guna: 'membelah glukosa', cara: 'Tahan di mana saja sampai glukosanya terbelah.', peraga: 'dua' },
    },
    misi: 'Pecah satu glukosa sampai habis',
    langkah: [
      {
        id: 'belah',
        teks: 'Bayar 2 ATP, lalu belah glukosanya',
        fase: 'Glikolisis',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 2.8,
        cara: { tangan: 'Angkat dua jari untuk dua piruvat, lalu tahan.', lain: 'Tahan di mana saja sampai glukosanya terbelah.' },
        hasil: { judul: 'Dua piruvat', teks: 'Modalnya 2 ATP, kembalinya 4 ATP dan 2 NADH. Semua ini terjadi di sitosol, tanpa oksigen.' },
      },
      {
        id: 'masuk',
        teks: 'Antar piruvat ke dalam mitokondria',
        fase: 'Oksidasi piruvat',
        kali: 2,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'piruvat',
        ke: 'pintu mitokondria',
        sisa: () => 'Satu karbonnya lepas sebagai CO₂, dan satu NADH terisi. Antar yang satunya.',
        hasil: { judul: 'Dua asetil-KoA', teks: 'Tiap piruvat kehilangan satu karbon. Sisanya, dua karbon, siap masuk ke siklus Krebs.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di pintu yang terbuka di membran mitokondria.' } },
      },
      {
        id: 'putar',
        teks: 'Putar siklus Krebs dua kali',
        fase: 'Siklus Krebs',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada rodanya, lalu putar searah jarum jam.', lain: 'Seret rodanya melingkar searah jarum jam.' },
        hasil: { judul: 'Semua karbonnya sudah lepas', teks: 'Dua putaran memberi 4 CO₂, 6 NADH, 2 FADH₂, dan 2 ATP. Sebagian besar energinya sekarang ada di truk elektron.' },
      },
      {
        id: 'kejadian',
        teks: 'Pilih jalur yang dipakai sel',
        fase: 'Dengan atau tanpa oksigen',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapak kalau memakai oksigen, angkat satu jari kalau fermentasi.', lain: 'Pilih jalurnya.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'oksigen', teks: 'Pakai oksigen' },
          { isyarat: 'tunjuk', aksi: 'fermentasi', teks: 'Fermentasi' },
        ],
        ...jawabSoal(KEJADIAN, ['oksigen', 'fermentasi']),
      },
    ],
    akhir: {
      soal: 'Karbon dari nasi yang kamu makan akhirnya pergi ke mana?',
      jawab: 'Kamu hembuskan sebagai CO₂',
      alasan: 'Enam karbon glukosa lepas satu per satu di mitokondria. Padi lain bisa mengikatnya lagi.',
      pilihan: [
        { teks: 'Berubah menjadi ATP', keliru: 'ATP diisi ulang dari ADP dan fosfat. Yang pindah dari glukosa hanya energinya.' },
        { teks: 'Kamu hembuskan sebagai CO₂' },
        { teks: 'Habis menjadi energi', keliru: 'Atomnya tidak pernah habis. Tadi kamu melihat keenam karbonnya lepas satu per satu.' },
      ],
    },
    tutup: 'Sepuluh NADH dan dua FADH₂ sudah penuh. Bongkar muatannya di krista, lalu larilah.',
    lanjut: 'Ke krista',
  },
  {
    id: 'krista',
    nama: 'Krista',
    fase: 'Rantai transpor elektron',
    latar: '--latar-medan',
    guna: { telapak: 'memompa proton', cubit: 'memberi molekul', kepal: 'memutar, berlari', tunjuk: 'elektron macet', dua: 'proton bocor', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada mesinnya, lalu geser bolak-balik.', lalu: 'Sekarang geser bolak-balik.', ayun: 'geser' },
      telapak: { cara: 'Buka telapakmu, lalu naik dan turunkan seperti memompa.', lalu: 'Sekarang naik dan turunkan.', ayun: 'naik' },
      cubit: { cara: 'Cubit molekulnya, geser ke kompleks IV, lalu buka jarimu.', lalu: 'Geser ke kompleks IV, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      seret: { guna: 'memberi penerima elektron', cara: 'Seret molekul ini ke kompleks IV.' },
      tahan: { guna: 'berlari', cara: 'Tahan di mana saja sampai pelarinya jalan.', peraga: 'lari' },
    },
    misi: 'Ubah semua muatan elektron menjadi ATP',
    langkah: [
      {
        id: 'pompa',
        teks: 'Pompa proton ke ruang antarmembran',
        fase: 'Memompa proton',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu naik dan turunkan tanganmu seperti memompa.', lain: 'Seret ke atas dan ke bawah berulang kali.' },
        hasil: { judul: 'Bendungannya penuh', teks: 'Energi elektron dipakai menumpuk proton di satu sisi. Seperti air di balik bendungan, protonnya ingin turun lagi.' },
      },
      {
        id: 'terima',
        teks: 'Beri penerima elektron di ujung rantai',
        fase: 'Penerima terakhir',
        kali: 1,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'molekul yang tepat',
        ke: 'kompleks IV',
        tugas: () => 'Elektronnya antre di kompleks IV. Beri molekul yang bisa menerimanya',
        nilai(aksi) {
          const x = PENERIMA.find((p) => p.aksi === aksi)
          if (!x) return null
          return x.keliru ? { benar: false, teks: x.keliru } : { benar: true, judul: 'Oksigen menjadi air', teks: 'Oksigen menerima elektron dan proton, lalu menjadi air. Hanya untuk inilah tubuhmu membutuhkan sebagian besar oksigennya.' }
        },
        lain: { luar: { nada: 'info', teks: 'Lepaskan di bawah kompleks IV. Di sanalah elektronnya antre.' } },
      },
      {
        id: 'sintase',
        teks: 'Putar ATP sintase',
        fase: 'Merakit ATP',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada mesinnya, lalu geser bolak-balik.', lain: 'Seret mesinnya bolak-balik sampai berputar.' },
        hasil: { judul: `${ATP_JADI} ATP jadi`, teks: 'Tiap putaran penuh merakit tiga ATP. Di tubuhmu, yang memutarnya aliran proton, bukan tangan.' },
      },
      {
        id: 'ganggu',
        teks: 'Cari yang terganggu',
        fase: 'Gangguan',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari kalau elektronnya macet, dua jari kalau protonnya bocor.', lain: 'Pilih yang terganggu.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'macet', teks: 'Elektron macet' },
          { isyarat: 'dua', aksi: 'bocor', teks: 'Proton bocor' },
        ],
        ...jawabSoal(GANGGUAN, ['macet', 'bocor']),
      },
      {
        id: 'lari',
        teks: 'Alirkan ATP ke ototmu, lalu lari',
        fase: 'Garis akhir',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'kepal',
        lama: 4,
        cara: { tangan: 'Kepalkan tangan seperti otot yang mengerut, lalu tahan sampai garis akhir.', lain: 'Tahan di mana saja sampai garis akhir.' },
        hasil: { judul: 'Sampai di garis akhir', teks: 'Tiap langkahmu memakai ATP dalam jumlah yang sangat besar. ADP-nya langsung pulang untuk diisi lagi.' },
      },
    ],
    akhir: {
      soal: 'Energi yang menggerakkan kakimu tadi asalnya dari mana?',
      jawab: 'Cahaya matahari yang disimpan padi',
      alasan: 'Cahaya menjadi energi di dalam gula, lalu di dalam ATP, lalu gerak. Energinya hanya berpindah bentuk.',
      pilihan: [
        { teks: 'Oksigen yang kamu hirup', keliru: 'Oksigen hanya menerima elektron di ujung rantainya. Energinya sudah ada di dalam gula.' },
        { teks: 'Dibuat sendiri oleh mitokondria', keliru: 'Energi tidak bisa dibuat. Mitokondria hanya memindahkannya dari gula ke ATP.' },
        { teks: 'Cahaya matahari yang disimpan padi' },
      ],
    },
    tutup: 'Kamu sudah mengikuti energi dari matahari sampai ke kakimu. CO₂ dan air yang kamu hembuskan bisa dipakai padi lagi.',
    lanjut: 'Lihat hasilnya',
  },
]
export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
