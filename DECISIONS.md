# DECISIONS.md

Keputusan yang menyimpang dari master prompt atau yang akan memengaruhi fase berikutnya. Yang terbaru ditambahkan di bawah.

## Fase 0, 23 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Latar terang | Biru es `#E8F4FE`, bukan krem | Diturunkan dari maskot. Krem bertabrakan dengan birunya dan sudah sangat umum |
| Font | Dua keluarga, bukan tiga | Archivo variabel mencakup judul kondensed dan teks |
| Warna opsi D | Putih, bukan hijau | Hijau dipakai untuk "Benar" |
| Label kapital dan bernomor | Tidak dipakai | Sulit dibaca, dan urutannya tidak berarti apa-apa |
| Vanta | Diganti latar shader di kanvas yang sama | Vanta membuat kanvas WebGL kedua, padahal batasnya satu kanvas aktif |
| Tailwind | Ditunda ke Fase 1 | Belum dibutuhkan untuk contoh gaya. Nanti dipetakan ke token yang sama |
| Penguji | `node --test` untuk sekarang | Node 24 menjalankan TypeScript langsung. Pindah ke Vitest saat ada uji komponen |
| Bonus kecepatan di kuis | Dihapus | Menghukum siswa yang berpikir pelan dan yang memakai gestur |
| Urutan kerja | Misi mitosis diuji ke 5 siswa sebelum landing page penuh | Risiko terbesar ada di cara belajar, bukan di halaman depan |

## Cakupan materi, 23 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Cakupan | Seluruh Biologi, Fisika, dan Kimia SMA: 54 topik di [peta.ts](src/materi/peta.ts) | Permintaan pemilik. Tiga modul awal hanya percobaan |
| Bentuk modul | Lab 3D, simulasi, atau cerita visual, dipilih per topik | 3D mahal dibuat dan tidak selalu membantu. Tiga bentuk ini membuat 54 topik masuk akal dikerjakan |
| Susunan menu | Per topik, kelas sebagai saringan | Penempatan kelas berbeda antara Kurikulum Merdeka dan K13 |
| Topik tambahan | 10 topik di luar PDF pemilik, ditandai `tambahan` di data | Diajarkan di SMA tetapi belum ada di PDF. Perlu dikonfirmasi guru |
| Hero | Sel, magnet, dan molekul bergantian di satu kanvas | Hero berisi sel saja memberi kesan situs Biologi |
| Gaya | Usulan Gabungan: hero Semesta, bagian belajar Kertas | Mengikuti pembagian lapisan di master prompt. Es tidak lagi ada di pemilih; tersimpan di commit `104f2f5` |

## Halaman depan dan gerak, 23 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gulir | Lenis, dijalankan oleh putaran bingkai Motion | Gulir lama melompat 100 px lalu diam. Satu putaran untuk keduanya membuat gulir dan animasi selalu sebingkai |
| GSAP | Belum dipasang. Animasi gulir memakai Motion | Motion sudah ada dan mencakup semua yang dibutuhkan. Dua pustaka animasi menambah unduhan tanpa hasil yang terlihat |
| Pembuka | Satu penyelaman menerus: magnet, sel, molekul air | Menunjukkan tiga mata pelajaran sekaligus satu gagasan: alam yang sama dilihat pada skala berbeda |
| Pemilih gaya | Dihapus bersama varian Semesta dan Kertas yang murni | Halaman sungguhan tidak bisa dirancang untuk tiga gaya sekaligus. Ketiganya masih ada di commit `92b6098` |
| Resolusi 3D | Turun sendiri bila rata-rata bingkai di atas 24 ms | Laptop sekolah umumnya memakai grafis terintegrasi |

### Kehalusan gulir

Chrome 1440 x 900, roda mouse dari atas sampai bawah, AMD Radeon terintegrasi, build produksi. Baris "sebelum" diukur di server pengembangan.

| Kondisi | Bingkai tanpa gerakan | Lompatan terbesar | Bingkai di atas 20 ms |
| --- | --- | --- | --- |
| Sebelum | 372 dari 424 | 100 px | 4 |
| Kunjungan pertama | 9 dari 1.107 | 80 px | 6, terlama 250 ms |
| Kunjungan berikutnya | 14 dari 1.118 | 19 px | 1, terlama 33 ms |
| CPU diperlambat 4 kali | 2 dari 1.020 | 44 px | 449, terlama 133 ms |

Jeda 250 ms pada kunjungan pertama adalah Chrome yang menyusun shader gambar 2D. Hasilnya disimpan Chrome, jadi tidak terulang.

**Belum diuji:** HP sungguhan, touchpad, layar 120 Hz, dan laptop RAM 4 GB.

## Satu gaya dan maskot 3D, 23 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gaya | Kertas untuk semua halaman; lapisan angkasa, Instrument Serif, dan Archivo dihapus | Permintaan pemilik. Menggantikan usulan Gabungan di atas |
| Maskot dan logo | Dibuat ulang sebagai model 3D dari kode | Permintaan pemilik. Menggantikan aturan lama "jangan menggambar ulang maskot". Tanpa berkas model, jadi tidak ada unduhan tambahan selain kodenya |
| Orbit di badan Vira | Tidak dibawa ke versi 3D; atom kecil di jarinya tetap | Orbit terbaca sebagai tema angkasa |
| Tampilan 3D kecil | Satu konteks WebGL melukis semuanya, dan hanya yang terlihat di layar | Peramban membatasi jumlah konteks, dan laptop sekolah umumnya memakai grafis terintegrasi |
| Potret | Gambar diam dirender dari model yang sama lewat `npm run potret` | Tampil sebelum 3D siap dan di peramban tanpa WebGL |

### Kehalusan gulir setelah perubahan

Cara ukurnya sama dengan tabel sebelumnya, build produksi.

| Kondisi | Bingkai di atas 20 ms | Terlama |
| --- | --- | --- |
| Kunjungan pertama, tiga kali ukur | 4 sampai 7 dari sekitar 1.130 | 100 sampai 233 ms |
| Kunjungan berikutnya | 0 dari 1.135 | 17 ms |
| CPU diperlambat 4 kali | 493 dari 833 | 233 ms |

Pada CPU yang diperlambat, hasilnya lebih berat daripada versi sebelumnya (terlama 133 ms): separuh bingkai berjalan sekitar 30 per detik.

Dua hal yang dipelajari dari jeda pertama, yang awalnya sampai 617 ms:

- Penyebab terbesarnya gradien radial pada bola lampu kemajuan yang lebarnya hanya belasan piksel, bukan 3D. Diganti gambar datar, jedanya di bagian Lab turun menjadi 150 ms.
- Model 3D kecil digambar sekali di belakang layar setelah pembuka siap. Tanpa itu ada 9 sampai 14 bingkai lambat.

## Terbuka

| Topik | Yang perlu diputuskan | Tenggat |
| --- | --- | --- |
| Peta 54 topik | Guru memeriksa topik yang kurang dan kelas tiap topik. Dokumen kurikulum resmi belum bisa dibuka | Sebelum Fase 9 |
| Penyedia AI untuk Vira | Ketentuan Gemini API melarang aplikasi untuk pengguna di bawah 18 tahun. OpenAI dan Anthropic mengizinkan dengan syarat, tetapi baru dibaca lewat ringkasan pencarian. Baca ketentuan aslinya sebelum memilih | Sebelum fase Vira |
| Akun tamu Supabase | Batas bawaan login anonim 30 per jam per alamat IP. Satu kelas di Wi-Fi sekolah bisa melewatinya | Sebelum fase akun |
| Nama maskot | "Vira" menunggu konfirmasi pemilik | Sebelum rilis |
| Logo untuk cetak | Versi vektor dari logo 3D | Sebelum rilis |
| Pemeriksa materi | Satu guru per mata pelajaran. Sampai diperiksa, isi ditandai `reviewStatus: "needs-review"` | Sebelum uji siswa |
| Izin uji siswa | Persetujuan sekolah dan orang tua | Sebelum uji siswa |

## Percobaan gestur

Pertanyaannya: apakah cubit lalu geser cukup andal dan cepat di laptop kelas menengah?

| Yang diperiksa | Hasil |
| --- | --- |
| Kecepatan di laptop pengembang (AMD Radeon terintegrasi, foto sebagai pengganti kamera) | Sekitar 22 deteksi per detik, 14 ms per deteksi, 21 ms pada persentil 95, memakai GPU |
| Kursor mengikuti telunjuk | Ya, pada foto |
| Seret dengan mouse | Berhasil |
| Izin ditolak dan kamera tidak ada | Pesan muncul, mouse tetap bisa dipakai |
| Cubit dan geser dengan tangan sungguhan | **Belum diuji** |
| HP dan laptop RAM 4 GB | **Belum diuji** |

**Ukuran unduhan:** WASM 3,84 MB (gzip), model 7,82 MB, JavaScript 133 KB (gzip), totalnya sekitar 11,8 MB. Itu di atas anggaran 5 MB per modul. Karena itu pelacak hanya dimuat saat siswa menyalakan gestur, dan perlu di-cache setelah unduhan pertama.

`src/spike-gestur/` adalah kode sekali pakai. Yang dipakai seterusnya hanya `src/engine/tangan.ts` dan angka di atas; pelacak untuk halaman lain ada di `src/engine/pelacak.ts`.

## Modul pertama: pembelahan sel, 23 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Fase 1 | Diganti menjadi tiga modul lengkap. Pohon Induk dibatalkan | Permintaan pemilik |
| Alamat | Satu halaman HTML per modul, bagiannya memakai `#` | Tidak butuh pustaka rute, dan tombol kembali tetap bekerja |
| Tebakan | Wajib sebelum model muncul, tidak dinilai | Menebak dulu membuat hasil percobaan lebih diingat (konsep.md Bagian 4) |
| Tugas percobaan | Dicentang 0,4 detik setelah siswa berhenti menggeser | Tidak tercentang hanya karena terlewati saat waktu diputar |
| Lewati percobaan | Boleh, tetapi lampunya tidak menyala kecil | Siswa yang mengulang tidak dipaksa, dan lampu tetap jujur |
| Soal di bagian | Boleh mencoba lagi. Lampu hanya menghitung jawaban pertama tanpa petunjuk | Salah menjadi kesempatan belajar, bukan hukuman |
| Kemajuan | Disimpan di `localStorage` | Akun baru ada di Fase 3. Berganti peranti berarti mulai lagi |
| Jumlah kromosom di model | 4 (dua pasang), bukan 46 | Bisa dihitung dengan mata. Merah dari ibu, biru dari ayah |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax Biology 2e (bab 10, 11, 13.2, dan 43.3). Panjang kromosom dari NCBI, GRCh38.p14. **Semuanya belum diperiksa guru.** Yang tidak berasal dari kedua sumber itu, jadi paling perlu diperiksa:

