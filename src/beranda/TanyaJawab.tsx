import type { ReactNode } from 'react'
import { DAFTAR } from '../modul/daftar.ts'
import { PETA } from '../materi/peta.ts'

const ISI: [tanya: string, jawab: ReactNode][] = [
  ['Apakah kameraku direkam?', 'Tidak. Gambar kamera hanya dibaca di perangkatmu untuk mengenali letak jari, lalu langsung dibuang. Kamera baru menyala setelah kamu menekan tombolnya.'],
  ['Harus pakai kamera?', 'Tidak. Semua percobaan dan permainan juga bisa dikerjakan dengan mouse, keyboard, atau layar sentuh.'],
  ['Perlu membuat akun?', 'Untuk membuka semua modul, ya. Tanpa akun kamu bisa mencoba satu modul beserta permainannya selama 3 jam, sekali saja. Mendaftar tidak memerlukan email, cukup nama samaran dan kata sandi.'],
  [
    'Siapa yang menjawab sebagai Vira?',
    <>
      Program AI, bukan orang. Kalau AI-nya sedang tidak tersambung, Vira mengutip materi SAVIRA. Vira bisa keliru, jadi periksa lagi dengan buku atau gurumu. <a href="/tentang.html#vira">Cara kerja Vira</a>
    </>,
  ],
  ['Bisakah materinya dipercaya?', 'Tiap modul mencantumkan sumbernya di halaman Rangkuman, tetapi isinya belum diperiksa guru. Pakai bersama buku sekolahmu, jangan sebagai satu-satunya acuan ujian.'],
  [`Kenapa baru ${DAFTAR.length} dari ${PETA.length} topik?`, `Tiap topik punya model 3D, percobaan, soal, dan permainannya sendiri, jadi dibuat satu per satu. ${PETA.filter((p) => p.langkah === 2).length} topik berikutnya sudah dipilih dan ditandai di tabel materi.`],
]

export const TanyaJawab = () => (
  <section id="tanya-jawab" className="blok tanya-jawab">
    <h2>Sebelum kamu mulai</h2>
    <div>
      {ISI.map(([t, j]) => (
        <details key={t}>
          <summary>{t}</summary>
          <p>{j}</p>
        </details>
      ))}
    </div>
  </section>
)
