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

`src/spike-gestur/` adalah kode sekali pakai. Yang dibawa ke Fase 4 hanya `src/engine/tangan.ts` dan angka di atas.

## Lighthouse

### Halaman depan sekarang

Setelah maskot 3D, simulasi HP diukur dua kali: performa 59 dan 62, aksesibilitas 100, LCP 2,8 dan 2,5 detik, CLS 0, Total Blocking Time 4,0 detik. Desktop diukur sekali: performa 72, aksesibilitas 100. Target 80 di HP **belum tercapai**.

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
