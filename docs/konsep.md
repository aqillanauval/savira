# SAVIRA: pengembangan konsep (tambahan untuk master prompt)

Versi 23 Desember 2026, revisi 2. Revisi 1 sudah disetujui. Revisi 2 memperluas cakupan dari tiga modul menjadi seluruh IPA SMA (Bagian 1.1, 3, 4, 7.4, dan 8).

**Cara memakai.** Dokumen ini melengkapi "Master prompt SAVIRA" (PDF, 40 halaman) dan tidak menggantikannya. Lampirkan keduanya. Bila isinya berbeda, dokumen ini yang berlaku. Bagian PDF yang tidak disebut di sini tetap berlaku.

## 1. Tujuan pengembangan

SAVIRA adalah situs belajar untuk **semua materi Biologi, Fisika, dan Kimia SMA**. Mitosis dan meiosis, induksi elektromagnetik, dan geometri molekul hanya modul percobaan yang dibuat pertama.

Master prompt sudah kuat di visual, kontrol, keamanan, dan teknis. Yang belum dijawab: **apa yang membuat siswa benar-benar paham, dan ingat minggu depan?** Di versi sekarang siswa bisa menyentuh 80% hotspot, menebak kuis, naik peringkat, lalu lupa.

**Tujuan**

- Setiap misi mengubah pemahaman siswa, tidak hanya menunjukkan objek 3D.
- Siswa punya alasan untuk kembali selain peringkat.
- Semua topik terasa sebagai satu dunia, dan topik baru bisa ditambah tanpa merombak situs.
- Bisa dipakai satu kelas penuh, dengan satu wifi sekolah.

**Bukan tujuan versi awal:** dashboard guru, pemain lain bergerak real-time di Hub, headset VR, mata pelajaran di luar IPA.

**Tanda gagal walau semua fitur jalan:** siswa memuji tampilannya tetapi nilai pasca-tes tidak naik dari pra-tes.

### 1.1 Cakupan: 54 topik

Daftar lengkapnya ada di [peta.ts](../src/materi/peta.ts) dan tampil di situs sebagai **Tabel Periodik Materi**. Sebanyak 44 topik berasal dari dokumen "Memetakan materi IPA SMA" [8]. Sepuluh topik ditambahkan karena belum ada di sana: usaha dan energi, momentum dan impuls, rotasi benda tegar, elastisitas, getaran harmonik, alat optik, redoks dan elektrolit, bakteri-protista-jamur, jaringan, serta materi genetik.

| Mata pelajaran | Topik |
|---|---|
| Biologi | 15 |
| Fisika | 25 |
| Kimia | 14 |

**Tidak semua topik dibuat 3D.** 3D dipakai bila bentuk ruang atau hal yang tak terlihat memang inti materinya. Dokumen [8] juga mencatat bahwa model 3D tanpa interaksi yang berarti belum tentu menaikkan hasil belajar.

| Bentuk modul | Dipakai untuk | Jumlah |
|---|---|---|
| Lab 3D | ruang dan hal tak terlihat: sel, medan, molekul | 20 |
| Simulasi | hubungan antarbesaran: gerak, pH, rangkaian listrik | 29 |
| Cerita visual | klasifikasi, urutan, dan contoh nyata | 5 |

Ketiganya memakai siklus enam langkah, kuis, dan lampu yang sama, sehingga siswa cukup belajar cara pakainya sekali.

**Urutan pembuatan**

1. Tiga modul percobaan: pembelahan sel, induksi magnet, bentuk molekul.
2. Sembilan modul prioritas: transpor membran, sintesis protein, metabolisme, termodinamika, medan listrik, gelombang elektromagnetik, relativitas, elektrokimia, dan kimia organik.
3. Sebanyak 42 topik lainnya.

**Menu disusun per topik, kelas hanya sebagai saringan.** Penempatan kelas berbeda antara Kurikulum Merdeka dan K13. Contohnya, pembelahan sel ditulis kelas XI di [8], tetapi muncul sebagai KD 3.4 kelas XII di K13 [9]. Karena itu kelas di situs ditulis sebagai perkiraan sampai diperiksa guru.

