/** Isi Kapal Tujuh Gelombang. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'
import type { Bahan, Jenis } from '../hitung.ts'

// ---------------------------------------------------------------- 2. Ruang radio
/** Batang antena di rak, dalam meter. */
export const ANTENA = [
  { aksi: 'cm25', nama: '25 cm', p: 0.25 },
  { aksi: 'cm50', nama: '50 cm', p: 0.5 },
  { aksi: 'cm75', nama: '75 cm', p: 0.75 },
] as const
export const PASANG_ANTENA = [
  { aksi: 'cm75', f: 100, tugas: 'Siaran 100 MHz panjang gelombangnya 3 m. Pasang antena seperempatnya', judul: 'Antenanya pas', benar: 'Seperempat dari 3 m adalah 75 cm. Elektron di batang sepanjang itu bergoyang paling kuat.', keliru: { cm25: 'Batang ini hanya seperduabelas gelombangnya. Bagi 3 m dengan empat.', cm50: 'Batang ini seperenam gelombangnya. Bagi 3 m dengan empat.' } as Record<string, string> },
  { aksi: 'cm50', f: 150, tugas: 'Kapal lain memakai 150 MHz, jadi gelombangnya 2 m. Ganti antenanya', judul: 'Lebih pendek, tetap pas', benar: 'Frekuensinya naik, jadi gelombang dan antenanya memendek. Seperempat dari 2 m adalah 50 cm.', keliru: { cm25: 'Terlalu pendek. Batang ini cocok untuk gelombang 1 m.', cm75: 'Batang ini cocok untuk 3 m. Gelombang yang sekarang lebih pendek.' } as Record<string, string> },
] as const
/** Lebar pita radio dan siaran yang ada di sana, dalam MHz. */
export const TALA = { dari: 88, sampai: 108, awal: 89.5, musik: 94, sasaran: 100, dekat: 0.9 } as const
type Ombak = { f: number; bahan: Bahan }
export const UBAH_LAMBDA = [
  { aksi: 'pendek', dari: { f: 1, bahan: 'hampa' }, ke: { f: 2, bahan: 'hampa' }, tugas: 'Frekuensinya naik dari 100 ke 200 MHz. Panjang gelombangnya bagaimana?', judul: 'Benar, makin pendek', benar: 'Lajunya tetap, jadi frekuensi dua kali membuat gelombangnya setengah. Dari 3 m menjadi 1,5 m.', keliru: 'Lajunya tetap. Kalau getarannya lebih sering, jarak antara puncaknya harus menyesuaikan.' },
  { aksi: 'panjang', dari: { f: 3, bahan: 'hampa' }, ke: { f: 1, bahan: 'hampa' }, tugas: 'Siarannya pindah dari 300 ke 100 MHz. Panjang gelombangnya bagaimana?', judul: 'Benar, makin panjang', benar: 'Frekuensinya sepertiga, jadi gelombangnya tiga kali lebih panjang. Dari 1 m menjadi 3 m.', keliru: 'Frekuensinya turun. Ingat soal sebelumnya, lalu balik arahnya.' },
  { aksi: 'pendek', dari: { f: 2, bahan: 'hampa' }, ke: { f: 2, bahan: 'kaca' }, tugas: 'Gelombangnya masuk dari udara ke kaca. Panjang gelombangnya di kaca bagaimana?', judul: 'Benar, makin pendek', benar: 'Di dalam kaca lajunya turun, sedangkan frekuensinya tetap. Karena itu gelombangnya merapat.', keliru: 'Frekuensinya tidak berubah, tetapi lajunya turun di dalam kaca.' },
  { aksi: 'tetap', dari: { f: 2, bahan: 'hampa' }, ke: { f: 2, bahan: 'hampa' }, tugas: 'Daya pemancarnya ditambah, frekuensinya sama. Panjang gelombangnya bagaimana?', judul: 'Benar, tetap', benar: 'Yang bertambah adalah kuat medannya, jadi panahnya lebih panjang. Jarak antara puncaknya sama.', keliru: 'Daya hanya mengubah kuat medannya. Lihat apa yang terjadi pada laju dan frekuensinya.' },
  { aksi: 'tetap', dari: { f: 1, bahan: 'hampa' }, ke: { f: 1, bahan: 'hampa' }, tugas: 'Siaran 100 MHz sudah menempuh 50 km. Panjang gelombangnya bagaimana?', judul: 'Benar, tetap', benar: 'Gelombangnya melemah karena menyebar. Panjangnya tetap 3 m, sejauh apa pun ia merambat di udara.', keliru: 'Laju dan frekuensinya tidak berubah di jalan. Yang berkurang hanya kekuatannya.' },
] as const satisfies readonly (Soal & { dari: Ombak; ke: Ombak })[]