- Tebal tiap tingkat gulungan (700, 30, 11, dan 2 nm), dan serat 30 nm sebagai tahap tersendiri
- Letak sentromer dan cerita singkat tiap kromosom di kariotipe
- Lima tahap profase I, dan urutan pembentukan sel kelamin pada tumbuhan
- Jumlah kromosom padi (24) dan anjing (78), serta angka 70 triliun kombinasi

### Pengukuran halaman modul

Build produksi. Lighthouse simulasi HP, sekali ukur: performa 69, aksesibilitas 100, praktik baik 100, SEO 92, LCP 2,3 detik, CLS 0, Total Blocking Time 1,8 detik.

| Menggulir bagian Mitosis | Median | p95 | Bingkai di atas 34 ms |
| --- | --- | --- | --- |
| Laptop, 1440 x 900 | 16,7 ms | 16,8 ms | 5 dari 671 |
| Lebar HP, CPU diperlambat 4 kali | 16,7 ms | 33,4 ms | 23 dari 574 |

Pada profil Chrome yang masih kosong, ada satu bingkai sekitar 0,4 detik saat pertama kali menggulir melewati fase M. Jedanya tetap ada walau model disembunyikan dan tidak berulang saat digulir lagi. Penyebabnya belum ditemukan.

**Belum diuji:** HP sungguhan, pembaca layar, dan siswa sungguhan.

## Permainan Jelajah Sel, 23 Desember 2026

Diperbarui di hari yang sama setelah dicoba pemilik.

Empat ruang yang dimasuki berurutan: sitoplasma, untai DNA, kromosom, lalu pembelahan. Siswa mencari bagian, membuka pilinan DNA, memasangkan basa, dan menjalankan keenam tahap pembelahan sendiri.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Waktu | Kendali tangan dipakai sekarang di satu permainan, tidak menunggu Fase 4 | Permintaan pemilik. Fase 4 tetap ada untuk kalibrasi dan modul lain |
| Gerakan tangan | Enam gerakan, satu tugas untuk tiap gerakan: tunjuk, buka telapak, cubit, dua jari, kepal, jempol | Versi pertama hanya mencubit, dan pemilik merasa pergerakannya membingungkan. Cubit sebentar dan cubit lama dulu berarti dua hal berbeda |
| Bergerak | Tunjuk satu bagian sampai garisnya penuh, lalu kamera terbang ke sana dan berhenti sendiri. Dua jari mengantar ke bagian berikutnya | Siswa memilih tujuan, bukan menyetir. Salah arah tidak mungkin membuatnya tersesat |
| Mouse, sentuh, keyboard | Geser untuk menoleh, klik bagian untuk terbang ke sana, klik lagi untuk memeriksa. Ada tombol Maju, Mundur, dan Bagian berikutnya | Siswa tanpa kamera memainkan misi dan pertanyaan yang sama |
| Latihan | Sebelum misi, tiap gerakan yang dipakai di ruang itu diminta satu per satu. Baru lanjut setelah terbaca, dan gerakan yang salah disebut namanya. Yang sudah dilatih tidak diulang di ruang yang sama, dan latihan bisa dilewati | Permintaan pemilik |
| Gerakan dan materi | Di ruang pembelahan, gerakannya meniru tahapnya: kepal memadatkan kromosom, telapak membuka selubung inti, cubit menjejerkan, dua jari memisahkan kromatid, kepal menutup selubung baru, cubit menjepit sel | Tahapnya diingat lewat tangan, dan layar akhir mengulangnya sebagai ringkasan |
| Terlalu cepat | Memisahkan kromatid sebelum keempat kromosom berjejer ditolak, dengan penjelasan bahwa sel masih menunggu | Menggambarkan pemeriksaan sebelum anafase |
| Tersesat | Nama bagian di daftar misi mengantar kamera ke sana, dan kamera berputar balik di tepi ruang | Tujuannya mengenal bagian sel, bukan menguji kemampuan terbang |
| Penilaian | Tidak ada waktu dan nyawa. Layar akhir menghitung jawaban yang tepat pada percobaan pertama | Sama dengan aturan soal di modul |
| Lampu modul | Permainan tidak menyalakan lampu | Lampu hanya untuk percobaan dan soal di modul |
| Headset VR dan suara | Tidak dibuat | Tidak diminta, dan HP siswa menjadi sasaran utama |
| Kamera | Gambarnya diolah di peranti dan tidak dikirim. Model pelacaknya diunduh dari server Google saat kamera dinyalakan | Total sekitar 12 MB. Sekolah yang memblokir server itu tidak bisa memakai gerakan tangan |

Yang berasal dari pengetahuan umum, bukan dari sumber modul, jadi paling perlu diperiksa guru: telomer sebagai ujung tali sepatu, jumlah ikatan hidrogen tiap pasangan basa, dan mitokondria yang terbagi ke kedua sel anak. Ukuran dan jarak di dalam ruang tidak sesuai skala.

### Pengukuran permainan

Server pengembangan, 1440 x 810, laptop pengembang, sekali ukur, dengan pelacak tangan tiruan. Beban pelacak aslinya tidak ikut terukur.

| Kondisi | Median | p95 | Terlama |
| --- | --- | --- | --- |
| Latihan, dengan dua tangan 3D | 16,7 ms | 16,8 ms | 16,8 ms |
| Terbang di dalam sel | 16,7 ms | 16,8 ms | 16,8 ms |
| Memadatkan kromosom lalu membuka selubung | 16,7 ms | 16,8 ms | 16,8 ms |
| Ketiganya, CPU diperlambat 4 kali | 16,7 sampai 33,3 ms | 33,3 sampai 66,7 ms | 233 ms |

Keempat ruang diselesaikan otomatis dengan enam gerakan tangan tiruan, dan sekali lagi lewat daftar misi saat gerak dikurangi. Mouse diuji di ruang 1, 2, dan 4, keyboard di ruang 1 dan 4, dan sentuhan di awal ruang 1 dan seluruh ruang 4. Pelacak yang asli dicoba dengan foto contoh dan mengenali tunjuk, buka telapak, dua jari, dan kepal. Cubit belum dicoba dengan pelacak asli karena tidak ada fotonya.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul kedua: induksi magnet, 23 Desember 2026

Lima bagian (fluks, Faraday, Lenz, generator, transformator), 20 soal di dalam bagian, dan 10 soal uji akhir. Kode halaman modul ikut berubah: ada blok rumus dengan hitungan langkah demi langkah, yang belum dibutuhkan pembelahan sel.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Hitungan | Satu berkas fungsi murni, [gerak.ts](src/modul/induksi-magnet/gerak.ts), dipakai model, grafik, dan permainan | Angka di layar selalu cocok dengan gerak modelnya, dan bisa diuji |
| Arah arus | Selalu disebut dari sisi magnet | "Searah jarum jam" tidak berarti apa-apa tanpa tempat melihatnya |
| Sumber DC di trafo | Bisa dipilih, dan lampunya padam | Salah paham yang paling umum di bagian ini |
| Fluks yang ditampilkan | Miliweber di model, weber di rumus | Angkanya terbaca tanpa pangkat |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax College Physics 2e (bab 23) dan University Physics jilid 2 (13.2), sejarah Faraday dari American Physical Society, dan tegangan jaringan dari Direktorat Jenderal Ketenagalistrikan. **Semuanya belum diperiksa guru.** Yang tidak berasal dari sumber itu, jadi paling perlu diperiksa:

- Contoh di sekitar siswa: gitar listrik, pembaca kartu, dan pengisi daya nirkabel
- Tabel perbandingan kuat medan dalam tesla
- Lama jatuh magnet di tiga pipa: urutannya benar, tetapi besar hambatannya hanya peragaan
- Contoh pengiriman 20 megawatt lewat kabel 2 ohm: angkanya contoh, hitungannya mengikuti P = I²R

## Permainan Nyalakan Kota, 23 Desember 2026

Lima ruang: medan magnet, kumparan, kumparan yang melawan, pembangkit listrik, lalu jalur ke kota. Badai memadamkan satu kota, dan siswa menghasilkan listriknya sendiri sampai rumah terakhir menyala.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Mesin permainan | Dipindah ke `src/modul/jelajah/` dan dipakai dua permainan | Latihan, gerakan tangan, dan perbaikannya cukup ditulis sekali |
| Gerakan dan materi | Kepal menggenggam magnet, cubit memutar engkol, dua jari menambah lilitan, tunjuk mengirim listrik lewat menara. Di ruang Lenz siswa menjadi kumparannya: telapak menolak magnet yang mendekat, kepal menahan magnet yang pergi | Hukumnya dirasakan lewat tangan, bukan hanya dibaca |
| Lampu besar | Baru bisa menyala di 400 lilitan. Laju magnet dibatasi | Tanpa batas itu, kocokan yang sangat cepat menyalakannya di 100 lilitan, dan peran lilitan tidak terlihat |
| Sebelum menjawab dengan tangan | Gerakan yang sudah tertahan sejak langkah sebelumnya tidak dihitung | Telapak yang sedang istirahat dulu langsung menjawab pertanyaan pertama |
| Menahan spasi atau mouse | Berhenti di akhir langkah | Dulu satu kali tahan melewati beberapa langkah sekaligus |
| Penilaian, waktu, lampu modul | Sama dengan Jelajah Sel | |

### Pengukuran

Server pengembangan, 1440 x 810, laptop pengembang, sekali ukur, dengan pelacak tangan tiruan. Median 16,7 ms dan p95 16,8 ms di ruang medan, kumparan, dan kota. Dengan CPU diperlambat 4 kali, median tetap 16,7 ms, p95 paling tinggi 33,3 ms saat terbang di medan, dan satu bingkai terlama 150 ms.

Kelima ruang diselesaikan otomatis dengan mouse, dengan gerakan tangan tiruan, dan dengan sentuhan di lebar HP. Keyboard diuji di ruang 2 dan 5, dan daftar misi dengan gerak dikurangi di semua ruang. Pemeriksaan axe tidak menemukan pelanggaran di halaman modul (terang dan gelap), ruang 1 dan 3 (terang), dan ruang 5 (gelap).

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul ketiga: bentuk molekul, 24 Desember 2026