## 2. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| A. Tambah fitur satu per satu | Mudah dijelaskan | Fitur makin banyak, pengalaman tetap terpisah-pisah |
| **B. Satu gagasan pengikat: Kampus yang Hidup (rekomendasi)** | Metaverse, kuis, peringkat, dan pengulangan memakai satu mekanisme | Data penguasaan per konsep harus dirancang sejak awal |
| C. Game bercerita penuh | Paling imersif | Butuh naskah dan aset besar, dan cerita bisa menenggelamkan sains |

## 3. Gagasan inti: Kampus yang Hidup

Saat siswa pertama datang, Kampus Lab SAVIRA masih redup. **Setiap konsep yang dikuasai menyalakan satu lampu.** Tiap modul punya sekitar 5 konsep. Tiga modul pertama berarti 15 lampu, dan setiap modul baru menambah satu ruang di labnya. Kampus yang terang adalah gambaran nyata isi kepala siswa.

Ruang yang modulnya belum dibuat tampil sebagai ruang yang sedang disiapkan, bukan deretan lampu padam. Siswa tidak perlu melihat ratusan lampu mati pada hari pertama.

### 3.1 Pohon Induk: contoh tumbuhanmu menjadi pusat dunia

Di tengah plaza berdiri tumbuhan 3D besar. Tumbuhan ini menjadi pintu masuk ke materi, tidak hanya objek latihan:

| Penanda | Yang terlihat saat dimasuki | Tembus ke |
|---|---|---|
| Ujung akar | jaringan meristem, sel yang sedang membelah | Modul 1, mitosis |
| Bunga (kepala sari) | sel yang membentuk serbuk sari | Modul 1, meiosis |
| Daun (stomata) | CO₂ masuk, uap air keluar | Modul 3, bentuk CO₂ dan H₂O |
| Kincir angin di samping pohon | koil dan magnet di dalam generator | Modul 2, induksi |

Dunia yang sama menampung topik berikutnya. Contoh pintu yang ditambahkan saat modulnya siap:

| Penanda | Tembus ke |
|---|---|
| Rambut akar menyerap air | Transpor membran |
| Kloroplas di daun | Metabolisme |
| Inti sel | Materi genetik, sintesis protein |
| Awan petir | Medan listrik |
| Buah yang jatuh | Gerak, usaha dan energi, gravitasi |
| Matahari | Gelombang elektromagnetik, fisika inti |

Topik yang tidak punya tempat wajar di dunia ini cukup dibuka dari Tabel Periodik Materi. Jangan memaksakan penanda.

Perjalanannya berupa **zoom skala**: tumbuhan, organ, jaringan, sel, molekul. Penunjuk di sisi layar menampilkan skala saat ini (m, mm, µm, nm), sehingga siswa paham seberapa kecil objek yang dilihat. Tiga pintu lab tetap ada sebagai jalan pintas.

```
 [avatar  240 poin]                          [pengaturan]
                                                   skala
        Lab Biologi    (bunga)    Lab Kimia          m  <
          o o o . .   (daun)      o . . . .          mm
                      | | |                          um
   Papan peringkat    (akar)      kincir  Lab Fisika nm
                                          . . . . .
          "Dua lampu di Lab Biologi mulai redup"
 [toast]              [Lanjut misi]                [kamera]
```

`o` lampu menyala, `.` belum.

### 3.2 Tiga tingkat penguasaan per konsep

| Tingkat | Syarat (angka awal, setel setelah uji) | Lampu |
|---|---|---|
| Kenal | menyelesaikan misi konsep itu | menyala kecil |
| Paham | benar pada 2 soal berbeda tanpa petunjuk | menyala penuh |
| Kuat | benar lagi minimal 3 hari kemudian | menyala dengan cincin orbit |