// ---------------------------------------------------------------- 3. Anjungan radar
export const SASARAN_RADAR = 3
/** Gema yang dihitung bersama Vira: waktunya dalam mikrosekon dan jaraknya dalam kilometer. */
export const GEMA = { us: 40, km: 6 } as const
export const JARAK_KM: Record<string, number> = { km3: 3, km6: 6, km9: 9 }
/** `us`: waktu di soal. `sekali`: baru sampai di sasaran, belum kembali. */
export const JARAK = [
  { aksi: 'km3', us: 20, sekali: false, tugas: 'Gema perahu nelayan kembali setelah 20 µs. Sejauh apa perahunya?', judul: 'Benar, 3 km', benar: 'Dalam 20 µs, pulsanya menempuh 6 km pergi dan pulang. Jaraknya setengahnya.', keliru: 'Cahaya menempuh 0,3 km tiap mikrosekon. Kalikan, lalu bagi dua.' },
  { aksi: 'km9', us: 60, sekali: false, tugas: 'Gema kapal barang kembali setelah 60 µs. Sejauh apa kapalnya?', judul: 'Benar, 9 km', benar: 'Waktunya tiga kali gema perahu tadi. Jaraknya juga tiga kali.', keliru: 'Bandingkan dengan gema 20 µs tadi. Waktunya menjadi berapa kali?' },
  { aksi: 'km9', us: 30, sekali: true, tugas: 'Pulsanya butuh 30 µs untuk sampai di karang. Sejauh apa karangnya?', judul: 'Benar, 9 km', benar: 'Waktu ini baru untuk sekali jalan, jadi tidak dibagi dua. Gemanya baru kembali setelah 60 µs.', keliru: 'Baca lagi soalnya. Pulsanya baru sampai, belum kembali.' },
  { aksi: 'km6', us: 40, sekali: false, tugas: 'Gema mercusuar kembali setelah 40 µs. Sejauh apa mercusuarnya?', judul: 'Benar, 6 km', benar: 'Pulsanya menempuh 12 km pergi dan pulang. Setengahnya adalah jarak ke Pulau Lentera.', keliru: 'Hitung 0,3 km dikali 40, lalu bagi dua.' },
  { aksi: 'km3', us: 10, sekali: true, tugas: 'Pulsanya butuh 10 µs untuk sampai di pelampung. Sejauh apa pelampungnya?', judul: 'Benar, 3 km', benar: 'Sekali jalan, jadi cukup 0,3 km dikali 10. Tidak ada yang perlu dibagi dua.', keliru: 'Pulsanya baru sampai di sana. Hitung perjalanan sekali jalan.' },
] as const satisfies readonly (Soal & { us: number; sekali: boolean })[]
export const BAHAN_OVEN = [
  { aksi: 'kaca', nama: 'Kaca', pendek: 'Kaca' },
  { aksi: 'jaring', nama: 'Jaring logam', pendek: 'Jaring' },
  { aksi: 'pelat', nama: 'Pelat logam', pendek: 'Pelat' },
] as const
export const PASANG_OVEN = [
  { aksi: 'jaring', tugas: 'Isinya harus terlihat, tetapi gelombang mikronya tidak boleh keluar. Pasang bahan pintunya', judul: 'Terlihat, tetap tertahan', benar: 'Lubangnya sekitar 1 mm, jauh lebih kecil daripada gelombang mikro 12 cm. Cahaya sangat pendek, jadi bisa lewat.', keliru: { kaca: 'Cahaya bisa lewat, tetapi gelombang mikronya ikut keluar.', pelat: 'Gelombang mikronya tertahan, tetapi kamu tidak bisa melihat supnya.' } as Record<string, string> },
  { aksi: 'kaca', tugas: 'Supnya butuh mangkuk yang ditembus gelombang mikro. Pilih bahannya', judul: 'Supnya hangat', benar: 'Gelombang mikro menembus kaca, lalu diserap air di dalam sup. Mangkuknya sendiri hampir tidak dipanaskan.', keliru: { jaring: 'Supnya bocor, dan logam memantulkan gelombang mikro.', pelat: 'Logam memantulkan gelombang mikro, jadi supnya tetap dingin. Tepinya juga bisa memercikkan api.' } as Record<string, string> },
] as const

// ---------------------------------------------------------------- 4. Dek pengamat
export const ORANG = 3
export const LAMPU = [
  { aksi: 'merah', nama: 'Merah', warna: '#ff4a3d' },
  { aksi: 'hijau', nama: 'Hijau', warna: '#2fd05a' },
  { aksi: 'biru', nama: 'Biru', warna: '#3a6bff' },
] as const
export const PASANG_LAMPU = [
  { aksi: 'hijau', tugas: 'Layarnya merah. Tambahkan satu lampu supaya warnanya kuning', judul: 'Merah dan hijau, kuning', benar: 'Matamu punya tiga jenis sel kerucut. Kalau sel merah dan hijau terangsang bersama, otakmu melihat kuning.', keliru: { merah: 'Merah ditambah merah hanya menjadi merah yang lebih terang.', biru: 'Merah dan biru menghasilkan magenta. Coba lampu yang lain.' } as Record<string, string> },
  { aksi: 'biru', tugas: 'Kuning berarti tunggu. Tambahkan satu lampu supaya putih, tanda merapat', judul: 'Ketiganya, putih', benar: 'Merah, hijau, dan biru bersama-sama terlihat putih. Layar ponselmu membuat semua warnanya dari tiga cahaya ini.', keliru: { merah: 'Lampu merah sudah menyala. Hasilnya malah menjadi jingga.', hijau: 'Lampu hijau sudah menyala. Hasilnya kuning kehijauan.' } as Record<string, string> },
] as const
/** Sudut kacamata yang menahan pantulan dari air, dan selisih yang masih diterima. */
export const SILAU = { sasaran: 90, dekat: 13 } as const
export const LOLOS: Record<string, number> = { penuh: 1, setengah: 0.5, seperempat: 0.25, gelap: 0 }
export const MALUS = [
  { aksi: 'gelap', sudut: 90, tugas: 'Filter kedua tegak lurus dengan filter pertama. Berapa cahaya yang lolos?', judul: 'Benar, gelap', benar: 'Medan yang tersisa tidak punya bagian yang searah filter kedua. Kosinus 90° memang nol.', keliru: 'Ini sama dengan kacamatamu saat silaunya hilang.' },
  { aksi: 'setengah', sudut: 45, tugas: 'Filter kedua diputar 45°. Berapa cahaya yang lolos?', judul: 'Benar, setengah', benar: 'Kosinus 45° sekitar 0,71. Kalau dikuadratkan, hasilnya setengah.', keliru: 'Kuadratkan kosinus 45°, yaitu sekitar 0,71 dikali 0,71.' },
  { aksi: 'seperempat', sudut: 60, tugas: 'Filter kedua diputar 60°. Berapa cahaya yang lolos?', judul: 'Benar, seperempat', benar: 'Kosinus 60° adalah setengah. Kuadratnya seperempat.', keliru: 'Kosinus 60° memang setengah, tetapi intensitas memakai kuadratnya.' },
  { aksi: 'penuh', sudut: 0, tugas: 'Sumbu kedua filter sejajar. Berapa cahaya yang lolos?', judul: 'Benar, penuh', benar: 'Arah getarnya sudah cocok dengan filter kedua. Pada filter ideal, tidak ada lagi yang ditahan.', keliru: 'Cahayanya sudah searah dengan filter pertama. Apakah filter kedua punya alasan menahannya?' },
  { aksi: 'penuh', sudut: 180, tugas: 'Filter kedua diputar 180°. Berapa cahaya yang lolos?', judul: 'Benar, penuh', benar: 'Setengah putaran membuat sumbunya sejajar lagi. Garisnya sama, hanya ujungnya bertukar.', keliru: 'Bayangkan garis di filternya setelah setengah putaran. Garisnya mengarah ke mana?' },
] as const satisfies readonly (Soal & { sudut: number })[]

