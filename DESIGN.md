# DESIGN.md

Panduan tampilan SAVIRA. Nilai yang berlaku ada di [tokens.css](src/design/tokens.css); dokumen ini menjelaskan asal dan alasannya. Contoh hidupnya: `npm run dev`, lalu buka `http://localhost:5173` (halaman depan) atau `http://localhost:5173/gaya.html` (komponen lepas).

**Status:** satu gaya, **Kertas**, untuk semua halaman, sesuai permintaan pemilik pada 23 Desember 2026. Tidak ada tema angkasa.

**Perlu dikonfirmasi pemilik:** nama maskot "Vira".

## 1. Arah gaya

SAVIRA terlihat seperti poster lab yang dicetak di atas kertas, lalu bendanya keluar dari kertas itu.

| Unsur | Ciri |
| --- | --- |
| Kertas | Krem bertitik cetak. Di pembuka, tiap kedalaman punya warna kertas sendiri: krem, hijau sel, biru molekul |
| Kartu | Garis tinta 3 px, bayangan keras ke kanan bawah, warna mata pelajaran penuh |
| Benda 3D | Warna rata bertingkat empat dengan garis tinta setebal garis kartu, jadi model dan kartu tampak dicetak dengan tinta yang sama |
| Huruf | Anton kapital untuk judul, Plus Jakarta Sans untuk teks |

### 1.1 Tabel Periodik Materi

Peta semua topik digambar seperti tabel periodik. Ini hiasan khas SAVIRA, jadi bagian di sekitarnya dibuat tenang.

- Satu petak berisi nomor, simbol dua huruf, nama, warna mata pelajaran, dan ikon bentuk modul.
- 9 kolom di layar lebar, 6 di tablet, 3 di ponsel. Nama topik tidak pernah dipotong dengan elipsis.
- Saringan menghilangkan petak yang tidak cocok. Meredupkannya sudah dicoba, tetapi hasilnya sering jatuh di luar layar.
- Simbol harus unik dan dijaga oleh [peta.test.ts](src/materi/peta.test.ts).

Lampu yang menandai konsep terkuasai digambar seperti ujung antena Vira.

## 2. Gambar referensi

Aku melihat setiap gambar. Isinya sesuai dengan tabel di master prompt. Heks berasal dari k-means pada piksel gambar, bukan perkiraan. Font pada gambar tidak bisa dipastikan, jadi hanya kelasnya yang dicatat.

| No | Isi | Palet terukur | Bentuk dan gerak | Ambil | Jangan ambil |
| --- | --- | --- | --- | --- | --- |
| 1 | Layar aplikasi HP dan enam contoh warna | `#FEFEFE` `#303030` `#7377FC` `#F66554` `#F6CC62` `#C2D4C7` | Sans geometris; radius besar; kartu warna penuh tanpa bayangan | Warna subjek, kartu blok warna | Layar aplikasi, nama pembuat |
| 2 | Situs neobrutalism | `#E2DCBE` `#C84E20` `#513F2A` `#DDA953` `#4D8277` | Kondensed kapital; garis hitam tebal; bayangan keras kanan bawah; kartu agak miring; titik halftone | Garis tebal, bayangan keras | Teks, foto, krem dan oranye |
| 3 | Poster alat pengembang | `#EDEBE1` `#040303` `#9A6BEB` `#D0E04D` `#F76F3C` | Kondensed sangat tebal; sudut siku; bayangan hitam kanan bawah; tekstur kertas | Hierarki judul yang tegas | Logo produk, tata letak poster, label bernomor |
| 4 | Delapan pose maskot | `#042364` `#113E90` `#1967D6` `#5CB3F6` `#FBD26A` | Garis navy tebal, bentuk bulat, kilap putih | Semuanya, sebagai maskot | Gambar datarnya; bentuknya dibuat ulang dalam 3D |
| 5 | Maskot utama | `#082662` `#0F4297` `#1964CA` `#33A4F8` `#6CC4F8` `#BBE0FA` `#FCC83C` | Sama seperti gambar 4 | Logo dan hero | Orbit di sekeliling badan, karena terbaca sebagai tema angkasa |
| 6 | Mockup situs parallax bertema gunung | `#171714` `#2A2928` `#49413D` `#D7AE98` `#F5DFCD` | Serif kontras tinggi; tombol pil; lapisan bergerak dengan kecepatan berbeda | Kedalaman berlapis, judul serif | Foto gunung, krem dan persik |
| 7 | Mockup situs 3D bertema planet | `#161510` `#27211A` `#403025` `#F4E9DD` `#DBB89F` | Objek besar di kanan; cahaya tepi hangat; navigasi titik vertikal; petunjuk seret | Cahaya tepi, petunjuk interaksi, skala vertikal | Planet, teks |
| 8 | Layar kuis gestur | `#0F162B` `#242C43` `#195CF2` `#9417EF` | Kartu jawaban besar radius 16 px; kursor bidik; kamera kecil di kanan bawah | Dua atau empat kartu besar, kamera kecil, status di sudut | Tata letak persis, soal, wajah pengguna |