Lima bagian (domain elektron, pasangan bebas, bentuk, sudut, kepolaran), 20 soal di dalam bagian, dan 10 soal uji akhir. **Kode halaman modul dan format datanya tidak berubah** (`Modul.tsx`, `Model.tsx`, `Soal.tsx`, `jenis.ts`). Yang bertambah hanya gaya untuk alat kecilnya dan satu perbaikan label. Jadi syarat Fase 1 di [konsep.md](docs/konsep.md) terpenuhi: format datanya cukup untuk ketiga mata pelajaran.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Susunan domain | Dihitung sebagai titik-titik yang saling menolak di permukaan bola ([susunan.ts](src/modul/bentuk-molekul/susunan.ts)), bukan gambar yang dihafal | Siswa bisa mendesakkan semuanya ke satu sisi dan melihatnya kembali sendiri ke susunan yang sama |
| Kekuatan dorong pasangan bebas | 1,245 kali pasangan ikatan | Satu angka ini memberi 107° untuk NH₃ dan 104,5° untuk H₂O sekaligus. **Angka peragaan, bukan tetapan kimia** |
| Sudut SO₂, SF₄, dan ClF₃ | Memakai hasil pengukuran, bukan hitungan di atas | Teori VSEPR menebak arah, bukan angka yang tepat. Bagian 4 mengatakannya terus terang, dengan H₂S sebagai contoh |
| Hibridisasi sp³d dan sp³d² | Tetap diajarkan, dengan catatan bahwa orbital d hampir tidak berperan | Masih dipakai buku SMA, tetapi hitungan yang lebih baru tidak mendukungnya |
| Kepolaran | Molekulnya ditaruh di medan listrik, dan yang polar berputar | Panah tarikan saja masih abstrak. Yang diam dan yang berputar langsung terlihat bedanya |
| Bentuk V | Dua contoh: SO₂ dengan tiga domain dan H₂O dengan empat | Supaya siswa tidak mengira bentuk V selalu berasal dari empat domain |
| Sudut pandang awal | Dipilih per molekul, dan dijaga oleh satu tes | Dengan satu sudut pandang untuk semua, hidrogen ketiga metana dan amonia tersembunyi penuh di balik atom pusatnya. Siswa akan menghitung ikatannya kurang satu |
| Angka yang sedang berjalan | Ditulis ulang di label yang sama ([label.ts](src/scenes/label.ts)). Berlaku di semua modul dan permainan | Dulu setiap angka baru membuat label baru yang memudar masuk, jadi angkanya tidak terbaca selama bergerak |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax Chemistry 2e (bagian 7.3, 7.6, 8.2, 10.1, dan 11.3), momen dipol dari NIST, dan beberapa artikel Wikipedia untuk sudut hasil pengukuran, sejarah VSEPR, dan bagian "Tahukah kamu". Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Nama bentuk dalam bahasa Indonesia, misalnya jungkat-jungkit dan bipiramida segitiga. Sumbernya berbahasa Inggris
- SO₂ dan SO₃ digambar dengan ikatan rangkap dua ke semua O. OpenStax menggambar SO₂ dengan resonansi
- Minyak dan air dijelaskan dari kuatnya tarikan antarmolekul saja, tanpa entropi
- Contoh cangkang telur dan kapur, serta perbandingan ukuran atom oksigen dan karbon di permainan
- Ukuran atom dan awan elektron di model dipilih supaya mudah dibaca, tidak menurut skala

## Permainan Rakit Molekul, 24 Desember 2026

Lima ruang: dalam tetes air, awan elektron, meja rakit, galeri bentuk, lalu piring berminyak. Ceritanya dibuka oleh sepiring sisa gorengan yang tidak mempan dibilas air, dan ditutup oleh sabun yang mengangkat minyaknya.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gerakan dan materi | Tangan meniru jawabannya. Telapak bermuatan negatif dan mendorong elektron, dua jari memberi sepasang elektron, cubit memasang atom, satu telunjuk untuk bentuk lurus dan dua jari untuk bentuk V, kepal menggosok spons | Bentuk dan tolakannya dirasakan lewat tangan |
| Tebakan bentuk | Molekulnya mulai dari keadaan berdesakan. Tebakan yang meleset hanya menggoyangkannya dan memunculkan alasannya, lalu siswa mencoba lagi. Setelah tepat, semua domainnya saling dorong sampai bentuk akhirnya, baru angka sudutnya tampil | Siswa melihat bentuk itu terjadi, bukan hanya diberi tahu |
| Tebakan XeF₂ | Molekulnya diputar agak menyamping | Dari depan hanya dua dari tiga pasangan bebasnya yang terlihat, padahal teksnya menyebut tiga |
| Label saat latihan telapak dan kepal | "Membuka" dan "Menutup", bukan angka sudut | Angka latihan bisa terbaca sebagai sudut amonia yang sebenarnya |
| Peragaan yang masih berjalan | Pita tugas dan tombol jawaban meredup sampai selesai. Berlaku di ketiga permainan | Tanpa itu, soal berikutnya tampak sudah bisa dijawab |
| Laptop berlayar pendek | Daftar misi menepi saat kartu jawaban tangan tampil. Berlaku di ketiga permainan | Di 1366 x 640 kartu Vira menutupi daftarnya |
| Kode bersama | `panah` pindah ke [tinta.ts](src/scenes/tinta.ts) dan `tulis` ke [kendali.tsx](src/modul/kendali.tsx) | Dipakai modul magnet dan modul molekul |
| Penilaian, waktu, lampu modul | Sama dengan Jelajah Sel | |

### Pengukuran modul ketiga

Server pengembangan, 1280 x 760, laptop pengembang, sekali ukur, dengan pelacak tangan tiruan. Median 16,7 ms dan p95 16,8 ms di empat adegan terberat. Dengan CPU diperlambat 4 kali, median tetap 16,7 ms, p95 33,3 ms, dan satu bingkai terlama 167 ms.

Kelima ruang diselesaikan otomatis dengan mouse, dengan gerakan tangan tiruan, dan dengan gerak dikurangi. Keyboard diuji di ruang 2, 3, dan 5, dan sentuhan di lebar HP di ruang yang sama. Di halaman modulnya, kelima bagian dan uji akhir diselesaikan otomatis di laptop dan di lebar HP sampai kelima lampunya menyala di halaman depan. Pemeriksaan axe tidak menemukan pelanggaran di halaman modul maupun permainan, di tema terang dan gelap.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul keempat: transpor membran, 24 Desember 2026

Modul pertama dari sembilan modul prioritas. Lima bagian (membran sel, difusi, osmosis, transpor aktif, transpor vesikel), 20 soal di dalam bagian, dan 10 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Benang merah | Diare dan oralit, dari pertanyaan pembuka sampai permainannya | Dekat dengan siswa, dan satu kejadian ini memakai semua jenis transpor |
| Model sel di osmosis | Volume dihitung dari kadar garam ([hitung.ts](src/modul/transpor-membran/hitung.ts)). Sel darah merah pecah di bawah 0,45% | Siswa menggeser satu kadar dan melihat pecah, normal, dan mengerut sebagai satu rangkaian. **Hitungan sederhana, bukan data klinis** |
| Percobaan kentang | Data contoh dengan titik seimbang di 0,3 M | Siswa menaksir titik isotonik dari grafiknya sendiri. **Bukan hasil pengukuran kami** |
| Salah paham yang dituju | Protein selalu butuh energi, ukuran adalah satu-satunya penentu, air ikut dipompa | Ketiganya dibahas lewat tebakan, model, dan soal |
| Penjelasan pembuka blok | Istilahnya kini bisa diketuk seperti di isi materi, dan tanda bacanya tidak lagi jatuh sendirian ke baris berikutnya. Berlaku di semua modul | Istilah baru sering muncul pertama kali di kalimat pembuka |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax Biology 2e bagian 5.1 sampai 5.4 dan beberapa artikel Wikipedia. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Penjelasan oralit dan diare, termasuk pesan untuk tetap ke dokter, sebaiknya juga dibaca tenaga kesehatan
- Batas 0,45% untuk sel darah merah yang pecah, dan perbandingan 0,9% dengan isi sel
- Rumus potensial zat terlarut dan contoh hitungannya: gula 0,1 M pada 27 °C menjadi −2,49 bar
- Istilah Indonesia seperti protein pembawa, kotranspor, dan transpor vesikel
- Ukuran, warna, dan jumlah molekul di model dipilih supaya mudah dibaca, tidak menurut skala

## Permainan Misi Oralit, 24 Desember 2026

Lima ruang: dinding sel usus, gerbang membran, aliran darah, ruang mesin, lalu sel darah putih. Ceritanya dibuka oleh adik yang lemas karena diare, dan ditutup saat ia segar lagi.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gerakan dan materi | Tangan meniru cara zatnya lewat. Telapak membiarkan zat menyebar, dua jari membuka kanal dan membawa dua zat sekaligus, cubit mengantar satu per satu, kepal memompa tuas dan membungkus bakteri | Mana yang butuh tenaga terasa di tangan |
| Pompa | Tiga natrium dan dua kalium diangkut sendiri pada putaran pertama, lalu tiga putaran berikutnya cukup dengan tuas | Urutannya dikerjakan sekali dengan pelan, sesudah itu terlihat sebagai mesin yang terus berputar |
| Jarak tuas | Kira-kira satu naik turun tiap putaran | Jarak semula melelahkan saat diuji dengan tangan tiruan |
| Mencubit setelah terbang | Memeriksa bagian yang baru didatangi, di mana pun tangannya, kecuali cubitannya tepat di tanda tanya lain. Berlaku di semua permainan | Tangan sering masih di tempat ia menunjuk, dan cubitannya malah menerbangkan siswa ke bagian lain |
| Daftar misi | Langkah yang babaknya sama ditulis dengan tugasnya | Tanpa itu, empat baris berturut-turut hanya berbunyi "Pompa Na⁺/K⁺" |
| Kode bersama | Menyeret benda ke tujuannya pindah ke [seret.ts](src/modul/jelajah/seret.ts) | Dipakai Rakit Molekul dan Misi Oralit |
| Penilaian, waktu, lampu modul | Sama dengan Jelajah Sel | |

### Pengukuran modul keempat

Server pengembangan, laptop pengembang, sekali ukur, dengan mouse. Median 16,7 ms dan p95 16,8 ms di kelima ruang pada 1366 x 768. Di lebar HP dengan CPU diperlambat 4 kali, median tetap 16,7 ms, dan p95 paling lama 33,4 ms di ruang aliran darah.

Kelima ruang diselesaikan otomatis dengan mouse dan dengan gerakan tangan tiruan, termasuk latihannya. Ruang 2 sampai 5 diselesaikan dengan keyboard, dua di antaranya dengan gerak dikurangi. Dengan sentuhan di lebar HP, ruang 2, 3, dan 5 diselesaikan, sedangkan ruang 1 sampai semua bagiannya ditemukan dan ruang 4 sampai soal ketiga. Kelima bagian modul dan uji akhirnya diselesaikan otomatis. Pemeriksaan axe tidak menemukan pelanggaran di halaman modul maupun permainan, di tema terang dan gelap.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul kelima: sintesis protein, 24 Desember 2026