- Lampu yang waktunya diulang **meredup pelan, tidak pernah padam**. Tingkat yang sudah dicapai tidak hilang.
- Menyegarkan lampu cukup 3 soal, sekitar 2 menit. Jadwal awal: 3, 7, lalu 21 hari.
- Ini menggantikan syarat "80% hotspot" di Bagian 6 PDF, karena syarat itu mengukur jumlah klik. Kuis terbuka setelah misi inti selesai. Mode Latihan selalu terbuka.
- Streak harian dihapus. Lampu yang meredup sudah memberi alasan untuk kembali tanpa rasa bersalah.

### 3.3 Konsep tiga modul pertama

| Mitosis dan meiosis | Induksi elektromagnetik | Geometri molekul |
|---|---|---|
| Struktur kromosom | Fluks magnetik | Domain elektron |
| Urutan fase | GGL muncul saat fluks berubah | Pasangan bebas |
| Kromatid atau homolog yang berpisah | Arah arus (Lenz) | Bentuk molekul |
| Pindah silang dan variasi | Faktor yang memperbesar GGL | Sudut ikatan |
| Hasil akhir pembelahan | Generator | Kepolaran |

## 4. Siklus belajar yang sama di setiap misi

Satu misi 5 sampai 8 menit, selalu lewat enam langkah ini. Siswa cukup belajar polanya sekali.

1. **Pancing.** Satu pertanyaan dari kehidupan nyata.
2. **Prediksi.** Siswa menebak dulu. Tebakan tidak dinilai.
3. **Coba.** Siswa memanipulasi objek 3D dan melihat hasilnya.
4. **Bandingkan.** Layar menampilkan "Tebakanmu" di samping "Yang terjadi".
5. **Jelaskan.** Penjelasan singkat muncul **setelah** percobaan, lalu siswa menyusun kesimpulan dari potongan kalimat.
6. **Uji.** Dua soal pendek tentang konsep itu.

Langkah 3 berbeda menurut bentuk modulnya. Lima langkah lain sama.

| Bentuk | Yang dilakukan siswa di langkah "Coba" |
|---|---|
| Lab 3D | memutar, menarik, dan merakit objek dengan tangan, mouse, atau sentuhan |
| Simulasi | mengubah satu besaran, lalu membaca grafik dan gambarnya |
| Cerita visual | mengurutkan atau mengelompokkan kartu, lalu melihat akibatnya |

| Modul | Pertanyaan pancingan |
|---|---|
| 1 | Luka di kulitmu menutup dalam beberapa hari. Dari mana sel barunya? |
| 2 | Bagaimana HP bisa terisi di atas pengisi daya nirkabel tanpa kabel ke HP? |
| 3 | Mengapa minyak dan air tidak mau bercampur? |

**Contoh lengkap, misi "Magnet yang diam".** Siswa menebak jarum galvanometer saat magnet diam di dalam koil. Banyak yang mungkin menebak jarum menyimpang. Siswa memasukkan magnet: jarum bergerak. Magnet ditahan: jarum kembali ke nol. Layar membandingkan tebakan dan hasil. Siswa menyusun "GGL muncul saat / fluks / berubah". Dua soal penutup, lalu lampu kedua Lab Fisika menyala.

## 5. Umpan balik yang tahu letak salah paham

Saat ini umpan balik hanya tahu benar atau belum tepat. Tambahkan label pada setiap opsi pengecoh:

```json
{
  "id": "q-mitosis-07",
  "concept": "kromatid-atau-homolog",
  "options": [
    { "id": "a", "text": "Kromatid saudara" },
    { "id": "b", "text": "Kromosom homolog", "misconception": "tukar-homolog-kromatid" }
  ],
  "reviewStatus": "needs-review"
}
```

Tiap label miskonsepsi punya satu kalimat koreksi dan satu adegan 3D pendek. Siswa yang memilih "homolog" langsung melihat anafase mitosis dan anafase I berdampingan. Kunci jawaban dan label tetap di server dan baru dikirim setelah jawaban dikunci.

## 6. Tiga fitur pendukung

