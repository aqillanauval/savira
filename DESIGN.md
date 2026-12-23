# DESIGN.md

Panduan tampilan SAVIRA. Nilai yang berlaku ada di [tokens.css](src/design/tokens.css); dokumen ini menjelaskan asal dan alasannya. Contoh hidupnya: `npm run dev`, lalu buka `http://localhost:5173` (halaman depan) atau `http://localhost:5173/gaya.html` (komponen lepas).

**Status:** halaman depan memakai **Gabungan**, menunggu persetujuan pemilik. Bagian 3 sampai 5 menjelaskan token dasar (gaya Es yang pertama). Nilai yang ditimpa Gabungan ada di Bagian 1.1 dan [gaya.css](src/beranda/gaya.css).

**Perlu dikonfirmasi pemilik:** nama maskot "Vira". Sampai ada keputusan lain, nama ini dipakai di seluruh aplikasi.

## 1. Arah gaya

SAVIRA memakai tiga lapisan. Tiap bagian halaman memakai tepat satu lapisan, supaya gayanya tidak bertabrakan.

| Lapisan | Dipakai di | Ciri |
| --- | --- | --- |
| Sinematik | Hero, hub, adegan 3D | Navy gelap, cahaya tepi biru dan hangat, judul serif besar, kaca tipis |
| Antarmuka belajar | Lab, kuis, papan peringkat, Vira | Warna subjek penuh, garis navy tebal, bayangan keras, judul kondensed |
| Karakter | Maskot, lencana, keadaan kosong | Gambar maskot apa adanya |

### 1.1 Gabungan

| Lapisan | Varian | Judul | Latar | Aksen |
| --- | --- | --- | --- | --- |
| Sinematik | Semesta | Instrument Serif miring | `#080C18` | `#FFD3A8` |
| Antarmuka belajar | Kertas | Anton, kapital | `#F3EEE3`, kartu `#FFFCF4` | `#1967D6` |

Teks di keduanya memakai Plus Jakarta Sans, jadi totalnya tiga keluarga font. Krem menjadi penghubung: warna judul di bagian gelap dan warna latar di bagian terang. Varian dipasang lewat `data-gaya` pada pembungkus bagian, bukan pada `<html>`, supaya dua lapisan bisa hidup di satu halaman.

### 1.2 Tabel Periodik Materi

Peta semua topik digambar seperti tabel periodik. Ini hiasan khas SAVIRA, jadi bagian di sekitarnya dibuat tenang.

- Satu petak berisi nomor, simbol dua huruf, nama, warna mata pelajaran, dan ikon bentuk modul.
- 9 kolom di layar lebar, 6 di tablet, 3 di ponsel. Nama topik tidak pernah dipotong dengan elipsis.
- Saringan menghilangkan petak yang tidak cocok. Meredupkannya sudah dicoba, tetapi hasilnya sering jatuh di luar layar.
- Simbol harus unik dan dijaga oleh [peta.test.ts](src/materi/peta.test.ts).

Lampu yang menandai konsep terkuasai digambar seperti ujung antena Vira. Itu satu-satunya hiasan yang berulang di semua halaman.

## 2. Gambar referensi

Aku melihat setiap gambar. Isinya sesuai dengan tabel di master prompt. Heks berasal dari k-means pada piksel gambar, bukan perkiraan. Font pada gambar tidak bisa dipastikan, jadi hanya kelasnya yang dicatat.

