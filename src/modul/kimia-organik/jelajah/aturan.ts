/** Isi Peracik Aroma. Hanya data dan fungsi murni, jadi bisa diuji tanpa kamera dan WebGL. Aturan mainnya di modul/jelajah/aturan.ts. */
import { jawabSoal, type RuangIsi, type RuangMain, type Soal } from '../../jelajah/aturan.ts'
import { FRAKSI, type Alkohol, type Asam, type Deret, type Reaksi } from '../hitung.ts'

type Pasang = { aksi: string; tugas: string; judul: string; benar: string; keliru: Record<string, string> }

// ---------------------------------------------------------------- 1. Kebun
/** Molekul yang melayang di atas tiap tanaman saat didekati. */
export const HARUM = {
  cengkih: 'C=CCc1ccc(O)c(OC)c1',
  vanili: 'O=Cc1ccc(O)c(OC)c1',
  serai: 'CC(C)=CCCC(C)CC=O',
  jeruk: 'CC1=CCC(CC1)C(C)=C',
  melati: 'CC(=O)OCc1ccccc1',
  kelapa: 'CCCCCCCCCCCC(=O)O',
} as const

// ---------------------------------------------------------------- 2. Bengkel rantai
/** Karbon yang disambung satu per satu, dari metana sampai butana. */
export const SAMBUNG = 3
export const DERET = [
  { aksi: 'alkena', deret: 'alkena', n: 2, tugas: 'C₂H₄, gas yang mematangkan pisang di dapur. Termasuk deret apa?', judul: 'Benar, alkena', benar: 'Namanya etena. Hidrogennya tepat dua kali karbonnya, jadi ada satu ikatan rangkap dua.', keliru: 'Rumus umum alkana CₙH₂ₙ₊₂. Dengan dua karbon seharusnya ada enam hidrogen, jadi berapa yang kurang?' },
  { aksi: 'alkana', deret: 'alkana', n: 3, tugas: 'C₃H₈, separuh isi tabung LPG di kedai. Termasuk deret apa?', judul: 'Benar, alkana', benar: 'Namanya propana. Tiga karbon dengan delapan hidrogen cocok dengan CₙH₂ₙ₊₂, jadi semua ikatannya tunggal.', keliru: 'Hitung 2 × 3 + 2, lalu bandingkan dengan hidrogennya.' },
  { aksi: 'alkana', deret: 'alkana', n: 5, tugas: 'C₅H₁₂, cairan yang sangat mudah menguap. Termasuk deret apa?', judul: 'Benar, alkana', benar: 'Namanya pentana. Dua belas hidrogen adalah jumlah terbanyak untuk lima karbon.', keliru: 'Hitung 2 × 5 + 2. Apakah masih ada tangan yang kosong?' },
  { aksi: 'alkuna', deret: 'alkuna', n: 2, tugas: 'C₂H₂, gas untuk mengelas pagar. Termasuk deret apa?', judul: 'Benar, alkuna', benar: 'Namanya etuna, di bengkel las disebut asetilena. Karbonnya berpegangan dengan tiga tangan.', keliru: 'Tiap karbon hanya memegang satu hidrogen. Tiga tangan sisanya dipakai untuk apa?' },
  { aksi: 'alkena', deret: 'alkena', n: 4, tugas: 'C₄H₈ dengan rantai lurus yang terbuka. Termasuk deret apa?', judul: 'Benar, alkena', benar: 'Butana punya sepuluh hidrogen, dan yang ini kurang dua. Setiap ikatan rangkap dua mengurangi dua hidrogen.', keliru: 'Butana C₄H₁₀. Kurang berapa hidrogen dibanding molekul ini?' },
] as const satisfies readonly (Soal & { deret: Deret; n: number })[]

