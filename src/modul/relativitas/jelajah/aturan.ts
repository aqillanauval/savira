/** Isi Kota Cahaya Lambat. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'

// Laju di kota ini ditulis dalam km/jam. Cahayanya hanya berlari 30 km/jam, jadi 18 km/jam berarti 0,6c.

// ---------------------------------------------------------------- 2. Gerbong kota
/** `v`: laju gerbong terhadap peron, dalam satuan c. Negatif berarti mundur. */
export const PINTU = [
  { aksi: 'serentak', lihat: 'kereta', v: 0.6, tugas: 'Menurut penumpang di dalam gerbong, pintu mana yang terbuka duluan?', judul: 'Benar, serentak', benar: 'Lampunya tepat di tengah, dan gerbongnya diam menurut penumpang. Cahaya menempuh jarak yang sama ke kedua pintu.', keliru: 'Bayangkan duduk di samping lampunya. Dari sana, apakah pintunya bergerak?' },
  { aksi: 'belakang', lihat: 'peron', v: 0.6, tugas: 'Keretanya maju 18 km/jam. Menurut orang di peron, pintu mana yang terbuka duluan?', judul: 'Benar, pintu belakang', benar: 'Pintu belakang maju menyongsong cahayanya, sedangkan pintu depan menjauh. Laju cahayanya sama ke kedua arah.', keliru: 'Cahayanya sama cepat ke kedua arah. Cari pintu yang mendekati tempat lampunya menyala.' },
  { aksi: 'belakang', lihat: 'peron', v: 0.3, tugas: 'Keretanya melambat sampai 9 km/jam. Menurut orang di peron, pintu mana yang duluan?', judul: 'Benar, tetap pintu belakang', benar: 'Selisih waktunya mengecil, tetapi belum hilang. Selama keretanya maju, pintu belakang selalu menyongsong cahaya.', keliru: 'Keretanya lebih lambat, tetapi masih maju. Pintu mana yang masih mendekati cahayanya?' },
  { aksi: 'depan', lihat: 'peron', v: -0.6, tugas: 'Sekarang keretanya mundur 18 km/jam. Menurut orang di peron, pintu mana yang duluan?', judul: 'Benar, pintu depan', benar: 'Arah geraknya berbalik, jadi sekarang pintu depanlah yang menyongsong cahaya. Yang menentukan geraknya, bukan nama pintunya.', keliru: 'Keretanya mundur. Pintu mana yang sekarang bergerak ke arah tempat lampu menyala?' },
  { aksi: 'serentak', lihat: 'peron', v: 0, tugas: 'Keretanya berhenti di stasiun. Menurut orang di peron, pintu mana yang duluan?', judul: 'Benar, serentak', benar: 'Kereta dan peron sekarang satu kerangka acuan. Orang di peron dan penumpang jadi sepakat lagi.', keliru: 'Kalau keretanya diam, tidak ada pintu yang mendekat atau menjauh.' },
] as const satisfies readonly (Soal & { lihat: 'kereta' | 'peron'; v: number })[]

// ---------------------------------------------------------------- 3. Bengkel jam
export const KOMPONEN = [
  { aksi: 'cermin', nama: 'Cermin', pendek: 'Cermin' },
  { aksi: 'sensor', nama: 'Sensor cahaya', pendek: 'Sensor' },
  { aksi: 'bandul', nama: 'Bandul', pendek: 'Bandul' },
] as const
export const PASANG_JAM = [
  { aksi: 'cermin', tugas: 'Kilatnya terbang ke atas lalu hilang. Pasang sesuatu di puncak supaya kilatnya kembali', judul: 'Kilatnya memantul', benar: 'Sekarang kilatnya naik turun di antara dua cermin. Sekali pergi dan pulang dihitung satu detak.', keliru: { sensor: 'Sensor menyerap kilatnya. Kilatnya tidak kembali, jadi jamnya hanya berdetak sekali.', bandul: 'Bandul punya irama sendiri, dan kilatnya tetap hilang ke atas.' } as Record<string, string> },
  { aksi: 'sensor', tugas: 'Detaknya belum terhitung. Pasang penghitung di tepi cermin bawah', judul: 'Detaknya terhitung', benar: 'Tiap kali kilatnya tiba di bawah, sensornya mencatat satu detak. Jam cahayamu selesai.', keliru: { cermin: 'Cermin hanya memantulkan. Kita butuh alat yang tahu kapan kilatnya tiba.', bandul: 'Ayunan bandul tidak tahu kapan kilatnya tiba. Pilih alat yang peka cahaya.' } as Record<string, string> },
] as const
/** Laju yang membuat jam di kereta berdetak setengah kali: sekitar 26 km/jam. Dalam satuan c. */
export const SETENGAH = { awal: 0.2, sasaran: 26 / 30 } as const
/** Detak jam peron yang ditunggu di langkah ketiga. */
export const DETAK = 6
export const MENIT: Record<string, number> = { m5: 5, m10: 10, m20: 20 }
/** `jam`: jam yang nilainya disebut di soal. `diam`: keretanya berhenti. */
export const LAMA = [
  { aksi: 'm20', jam: 'kereta', menit: 10, diam: false, tugas: 'Penumpang tidur 10 menit menurut jamnya sendiri. Berapa lama menurut orang di peron?', judul: 'Benar, 20 menit', benar: 'Jam penumpang hadir di awal dan akhir tidurnya, jadi 10 menit itu waktu proper. Pengamat lain mengalikannya dengan dua.', keliru: 'Faktor Lorentznya 2. Jam siapa yang hadir di awal dan di akhir tidurnya?' },
  { aksi: 'm20', jam: 'peron', menit: 10, diam: false, tugas: 'Penjaga peron menyeduh teh 10 menit menurut jamnya. Berapa lama menurut penumpang?', judul: 'Benar, 20 menit juga', benar: 'Bagi penumpang, peronlah yang bergerak. Jadi jam peron yang terlihat lambat, dan 10 menitnya memuai menjadi 20.', keliru: 'Bagi penumpang, siapa yang bergerak? Ingat, jam yang bergerak selalu terlihat lebih lambat.' },
  { aksi: 'm5', jam: 'peron', menit: 10, diam: false, tugas: 'Keretanya butuh 10 menit ke halte berikutnya menurut jam peron. Berapa menit yang lewat di jam kereta?', judul: 'Benar, 5 menit', benar: 'Hanya jam kereta yang hadir di kedua halte, jadi jam itulah yang mencatat waktu proper. Nilainya paling pendek.', keliru: 'Kali ini yang diketahui waktu menurut peron. Jam kereta berdetak setengahnya.' },
  { aksi: 'm10', jam: 'kereta', menit: 10, diam: true, tugas: 'Keretanya berhenti, dan penumpang menunggu 10 menit di dalam. Berapa lama menurut orang di peron?', judul: 'Benar, 10 menit', benar: 'Tidak ada yang bergerak, jadi faktor Lorentznya 1. Kedua jam berdetak bersama.', keliru: 'Baca lagi awal soalnya. Berapa laju keretanya sekarang?' },
  { aksi: 'm20', jam: 'kereta', menit: 10, diam: false, tugas: 'Keretanya melaju lagi. Lampu gerbong berkedip tiap 10 menit di jam kereta, jadi berapa selangnya menurut peron?', judul: 'Benar, 20 menit', benar: 'Lampunya ikut gerbong, jadi jam kereta mencatat waktu propernya. Dari peron, selangnya dua kali lebih lama.', keliru: 'Lampunya selalu di tempat yang sama menurut penumpang. Jadi jam siapa yang mencatat waktu proper?' },
] as const satisfies readonly (Soal & { jam: 'kereta' | 'peron'; menit: number; diam: boolean })[]

