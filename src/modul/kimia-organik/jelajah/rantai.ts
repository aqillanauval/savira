import * as THREE from 'three'
import type { Label } from '../../../scenes/label.ts'
import { gambar, v3 } from '../../../scenes/tinta.ts'
import { atom, buatBanyak, tulisan } from '../../bentuk-molekul/benda.ts'
import { buatLatihan, buatPutar, bungkus, type Kotak } from '../../jelajah/panggung.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak, pegas } from '../../jelajah/seret.ts'
import { naik } from '../../sintesis-protein/benda.ts'
import { BATANG, GESER, JARI, JINGGA, balok, bentukMolekul, buatBatang, ke3, samping, taruh, tongkat } from '../benda.ts'
import { jumlahH, namaDeret, notasiDeret, type Deret } from '../hitung.ts'
import { susun } from '../struktur.ts'
import { DERET, SAMBUNG } from './aturan.ts'
import { KARBON, KAYU, buatCincin, buatKarbon, tangan } from './benda.ts'
import { buatKerja, buatTunda, latihPutar, latihSeret, type Pegang } from './kerangka.ts'

const { clamp, damp } = THREE.MathUtils
const TAU = Math.PI * 2

// ================================================================ Menyambung karbon
const [S, YS] = [1.3, 1.35]
const BUTANA = susun('CCCC')
const P = BUTANA.p.map((x) => ke3(x).multiplyScalar(S).add(v3(0, YS)))
const RUMAH = [v3(-2.9, -3, 0.6), v3(0, -3, 0.6), v3(2.9, -3, 0.6)]
const h0 = v3(0, 0)
function buatSambung() {
  const grup = new THREE.Group()
  const ke = (a: number, b: number, u: number) => P[a].clone().lerp(P[b], u)
  const karbon = [0, 1, 2, 3].map((i) => {
    const g = new THREE.Group()
    const c = atom('C', JARI.C * S)
    c.position.copy(P[i])
    const lanjut = i < 3 ? gambar(tangan(P[i], ke(i, i + 1, 0.62))) : null
    const ikat = i ? gambar([[tongkat(P[i - 1], P[i], 0.11), BATANG]]) : null
    g.add(c, gambar(BUTANA.h[i].flatMap((h) => tangan(P[i], ke(i, h, 0.8)))), ...[lanjut, ikat].filter((x) => x !== null))
    grup.add(g)
    return { g, c, lanjut }
  })
  const H = Array.from({ length: 10 }, (_, i) => 4 + i)
  const hidrogen = buatBanyak([[new THREE.SphereGeometry(JARI.H * S, 18, 13), '#ffffff']], 10)
  const cincin = buatCincin(0.78)
  grup.add(hidrogen, cincin, gambar([[balok(9, 0.24, 2, 0, -4.1, 0.2, 0.08), KAYU]]))
  let besar = 1
  return {
    grup,
    /** `n`: karbon yang sudah tersambung ke yang pertama. `u`: sejauh mana hidrogennya sudah menempel. */
    detak(n: number, u: number, waktu: number, nyata: number, tanda: boolean): Label[] {
      if (!karbon[n].g.visible && n) besar = 0
      besar = Math.min(1, besar + nyata * 2.6)
      karbon.forEach(({ g, c, lanjut }, i) => {
        g.visible = i <= n
        if (lanjut) lanjut.visible = i === n
        c.scale.setScalar(i === n ? 0.5 + 0.5 * pegas(besar) : 1)
      })
      cincin.visible = tanda && n < 3
      if (cincin.visible) cincin.position.copy(P[n + 1])
      cincin.scale.setScalar(1 + 0.05 * Math.sin(waktu * 5))
      hidrogen.visible = u > 0.005
      if (hidrogen.visible) H.forEach((h, i) => {
        const t = lunak(clamp(u * 1.5 - (i / 10) * 0.5, 0, 1))
        h0.copy(P[h]).lerp(v3(P[h].x * 1.7, P[h].y + (P[h].y > YS ? 3.4 : -3.4), 1), 1 - t)
        taruh(hidrogen, i, h0, naik(t, 0, 0.15))
      })
      if (u > 0.98) return [{ teks: 'Butana, C₄H₁₀', di: v3(0, 4), ke: [0, 0], jenis: 'judul' }]
      return u > 0.02 ? [] : [{ teks: `${n + 1} karbon`, di: P[0].clone(), ke: [-34, -84] }, { teks: 'Tangan kosong', di: ke(0, BUTANA.h[0].toSorted((a, b) => P[a].y - P[b].y)[0], 0.8), ke: [10, 56] }]
    },
  }
}

