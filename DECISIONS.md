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

## Terbuka

| Topik | Yang perlu diputuskan | Tenggat |
| --- | --- | --- |
| Arah gaya | Setujui Gabungan, atau pilih Semesta atau Kertas untuk seluruh halaman. Setelah dipilih, `tokens.css` mengikuti, lalu `varian.css` dan font yang kalah dihapus | Sebelum Fase 1 |
| Peta 54 topik | Guru memeriksa topik yang kurang dan kelas tiap topik. Dokumen kurikulum resmi belum bisa dibuka | Sebelum Fase 9 |
| Penyedia AI untuk Vira | Ketentuan Gemini API melarang aplikasi untuk pengguna di bawah 18 tahun. OpenAI dan Anthropic mengizinkan dengan syarat, tetapi baru dibaca lewat ringkasan pencarian. Baca ketentuan aslinya sebelum memilih | Sebelum fase Vira |
| Akun tamu Supabase | Batas bawaan login anonim 30 per jam per alamat IP. Satu kelas di Wi-Fi sekolah bisa melewatinya | Sebelum fase akun |
| Nama maskot | "Vira" menunggu konfirmasi pemilik | Sebelum rilis |
| Berkas logo asli | Vektor atau PNG transparan | Sebelum rilis |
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

## Angka awal Lighthouse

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