// ---------------------------------------------------------------- 4. Terowongan
/** Kereta 100 m dan terowongan 60 m, jadi baru muat di 24 km/jam. `sasaran` dalam satuan c. */
export const MUAT = { kereta: 100, terowongan: 60, awal: 0.1, sasaran: 0.8 } as const
export const BENTUK = [
  { aksi: 'pipih', nama: 'Pipih ke bawah', pendek: 'Pipih' },
  { aksi: 'bundar', nama: 'Bundar', pendek: 'Bundar' },
  { aksi: 'ramping', nama: 'Ramping', pendek: 'Ramping' },
] as const
export const PASANG_BENTUK = [
  { aksi: 'ramping', tugas: 'Jam bundar di dinding kereta lewat 24 km/jam. Pasang bentuknya menurut orang di tepi rel', judul: 'Ramping ke arah gerak', benar: 'Yang memendek hanya ukuran yang searah gerak. Tingginya tetap, jadi lingkarannya menjadi ramping.', keliru: { bundar: 'Itu bentuk jamnya saat diam. Sekarang jamnya melaju 24 km/jam.', pipih: 'Yang memendek seharusnya arah geraknya, yaitu ke samping. Tingginya tidak berubah.' } as Record<string, string> },
  { aksi: 'bundar', tugas: 'Jam yang sama dilihat penumpang yang berdiri di depannya. Pasang bentuknya', judul: 'Tetap bundar', benar: 'Terhadap penumpang, jam itu diam. Tidak ada yang memendek, seberapa cepat pun keretanya.', keliru: { ramping: 'Itu menurut orang di tepi rel. Apakah jamnya bergerak menurut penumpang?', pipih: 'Tidak ada pengamat yang melihatnya sependek itu.' } as Record<string, string> },
] as const
export const METER: Record<string, number> = { m60: 60, m80: 80, m100: 100 }
export const PANJANG = [
  { aksi: 'm80', ukur: 'kereta', lihat: 'peron', v: 0.6, tugas: 'Kereta 100 m lewat 18 km/jam. Berapa panjangnya menurut orang di peron?', judul: 'Benar, 80 m', benar: 'Faktor Lorentznya 1,25. Seratus dibagi 1,25 sama dengan 80 meter.', keliru: 'Pada 18 km/jam, atau 0,6c, faktor Lorentznya 1,25. Bagi panjang propernya dengan angka itu.' },
  { aksi: 'm60', ukur: 'kereta', lihat: 'peron', v: 0.8, tugas: 'Lajunya naik menjadi 24 km/jam. Berapa panjangnya menurut orang di peron?', judul: 'Benar, 60 m', benar: 'Makin cepat, makin pendek. Ini laju yang tadi membuat keretanya muat di terowongan.', keliru: 'Ingat laju yang membuat keretanya muat. Berapa panjang terowongannya?' },
  { aksi: 'm100', ukur: 'kereta', lihat: 'kereta', v: 0.8, tugas: 'Masinis mengukur keretanya sendiri saat melaju 24 km/jam. Berapa panjangnya?', judul: 'Benar, tetap 100 m', benar: 'Keretanya diam terhadap masinis, jadi ia mengukur panjang proper. Panjang proper selalu yang paling besar.', keliru: 'Masinis ikut bergerak bersama keretanya. Apakah keretanya bergerak menurut masinis?' },
  { aksi: 'm100', ukur: 'kereta', lihat: 'peron', v: 0, tugas: 'Keretanya berhenti di peron. Berapa panjangnya sekarang menurut orang di peron?', judul: 'Benar, 100 m lagi', benar: 'Tidak ada yang rusak atau tertekan. Panjangnya kembali begitu keretanya diam.', keliru: 'Penyusutan hanya terukur saat bendanya bergerak terhadap pengamat.' },
  { aksi: 'm80', ukur: 'peron', lihat: 'kereta', v: 0.6, tugas: 'Peronnya 100 m. Berapa panjangnya menurut masinis yang lewat 18 km/jam?', judul: 'Benar, 80 m', benar: 'Bagi masinis, peronlah yang bergerak. Jadi giliran peron yang memendek.', keliru: 'Menurut masinis, yang lewat adalah peronnya. Pakai faktor Lorentz yang sama, 1,25.' },
] as const satisfies readonly (Soal & { ukur: 'kereta' | 'peron'; lihat: 'kereta' | 'peron'; v: number })[]