// ================================================================ Memutar ikatan
/** Molekul dua karbon yang sumbu ikatannya mendatar. Setengah kanannya bisa diputar. */
function buatPoros(notasi: string) {
  const s = susun(notasi)
  const [a, b] = [ke3(s.p[0]), ke3(s.p[1])]
  const q = new THREE.Quaternion().setFromUnitVectors(b.clone().sub(a).normalize(), v3(1, 0))
  const tengah = a.clone().lerp(b, 0.5)
  const p = s.p.map((x) => ke3(x).sub(tengah).applyQuaternion(q))
  const orde = s.ikat[0].orde
  const grup = new THREE.Group()
  const sisi = [0, 1].map((i) => {
    const g = new THREE.Group()
    const milik = [i, ...s.h[i]]
    // Satu hidrogen diberi warna supaya putarannya mudah diikuti.
    g.add(gambar(bentukMolekul({ ...s, p: p.map((x) => x.toArray()) }, { hanya: (j) => milik.includes(j), warna: (j) => (i && j === s.h[1][0] ? JINGGA : undefined) })))
    grup.add(g)
    return g
  })
  const batang = buatBatang(orde, 0.095, orde > 1 ? '#ffc21a' : BATANG)
  grup.add(batang.mesh)
  const l = p[1].x
  const arah = samping(v3(1, 0))
  return {
    grup,
    sumbu: v3(l, 0),
    /** Searah jarum jam dilihat dari ujung kanannya. */
    putar(sudut: number) {
      sisi[1].rotation.x = -sudut
      GESER[orde].forEach((g, i) => batang.letak(i, v3(-l, arah.y * g), v3(l, arah.y * g).applyAxisAngle(v3(1, 0), -sudut)))
    },
  }
}
const SP = 1.75
const miring = new THREE.Euler(0.12, -0.72, 0)
const POROS = v3(0.66 * SP, 0).applyEuler(miring)
function buatIkatan() {
  const grup = new THREE.Group()
  const isi = ['CC', 'C=C'].map((n) => {
    const m = buatPoros(n)
    m.grup.scale.setScalar(SP)
    m.grup.rotation.copy(miring)
    grup.add(m.grup)
    return m
  })
  return {
    grup,
    detak(n: number, sudut: number, tegang: number): Label[] {
      isi.forEach((m, i) => (m.grup.visible = i === n))
      isi[n].putar(sudut)
      return [
        { teks: n ? 'Etena, ikatan rangkap dua' : 'Etana, ikatan tunggal', di: v3(0, 3.1), ke: [0, 0], jenis: 'judul' },
        { teks: n ? (tegang > 0.4 ? 'Tertahan' : 'Terkunci') : 'Bebas berputar', di: v3(0, -0.1, 0.2), ke: [-64, 108] },
      ]
    },
  }
}