// ---------------------------------------------------------------- 3. Menara penyulingan
export const TUNGKU = { awal: 40, dari: 25, sampai: 450, sasaran: 370 } as const
/** Alkana lurus yang harus diembunkan di lantainya. `C`: banyaknya karbon. */
export const PILAH = [
  { aksi: 'gas', C: 4, didih: -0.5, tugas: 'C₄H₁₀ mendidih di −0,5\u00a0°C. Antar ke lantai tempatnya keluar', judul: 'Benar, lantai gas', benar: 'Puncak menara pun masih terlalu panas untuk mengembunkannya. Ia keluar sebagai gas, lalu dimampatkan menjadi LPG.' },
  { aksi: 'bensin', C: 8, didih: 125.7, tugas: 'C₈H₁₈ mendidih di 125,7\u00a0°C. Antar ke lantai tempatnya mengembun', judul: 'Benar, lantai bensin', benar: 'Oktana mengembun di bagian menara yang suhunya di bawah 200\u00a0°C. Isomernya yang bercabang banyak membuat bensin tidak mudah mengetuk.' },
  { aksi: 'solar', C: 17, didih: 302, tugas: 'C₁₇H₃₆ mendidih di 302\u00a0°C. Antar ke lantai tempatnya mengembun', judul: 'Benar, lantai solar', benar: 'Rantai panjang saling menempel lebih kuat, jadi ia sudah mengembun sebelum naik jauh. Truk dan bus memakainya.' },
  { aksi: 'residu', C: 40, didih: 525, tugas: 'C₄₀H₈₂ belum menguap, walaupun tungkunya 370\u00a0°C. Ke lantai mana?', judul: 'Benar, dasar menara', benar: 'Molekul sepanjang ini tetap cair dan tinggal di dasar. Dari sinilah lilin, pelumas, dan aspal dibuat.' },
] as const
/** Kata Vira kalau lantainya belum tepat. Lantai dihitung dari atas. */
const arahLantai = (aksi: string, n: number) => {
  const [pilih, tepat] = [aksi, PILAH[n].aksi].map((a) => FRAKSI.findIndex((f) => f.id === a))
  if (pilih < 0) return null
  if (pilih === tepat) return { benar: true, judul: PILAH[n].judul, teks: PILAH[n].benar }
  return { benar: false, teks: pilih < tepat ? 'Lantai itu terlalu dingin, jadi zatnya sudah mengembun jauh di bawahnya. Coba yang lebih rendah.' : 'Lantai itu terlalu panas, jadi zatnya masih berupa uap dan terus naik. Coba yang lebih tinggi.' }
}
export const WUJUD = [
  { aksi: 'gas', C: 1, tugas: 'Metana, CH₄, di suhu kamar berupa apa?', judul: 'Benar, gas', benar: 'Titik didihnya −161,5\u00a0°C, jauh di bawah suhu kamar. Molekul sekecil ini hampir tidak saling menempel.', keliru: 'Kompor gas alam mengalirkannya lewat pipa. Bentuknya apa?' },
  { aksi: 'gas', C: 4, tugas: 'Butana, C₄H₁₀, di suhu kamar berupa apa?', judul: 'Benar, gas', benar: 'Titik didihnya −0,5\u00a0°C. Di korek api ia terlihat cair karena dimampatkan.', keliru: 'Titik didihnya sedikit di bawah nol. Suhu kamar 25\u00a0°C, jadi sudah lewat atau belum?' },
  { aksi: 'cair', C: 8, tugas: 'Oktana, C₈H₁₈, di suhu kamar berupa apa?', judul: 'Benar, cair', benar: 'Titik didihnya 125,7\u00a0°C, jadi di suhu kamar belum mendidih. Bensin di tangki motor berisi molekul seukuran ini.', keliru: 'Molekul ini ada di bensin. Seperti apa bensin saat dituang?' },
  { aksi: 'padat', C: 25, tugas: 'C₂₅H₅₂, salah satu isi lilin, di suhu kamar berupa apa?', judul: 'Benar, padat', benar: 'Rantai sepanjang ini saling menempel di banyak tempat. Lilin baru meleleh kalau dipanaskan.', keliru: 'Pikirkan lilin yang belum dinyalakan. Apakah ia mengalir?' },
  { aksi: 'cair', C: 6, tugas: 'Heksana, C₆H₁₄, di suhu kamar berupa apa?', judul: 'Benar, cair', benar: 'Titik didihnya 68,7\u00a0°C, di antara butana dan oktana. Batas antara gas dan cair ada di sekitar lima karbon.', keliru: 'Letaknya di antara butana yang gas dan oktana yang cair. Titik didihnya sudah lewat 25\u00a0°C.' },
] as const satisfies readonly (Soal & { C: number })[]

// ---------------------------------------------------------------- 4. Ruang isomer
/** Satu metil dipindahkan ke tengah tiap kali. */
export const PINDAH = [
  { notasi: 'CCCCC', nama: 'Pentana', didih: 36.1 },
  { notasi: 'CC(C)CC', nama: '2-\u2060metilbutana', didih: 27.8 },
  { notasi: 'CC(C)(C)C', nama: '2,2-\u2060dimetilpropana', didih: 9.5 },
] as const
/** Karvon: dua bayangan cermin dengan bau yang berbeda. */
export const KARVON = 'CC1=CCC(CC1=O)C(C)=C'
export const BANDING = [
  { aksi: 'isomer', a: 'CCO', b: 'COC', tugas: 'Etanol dan dimetil eter, dua-duanya C₂H₆O. Apa hubungannya?', judul: 'Benar, isomer', benar: 'Rumusnya sama, tetapi gugusnya berbeda. Yang satu cairan pembersih tangan, yang lain gas pendorong semprotan.', keliru: 'Hitung atomnya dulu, lalu lihat di mana oksigennya.' },
  { aksi: 'sama', a: 'CC(C)CC', b: 'CCC(C)C', tugas: 'Dua molekul bercabang ini. Apa hubungannya?', judul: 'Benar, molekul yang sama', benar: 'Rantai terpanjangnya empat karbon, dengan satu metil di nomor 2. Keduanya 2-\u2060metilbutana yang dilihat dari sisi berbeda.', keliru: 'Beri nama keduanya. Kalau namanya sama, molekulnya juga sama.' },
  { aksi: 'bukan', a: 'CCCC', b: 'CC(C)CC', tugas: 'Butana dan 2-\u2060metilbutana. Apa hubungannya?', judul: 'Benar, bukan keduanya', benar: 'Karbonnya empat dan lima, jadi rumusnya sudah berbeda. Isomer harus punya rumus molekul yang sama.', keliru: 'Hitung karbonnya satu per satu, termasuk yang menjadi cabang.' },
  { aksi: 'isomer', a: 'CC=C\\C', b: 'CC=CC', tugas: 'Dua 2-\u2060butena: yang kiri ujungnya sesisi, yang kanan berseberangan. Apa hubungannya?', judul: 'Benar, isomer geometri', benar: 'Ikatan rangkapnya terkunci, jadi yang satu tidak bisa diputar menjadi yang lain. Namanya cis dan trans.', keliru: 'Rumusnya sama. Bisakah ikatan rangkap duanya diputar supaya keduanya sama?' },
  { aksi: 'isomer', a: 'CCCO', b: 'CC(O)C', tugas: '1-\u2060propanol dan 2-\u2060propanol. Apa hubungannya?', judul: 'Benar, isomer posisi', benar: 'Kerangka dan gugusnya sama, hanya letak -\u2060OH yang berpindah. Titik didihnya pun berbeda.', keliru: 'Keduanya C₃H₈O. Apakah -\u2060OH-nya menempel di karbon yang sama?' },
] as const satisfies readonly (Soal & { a: string; b: string })[]