### Titik sampel maskot

| Bagian | Heks |
| --- | --- |
| Kaca wajah | `#092259` |
| Mata | `#A0F0FE` |
| Mulut | `#99F2FF` |
| Orbit | `#29A2F2` |
| Kuning atom | `#FEC633` |
| Isi labu | `#43F6BE` |

## 3. Warna

| Token | Terang | Gelap | Peran |
| --- | --- | --- | --- |
| `--bg` | `#F3EEE3` | `#1B1819` | Latar halaman, kedalaman magnet |
| `--surface` | `#FFFCF4` | `#2A2627` | Kartu |
| `--text` | `#1F1C1D` | `#F3EEE3` | Teks utama |
| `--text-redup` | `#5F5852` | `#BDB4A8` | Teks pendukung |
| `--outline` | `#1F1C1D` | `#F3EEE3` | Garis tepi |
| `--bayang` | `#1F1C1D` | `#6F6860` | Bayangan keras |
| `--aksen` | `#1967D6` | `#7CC9F7` | Tombol utama, tautan, fokus |
| `--latar-sel` | `#C6E6D0` | `#1C3227` | Kedalaman sel, modul transpor membran, sintesis protein, dan metabolisme, layar gestur, ruang meja rakit, gerbang membran, sel darah putih, meja sunting, kloroplas, stroma, bengkel lokomotif, gerbong es, bengkel muatan, anjungan radar, klinik kapal, bengkel jam, meja reaksi, bak pelapis, kebun rempah, dan dapur ester |
| `--latar-molekul` | `#C5E4F5` | `#182C3A` | Kedalaman molekul, penutup, modul elektrokimia dan kimia organik, ruang tetes air, piring, dinding sel usus, jalur pengiriman insulin, membran tilakoid, langit di sekitar awan badai, Mercusuar Lentera, alun-alun, menara jam, pantai penyu, kaki robot, bengkel rantai, dan rak gugus |
| `--latar-medan` | `#DCD9FB` | `#262442` | Modul induksi magnet, termodinamika, medan listrik, gelombang elektromagnetik, dan relativitas, ruang medan, kumparan, awan elektron, aliran darah, inti sel beta, meja salin, klinik gen, saluran cerna, krista, korek api piston, silinder, neraca Coulomb, ruang kapasitor, ruang radio, gerbong kota, gardu tenaga, bengkel sel, dan menara penyulingan |
| `--latar-kota` | `#C9D5F7` | `#1C2546` | Langit di ruang kota, sampul permainannya, galeri bentuk, ruang mesin pompa, ribosom, mitokondria otot, ketel uap, roda penggerak, peta medan, menara petir, dek pengamat, terowongan, dada robot, dan ruang isomer |
| `--biologi` | `#8ED1AB` | sama | Lab Biologi |
| `--fisika` | `#8F8BFF` | sama | Lab Fisika |
| `--kimia` | `#F6CC62` | sama | Lab Kimia |
| `--kuning` | `#FEC633` | sama | Huruf V di logo, baris "Kamu", hotspot |
| `--coral` | `#F66554` | sama | Kromosom dari ibu, kutub utara magnet, oksigen |
| `--sky` | `#7CC9F7` | sama | Antena Vira |
| `--benar` | `#3CCB8F` | sama | Jawaban benar |
| `--keliru` | `#FFB3A8` | sama | Belum tepat |

### Kontras

| Pasangan | Terang | Gelap |
| --- | --- | --- |
| `--text` di `--bg` | 14,61 | 15,24 |
| `--text-redup` di `--bg` | 6,04 | 8,61 |
| `--aksen` di `--bg` | 4,59 | 9,70 |
| `--text-redup` di `--latar-sel` | 5,20 | 6,68 |
| `--text-redup` di `--latar-molekul` | 5,26 | 7,02 |
| `--text-redup` di `--latar-medan` | 5,11 | 7,26 |
| `--text-redup` di `--latar-kota` | 4,77 | 7,31 |
| Teks tombol di `--aksen` | 5,31 | 9,30 |
| `--ink` di `--fisika` | 5,88 | 5,88 |
| `--ink` di `--coral` | 5,56 | 5,56 |
| `--ink` di `--biologi` | 9,55 | 9,55 |