**Buku Lab.** Terisi otomatis: prediksi, hasil, kesimpulan, dan tangkapan adegan 3D. Siswa bisa menambah catatan dan mencetaknya lewat fitur cetak peramban. Guru mendapat bukti belajar tanpa perlu dashboard.

**Ajari Vira.** Setelah konsep berstatus Paham, Vira berperan sebagai teman yang bingung dan siswa menjelaskan. Vira menanyakan bagian yang belum jelas. Tidak memberi poin, karena penilaian AI bisa keliru.

**Kode Lanjut.** Siswa tamu mendapat kode acak untuk melanjutkan di perangkat lain, ditambah tombol "Ganti pemain" untuk komputer lab bersama. Tanpa ini, data tamu tidak bisa diakses lagi saat keluar, membersihkan peramban, atau ganti perangkat [2]. Kode berlaku seperti kata sandi: minimal 12 karakter acak, disimpan sebagai hash, percobaan dibatasi, bisa diganti.

## 7. Koreksi pada master prompt

### 7.1 Harus diputuskan: Gemini tidak boleh dipakai untuk siswa SMA

Ketentuan Gemini API (berlaku 23 Maret 2026) melarang pemakaian pada situs atau aplikasi yang ditujukan untuk, atau kemungkinan diakses oleh, pengguna di bawah 18 tahun [1]. Pengguna SAVIRA berusia 15 sampai 18. Google Cloud tampaknya punya batasan serupa, tetapi teks aslinya belum kubaca langsung.

| Pilihan | Catatan |
|---|---|
| **A. Penyedia yang mengizinkan pengguna di bawah umur dengan syarat (rekomendasi)** | OpenAI dan Anthropic sama-sama punya panduan untuk produk bagi pengguna di bawah 18 [3][4]. Ada kewajiban tambahan, misalnya pengaman ekstra, pemberitahuan bahwa ini AI, dan pada OpenAI persetujuan orang tua. Berbayar. |
| B. Rilis tanpa AI bebas | Vira menjawab dari kumpulan tanya jawab yang ditinjau guru. Gratis dan aman, tetapi tidak bisa menjawab pertanyaan bebas. |
| C. Gemini hanya untuk demo tertutup | Penguji harus 18 tahun ke atas. Tidak bisa untuk rilis ke siswa. |

Usulan: buat endpoint `ask-vira` dengan penyedia yang bisa diganti, bangun B dulu sebagai cadangan yang memang dibutuhkan saat AI gagal, lalu aktifkan A setelah syaratnya dipenuhi. Aturan dan system prompt Vira di Bagian 10 PDF tetap dipakai.

### 7.2 Satu kelas memakai satu wifi

Siswa di wifi sekolah biasanya terlihat sebagai satu alamat IP.

- Login tamu Supabase dibatasi 30 per jam per IP secara bawaan [2]. Di kelas berisi 36 siswa, enam siswa terakhir gagal masuk. Naikkan batas itu dan pasang pelindung bot.
- Batas 20 pesan Vira per 10 menit harus dihitung **per pengguna**. Batas per IP dibuat jauh lebih longgar.
- Paket gratis Supabase memuat 200 koneksi real-time serentak dan menjeda proyek setelah satu minggu tanpa aktivitas [5]. Leaderboard cukup diperbarui berkala tiap 30 detik. Saat libur sekolah proyek bisa terjeda, jadi pakai paket berbayar sebelum rilis resmi.

### 7.3 Poin yang adil

- **Hapus bonus kecepatan.** Gestur butuh tahan 0,8 detik ditambah "Kunci jawaban", sehingga siswa yang memakai fitur utama SAVIRA selalu kalah cepat.
- Poin dasar 10, 15, 20, bonus beruntun, potongan petunjuk, dan aturan pengulangan tetap.
- Soal penyegaran sesuai jadwal memberi 50% poin dan tidak dihitung sebagai farming, maksimal sekali per jadwal.
- Leaderboard tetap kumulatif seperti permintaanmu, dengan tab Mingguan sebagai tampilan awal agar pemain baru punya peluang.

### 7.4 Bank soal kurang