Enam bagian (gen dan pesannya, transkripsi, pematangan mRNA, kode genetik, translasi, mutasi), 24 soal di dalam bagian, dan 12 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Benang merah | Insulin, dari gennya sampai proteinnya bekerja | Satu gen diikuti dari awal sampai akhir, dan siswa mengenal penyakitnya |
| Urutan basa | Asli, dari gen insulin (NM_000207) dan beta-globin (NM_000518) manusia. Pesannya dipendekkan di tengah | Kodon yang dibaca siswa sungguh menghasilkan asam amino itu |
| Hitungan kodon dan mutasi | Diterjemahkan oleh kode ([hitung.ts](src/modul/sintesis-protein/hitung.ts)), bukan ditulis tangan | Semua kemungkinan di Bengkel mutasi benar, termasuk yang tidak kami bayangkan |
| Tonjolan basa | Dua untuk A, T, dan U, tiga untuk G dan C | Sama dengan jumlah ikatan hidrogennya, jadi pasangan yang keliru terlihat tidak pas |
| Alat kecil | Tujuh, dari menyalin cetakan sampai menulis nama dengan asam amino | Tiap aturan dikerjakan sendiri sebelum soal |
| Salah paham yang dituju | Gen berubah menjadi protein, tiap sel punya gen berbeda, semua mutasi merugikan | Dibahas lewat tebakan, model, dan soal |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax Biology 2e, NCBI, UniProt, MedlinePlus, dan beberapa artikel Wikipedia. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Penomoran kodon beta-globin menghitung metionin pertama sebagai nomor 1, jadi mutasi sel sabit ada di kodon ke-7. Banyak buku menulisnya sebagai asam amino ke-6
- Penjelasan sel sabit, talasemia, dan insulin sebaiknya juga dibaca tenaga kesehatan
- Laju ribosom di Hitung pabrikmu memakai angka E. coli, 20 asam amino tiap detik
- Istilah Indonesia seperti tudung, ekor poli-A, penyambungan alternatif, dan geser bingkai
- Ukuran mesin dan jaraknya di model dipilih supaya mudah dibaca, tidak menurut skala

## Permainan Pabrik Insulin, 24 Desember 2026

Enam ruang: inti sel beta, meja salin, meja sunting, ribosom, jalur pengiriman, lalu klinik gen. Siswa baru makan nasi, gula darahnya naik, dan simpanan insulinnya menipis.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gerakan dan materi | Dua jari membuka DNA dan menjadi gunting, cubit mengantar basa dan tRNA, kepal menarik mesin penyalin dan melipat rantai, telapak mendorong mRNA keluar dan melepas insulin | Tangan meniru kerja mesinnya |
| Keping yang keliru | Kembali ke rak dengan alasannya. Di klinik, asam amino yang salah terbentuk dulu sebentar | Siswa melihat akibatnya, bukan hanya tahu bahwa itu belum tepat |
| Cincin penanda | Menandai tempat yang kosong, bukan keping yang benar | Jawabannya tidak bocor |
| Rak | Kepingnya juga berupa tombol dan huruf di papan ketik | Semua langkah bisa dikerjakan tanpa menyeret |
| Klinik gen | Rantai barunya tertutup tanda tanya sampai dijawab | Panjang rantainya membocorkan jawaban |
| Tanda tanya di inti sel | Penandanya di permukaan nukleolus, dan kamera mulai lebih rendah | Sebelumnya tidak ada tanda tanya yang terlihat dari tempat mulai |
| Empat jawaban | Dua baris yang sama lebar, di semua permainan | Jawaban keempat membentang selebar kotak, dan gambar tangannya membesar |
| Kode bersama | Kamera dan panggung ruang kerja pindah ke [panggung.ts](src/modul/jelajah/panggung.ts) | Dipakai Misi Oralit dan Pabrik Insulin |
| Kartu permainan di halaman depan | Satu besar, dua di sampingnya, sisanya berpasangan di bawah | Lima kartu, dan modul berikutnya tinggal menambah baris |

### Pengukuran modul kelima

Server pengembangan, laptop pengembang, sekali ukur. Median 16,7 ms dan p95 16,8 ms di keenam ruang pada 1366 x 768. Di lebar HP dengan CPU diperlambat 4 kali, ruang 1, 2, dan 6 mendapat median yang sama, dan ruang lainnya belum diukur.

Keenam ruang diselesaikan otomatis dengan sentuhan di lebar HP, termasuk latihannya, dan dengan gerakan tangan tiruan; latihan tangan di ruang 1 belum dicoba di permainan ini. Ruang 1 juga diselesaikan dengan mouse, dan ruang 2 sampai 6 dengan keyboard. Ruang 6 juga dengan gerak dikurangi. Keenam bagian modul, ketujuh alatnya, dan uji akhirnya dicoba otomatis. Pemeriksaan axe tidak menemukan pelanggaran di tiga bagian modul dan tiga layar permainan, di tema terang dan gelap.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul keenam: metabolisme, 24 Desember 2026

Tujuh bagian (energi dan ATP, enzim, glikolisis dan siklus Krebs, rantai transpor elektron, fermentasi, reaksi terang, siklus Calvin), 28 soal di dalam bagian, dan 14 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Urutan | Energi dulu, lalu enzim, respirasi, dan fotosintesis | ATP dan enzim dipakai di semua bagian berikutnya |
| Jumlah ATP | 30 sampai 32 per glukosa. Angka 36 dan 38 disebut sebagai hitungan lama | Banyak buku sekolah masih memakai angka lama, jadi siswa perlu tahu asalnya |
| Hitungan | Hasil respirasi, laju enzim, dan siklus Calvin dihitung oleh kode ([hitung.ts](src/modul/metabolisme/hitung.ts)) | Angka di alat, model, dan permainan selalu sama |
| Pembawa elektron | NADH, FADH₂, dan NADPH digambar sebagai truk yang terisi atau kosong | Muatannya terlihat berpindah, tidak hanya namanya yang berubah |
| Salah paham yang dituju | Tumbuhan tidak bernapas, oksigen fotosintesis berasal dari CO₂, asam laktat penyebab pegal keesokan harinya | Dibahas lewat tebakan, model, dan soal |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax Biology 2e dan beberapa artikel Wikipedia. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Angka 30 sampai 32 ATP, dan cara menyandingkannya dengan 36 atau 38 di buku siswa
- Kurva laju enzim terhadap suhu dan pH. Bentuknya disederhanakan, hanya suhu dan pH terbaiknya yang mengikuti sumber
- Kalimat tentang kerja lipase dan tentang ATP yang mengerem glikolisis di permainan berasal dari pengetahuan umum, belum diberi sumber
- Istilah Indonesia seperti penghambat bersaing, dari tempat lain, dan truk elektron
- Siklus Krebs di model melepas karbon yang baru masuk. Di sel, karbon yang lepas pada putaran itu bukan karbon yang baru masuk

## Permainan Jejak Energi, 24 Desember 2026

Enam ruang: kloroplas daun padi, membran tilakoid, stroma, saluran cerna, mitokondria otot, lalu krista. Siswa besok lomba lari estafet, dan mengikuti energi dari matahari sampai ke otot kakinya.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gerakan dan materi | Telapak menjadi antena penangkap foton dan pompa proton, dua jari membelah air dan glukosa, cubit mengantar elektron dan CO₂, kepal merapatkan enzim serta memutar siklus Krebs dan ATP sintase | Tangan meniru kerja mesinnya |
| Gerakan naik turun | Jenis baru untuk memompa proton dan mengatur suhu, contohnya ikut diperagakan | Arah tangannya sama dengan arah proton dan angka termometer |
| Urutan latihan | Telapak tidak pernah tepat sesudah cubit atau kepal | Tangan yang baru melepas genggaman ikut terbuka, jadi latihannya lulus tanpa disengaja |
| Engkol | Satu kode dengan Nyalakan Kota (`buatPutar` di [panggung.ts](src/modul/jelajah/panggung.ts)) | Roda siklus Krebs diputar dengan cara yang sama |
| Garis akhir | Pelari baru bergerak kalau ATP dialirkan ke ototnya | Ujung ceritanya kembali ke tubuh siswa |
| Hitungan proton | 12 proton untuk 6 ATP | Disederhanakan supaya bisa dihitung di layar. Rasio aslinya lebih besar |
| Kartu lab di halaman depan | Satu kartu per mata pelajaran, membuka modul pertama yang lampunya belum lengkap | Sejak modul keempat, tiap modul menambah kartu lab dengan gambar yang sama |

### Pengukuran modul keenam

Server pengembangan, laptop pengembang, sekali ukur. Median 16,7 ms dan p95 16,8 ms di ruang 1 sampai 5 pada 1180 x 700. Di lebar HP dengan CPU diperlambat 4 kali, ruang 2, 4, 5, dan 6 mendapat angka yang sama.

Keenam ruang dimainkan otomatis. Dengan sentuhan di lebar HP dan dengan gerakan tangan tiruan, keenamnya selesai. Ruang 2 sampai 6 juga selesai dengan keyboard. Dengan mouse, semua selesai kecuali ruang 2, yang berhenti di soal warna setelah semua seretannya berhasil karena waktu ujinya habis. Latihannya ikut dicoba, kecuali latihan tangan di ruang 1. Ruang 6 dimainkan sekali lagi pada hasil build, sampai layar akhir dan catatan kemajuannya. Engkol di ruang Kota Nyalakan Kota diuji lagi dengan mouse setelah kodenya dipindah. Pemeriksaan axe tidak menemukan pelanggaran di lima layar modul dan tiga layar permainan, di tema terang dan gelap.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul ketujuh: termodinamika, 24 Desember 2026

