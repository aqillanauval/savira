// Peta seluruh materi IPA SMA. Sumber: "Memetakan materi IPA SMA" dari pemilik (44 topik).
// `tambahan` menandai topik yang belum ada di sumber itu. Semua isi masih menunggu guru peninjau.
export type Subjek = 'biologi' | 'fisika' | 'kimia'
export type Kelas = 'X' | 'XI' | 'XII'
export type Bentuk = 'lab3d' | 'simulasi' | 'cerita'

export type Topik = {
  simbol: string
  nama: string
  judul: string
  subjek: Subjek
  /** Perkiraan, bisa berbeda antar kurikulum dan sekolah. Kosong bila belum diketahui. */
  kelas: Kelas[]
  bentuk: Bentuk
  /** Urutan pembuatan: 1 modul pertama, 2 prioritas berikutnya, 3 menyusul. */
  langkah: 1 | 2 | 3
  coba: string
  tambahan?: true
}

const t = (
  simbol: string,
  nama: string,
  judul: string,
  subjek: Subjek,
  kelas: Kelas[],
  bentuk: Bentuk,
  langkah: 1 | 2 | 3,
  coba: string,
  tambahan?: true,
): Topik => ({ simbol, nama, judul, subjek, kelas, bentuk, langkah, coba, tambahan })