Kuis berisi 10 soal, sedangkan bank hanya 15 per modul. Kuis kedua pasti mengulang minimal 5 soal. Usulan per modul: 24 soal Tantangan, 12 soal pra dan pasca-tes, serta soal Latihan dari templat berparameter (misalnya nilai 2n atau jumlah lilitan yang berubah). Soal Latihan tidak boleh sama dengan soal Tantangan, karena Latihan menampilkan pembahasan.

Untuk 54 topik, itu berarti sekitar 1.900 soal yang harus diperiksa guru (36 per modul). Pemeriksaan materi, bukan kode, yang akan menentukan kecepatan rilis. Modul baru dibuka hanya bila materinya sudah diperiksa.

### 7.5 Ketepatan sains

Semua butir ini tetap berstatus `needs-review` sampai diperiksa guru.

- **Sentriol.** Modul 1 menampilkan sentriol, padahal sel tumbuhan tingkat tinggi tidak memilikinya. Karena pintu masuknya ujung akar, sediakan sakelar "Sel hewan / Sel tumbuhan". Versi tumbuhan tanpa sentriol dan membelah lewat lempeng sel, bukan lekukan membran.
- **LED.** LED hanya menyala pada satu arah arus. Pasang dua LED berlawanan arah dengan warna berbeda: satu menyala saat magnet masuk, satu lagi saat keluar. Arah arus jadi terlihat langsung.
- **Bentuk V.** Tabel molekul hanya punya H₂O sebagai contoh bentuk V, sehingga siswa bisa mengira bentuk V selalu 4 domain. Tambahkan SO₂ (3 domain, 1 pasangan bebas, sekitar 119°, polar).

### 7.6 Tampilan dan teknis

- **Vanta.js.** Contoh resminya memakai Three r134 [6], versi lama. Selain itu PDF meminta satu kanvas WebGL aktif, sedangkan hero sudah memakai kanvas 3D. Ganti dengan shader latar di kanvas yang sama. Aturan 22 membolehkan pengganti yang sesuai.
- **Satu gerak besar per layar.** Dari 23 aturan, efek berat (parallax, tilt, magnetik, kursor kustom) dipakai di landing dan Hub. Layar kuis dan kartu penjelasan dibuat tenang supaya perhatian siswa ke materi.
- **Layanan konseling.** Isian kosong di aturan Vira bisa memakai Healing119 dari Kemenkes: telepon 119 lalu tekan 8, atau healing119.id [7]. Pastikan kembali di situs resminya sebelum rilis.

## 8. Urutan kerja baru

PDF belum menempatkan panduan awal di fase mana pun, dan landing lengkap dibangun sebelum terbukti siswa bisa belajar dari satu modul. Urutan usulan:

| Fase | Isi | Selesai bila |
|---|---|---|
| 0. Fondasi | repo, analisis gambar, `DESIGN.md`, style tile; percobaan singkat hand tracking | style tile disetujui; gestur genggam terbukti atau masalahnya diketahui |
| 1. Mesin 3D | input mouse dan sentuh, hotspot, kamera, Pohon Induk dengan zoom skala; satu format data modul untuk semua topik | pohon bisa dijelajahi sampai deep-dive di HP |
| 2. Misi mitosis | siklus enam langkah, kuis, umpan balik miskonsepsi | misi selesai tanpa dibantu |
| 3. Akun dan skor | tamu, Kode Lanjut, penilaian server, lampu, leaderboard | skor tidak bisa dipalsukan; 36 tamu bisa masuk dari satu IP |
| **Uji 1** | **5 siswa, 1 guru** | **pasca-tes dibandingkan pra-tes; perbaiki sebelum lanjut** |
| 4. Hand tracking | kalibrasi, panel kamera, kursor tangan | kriteria Fase 3 di PDF |
| 5. Landing dan panduan awal | parallax, 23 aturan, onboarding 5 langkah (langkah Vira menyusul di Fase 7) | siswa baru sampai ke misi pertama tanpa bantuan |
| 6. Tiga modul percobaan lengkap | meiosis, induksi, molekul, penyegaran, Buku Lab | isi ditinjau guru; modul ketiga selesai tanpa mengubah kode mesin |
| 7. Vira | tanya jawab, penyedia AI, Ajari Vira | kasus uji Bagian 10 PDF lulus |
| 8. Hub dan QA | plaza, lampu kampus, aksesibilitas, performa, uji 2 | anggaran performa terukur |
| 9. Sembilan modul prioritas | daftar di Bagian 1.1, ditambah bentuk Simulasi dan Cerita visual pertama | tiap modul diperiksa guru sebelum dibuka |
| 10. Seluruh IPA SMA | 42 topik lainnya, bertahap per mata pelajaran | peta materi penuh |

