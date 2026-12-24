import * as THREE from 'three'
import { H, KODON, PUNCAK, buatPelepas, buatRantai, buatRibosom, buatRna, buatTrna, naik } from './benda.ts'
import { PESAN, kodon, pasangan, terjemah } from './hitung.ts'

const { clamp, lerp } = THREE.MathUtils

const BELAKANG = 'GCA'
/** Tinggi tulang punggung mRNA, supaya basanya tepat bertemu antikodon. */
const DASAR = -0.52

/**
 * Ribosom yang membaca satu pesan pendek. Dipakai di pelajaran dan di permainan.
 * `s` = 0: subunit kecil di kodon mulai. `s` = 1: ribosom lengkap. Setelah itu tiap kodon butuh tiga langkah:
 * tRNA masuk, rantai disambung, ribosom bergeser. Setelah `selesai`: faktor pelepas masuk, lalu semuanya lepas.
 * `depan`: basa di antara tudung dan kodon mulai.
 */
export function buatMesin(rna = PESAN, depan = 'GC') {
  const grup = new THREE.Group()
  const asam = terjemah(rna)
  const n = asam.length
  const selesai = 1 + 3 * (n - 1)
  const mrna = buatRna(depan + rna + BELAKANG)
  const ribosom = buatRibosom()
  const trna = kodon(rna)
    .slice(0, n)
    .map((k, i) => buatTrna(pasangan(k), asam[i]))
  // Asam aminonya digambar sebagai rantai, supaya bisa berpindah dari satu tRNA ke tRNA berikutnya.
  for (const t of trna) t.muatan.visible = false
  const rantai = buatRantai(asam, 0.31)
  const pelepas = buatPelepas()
  grup.add(mrna.grup, ribosom.grup, ...trna.map((t) => t.grup), rantai.grup, pelepas)
  mrna.bentuk((i, p) => {
    p.set((i - depan.length - 1) * H, DASAR + Math.sin(i * 0.9) * 0.025, 0)
    return 0
  })

  let c = 0
  const tempat = trna.map(() => new THREE.Vector3())
  /** Tempat asam aminonya menempel. Rantai yang sudah jadi tidak ikut tRNA terakhir pergi. */
  const kait = trna.map(() => new THREE.Vector3())
  /** `kosong`: tRNA mulai nomor ini tidak digambar, karena masih dipegang siswa. */
  function atur(s: number, kosong = n) {
    const k = clamp(s - 1, 0, 3 * (n - 1))
    const q = Math.min(Math.floor(k / 3), n - 1)
    const f = k - 3 * q
    c = q + naik(f, 2, 3)
    const m = q + naik(f, 1, 2)
    const lepas = naik(s, selesai + 1, selesai + 2)
    ribosom.grup.position.x = c * KODON
    ribosom.besar.position.set(lepas * 1.5, (1 - naik(s, 0.45, 1)) * 3.2 + lepas * 1.1, 0)
    ribosom.besar.visible = s > 0.4
    ribosom.kecil.position.set(lepas * 0.8, -lepas * 0.5, 0)
    trna.forEach((t, i) => {
      const masuk = i ? naik(s, 1 + 3 * (i - 1), 2 + 3 * (i - 1)) : naik(s, 0.1, 0.6)
      const keluar = i === n - 1 ? lepas : naik(s, 4 + 3 * i, 5 + 3 * i)
      const g = t.grup
      g.visible = i < kosong && masuk > 0.02 && keluar < 0.98
      tempat[i].set(i * KODON + (1 - masuk) * 1.9 - keluar * 2.6, (1 - masuk) * 3 + keluar * 0.9, (1 - masuk) * 0.5)
      kait[i].copy(tempat[i])
      if (i === n - 1) kait[i].x = i * KODON + (1 - masuk) * 1.9 - lepas * 0.9
      if (i === n - 1) kait[i].y -= keluar * 0.9
      g.position.copy(tempat[i])
      g.rotation.z = -(1 - masuk) * 0.6 + keluar * 0.5
      g.scale.setScalar(Math.min(1, masuk * 3) * (1 - keluar * 0.55))
    })
    // Rantainya menempel di tRNA terakhir yang sudah tersambung. Yang belum tersambung ikut tRNA-nya sendiri.
    const pegang = lerp(kait[Math.floor(m)].x, kait[Math.min(n - 1, Math.floor(m) + 1)].x, m - Math.floor(m))
    const naikan = lepas * 0.35
    rantai.bentuk((i, p) => {
      const d = m - i
      if (d <= 0) {
        const t = kait[clamp(Math.round(i), 0, n - 1)]
        const z = trna[clamp(Math.round(i), 0, n - 1)].grup.rotation.z * (1 - lepas)
        return void p.set(t.x - Math.sin(z) * (PUNCAK - 0.12), t.y + Math.cos(z) * (PUNCAK - 0.12) + naikan, 0.06)
      }
      p.set(pegang - 0.58 * d + 0.22 * Math.sin(d), PUNCAK - 0.12 + 0.95 * (1 - Math.exp(-0.9 * d)) + 0.08 * Math.sin(d * 2) + naikan, 0.06 + 0.1 * Math.min(1, d))
    }, s < 0.12 ? 0 : Math.ceil(m - 1e-6) + 1)
    // Asam amino di tRNA yang baru masuk belum menjadi bagian rantai, jadi digambar terpisah.
    const baru = trna[Math.floor(m) + 1]
    trna.forEach((t) => (t.muatan.visible = t === baru && m === Math.floor(m)))
    const datang = naik(s, selesai, selesai + 1)
    pelepas.visible = datang > 0.02 && lepas < 0.98
    pelepas.position.set(n * KODON + (1 - datang) * 1.9 + lepas * 1.8, (1 - datang) * 3 + lepas * 0.8, 0)
    pelepas.scale.setScalar(Math.min(1, datang * 3) * (1 - lepas * 0.5))
  }
  atur(0)
  return {
    grup,
    atur,
    ribosom,
    trna,
    mrna,
    rantai,
    pelepas,
    asam,
    selesai,
    /** Kodon yang sekarang berada di situs P. */
    kodonP: () => c,
    /** Letak tRNA ke-i. */
    tempat: (i: number) => tempat[i],
  }
}