Batasnya 4,5:1 untuk teks dan 3:1 untuk garis tepi. [kontras.test.ts](src/design/kontras.test.ts) mengujinya di kedua tema, jadi mengganti token bisa menggagalkan CI. Teks di atas warna penuh selalu `--ink`.

### Aturan warna

- Warna tidak pernah menjadi satu-satunya penanda. Opsi kuis juga dibedakan dengan bentuk lencana huruf (lingkaran, kotak, segitiga, belah ketupat), dan hasilnya memakai ikon serta tulisan.
- Warna mata pelajaran hanya untuk lab, penunjuk mata pelajaran, opsi kuis, dan ubin huruf di pembuka.
- Pola titik dan bola lampu berupa gambar SVG, bukan gradien CSS. Gradien di sana membuat gulir pertama tersendat; angkanya ada di [DECISIONS.md](DECISIONS.md).

## 4. Huruf

Dihosting sendiri lewat Fontsource, dua keluarga saja.

| Peran | Font | Pengaturan |
| --- | --- | --- |
| Judul, simbol topik, logo | Anton | Kapital, spasi baris 1,08 sampai 1,12 |
| Teks dan tombol | Plus Jakarta Sans | 400 sampai 700 |

| Token | Ukuran | Dipakai untuk |
| --- | --- | --- |
| `--t-1` | 16 px | Teks |
| `--t-2` | 20 px | Pengantar |
| `--t-3` | 22 sampai 28 px | Judul kartu |
| `--t-4` | 34 sampai 54 px | Judul bagian |

Judul pembuka mengikuti lebar dan tinggi layar, sampai 122 px, supaya judul, tombol, dan pilihan model muat di laptop 1366 x 768.

Penulisan: kapital pada judul Anton berasal dari CSS, teks aslinya kalimat biasa. Tanpa emoji. Jawaban keliru disebut "Belum tepat". Vira berbicara paling banyak dua kalimat di luar percakapan.

## 5. Bentuk, jarak, dan kedalaman

- **Radius:** 4 px untuk benda kecil dan tombol, 6 px untuk kartu.
- **Garis:** 3 px.
- **Bayangan:** keras, tanpa blur, 7 px ke kanan bawah. Hanya untuk benda yang bisa ditekan atau panel utama.
- **Jarak:** kelipatan 4 px. Antarbagian 72 sampai 128 px.
- **Sasaran sentuh:** minimal 44 px, kartu jawaban minimal 76 px.