**Kalau waktu mepet** (misalnya untuk lomba), Fase 0 sampai 4 ditambah landing sederhana sudah menjadi demo utuh: satu dunia, satu misi, gestur, kuis, dan leaderboard.

## 9. Ukuran keberhasilan

Angka berikut target awal, bukan hasil pengukuran.

| Pertanyaan | Ukuran | Target |
|---|---|---|
| Apakah siswa belajar? | selisih pasca-tes dan pra-tes | naik pada minimal 4 dari 5 siswa |
| Apakah ingat? | ketepatan soal penyegaran 7 hari | minimal 70% |
| Apakah mudah dipakai? | menyelesaikan misi pertama tanpa bantuan | minimal 4 dari 5 siswa |
| Apakah gestur layak? | salah genggam | di bawah 1 dari 10 percobaan |

Uji 5 siswa hanya untuk menemukan masalah, belum cukup untuk mengklaim SAVIRA terbukti efektif.

## 10. Yang perlu kamu siapkan

1. Pilihan penyedia AI (Bagian 7.1), sebelum Fase 7.
2. Berkas logo asli, PNG transparan atau vektor, untuk Fase 0.
3. Satu guru peninjau untuk tiap mapel, paling lambat Uji 1 untuk Biologi. Tugas pertamanya memeriksa peta 54 topik: yang kurang, yang berlebih, dan kelasnya.
4. Persetujuan sekolah dan orang tua untuk uji dengan siswa.

## Sumber

1. [Ketentuan Gemini API](https://aistudio.google.com/docs/terms)
2. [Supabase, login anonim](https://supabase.com/docs/guides/auth/auth-anonymous)
3. [OpenAI, panduan API untuk pengguna di bawah 18](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance) dan [perjanjian layanan](https://cdn.openai.com/osa/openai-services-agreement.pdf). Dibaca lewat ringkasan pencarian.
4. [Anthropic, panduan untuk organisasi yang melayani anak di bawah umur](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors). Dibaca lewat ringkasan pencarian.
5. [Supabase, harga dan batas paket](https://supabase.com/pricing)
6. [Vanta.js](https://github.com/tengbao/vanta)
7. [FAQ Healing119, Kemenkes](https://kesprimkom.kemkes.go.id/assets/uploads/contents/others/FAQ_Cegah_Bunuh_Diri%2C_Dukung_Kesehatan_Jiwa__Kenali_Layanan_Healing119.id.pdf). Dibaca lewat ringkasan pencarian.
8. "Memetakan materi IPA SMA", PDF 15 halaman dari pemilik proyek. Banyak butirnya ditandai belum diverifikasi oleh penulisnya, termasuk seluruh penempatan kelas Kimia.
9. Permendikbud 24/2016: [Biologi](https://sma.kemdikbud.go.id/data/files/Permendikbud%20Nomor%2024%20Tahun%202016%20Lampiran%207.pdf), [Fisika](https://sma.kemdikbud.go.id/data/files/Permendikbud%20Nomor%2024%20Tahun%202016%20Lampiran%208.pdf), [Kimia](https://sma.kemdikbud.go.id/data/files/Permendikbud%20Nomor%2024%20Tahun%202016%20Lampiran%209.pdf). Situsnya tidak bisa dibuka saat dokumen ini ditulis, jadi isinya baru dibaca lewat ringkasan pencarian.