export const PETA: Topik[] = [
  // Kelas X
  t('Kh', 'Keaneka\u00adragaman hayati', 'Keanekaragaman hayati, klasifikasi, tumbuhan, dan hewan', 'biologi', ['X'], 'cerita', 3, 'Kelompokkan makhluk hidup dengan kunci determinasi, lalu bandingkan pilihanmu.'),
  t('Vr', 'Virus', 'Virus', 'biologi', ['X'], 'lab3d', 3, 'Rakit kapsid, lalu ikuti virus masuk dan memperbanyak diri di dalam sel.'),
  t('Bp', 'Bakteri, protista, jamur', 'Bakteri, protista, dan jamur', 'biologi', ['X'], 'simulasi', 3, 'Bandingkan bentuk dan ukurannya lewat mikroskop virtual.', true),
  t('Ek', 'Ekosistem', 'Ekosistem dan perubahan lingkungan', 'biologi', ['X'], 'cerita', 3, 'Susun jaring makanan, lalu hilangkan satu spesies dan baca akibatnya.'),
  t('Pg', 'Pengukuran', 'Pengukuran dan ketidakpastian', 'fisika', ['X'], 'simulasi', 3, 'Baca jangka sorong dan mikrometer, lalu hitung ketidakpastiannya.'),
  t('Ei', 'Energi dan iklim', 'Energi terbarukan dan perubahan iklim', 'fisika', ['X'], 'simulasi', 3, 'Atur sumber energi sebuah kota dan lihat emisinya berubah.'),
  t('At', 'Struktur atom', 'Struktur atom, konfigurasi elektron, dan tabel periodik', 'kimia', ['X'], 'lab3d', 3, 'Masuk ke dalam atom dan lihat bentuk orbital s, p, dan d.'),
  t('Mo', 'Mol dan stoikiometri', 'Mol, stoikiometri, dan persamaan reaksi', 'kimia', ['X'], 'simulasi', 3, 'Setarakan reaksi, lalu cari pereaksi yang habis lebih dulu.'),
  t('Rd', 'Redoks dan elektrolit', 'Reaksi redoks, tata nama, dan larutan elektrolit', 'kimia', ['X'], 'simulasi', 3, 'Tandai zat yang melepas dan menerima elektron, lalu uji larutan yang menghantarkan listrik.', true),
  t('Ik', 'Ikatan kimia', 'Ikatan kimia, kepolaran, dan interaksi antarpartikel', 'kimia', ['X', 'XI'], 'lab3d', 3, 'Dekatkan dua atom dan lihat elektronnya berpindah atau dipakai bersama.'),
  t('Ko', 'Koloid dan kimia unsur', 'Koloid, kimia unsur, dan kimia lingkungan', 'kimia', ['X', 'XI', 'XII'], 'cerita', 3, 'Arahkan cahaya ke larutan dan koloid, lalu bandingkan berkasnya.'),
  // Kelas XI
  t('Se', 'Struktur sel', 'Struktur sel dan organel', 'biologi', ['XI'], 'lab3d', 3, 'Buka sel lapis demi lapis dan tempatkan organel di posisinya.'),
  t('Tm', 'Transpor membran', 'Transpor membran dan osmosis', 'biologi', ['XI'], 'lab3d', 2, 'Tarik molekul melintasi membran dan cari mana yang butuh energi.'),
  t('Pm', 'Pembelahan sel', 'Pembelahan sel: mitosis dan meiosis', 'biologi', ['XI'], 'lab3d', 1, 'Pisahkan kromosom dengan tangan, lalu bandingkan mitosis dan meiosis.'),
  t('Sp', 'Sintesis protein', 'Sintesis protein: transkripsi dan translasi', 'biologi', ['XI'], 'lab3d', 2, 'Salin gen menjadi mRNA, lalu rangkai asam amino di ribosom.'),
  t('Jr', 'Jaringan', 'Jaringan tumbuhan dan hewan', 'biologi', ['XI'], 'lab3d', 3, 'Putar irisan akar, batang, dan kulit, lalu tebak jaringannya.', true),
  t('Or', 'Sistem organ', 'Sistem organ: gerak, pencernaan, peredaran darah, pernapasan, ekskresi, saraf dan hormon, imun, reproduksi', 'biologi', ['XI'], 'lab3d', 3, 'Ikuti aliran darah, udara, dan sinyal saraf di dalam tubuh.'),
  t('Ve', 'Vektor', 'Vektor', 'fisika', ['XI'], 'simulasi', 3, 'Tarik dua panah dan lihat resultannya terbentuk.'),
  t('Ki', 'Gerak', 'Kinematika: gerak lurus, parabola, dan melingkar', 'fisika', ['XI'], 'simulasi', 3, 'Lempar bola dan baca grafik posisi serta kecepatannya.'),
  t('Di', 'Hukum Newton', 'Dinamika gerak partikel dan hukum Newton', 'fisika', ['XI'], 'simulasi', 3, 'Dorong balok di lantai licin dan kasar, lalu tebak percepatannya.'),
  t('Ue', 'Usaha dan energi', 'Usaha dan energi', 'fisika', ['XI'], 'simulasi', 3, 'Lepaskan kereta luncur dan lihat energinya berganti bentuk.', true),
  t('Mi', 'Momentum dan impuls', 'Momentum dan impuls', 'fisika', ['XI'], 'simulasi', 3, 'Tabrakkan dua troli dan cocokkan momentum sebelum dan sesudahnya.', true),
  t('Ro', 'Rotasi benda tegar', 'Dinamika rotasi dan kesetimbangan benda tegar', 'fisika', ['XI'], 'lab3d', 3, 'Geser beban di batang yang berputar dan lihat putarannya berubah.', true),
  t('El', 'Elastisitas', 'Elastisitas dan hukum Hooke', 'fisika', ['XI'], 'simulasi', 3, 'Tarik pegas sampai melewati batas elastisnya dan baca grafiknya.', true),
  t('Gt', 'Getaran harmonik', 'Getaran harmonik sederhana', 'fisika', ['XI'], 'simulasi', 3, 'Ubah panjang tali dan massa bandul, lalu cari yang mengubah periodenya.', true),
  t('Fl', 'Fluida', 'Fluida', 'fisika', ['XI'], 'simulasi', 3, 'Tenggelamkan balok dan cari kapan ia mulai mengapung.'),
  t('Gb', 'Gelombang', 'Gelombang, bunyi, dan cahaya', 'fisika', ['XI'], 'simulasi', 3, 'Pertemukan dua gelombang dan lihat kapan keduanya saling menguatkan.'),
  t('Ao', 'Alat optik', 'Alat optik', 'fisika', ['XI'], 'simulasi', 3, 'Geser lensa sampai bayangannya tajam di layar.', true),
  t('Ka', 'Suhu dan kalor', 'Suhu dan kalor', 'fisika', ['XI'], 'simulasi', 3, 'Campur air panas dan dingin, lalu tebak suhu akhirnya.'),
  t('Td', 'Termo\u00addinamika', 'Termodinamika dan teori kinetik gas', 'fisika', ['XI'], 'lab3d', 2, 'Tekan piston yang terisolasi dan lihat partikel gas bergerak makin cepat.'),
  t('Gm', 'Bentuk molekul', 'Geometri molekul, VSEPR, dan hibridisasi', 'kimia', ['XI'], 'lab3d', 1, 'Tambah pasangan elektron bebas dan lihat sudut ikatannya menyempit.'),
  t('Lr', 'Laju reaksi', 'Laju reaksi dan teori tumbukan', 'kimia', ['XI'], 'simulasi', 3, 'Naikkan suhu dan hitung tumbukan yang berhasil.'),
  t('Ks', 'Kesetim\u00adbangan', 'Kesetimbangan kimia', 'kimia', ['XI'], 'simulasi', 3, 'Ganggu reaksi yang sudah setimbang dan lihat ke mana ia bergeser.'),
  t('Ab', 'Asam dan basa', 'Asam, basa, pH, penyangga, dan titrasi', 'kimia', ['XI'], 'simulasi', 3, 'Teteskan titran sampai warna indikator berubah, lalu baca kurva pH-nya.'),
  t('Tk', 'Termokimia', 'Termokimia', 'kimia', ['XI'], 'simulasi', 3, 'Putuskan dan bentuk ikatan, lalu hitung selisih energinya.'),
  t('Kl', 'Ksp dan sifat koligatif', 'Hasil kali kelarutan dan sifat koligatif larutan', 'kimia', ['XI', 'XII'], 'simulasi', 3, 'Tambahkan garam ke air dan cari kapan endapan muncul.'),
  // Kelas XII
  t('Dn', 'Materi genetik', 'Materi genetik: DNA, gen, dan kromosom', 'biologi', ['XII'], 'lab3d', 3, 'Buka heliks ganda DNA dan pasangkan basanya.', true),
  t('Mt', 'Metabolisme', 'Enzim, fotosintesis, dan respirasi sel', 'biologi', ['XII'], 'lab3d', 2, 'Ikuti energi dari cahaya di kloroplas sampai menjadi ATP di mitokondria.'),
  t('Pw', 'Pewarisan sifat', 'Pewarisan sifat: Mendel, pola hereditas, dan mutasi', 'biologi', ['XII'], 'simulasi', 3, 'Silangkan dua tanaman dan bandingkan hasilnya dengan papan Punnett.'),
  t('Ev', 'Evolusi', 'Evolusi dan seleksi alam', 'biologi', ['XII'], 'simulasi', 3, 'Ubah lingkungan dan lihat sifat mana yang bertahan setelah banyak generasi.'),
  t('Bt', 'Bioteknologi', 'Bioteknologi, pertumbuhan, dan perkembangan', 'biologi', ['XII'], 'cerita', 3, 'Ikuti PCR dan elektroforesis langkah demi langkah.'),
  t('Ls', 'Medan listrik', 'Listrik statis dan medan listrik', 'fisika', ['XII'], 'lab3d', 2, 'Letakkan muatan di ruang dan lihat garis medannya terbentuk.'),
  t('Dc', 'Arus searah', 'Listrik arus searah', 'fisika', ['XII'], 'simulasi', 3, 'Rangkai baterai, lampu, dan sakelar, lalu cari hubung singkatnya.'),
  t('Im', 'Induksi magnet', 'Kemagnetan dan induksi elektromagnetik', 'fisika', ['XII'], 'lab3d', 1, 'Gerakkan magnet di dalam kumparan dan lihat lampunya menyala.'),
  t('Ac', 'Arus bolak-balik', 'Arus bolak-balik', 'fisika', ['XII'], 'simulasi', 3, 'Putar fasor dan lihat beda fase tegangan dengan arus.'),
  t('Ge', 'Gelombang elektro\u00admagnetik', 'Gelombang elektromagnetik', 'fisika', ['XII'], 'lab3d', 2, 'Putar gelombangnya dan cari arah medan listrik, medan magnet, dan rambatnya.'),
  t('Id', 'Instrumen digital', 'Pengantar instrumen digital', 'fisika', ['XII'], 'simulasi', 3, 'Susun gerbang logika sampai lampu keluarannya menyala.'),
  t('Re', 'Relativitas', 'Relativitas khusus', 'fisika', ['XII'], 'lab3d', 2, 'Naikkan kecepatan kapal mendekati cahaya dan bandingkan dua jam.'),
  t('Ku', 'Fisika kuantum', 'Gejala kuantum: efek fotolistrik dan Compton', 'fisika', ['XII'], 'simulasi', 3, 'Ubah warna dan terang cahaya, lalu cari yang bisa melepaskan elektron.'),
  t('In', 'Fisika inti', 'Fisika inti dan radioaktivitas', 'fisika', ['XII'], 'simulasi', 3, 'Biarkan inti atom meluruh dan cari waktu paruhnya.'),
  t('Ec', 'Elektrokimia', 'Elektrokimia: sel Volta, elektrolisis, dan korosi', 'kimia', ['XII'], 'lab3d', 2, 'Pasang elektrode dan jembatan garam, lalu ikuti jalan elektron dan ionnya.'),
  t('Og', 'Kimia organik', 'Kimia organik: hidrokarbon, gugus fungsi, dan isomer', 'kimia', ['XII'], 'lab3d', 2, 'Putar dua molekul dengan rumus sama dan cari bedanya.'),
  t('Po', 'Polimer dan biomolekul', 'Polimer dan biomolekul', 'kimia', ['XII'], 'cerita', 3, 'Sambung monomer satu per satu sampai menjadi rantai panjang.'),
  t('Gr', 'Gravitasi dan tata surya', 'Gravitasi, hukum Kepler, dan tata surya', 'fisika', [], 'simulasi', 3, 'Lempar planet ke orbit dan uji hukum Kepler.'),
]

export const jumlah = (subjek: Subjek) => PETA.filter((p) => p.subjek === subjek).length

export type Saringan = { subjek: Subjek | null; kelas: Kelas | null; cari: string }
export const cocok = (p: Topik, s: Saringan) =>
  (!s.subjek || p.subjek === s.subjek) &&
  (!s.kelas || p.kelas.includes(s.kelas)) &&
  s.cari
    .toLowerCase()
    .split(/\s+/)
    .every((kata) => `${p.simbol} ${p.nama} ${p.judul}`.replaceAll('\u00ad', '').toLowerCase().includes(kata))
