# SAVIRA

Situs belajar Biologi, Fisika, dan Kimia SMA, kelas X sampai XII, dengan model 3D yang bisa digerakkan lewat mouse, layar sentuh, atau keyboard. Permainan Jelajah Sel, Nyalakan Kota, Rakit Molekul, Misi Oralit, Pabrik Insulin, Jejak Energi, Kereta Es Krim, Penjinak Petir, Kapal Tujuh Gelombang, Kota Cahaya Lambat, Robot Penjaga Penyu, dan Peracik Aroma juga bisa dikendalikan dengan gerakan tangan di depan kamera. Siswa yang bingung bisa bertanya ke Vira, tutor AI yang menjawab dengan bahan dari modul yang sedang dibuka.

Tanpa akun, siswa bisa mencoba satu modul beserta permainannya selama tiga jam, sekali saja. Dengan akun, semua modul terbuka, kemajuannya ikut ke perangkat lain, dan poinnya masuk papan peringkat. Akunnya cukup nama pengguna dan kata sandi, tanpa email.

**Status:** Fase 2. Dua belas modul sudah bisa dipelajari: pembelahan sel, induksi magnet, bentuk molekul, transpor membran, sintesis protein, metabolisme, termodinamika, medan listrik, gelombang elektromagnetik, relativitas, elektrokimia, dan kimia organik. Belum ada materi yang diperiksa guru, dan belum ada siswa yang mencobanya. AI Vira sudah menjawab dengan Gemini sungguhan, tetapi kedelapan uji wajibnya belum semuanya terjawab. Situsnya tayang di https://savira-sooty.vercel.app dengan basis data Neon.

## Menjalankan

Butuh Node.js 24.

```sh
npm install
npm run dev
```

| Alamat | Isi |
| --- | --- |
| `http://localhost:5173/` | Halaman depan |
| `http://localhost:5173/daftar.html` dan `/masuk.html` | Membuat akun, masuk, dan memulihkan akun |
| `http://localhost:5173/dasbor.html` | Ringkasan, papan peringkat (`#peringkat`), dan profil (`#profil`) |
| `http://localhost:5173/pembelahan-sel.html` | Modul pembelahan sel |
| `http://localhost:5173/jelajah-sel.html` | Permainan Jelajah Sel, bagian dari modul pembelahan sel |
| `http://localhost:5173/induksi-magnet.html` | Modul induksi magnet |
| `http://localhost:5173/nyalakan-kota.html` | Permainan Nyalakan Kota, bagian dari modul induksi magnet |
| `http://localhost:5173/bentuk-molekul.html` | Modul bentuk molekul |
| `http://localhost:5173/rakit-molekul.html` | Permainan Rakit Molekul, bagian dari modul bentuk molekul |
| `http://localhost:5173/transpor-membran.html` | Modul transpor membran |
| `http://localhost:5173/misi-oralit.html` | Permainan Misi Oralit, bagian dari modul transpor membran |
| `http://localhost:5173/sintesis-protein.html` | Modul sintesis protein |
| `http://localhost:5173/pabrik-insulin.html` | Permainan Pabrik Insulin, bagian dari modul sintesis protein |
| `http://localhost:5173/metabolisme.html` | Modul metabolisme |
| `http://localhost:5173/jejak-energi.html` | Permainan Jejak Energi, bagian dari modul metabolisme |
| `http://localhost:5173/termodinamika.html` | Modul termodinamika |
| `http://localhost:5173/kereta-es-krim.html` | Permainan Kereta Es Krim, bagian dari modul termodinamika |
| `http://localhost:5173/medan-listrik.html` | Modul medan listrik |
| `http://localhost:5173/penjinak-petir.html` | Permainan Penjinak Petir, bagian dari modul medan listrik |
| `http://localhost:5173/gelombang-elektromagnetik.html` | Modul gelombang elektromagnetik |
| `http://localhost:5173/kapal-tujuh-gelombang.html` | Permainan Kapal Tujuh Gelombang, bagian dari modul gelombang elektromagnetik |
| `http://localhost:5173/relativitas.html` | Modul relativitas |
| `http://localhost:5173/kota-cahaya-lambat.html` | Permainan Kota Cahaya Lambat, bagian dari modul relativitas |
| `http://localhost:5173/elektrokimia.html` | Modul elektrokimia |
| `http://localhost:5173/robot-penjaga-penyu.html` | Permainan Robot Penjaga Penyu, bagian dari modul elektrokimia |
| `http://localhost:5173/kimia-organik.html` | Modul kimia organik |
| `http://localhost:5173/peracik-aroma.html` | Permainan Peracik Aroma, bagian dari modul kimia organik |
| `http://localhost:5173/tentang.html` | Cara kerja Vira, privasi, dan kredit |
| `http://localhost:5173/gaya.html` | Warna, huruf, loader, dan lencana (hanya untuk pengembangan, tidak ikut dibangun) |
| `http://localhost:5173/spike-gestur.html` | Percobaan cubit dan geser (hanya untuk pengembangan) |

Akun di komputermu tersimpan di folder `.data`, yang tidak ikut masuk repositori. Hapus foldernya untuk mulai dari kosong.

Setelah mengubah model 3D, perbarui gambar diamnya selagi `npm run dev` berjalan: `npm run potret`.

## Memasang di Vercel

