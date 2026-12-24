import * as THREE from 'three'
import { v3 } from '../../scenes/tinta.ts'
import type { Alat, Titik } from './ruang.ts'

const { damp } = THREE.MathUtils
export const lunak = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1)
/** Sedikit melewati tujuannya, lalu kembali. */
export const pegas = (u: number) => 1 + 2.3 * (u - 1) ** 3 + 1.3 * (u - 1) ** 2

export type Tempat = { id: number; di: THREE.Vector3 }
/** Keping yang diseret ke tempat kosong, atau cukup diketuk. `tempat`: yang masih kosong sekarang untuk keping itu. */
export function buatSeret(alat: Alat, benda: { m: THREE.Object3D; rumah: THREE.Vector3 }[], r: number, tempat: (keping: number) => Tempat[], pasang: (keping: number, tempat: number) => void) {
  const isi = benda.map((b) => ({ ...b, kirim: null as Tempat | null, habis: false, besar: 1 }))
  type Keping = (typeof isi)[number]
  let pegang: Keping | null = null
  const [selisih, tuju] = [v3(0, 0), v3(0, 0)]
  const jauh = (a: THREE.Vector3, p: Titik) => {
    const q = alat.keLayar(a)
    return Math.hypot(q.x - p.x, q.y - p.y)
  }
  const dekat = <T>(calon: T[], di: (t: T) => THREE.Vector3, p: Titik) => calon.map((t) => ({ t, d: jauh(di(t), p) })).sort((a, b) => a.d - b.d)[0]
  const kosong = (k: Keping) => tempat(isi.indexOf(k)).filter((t) => !isi.some((x) => x.kirim?.id === t.id))
  const siap = () => isi.filter((x) => !x.habis && !x.kirim)
  const tujuan = () => (pegang ? dekat(kosong(pegang), (t) => t.di, alat.keLayar(pegang.m.position)) : undefined)
  const ulang = () => {
    pegang = null
    for (const x of isi) {
      Object.assign(x, { kirim: null, habis: false })
      x.m.position.copy(x.rumah)
      x.m.visible = true
    }
  }
  ulang()
  return {
    isi,
    ulang,
    get pegang() {
      return !!pegang
    },
    tekan(p: Titik) {
      const x = dekat(siap(), (k) => k.m.position, p)
      if (!x || x.d > 90) return
      pegang = x.t
      selisih.copy(pegang.m.position).sub(alat.keBidang(p, pegang.m.position.z))
      tuju.copy(pegang.m.position)
    },
    gerak: (p: Titik) => pegang && tuju.copy(alat.keBidang(p, pegang.m.position.z)).add(selisih),
    lepas(_p: Titik, ketuk: boolean) {
      const t = tujuan()
      if (!pegang) return
      if (t && (ketuk || t.d < 110)) pegang.kirim = t.t
      else if (pegang.m.position.distanceTo(pegang.rumah) > 0.8) alat.tindak('luar')
      pegang = null
    },
    /** Mengirim satu keping tanpa menyeretnya. */
    bantu(k = isi.indexOf(siap()[0])) {
      const x = isi[k]
      const t = x && !x.habis && kosong(x)[0]
      if (t) x.kirim = t
    },
    /** Dipanggil dari `pasang` untuk keping yang tidak cocok atau yang persediaannya tidak habis. `baru`: muncul lagi di rumahnya. */
    kembali(k: number, baru = false) {
      Object.assign(isi[k], { habis: false, besar: baru ? 0.1 : 1 })
      isi[k].m.visible = true
      if (baru) isi[k].m.position.copy(isi[k].rumah)
    },
    bidik() {
      const t = tujuan()
      if (t) return { di: t.t.di, r: r * 1.25, kena: t.d < 110 }
      const x = siap()[0]
      return x && kosong(x).length ? { di: x.m.position, r: r * 1.5, kena: false } : null
    },
    detak(nyata: number, waktu: number) {
      isi.forEach((x, i) => {
        if (x.habis) return
        const kirim = x.kirim && (tempat(i).find((t) => t.id === x.kirim!.id) ?? x.kirim).di
        const ke = x === pegang ? tuju : (kirim ?? x.rumah)
        const cepat = x === pegang ? 26 : kirim ? 9 : 8
        const p = x.m.position
        for (const s of ['x', 'y', 'z'] as const) p[s] = alat.still && x !== pegang ? ke[s] : damp(p[s], ke[s], cepat, nyata)
        if (!kirim && x !== pegang) p.y += Math.sin(waktu * 1.8 + i * 1.4) * 0.004
        x.besar = damp(x.besar, x === pegang ? 1.14 : 1, 14, nyata)
        x.m.scale.setScalar(x.besar)
        if (!kirim || p.distanceTo(kirim) > 0.14) return
        x.habis = true
        x.m.visible = false
        pasang(i, x.kirim!.id)
        x.kirim = null
      })
    },
  }
}