Tujuh bagian (gas ideal, teori kinetik gas, usaha dan energi dalam, hukum pertama, empat proses gas, mesin kalor, hukum kedua dan entropi), 28 soal di dalam bagian, dan 14 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Urutan | Gas dan partikelnya dulu, baru usaha, hukum pertama, proses, mesin, dan entropi | Suhu dan tekanan harus terbayang sebagai gerak partikel sebelum dipakai di rumus |
| Tanda usaha | W adalah usaha oleh gas, jadi ΔU = Q − W | Kebiasaan buku fisika SMA. Buku kimia memakai tanda sebaliknya, dan modul menjelaskan bedanya |
| Hitungan | Tekanan, laju partikel, keempat proses, efisiensi, dan perubahan entropi dihitung oleh kode ([hitung.ts](src/modul/termodinamika/hitung.ts)) | Angka di alat, model, grafik, dan permainan selalu sama |
| Energi | Digambar sebagai balok 100 J yang bisa dihitung | Hukum pertama terasa seperti buku tabungan, bukan hafalan tanda |
| Entropi | Banyaknya susunan partikel, dicoba lewat sepuluh koin | Kata tidak teratur sering membuat siswa mengira entropi hanya soal kamar berantakan |
| Salah paham yang dituju | Celsius boleh dibandingkan langsung, isotermal berarti tidak ada kalor, efisiensi rendah berarti energinya hilang, kulkas membuat dingin | Dibahas lewat tebakan, model, dan soal |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax College Physics 2e, University Physics Volume 2, dan beberapa artikel Wikipedia. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Tanda W, dan cara menyandingkannya dengan buku kimia yang dipakai siswa
- Uap bukan gas ideal, dan lokomotif uap memakai siklus terbuka. Di permainan, ketelnya diuji dulu dengan udara kering supaya hukum gas berlaku
- Angka empat proses memakai gas monoatomik, dan suhu korek api piston dihitung tanpa kalor yang bocor
- Mesin bensin di model memampatkan 4 : 1 supaya geraknya terlihat. Mesin sungguhan sekitar 10 : 1
- Sebutan Wambraw untuk angin fohn di Papua, dan sebaran korek api piston di Nusantara
- Karbon dioksida di model teori kinetik tetap digambar sebagai gas pada suhu yang sangat rendah, padahal aslinya sudah membeku
- Kalimat Clausius dan Kelvin-Planck, pengereman mobil hibrida, dan pembanding volume 22,4 liter belum diberi sumber

## Permainan Kereta Es Krim, 24 Desember 2026

Enam ruang: bengkel lokomotif, korek api piston, ketel uap, silinder, roda penggerak, lalu gerbong es. Siswa menghidupkan lokomotif uap tua dari sebutir bara untuk mengantar es krim ke desa di puncak gunung.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gerakan dan materi | Kepal menghantam piston dan memutar roda, telapak naik turun mengatur api, cubit memindahkan balok energi, dua jari membuka katup | Tangan meniru kerja alatnya |
| Hantaman | Piston harus didorong cepat. Kalau pelan, kalornya sempat keluar dan kawulnya tidak menyala | Siswa merasakan sendiri beda adiabatik dan isotermal |
| Memilih suhu | Efisiensi langsung berubah saat tempat panas dan dinginnya dipasang | Batas Carnot terlihat sebagai akibat pilihannya |
| Gambar saat soal terbuka | Model kembali ke keadaan netral sampai siswa menjawab | Api, bak air, atau selimut di model membocorkan nama prosesnya |
| Rentang suhu ketel | 560 sampai 640 K dianggap tepat, lalu jarumnya ditarik ke 600 K | Dengan tangan, rentang yang lebih sempit mudah terlewati |
| Rel bergerigi | Meniru jalur Ambarawa dan Bedono | Contohnya dekat dengan siswa Indonesia |

Tiga perbaikan juga berlaku untuk modul dan permainan lain. Judul modul yang katanya panjang mengecil supaya tidak masuk ke model di sampulnya. Pilihan yang tidak muat sebaris kini turun baris, sebelumnya melebar keluar kartu di HP. Angka dan satuannya di kartu misi tidak lagi terpisah baris.

### Pengukuran modul ketujuh

Server pengembangan, laptop pengembang, sekali ukur. Median 16,7 ms dan p95 16,8 ms di ruang 1 sampai 5 pada 1280 x 800. Di lebar HP dengan CPU diperlambat 4 kali, ruang 2, 4, dan 6 mendapat angka yang sama.

Keenam ruang dimainkan otomatis sampai selesai dengan mouse, dengan sentuhan di lebar HP, dan dengan gerakan tangan tiruan. Ruang 2 sampai 6 juga selesai dengan keyboard. Latihannya ikut dicoba, kecuali latihan tangan di ruang 1. Ruang 2 diulang dengan gerak dikurangi. Pemeriksaan axe tidak menemukan pelanggaran di delapan layar modul dan tiga layar permainan, di tema terang dan gelap. Di hasil build, halaman depan, modul, dan permainannya terbuka, dan ruang 6 dimainkan sekali lagi sampai layar akhir serta catatan kemajuannya.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul kedelapan: medan listrik, 24 Desember 2026

Tujuh bagian (muatan listrik, hukum Coulomb, medan listrik, fluks dan hukum Gauss, potensial listrik, kapasitor, lalu petir dan perlindungannya), 28 soal di dalam bagian, dan 14 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Urutan | Muatan dan gaya dulu, baru medan, fluks, potensial, dan kapasitor. Petir menjadi bagian penutup | Petir memakai semua konsep sebelumnya, dan siswa punya alasan sehari-hari untuk mempelajarinya |
| Garis medan | Dihitung oleh kode dari letak muatannya ([hitung.ts](src/modul/medan-listrik/hitung.ts)), lalu dipakai bersama oleh model, alat, dan permainan | Garis yang digambar tangan mudah berpotongan atau tidak tegak lurus pada kepingnya |
| Tanda muatan | Positif dan negatif selalu memakai tanda plus dan minus, bukan hanya merah dan biru | Warna tidak boleh menjadi satu-satunya penanda |
| Hal yang bergerak | Hanya elektron yang berpindah, proton tetap di tempatnya | Banyak siswa mengira muatan positif ikut mengalir saat benda digosok |
| Salah paham yang dituju | Gesekan menciptakan muatan, muatan yang besar mendorong lebih kuat daripada menerima, kapasitor sama dengan baterai, penangkal petir menolak petir | Dibahas lewat tebakan, model, dan soal |

### Asal materi

Isi disusun dengan kalimat sendiri dari buku Fisika Kelas XII Kemendikbudristek 2022, OpenStax College Physics 2e dan University Physics Volume 2, NOAA dan National Weather Service, berita BMKG, serta beberapa artikel Wikipedia. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Cara awan mendapat muatan. Modul memakai penjelasan tabrakan butiran es, yang paling banyak diterima tetapi belum lengkap
- Pembagian muatan di awan disederhanakan menjadi positif di atas dan negatif di tengah
- Ukuran, jumlah muatan, dan jarak di model diperbesar supaya terlihat. Lidah petir sungguhan jauh lebih panjang
- Tetapan dielektrik dan kekuatan bahan adalah nilai khas. Bahan sungguhan berbeda-beda
- Saran keselamatan saat ada petir, terutama jeda 30 menit dan mobil beratap logam
- Alat kejut jantung di permainan hanya contoh kapasitor, bukan petunjuk pemakaian

## Permainan Penjinak Petir, 24 Desember 2026

Enam ruang: awan badai, bengkel muatan, neraca Coulomb, peta medan, ruang kapasitor, lalu menara petir. Siswa mempelajari badai yang mengarah ke sekolah, lalu memberi petirnya jalan yang aman ke tanah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gerakan dan materi | Kepal menggosok balon, menggeser bola neraca, memutar engkol, dan menarik tali lonceng. Telapak menghubungkan ke tanah dan merapatkan keping. Telunjuk menelusuri garis medan. Cubit memindahkan elektron, muatan, dan penyekat | Tangan meniru kerja alatnya, dan tiap ruang punya campuran gerakan sendiri |
| Memilih sendiri | Bola, muatan, dan penyekat yang belum tepat tetap dipasang dulu dan akibatnya diperlihatkan | Siswa belajar dari garis medan yang masuk atau penyekat yang tembus, bukan dari tulisan saja |
| Neraca | Jarak 17,5 sampai 22,5 cm dianggap tepat, lalu bolanya ditarik ke 20 cm | Rentang yang lebih sempit hanya selebar 14 piksel di HP |
| Aman atau berbahaya | Orangnya selalu pergi dulu, baru petirnya menyambar tempat itu | Bahayanya jelas tanpa memperlihatkan orang terluka |
| Sekolah | Dindingnya dibuka seperti rumah boneka | Semua orang di dalam kelihatan aman saat sambarannya lewat kabel |
| Penutup | Awannya pergi, dan anak-anak baru keluar 30 menit setelah guntur terakhir | Mengulang aturan keselamatannya sekali lagi |

### Pengukuran modul kedelapan

Server pengembangan, laptop pengembang, sekali ukur, lebar HP dengan CPU diperlambat 4 kali. Median 16,7 ms dan p95 paling tinggi 16,8 ms di keenam ruang.

Keenam ruang dimainkan otomatis dengan mouse, dengan sentuhan di lebar HP, dan dengan gerakan tangan tiruan. Ruang 2 sampai 6 juga dengan keyboard. Latihan sebelum misinya ikut dicoba, kecuali latihan tangan di ruang 1. Beberapa percobaan berhenti di soal-soal terakhir karena batas waktu alat ujinya, tetapi tiap ruang selesai sampai akhir setidaknya dengan dua cara. Ruang 4, 5, dan 6 diulang dengan gerak dikurangi sampai soal-soal terakhirnya. Pemeriksaan axe tidak menemukan pelanggaran di delapan layar modul dan sembilan layar permainan, di tema terang dan gelap. Di hasil build, ruang 6 dimainkan sekali lagi sampai layar akhir dan catatan kemajuannya tersimpan. Tidak ada isi modul yang melebar keluar layar di lebar HP.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul kesembilan: gelombang elektromagnetik, 24 Desember 2026

Tujuh bagian (lahirnya gelombang, bentuk dan lajunya, spektrum, energi dan intensitas, polarisasi, mengirim pesan dan mengindra jauh, lalu manfaat dan cara aman), 28 soal di dalam bagian, dan 14 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Urutan | Mulai dari muatan yang bergetar, bukan dari daftar spektrum | Siswa melihat asal gelombangnya dulu, jadi spektrum tidak menjadi hafalan |
| Tujuh gelombang | Tiap jenis disandingkan dengan benda yang seukuran: mobil, cangkir, sel darah, bakteri, virus, atom, dan inti atom | Selisih ukurannya terlalu besar untuk digambar dengan satu skala |
| Angka | Angka di model dan alat dihitung oleh [hitung.ts](src/modul/gelombang-elektromagnetik/hitung.ts), dan angka di permainan dicocokkan dengannya lewat tes | Contoh soal, model, dan permainan tidak bisa saling bertentangan |
| Bahaya | Garis pembatasnya energi satu foton, bukan terang atau tidaknya sumber | Banyak siswa mengira sinyal ponsel dan sinar-X berbahaya karena alasan yang sama |
| Salah paham yang dituju | Radio adalah bunyi, sinar-X lebih cepat daripada radio, panah medan adalah jalur benda, lampu yang sangat terang bisa mengion, makanan dari oven gelombang mikro menjadi radioaktif | Dibahas lewat tebakan, model, dan soal |

### Asal materi