// ---------------------------------------------------------------- 5. Klinik kapal
export const PELINDUNG = [
  { aksi: 'kaca', nama: 'Kaca jendela', pendek: 'Kaca' },
  { aksi: 'baju', nama: 'Baju lengan panjang', pendek: 'Baju' },
  { aksi: 'timbal', nama: 'Lapisan timbal', pendek: 'Timbal' },
] as const
export const PASANG_PELINDUNG = [
  { aksi: 'timbal', dari: 'sinarx', tugas: 'Sinar-X dipakai memotret setiap hari. Beri petugasnya pelindung yang tepat', judul: 'Sinar-X tertahan', benar: 'Atom timbal punya banyak elektron, jadi mudah menyerap sinar-X. Dinding ruang rontgen juga sering dilapisi timbal.', keliru: { kaca: 'Sinar-X menembus kaca jendela biasa dengan mudah.', baju: 'Sinar-X menembus kain hampir tanpa hambatan.' } as Record<string, string> },
  { aksi: 'baju', dari: 'ultraviolet', tugas: 'Awak dek bekerja di bawah matahari siang. Beri pelindung yang bisa dipakai', judul: 'Kulitnya terlindung', benar: 'Kain yang rapat menyerap hampir semua ultraviolet. Tambahkan topi lebar dan tabir surya untuk kulit yang terbuka.', keliru: { kaca: 'UV-A masih menembus kaca jendela, dan kaca tidak bisa dibawa bekerja.', timbal: 'Timbal menahan ultraviolet, tetapi terlalu berat untuk dipakai seharian.' } as Record<string, string> },
] as const satisfies readonly { aksi: string; dari: Jenis; tugas: string; judul: string; benar: string; keliru: Record<string, string> }[]
export const MENGION = [
  { aksi: 'ya', jenis: 'sinarx', tugas: 'Sinar-X yang sangat redup. Bisa mengion atau tidak?', judul: 'Benar, bisa mengion', benar: 'Yang menentukan adalah energi tiap fotonnya, bukan banyaknya. Satu foton sinar-X sudah cukup melepas elektron.', keliru: 'Redup berarti fotonnya sedikit. Energi tiap fotonnya tetap besar.' },
  { aksi: 'tidak', jenis: 'mikro', tugas: 'Sinyal ponsel yang sangat kuat. Bisa mengion atau tidak?', judul: 'Benar, tidak mengion', benar: 'Kuat berarti fotonnya banyak. Energi satu fotonnya kira-kira sejuta kali terlalu kecil untuk melepas elektron.', keliru: 'Sinyal ponsel termasuk gelombang mikro. Lihat energi satu fotonnya, bukan kekuatannya.' },
  { aksi: 'ya', jenis: 'gamma', tugas: 'Sinar dari inti atom yang radioaktif. Bisa mengion atau tidak?', judul: 'Benar, bisa mengion', benar: 'Itulah sinar gamma, dengan energi foton terbesar di spektrum. Karena itu sumbernya disimpan di wadah tebal.', keliru: 'Sinar dari inti atom adalah sinar gamma. Letaknya di ujung spektrum yang mana?' },
  { aksi: 'tidak', jenis: 'inframerah', tugas: 'Panas dari api unggun. Bisa mengion atau tidak?', judul: 'Benar, tidak mengion', benar: 'Api unggun terutama memancarkan inframerah. Kamu bisa terbakar karena panasnya, tetapi atom kulitmu tidak terion.', keliru: 'Api memang bisa membakar. Namun yang ditanyakan adalah melepas elektron dari atom.' },
  { aksi: 'tidak', jenis: 'tampak', tugas: 'Lampu sorot panggung yang menyilaukan. Bisa mengion atau tidak?', judul: 'Benar, tidak mengion', benar: 'Foton cahaya tampak hanya sekitar 2 sampai 3 elektronvolt. Melepas elektron butuh kira-kira 10.', keliru: 'Terang berarti fotonnya banyak. Bandingkan energi satu fotonnya dengan 10 elektronvolt.' },
] as const satisfies readonly (Soal & { jenis: Jenis })[]