// ---------------------------------------------------------------- 5. Rak gugus
export const RAK_GUGUS = [
  { aksi: 'oh', nama: 'Hidroksil', pendek: '-\u2060OH' },
  { aksi: 'cooh', nama: 'Karboksil', pendek: '-\u2060COOH' },
  { aksi: 'cho', nama: 'Aldehida', pendek: '-\u2060CHO' },
] as const
/** `pangkal`: rantai yang menunggu gugusnya. Hasilnya untuk tiap gugus. */
export const PASANG_GUGUS = [
  { aksi: 'cooh', pangkal: 'metil', tugas: 'Acar kedai butuh cuka. Pasang gugus yang membuatnya asam ke -\u2060CH₃', judul: 'Asam etanoat, isi cuka', benar: 'Gugus -\u2060COOH bisa melepas ion H⁺, jadi rasanya asam. Nama dagangnya asam asetat.', keliru: { oh: 'Jadinya metanol, yang beracun. Asam karboksilat punya C=O dan -\u2060OH di karbon yang sama.', cho: 'Jadinya etanal, sebuah aldehida. Untuk melepas H⁺, hidrogennya harus menempel di oksigen.' } },
  { aksi: 'oh', pangkal: 'etil', tugas: 'Pembersih tangan habis. Pasang gugus alkohol ke rantai dua karbon', judul: 'Etanol', benar: 'Alkohol selalu punya -\u2060OH di karbon yang ikatannya tunggal. Pembersih tangan berisi 60 persen etanol atau lebih.', keliru: { cooh: 'Jadinya asam propanoat. Alkohol tidak punya C=O.', cho: 'Jadinya propanal, sebuah aldehida. Cari gugus yang tidak punya C=O.' } },
  { aksi: 'cho', pangkal: 'fenil', tugas: 'Kue almon butuh aroma. Pasang gugus aldehida ke cincin benzena', judul: 'Benzaldehida', benar: 'Aldehida punya C=O di ujung, dan karbonnya masih memegang hidrogen. Molekul ini berbau almon.', keliru: { oh: 'Jadinya fenol, antiseptik yang berbau obat dan tidak boleh dimakan.', cooh: 'Jadinya asam benzoat. Itu bahan pengawet, dan hampir tidak berbau.' } },
] as const satisfies readonly (Pasang & { pangkal: string })[]
/** Nama dan notasi hasilnya untuk tiap pangkal. Atom pertamanya selalu gugus yang dipasang. */
export const HASIL_GUGUS: Record<string, Record<string, readonly [nama: string, notasi: string]>> = {
  metil: { oh: ['metanol', 'OC'], cooh: ['asam etanoat', 'OC(=O)C'], cho: ['etanal', 'O=CC'] },
  etil: { oh: ['etanol', 'OCC'], cooh: ['asam propanoat', 'OC(=O)CC'], cho: ['propanal', 'O=CCC'] },
  fenil: { oh: ['fenol', 'Oc1ccccc1'], cooh: ['asam benzoat', 'OC(=O)c1ccccc1'], cho: ['benzaldehida', 'O=Cc1ccccc1'] },
}
/** Tabung yang dikocok bersama air. `larut`: bercampur atau terpisah lagi. */
export const KOCOK = [
  { notasi: 'CCO', nama: 'Etanol', larut: true },
  { notasi: 'CCCCCCO', nama: '1-\u2060heksanol', larut: false },
] as const
export const GOLONGAN = [
  { aksi: 'asam', notasi: 'C(=O)O', tugas: 'Zat di sengatan semut. Gugus apa yang kamu lihat?', judul: 'Benar, asam karboksilat', benar: 'Ini asam metanoat, yang paling pendek di golongannya. Rasa panas di kulitmu berasal dari keasamannya.', keliru: 'Karbonnya memegang O rangkap dan juga -\u2060OH. Golongan apa yang punya keduanya?' },
  { aksi: 'ester', notasi: 'CC(=O)OCC', tugas: 'Pelarut di penghapus cat kuku. Gugus apa yang kamu lihat?', judul: 'Benar, ester', benar: 'Ini etil etanoat. Oksigennya diapit C=O dan rantai karbon, jadi tidak ada lagi -\u2060OH.', keliru: 'Periksa oksigen yang ikatannya tunggal. Ia memegang hidrogen atau karbon?' },
  { aksi: 'ester', notasi: 'CC(=O)OCc1ccccc1', tugas: 'Zat harum melati dari kebun tadi. Gugus apa yang kamu lihat?', judul: 'Benar, ester', benar: 'Ini benzil etanoat. Banyak bau bunga dan buah berasal dari ester.', keliru: 'Abaikan cincinnya dulu. Apa yang ada di antara dua rantainya?' },
  { aksi: 'alkohol', notasi: 'CC(O)C', tugas: 'Cairan pembersih layar. Gugus apa yang kamu lihat?', judul: 'Benar, alkohol', benar: 'Ini 2-\u2060propanol. Hidroksilnya menempel di karbon sekunder.', keliru: 'Hanya ada satu oksigen, dan ia memegang hidrogen. Adakah C=O di sini?' },
  { aksi: 'asam', notasi: 'CCCCCCCCCCCC(=O)O', tugas: 'Bagian terbesar minyak kelapa, setelah lepas dari gliserol. Gugus apa yang kamu lihat?', judul: 'Benar, asam karboksilat', benar: 'Ini asam laurat, dua belas karbon dengan -\u2060COOH di ujungnya. Karena rantainya panjang, golongannya disebut asam lemak.', keliru: 'Telusuri rantainya sampai ke ujung. Apa yang ada di karbon terakhir?' },
] as const satisfies readonly (Soal & { notasi: string })[]