| No | Isi | Palet terukur | Bentuk dan gerak | Ambil | Jangan ambil |
| --- | --- | --- | --- | --- | --- |
| 1 | Layar aplikasi HP dan enam contoh warna | `#FEFEFE` `#303030` `#7377FC` `#F66554` `#F6CC62` `#C2D4C7` | Sans geometris; radius besar; kartu warna penuh tanpa bayangan | Warna subjek, kartu blok warna | Layar aplikasi, nama pembuat |
| 2 | Situs neobrutalism | `#E2DCBE` `#C84E20` `#513F2A` `#DDA953` `#4D8277` | Kondensed kapital; garis hitam tebal; bayangan keras kanan bawah; kartu agak miring; titik halftone | Garis tebal, bayangan keras | Teks, foto, krem dan oranye |
| 3 | Poster alat pengembang | `#EDEBE1` `#040303` `#9A6BEB` `#D0E04D` `#F76F3C` | Kondensed sangat tebal; sudut siku; bayangan hitam kanan bawah; tekstur kertas | Hierarki judul yang tegas | Logo produk, tata letak poster, label bernomor |
| 4 | Delapan pose maskot | `#042364` `#113E90` `#1967D6` `#5CB3F6` `#FBD26A` | Garis navy tebal, bentuk bulat, kilap putih | Semuanya, sebagai maskot | Menggambar ulang atau mengubah gaya |
| 5 | Maskot utama | `#082662` `#0F4297` `#1964CA` `#33A4F8` `#6CC4F8` `#BBE0FA` `#FCC83C` | Sama seperti gambar 4 | Logo dan hero | Sama seperti gambar 4 |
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
| `--bg` | `#E8F4FE` | `#071230` | Latar halaman |
| `--surface` | `#FFFFFF` | `#0F1D45` | Kartu |
| `--text` | `#04143A` | `#E6EEFF` | Teks utama |
| `--text-redup` | `#46608F` | `#9FB3DC` | Teks pendukung |
| `--outline` | `#082662` | `#7C98D8` | Garis tepi |
| `--bayang` | `#082662` | `#1D4594` | Bayangan keras |
| `--aksen` | `#1967D6` | `#5CB3F6` | Tombol utama, tautan, fokus |
| `--biologi` | `#8FDDBF` | `#8CCBB3` | Lab Biologi |
| `--fisika` | `#7377FC` | `#8D90F2` | Lab Fisika |
| `--kimia` | `#F6CC62` | `#E5C477` | Lab Kimia |
| `--benar` | `#3CCB8F` | `#54C295` | Jawaban benar |
| `--keliru` | `#FFB3A8` | `#EBA79D` | Belum tepat |
| `--coral` | `#F66554` | sama | Energi, kromosom dari ibu |
| `--cyan` | `#99F2FF` | sama | Cahaya kecil, kursor, penunjuk 3D |
| `--kuning` | `#FEC633` | sama | Baris "Kamu", lencana, genggaman |

`--biologi` berada di antara hijau gambar 1 dan hijau labu Vira.

### Kontras

| Pasangan | Rasio |
| --- | --- |
| Putih di `#1967D6` | 5,31 |
| `#04143A` di `--fisika` | 4,95 |
| `#04143A` di `--coral` | 5,92 |
| `#04143A` di `#6CC4F8` | 9,34 |
| `#04143A` di `--kimia` | 11,77 |
| `#46608F` di `#E8F4FE` | 5,65 |
| `#E6EEFF` di `#071230` | 15,85 |
| `#9FB3DC` di `#071230` | 8,75 |

Batasnya 4,5:1 untuk teks dan 3:1 untuk garis tepi. [kontras.test.ts](src/design/kontras.test.ts) mengujinya di kedua tema, jadi mengganti token bisa menggagalkan CI. Teks di warna subjek selalu `#04143A`; navy `#082662` di atas `--fisika` hanya 3,94.

### Aturan warna

- Warna tidak pernah menjadi satu-satunya penanda. Opsi kuis juga dibedakan dengan bentuk lencana huruf (lingkaran, kotak, segitiga, belah ketupat), dan hasilnya memakai ikon serta tulisan.
- Warna subjek hanya untuk lab, penunjuk subjek, dan opsi kuis.
- Cyan hanya untuk benda kecil yang bercahaya.

## 4. Huruf

Semua huruf dihosting sendiri lewat Fontsource. Halaman depan memakai tiga keluarga dari Bagian 1.1, dan ketiganya diminta sejak awal di `index.html` supaya teks tidak berganti bentuk saat halaman dibuka. Archivo di bawah ini adalah huruf token dasar, sekarang hanya dipakai di halaman percobaan gestur.

| Peran | Font | Pengaturan |
| --- | --- | --- |
| Judul antarmuka | Archivo | Lebar 62%, tebal 850 |
| Teks dan tombol | Archivo | Lebar normal, 400 sampai 700 |

- **Archivo** mewakili judul kondensed di gambar 2 dan 3 sekaligus menjadi teks bacaan, jadi cukup satu berkas font.

| Token | Ukuran | Dipakai untuk |
| --- | --- | --- |
| `--t-1` | 16 px | Teks |
| `--t-2` | 20 px | Pengantar |
| `--t-3` | 22 sampai 28 px | Judul kartu |
| `--t-4` | 34 sampai 54 px | Judul bagian |
| `--t-5` | 46 sampai 96 px | Judul hero |

Penulisan: huruf kapital hanya di awal kalimat, tanpa emoji. Jawaban keliru disebut "Belum tepat". Vira berbicara paling banyak dua kalimat di luar percakapan.