Isi disusun dengan kalimat sendiri dari buku Fisika Kelas XII Kemendikbudristek, OpenStax College Physics 2e dan University Physics Volume 2 dan 3, NASA, WHO, FDA, CDC, RadiologyInfo, BMKG, Kementerian Kominfo, dan World Nuclear Association. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Batas antarjenis gelombang tidak tajam, dan tiap sumber memakai angka yang sedikit berbeda
- Batas radiasi pengion memakai sekitar 10 elektronvolt. Batas sebenarnya bergantung pada atomnya
- Saran tentang ultraviolet, sinar-X, dan ponsel, termasuk contoh dosis foto rontgen
- Garis medan yang melekuk dibuat miliaran kali lebih lambat daripada aslinya, dan kerapatan gelombang AM serta FM tidak berskala
- Lampu ultraviolet untuk air dan foto baja dengan sinar gamma di permainan hanya contoh pemakaian, bukan petunjuk

## Permainan Kapal Tujuh Gelombang, 24 Desember 2026

Enam ruang: di atas laut, ruang radio, anjungan radar, dek pengamat, klinik kapal, lalu Mercusuar Lentera. Siswa menjadi juru gelombang di kapal penolong, dan memakai ketujuh gelombang untuk menemukan pulau yang terputus kabarnya.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Gerakan dan materi | Kepal menggoyang elektron, memutar filter, menggeser tabung sinar-X, dan memutar lensa. Telapak memutar radar, menyalakan lampu ultraviolet, dan menjauhkan petugas. Telunjuk menala radio, mengirim pulsa, dan menggeser kamera panas. Cubit memasang antena, lampu, pelindung, dan keping spektrum | Tangan meniru kerja alatnya, dan tiap ruang punya campuran gerakan sendiri |
| Memilih sendiri | Antena, pintu oven, lampu, dan pelindung yang belum tepat tetap dipasang dulu, lalu akibatnya diperlihatkan | Siswa melihat sinar-X menembus kaca, bukan hanya membaca bahwa kaca tidak cukup |
| Menggeser benda | Hanya gerakan tangan yang dihitung, bukan letak tangannya | Benda yang dipegang saat kamera masih bergerak tidak lagi melompat dari tempatnya |
| Filter kacamata | Bisa diputar terus, dan sasarannya berulang tiap 180 derajat | Siswa yang memutar kelewatan dulu harus berbalik arah, padahal filter sungguhan tidak begitu |
| Jawaban panjang | Jawaban berupa kalimat disusun satu baris satu jawaban di layar lebar. Berlaku di semua permainan | Tiga kolom sempit membuat tiap jawaban menjadi lima atau enam baris |
| Gambar sampul | Disusun dari model permainannya sendiri di adegan yang lebar | Layar permainan terlalu tinggi untuk dipotong menjadi sampul |

### Pengukuran modul kesembilan

Server pengembangan, laptop pengembang, sekali ukur, lebar HP dengan CPU diperlambat 4 kali. Di permainan, median 16,7 ms di keenam ruang, dan p95 paling tinggi 33,4 ms di ruang 6. Di halaman pelajaran, median 33,3 ms dan p95 paling tinggi 50 ms saat dua alat uji lain ikut berjalan. Tanpa diperlambat, keduanya 16,7 ms.

Keenam ruang diselesaikan otomatis dengan mouse, dengan sentuhan di lebar HP, dan dengan gerakan tangan tiruan. Ruang 2 sampai 6 juga dengan keyboard. Semua latihan sebelum misinya dicoba, kecuali latihan tangan di ruang 1. Pilihan yang belum tepat dicoba di keempat rak. Tema gelap dimainkan di ruang 3, 5, dan 6, gerak dikurangi di ruang 6. Di hasil build, ruang 5 dan 6 dimainkan sekali lagi sampai selesai. Pemeriksaan axe tidak menemukan pelanggaran di delapan layar modul (tema gelap) dan tiga belas layar permainan (tema terang). Tidak ada isi modul yang melebar keluar layar di lebar HP.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul kesepuluh: relativitas, 25 Desember 2026

Tujuh bagian (kerangka acuan, dua postulat, keserentakan, pemuaian waktu, penyusutan panjang, menjumlahkan kecepatan, lalu massa dan energi), 28 soal di dalam bagian, dan 14 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Latar | Kereta dan peron di semua model, bukan pesawat ruang angkasa | Situs ini tidak memakai tema angkasa, dan siswa bisa membandingkannya dengan kereta yang pernah dinaiki |
| Urutan | Mulai dari melempar bola di kereta, baru laju cahaya | Aturan yang biasa dipakai harus jelas dulu sebelum diperlihatkan batasnya |
| Dua pengamat | Lima dari tujuh model punya sakelar "dari peron" dan "dari dalam kereta" | Inti relativitas adalah dua ukuran yang sama-sama benar |
| Keserentakan | Diajarkan sebelum pemuaian waktu dan penyusutan panjang | Teka-teki kereta di terowongan tidak bisa dijelaskan tanpanya |
| Massa | Memakai massa diam saja. Massa relativistik dibahas di satu blok untuk siswa yang bukunya masih memakainya | Fisikawan sekarang memakai massa diam, tetapi soal ujian kadang memakai cara lama |
| Angka | Angka di model dan alat dihitung oleh [hitung.ts](src/modul/relativitas/hitung.ts), dan angka di permainan dicocokkan dengannya lewat tes | Contoh soal, model, dan permainan tidak bisa saling bertentangan |
| Salah paham yang dituju | Orang di tanah melihat gerak yang sebenarnya, semuanya relatif, peron hanya tertipu cahaya yang terlambat, kereta memendek karena tertekan udara, laju cahaya hanya batas mesin, E = mc² hanya untuk bom | Dibahas lewat tebakan, model, dan soal |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax University Physics jilid 3, College Physics 2e, dan Astronomy 2e, BIPM, American Physical Society, Particle Data Group, CERN, U.S. Naval Observatory, Ohio State University, TU Wien, World Nuclear Association, BRIN, dan buku Fisika Kelas XII Kemendikbudristek. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Yang digambar adalah hasil pengukuran, bukan yang tertangkap mata. Benda secepat itu akan terlihat terputar, dan ini hanya disebut singkat
- Paradoks kembar dijelaskan lewat kembar yang berbalik arah, tanpa hitungan percepatannya
- Fusi di model langsung dari empat hidrogen menjadi satu helium. Di Matahari prosesnya bertahap
- Kecepatan di model diperlambat, dan jarak serta ukurannya tidak berskala

## Permainan Kota Cahaya Lambat, 25 Desember 2026

Enam ruang: alun-alun, gerbong, bengkel jam, terowongan, gardu tenaga, lalu menara jam. Siswa menjadi penjaga jam di kota yang cahayanya hanya melaju 30 km/jam. Kota dengan cahaya lambat terinspirasi dari cerita Mr Tompkins karya George Gamow. Tokoh, tempat, dan kalimatnya dibuat sendiri.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Laju cahaya 30 km/jam | Semua rumus tetap, hanya nilai c yang diganti | Sepeda 18 km/jam sudah 0,6c, jadi efeknya terlihat di jalan, bukan hanya di angka |
| Gerakan dan materi | Tiap ruang punya campuran sendiri: melempar bola, menahan senter, memasang cermin jam cahaya, menggeser laju kereta, memutar engkol pemacu elektron, memutar kenop jam, dan memasang keping rumus | Tangan meniru kerja alatnya, dan gerakannya dilatih sebelum misinya |
| Memilih sendiri | Komponen, bentuk, dan angka yang belum tepat tetap dipasang dulu, lalu akibatnya diperlihatkan | Siswa melihat kilat yang tidak kembali, bukan hanya membaca bahwa pilihannya belum tepat |
| Tuas laju | Skalanya merapat di dekat laju cahaya, bukan rata | Di skala rata, 0,8c sampai 0,99c hanya seperlima panjang tuas, padahal di situ perubahannya paling besar |
| Menjelajah alun-alun | Setelah tiba, kamera ikut menoleh kalau bendanya bergerak. Berlaku di semua permainan | Sepeda dan gerbong yang terus melaju dulu keluar dari layar HP sebelum sempat diketuk |
| Kerangka ruang kerja | Pegangan, rak, dan latihan gerakannya dipindah dari permainan gelombang ke [kerangka.ts](src/modul/jelajah/kerangka.ts) | Dua permainan memakai kode yang sama |
| Pencarian Vira | Pangkat dan indeks dibaca sebagai angka biasa | Siswa mengetik mc2, sedangkan materinya menulis mc² |

### Pengukuran modul kesepuluh

Server pengembangan, laptop pengembang, sekali ukur, layar 1280 x 800 dengan CPU diperlambat 4 kali. Di permainan, median 16,7 ms di keenam ruang, dan p95 paling tinggi 33,3 ms di ruang 1. Di halaman pelajaran, median paling tinggi 16,9 ms dan p95 paling tinggi 33,5 ms.

Ruang 1 dimainkan otomatis sampai selesai dengan sentuhan dan gerakan tangan tiruan. Dengan keyboard, semua benda ditemukan dan semua pertanyaannya terjawab, dan dengan mouse semua bendanya ditemukan. Ruang 2 sampai 6 diselesaikan dengan mouse, sentuhan di lebar HP, keyboard, dan gerakan tangan tiruan. Latihan sebelum misinya dicoba di semua ruang, dan pilihan yang belum tepat di ketiga rak. Tema gelap dimainkan di ruang 3, gerak dikurangi di ruang 5. Di hasil build, ruang 1 dan 4 dimainkan sekali lagi. Pemeriksaan axe tidak menemukan pelanggaran di delapan layar modul (tema gelap) dan tiga belas layar permainan (terang dan gelap). Tidak ada isi modul yang melebar keluar layar di lebar HP.

Karena kamera menjelajahnya dipakai bersama, ruang pertama kesembilan permainan lama dicoba ulang dan semua bendanya masih ditemukan.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Modul kesebelas: elektrokimia, 25 Desember 2026