## 6. Gerak

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `--d-mikro` | 120 ms | Tekan, hover |
| `--d-kecil` | 200 ms | Perubahan warna dan status |
| `--d-sedang` | 320 ms | Panel masuk |
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` | Semua transisi |

Gerak dipakai untuk tiga hal: menjawab tindakan siswa, menunjukkan kedalaman saat menggulir, dan memperagakan cara memakai SAVIRA. Yang bergerak sendiri hanya benda 3D, penunjuk hotspot, dan loader.

### 6.1 Gulir

| Bagian | Yang terjadi |
| --- | --- |
| Seluruh halaman | Lenis menghaluskan roda mouse dan touchpad. Layar sentuh memakai gulir bawaan |
| Pembuka | Layar menempel selama 410svh. Lampu terbuka seperti lubang di kertas menuju sel, lalu sitoplasma terbuka menuju molekul air. Vira ikut menyelam dan berganti alat. Penggaris di kanan menunjukkan ukurannya, dari 5 cm sampai 0,3 nm |
| Lembar belajar | Naik menutupi adegan 3D seperti kertas |
| Gestur | Layar menempel selama 240svh. Tangan memperagakan arahkan, cubit, dan seret mengikuti gulir, memakai ambang cubit yang sama dengan pelacak aslinya |
| Tabel materi | Petak masuk sekali secara diagonal, dan berpindah tempat saat disaring |
| Kuis | Papan berdiri dari posisi rebah |
| Penutup | Tersingkap dari bawah lembar belajar |

### 6.2 Parallax

Lapisannya, dari yang paling jauh: titik kertas, model 3D, potongan kertas yang beterbangan, Vira, teks. Di pembuka, ketiga baris judul pergi dengan kecepatan berbeda. Di bagian belajar yang bergeser adalah kartu dan spesimen 3D di tepi halaman (`Lapis` di [gerak.tsx](src/beranda/gerak.tsx)), bukan paragraf.

### 6.3 Yang bisa dimainkan

| Benda | Tindakan | Jawabannya |
| --- | --- | --- |
| Magnet di pembuka | Seret keluar masuk kumparan | Lampu menyala mengikuti kecepatan perubahan fluks; saat terang, Vira bersorak |
| Sel dan molekul | Seret | Berputar, lalu kembali ke sudut terbaiknya |
| Huruf PEGANG | Seret | Terangkat, lalu memantul ke tempatnya |
| Balon kata Vira | Ketuk | Vira melambai dan memberi petunjuk berikutnya |
| Vira | Gerakkan kursor atau ketuk | Kepalanya mengikuti kursor; diketuk, Vira melompat |
| Kartu lab | Arahkan kursor | Spesimennya bereaksi: kromosom membuka, magnet bergerak |
| Kuis | Pilih, minta petunjuk, kunci | Vira berpikir, menjelaskan, atau bersorak |
| Logo di penutup | Lewati atau ketuk hurufnya | Huruf melompat satu per satu |

Di layar sentuh, menyeret ke atas dan ke bawah tetap menggulir halaman.

### 6.4 Batas

- Paling banyak dua bagian yang menempel di satu halaman.
- Hanya `transform` dan `opacity` yang digerakkan. Tidak ada `backdrop-filter` atau `blur` di atas kanvas 3D.
- Pada `prefers-reduced-motion`, parallax, putaran otomatis, dan gulir halus mati. Adegan berganti langsung di tiap kedalaman, dan siswa tetap bisa memutar model.

### 6.5 Halaman modul

- **Pertanyaan dulu.** Tiap bagian dibuka satu pertanyaan besar selebar layar. Setelah itu halamannya tenang: tanpa parallax, dan yang bergerak hanya model.
- **Model menempel, bacaan bergulir.** Di layar lebar model di kiri, di HP di atas. Model berpindah ke keadaan yang sedang dibaca, dan kartunya diberi label kuning.
- **Warna kromosom:** merah `--ibu`, biru `--ayah`. Sama di model, bagan kecil, dan teks.
- **Soal memakai Plus Jakarta Sans tebal,** bukan Anton kapital, karena kalimatnya panjang.
- **Istilah** bergaris bawah biru dan bisa diketuk untuk melihat artinya.
- Kelas CSS halaman modul berawalan `m-`, supaya tidak bentrok dengan halaman depan.

### 6.6 Layar permainan

- **Ruang memenuhi layar.** Panel menempel di tepi dan tengahnya kosong: misi di kiri atas, Vira di kiri bawah, kamera di kanan, tugas saat ini di pita kuning.
- **Kabut sewarna latar** menyamarkan ujung ruang, supaya siswa merasa di dalam, bukan melihat model dari luar.
- **Latihan sebelum misi.** Satu gerakan setiap kali, dengan tangan putih yang memperagakannya di kanan atas. Pita tugas terisi hijau selama gerakannya ditahan, dan gerakan yang terbaca salah disebut namanya.
- **Tangan siswa digambar 3D warna kuning** mengikuti kamera, dan tangan contoh berwarna putih. Lingkaran kecil di tangannya adalah titik yang menunjuk.
- **Daftar gerakan** di kanan atas selama misi. Baris yang sedang terbaca berwarna kuning, dan gerakan yang diminta diberi kotak.
- **Benda di dunia nyata ikut tema.** Di tema gelap, tanah dan bukit di ruang kota ikut malam, supaya jendela yang menyala paling menonjol.
- **Di HP, daftar misi menutup sendiri** setelah siswa meminta bantuan, supaya peragaannya terlihat.
- **Jawaban dengan tangan** dipilih lewat bentuk yang meniru isinya, misalnya satu telunjuk untuk lurus dan dua jari untuk bentuk V. Gambar tangannya selalu ditemani tulisan.
- **Selama peragaan berjalan,** pita tugas dan tombol jawaban meredup, karena soalnya belum bisa dijawab.
- **Di laptop berlayar pendek,** daftar misi menepi saat kartu jawaban tangan tampil, supaya kartu Vira tidak menutupinya.
- **Cincin putus-putus** menandai benda yang bisa dikerjakan. Garisnya menjadi kuning penuh saat bisa diperiksa atau sedang ditahan.
- **Panah kuning di tepi** menunjukkan arah bagian yang belum ditemukan.
- **Tanda tanya kuning** berarti belum dikenal. Setelah diperiksa, tandanya berganti nama bagian.
- **Petunjuk mengikuti alat terakhir:** gerakan tangan, klik, atau sentuhan.
- Kelas CSS-nya berawalan `j-`.

### 6.7 Panel Vira

- **Kepala kuning, badan kertas.** Pertanyaan siswa di kanan berwarna biru, jawaban di kiri berwarna kertas. Letak dan bentuknya sama di modul, permainan, dan halaman depan.
- **Dibaca dari awal.** Saat jawaban datang, pertanyaannya menempel di atas dan jawabannya tumbuh ke bawah, jadi siswa tidak perlu menggulir balik.
- **Asal jawaban selalu tertulis:** "Dijawab AI" atau "Dari materi SAVIRA".
- **Di laptop panelnya tidak menahan layar,** supaya model tetap bisa diputar sambil bertanya. Di HP panelnya memenuhi layar.
- Kelas CSS-nya berawalan `v-`.

### 6.8 Akun, dasbor, dan gerbang

- **Satu benda pengikat: Kartu Lab.** Kartu 3D yang tergantung di tali, dengan teman Vira di dalamnya. Muncul di halaman depan, daftar, masuk, dan profil. Isinya berubah saat siswa mengetik, dan kartunya bisa diseret, diputar, serta berayun mengikuti guliran.
- **Delapan teman, delapan warna:** langit, daun, bara, lebah, anggur, salju, arang, dan delima. Warna temannya menjadi warna dinding di belakang kartu. Daftarnya di [rupa.ts](src/akun/rupa.ts).
- **Vira ikut bereaksi:** menunjuk saat menunggu, menutup mata saat kata sandi diketik, terkejut saat kata sandinya ditampilkan, dan bersorak saat berhasil.
- **Podium 3D hanya berisi pemain sungguhan.** Kalau baru ada satu pemain, podiumnya berisi satu.
- **Poin baru dirayakan di tempatnya,** lewat kabar kecil di pojok. Tidak ada layar yang menghentikan belajar.
- **Tanpa WebGL** kartunya tetap tampil datar, dan semua formulir tetap bisa dipakai.
- **Kesalahan isian** muncul setelah siswa meninggalkan kolomnya, hilang begitu ia memperbaikinya, dan tombol kirim tidak pernah mati.
- Kelas CSS-nya berawalan `a-` (formulir), `d-` (dasbor), `g-` (gerbang), dan `kk` (ajakan di halaman depan).

## 7. Maskot dan logo

Keduanya model 3D yang dibuat dengan kode, tanpa berkas model yang perlu diunduh. Gambar asli tetap ada di `brand/source/` sebagai acuan bentuk.

| Bagian | Berkas |
| --- | --- |
| Tinta, garis tepi, cahaya | [tinta.ts](src/scenes/tinta.ts) |
| Vira | [vira.ts](src/scenes/vira.ts) |
| Logo | [logo.ts](src/scenes/logo.ts) |
| Magnet, kromosom, sel, molekul | [benda.ts](src/scenes/benda.ts) |
| Pembuka | [Panggung.tsx](src/scenes/Panggung.tsx) |
| Semua tampilan 3D kecil | [studio.ts](src/scenes/studio.ts), dipasang lewat [Tiga.tsx](src/beranda/Tiga.tsx) |

| Pose Vira | Dipakai untuk |
| --- | --- |
| `tunjuk` | Magnet di pembuka, petunjuk dan penjelasan kuis, menjawab di Tanya Vira |
| `kagum` | Sel di pembuka |
| `labu` | Molekul di pembuka |
| `pikir` | Kuis: menunggu siswa memilih, sambil melihat ke pilihannya |
| `sorak` | Jawaban benar, lencana, penutup |
| `laptop` | Tanya Vira saat menunggu, tombol Vira di modul, ikon situs |

- **Logo:** huruf Anton tebal berwarna biru. Huruf V berwarna kuning dan memakai antena Vira, karena V adalah huruf yang sama-sama dimiliki SAVIRA dan Vira.
- **Potret:** gambar di `public/brand/` dirender dari model yang sama. Tampil sebelum 3D siap, di navigasi, dan di peramban tanpa WebGL. Setelah mengubah model, jalankan `npm run dev`, lalu `npm run potret`.
- **Ikon:** kepala Vira di ubin kuning, 32, 192, dan 512 px.
- Ruang kosong di sekeliling logo minimal setinggi antena. Lebar minimum 96 px.
- **Keterbatasan:** `potret` memakai Google Chrome di lokasi bawaan Windows; lokasi lain diisi lewat variabel `CHROME`. Logo versi vektor untuk cetak belum ada.
