# SAVIRA

Situs belajar Biologi, Fisika, dan Kimia SMA, kelas X sampai XII, dengan model 3D yang bisa digerakkan lewat mouse, layar sentuh, atau keyboard. Permainan Jelajah Sel, Nyalakan Kota, dan Rakit Molekul juga bisa dikendalikan dengan gerakan tangan di depan kamera.

**Status:** Fase 1. Tiga modul pertama sudah bisa dipelajari: pembelahan sel, induksi magnet, dan bentuk molekul. Belum ada materi yang diperiksa guru, dan belum ada siswa yang mencobanya.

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
| `http://localhost:5173/induksi-magnet.html` | Modul induksi magnet |
| `http://localhost:5173/nyalakan-kota.html` | Permainan Nyalakan Kota, bagian dari modul induksi magnet |
| `http://localhost:5173/bentuk-molekul.html` | Modul bentuk molekul |
| `http://localhost:5173/rakit-molekul.html` | Permainan Rakit Molekul, bagian dari modul bentuk molekul |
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

### Menambah permainan

Permainan tidak wajib. Mesinnya satu untuk semua, di [src/modul/jelajah](src/modul/jelajah): latihan sebelum misi, enam gerakan tangan, mouse, sentuh, keyboard, dan layarnya. Yang ditulis untuk tiap permainan:

1. Misi, langkah, dan pertanyaannya di `aturan.ts`. Contohnya [Nyalakan Kota](src/modul/induksi-magnet/jelajah/aturan.ts).
2. Ruang 3D-nya di `ruang.ts`, lalu gabungkan di `utama.tsx` sebagai `Permainan`.
3. Berkas HTML-nya di [vite.config.ts](vite.config.ts), dan `jelajah` di data modulnya supaya pintu masuknya tampil di sampul modul.
4. Uji `aturan.test.ts` yang memanggil [periksa.test.ts](src/modul/jelajah/periksa.test.ts). Isinya memeriksa bahwa semua ruang bisa diselesaikan dan semua gerakannya dilatih dulu.

## Dokumen

- [DESIGN.md](DESIGN.md): warna, huruf, gerak, dan maskot
- [DECISIONS.md](DECISIONS.md): keputusan, hal yang masih terbuka, dan hasil percobaan
- [src/materi/peta.ts](src/materi/peta.ts): peta 54 topik, bentuk modul, dan urutan pembuatannya
- [docs/konsep.md](docs/konsep.md): pengembangan konsep dan urutan fase

## Aturan repositori

- Kunci API dan berkas `.env` tidak boleh masuk repositori. CI memindainya di setiap push.
- Folder `referensi/` berisi gambar milik pihak lain dan hanya disimpan lokal.