## 5. Bentuk, jarak, dan kedalaman

- **Radius:** 8 px untuk benda kecil, 16 px untuk kartu, pil untuk tombol.
- **Garis:** 1 sampai 2,5 px mengikuti `--brutal-intensity`.
- **Bayangan:** keras, tanpa blur, ke kanan bawah sejauh 0 sampai 5 px, mengikuti token yang sama. Hanya untuk benda yang bisa ditekan atau panel utama.
- **Jarak:** kelipatan 4 px. Antarbagian 72 sampai 128 px.
- **Sasaran sentuh:** minimal 44 px, kartu jawaban minimal 76 px.

`--brutal-intensity` bernilai 0 sampai 1. Bagian sinematik memakai 0, bagian belajar 1.

## 6. Gerak

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `--d-mikro` | 120 ms | Tekan, hover |
| `--d-kecil` | 200 ms | Perubahan warna dan status |
| `--d-sedang` | 320 ms | Panel masuk |
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` | Semua transisi |

Gerak dipakai untuk tiga hal: menjawab tindakan siswa, menunjukkan kedalaman saat menggulir, dan memperagakan cara memakai SAVIRA. Yang bergerak sendiri hanya adegan 3D, penunjuk hotspot, dan loader.

### 6.1 Gulir

| Bagian | Yang terjadi |
| --- | --- |
| Seluruh halaman | Lenis menghaluskan roda mouse dan touchpad. Layar sentuh memakai gulir bawaan |
| Pembuka | Layar menempel selama 410svh. Kamera menembus lampu ke sel, lalu menembus sitoplasma ke molekul air. Penggaris di kanan menunjukkan ukurannya, dari 5 cm sampai 0,3 nm |
| Lembar belajar | Naik menutupi adegan 3D seperti kertas |
| Gestur | Layar menempel selama 240svh. Tangan memperagakan arahkan, cubit, dan seret mengikuti gulir, memakai ambang cubit yang sama dengan pelacak aslinya |
| Tabel materi | Petak masuk sekali secara diagonal, dan berpindah tempat saat disaring |
| Kuis | Papan berdiri dari posisi rebah |
| Penutup | Tersingkap dari bawah lembar belajar |

### 6.2 Parallax

Lapisannya, dari yang paling jauh: debu, model 3D, teks, cahaya depan. Di pembuka, ketiga baris judul pergi dengan kecepatan berbeda. Di bagian belajar yang bergeser adalah kartu dan stiker spesimen (`Lapis` di [gerak.tsx](src/beranda/gerak.tsx)), bukan paragraf.

### 6.3 Batas

- Paling banyak dua bagian yang menempel di satu halaman.
- Hanya `transform` dan `opacity` yang digerakkan. Tidak ada `backdrop-filter` atau `blur` di atas kanvas 3D.
- Pada `prefers-reduced-motion`, parallax, putaran otomatis, dan gulir halus mati. Adegan berganti langsung di tiap kedalaman, dan siswa tetap bisa memutar model.

## 7. Maskot dan logo

Berkas asli ada di `brand/source/`, hasil potongannya di `public/brand/`.

| Pose | Berkas | Dipakai untuk |
| --- | --- | --- |
| Menunjuk, membaca buku | `vira.webp` | Logo penuh, hero, loader |
| Jempol | `vira-benar.webp` | Jawaban benar, misi selesai |
| Buku dan bohlam | `vira-penjelasan.webp` | Penjelasan, "Tahukah kamu" |
| Berpikir | `vira-petunjuk.webp` | Petunjuk, belum tepat |
| Bersorak | `vira-bersorak.webp` | Lencana, naik peringkat |
| Pusing | `vira-pusing.webp` | Beberapa kali belum tepat: tawarkan bantuan |
| Kacamata dan labu | `vira-eksperimen.webp` | Mulai eksperimen, Lab Kimia |
| Terkejut | `vira-terkejut.webp` | Penemuan, peringatan keselamatan |
| Laptop | `vira-laptop.webp` | Konsultasi dengan Vira |

- Ikon tersedia dalam 32, 192, dan 512 px. Versi satu warna: `vira-mono.webp`.
- Ruang kosong di sekeliling logo minimal setinggi antena. Ukuran minimum 32 px untuk ikon dan 96 px untuk logo penuh.
- **Keterbatasan:** semua varian dipotong dari gambar raster berlatar putih. Sebagian ujung orbit terpotong dan tepinya sedikit kasar bila diperbesar. Berkas vektor atau PNG transparan asli tetap dibutuhkan sebelum rilis.