// ---------------------------------------------------------------- 5. Gardu tenaga
/** Energi kinetik yang dipompakan, dalam kelipatan energi diam, dan banyak putaran engkol untuk tiap tahapnya. */
export const PACU = [
  { energi: 1, putar: 1.5 },
  { energi: 6, putar: 1.5 },
] as const
export const ANGKA = [
  { aksi: 'k24', nama: '24 km/jam', b: 0.8 },
  { aksi: 'k30', nama: '30 km/jam', b: 1 },
  { aksi: 'k45', nama: '45 km/jam', b: 1.5 },
] as const
export const PASANG_ANGKA = [
  { aksi: 'k24', v: 0.5, u: 0.5, tugas: 'Kereta 15 km/jam, bola dilempar 15 km/jam ke depan. Pasang laju bolanya menurut orang di peron', judul: 'Hanya 24 km/jam', benar: 'Menjumlah biasa memberi 30, lalu hasilnya dibagi 1,25. Pembagi itulah yang menjaga semua benda di bawah laju cahaya.', keliru: { k30: 'Itu hasil menjumlah biasa. Kalau benar, bolanya secepat cahaya kota ini.', k45: 'Angka ini melewati laju cahaya kota. Tidak ada bola yang bisa secepat itu.' } as Record<string, string> },
  { aksi: 'k30', v: 0.5, u: 1, tugas: 'Dari kereta yang sama, senternya dinyalakan ke depan. Pasang laju cahayanya menurut orang di peron', judul: 'Tepat 30 km/jam', benar: 'Kereta 15 km/jam tidak menambah apa pun. Cahaya di ruang hampa selalu melaju c bagi semua pengamat.', keliru: { k24: 'Ini laju bola yang tadi. Sekarang yang dikirim adalah cahaya.', k45: 'Itu 30 ditambah 15. Laju sumbernya tidak pernah ditambahkan ke laju cahaya.' } as Record<string, string> },
] as const
export const MASSA = [
  { aksi: 'tambah', benda: 'pegas', tugas: 'Pegas jam diputar sampai kencang. Massanya bagaimana?', judul: 'Benar, bertambah', benar: 'Energi yang tersimpan di pegas ikut menambah massanya. Tambahannya terlalu kecil untuk timbangan mana pun.', keliru: 'Memutar pegas berarti menyimpan energi di dalamnya. Ke mana energi itu terhitung?' },
  { aksi: 'kurang', benda: 'kopi', tugas: 'Kopi panas di gelas tertutup menjadi dingin. Massanya bagaimana?', judul: 'Benar, berkurang', benar: 'Panasnya keluar membawa energi, jadi massanya ikut turun. Untuk segelas kopi, kurang dari sepersejuta miligram.', keliru: 'Tidak ada uap yang keluar, tetapi ada energi yang pergi. Pakai E = mc².' },
  { aksi: 'kurang', benda: 'baterai', tugas: 'Baterai senter dipakai sampai habis. Massanya bagaimana?', judul: 'Benar, berkurang', benar: 'Energi kimianya pergi sebagai cahaya dan panas. Massanya turun sangat sedikit, walaupun tidak ada yang bocor.', keliru: 'Cahaya dan panas dari senternya membawa energi. Dari mana asalnya?' },
  { aksi: 'tetap', benda: 'kotak', tugas: 'Lampu menyala di kotak yang tidak bisa ditembus energi. Massa seluruh kotaknya bagaimana?', judul: 'Benar, tetap', benar: 'Energinya hanya berpindah dari baterai ke cahaya dan panas di dalam kotak. Selama tidak ada yang keluar, massanya tetap.', keliru: 'Hitung energi yang masuk dan keluar dari kotaknya. Apakah ada yang berpindah melewati dindingnya?' },
  { aksi: 'tambah', benda: 'panci', tugas: 'Air di panci tertutup dipanaskan. Massanya bagaimana?', judul: 'Benar, bertambah', benar: 'Energi dari kompor masuk ke air, jadi massanya naik. Semua energi punya massa, bukan hanya energi nuklir.', keliru: 'Bandingkan dengan kopi yang mendingin tadi. Ke arah mana energinya sekarang?' },
] as const satisfies readonly (Soal & { benda: string })[]