1. Di Vercel, pilih Add New, Project, lalu impor repositori ini. Setelan bawaannya sudah benar, jadi langsung Deploy. Halamannya sudah tampil, tetapi akun belum bisa dibuat.
2. Buka tab Storage di proyek itu, pasang **Neon** (Postgres), pilih wilayah **Singapore**, lalu sambungkan ke proyeknya. `DATABASE_URL` terisi sendiri. Tabelnya dibuat otomatis saat akun pertama didaftarkan.
3. Di Settings, Environment Variables, isi `GEMINI_API_KEY`. Tanpa kunci, Vira mengutip materi SAVIRA.
4. Buka Deployments, lalu pilih Redeploy pada yang terbaru. Variabel baru hanya terbaca setelah langkah ini.
5. Coba buat satu akun, jawab satu soal, lalu buka papan peringkat.

Postgres lain juga bisa, asalkan `DATABASE_URL` diisi. Wilayah fungsinya `sin1` di [vercel.json](vercel.json); letakkan basis datanya di wilayah yang sama supaya cepat.

| Bagian | Berkas |
| --- | --- |
| Daftar, masuk, pulihkan, profil, dan coba tanpa akun | [server/akun.ts](server/akun.ts) |
| Kemajuan, penilaian poin, dan papan peringkat | [server/belajar.ts](server/belajar.ts) |
| Tabel basis data | [server/db.ts](server/db.ts) |
| Batas percobaan masuk dan pendaftaran | [server/batas.ts](server/batas.ts) |
| Aturan nama, kata sandi, poin, dan pangkat | [src/akun/aturan.ts](src/akun/aturan.ts) |

## Menyalakan AI Vira

Tanpa kunci, Vira mengutip materi SAVIRA dan semua fitur lain tetap berjalan. Untuk menyalakan Gemini:

1. Salin [.env.example](.env.example) menjadi `.env`, lalu isi `GEMINI_API_KEY`.
2. Jalankan ulang `npm run dev`.
3. Jalankan `npm run uji-vira`, lalu baca kedelapan jawabannya. Isinya kasus wajib dari Bagian 10 master prompt.

Di Vercel, isi nama yang sama di Settings, Environment Variables. Kuncinya hanya dibaca server. Kalau model utamanya penuh atau diam 8 detik, pertanyaannya diulang sekali ke model cadangan di [server/gemini.ts](server/gemini.ts). **Baca dulu batas umur Gemini di [docs/konsep.md](docs/konsep.md) bagian 7.1 sebelum membukanya untuk siswa.**

| Bagian | Berkas |
| --- | --- |
| Aturan bicara Vira dan jawaban tetapnya | [server/naskah.ts](server/naskah.ts) |
| Penyaring data pribadi, bahaya, dan kunci jawaban | [server/saring.ts](server/saring.ts) |
| Penyedia AI. Untuk menggantinya, cukup berkas ini | [server/gemini.ts](server/gemini.ts) |
| Pencarian materi dan jawaban tanpa AI | [src/vira/materi.ts](src/vira/materi.ts), [src/vira/cadangan.ts](src/vira/cadangan.ts) |
| Kepala keamanan situs | [vercel.json](vercel.json) |

## Memeriksa

```sh
npm run lint
npm test
npm run build
```

## Menambah modul

1. Tulis isinya mengikuti [jenis.ts](src/modul/jenis.ts). Contoh lengkapnya [pembelahan-sel/isi.ts](src/modul/pembelahan-sel/isi.ts).
2. Buat model 3D, kendali, dan alat kecilnya, lalu gabungkan di `utama.tsx` sebagai `Lab`.
3. Tambah berkas HTML-nya di folder utama, dan daftarkan di [semua.ts](src/modul/semua.ts) serta ringkasannya di [daftar.ts](src/modul/daftar.ts). Halaman depan, tabel materi, kemajuan, dan Vira membaca dari sana.
4. Jalankan `npm test`. Isi modul diperiksa otomatis, dan ringkasannya harus sama dengan aslinya.

### Menambah permainan

Permainan tidak wajib. Mesinnya satu untuk semua, di [src/modul/jelajah](src/modul/jelajah): latihan sebelum misi, enam gerakan tangan, mouse, sentuh, keyboard, dan layarnya. Yang ditulis untuk tiap permainan:

1. Misi, langkah, dan pertanyaannya di `aturan.ts`. Contohnya [Nyalakan Kota](src/modul/induksi-magnet/jelajah/aturan.ts).
2. Ruang 3D-nya di `ruang.ts`, lalu gabungkan di `utama.tsx` sebagai `Permainan`.
3. Berkas HTML-nya di folder utama, dan `jelajah` di data modulnya supaya pintu masuknya tampil di sampul modul.
4. Uji `aturan.test.ts` yang memanggil [periksa.test.ts](src/modul/jelajah/periksa.test.ts). Isinya memeriksa bahwa semua ruang bisa diselesaikan dan semua gerakannya dilatih dulu.

## Dokumen

- [DESIGN.md](DESIGN.md): warna, huruf, gerak, dan maskot
- [DECISIONS.md](DECISIONS.md): keputusan, hal yang masih terbuka, dan hasil percobaan
- [src/materi/peta.ts](src/materi/peta.ts): peta 54 topik, bentuk modul, dan urutan pembuatannya
- [docs/konsep.md](docs/konsep.md): pengembangan konsep dan urutan fase

## Aturan repositori

- Kunci API dan berkas `.env` tidak boleh masuk repositori. CI memindainya di setiap push.
- Folder `referensi/` berisi gambar milik pihak lain dan hanya disimpan lokal.