Tujuh bagian (reaksi redoks, sel Volta, potensial elektrode, baterai dan sel bahan bakar, elektrolisis, hukum Faraday, lalu korosi), 28 soal di dalam bagian, dan 14 soal uji akhir. Format datanya tidak berubah.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Benang merah | Semua bagian mengikuti elektron yang sama, digambar sebagai bola kuning bertanda minus | Baterai, sepuhan, dan karat terasa seperti tiga bab terpisah kalau elektronnya tidak terlihat |
| Urutan | Redoks di satu gelas dulu, baru selnya dipisah menjadi dua gelas | Siswa melihat dulu bahwa elektronnya melompat langsung, lalu mengerti kenapa sel Volta memisahkannya |
| Anode dan katode | Selalu dijelaskan lewat reaksinya (oksidasi atau reduksi), baru tandanya | Tanda kutubnya bertukar antara sel Volta dan elektrolisis, sedangkan reaksinya tidak |
| Potensial | Logam disusun sebagai tangga, dan voltase adalah jarak antara dua anak tangga | Selisih dua angka lebih mudah dilihat sebagai jarak |
| Angka | Voltase, massa endapan, dan arah reaksi dihitung oleh [hitung.ts](src/modul/elektrokimia/hitung.ts) dari satu tabel potensial, dan dipakai bersama oleh model, alat, dan permainan | Contoh soal, model, dan permainan tidak bisa saling bertentangan |
| Salah paham yang dituju | Reduksi berarti kehilangan elektron, elektron menyeberang lewat jembatan garam, lempeng yang lebih besar memberi voltase lebih besar, baterai menyimpan listrik, anode selalu kutub negatif, massa endapan mengikuti voltase, besi berkarat hanya karena air | Dibahas lewat tebakan, model, dan soal |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax Chemistry 2e bab 17 dan lampiran L, NIST, National MagLab, Science History Institute, Nobel Prize, EPA, USGS, International Aluminium Institute, Kementerian ESDM, Katadata, Inspectioneering, dan buku Kimia Kelas XII Kemendikbudristek. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Voltase di model memakai keadaan standar dan tidak turun saat selnya dipakai
- Larutan garam dapur dianggap pekat, jadi anodenya menghasilkan klorin. Larutan yang sangat encer dan tegangan lebih hanya disebut singkat
- Laju karat di keenam tabung adalah ilustrasi, bukan hasil pengukuran
- Beberapa kalimat di permainan belum punya sumber sendiri: seng dan tembaga larut di makanan asam sehingga kaleng memakai timah, alternator mengisi aki, dan membilas air laut memperlambat karat

## Permainan Robot Penjaga Penyu, 25 Desember 2026

Enam ruang: pantai penyu, meja reaksi, bengkel sel, dada robot, bak pelapis, lalu kaki robot. Siswa menjadi mekanik baru yang harus menghidupkan lagi robot penjaga sarang penyu. Akinya kosong, roda giginya aus, dan kakinya berkarat.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Cerita | Tiap ruang memperbaiki satu bagian robot dengan satu konsep, dan robotnya baru bangun di ruang terakhir | Siswa selalu tahu untuk apa ia menyusun sel atau melapisi roda gigi |
| Gerakan dan materi | Tiap ruang punya campuran sendiri: mencelupkan logam, memindahkan elektron, menaikkan logam di tangga potensial, memutar engkol pengisi aki, menggeser ion litium, memutar pengatur arus, menggosok karat, dan mengecat | Tangan meniru kerja alatnya, dan gerakannya dilatih sebelum misinya |
| Memilih sendiri | Sedotan plastik, batang karbon, dan logam pelapis yang belum tepat tetap boleh dipilih, lalu akibatnya dijelaskan | Siswa tahu alasannya, bukan hanya bahwa pilihannya belum tepat |
| Tangga potensial | Penunjuk diterima begitu labelnya menyebut logam yang diminta | Di percobaan pertama labelnya sudah betul, tetapi penunjuknya belum dianggap sampai |
| Nama di rak | Rak memakai nama pendek, misalnya "Sedotan" | Nama lengkapnya melewati tepi tombol di layar HP |

### Pengukuran modul kesebelas

Hasil build di laptop pengembang, sekali ukur, layar 1280 x 800 dengan CPU diperlambat 4 kali. Di permainan, median 16,7 ms di keenam ruang, dan p95 paling tinggi 33,3 ms di ruang 1. Di halaman pelajaran, enam dari tujuh lab punya median 16,7 ms dan p95 33,4 ms. Lab potensial elektrode paling berat: dari tiga kali ukur, mediannya antara 16,7 dan 33,3 ms dan p95 sampai 50 ms. Tanpa perlambatan, semuanya 16,7 ms.

Keenam ruang diselesaikan dengan sentuhan di lebar HP, keyboard, dan gerakan tangan tiruan. Dengan mouse, ruang 2 sampai 6. Latihan sebelum misinya dicoba di semua ruang, dan enam pilihan yang belum tepat di ruang 3, 5, dan 6. Gerak dikurangi dicoba di ruang 6. Di hasil build, ruang 2 sampai 5 dimainkan sekali lagi. Ketujuh bagian pelajaran diselesaikan otomatis di hasil build, dari tebakan sampai soal, lalu uji akhirnya, dan lampunya tercatat di halaman depan. Pemeriksaan axe tidak menemukan pelanggaran di layar modul (terang dan gelap) dan layar permainan.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

Di halaman depan, kartu kemajuan yang melebar keluar layar HP dan gambar kumparan yang menutupi pengantar tabel materi ikut diperbaiki.

## Modul kedua belas: kimia organik, 25 Desember 2026

Tujuh bagian (atom karbon, deret alkana, alkena, dan alkuna, tata nama, isomer, gugus fungsi, reaksi, lalu benzena), 28 soal di dalam bagian, dan 14 soal uji akhir. Format datanya tidak berubah. Dengan ini kesembilan modul prioritas selesai dibangun.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Benang merah | Karbon selalu digambar dengan empat tangan, dan semua molekul dirangkai dari aturan itu | Rantai, cabang, cincin, dan ikatan rangkap jadi akibat dari satu aturan, bukan daftar hafalan |
| Molekul dari notasi | Semua model, gambar, rumus, dan nama hidrokarbon dihitung [struktur.ts](src/modul/kimia-organik/struktur.ts) dari satu tulisan pendek per molekul | Nama, rumus, dan bentuknya tidak bisa saling bertentangan, dan tesnya memeriksa ketiganya |
| Tata nama | Arah penomoran yang jauh boleh dicoba, lalu namanya diberi keterangan bahwa angkanya terlalu besar | Siswa melihat kenapa aturannya ada |
| Isomer | Dua molekul bisa diputar dan ditumpuk | Cara paling langsung untuk memeriksa apakah dua gambar adalah molekul yang sama |
| Reaksi | Hanya awal dan akhirnya yang dianggap tepat, dan halamannya mengatakan itu | Mekanisme lengkapnya di luar materi SMA |
| Salah paham yang dituju | Organik berarti alami dan aman, LPG di tabung berupa gas, rantai induk selalu mendatar, memutar rantai menghasilkan isomer baru, metanol sama dengan etanol, air esterifikasi berasal dari asam sulfat, aromatik berarti harum dan aman | Dibahas lewat tebakan, model, dan soal |
| Nama senyawa | Tanda hubung di samping angka tidak menjadi tempat ganti baris, di teks pelajaran semua modul | "3-metil-1-butanol" sulit dibaca kalau terpotong di tengah |
| Kata "eter" | Masuk daftar istilah dengan penunjuk ke eter di modul relativitas | Vira sempat menjawab pertanyaan alkohol dan eter dengan eter cahaya |

### Asal materi

Isi disusun dengan kalimat sendiri dari OpenStax Chemistry 2e bab 7 dan 20, OpenStax Organic Chemistry, NIST, IUPAC, LibreTexts, Science History Institute, Kementerian ESDM, Médecins Sans Frontières, CDC, dan buku Kimia Kelas XII Kemendikbudristek. Daftarnya ada di halaman rangkuman modul. **Semuanya belum diperiksa guru.** Yang paling perlu diperiksa:

- Reaksi digambar tanpa zat antara, dan ikatan hidrogen digambar untuk satu pasang molekul saja
- Suhu lantai menara penyulingan disederhanakan. Di kilang sungguhan batas tiap hasilnya bertumpang tindih
- Zat harum tiap tanaman hanya satu contoh. Wangi aslinya campuran banyak zat
- Beberapa kalimat di permainan belum punya sumber sendiri: serai untuk mengusir nyamuk dan isi lilin

## Permainan Peracik Aroma, 25 Desember 2026

Enam ruang: kebun rempah, bengkel rantai, menara penyulingan, ruang isomer, rak gugus, lalu dapur ester. Buku resep aroma di kedai es lilin Nenek hilang, dan siswa membuat lagi aroma pisangnya dari molekul.

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Cerita | Tiap ruang memberi satu kemampuan yang dipakai di dapur ester | Siswa tahu untuk apa ia menyambung karbon atau memasang gugus |
| Gerakan dan materi | Tiap ruang punya campuran sendiri: menyambung karbon, memutar ikatan, memanaskan tungku, mengantar uap ke lantainya, mencocokkan bayangan cermin, memasang gugus, mengocok, menuang, dan mengaduk | Tangan meniru kerjanya, dan gerakannya dilatih sebelum misinya |
| Giliran | Hanya benda yang sedang diminta yang bisa dipegang | Di percobaan pertama, molekul yang bertumpuk di satu tempat bisa terambil yang keliru |
| Menara | Selain diseret, molekul bisa dikirim dengan mengetuk pintu lantainya | Menyeret jauh ke atas melelahkan di HP |
| Pilihan yang belum tepat | Botol, gugus, dan lantai yang belum tepat boleh dipilih, lalu alasannya dijelaskan | Siswa tahu alasannya, bukan hanya bahwa pilihannya belum tepat |

### Pengukuran modul kedua belas

Hasil build di laptop pengembang, sekali ukur, layar 1280 x 800 dengan CPU diperlambat 4 kali. Di permainan, median 16,7 ms dan p95 16,8 ms di keenam ruang. Di halaman pelajaran, median 16,7 ms di ketujuh lab, dan p95 antara 16,8 dan 33,4 ms.

Keenam ruang diselesaikan dengan sentuhan di lebar HP, mouse, dan gerakan tangan tiruan, dan ruang 2 sampai 6 dengan keyboard. Latihan sebelum misinya dicoba di ruang 2 sampai 6 dengan gerakan tangan tiruan, dan pilihan yang belum tepat di ruang 3, 5, dan 6. Mode gelap dicoba di ruang 5, dan gerak dikurangi di ruang 6. Ruang 2 sampai 6 juga dimainkan di hasil build. Ketujuh bagian pelajaran diselesaikan otomatis di hasil build, dari tebakan sampai soal, lalu uji akhirnya. Pemeriksaan axe tidak menemukan pelanggaran di layar modul (terang dan gelap) dan layar permainan.

**Belum diuji:** tangan sungguhan di depan kamera, HP sungguhan, pembaca layar, Safari dan Firefox, dan siswa sungguhan.

