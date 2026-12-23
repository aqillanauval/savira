# SAVIRA

Situs belajar Biologi, Fisika, dan Kimia SMA, kelas X sampai XII, dengan model 3D yang bisa digerakkan lewat mouse, layar sentuh, atau keyboard. Permainan Jelajah Sel juga bisa dikendalikan dengan gerakan tangan di depan kamera.

**Status:** Fase 1. Modul pembelahan sel sudah bisa dipelajari; induksi magnet dan bentuk molekul menyusul. Belum ada materi yang diperiksa guru.

## Menjalankan

Butuh Node.js 24.

```sh
npm install
npm run dev
```

| Alamat | Isi |
| --- | --- |
| `http://localhost:5173/` | Halaman depan |
| `http://localhost:5173/pembelahan-sel.html` | Modul pembelahan sel |
| `http://localhost:5173/jelajah-sel.html` | Permainan Jelajah Sel, bagian dari modul pembelahan sel |
| `http://localhost:5173/gaya.html` | Warna, huruf, loader, dan lencana |
| `http://localhost:5173/spike-gestur.html` | Percobaan cubit dan geser |

Setelah mengubah model 3D, perbarui gambar diamnya selagi `npm run dev` berjalan: `npm run potret`.

## Memeriksa

```sh
npm run lint
npm test
npm run build
```

## Menambah modul

1. Tulis isinya mengikuti [jenis.ts](src/modul/jenis.ts). Contoh lengkapnya [pembelahan-sel/isi.ts](src/modul/pembelahan-sel/isi.ts).
2. Buat model 3D, kendali, dan alat kecilnya, lalu gabungkan di `utama.tsx` sebagai `Lab`.
3. Tambah berkas HTML-nya di [vite.config.ts](vite.config.ts), simbolnya di `HALAMAN` ([TabelMateri.tsx](src/beranda/TabelMateri.tsx)), dan tautannya di kartu lab ([Beranda.tsx](src/beranda/Beranda.tsx)).
4. Daftarkan isinya di [isi.test.ts](src/modul/isi.test.ts).

Permainan tidak wajib. Kalau ada, isi `jelajah` di data modulnya, dan sampul modul menampilkan pintu masuknya. Aturan main, latihan, dan arti tiap gerakan Jelajah Sel ada di [aturan.ts](src/modul/pembelahan-sel/jelajah/aturan.ts), ruang 3D-nya di [ruang.ts](src/modul/pembelahan-sel/jelajah/ruang.ts).

## Dokumen

- [DESIGN.md](DESIGN.md): warna, huruf, gerak, dan maskot
- [DECISIONS.md](DECISIONS.md): keputusan, hal yang masih terbuka, dan hasil percobaan
- [src/materi/peta.ts](src/materi/peta.ts): peta 54 topik, bentuk modul, dan urutan pembuatannya
- [docs/konsep.md](docs/konsep.md): pengembangan konsep dan urutan fase

## Aturan repositori

- Kunci API dan berkas `.env` tidak boleh masuk repositori. CI memindainya di setiap push.
- Folder `referensi/` berisi gambar milik pihak lain dan hanya disimpan lokal.