// ---------------------------------------------------------------- 6. Dapur ester
export const RESEP = { asam: 'etanoat', alkohol: 'isoamil' } as const satisfies { asam: Asam; alkohol: Alkohol }
export const BOTOL = [
  { aksi: 'butanoat', nama: 'Asam butanoat', pendek: 'Asam butanoat' },
  { aksi: 'isoamil', nama: '3-\u2060metil-\u20601-\u2060butanol', pendek: '3-\u2060metil-\u20601-\u2060butanol' },
  { aksi: 'etanoat', nama: 'Asam etanoat', pendek: 'Asam etanoat' },
  { aksi: 'etanol', nama: 'Etanol', pendek: 'Etanol' },
] as const
export const TUANG = [
  { aksi: 'etanoat', tugas: 'Aroma pisang bernama 3-\u2060metilbutil etanoat. Tuang dulu asamnya', judul: 'Asamnya tepat', benar: 'Kata terakhir nama ester berasal dari asamnya. Etanoat datang dari asam etanoat, isi cuka.', keliru: { butanoat: 'Asam butanoat menghasilkan ester berakhiran butanoat. Lihat kata terakhir nama pesanannya.', isoamil: 'Itu alkohol, dan nanti gilirannya. Sekarang cari yang punya -\u2060COOH.', etanol: 'Itu alkohol, bukan asam. Cari yang namanya diawali kata asam.' } },
  { aksi: 'isoamil', tugas: 'Sekarang alkoholnya. Ingat, pesanannya 3-\u2060metilbutil etanoat', judul: 'Alkoholnya tepat', benar: 'Kata pertama nama ester berasal dari alkoholnya. Metilbutil datang dari 3-\u2060metil-\u20601-\u2060butanol.', keliru: { etanol: 'Etanol menghasilkan etil etanoat, yang berbau penghapus cat kuku. Lihat kata pertama nama pesanannya.', butanoat: 'Asamnya sudah ada. Yang dibutuhkan sekarang alkohol.', etanoat: 'Asam etanoat sudah dituang. Yang dibutuhkan sekarang alkohol.' } },
] as const satisfies readonly Pasang[]
/** Reaksi yang diperagakan. `mundur`: model reaksinya dijalankan terbalik. */
export const REAKSI_APA = [
  { aksi: 'substitusi', reaksi: 'substitusi', mundur: false, tugas: 'CH₄ + Cl₂ → CH₃Cl + HCl. Reaksi apa ini?', judul: 'Benar, substitusi', benar: 'Satu hidrogen ditukar dengan satu klorin. Ikatan rangkap tidak muncul dan tidak hilang.', keliru: 'Ada dua zat di kiri dan dua zat di kanan. Apa yang bertukar tempat?' },
  { aksi: 'adisi', reaksi: 'adisi', mundur: false, tugas: 'C₂H₄ + Br₂ → C₂H₄Br₂. Reaksi apa ini?', judul: 'Benar, adisi', benar: 'Ikatan rangkapnya terbuka untuk memegang dua bromin. Warna cokelat bromin hilang, jadi reaksi ini dipakai untuk mengenali alkena.', keliru: 'Dua molekul menjadi satu. Ke mana perginya ikatan rangkapnya?' },
  { aksi: 'adisi', reaksi: 'eliminasi', mundur: true, tugas: 'C₂H₄ + H₂O → C₂H₅OH. Reaksi apa ini?', judul: 'Benar, adisi', benar: 'Air masuk ke ikatan rangkapnya, H di satu karbon dan OH di karbon lain. Sebagian etanol untuk industri dibuat dengan cara ini.', keliru: 'Hitung molekul di kiri dan di kanan. Apakah ada yang terlepas?' },
  { aksi: 'eliminasi', reaksi: 'eliminasi', mundur: false, tugas: 'C₂H₅OH → C₂H₄ + H₂O. Reaksi apa ini?', judul: 'Benar, eliminasi', benar: 'Satu molekul melepas air, lalu muncul ikatan rangkap dua. Ini kebalikan adisi yang tadi.', keliru: 'Satu molekul menjadi dua. Ikatan apa yang baru muncul di antara karbonnya?' },
] as const satisfies readonly (Soal & { reaksi: Reaksi; mundur: boolean })[]

/** Menilai benda yang dipilih dari sebuah rak. */
const nilaiRak = (daftar: readonly Pasang[]) => (aksi: string, n: number) => {
  const x = daftar[n]
  if (aksi === x.aksi) return { benar: true, judul: x.judul, teks: x.benar }
  return aksi in x.keliru ? { benar: false, teks: x.keliru[aksi] } : null
}

