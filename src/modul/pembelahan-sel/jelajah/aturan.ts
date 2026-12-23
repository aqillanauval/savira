/** Isi Jelajah Sel. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import type { RuangMain } from '../../jelajah/aturan.ts'

export type Basa = 'A' | 'T' | 'G' | 'C'

export const PASANGAN: Record<Basa, Basa> = { A: 'T', T: 'A', G: 'C', C: 'G' }
/** Untai lama yang disalin siswa, dari kiri ke kanan. */
export const CETAKAN = [...'ATGCCAGT'] as Basa[]

const ikatan = (b: Basa) => (b === 'A' || b === 'T' ? 'dua' : 'tiga')
function pasangan(aksi: string, sudah: number) {
  const lama = CETAKAN[sudah]
  if (!(aksi in PASANGAN)) return null
  if (aksi !== PASANGAN[lama]) return { benar: false, teks: `Basa ${lama} hanya cocok dengan ${PASANGAN[lama]}, lewat ${ikatan(lama)} ikatan hidrogen.` }
  return { benar: true, judul: `${lama} cocok dengan ${aksi}`, teks: `Keduanya terikat oleh ${ikatan(lama)} ikatan hidrogen. Untai di bawah disalin pada saat yang sama.` }
}

const GESER = { cara: 'Cubit kromosom ini, geser ke lingkaran, lalu buka jarimu.', lalu: 'Sekarang geser, lalu buka jarimu.' }
const TAHAN = 'Tahan kromosom ini sampai garisnya penuh.'
const SERET = { guna: 'memindahkan benda', cara: 'Tarik kromosom ini ke lingkaran, lalu lepaskan.' }

export const RUANG: RuangMain[] = [
  {
    id: 'sel',
    nama: 'Sitoplasma',
    fase: 'Sebelum membelah',
    latar: '--latar-sel',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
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
    latar: '--latar-molekul',
    guna: { dua: 'membuka pilinan DNA', cubit: 'memindahkan basa', jempol: 'lanjut' },
    coba: { cubit: GESER },
    benda: 'DNA-nya',
    cobaAlat: { tahan: { guna: 'membuka pilinan DNA', cara: TAHAN }, seret: SERET },
    misi: 'Buka pilinan DNA, lalu salin dengan memasangkan basa yang cocok',
    langkah: [
      { id: 'buka', teks: 'Buka pilinan DNA', fase: 'Fase S', kali: 1, jenis: 'tahan', isyarat: 'dua', hasil: { judul: 'Pilinannya terbuka', teks: 'Di dalam sel, ini kerja enzim helikase. Sekarang tiap untai lama bisa menjadi cetakan.' } },
      { id: 'pasang', teks: 'Pasangkan 8 basa', fase: 'Fase S', kali: CETAKAN.length, jenis: 'seret', isyarat: 'cubit', dari: 'basa di bawah', ke: 'tempat kosong di untai atas', tugas: (n) => `Pasangkan basa ${CETAKAN[n]}`, nilai: pasangan },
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
    latar: '--latar-molekul',
    guna: { tunjuk: 'terbang ke sana', cubit: 'memeriksa', dua: 'ke bagian berikutnya', jempol: 'lanjut' },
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
    latar: '--latar-sel',
    guna: { kepal: 'memadatkan dan menutup', telapak: 'membuka selubung inti', cubit: 'menggeser dan menjepit', dua: 'memisahkan kromatid', jempol: 'lanjut' },
    coba: { cubit: GESER },
    benda: 'selnya',
    cobaAlat: { tahan: { guna: 'menjalankan tiap fase', cara: TAHAN }, seret: SERET },
    selingan: { isyarat: 'dua', aksi: 'pisah' },
    misi: 'Jalankan pembelahannya dengan tanganmu, sampai satu sel menjadi dua',
    langkah: [
      { id: 'padat', teks: 'Padatkan kromosomnya', fase: 'Profase', kali: 1, jenis: 'tahan', isyarat: 'kepal', hasil: { judul: 'Profase', teks: 'Kromatin yang longgar memadat menjadi kromosom. Dalam bentuk padat, kromosom bisa dipindahkan tanpa kusut.' } },
      { id: 'lepas', teks: 'Buka selubung inti', fase: 'Akhir profase', kali: 1, jenis: 'tahan', isyarat: 'telapak', hasil: { judul: 'Selubung inti terurai', teks: 'Benang spindel dari kedua sentrosom kini bisa mencapai kromosom, lalu menempel di kinetokornya.' } },
      {
        id: 'jejer',
        teks: 'Jejerkan 4 kromosom di bidang ekuator',
        fase: 'Metafase',
        kali: 4,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'kromosom',
        ke: 'garis putus-putus di tengah',
        sisa: (n) => `${n} kromosom lagi. Sel menunggu sampai semuanya terpasang.`,
        hasil: { judul: 'Metafase', teks: 'Semua kromosom sejajar dan terikat benang spindel dari dua kutub. Baru setelah itu sel boleh melanjutkan.' },
        lain: {
          luar: { nada: 'info', teks: 'Lepaskan kromosomnya di garis putus-putus, tepat di tengah sel.' },
          pisah: { nada: 'info', judul: 'Sel masih menunggu', teks: 'Ada kromosom yang belum terpasang di tengah. Kalau dipisahkan sekarang, sel anak bisa kelebihan atau kekurangan kromosom.' },
        },
      },
      { id: 'pisah', teks: 'Pisahkan kromatid saudara', fase: 'Anafase', kali: 1, jenis: 'tahan', isyarat: 'dua', hasil: { judul: 'Anafase', teks: 'Kromatid saudara berpisah dan ditarik ke kutub yang berlawanan. Sekarang masing-masing disebut kromosom.' } },
      { id: 'tutup', teks: 'Tutup selubung kedua inti', fase: 'Telofase', kali: 1, jenis: 'tahan', isyarat: 'kepal', hasil: { judul: 'Telofase', teks: 'Selubung inti terbentuk lagi di sekeliling tiap kelompok. Kromosomnya mulai mengendur.' } },
      { id: 'jepit', teks: 'Jepit bagian tengah sel', fase: 'Sitokinesis', kali: 1, jenis: 'tahan', isyarat: 'cubit', hasil: { judul: 'Sitokinesis', teks: 'Cincin protein aktin di bawah membran menyempit seperti tali serut, sampai sitoplasmanya terbagi dua.' } },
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