// ---------------------------------------------------------------- 6. Menara jam
/** Lilin lentera menyala 2 menit di jamnya sendiri. Menara berdiri 3 km dari bukit, dan cahaya kota menempuh setengah kilometer tiap menit. */
export const LENTERA = { menit: 2, km: 3, awal: 0.5, sasaran: 0.95 } as const
/** Jam keliling dibawa 18 km/jam selama 60 menit menurut menara. */
export const KELILING = { v: 0.6, menara: 60, jam: 48 } as const
export const RUMUS = [
  { id: 'cahaya', keping: 'c', untuk: 'Laju cahaya' },
  { id: 'waktu', keping: 'γ Δt₀', untuk: 'Selang waktu' },
  { id: 'panjang', keping: 'L₀ / γ', untuk: 'Panjang' },
  { id: 'energi', keping: 'm c²', untuk: 'Energi diam' },
] as const
export const UKUR = [
  { aksi: 'besar', model: 'waktu', tugas: 'Lama satu detak jam kereta, dibanding saat keretanya diam?', judul: 'Benar, lebih lama', benar: 'Selang waktunya dikali faktor Lorentz. Pada 24 km/jam, satu detak menjadi 1,67 kali lebih lama.', keliru: 'Ingat jam cahaya di bengkel. Jalan kilatnya menjadi miring dan lebih panjang.' },
  { aksi: 'kecil', model: 'panjang', tugas: 'Panjang keretanya, dibanding saat diam?', judul: 'Benar, lebih pendek', benar: 'Panjangnya dibagi faktor Lorentz. Kereta 100 meter menjadi 60 meter, seperti di terowongan tadi.', keliru: 'Ingat bagaimana keretanya bisa muat di terowongan yang lebih pendek.' },
  { aksi: 'tetap', model: 'panjang', tugas: 'Tinggi keretanya, dibanding saat diam?', judul: 'Benar, tetap', benar: 'Yang memendek hanya ukuran searah gerak. Tinggi dan lebar tidak ikut berubah.', keliru: 'Bandingkan dengan jam bundar di terowongan. Ukuran mana yang tidak berubah?' },
  { aksi: 'tetap', model: 'postulat', tugas: 'Laju cahaya dari lampunya, dibanding saat keretanya diam?', judul: 'Benar, tetap', benar: 'Inilah satu-satunya laju yang disepakati semua orang. Waktu dan panjang menyesuaikan diri supaya c tetap sama.', keliru: 'Ingat senter di gerbong kota. Berapa angka di kedua alat ukurnya?' },
  { aksi: 'besar', model: 'energi', tugas: 'Energi kinetiknya, dibanding hitungan Newton ½mv²?', judul: 'Benar, lebih besar', benar: 'Pada 0,8c, energinya sekitar dua kali hitungan Newton. Makin dekat ke c, bedanya makin jauh.', keliru: 'Ingat engkol di gardu tenaga. Energinya terus naik, padahal lajunya hampir tidak bertambah.' },
] as const satisfies readonly (Soal & { model: string })[]

/** Menilai benda yang dipilih dari sebuah rak. */
const nilaiRak = (daftar: readonly { aksi: string; judul: string; benar: string; keliru: Record<string, string> }[]) => (aksi: string, n: number) => {
  const x = daftar[n]
  if (aksi === x.aksi) return { benar: true, judul: x.judul, teks: x.benar }
  return aksi in x.keliru ? { benar: false, teks: x.keliru[aksi] } : null
}

