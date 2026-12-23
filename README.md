# SAVIRA

Situs belajar sains SMA dengan model 3D yang bisa dipegang lewat gerakan tangan, mouse, atau layar sentuh.

**Status:** Fase 0 (fondasi dan desain). Belum ada materi yang diperiksa guru.

## Menjalankan

Butuh Node.js 24.

```sh
npm install
npm run dev
```

| Alamat | Isi |
| --- | --- |
| `http://localhost:5173/` | Contoh gaya tampilan |
| `http://localhost:5173/spike-gestur.html` | Percobaan cubit dan geser |

## Memeriksa

```sh
npm run lint
npm test
npm run build
```

## Dokumen

- [DESIGN.md](DESIGN.md): warna, huruf, gerak, dan maskot
- [DECISIONS.md](DECISIONS.md): keputusan, hal yang masih terbuka, dan hasil percobaan
- [docs/konsep.md](docs/konsep.md): pengembangan konsep dan urutan fase

## Aturan repositori

- Kunci API dan berkas `.env` tidak boleh masuk repositori. CI memindainya di setiap push.
- Folder `referensi/` berisi gambar milik pihak lain dan hanya disimpan lokal.