## Vira dan halaman depan, 24 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Penyedia AI | Gemini, model diatur lewat `GEMINI_MODEL` | Pilihan pemilik. Ketentuannya melarang pengguna di bawah 18 tahun; lihat [konsep.md](docs/konsep.md) bagian 7.1 |
| Tanpa kunci atau saat gagal | Vira mengutip materi SAVIRA dan menautkan bagiannya | Siswa tidak pernah menemui layar galat, dan situs bisa dipakai tanpa biaya |
| Bahan jawaban | Bagian yang sedang dibuka ikut dikirim, ditambah hasil pencarian di semua modul yang sudah jadi | Jawabannya memakai istilah dan contoh yang sama dengan pelajarannya |
| Krisis dan permintaan berbahaya | Dijawab naskah tetap di server, sebelum AI dipanggil | Jawabannya pasti, dan tetap muncul saat AI mati atau batas pesan habis |
| Uji akhir | Tombol Vira hilang, dan servernya menolak memberi kunci | Aturan PDF. Statusnya disimpan di kuki, jadi siswa yang paham peramban masih bisa menghapusnya |
| Batas pesan | 20 per 10 menit per siswa, 400 per alamat IP, 2.000 per hari untuk seluruh situs | Satu kelas sering memakai satu Wi-Fi. Hitungannya per proses server, jadi angkanya longgar di Vercel |
| Laporan jawaban | Masuk catatan server | Belum ada basis data. Di paket gratis Vercel catatannya cepat terhapus, jadi pindahkan saat fase akun |
| Contoh palsu di halaman depan | Kuis, obrolan, dan papan peringkat tiruan diganti kuis asli, Vira asli, dan kemajuan siswa sendiri | Siswa bisa mencoba yang sebenarnya. Papan peringkat menunggu akun |
| Topik yang belum dibuat | Lebih pucat di tabel, dengan saringan "Sudah bisa dipelajari" | Sebelumnya ke-54 topik terlihat sama, padahal baru tiga yang bisa dibuka |
| Selama 3D dimuat | Potret modelnya tampil di tempat yang sama | Sebelumnya hanya lingkaran putus-putus, yang di HP menutupi tombol |
| Berkas model tangan | Masih diunduh dari server Google saat kamera dinyalakan | Menyimpannya sendiri menunggu persetujuan pemilik |

**Yang sudah diuji:** 127 tes otomatis; Vira dengan AI tiruan dan tanpa AI, di laptop dan lebar HP, tema terang dan gelap; hasil build dengan kepala keamanan yang sama seperti di Vercel, termasuk pelacak tangan dengan kamera tiruan; dan fungsi server yang dibangun dengan pembangun milik Vercel.

**Belum diuji:** Gemini sungguhan (`npm run uji-vira` butuh kunci), pemasangan di Vercel, tangan dan HP sungguhan, pembaca layar, Safari, dan Firefox.

## Akun, gerbang modul, dan papan peringkat, 25 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Identitas | Nama pengguna dan kata sandi, tanpa email | Banyak siswa belum punya email sendiri, dan data yang tidak dikumpulkan tidak bisa bocor |
| Lupa kata sandi | Kode pemulihan 16 huruf yang ditampilkan sekali | Tanpa email tidak ada tautan pemulihan. Siswa yang kehilangan kata sandi dan kodenya tidak bisa dibantu |
| Basis data | Postgres biasa lewat `pg`, disarankan Neon dari menu Storage di Vercel | Tidak terikat satu penyedia. Di komputer pengembang memakai PGlite, jadi tidak perlu memasang apa pun |
| Tanpa akun | Satu modul beserta permainannya, tiga jam sejak dibuka, lalu tertutup | Permintaan pemilik: hanya satu modul dan tidak bisa berulang. Tiga jam cukup untuk satu modul sampai selesai |
| Poin | Server menilai sendiri jawaban soal. Soal 10, uji akhir 15, ruang permainan 20, dan 5 kalau memakai petunjuk atau baru benar belakangan. Sekali per soal | Peramban tidak pernah mengirim angka poin, jadi angkanya tidak bisa diketik sendiri |
| Papan peringkat | Mingguan sebagai tampilan awal, 50 besar, disegarkan tiap 30 detik, bisa disaring per lab dan kelas | Pemain baru punya peluang tiap Senin |
| Terlihat di papan | Bawaannya terlihat, dan bisa dimatikan di Profil | Diberitahukan saat mendaftar, sebelum nama dipilih |
| Sesi | Kuki yang tidak bisa dibaca skrip, 30 hari, atau sampai peramban ditutup | Komputer sekolah dipakai bergantian |
| Data lama | Laporan Vira dihapus setelah 180 hari, tanda coba tanpa akun setelah 400 hari | Sama dengan yang tertulis di halaman Privasi |
| Laporan jawaban Vira | Pindah ke basis data | Menggantikan catatan server di keputusan 24 Desember |

**Keamanan yang diperiksa:** kata sandi diacak dengan scrypt sesuai ukuran OWASP, token sesi dan kode pemulihan hanya disimpan sidiknya, semua kueri memakai parameter, permintaan dari situs lain ditolak, percobaan masuk dibatasi per nama dan per alamat IP, nama yang tidak terdaftar dijawab selama nama yang terdaftar, dan pesan galat tidak memuat isi server. `npm audit` tidak menemukan celah.

**Batas yang diketahui:**

- Tanda coba tanpa akun ada di kuki. Siswa yang menghapus kuki atau memakai peramban lain bisa mencoba lagi. Kode modulnya sendiri terbuka untuk umum, jadi gerbang ini ajakan, bukan pengaman.
- Server tidak melihat permainannya, jadi ruang yang selesai dipercaya, dengan batas laju. Siswa yang paham peramban bisa mengaku menyelesaikan ruang.
- Pendaftaran memberi tahu kalau sebuah nama sudah dipakai. Itu tidak bisa dihindari selama nama harus unik.
- UU Pelindungan Data Pribadi mensyaratkan persetujuan orang tua untuk data anak. Situsnya mengingatkan, tetapi tidak memeriksa. Mintalah izin lewat sekolah sebelum dipakai satu kelas.

**Yang sudah diuji:** 40 tes server, satu di antaranya lewat driver `pg` yang sama dengan di Vercel dengan tiga pendaftaran bersamaan; daftar, masuk, pulihkan, ganti nama, kelas, teman, kata sandi, kode baru, dan hapus akun di peramban; dua pemain sekaligus, dengan urutan papan yang berubah tanpa dimuat ulang; ke-24 halaman modul dan permainan dengan akun dan sebagai tamu; lebar 320 px, tema gelap, gerak dikurangi, dan tanpa WebGL.

**Belum diuji:** Vercel dan Neon sungguhan, HP dan kamera sungguhan, pembaca layar, Safari, Firefox, dan banyak siswa sekaligus.

## Tayang di Vercel, 25 Desember 2026

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Tempat | Vercel paket Hobby dan Neon paket Free, keduanya di Singapore | Gratis untuk memulai. Setiap push ke `main` langsung tayang |
| Gemini penuh | Kalau `gemini-3.8-flash` gagal atau diam 8 detik, pertanyaannya diulang sekali ke `gemini-3.5-flash-lite` | Di hari pertama, 8 dari 10 pertanyaan uji gagal karena servernya penuh atau tidak menjawab, dan dua yang berhasil butuh 23 dan 43 detik |
| Kalau cadangannya juga gagal | Vira mengutip materi, paling lama setelah 16 detik | Sebelumnya siswa bisa menunggu 45 detik |

**Yang sudah diuji di situs yang tayang:** semua jenis halaman terbuka, kepala keamanannya terpasang, coba satu modul tanpa akun tercatat di Neon, modul kedua ditolak, dan papan peringkat menolak yang belum masuk.

**Belum diuji di sana:** daftar, masuk, dan poin.

## Lighthouse

### Halaman depan sekarang

Setelah bagiannya dipasang bertahap, build produksi, simulasi HP, diukur dua kali: performa 70 dan 67, aksesibilitas, praktik baik, dan SEO 100, FCP 0,9 dan 1,9 detik, LCP 3,2 detik, CLS 0, Total Blocking Time 1,0 dan 1,1 detik. Pengukuran ketiga, bersamaan dengan pekerjaan lain di laptop, mendapat 58. Halaman masuk: performa 70, tiga lainnya 100. Target 80 **belum tercapai**; sisanya dari pembuatan model 3D dan WebGL.

### Halaman depan sebelum dipasang bertahap

Setelah Vira dan susunan baru, build produksi, simulasi HP, diukur dua kali: performa 61 dan 61, aksesibilitas, praktik baik, dan SEO 100, LCP 3,1 detik, CLS 0, Total Blocking Time 3,1 sampai 4,1 detik. Sekitar 1,9 detik di antaranya adalah Chrome uji yang menutup tab kosong sebelumnya sambil menunggu proses grafisnya, bukan pekerjaan halaman. Target 80 **belum tercapai**. Halaman Tentang, yang tanpa 3D, mendapat 100.

### Halaman depan setelah maskot 3D

Simulasi HP diukur dua kali: performa 59 dan 62, aksesibilitas 100, LCP 2,8 dan 2,5 detik, CLS 0, Total Blocking Time 4,0 detik. Desktop diukur sekali: performa 72, aksesibilitas 100. Target 80 di HP **belum tercapai**.

### Halaman depan sebelum maskot 3D

Lima kali pengukuran selama perbaikan: performa 57 sampai 60, aksesibilitas 100, praktik baik 100, LCP 2,4 sampai 2,6 detik, CLS 0 sampai 0,002, Total Blocking Time 5,3 sampai 7,9 detik.

Sebagian besar waktu tertahan itu adalah satu tugas tanpa skrip dan tanpa tata letak dari halaman. Pada rekaman terpisah, tugas serupa adalah Chrome yang membongkar tab kosong sebelumnya. Tanpa tugas itu, sisanya sekitar 1,8 detik. Target 80 **belum tercapai**: berikutnya coba gambar diam di HP sampai pengguna mulai menggulir.

### Angka awal

Contoh gaya, build produksi, Lighthouse 13.9.1, simulasi HP, dijalankan di laptop pengembang.

| Ukuran | Hasil | Target rilis |
| --- | --- | --- |
| Performa | 68 | 80 |
| Aksesibilitas | 100 | |
| Praktik baik | 100 | |
| SEO | 92 (belum ada `robots.txt`) | |
| LCP | 2,1 detik | |
| Total Blocking Time | 2,1 detik | |
| CLS | 0,003 | |

Performa awalnya 64 dengan TBT 7,6 detik, karena shader dikompilasi di thread utama. Sekarang kompilasinya di latar belakang dan peta lingkungan dihapus. Sisa waktu tertahan berasal dari pembuatan kanvas dan geometri 3D. Landing page perlu menunda adegan 3D lebih jauh, atau memakai gambar diam di HP, untuk mencapai 80.

Performa diukur sekali per versi, jadi selisih beberapa poin tidak berarti. Tiga nilai lainnya diukur sebelum perubahan shader.