export const RUANG: RuangMain[] = [
  {
    id: 'kota',
    nama: 'Alun-alun kota',
    fase: 'Cahaya yang lambat',
    latar: '--latar-molekul',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Jelajahi kota tempat cahaya hanya berlari 30 km/jam',
    temuan: [
      { id: 'lampu', nama: 'Lampu alun-alun', isi: 'Cahayanya menyebar pelan ke segala arah, 30 km tiap jam. Di duniamu, cahaya menempuh lebih dari semiliar kilometer tiap jam.' },
      { id: 'rambu', nama: 'Rambu 30', isi: 'Ini bukan aturan polisi, melainkan batas alam. Sekuat apa pun warga mengayuh, tidak ada yang pernah mencapai 30 km/jam.' },
      { id: 'sepeda', nama: 'Sepeda yang memendek', isi: 'Sepeda ini melaju 18 km/jam, yaitu 0,6c. Dari tempatmu panjangnya tinggal 80 persen, tetapi tingginya tetap.' },
      { id: 'jamcahaya', nama: 'Jam cahaya di gerbong', isi: 'Satu kilat memantul naik turun di antara dua cermin. Karena gerbongnya bergerak, kamu melihat jalannya miring.' },
      { id: 'kereta', nama: 'Kereta kota', isi: 'Panjangnya 100 meter saat diam. Terowongan di depannya hanya 60 meter, jadi masinisnya belum berani berangkat.' },
      { id: 'menara', nama: 'Menara jam', isi: 'Jarumnya berhenti sejak penjaga lama pensiun. Tanpa jam ini, warga tidak bisa lagi menyepakati waktu.' },
    ],
    tanya: [
      { soal: 'Tunjukkan yang lajunya sama bagi semua warga', jawab: 'lampu', alasan: 'Orang yang diam dan orang yang bersepeda mengukur laju cahaya yang sama. Itulah postulat kedua Einstein.' },
      { soal: 'Tunjukkan yang memendek ke arah geraknya saat ini', jawab: 'sepeda', alasan: 'Kereta kota sedang diam, jadi panjangnya masih utuh. Sepedanya bergerak cepat terhadapmu.' },
      { soal: 'Tunjukkan yang satu detaknya terlihat lebih lama dari alun-alun', jawab: 'jamcahaya', alasan: 'Jalan kilatnya miring, jadi lebih panjang, sedangkan lajunya tetap. Karena itu detaknya lebih lama.' },
    ],
    tutup: 'Kamu penjaga jam yang baru, dan menaranya menunggu diperbaiki. Naiklah ke gerbong dulu, lalu lihat bagaimana warga saling tidak sepakat.',
    lanjut: 'Naik ke gerbong',
  },
  {
    id: 'gerbong',
    nama: 'Gerbong kota',
    fase: 'Menurut siapa?',
    latar: '--latar-medan',
    guna: { kepal: 'melempar bola', telapak: 'serentak', tunjuk: 'pintu belakang', dua: 'pintu depan', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada bolanya, lalu ayunkan ke kiri dan kanan.', lalu: 'Sekarang ayunkan ke kiri dan kanan.', ayun: 'geser' },
      telapak: { guna: 'menggeser waktu', cara: 'Buka telapakmu, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      dua: { guna: 'menyalakan senter' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menyalakan senter', cara: 'Tahan di mana saja sampai cahayanya sampai.', peraga: 'dua' },
      seret: { guna: 'melempar bola', cara: 'Seret bolanya ke kiri dan kanan.', peraga: 'kepal' },
    },
    misi: 'Cari tahu kenapa warga tidak pernah sepakat',
    langkah: [
      {
        id: 'lempar',
        teks: 'Lempar bola ke teman di ujung gerbong',
        fase: 'Kerangka acuan',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada bolanya, lalu ayunkan ke kanan.', lain: 'Seret bolanya ke kanan.' },
        hasil: { judul: 'Satu bola, dua laju', teks: 'Menurut penumpang, bolanya 3 km/jam. Menurut orang di peron hampir 6 km/jam, karena keretanya juga maju 3 km/jam.' },
      },
      {
        id: 'senter',
        teks: 'Nyalakan senter ke depan',
        fase: 'Laju cahaya',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 3.6,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai cahayanya mencapai ujung.', lain: 'Tahan di mana saja sampai cahayanya mencapai ujung.' },
        hasil: { judul: 'Keduanya membaca 30 km/jam', teks: 'Keretanya sekarang melaju 18 km/jam, tetapi orang di peron tidak membaca 48. Laju cahaya sama bagi semua pengamat.' },
      },
      {
        id: 'waktu',
        teks: 'Geser waktunya sampai kedua pintu terbuka',
        fase: 'Serentak menurut siapa?',
        kali: 2,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu geser pelan ke kanan sampai kedua pintu terbuka.', lain: 'Seret waktunya pelan ke kanan sampai kedua pintu terbuka.' },
        tugas: (n) => (n ? 'Ulangi, tetapi sekarang dari peron. Perhatikan pintu mana yang terbuka duluan' : 'Pintunya terbuka kalau terkena cahaya. Dari dalam gerbong, geser waktunya sampai keduanya terbuka'),
        sisa: () => 'Dari dalam gerbong, kedua pintu terbuka serentak. Sekarang lihat kejadian yang sama dari peron.',
        hasil: { judul: 'Pintu belakang duluan', teks: 'Tidak ada yang tertipu. Keduanya memakai laju cahaya yang sama, jadi yang berbeda adalah waktunya.' },
      },
      {
        id: 'pintu',
        teks: 'Ramalkan pintu yang terbuka duluan',
        fase: 'Belakang, depan, atau serentak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari pintu belakang, dua jari pintu depan, telapak serentak.', lain: 'Pilih pintu yang terbuka duluan, atau serentak.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'belakang', teks: 'Pintu belakang' },
          { isyarat: 'dua', aksi: 'depan', teks: 'Pintu depan' },
          { isyarat: 'telapak', aksi: 'serentak', teks: 'Serentak' },
        ],
        ...jawabSoal(PINTU, ['belakang', 'depan', 'serentak']),
      },
    ],
    akhir: {
      soal: 'Kereta 18 km/jam menyalakan lampu depannya. Berapa laju cahayanya menurut orang di peron?',
      jawab: '30 km/jam',
      alasan: 'Laju cahaya tidak bergantung pada gerak sumbernya. Penumpang dan orang di peron membaca angka yang sama.',
      pilihan: [
        { teks: '48 km/jam', keliru: 'Menjumlah biasa berlaku untuk bola yang lambat, bukan untuk cahaya.' },
        { teks: '30 km/jam' },
        { teks: '12 km/jam', keliru: 'Laju keretanya tidak dikurangkan dan tidak ditambahkan. Ingat kedua alat ukur tadi.' },
      ],
    },
    tutup: 'Kalau dua orang bisa berbeda soal serentak, bagaimana dengan jam mereka? Ayo rakit jam baru di bengkel.',
    lanjut: 'Ke bengkel jam',
  },
  {
    id: 'bengkel',
    nama: 'Bengkel jam',
    fase: 'Pemuaian waktu',
    latar: '--latar-sel',
    guna: { cubit: 'memasang komponen', tunjuk: '5 menit', telapak: '20 menit', dua: '10 menit', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit komponennya, geser ke tempat yang bertanda, lalu buka jarimu.', lalu: 'Geser ke tempat yang bertanda, lalu buka jarimu.' },
      tunjuk: { guna: 'mengatur laju', cara: 'Angkat telunjukmu pada tuasnya, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      telapak: { guna: 'menjalankan jam' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menjalankan jam', cara: 'Tahan di mana saja supaya jamnya berdetak.', peraga: 'telapak' },
      seret: { guna: 'memasang komponen', cara: 'Seret komponen ini ke tempat yang bertanda.' },
    },
    misi: 'Rakit jam cahaya dan uji di atas kereta',
    langkah: [
      {
        id: 'rakit',
        teks: 'Rakit jam cahaya',
        fase: 'Kilat dan cermin',
        kali: PASANG_JAM.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu komponen dari rak',
        ke: 'tempat yang bertanda',
        tugas: (n) => PASANG_JAM[n].tugas,
        nilai: nilaiRak(PASANG_JAM),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang bertanda di jamnya.' } },
      },
      {
        id: 'laju',
        teks: 'Atur laju kereta sampai jamnya berdetak setengah kali jam peron',
        fase: 'Faktor Lorentz',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Tunjuk tuasnya, geser sampai faktor γ menjadi 2, lalu tahan.', lain: 'Seret tuasnya sampai faktor γ menjadi 2, lalu diamkan.' },
        hasil: { judul: 'Faktor Lorentz 2', teks: 'Lajunya 26 km/jam, atau 0,87c. Jalan kilatnya sekarang dua kali lebih panjang, jadi tiap detaknya dua kali lebih lama.' },
      },
      {
        id: 'jalan',
        teks: 'Jalankan kedua jam sampai jam peron berdetak enam kali',
        fase: 'Dua jam, dua hitungan',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 5,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai jam peron berdetak enam kali.', lain: 'Tahan di mana saja sampai jam peron berdetak enam kali.' },
        hasil: { judul: 'Enam banding tiga', teks: 'Jam di kereta tidak rusak. Bagi penumpang, jam itu berdetak seperti biasa.' },
      },
      {
        id: 'lama',
        teks: 'Hitung waktunya, keretanya tetap 26 km/jam',
        fase: 'Waktu proper',
        isyarat: 'dua',
        cara: { tangan: 'Satu jari 5 menit, dua jari 10 menit, telapak 20 menit.', lain: 'Pilih lamanya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'm5', teks: '5 menit' },
          { isyarat: 'dua', aksi: 'm10', teks: '10 menit' },
          { isyarat: 'telapak', aksi: 'm20', teks: '20 menit' },
        ],
        ...jawabSoal(LAMA, ['m5', 'm10', 'm20']),
      },
    ],
    akhir: {
      soal: 'Kamu naik kereta 26 km/jam dan melihat jam tanganmu sendiri. Bagaimana detaknya?',
      jawab: 'Biasa saja, seperti di rumah',
      alasan: 'Jam tanganmu diam terhadapmu. Denyut nadi dan pikiranmu juga memakai waktu yang sama, jadi tidak ada yang terasa aneh.',
      pilihan: [
        { teks: 'Dua kali lebih lambat', keliru: 'Itu yang dilihat orang di peron. Jam tanganmu tidak bergerak terhadapmu.' },
        { teks: 'Dua kali lebih cepat', keliru: 'Tidak ada pengamat yang melihatnya begitu. Bayangkan kamu duduk diam sambil melihat jam.' },
        { teks: 'Biasa saja, seperti di rumah' },
      ],
    },
    tutup: 'Jamnya bekerja dengan baik. Sekarang bantu masinis: keretanya lebih panjang daripada terowongannya.',
    lanjut: 'Ke terowongan',
  },
  {
    id: 'terowongan',
    nama: 'Terowongan',
    fase: 'Penyusutan panjang',
    latar: '--latar-kota',
    guna: { kepal: 'menarik tuas', dua: '80 m', cubit: 'memasang bentuk', tunjuk: '60 m', telapak: '100 m', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada tuasnya, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      dua: { guna: 'menutup kedua pintu' },
      cubit: { cara: 'Cubit bentuknya, geser ke dinding kereta, lalu buka jarimu.', lalu: 'Geser ke dinding kereta, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menutup kedua pintu', cara: 'Tahan di mana saja sampai keretanya lewat.', peraga: 'dua' },
      seret: { guna: 'memasang bentuk', cara: 'Seret bentuk ini ke dinding kereta.' },
    },
    misi: 'Muatkan kereta 100 meter di terowongan 60 meter',
    langkah: [
      {
        id: 'muat',
        teks: 'Atur laju kereta sampai panjangnya 60 m',
        fase: 'Makin cepat, makin pendek',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada tuasnya, geser sampai panjangnya 60 m, lalu tahan.', lain: 'Seret tuasnya sampai panjangnya 60 m, lalu diamkan.' },
        hasil: { judul: 'Tepat 60 meter', teks: 'Pada 24 km/jam, faktor Lorentznya 1,67. Seratus dibagi 1,67 sama dengan 60.' },
      },
      {
        id: 'tutup',
        teks: 'Tutup kedua pintu saat keretanya di dalam',
        fase: 'Muat untuk sesaat',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 4.4,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai keretanya lewat.', lain: 'Tahan di mana saja sampai keretanya lewat.' },
        hasil: { judul: 'Muat untuk sesaat', teks: 'Menurut penjaga, kedua pintu menutup serentak. Menurut masinis, pintu keluar menutup dan membuka lagi sebelum pintu masuk menutup.' },
      },
      {
        id: 'bentuk',
        teks: 'Pasang bentuk jam dinding keretanya',
        fase: 'Hanya searah gerak',
        kali: PASANG_BENTUK.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu bentuk',
        ke: 'dinding kereta',
        tugas: (n) => PASANG_BENTUK[n].tugas,
        nilai: nilaiRak(PASANG_BENTUK),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang bertanda di dinding kereta.' } },
      },
      {
        id: 'panjang',
        teks: 'Hitung panjangnya',
        fase: 'Panjang proper',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari 60 m, dua jari 80 m, telapak 100 m.', lain: 'Pilih panjangnya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'm60', teks: '60 m' },
          { isyarat: 'dua', aksi: 'm80', teks: '80 m' },
          { isyarat: 'telapak', aksi: 'm100', teks: '100 m' },
        ],
        ...jawabSoal(PANJANG, ['m60', 'm80', 'm100']),
      },
    ],
    akhir: {
      soal: 'Penjaga berkata keretanya muat, masinis berkata tidak. Siapa yang benar?',
      jawab: 'Keduanya, karena mereka tidak sepakat soal serentak',
      alasan: 'Muat berarti kedua ujung kereta ada di dalam pada saat yang sama. Arti saat yang sama berbeda bagi keduanya.',
      pilihan: [
        { teks: 'Penjaga, karena ia berdiri diam', keliru: 'Masinis juga boleh menganggap dirinya diam. Tidak ada kerangka inersia yang istimewa.' },
        { teks: 'Keduanya, karena mereka tidak sepakat soal serentak' },
        { teks: 'Masinis, karena kereta aslinya 100 meter', keliru: 'Panjang 60 meter bukan tipuan mata, melainkan hasil pengukuran penjaga. Pikirkan arti kata muat.' },
      ],
    },
    tutup: 'Keretanya sampai dengan selamat. Tinggal menara jamnya, dan untuk itu kita butuh tenaga.',
    lanjut: 'Ke gardu tenaga',
  },
  {
    id: 'gardu',
    nama: 'Gardu tenaga',
    fase: 'Batas laju dan energi',
    latar: '--latar-medan',
    guna: { kepal: 'memutar engkol', cubit: 'memasang angka', telapak: 'bertambah', tunjuk: 'berkurang', dua: 'tetap', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada engkolnya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
      cubit: { cara: 'Cubit angkanya, geser ke papan, lalu buka jarimu.', lalu: 'Geser ke papan, lalu buka jarimu.' },
      telapak: { guna: 'mendekatkan hidrogen', cara: 'Buka telapakmu, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memasang angka', cara: 'Seret angka ini ke papan.' } },
    misi: 'Hidupkan tenaga untuk menara jam',
    langkah: [
      {
        id: 'pacu',
        teks: 'Pacu elektronnya dengan engkol',
        fase: 'Mengejar cahaya',
        kali: PACU.length,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada engkolnya, lalu putar searah jarum jam.', lain: 'Seret gagang engkolnya memutar searah jarum jam.' },
        tugas: (n) => (n ? 'Pompa lagi sampai energi kinetiknya enam kali energi diam' : 'Putar engkol sampai energi kinetik elektronnya sama dengan energi diamnya'),
        sisa: () => 'Lajunya baru 26 km/jam. Kalau energinya enam kali lipat, menurutmu berapa lajunya?',
        hasil: { judul: 'Hanya 29,7 km/jam', teks: 'Energinya enam kali lipat, tetapi lajunya naik tidak sampai 4 km/jam. Makin dekat ke c, makin mahal setiap tambahan laju.' },
      },
      {
        id: 'gabung',
        teks: 'Pasang laju yang terukur dari peron',
        fase: 'Menjumlahkan kecepatan',
        kali: PASANG_ANGKA.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu angka',
        ke: 'tempat kosong di papan',
        tugas: (n) => PASANG_ANGKA[n].tugas,
        nilai: nilaiRak(PASANG_ANGKA),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat kosong di papannya.' } },
      },
      {
        id: 'fusi',
        teks: 'Dekatkan empat hidrogen sampai melebur',
        fase: 'Massa menjadi energi',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu geser ke kanan sampai keempatnya melebur.', lain: 'Seret penekannya ke kanan sampai keempatnya melebur.' },
        hasil: { judul: 'Massanya hilang 0,7 persen', teks: 'Helium sedikit lebih ringan daripada empat hidrogen yang membentuknya. Selisihnya keluar sebagai energi, dan gardunya menyala.' },
      },
      {
        id: 'massa',
        teks: 'Ramalkan perubahan massanya',
        fase: 'Semua energi punya massa',
        isyarat: 'dua',
        cara: { tangan: 'Telapak bertambah, satu jari berkurang, dua jari tetap.', lain: 'Pilih bertambah, berkurang, atau tetap.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'tambah', teks: 'Bertambah' },
          { isyarat: 'tunjuk', aksi: 'kurang', teks: 'Berkurang' },
          { isyarat: 'dua', aksi: 'tetap', teks: 'Tetap' },
        ],
        ...jawabSoal(MASSA, ['tambah', 'kurang', 'tetap']),
      },
    ],
    akhir: {
      soal: 'Kenapa elektron tidak pernah mencapai laju cahaya, sekuat apa pun didorong?',
      jawab: 'Energi yang dibutuhkan terus membesar tanpa batas',
      alasan: 'Di dekat c, faktor Lorentz naik tanpa batas, dan energinya ikut naik. Tidak ada mesin yang punya energi tak hingga.',
      pilihan: [
        { teks: 'Energi yang dibutuhkan terus membesar tanpa batas' },
        { teks: 'Engkolnya kurang kuat', keliru: 'Mesin sebesar apa pun mengalami hal yang sama. Ingat, enam kali energi hanya menambah laju sedikit.' },
        { teks: 'Udara di cincinnya menahan elektron', keliru: 'Cincin pemercepat dikosongkan dari udara. Batasnya tetap ada di ruang hampa.' },
      ],
    },
    tutup: 'Tenaganya cukup untuk seluruh kota. Bawa semua yang sudah kamu pelajari ke puncak menara.',
    lanjut: 'Ke menara jam',
  },
  {
    id: 'menara',
    nama: 'Menara jam',
    fase: 'Seluruh kota',
    latar: '--latar-molekul',
    guna: { telapak: 'lebih besar', kepal: 'memutar jarum', cubit: 'memasang rumus', dua: 'tetap', tunjuk: 'lebih kecil', jempol: 'lanjut' },
    coba: {
      telapak: { guna: 'mengatur laju lentera', cara: 'Buka telapakmu, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      kepal: { cara: 'Kepalkan tangan pada kenop jamnya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
      cubit: { cara: 'Cubit kepingnya, geser ke tempatnya, lalu buka jarimu.', lalu: 'Geser ke tempatnya, lalu buka jarimu.' },
      dua: { guna: 'menjalankan menara' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menjalankan menara', cara: 'Tahan di mana saja sampai jarumnya berputar.', peraga: 'dua' },
      seret: { guna: 'memasang rumus', cara: 'Seret keping ini ke tempat yang kosong.' },
    },
    misi: 'Jalankan lagi jam untuk seluruh kota',
    langkah: [
      {
        id: 'lentera',
        teks: 'Terbangkan lentera sampai ke menara',
        fase: 'Umur yang memanjang',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, geser sampai lenteranya mencapai menara, lalu tahan.', lain: 'Seret tuasnya sampai lenteranya mencapai menara, lalu diamkan.' },
        tugas: () => 'Lilinnya padam setelah 2 menit di jamnya sendiri. Atur lajunya supaya lenteranya sampai di menara, 3 km dari sini',
        hasil: { judul: 'Menaranya terang', teks: 'Tanpa pemuaian waktu, lilinnya padam sebelum 1 km. Muon dari atmosfer sampai ke tanah dengan cara yang sama.' },
      },
      {
        id: 'selaras',
        teks: 'Samakan jam keliling dengan jam menara',
        fase: 'Jam yang tertinggal',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada kenopnya, putar searah jarum jam sampai sama, lalu tahan.', lain: 'Seret kenopnya memutar sampai kedua jam sama, lalu diamkan.' },
        tugas: () => 'Jam ini dibawa berkeliling 18 km/jam selama satu jam menara. Putar sampai keduanya menunjuk waktu yang sama',
        hasil: { judul: 'Tertinggal 12 menit', teks: 'Jam yang berkeliling hanya mencatat 48 menit. Jam di satelit GPS juga harus dikoreksi, supaya petamu tidak meleset.' },
      },
      {
        id: 'susun',
        teks: 'Pasang keping rumus di mesin menara',
        fase: 'Empat aturan kota',
        kali: RUMUS.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu keping',
        ke: 'tempatnya di mesin',
        tugas: (n) => (n ? `Lanjutkan sampai lengkap, tinggal ${RUMUS.length - n} keping` : 'Mesinnya butuh empat keping. Pasang tiap rumus di tempat yang sesuai artinya'),
        sisa: (n) => `Pas di tempatnya. Tinggal ${n} keping lagi.`,
        hasil: { judul: 'Mesinnya lengkap', teks: 'Selang waktu dikali faktor Lorentz, sedangkan panjang dibagi. Laju cahaya tetap sama bagi semua orang.' },
        lain: {
          tukar: { nada: 'info', teks: 'Belum di tempatnya. Ingat lagi: besaran yang memuai dikali γ, yang menyusut dibagi γ.' },
          luar: { nada: 'info', teks: 'Lepaskan tepat di salah satu tempat yang kosong.' },
        },
      },
      {
        id: 'jalan',
        teks: 'Jalankan jam menaranya',
        fase: 'Kota berdetak lagi',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 4,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai jarumnya berputar.', lain: 'Tahan di mana saja sampai jarumnya berputar.' },
        hasil: { judul: 'Kotanya berdetak lagi', teks: 'Jam ini menunjukkan waktu bagi yang berdiri di alun-alun. Yang bepergian tinggal memakai faktor Lorentz.' },
      },
      {
        id: 'ukur',
        teks: 'Kereta lewat 24 km/jam, ramalkan yang terukur dari alun-alun',
        fase: 'Besar, kecil, atau tetap',
        isyarat: 'tunjuk',
        cara: { tangan: 'Telapak lebih besar, satu jari lebih kecil, dua jari tetap.', lain: 'Pilih lebih besar, lebih kecil, atau tetap.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'besar', teks: 'Lebih besar' },
          { isyarat: 'tunjuk', aksi: 'kecil', teks: 'Lebih kecil' },
          { isyarat: 'dua', aksi: 'tetap', teks: 'Tetap' },
        ],
        ...jawabSoal(UKUR, ['besar', 'kecil', 'tetap']),
      },
    ],
    akhir: {
      soal: 'Kenapa semua keanehan ini tidak terasa di kotamu sendiri?',
      jawab: 'Laju kita jauh di bawah laju cahaya',
      alasan: 'Di duniamu c sekitar 300.000 km tiap detik. Kereta tercepat pun faktor Lorentznya hampir tepat 1.',
      pilihan: [
        { teks: 'Relativitas hanya berlaku di kota ini', keliru: 'Hukumnya sama di mana-mana. Satelit GPS di atas kotamu juga harus memperhitungkannya.' },
        { teks: 'Jam di rumah kita tidak memakai cahaya', keliru: 'Semua jam mengikuti waktu yang sama, termasuk detak jantungmu. Bandingkan laju kereta biasa dengan laju cahaya.' },
        { teks: 'Laju kita jauh di bawah laju cahaya' },
      ],
    },
    tutup: 'Lonceng menara berbunyi lagi, dan keretanya berangkat. Kota Cahaya Lambat punya penjaga jam yang baru.',
    lanjut: 'Lihat hasilnya',
  },
]

export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