// ---------------------------------------------------------------- 6. Mercusuar
/** Jarak petugas dari sumber gamma, dalam meter. */
export const MUNDUR = { dekat: 1, jauh: 4 } as const
/** Gelombang yang hilang dari deretan spektrum di dinding mercusuar. */
export const HILANG = ['mikro', 'inframerah', 'ultraviolet', 'sinarx'] as const satisfies readonly Jenis[]
export const PUTAR_LENSA = 2
export const PILIH = [
  { aksi: 'radio', tugas: 'Mengirim kabar ke kota di balik cakrawala. Pakai gelombang apa?', judul: 'Benar, radio', benar: 'Radio berfrekuensi rendah bisa mengikuti lengkung Bumi atau dipantulkan ionosfer. Kapal sudah memakainya lebih dari seratus tahun.', keliru: 'Kotanya jauh dan tidak terlihat dari sini. Pakai gelombang yang paling panjang.' },
  { aksi: 'sinarx', tugas: 'Memeriksa tulang tangan yang terjepit pintu. Pakai gelombang apa?', judul: 'Benar, sinar-X', benar: 'Sinar-X menembus daging dan banyak yang tertahan di tulang. Itulah yang kamu lakukan di klinik.', keliru: 'Gelombangnya harus menembus daging, tetapi tertahan di tulang.' },
  { aksi: 'sinarx', tugas: 'Melihat isi koper di pelabuhan tanpa membukanya. Pakai gelombang apa?', judul: 'Benar, sinar-X', benar: 'Kain ditembus dengan mudah, sedangkan logam menahannya. Bedanya terlihat di layar petugas.', keliru: 'Isinya tersembunyi di balik kain dan plastik. Cari gelombang yang menembusnya.' },
  { aksi: 'ultraviolet', tugas: 'Membunuh kuman di tangki air minum. Pakai gelombang apa?', judul: 'Benar, ultraviolet', benar: 'Ultraviolet merusak DNA kuman. Tangkinya ditutup supaya sinarnya tidak mengenai orang.', keliru: 'Kuman tidak bisa berkembang biak kalau DNA-nya rusak. Ingat tangki di klinik.' },
  { aksi: 'inframerah', tugas: 'Mencari orang hanyut di malam gelap. Pakai gelombang apa?', judul: 'Benar, inframerah', benar: 'Tubuh yang hangat memancarkan inframerah lebih kuat daripada laut di sekitarnya. Kamera panas tidak butuh lampu.', keliru: 'Tubuh manusia memancarkan sendiri gelombang ini. Ingat kamera di dek pengamat.' },
] as const satisfies readonly (Soal & { aksi: Jenis })[]

/** Menilai benda yang dipilih dari sebuah rak. */
const nilaiRak = (daftar: readonly { aksi: string; judul: string; benar: string; keliru: Record<string, string> }[]) => (aksi: string, n: number) => {
  const x = daftar[n]
  if (aksi === x.aksi) return { benar: true, judul: x.judul, teks: x.benar }
  return aksi in x.keliru ? { benar: false, teks: x.keliru[aksi] } : null
}