export const RUANG: RuangMain[] = [
  {
    id: 'kebun',
    nama: 'Kebun rempah',
    fase: 'Dari mana wanginya?',
    latar: '--latar-sel',
    pertama: true,
    guna: { tunjuk: 'terbang ke sana', telapak: 'berhenti', cubit: 'memeriksa', dua: 'ke bagian berikutnya', kepal: 'mundur', jempol: 'lanjut' },
    misi: 'Cari molekul harum di kebun Nenek',
    temuan: [
      { id: 'cengkih', nama: 'Pohon cengkih', isi: 'Bau tajamnya berasal dari eugenol. Di cincin benzenanya menempel satu -\u2060OH, satu eter, dan satu rantai pendek.' },
      { id: 'vanili', nama: 'Sulur vanili', isi: 'Wanginya berasal dari vanilin. Molekulnya mirip eugenol, tetapi rantai pendeknya diganti gugus aldehida.' },
      { id: 'serai', nama: 'Rumpun serai', isi: 'Di dalamnya ada sitronelal, aldehida berantai panjang dengan satu ikatan rangkap dua. Baunya sering dipakai untuk mengusir nyamuk.' },
      { id: 'jeruk', nama: 'Pohon jeruk', isi: 'Minyak kulitnya berisi limonena. Molekul ini hanya tersusun dari karbon dan hidrogen: C₁₀H₁₆.' },
      { id: 'melati', nama: 'Semak melati', isi: 'Salah satu zat harumnya benzil etanoat, sebuah ester. Molekul kecil seperti ini mudah menguap sampai ke hidungmu.' },
      { id: 'kelapa', nama: 'Pohon kelapa', isi: 'Hampir separuh asam lemak di minyaknya adalah asam laurat. Rantainya dua belas karbon dengan -\u2060COOH di ujung.' },
    ],
    tanya: [
      { soal: 'Tunjukkan tanaman yang zat harumnya sebuah hidrokarbon', jawab: 'jeruk', alasan: 'Limonena hanya punya karbon dan hidrogen. Karena nonpolar, minyak kulit jeruk tidak bercampur dengan air.' },
      { soal: 'Tunjukkan bunga yang zat harumnya sebuah ester', jawab: 'melati', alasan: 'Benzil etanoat punya gugus -\u2060COO-. Nanti kamu membuat ester lain di dapur, yang berbau pisang.' },
      { soal: 'Tunjukkan tanaman yang aldehidanya menempel di cincin benzena', jawab: 'vanili', alasan: 'Sitronelal juga aldehida, tetapi rantainya terbuka. Vanilin punya cincin benzena.' },
    ],
    tutup: 'Semua wangi di kebun ini tersusun dari rantai dan cincin karbon. Sekarang belajarlah menyambungnya sendiri.',
    lanjut: 'Ke bengkel rantai',
  },
  {
    id: 'rantai',
    nama: 'Bengkel rantai',
    fase: 'Empat tangan karbon',
    latar: '--latar-molekul',
    guna: { cubit: 'menyambung karbon', telapak: 'mengisi hidrogen', kepal: 'memutar ikatan', tunjuk: 'alkana', dua: 'alkena', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit karbonnya, geser ke ujung yang bertanda, lalu buka jarimu.', lalu: 'Geser ke ujung yang bertanda, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada ujung molekulnya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'mengisi hidrogen', cara: 'Tahan di mana saja sampai semua tangannya terisi.', peraga: 'telapak' },
      seret: { guna: 'menyambung karbon', cara: 'Seret karbon ini ke ujung yang bertanda.' },
    },
    misi: 'Sambung rantai karbon pertamamu',
    langkah: [
      {
        id: 'sambung',
        teks: 'Sambung karbon sampai menjadi rantai empat',
        fase: 'Rantai bertambah',
        kali: SAMBUNG,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu karbon',
        ke: 'ujung yang bertanda',
        tugas: (n) => ['Karbon ini punya empat tangan kosong. Sambungkan karbon kedua', 'Ujungnya masih punya tangan kosong. Sambungkan karbon ketiga', 'Satu lagi supaya rantainya empat karbon'][n],
        sisa: (n) => ['', 'Tiga karbon, awalannya prop-. Tinggal satu lagi.', 'Dua karbon, awalannya et-. Karbon bisa terus menyambung ke sesamanya.'][n],
        hasil: { judul: 'Empat karbon, awalannya but-', teks: 'Karbon di ujung masih punya tiga tangan kosong, dan yang di tengah dua. Jumlahnya selalu empat.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di ujung yang bertanda.' } },
      },
      {
        id: 'isi',
        teks: 'Isi semua tangan kosong dengan hidrogen',
        fase: 'Sampai jenuh',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 3.6,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai semua hidrogennya menempel.', lain: 'Tahan di mana saja sampai semua hidrogennya menempel.' },
        hasil: { judul: 'Butana, C₄H₁₀', teks: 'Hidrogennya 2 × 4 + 2, jadi sepuluh. Molekul ini jenuh, karena tidak ada lagi tangan yang kosong.' },
      },
      {
        id: 'putar',
        teks: 'Coba putar ikatan karbonnya',
        fase: 'Bebas atau terkunci',
        kali: 2,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada ujung molekulnya, lalu putar searah jarum jam.', lain: 'Seret ujung molekulnya memutar searah jarum jam.' },
        tugas: (n) => (n ? 'Yang ini etena, ikatannya rangkap dua. Coba putar lagi' : 'Ini etana, ikatannya tunggal. Putar ujungnya satu putaran'),
        sisa: () => 'Ikatan tunggal berputar bebas seperti poros roda. Karena itu bentuk rantai karbon terus berubah.',
        hasil: { judul: 'Ikatannya terkunci', teks: 'Ikatan rangkap dua hanya bergeser sedikit, lalu kembali. Untuk memutarnya, satu dari dua ikatannya harus putus.' },
      },
      {
        id: 'deret',
        teks: 'Kenali deret dari rumusnya',
        fase: 'Alkana, alkena, alkuna',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari alkana, dua jari alkena, telapak alkuna.', lain: 'Pilih alkana, alkena, atau alkuna.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'alkana', teks: 'Alkana' },
          { isyarat: 'dua', aksi: 'alkena', teks: 'Alkena' },
          { isyarat: 'telapak', aksi: 'alkuna', teks: 'Alkuna' },
        ],
        ...jawabSoal(DERET, ['alkana', 'alkena', 'alkuna']),
      },
    ],
    akhir: {
      soal: 'Sebuah hidrokarbon rantai terbuka punya enam karbon dan dua belas hidrogen. Apa yang pasti ada di dalamnya?',
      jawab: 'Satu ikatan rangkap dua',
      alasan: 'Heksana yang jenuh punya empat belas hidrogen. Kurang dua hidrogen di rantai terbuka berarti ada satu ikatan rangkap dua.',
      pilihan: [
        { teks: 'Hanya ikatan tunggal', keliru: 'Kalau semuanya tunggal, hidrogennya 2 × 6 + 2. Bandingkan dengan dua belas.' },
        { teks: 'Satu ikatan rangkap dua' },
        { teks: 'Satu ikatan rangkap tiga', keliru: 'Ikatan rangkap tiga mengurangi empat hidrogen. Di sini kurangnya berapa?' },
      ],
    },
    tutup: 'Kamu sudah bisa menyambung rantai pendek. Rantai yang panjang banyak tersedia di minyak bumi, asal bisa dipisahkan.',
    lanjut: 'Ke menara penyulingan',
  },
  {
    id: 'menara',
    nama: 'Menara penyulingan',
    fase: 'Distilasi bertingkat',
    latar: '--latar-medan',
    guna: { kepal: 'membesarkan tungku', telapak: 'menaikkan uap', cubit: 'mengantar molekul', tunjuk: 'padat', dua: 'cair', jempol: 'lanjut' },
    coba: {
      kepal: { cara: 'Kepalkan tangan pada tuasnya, lalu ayunkan naik turun.', lalu: 'Sekarang ayunkan naik turun.', ayun: 'naik' },
      cubit: { cara: 'Cubit molekulnya, geser ke lantai yang bertanda, lalu buka jarimu.', lalu: 'Geser ke lantai yang bertanda, lalu buka jarimu.' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menaikkan uap', cara: 'Tahan di mana saja sampai uapnya sampai ke puncak.', peraga: 'telapak' },
      seret: { guna: 'mengantar molekul', cara: 'Seret molekul ini ke lantai yang bertanda.' },
    },
    misi: 'Pisahkan minyak mentah menurut titik didihnya',
    langkah: [
      {
        id: 'tungku',
        teks: 'Panaskan minyak mentah sampai sebagian besar menguap',
        fase: 'Menyalakan tungku',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada tuasnya, naikkan sampai garis bertanda, lalu tahan.', lain: 'Seret tuasnya ke atas sampai garis bertanda, lalu diamkan.' },
        hasil: { judul: 'Tungkunya 370\u00a0°C', teks: 'Molekul kecil dan sedang sudah berupa uap. Yang rantainya sangat panjang masih cair di dasar.' },
      },
      {
        id: 'uap',
        teks: 'Alirkan uapnya ke puncak menara',
        fase: 'Makin ke atas makin dingin',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 4,
        cara: { tangan: 'Buka telapakmu, lalu tahan sampai uapnya sampai ke puncak.', lain: 'Tahan di mana saja sampai uapnya sampai ke puncak.' },
        hasil: { judul: 'Tiap lantai mendapat bagiannya', teks: 'Uap yang naik makin dingin, lalu mengembun saat suhunya di bawah titik didihnya. Rantai pendek naik paling tinggi.' },
      },
      {
        id: 'pilah',
        teks: 'Antar molekulnya ke lantai yang tepat',
        fase: 'Mengembun di lantainya',
        kali: PILAH.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'molekulnya',
        ke: 'lantai yang tepat',
        cara: { tangan: 'Cubit molekulnya, geser ke pintu lantai yang tepat, lalu buka jarimu.', lain: 'Seret molekulnya ke pintu lantai yang tepat. Ketuk pintunya juga bisa.' },
        tugas: (n) => PILAH[n].tugas,
        nilai: arahLantai,
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di pintu sebuah lantai.' } },
      },
      {
        id: 'wujud',
        teks: 'Tentukan wujudnya di suhu kamar',
        fase: 'Gas, cair, atau padat',
        isyarat: 'telapak',
        cara: { tangan: 'Telapak gas, dua jari cair, satu jari padat.', lain: 'Pilih gas, cair, atau padat.' },
        jawab: [
          { isyarat: 'telapak', aksi: 'gas', teks: 'Gas' },
          { isyarat: 'dua', aksi: 'cair', teks: 'Cair' },
          { isyarat: 'tunjuk', aksi: 'padat', teks: 'Padat' },
        ],
        ...jawabSoal(WUJUD, ['gas', 'cair', 'padat']),
      },
    ],
    akhir: {
      soal: 'Kenapa molekul berantai panjang mendidih di suhu yang lebih tinggi?',
      jawab: 'Gaya tarik antarmolekulnya lebih besar',
      alasan: 'Molekul panjang bersentuhan di lebih banyak tempat, jadi butuh lebih banyak energi untuk memisahkannya. Saat mendidih, ikatan di dalam molekulnya tetap utuh.',
      pilihan: [
        { teks: 'Gaya tarik antarmolekulnya lebih besar' },
        { teks: 'Ikatan karbonnya harus diputus dulu', keliru: 'Saat mendidih, molekulnya hanya saling menjauh. Butana yang menguap tetap butana.' },
        { teks: 'Molekulnya berikatan hidrogen', keliru: 'Hidrokarbon tidak punya H yang menempel di O atau N. Gaya apa yang tersisa?' },
      ],
    },
    tutup: 'Kompor kedai sudah menyala lagi dengan gas dari puncak menara. Tetapi rumus yang sama ternyata bisa berarti molekul yang berbeda.',
    lanjut: 'Ke ruang isomer',
  },
  {
    id: 'isomer',
    nama: 'Ruang isomer',
    fase: 'Rumus sama, bentuk beda',
    latar: '--latar-kota',
    guna: { cubit: 'memindahkan cabang', kepal: 'memutar molekul', dua: 'menumpuk cermin', tunjuk: 'molekul yang sama', telapak: 'bukan keduanya', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit cabangnya, geser ke karbon yang bertanda, lalu buka jarimu.', lalu: 'Geser ke karbon yang bertanda, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada molekulnya, lalu geser ke kiri dan kanan.', lalu: 'Sekarang geser ke kiri dan kanan.', ayun: 'geser' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'menumpuk cermin', cara: 'Tahan di mana saja sampai kedua molekulnya bertumpuk.', peraga: 'dua' },
      seret: { guna: 'memindahkan cabang', cara: 'Seret cabang ini ke karbon yang bertanda.' },
    },
    misi: 'Bedakan molekul yang rumusnya sama',
    langkah: [
      {
        id: 'cabang',
        teks: 'Pindahkan satu karbon dari ujung ke tengah',
        fase: 'Isomer rangka',
        kali: PINDAH.length - 1,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'karbon di ujung',
        ke: 'karbon yang bertanda',
        tugas: (n) => (n ? 'Sekarang 2-\u2060metilbutana. Pindahkan satu lagi ke karbon nomor 2' : 'Ini pentana, lima karbon lurus. Pindahkan karbon ujungnya ke karbon nomor 2'),
        sisa: () => 'Rumusnya tetap C₅H₁₂, tetapi titik didihnya turun dari 36,1 ke 27,8\u00a0°C.',
        hasil: { judul: '2,2-\u2060dimetilpropana', teks: 'Bentuknya hampir bulat, jadi antarmolekulnya sedikit bersentuhan. Titik didihnya tinggal 9,5\u00a0°C.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di karbon yang bertanda.' } },
      },
      {
        id: 'putar',
        teks: 'Putar yang kanan sampai cocok dengan yang kiri',
        fase: 'Sama atau berbeda?',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada molekul kanan, lalu geser ke samping sampai cocok.', lain: 'Seret molekul kanan ke samping sampai cocok.' },
        hasil: { judul: 'Ternyata molekul yang sama', teks: 'Cukup diputar, keduanya langsung cocok. Karena itu periksa dengan memutar atau memberi nama, bukan dari gambarnya saja.' },
      },
      {
        id: 'cermin',
        teks: 'Tumpuk karvon dengan bayangan cerminnya',
        fase: 'Isomer optis',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'dua',
        lama: 4,
        cara: { tangan: 'Angkat dua jari, lalu tahan sampai keduanya bertumpuk.', lain: 'Tahan di mana saja sampai keduanya bertumpuk.' },
        hasil: { judul: 'Tidak bisa cocok', teks: 'Cincinnya pas, tetapi cabang kuningnya menghadap arah berlawanan. Hidungmu bisa membedakannya: yang satu berbau permen mint, yang lain jintan.' },
      },
      {
        id: 'banding',
        teks: 'Tentukan hubungan dua molekul',
        fase: 'Sama, isomer, atau bukan',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari molekul yang sama, dua jari isomer, telapak bukan keduanya.', lain: 'Pilih molekul yang sama, isomer, atau bukan keduanya.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'sama', teks: 'Molekul sama' },
          { isyarat: 'dua', aksi: 'isomer', teks: 'Isomer' },
          { isyarat: 'telapak', aksi: 'bukan', teks: 'Bukan keduanya' },
        ],
        ...jawabSoal(BANDING, ['sama', 'isomer', 'bukan']),
      },
    ],
    akhir: {
      soal: 'Dua botol berisi C₄H₁₀, tetapi titik didihnya −0,5 dan −11,7\u00a0°C. Apa penjelasannya?',
      jawab: 'Isinya isomer: butana dan 2-\u2060metilpropana',
      alasan: 'Yang bercabang lebih bulat, jadi antarmolekulnya kurang bersentuhan dan lebih mudah menguap. Rumusnya tetap sama.',
      pilihan: [
        { teks: 'Yang kedua sudah tercampur air', keliru: 'Butana hampir tidak bercampur dengan air. Pikirkan bentuk lain untuk empat karbon.' },
        { teks: 'Isinya isomer: butana dan 2-\u2060metilpropana' },
        { teks: 'Yang kedua molekulnya lebih ringan', keliru: 'Rumusnya sama, jadi massanya juga sama. Apa lagi yang bisa berbeda?' },
      ],
    },
    tutup: 'Bentuk mengubah sifat, bahkan mengubah bau. Yang pengaruhnya lebih besar lagi adalah gugus yang menempel di rantainya.',
    lanjut: 'Ke rak gugus',
  },
  {
    id: 'gugus',
    nama: 'Rak gugus',
    fase: 'Gugus fungsi',
    latar: '--latar-molekul',
    guna: { cubit: 'memasang gugus', kepal: 'mengocok tabung', tunjuk: 'alkohol', dua: 'asam karboksilat', telapak: 'ester', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit gugusnya, geser ke ujung yang bertanda, lalu buka jarimu.', lalu: 'Geser ke ujung yang bertanda, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada tabungnya, lalu ayunkan naik turun.', lalu: 'Sekarang ayunkan naik turun.', ayun: 'naik' },
    },
    benda: 'layarnya',
    cobaAlat: { seret: { guna: 'memasang gugus', cara: 'Seret gugus ini ke ujung yang bertanda.' } },
    misi: 'Pasang gugus yang memberi molekul sifatnya',
    langkah: [
      {
        id: 'pasang',
        teks: 'Pilih gugus untuk tiap pesanan',
        fase: 'Satu gugus, satu sifat',
        kali: PASANG_GUGUS.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu gugus dari rak',
        ke: 'ujung yang bertanda',
        tugas: (n) => PASANG_GUGUS[n].tugas,
        nilai: nilaiRak(PASANG_GUGUS),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di ujung yang bertanda.' } },
      },
      {
        id: 'kocok',
        teks: 'Kocok alkohol bersama air',
        fase: 'Larut atau terpisah',
        kali: KOCOK.length,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada tabungnya, lalu kocok naik turun.', lain: 'Seret tabungnya naik turun.' },
        tugas: (n) => (n ? 'Sekarang 1-\u2060heksanol, rantainya enam karbon. Kocok bersama air' : 'Tabung ini berisi etanol dan air berwarna. Kocok naik turun'),
        sisa: () => 'Etanol bercampur sempurna. Rantainya pendek, dan -\u2060OH-nya berikatan hidrogen dengan air.',
        hasil: { judul: 'Terpisah lagi', teks: 'Rantai enam karbon yang nonpolar terlalu besar untuk satu -\u2060OH. Alkohol ini mengapung di atas air seperti minyak.' },
      },
      {
        id: 'golongan',
        teks: 'Kenali gugus di benda sehari-hari',
        fase: 'Alkohol, asam, ester',
        isyarat: 'dua',
        cara: { tangan: 'Satu jari alkohol, dua jari asam karboksilat, telapak ester.', lain: 'Pilih alkohol, asam karboksilat, atau ester.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'alkohol', teks: 'Alkohol' },
          { isyarat: 'dua', aksi: 'asam', teks: 'Asam karboksilat' },
          { isyarat: 'telapak', aksi: 'ester', teks: 'Ester' },
        ],
        ...jawabSoal(GOLONGAN, ['alkohol', 'asam', 'ester']),
      },
    ],
    akhir: {
      soal: 'Etanol dan dimetil eter sama-sama C₂H₆O. Kenapa etanol cair di suhu kamar, sedangkan dimetil eter gas?',
      jawab: 'Etanol saling berikatan hidrogen',
      alasan: 'Hidrogen di -\u2060OH tertarik ke oksigen molekul tetangganya. Eter tidak punya H yang menempel di O, jadi molekulnya lebih mudah lepas.',
      pilihan: [
        { teks: 'Etanol lebih berat', keliru: 'Rumusnya sama, jadi massanya sama. Bandingkan apa yang dipegang oksigennya.' },
        { teks: 'Etanol punya lebih banyak karbon', keliru: 'Keduanya punya dua karbon. Lihat gugus fungsinya.' },
        { teks: 'Etanol saling berikatan hidrogen' },
      ],
    },
    tutup: 'Asam dan alkohol sudah kamu kenal. Kalau keduanya dipertemukan, lahirlah wangi yang dicari Nenek.',
    lanjut: 'Ke dapur ester',
  },
  {
    id: 'dapur',
    nama: 'Dapur ester',
    fase: 'Esterifikasi',
    latar: '--latar-sel',
    guna: { cubit: 'mengambil botol dan atom', telapak: 'memanaskan', kepal: 'mengaduk', dua: 'adisi', tunjuk: 'substitusi', jempol: 'lanjut' },
    coba: {
      cubit: { cara: 'Cubit botolnya, geser ke labu yang bertanda, lalu buka jarimu.', lalu: 'Geser ke labu yang bertanda, lalu buka jarimu.' },
      kepal: { cara: 'Kepalkan tangan pada pengaduknya, lalu putar searah jarum jam.', lalu: 'Sekarang putar searah jarum jam.', ayun: 'putar' },
    },
    benda: 'layarnya',
    cobaAlat: {
      tahan: { guna: 'memanaskan', cara: 'Tahan di mana saja selama labunya dipanaskan.', peraga: 'telapak' },
      seret: { guna: 'mengambil botol', cara: 'Seret botol ini ke labu yang bertanda.' },
    },
    misi: 'Racik aroma pisang, lalu buka kedainya lagi',
    langkah: [
      {
        id: 'tuang',
        teks: 'Pilih bahan untuk aroma pisang',
        fase: 'Asam dan alkohol',
        kali: TUANG.length,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'satu botol dari rak',
        ke: 'labu yang bertanda',
        tugas: (n) => TUANG[n].tugas,
        nilai: nilaiRak(TUANG),
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di atas labunya.' } },
      },
      {
        id: 'panas',
        teks: 'Panaskan bersama sedikit asam sulfat pekat',
        fase: 'Katalis dan panas',
        kali: 1,
        jenis: 'tahan',
        isyarat: 'telapak',
        lama: 4,
        cara: { tangan: 'Buka telapakmu, lalu tahan selama labunya dipanaskan.', lain: 'Tahan di mana saja selama labunya dipanaskan.' },
        hasil: { judul: 'Molekulnya sering bertemu', teks: 'Asam sulfat mempercepat reaksinya dan ikut menyerap air. Sekarang lihat lebih dekat apa yang terjadi di antara dua molekul.' },
      },
      {
        id: 'air',
        teks: 'Lepaskan air dari kedua molekulnya',
        fase: 'Air keluar, ester terbentuk',
        kali: 2,
        jenis: 'seret',
        isyarat: 'cubit',
        dari: 'bagian yang bertanda',
        ke: 'tempat air',
        tugas: (n) => (n ? 'Airnya masih kurang satu hidrogen. Ambil H dari -\u2060OH alkohol di kanan' : 'Ambil -\u2060OH dari asam di kiri, lalu taruh di tempat air'),
        sisa: () => 'Karbon asamnya sekarang punya satu tangan kosong. Alkoholnya juga harus melepas sesuatu.',
        hasil: { judul: '3-\u2060metilbutil etanoat', teks: 'Oksigen alkohol mengisi tangan yang kosong, dan satu molekul air keluar. Itulah ikatan ester.' },
        lain: { luar: { nada: 'info', teks: 'Lepaskan tepat di tempat air yang bertanda.' } },
      },
      {
        id: 'aduk',
        teks: 'Aduk aromanya ke adonan es lilin',
        fase: 'Wanginya menyebar',
        kali: 1,
        jenis: 'gerak',
        isyarat: 'kepal',
        cara: { tangan: 'Kepalkan tangan pada pengaduknya, lalu putar searah jarum jam.', lain: 'Seret pengaduknya memutar searah jarum jam.' },
        hasil: { judul: 'Kedainya wangi lagi', teks: 'Ester kecil mudah menguap, jadi baunya cepat sampai ke jalan. Di pabrik, aroma untuk makanan harus dimurnikan dan diuji dulu.' },
      },
      {
        id: 'reaksi',
        teks: 'Kenali jenis reaksinya',
        fase: 'Substitusi, adisi, eliminasi',
        isyarat: 'tunjuk',
        cara: { tangan: 'Satu jari substitusi, dua jari adisi, telapak eliminasi.', lain: 'Pilih substitusi, adisi, atau eliminasi.' },
        jawab: [
          { isyarat: 'tunjuk', aksi: 'substitusi', teks: 'Substitusi' },
          { isyarat: 'dua', aksi: 'adisi', teks: 'Adisi' },
          { isyarat: 'telapak', aksi: 'eliminasi', teks: 'Eliminasi' },
        ],
        ...jawabSoal(REAKSI_APA, ['substitusi', 'adisi', 'eliminasi']),
      },
    ],
    akhir: {
      soal: 'Pelanggan minta rasa nanas, yaitu etil butanoat. Bahan apa yang kamu pertemukan?',
      jawab: 'Asam butanoat dan etanol',
      alasan: 'Butanoat berasal dari asamnya, dan etil dari alkoholnya. Dengan cara yang sama kamu bisa merancang banyak ester lain.',
      pilihan: [
        { teks: 'Asam etanoat dan 1-\u2060butanol', keliru: 'Hasilnya butil etanoat. Kata terakhir namanya harus butanoat.' },
        { teks: 'Etanol dan 1-\u2060butanol', keliru: 'Keduanya alkohol. Untuk ester dibutuhkan satu asam karboksilat.' },
        { teks: 'Asam butanoat dan etanol' },
      ],
    },
    tutup: 'Antrean di depan kedai sudah panjang lagi. Buku resep Nenek boleh hilang, tetapi sekarang kamu bisa menulis yang baru.',
    lanjut: 'Lihat hasilnya',
  },
]

export const ruangIsi = (id: string) => RUANG.find((r) => r.id === id) as RuangIsi