// ================================================================ Mengenali deret
/** Atomnya dijajarkan supaya bisa dihitung, lalu bersatu menjadi molekulnya. */
function buatDeret(deret: Deret, n: number) {
  const s = susun(notasiDeret(deret, n))
  const lebar = Math.max(...s.p.map((x) => Math.abs(x[0]))) + 0.35
  const skala = Math.min(1.5, 3.7 / lebar)
  const nH = s.u.length - n
  const lepas = s.p.map((_, i) => (i < n ? v3((i - (n - 1) / 2) * 1.35, 1.75) : v3((((i - n) % 6) - (Math.min(6, nH - Math.floor((i - n) / 6) * 6) - 1) / 2) * 1.05, -0.15 - Math.floor((i - n) / 6) * 1.05)))
  const jadi = s.p.map((x) => ke3(x).multiplyScalar(skala).add(v3(0, 0.35)))
  const [c, h] = [buatBanyak([[new THREE.SphereGeometry(JARI.C, 22, 15), KARBON]], n), buatBanyak([[new THREE.SphereGeometry(JARI.H, 16, 11), '#ffffff']], nH)]
  const huruf = Array.from({ length: n }, () => tulisan('C', '#ffffff', JARI.C))
  const batang = buatBatang(s.ikat.length * 3)
  const grup = new THREE.Group()
  grup.add(c, h, batang.mesh, ...huruf)
  const p = s.p.map(() => v3(0, 0))
  const [d, k, a, b] = [v3(0, 0), v3(0, 0), v3(0, 0), v3(0, 0)]
  const rangkap = s.ikat.find((x) => x.orde > 1)
  return {
    grup,
    detak(u: number, waktu: number): Label[] {
      const [t, sambung] = [lunak(clamp(u * 1.4, 0, 1)), naik(u, 0.6, 0.95)]
      p.forEach((x, i) => {
        x.lerpVectors(lepas[i], jadi[i], t)
        x.y += Math.sin(waktu * 1.8 + i) * 0.05
        const besar = (i < n ? 1.25 : 1.35) * (1 - t) + skala * t
        if (i < n) {
          taruh(c, i, x, besar)
          huruf[i].position.copy(x)
          huruf[i].scale.setScalar(JARI.C * besar)
        } else taruh(h, i - n, x, besar)
      })
      batang.mesh.visible = sambung > 0.01
      s.ikat.forEach((x, i) => {
        samping(d.subVectors(p[x.b], p[x.a]), k)
        for (let j = 0; j < 3; j++) {
          const g = GESER[x.orde][j]
          batang.letak(i * 3 + j, a.copy(p[x.a]).addScaledVector(k, (g ?? 0) * skala), b.copy(p[x.b]).addScaledVector(k, (g ?? 0) * skala), g === undefined ? 0 : sambung * skala * (x.orde > 1 ? 0.8 : 1))
        }
      })
      if (u < 0.5) return [
        { teks: `${n} karbon`, di: lepas[0].clone().setX(lepas[0].x - 0.5), ke: [-46, -34] },
        { teks: `${jumlahH(deret, n)} hidrogen`, di: lepas[n].clone().setX(lepas[n].x - 0.3), ke: [-26, 74] },
      ]
      const label: Label[] = [{ teks: namaDeret(deret, n).replace(/^./, (x) => x.toUpperCase()), di: v3(0, 3.35), ke: [0, 0], jenis: 'judul' }]
      if (rangkap) label.push({ teks: rangkap.orde === 2 ? 'Ikatan rangkap dua' : 'Ikatan rangkap tiga', di: jadi[rangkap.a].clone().lerp(jadi[rangkap.b], 0.5), ke: [78, 88] })
      return label
    },
  }
}

// ================================================================ Panggung
const [SUSUN, PUTAR, TANYA] = [0, 24, 48]
const KOTAK: Record<number, Kotak> = { [SUSUN]: [9.4, 9, 0, 0.1], [PUTAR]: [8, 7.4, PUTAR, 0], [TANYA]: [8.6, 7.4, TANYA, 0.2] }
/** Putaran yang dibutuhkan untuk etana, dan usaha yang sama untuk etena. */
const BUTUH = [1, 0.7]