export const RUANG: RuangMain[] = [
  {
    id: 'gelombang',
    nama: 'Di atas laut',
    fase: 'Bentuk gelombang',
    latar: '--latar-molekul',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Ikuti panggilan Pulau Lentera sampai ke kapalmu',
    temuan: [
      { id: 'muatan', nama: 'Muatan yang bergetar', isi: 'Elektron di menara desa didorong naik turun jutaan kali tiap detik. Karena terus dipercepat, elektronnya memancarkan gelombang.' },
      { id: 'listrik', nama: 'Medan listrik', isi: 'Panah merah yang menunjuk ke atas, lalu ke bawah, berganti-ganti. Medan inilah yang nanti mendorong elektron di antenamu.' },
      { id: 'magnet', nama: 'Medan magnet', isi: 'Panah biru yang menunjuk ke samping, tegak lurus dengan panah merah. Puncaknya selalu tiba bersamaan dengan puncak medan listrik.' },
      { id: 'arah', nama: 'Arah rambat', isi: 'Seluruh gelombang melaju ke arah kapalmu, sekitar 300.000 km tiap detik. Tidak ada air atau udara yang ikut pindah.' },
      { id: 'lambda', nama: 'Panjang gelombang', isi: 'Jarak dari satu puncak ke puncak berikutnya. Untuk siaran desa ini, jaraknya 3 meter.' },
      { id: 'penerima', nama: 'Antena kapal', isi: 'Elektron di batang logam ini ikut bergoyang saat gelombangnya lewat. Goyangan kecil itu diubah radio menjadi suara.' },
    ],
    tanya: [
      { soal: 'Tunjukkan medan yang selalu tegak lurus dengan medan listrik', jawab: 'magnet', alasan: 'Medan listrik, medan magnet, dan arah rambat saling tegak lurus. Karena itu gelombang ini disebut gelombang transversal.' },
      { soal: 'Desa menaikkan frekuensinya. Tunjukkan yang menjadi lebih pendek', jawab: 'lambda', alasan: 'Lajunya tetap, jadi getaran yang lebih sering membuat puncaknya lebih rapat. Sebentar lagi kamu mengubahnya sendiri.' },
      { soal: 'Tunjukkan tempat elektron baru bergoyang setelah gelombangnya tiba', jawab: 'penerima', alasan: 'Di menara desa, elektron membuat gelombang. Di kapalmu, gelombang menggoyang elektron.' },
    ],
    tutup: 'Ada panggilan lemah dari Pulau Lentera yang gelap. Ayo ke ruang radio dan jawab mereka.',
    lanjut: 'Ke ruang radio',
  },
  {
    id: 'radio',
    nama: 'Ruang radio',
    fase: 'Gelombang radio',
    latar: '--latar-medan',
    guna: { kepal: 'makin pendek', cubit: 'memasang antena', tunjuk: 'memutar siaran', telapak: 'makin panjang', dua: 'tetap', jempol: 'lanjut' },
    coba: {
      kepal: { guna: 'menggetarkan muatan', cara: 'Kepalkan tangan pada elektronnya, lalu goyangkan naik dan turun.', lalu: 'Sekarang goyangkan naik dan turun.', ayun: 'naik' },
      cubit: { cara: 'Cubit batang antena, geser ke dudukan di atap, lalu buka jarimu.', lalu: 'Geser ke dudukan di atap, lalu buka jarimu.' },
      tunjuk: { cara: 'Angkat telunjukmu pada jarumnya, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memasang antena', cara: 'Seret batang antena ini ke dudukan di atap.' } },
    misi: 'Hubungi pulau yang terputus dari dunia luar',
    langkah: [
      {
        id: 'goyang',
        teks: 'Goyangkan elektron sampai penerimanya ikut bergoyang',
        fase: 'Memancar',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada elektronnya, lalu goyangkan naik dan turun.', lain: 'Seret elektronnya naik dan turun berulang kali.' },
        hasil: { judul: 'Penerimanya ikut bergoyang', teks: 'Tidak ada kabel di antara keduanya. Lekukan medan yang kamu buat merambat sendiri ke sana.' },
      },
      {
        id: 'antena',
        teks: 'Pasang antena yang panjangnya pas',
        fase: 'Panjang antena',
        kali: PASANG_ANTENA.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu antena dari rak',
        ke: 'dudukan di atap',
        tugas: (n) => PASANG_ANTENA[n].tugas,
        nilai: nilaiRak(PASANG_ANTENA),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di dudukan antena di atap ruang radio.' } },
      },
      {
        id: 'tala',
        teks: 'Cari siaran Pulau Lentera di 100 MHz',
        fase: 'Menala',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Tunjuk jarumnya, geser ke 100 MHz, lalu tahan.', lain: 'Seret jarumnya ke 100 MHz, lalu diamkan.' },
        hasil: { judul: 'Pulau Lentera menjawab', teks: 'Mercusuarnya padam dan beberapa warga terluka. Radiomu hanya menguatkan 100 MHz, jadi siaran lain tidak ikut terdengar.' },
        lain: { musik: { nada: 'info', teks: 'Ini siaran musik di 94 MHz. Geser lagi ke frekuensi yang lebih tinggi.' } },
      },
      {
        id: 'lambda',
        teks: 'Ramalkan panjang gelombangnya',
        fase: 'Panjang, pendek, atau tetap',
        isyarat: 'telapak',
        cara: { tangan: 'Telapak makin panjang, kepal makin pendek, dua jari tetap.', lain: 'Pilih makin panjang, makin pendek, atau tetap.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'panjang', teks: 'Makin panjang' },
          { isyarat: 'kepal', aksi: 'pendek', teks: 'Makin pendek' },
          { isyarat: 'dua', aksi: 'tetap', teks: 'Tetap' },
        ],
        ...jawabSoal(UBAH_LAMBDA, ['panjang', 'pendek', 'tetap']),
      },
    ],
    akhir: {
      soal: 'Radio kapal lain memakai 150 MHz. Berapa panjang gelombangnya?',
      jawab: '2 m',
      alasan: 'Bagi laju cahaya, 300 juta meter tiap sekon, dengan 150 juta getaran tiap sekon. Hasilnya 2 meter.',
      pilihan: [
        { teks: '2 m' },
        { teks: '4,5 m', keliru: 'Frekuensi yang lebih tinggi membuat gelombangnya lebih pendek dari 3 m.' },
        { teks: '0,5 m', keliru: 'Pembagiannya terbalik. Bagi 300 dengan 150.' },
      ],
    },
    tutup: 'Kita harus berlayar ke sana, tetapi kabutnya tebal sekali. Mata tidak cukup, jadi pakai radar.',
    lanjut: 'Ke anjungan radar',
  },
  {
    id: 'radar',
    nama: 'Anjungan radar',
    fase: 'Gelombang mikro',
    latar: '--latar-sel',
    guna: { telapak: '9 km', tunjuk: '3 km', dua: '6 km', cubit: 'memasang bahan', jempol: 'lanjut' },
    coba: {
      telapak: { guna: 'memutar radar', cara: 'Buka telapakmu, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      tunjuk: { guna: 'mengirim pulsa' },
      cubit: { cara: 'Cubit bahannya, geser ke pintu oven, lalu buka jarimu.', lalu: 'Geser ke pintu oven, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'mengirim pulsa', cara: 'Tahan di mana saja sampai gemanya kembali.', peraga: 'tunjuk' },
      seret: { guna: 'memasang bahan', cara: 'Seret bahan ini ke pintu oven.' },
    },
    misi: 'Antar kapal menembus kabut dan hangatkan penumpangnya',
    langkah: [
      {
        id: 'sapu',
        teks: 'Sapu kabutnya sampai tiga benda terlihat',
        fase: 'Mencari di balik kabut',
        kali: SASARAN_RADAR,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu, lalu geser pelan untuk memutar radarnya.', lain: 'Seret ke kiri dan kanan untuk memutar radarnya.' },
        sisa: (n) => (n === 2 ? 'Itu perahu nelayan. Masih ada dua benda lagi di balik kabut.' : 'Benda yang ini tidak bergerak, jadi pasti karang. Tinggal satu lagi.'),
        hasil: { judul: 'Mercusuarnya ketemu', teks: 'Butiran kabut jauh lebih kecil daripada gelombang radar. Karena itu gelombangnya lewat, sedangkan cahaya tersebar ke mana-mana.' },
      },
      {
        id: 'gema',
        teks: 'Kirim pulsa ke mercusuar',
        fase: 'Mengukur jarak',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'tunjuk',
        lama: 4,
        cara: { tangan: 'Tunjuk ke depan, lalu tahan sampai gemanya kembali.', lain: 'Tahan di mana saja sampai gemanya kembali.' },
        hasil: { judul: 'Pergi dan pulang 40 µs', teks: 'Dalam 40 µs, pulsanya menempuh 12 km. Itu jarak pergi dan pulang, jadi mercusuarnya sejauh 6 km.' },
      },
      {
        id: 'jarak',
        teks: 'Hitung jarak tiap benda',
        fase: 'Waktu menjadi jarak',
        isyarat: 'dua',
        cara: { tangan: 'Satu jari 3 km, dua jari 6 km, telapak 9 km.', lain: 'Pilih jaraknya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'km3', teks: '3 km' },
          { isyarat: 'dua', aksi: 'km6', teks: '6 km' },
          { isyarat: 'telapak', aksi: 'km9', teks: '9 km' },
        ],
        ...jawabSoal(JARAK, ['km3', 'km6', 'km9']),
      },
      {
        id: 'oven',
        teks: 'Siapkan oven di dapur kapal',
        fase: 'Gelombang mikro di dapur',
        kali: PASANG_OVEN.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu bahan dari rak',
        ke: 'tempat yang bertanda',
        tugas: (n) => PASANG_OVEN[n].tugas,
        nilai: nilaiRak(PASANG_OVEN),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat yang bertanda di ovennya.' } },
      },
    ],
    akhir: {
      soal: 'Kenapa radar bisa menembus kabut, sedangkan lampu sorot tidak?',
      jawab: 'Gelombangnya jauh lebih panjang daripada butiran kabut',
      alasan: 'Butiran kabut berukuran beberapa mikrometer, sedangkan gelombang radar beberapa sentimeter. Gelombang sepanjang itu hampir tidak terganggu.',
      pilihan: [
        { teks: 'Radar merambat lebih cepat daripada cahaya', keliru: 'Keduanya gelombang elektromagnetik, jadi lajunya sama.' },
        { teks: 'Gelombangnya jauh lebih panjang daripada butiran kabut' },
        { teks: 'Radar lebih terang daripada lampu sorot', keliru: 'Lampu yang lebih terang malah membuat kabutnya lebih silau. Bandingkan ukuran gelombangnya.' },
      ],
    },
    tutup: 'Jalannya sudah jelas, dan supnya hangat. Hari mulai gelap, jadi kita naik ke dek pengamat.',
    lanjut: 'Ke dek pengamat',
  },
  {
    id: 'dek',
    nama: 'Dek pengamat',
    fase: 'Inframerah dan cahaya',
    latar: '--latar-kota',
    guna: { tunjuk: 'seperempat', cubit: 'memasang lampu', kepal: 'gelap', telapak: 'penuh', dua: 'setengah', jempol: 'lanjut' },
    coba: {
      tunjuk: { guna: 'menggeser kamera panas', cara: 'Angkat telunjukmu, lalu geser kameranya ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      cubit: { cara: 'Cubit satu lampu, geser ke dudukan kosong, lalu buka jarimu.', lalu: 'Geser ke dudukan kosong, lalu buka jarimu.' },
      kepal: { guna: 'memutar filter', cara: 'Kepalkan tangan pada filternya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memasang lampu', cara: 'Seret lampu ini ke dudukan yang kosong.' } },
    misi: 'Temukan warga yang hanyut dan hindari karangnya',
    langkah: [
      {
        id: 'cari',
        teks: 'Temukan tiga orang dengan kamera panas',
        fase: 'Melihat panas',
        kali: ORANG,
        jenis: 'gerak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Tunjuk, lalu geser kameranya. Berhenti sebentar di tempat yang terang.', lain: 'Seret kameranya, lalu berhenti sebentar di tempat yang terang.' },
        sisa: (n) => (n === 2 ? 'Satu orang ketemu di atas perahu. Tinggal dua orang lagi.' : 'Dua orang sudah aman. Tinggal satu orang lagi.'),
        hasil: { judul: 'Semuanya ketemu', teks: 'Tubuh yang hangat terus memancarkan inframerah, juga dalam gelap. Kamera panas mengubahnya menjadi gambar yang bisa kamu lihat.' },
        lain: { kambing: { nada: 'info', teks: 'Itu kambing di atas rakit. Tubuhnya juga hangat, tetapi yang kita cari manusia.' } },
      },
      {
        id: 'warna',
        teks: 'Beri isyarat dengan warna cahaya',
        fase: 'Mencampur cahaya',
        kali: PASANG_LAMPU.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu lampu',
        ke: 'dudukan kosong',
        tugas: (n) => PASANG_LAMPU[n].tugas,
        nilai: nilaiRak(PASANG_LAMPU),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di dudukan lampu yang kosong.' } },
      },
      {
        id: 'silau',
        teks: 'Putar kacamatanya sampai karangnya terlihat',
        fase: 'Menahan silau',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada filternya, putar sampai silaunya hilang, lalu tahan.', lain: 'Seret filternya memutar sampai silaunya hilang, lalu diamkan.' },
        hasil: { judul: 'Karangnya terlihat', teks: 'Cahaya yang dipantulkan air kebanyakan bergetar mendatar. Filter dengan sumbu tegak menahannya, jadi yang tersisa cahaya dari dalam air.' },
      },
      {
        id: 'malus',
        teks: 'Ramalkan cahaya yang lolos',
        fase: 'Dua filter',
        isyarat: 'telapak',
        cara: { tangan: 'Telapak penuh, dua jari setengah, satu jari seperempat, kepal gelap.', lain: 'Pilih banyaknya cahaya yang lolos dari filter kedua.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'penuh', teks: 'Penuh' },
          { isyarat: 'dua', aksi: 'setengah', teks: 'Setengah' },
          { isyarat: 'tunjuk', aksi: 'seperempat', teks: 'Seperempat' },
          { isyarat: 'kepal', aksi: 'gelap', teks: 'Gelap' },
        ],
        ...jawabSoal(MALUS, ['penuh', 'setengah', 'seperempat', 'gelap']),
      },
    ],
    akhir: {
      soal: 'Kamera panas bekerja di ruang gelap total. Dari mana cahayanya?',
      jawab: 'Dari inframerah yang dipancarkan tubuh itu sendiri',
      alasan: 'Semua benda memancarkan gelombang elektromagnetik sesuai suhunya. Pada suhu tubuh, pancarannya terutama inframerah.',
      pilihan: [
        { teks: 'Dari lampu inframerah di dalam kamera', keliru: 'Kamera malam ada yang memakai lampu seperti itu, tetapi kamera panas tidak. Ingat yang terang tadi: tubuh yang hangat.' },
        { teks: 'Dari cahaya bulan yang dikuatkan', keliru: 'Di ruang gelap total tidak ada cahaya bulan. Tubuhnya tetap terlihat.' },
        { teks: 'Dari inframerah yang dipancarkan tubuh itu sendiri' },
      ],
    },
    tutup: 'Tiga orang sudah naik ke kapal. Satu di antaranya terluka, jadi bawa ke klinik.',
    lanjut: 'Ke klinik kapal',
  },
  {
    id: 'klinik',
    nama: 'Klinik kapal',
    fase: 'Ultraviolet dan sinar-X',
    latar: '--latar-sel',
    guna: { telapak: 'tidak mengion', cubit: 'memberi pelindung', kepal: 'menggeser tabung', dua: 'memotret', tunjuk: 'mengion', jempol: 'lanjut' },
    coba: {
      telapak: { guna: 'menyalakan lampu UV' },
      cubit: { cara: 'Cubit pelindungnya, geser ke depan petugas, lalu buka jarimu.', lalu: 'Geser ke depan petugas, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada tabung sinar-X, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'memotret', cara: 'Tahan di mana saja sampai fotonya jadi.', peraga: 'dua' },
      seret: { guna: 'memberi pelindung', cara: 'Seret pelindung ini ke depan petugas.' },
    },
    misi: 'Rawat yang terluka tanpa membahayakan siapa pun',
    langkah: [
      {
        id: 'uv',
        teks: 'Nyalakan lampu UV di tangki air',
        fase: 'Membunuh kuman',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 3.4,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai kumannya berhenti bergerak.', lain: 'Tahan di mana saja sampai kumannya berhenti bergerak.' },
        hasil: { judul: 'Airnya aman dipakai', teks: 'Ultraviolet merusak DNA kuman, jadi kumannya tidak bisa berkembang biak. Tangkinya tertutup supaya sinarnya tidak mengenai mata dan kulitmu.' },
      },
      {
        id: 'pelindung',
        teks: 'Pilih pelindung untuk tiap petugas',
        fase: 'Pelindung yang tepat',
        kali: PASANG_PELINDUNG.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu pelindung',
        ke: 'depan petugas',
        tugas: (n) => PASANG_PELINDUNG[n].tugas,
        nilai: nilaiRak(PASANG_PELINDUNG),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di antara sumber sinar dan petugasnya.' } },
      },
      {
        id: 'arah',
        teks: 'Geser tabungnya tepat di atas lengan',
        fase: 'Mengarahkan sinar',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada tabungnya, geser ke atas lengan, lalu tahan.', lain: 'Seret tabungnya ke atas lengan, lalu diamkan.' },
        hasil: { judul: 'Tepat di lengannya', teks: 'Bidang sinarnya hanya selebar bagian yang diperiksa. Bagian tubuh lain tidak perlu ikut terkena.' },
      },
      {
        id: 'foto',
        teks: 'Ambil foto rontgennya',
        fase: 'Melihat tulang',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 3,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai fotonya jadi.', lain: 'Tahan di mana saja sampai fotonya jadi.' },
        hasil: { judul: 'Tulangnya retak', teks: 'Tulang menahan lebih banyak sinar-X, jadi tampak putih di foto. Garis gelap yang memotongnya adalah retakan.' },
      },
      {
        id: 'ion',
        teks: 'Pisahkan yang mengion dan yang tidak',
        fase: 'Mengion atau tidak',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari bisa mengion, telapak tidak mengion.', lain: 'Pilih bisa mengion atau tidak.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'ya', teks: 'Bisa mengion' },
          { isyarat: 'telapak', aksi: 'tidak', teks: 'Tidak mengion' },
        ],
        ...jawabSoal(MENGION, ['ya', 'tidak']),
      },
    ],
    akhir: {
      soal: 'Lampu merah dibuat seribu kali lebih terang. Bisakah cahayanya mengion?',
      jawab: 'Tidak, energi tiap fotonnya tetap sama',
      alasan: 'Lebih terang berarti lebih banyak foton, bukan foton yang lebih kuat. Untuk mengion, frekuensinya yang harus naik.',
      pilihan: [
        { teks: 'Bisa, energinya seribu kali lebih besar', keliru: 'Energi seluruhnya memang bertambah. Namun satu elektron hampir selalu hanya menyerap satu foton.' },
        { teks: 'Tidak, energi tiap fotonnya tetap sama' },
        { teks: 'Bisa, asalkan disinari cukup lama', keliru: 'Menunggu lebih lama hanya menambah jumlah fotonnya. Tiap fotonnya tetap terlalu lemah.' },
      ],
    },
    tutup: 'Lengannya sudah dibidai, dan kapal merapat di Pulau Lentera. Tinggal satu tugas: menyalakan mercusuarnya.',
    lanjut: 'Ke mercusuar',
  },
  {
    id: 'suar',
    nama: 'Mercusuar Lentera',
    fase: 'Seluruh spektrum',
    latar: '--latar-molekul',
    guna: { telapak: 'ultraviolet', dua: 'inframerah', cubit: 'memasang gelombang', kepal: 'sinar-X', tunjuk: 'radio', jempol: 'lanjut' },
    coba: {
      telapak: { guna: 'menjauhkan petugas', cara: 'Buka telapakmu pada petugasnya, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
      dua: { guna: 'memotret baja' },
      cubit: { cara: 'Cubit kepingnya, geser ke tempat kosong, lalu buka jarimu.', lalu: 'Geser ke tempat kosong, lalu buka jarimu.' },
      kepal: { guna: 'memutar lensa', cara: 'Kepalkan tangan pada engkolnya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'memotret baja', cara: 'Tahan di mana saja sampai fotonya jadi.', peraga: 'dua' },
      seret: { guna: 'memasang gelombang', cara: 'Seret keping ini ke tempat yang kosong.' },
    },
    misi: 'Nyalakan lagi mercusuar yang padam',
    langkah: [
      {
        id: 'mundur',
        teks: 'Jauhkan petugas sampai 4 m dari sumber gamma',
        fase: 'Jarak aman',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'telapak',
        cara: { tangan: 'Buka telapakmu pada petugasnya, lalu geser menjauh sampai 4 m.', lain: 'Seret petugasnya menjauh sampai 4 m.' },
        hasil: { judul: 'Tinggal seperenambelas', teks: 'Jaraknya empat kali, jadi dosisnya dibagi empat kuadrat. Menjauh adalah pelindung yang paling murah.' },
      },
      {
        id: 'gamma',
        teks: 'Potret tiang bajanya dengan sinar gamma',
        fase: 'Mencari retakan',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 3.2,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai fotonya jadi.', lain: 'Tahan di mana saja sampai fotonya jadi.' },
        hasil: { judul: 'Retakannya ketemu', teks: 'Di tempat yang retak, bajanya lebih tipis dan lebih banyak sinar gamma yang lewat. Garis gelap di film menunjukkan letaknya.' },
      },
      {
        id: 'susun',
        teks: 'Lengkapi urutan spektrumnya',
        fase: 'Panjang ke pendek',
        kali: HILANG.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu keping',
        ke: 'tempatnya di urutan',
        tugas: (n) => (n ? `Lanjutkan sampai lengkap, tinggal ${HILANG.length - n} keping` : 'Pasang empat gelombang yang hilang, dari yang terpanjang ke terpendek'),
        sisa: (n) => `Tepat di tempatnya. Tinggal ${n} keping lagi.`,
        hasil: { judul: 'Listriknya kembali', teks: 'Dari radio sampai gamma, gelombangnya makin pendek dan energi fotonnya makin besar. Lajunya di ruang hampa tetap sama.' },
        lain: {
          tukar: { nada: 'info', teks: 'Belum di tempatnya. Lihat kerapatan gelombang di kepingnya, lalu bandingkan dengan tetangganya.' },
          luar: { nada: 'info', teks: 'Lepaskan tepat di salah satu tempat yang kosong.' },
        },
      },
      {
        id: 'lensa',
        teks: 'Putar lensa mercusuarnya',
        fase: 'Cahaya untuk semua',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada engkolnya, lalu putar searah jarum jam.', lain: 'Seret gagang engkolnya memutar searah jarum jam.' },
        hasil: { judul: 'Mercusuarnya menyala', teks: 'Lensanya mengumpulkan cahaya menjadi berkas yang hampir sejajar. Karena tidak cepat menyebar, cahayanya terlihat dari jauh.' },
      },
      {
        id: 'pilih',
        teks: 'Pilih gelombang untuk tiap tugas',
        fase: 'Tugas tiap gelombang',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari radio, dua jari inframerah, telapak ultraviolet, kepal sinar-X.', lain: 'Pilih gelombang yang cocok.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'radio', teks: 'Radio' },
          { isyarat: 'dua', aksi: 'inframerah', teks: 'Inframerah' },
          { isyarat: 'telapak', aksi: 'ultraviolet', teks: 'Ultraviolet' },
          { isyarat: 'kepal', aksi: 'sinarx', teks: 'Sinar-X' },
        ],
        ...jawabSoal(PILIH, ['radio', 'inframerah', 'ultraviolet', 'sinarx']),
      },
    ],
    akhir: {
      soal: 'Gelombang radio, cahaya, dan sinar gamma berangkat bersamaan di ruang hampa. Mana yang tiba duluan?',
      jawab: 'Ketiganya tiba bersamaan',
      alasan: 'Di ruang hampa, semua gelombang elektromagnetik melaju sekitar 300.000 km tiap detik. Yang berbeda hanya panjang gelombang dan energinya.',
      pilihan: [
        { teks: 'Sinar gamma, karena energinya paling besar', keliru: 'Energi besar berarti frekuensinya tinggi. Lajunya tidak ikut bertambah.' },
        { teks: 'Gelombang radio, karena paling panjang', keliru: 'Gelombang yang panjang punya frekuensi yang rendah. Hasil kalinya sama untuk semuanya.' },
        { teks: 'Ketiganya tiba bersamaan' },
      ],
    },
    tutup: 'Cahaya Pulau Lentera terlihat lagi dari laut. Kamu resmi menjadi juru gelombang.',
    lanjut: 'Lihat hasilnya',
  },
]

export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
