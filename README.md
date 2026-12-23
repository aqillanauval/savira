# SAVIRA

Situs belajar Biologi, Fisika, dan Kimia SMA, kelas X sampai XII, dengan model 3D yang bisa dipegang lewat gerakan tangan, mouse, atau layar sentuh. Tiga modul pertama: pembelahan sel, induksi magnet, dan bentuk molekul.

**Status:** Fase 0 (fondasi dan desain). Belum ada materi yang diperiksa guru.

## Menjalankan

Butuh Node.js 24.

```sh
npm install
npm run dev
```

| Alamat | Isi |
| --- | --- |
| `http://localhost:5173/` | Halaman depan |
| `http://localhost:5173/gaya.html` | Warna, huruf, loader, dan lencana |
| `http://localhost:5173/spike-gestur.html` | Percobaan cubit dan geser |

Setelah mengubah model 3D, perbarui gambar diamnya selagi `npm run dev` berjalan: `npm run potret`.

## Memeriksa

```sh
npm run lint
npm test
npm run build
```

## Dokumen

- [DESIGN.md](DESIGN.md): warna, huruf, gerak, dan maskot
- [DECISIONS.md](DECISIONS.md): keputusan, hal yang masih terbuka, dan hasil percobaan
- [src/materi/peta.ts](src/materi/peta.ts): peta 54 topik, bentuk modul, dan urutan pembuatannya
- [docs/konsep.md](docs/konsep.md): pengembangan konsep dan urutan fase

## Aturan repositori

- Kunci API dan berkas `.env` tidak boleh masuk repositori. CI memindainya di setiap push.
- Folder `referensi/` berisi gambar milik pihak lain dan hanya disimpan lokal.