export function ruangRantai(alat: Alat): Ruang {
  return buatKerja(alat, 'rantai', { kotak: KOTAK, di: { sambung: SUSUN, isi: SUSUN, putar: PUTAR, deret: TANYA }, jeda: { sambung: 1.2, isi: 2.4, putar: 2.4 } }, (k) => {
    const grup = new THREE.Group()
    const [sambung, ikatan] = [buatSambung(), buatIkatan()]
    ikatan.grup.position.x = PUTAR
    const soal = DERET.map((x) => {
      const m = buatDeret(x.deret, x.n)
      grup.add(m.grup)
      return m
    })
    const keping = RUMAH.map((rumah) => ({ m: bungkus(buatKarbon()), rumah }))
    grup.add(sambung.grup, ikatan.grup, ...keping.map((x) => x.m))
    const seret = buatSeret(alat, keping, 0.7, () => (k.langkah === 'sambung' && k.sudah < SAMBUNG ? [{ id: k.sudah, di: P[k.sudah + 1] }] : []), () => void alat.tindak('sambung'))

    const tunda = buatTunda(k, 'putar', 2, 2.4)
    const poros = POROS.clone().setX(POROS.x + PUTAR)
    const jari = buatPutar(alat, () => poros)
    /** Usaha memutar yang sudah terkumpul, sudutnya sekarang, dan tegangan ikatan rangkapnya. */
    let [usaha, sudut, tegang, n] = [0, 0, 0, 0]
    const tambah = (d: number) => {
      if (d <= 0 || tunda.sibuk() || !k.siap('putar')) return
      usaha += d
      tegang = Math.min(1, tegang + d * 5)
      if (usaha >= BUTUH[k.sudah]) {
        usaha = 0
        alat.tindak('putar')
      }
    }
    const memutar: Pegang = { bidik: () => ({ di: poros, r: 1.5, kena: jari.dipegang() }), tekan: jari.tekan, gerak: (p) => tambah(jari.gerak(p)), lepas: jari.lepas, maju: () => usaha / BUTUH[Math.min(k.sudah, 1)] }
    return {
      grup,
      pegang: { sambung: { bidik: seret.bidik, tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => 0, bantu: () => seret.bantu() }, putar: memutar },
      sibuk: tunda.sibuk,
      detak(nyata, waktu) {
        const w = alat.still ? 0 : waktu
        const buka = k.langkah === 'sambung'
        if (k.mulai) seret.isi.forEach((x, i) => (x.habis = k.lewat('sambung') || i < k.sudah))
        if (buka) seret.detak(nyata, waktu)
        keping.forEach(({ m }, i) => (m.visible = buka && !seret.isi[i].habis))
        sambung.grup.visible = k.tampak(SUSUN)
        const nC = k.lewat('sambung') ? SAMBUNG : buka ? k.sudah : 0
        const ls = sambung.grup.visible ? sambung.detak(nC, k.tahan('isi', nyata), w, alat.still ? 1 : nyata, buka) : []

        const lihat = tunda.detak(nyata)
        if (lihat !== n) [n, sudut, tegang] = [lihat, 0, 0]
        if (k.jalan && k.siap('putar') && !jari.dipegang()) tambah(nyata * 0.45)
        tegang = Math.max(0, tegang - nyata * 1.6)
        const tuju = n ? 0.36 * tegang : (k.sudah > 0 || k.lewat('putar') ? BUTUH[0] : usaha) * TAU
        sudut = alat.still ? tuju : damp(sudut, tuju, 12, nyata)
        ikatan.grup.visible = k.tampak(PUTAR)
        const lp = ikatan.grup.visible ? ikatan.detak(n, sudut, tegang) : []

        const tampak = k.tampak(TANYA)
        let lt: Label[] = []
        soal.forEach((m, i) => {
          m.grup.visible = tampak && i === k.soal
          m.grup.position.x = TANYA + k.goyang
          if (m.grup.visible) lt = m.detak(k.u, w)
        })
        if (k.panggung === TANYA) return lt.map((l) => ({ ...l, di: l.di.clone().setX(l.di.x + TANYA) }))
        if (k.panggung === PUTAR) return lp.map((l) => ({ ...l, di: l.di.clone().setX(l.di.x + PUTAR) }))
        return k.siap('sambung') ? [ls[0], { teks: seret.pegang ? 'Lepaskan di sini' : 'Sambung di sini', di: P[Math.min(3, k.sudah + 1)].clone(), ke: [30, -92] }] : ls
      },
    }
  })
}

export function latihanRantai(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const [sambung, ikatan, alkana, alkena] = [buatSambung(), buatIkatan(), buatDeret('alkana', 3), buatDeret('alkena', 2)]
  const m = bungkus(buatKarbon())
  grup.add(sambung.grup, ikatan.grup, alkana.grup, alkena.grup, m)
  const seret = latihSeret(alat, m, RUMAH[1].clone(), 0.7, P[1].clone(), () => latihan.beres())
  const putar = latihPutar(alat, POROS.clone(), 1.5, 0.8, () => latihan.beres())
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [9.4, 9, 0, 0.1],
    ganti() {
      seret.ulang()
      putar.ulang()
    },
    detak(p, u, nyata, waktu) {
      const w = alat.still ? 0 : waktu
      sambung.grup.visible = p === 'cubit' || p === 'telapak'
      ikatan.grup.visible = p === 'kepal'
      alkana.grup.visible = p === 'tunjuk'
      alkena.grup.visible = p === 'dua'
      seret.detak(nyata, waktu, p === 'cubit')
      const v = putar.detak(nyata)
      if (p === 'kepal') return ikatan.detak(0, v * TAU, 0)
      if (p === 'tunjuk') return alkana.detak(u, w)
      if (p === 'dua') return alkena.detak(u, w)
      return sambung.detak(p === 'telapak' ? SAMBUNG : +seret.terisi, p === 'telapak' ? u : 0, w, alat.still ? 1 : nyata, p === 'cubit' && !seret.terisi).slice(0, p === 'cubit' ? 1 : 2)
    },
    pegang: { cubit: seret.pegang, kepal: putar.pegang },
  })
  return latihan.ruang
}
