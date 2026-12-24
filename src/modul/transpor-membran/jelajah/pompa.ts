import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { KUNING, MERAH } from '../../../scenes/benda.ts'
import type { Label } from '../../../scenes/label.ts'
import { bola, cakram, gambar, panah, v3 } from '../../../scenes/tinta.ts'
import { buatBanyak, buatKerumunanAir } from '../../bentuk-molekul/benda.ts'
import { langkahKini } from '../../jelajah/aturan.ts'
import type { Alat, Ruang } from '../../jelajah/ruang.ts'
import { buatSeret, lunak, pegas } from '../../jelajah/seret.ts'
import { SLOT_K, SLOT_NA, acak, adeganAktif } from '../adegan.ts'
import { NATRIUM, air, buatAtp, buatKanal, buatMembran, buatPembawa, buatPompa, glukosa, kalium, natrium, oksigen } from '../benda.ts'
import { KERJA, ruangIsi } from './aturan.ts'
import { buatAyunan, buatLatihan, buatPanggung, geserLabel, taruhAdegan, type Kotak } from '../../jelajah/panggung.ts'

const { clamp, damp, lerp } = THREE.MathUtils
/** Cukup lebar untuk layar yang memanjang. */
const LEBAR = 48

// ================================================================ Tuas
const LUAS = 0.95
/** Letak poros tuasnya, di kanan pompa. */
const POROS = v3(4.75, -0.55, 0.5)
function buatTuas() {
  const grup = new THREE.Group()
  const lengan = new THREE.Group()
  lengan.add(gambar([[new THREE.CapsuleGeometry(0.1, 1.5, 6, 14).rotateZ(Math.PI / 2).translate(-0.8, 0, 0), '#fffcf4'], [bola(0.34, -1.7), KUNING]]))
  grup.add(
    gambar([
      [new RoundedBoxGeometry(0.5, 2.3, 0.4, 4, 0.12).translate(0.05, -0.95, -0.25), '#7a86ff'],
      [new RoundedBoxGeometry(1.25, 0.3, 0.8, 4, 0.1).translate(0.05, -2.1, -0.1), '#5a63d8'],
      [cakram(0.24, 0.3).rotateX(Math.PI / 2).translate(0, 0, 0.1), '#5a63d8'],
    ]),
    lengan,
  )
  grup.position.copy(POROS)
  const sudut = (y: number) => -Math.asin(clamp(y / 1.7, -0.9, 0.9))
  return { grup, putar: (y: number) => (lengan.rotation.z = sudut(y)), gagang: (y: number) => v3(POROS.x - 1.7 * Math.cos(sudut(y)), POROS.y + y, 0.6) }
}

// ================================================================ Pompa natrium-kalium
/** Rak ion yang belum dipakai: natrium di dalam sel, kalium di luar. */
const RAK_NA = [v3(-3.5, -1.65, 1), v3(-1.35, -3.15, 1), v3(-0.4, -2.7, 1)]
const RAK_K = [v3(-1.7, 2.6, 1), v3(-0.55, 2.8, 1)]
/** Nama sisinya digeser ke tepi supaya tidak menutupi ion yang diseret. */
const tepi = (label: Label[]) =>
  label.map((l) => {
    if (l.jenis === 'judul') return { ...l, di: v3(-3.95, l.di.y > 0 ? 2.6 : -2.75) }
    // Di sebelah kanan pompanya ada tuas, jadi nama ionnya pindah ke kiri.
    return /^(Tiga Na|Dua K|K⁺ lepas)/.test(l.teks) ? { ...l, ke: [-l.ke[0], l.ke[1]] as [number, number] } : l
  })
/** Titik-titik penting di putaran pompanya, sama dengan garis waktu di halaman pelajaran. */
const [ISI, TERDORONG, KALIUM_MASUK, FOSFAT_LEPAS, HABIS] = [0.1, 2, 2.97, 3.05, 4.97]

function buatRuangPompa(alat: Alat, pasang: (jenis: 'natrium' | 'kalium') => void) {
  const grup = new THREE.Group()
  const mesin = adeganAktif(LEBAR)
  const tuas = buatTuas()
  // Natrium yang bertumpuk di luar setelah pompanya bekerja.
  const TUMPUK = 9
  const tumpuk = Array.from({ length: TUMPUK }, (_, i) => {
    const m = natrium(0.2)
    m.position.set((i % 2 ? 1 : -1) * (0.75 + ((i * 5) % 9) * 0.3), 1.62 + ((i * 7) % 5) * 0.27, 0.75)
    return m
  })
  const isi = { natrium: [false, false, false], kalium: [false, false] }
  const buat = (jenis: 'natrium' | 'kalium') => {
    const [rak, slot, benda] = jenis === 'natrium' ? [RAK_NA, SLOT_NA, () => natrium(0.29)] : [RAK_K, SLOT_K, () => kalium(0.32)]
    const keping = rak.map((rumah) => ({ m: benda(), rumah }))
    grup.add(...keping.map((x) => x.m))
    const seret = buatSeret(alat, keping, 0.32, () => slot.flatMap(([x, y], id) => (isi[jenis][id] ? [] : [{ id, di: v3(x, y, 0.5) }])), (_, id) => {
      isi[jenis][id] = true
      pasang(jenis)
    })
    return { keping, seret }
  }
  const keping = { natrium: buat('natrium'), kalium: buat('kalium') }
  grup.add(mesin.grup, tuas.grup, ...tumpuk)
  let [s, banyak, tampakTuas] = [0, 0, 0]
  return {
    grup,
    mesin,
    tuas,
    isi,
    keping,
    /** `tuju`: titik di putarannya. `langkah`: yang sedang dikerjakan. `tumpukan`: natrium yang sudah menumpuk di luar. */
    detak(tuju: number, langkah: string, y: number, tumpukan: number, nyata: number, waktu: number) {
      // Putaran baru tidak diputar mundur.
      s = alat.still || tuju < s - 2.5 ? tuju : damp(s, tuju, langkah === 'putar' ? 16 : 5, nyata)
      taruhAdegan(alat, mesin, { mesin: 'pompa', atp: true, t: s }, nyata, waktu)
      if (langkah === 'natrium') mesin.na.forEach((m, i) => (m.visible = isi.natrium[i]))
      if (s > 2 && s < 3.02 && langkah !== 'putar') mesin.k.forEach((m, i) => (m.visible = isi.kalium[i]))
      for (const jenis of ['natrium', 'kalium'] as const) {
        const aktif = langkah === jenis
        if (aktif) keping[jenis].seret.detak(nyata, waktu)
        keping[jenis].keping.forEach(({ m }, i) => (m.visible = aktif && !keping[jenis].seret.isi[i].habis))
      }
      const memompa = langkah === 'dorong' || langkah === 'putar'
      tampakTuas = alat.still ? Number(memompa) : damp(tampakTuas, memompa ? 1 : 0, 8, nyata)
      tuas.grup.visible = tampakTuas > 0.02
      tuas.grup.scale.setScalar(Math.max(0.01, tampakTuas))
      tuas.putar(y)
      banyak = alat.still ? tumpukan : damp(banyak, tumpukan, 4, nyata)
      tumpuk.forEach((m, i) => {
        const u = clamp(banyak - i, 0, 1)
        m.visible = u > 0.02
        m.scale.setScalar(Math.max(0.01, pegas(u)))
        m.position.y += Math.sin(waktu * 1.2 + i) * 0.0008
      })
    },
    /** Titik putarannya sekarang. */
    kini: () => s,
  }
}

// ================================================================ Butuh energi atau tidak
const KAWAN = 14
const PINTU = 0
/** Sisi pekat dan sisi encernya, dan jalan yang dipakai tiap zat. */
const ADEGAN = {
  natrium: { atas: 12, bawah: 3, naik: true },
  oksigen: { atas: 12, bawah: 3, naik: false },
  air: { atas: 13, bawah: 6, naik: false },
  gandeng: { atas: 3, bawah: 12, naik: false },
} as const
function buatTimbang(alat: Alat) {
  const grup = new THREE.Group()
  const [berlubang, utuh] = [buatMembran(LEBAR, 4, [[PINTU, 1.3]], 0.42), buatMembran(LEBAR, 4, [], 0.42)]
  const [pompa, pembawa, kanal] = [buatPompa(), buatPembawa(), buatKanal()]
  pompa.fosfat.visible = false
  for (const p of [pompa.grup, pembawa.grup]) p.scale.setScalar(1.28)
  kanal.grup.scale.setScalar(1.15)
  const kawan = {
    natrium: buatBanyak([[bola(0.2), NATRIUM]], KAWAN + 4),
    oksigen: buatBanyak([[bola(0.17, -0.13), MERAH], [bola(0.17, 0.13), MERAH]], KAWAN + 4),
    air: buatKerumunanAir(KAWAN + 8),
    gandeng: buatBanyak([[new THREE.TorusGeometry(0.2, 0.09, 10, 6), KUNING], [bola(0.09, 0.26, 0.24), KUNING]], KAWAN + 4),
  }
  // Zat terlarut yang membuat sisi dalamnya lebih pekat, khusus soal air.
  const larut = buatBanyak([[new THREE.TorusGeometry(0.2, 0.09, 10, 6), KUNING], [bola(0.09, 0.26, 0.24), KUNING]], 9)
  const utama = { natrium: natrium(0.36), oksigen: oksigen(1.7), air: air(1.7), gandeng: glukosa(1.4) }
  const pasangan = [natrium(0.24), natrium(0.24)]
  const tenaga = buatAtp()
  tenaga.grup.scale.setScalar(1.25)
  const tanda = panah(1.5, KUNING, 0.11)
  grup.add(berlubang.mesh, utuh.mesh, pompa.grup, pembawa.grup, kanal.grup, larut, tenaga.grup, tanda, ...Object.values(kawan), ...Object.values(utama), ...pasangan)
  const [m, p, q, besar, Z] = [new THREE.Matrix4(), v3(0, 0), new THREE.Quaternion(), v3(1, 1, 1), v3(0, 0, 1)]
  const NAMA = { natrium: 'Natrium keluar', oksigen: 'Oksigen masuk', air: 'Air masuk', gandeng: 'Glukosa masuk' }
  return {
    grup,
    nama: (i: number) => NAMA[KERJA[i].id],
    pekatDiAtas: (i: number) => KERJA[i].id !== 'gandeng' && KERJA[i].id !== 'air',
    di: v3(0, 0),
    detak(i: number, u: number, goyang: number, waktu: number) {
      const { id } = KERJA[Math.min(i, KERJA.length - 1)]
      const x = ADEGAN[id]
      const ayun = alat.still ? 0 : 1
      const berpintu = id !== 'oksigen'
      berlubang.mesh.visible = berpintu
      utuh.mesh.visible = !berpintu
      pompa.grup.visible = id === 'natrium'
      pembawa.grup.visible = id === 'gandeng'
      kanal.grup.visible = id === 'air'
      const lewat = lunak(clamp((u - 0.16) / 0.6, 0, 1))
      const arah = x.naik ? 1 : -1
      const y = lerp(-2.1 * arah, 2.1 * arah, lewat)
      const b = utama[id]
      for (const [k, o] of Object.entries(utama)) o.visible = k === id
      b.position.set(Math.sin(goyang * 26) * goyang * 0.16 * ayun, y + (u ? 0 : Math.sin(waktu * 1.6) * 0.06 * ayun), 0.75)
      b.rotation.z = id === 'natrium' ? 0 : Math.sin(waktu * 0.7) * 0.2 * ayun
      this.di.copy(b.position)
      pasangan.forEach((o, j) => {
        o.visible = id === 'gandeng'
        o.position.set((j ? 1 : -1) * 0.52, b.position.y + 0.3, 0.75)
      })
      // Pintunya terbuka ke sisi asal dulu, lalu berbalik.
      const balik = lerp(-1, 1, lunak(clamp((u - 0.3) / 0.3, 0, 1)))
      pompa.balik(-balik)
      pembawa.balik(balik)
      ;(berpintu ? berlubang : utuh).ombak(waktu, (a, z) => (berpintu ? 0 : Math.sign(a || 1) * 0.24 * Math.exp(-a * a * 4 - (z - 0.55) ** 2 * 2) * clamp(1.6 - Math.abs(y), 0, 1)))

      tanda.position.set(1.55, -0.75 * arah, 1)
      tanda.rotation.z = (arah * Math.PI) / 2
      tanda.scale.setScalar(1 + Math.sin(waktu * 2.4) * 0.03 * ayun)
      // Kotranspor tidak memakai ATP langsung. Energinya dari natrium yang menumpuk di luar.
      tenaga.grup.visible = id === 'natrium' && u > 0.02
      tenaga.grup.scale.setScalar(1.25 * Math.max(0.01, pegas(clamp(u / 0.12, 0, 1))))
      tenaga.grup.position.set(-2.1, -1.75, 1)
      tenaga.akhir.visible = u < 0.3

      for (const [k, mesh] of Object.entries(kawan)) {
        const tumpukan = id === 'gandeng' && k === 'natrium'
        mesh.visible = k === id || tumpukan
        if (!mesh.visible) continue
        const n = mesh.count
        for (let j = 0; j < n; j++) {
          const atas = j % 2 === 0
          const urut = Math.floor(j / 2)
          const ada = tumpukan ? atas : urut < (atas ? x.atas : x.bawah)
          const s = urut % 2 ? 1 : -1
          p.set(s * (1.2 + ((((urut * 5) % 9) + (tumpukan ? 0.5 : 0)) % 9) * 0.4), (atas ? 1 : -1) * (1.6 + acak(urut + (atas ? 0 : 30) + (tumpukan ? 60 : 0)) * 1.05) + Math.sin(waktu * 0.8 + j * 1.9) * 0.07 * ayun, -0.35 + ((j * 3) % 5) * 0.12)
          mesh.setMatrixAt(j, m.compose(p, q.setFromAxisAngle(Z, j + waktu * 0.3 * ayun), besar.setScalar(ada ? (id === 'air' ? 0.5 : 1) : 0.001)))
        }
        mesh.instanceMatrix.needsUpdate = true
      }
      larut.visible = id === 'air'
      for (let j = 0; j < 9 && larut.visible; j++) {
        p.set((j % 2 ? 1 : -1) * (0.85 + ((j * 4) % 7) * 0.5), -1.75 - ((j * 5) % 4) * 0.33, 0.35)
        larut.setMatrixAt(j, m.compose(p, q.setFromAxisAngle(Z, j), besar.setScalar(1)))
      }
      larut.instanceMatrix.needsUpdate = true
    },
  }
}

// ================================================================ 4. Ruang mesin
const [POMPA, GANDENG, TIMBANG] = [0, 20, 40]
const KOTAK: Record<number, Kotak> = { [POMPA]: [10.4, 6.8, POMPA + 0.35, -0.05], [GANDENG]: [8.6, 6.6, GANDENG, 0], [TIMBANG]: [9.4, 6.6, TIMBANG, 0] }
/** Jarak tempuh tuasnya untuk satu dorongan, dan untuk tiga putaran penuh (kira-kira satu naik turun tiap putaran). */
const TEMPUH: Record<string, number> = { dorong: 5.5, putar: 10.5 }
const PUTARAN = 3

export function ruangPompa(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const pompa = buatRuangPompa(alat, (jenis) => alat.tindak(jenis))
  const gandeng = adeganAktif(LEBAR)
  gandeng.grup.position.x = GANDENG
  const timbang = buatTimbang(alat)
  timbang.grup.position.x = TIMBANG
  grup.add(pompa.grup, gandeng.grup, timbang.grup)
  const panggung = buatPanggung(alat, KOTAK, POMPA)
  let langkah = ''
  let [hitung, sudahGandeng, tunggu, goyang, kerja, u, tg, dorong] = [0, 0, 0, 0, 0, 0, 0, 0]
  let oto = false
  let jawab: { u: number; ke: number } | null = null
  let mulai = true
  const memompa = () => (langkah === 'dorong' || langkah === 'putar') && !tunggu && kerja < 1
  const tuas = buatAyunan(alat, 'y', LUAS, (jauh) => {
    if (!memompa()) return
    kerja += jauh / TEMPUH[langkah]
    if (kerja >= 1) alat.tindak(langkah)
  })
  const ruang: Ruang = {
    grup,
    kabut: [1e4, 1e5],
    label: [],
    terapkan(m) {
      const { ke, sudah, langkah: l } = langkahKini(ruangIsi('pompa'), m)
      if (m.pesan?.nada === 'keliru') goyang = 1
      const kini = ke > 6 ? KERJA.length : ke === 6 ? sudah : 0
      if (kini > hitung) jawab = { u: 0, ke: hitung }
      hitung = kini
      const pasangan = ke > 5 ? 2 : ke === 5 ? sudah : 0
      if (pasangan > sudahGandeng && !mulai) tunggu = 1.7
      sudahGandeng = pasangan
      panggung.ke(ke > 5 ? TIMBANG : ke > 4 ? GANDENG : POMPA)
      u = 0
      if (l?.id === langkah) return
      if (!mulai && langkah !== 'gandeng') tunggu = { natrium: 0.5, dorong: 1.2, kalium: 0.5, fosfat: 1.7, putar: 1.2 }[langkah] ?? 0
      mulai = false
      langkah = l?.id ?? ''
      kerja = 0
      oto = false
      tuas.lepas()
      if (ke > 0) pompa.isi.natrium.fill(true)
      if (ke > 2) pompa.isi.kalium.fill(true)
    },
    detak(_dt, waktu, nyata) {
      ;[tunggu, goyang, dorong] = [tunggu - nyata, goyang - nyata * 2, dorong - nyata].map((n) => Math.max(0, n))
      if (jawab && (jawab.u += nyata / 2.8) >= 1) jawab = null
      panggung.detak(nyata, !jawab && !tunggu)
      tuas.sendiri(nyata, memompa() && (oto || dorong > 0))

      const ke = ['natrium', 'dorong', 'kalium', 'fosfat', 'putar'].indexOf(langkah)
      const kini = clamp(kerja, 0, 1)
      const titik = ke < 0 ? 0 : [0, lerp(ISI, TERDORONG, kini), KALIUM_MASUK, lerp(FOSFAT_LEPAS, HABIS, u), kini >= 1 ? 0 : ((kini * PUTARAN) % 1) * 5][ke]
      pompa.grup.visible = panggung.tampak(POMPA)
      // Setelah fosfatnya lepas, putarannya diselesaikan dulu sebelum langkah berikutnya mulai.
      if (pompa.grup.visible) pompa.detak(langkah === 'putar' && tunggu ? HABIS : titik, langkah === 'putar' && tunggu ? 'fosfat' : langkah, tuas.kini, ke < 2 ? 0 : ke < 4 ? 3 : 3 + kini * 6 + (ke < 0 ? 6 : 0), nyata, waktu)

      gandeng.grup.visible = panggung.tampak(GANDENG)
      const selesaiSatu = sudahGandeng > 0 && tunggu > 0
      tg = alat.still || (!selesaiSatu && u * 3 < tg - 1.5) ? (selesaiSatu ? 3 : u * 3) : damp(tg, selesaiSatu ? 3 : u * 3, 8, nyata)
      if (gandeng.grup.visible) taruhAdegan(alat, gandeng, { mesin: 'gandeng', t: tg }, nyata, waktu)

      const nomor = jawab ? jawab.ke : Math.min(hitung, KERJA.length - 1)
      timbang.grup.visible = panggung.tampak(TIMBANG)
      const uj = jawab ? (alat.still ? 0.99 : Math.max(0.001, jawab.u)) : hitung >= KERJA.length ? 0.99 : 0
      if (timbang.grup.visible) timbang.detak(nomor, uj, goyang, waktu)

      let label: Label[] = []
      if (panggung.kini === POMPA && !panggung.pindah()) {
        label = tepi(pompa.mesin.label)
        if (langkah === 'natrium') label = label.filter((l) => l.teks !== 'Tiga Na⁺')
        if (langkah === 'kalium') label = label.filter((l) => l.teks !== 'Dua K⁺')
        const aktif = langkah === 'natrium' || langkah === 'kalium' ? pompa.keping[langkah].seret : null
        if (aktif?.pegang) label.push({ teks: 'Lepaskan di sini', di: v3(0.35, langkah === 'natrium' ? -0.4 : 0.45, 0.6), ke: [120, 0] })
        if (langkah === 'putar' && !tunggu) label = [...label.filter((l) => l.jenis), { teks: `Putaran ${Math.min(PUTARAN, Math.floor(kini * PUTARAN) + 1)} dari ${PUTARAN}`, di: v3(0, 2.95), ke: [0, 0], jenis: 'gen' }]
      } else if (panggung.kini === GANDENG && !panggung.pindah()) label = geserLabel(gandeng.label, GANDENG)
      else if (panggung.kini === TIMBANG && !panggung.pindah()) {
        const atas = timbang.pekatDiAtas(nomor)
        label = [
          { teks: 'Luar sel', di: v3(TIMBANG - 3.9, 2.85), ke: [0, 0], jenis: 'judul' },
          { teks: 'Dalam sel', di: v3(TIMBANG - 3.9, -2.85), ke: [0, 0], jenis: 'judul' },
          { teks: timbang.nama(nomor), di: timbang.di.clone().add(v3(TIMBANG + 0.3, 0.1)), ke: [112, timbang.di.y > 0 ? -34 : 34] },
        ]
        const zat = KERJA[nomor].id === 'gandeng' ? 'Glukosa' : 'Sisi'
        if (jawab) label.push({ teks: `${zat} ${atas ? 'pekat' : 'encer'}`, di: v3(TIMBANG + 3.5, 2.85), ke: [0, 0], jenis: 'gen' }, { teks: `${zat} ${atas ? 'encer' : 'pekat'}`, di: v3(TIMBANG + 3.5, -2.85), ke: [0, 0], jenis: 'gen' })
        if (zat === 'Glukosa') label.push({ teks: 'Na⁺ pekat', di: v3(TIMBANG + 0.2, 3.05), ke: [0, 0], jenis: 'gen' })
      }
      ruang.label = label
    },
    kerja: {
      kotak: panggung.kotak,
      bidik() {
        if (tunggu) return null
        if (langkah === 'natrium' || langkah === 'kalium') return pompa.keping[langkah].seret.bidik()
        return memompa() ? { di: pompa.tuas.gagang(tuas.kini), r: 0.5, kena: tuas.dipegang } : null
      },
      tekan(p) {
        if (tunggu) return
        oto = false
        if (langkah === 'natrium' || langkah === 'kalium') pompa.keping[langkah].seret.tekan(p)
        else if (memompa()) tuas.tekan(p)
      },
      gerak(p) {
        for (const k of Object.values(pompa.keping)) k.seret.gerak(p)
        tuas.gerak(p)
      },
      lepas(p, ketuk) {
        for (const k of Object.values(pompa.keping)) k.seret.lepas(p, ketuk)
        tuas.lepas()
      },
      alirkan: (baru) => void (u = baru),
      bantu() {
        if (tunggu) return
        if (langkah === 'natrium' || langkah === 'kalium') pompa.keping[langkah].seret.bantu()
        else if (memompa() && alat.still) ((kerja = 1), alat.tindak(langkah))
        else oto = memompa()
      },
      maju: () => clamp(kerja, 0, 1),
      dorong: () => void (dorong = 0.12),
      sibuk: () => !!jawab || tunggu > 0 || panggung.pindah(),
    },
  }
  return ruang
}

// ================================================================ Latihan
const JAUH = 3.6
export function latihanPompa(alat: Alat): Ruang {
  const grup = new THREE.Group()
  const pompa = buatRuangPompa(alat, () => latihan.beres())
  const gandeng = adeganAktif(LEBAR)
  grup.add(pompa.grup, gandeng.grup)
  let tempuh = 0
  const tuas = buatAyunan(alat, 'y', LUAS, (jauh) => {
    tempuh += jauh
    if (tempuh >= JAUH) latihan.beres()
  })
  const { seret } = pompa.keping.natrium
  const latihan = buatLatihan(alat, {
    grup,
    kotak: [...KOTAK[POMPA]],
    ganti() {
      tempuh = 0
      tuas.lepas()
      pompa.isi.natrium.fill(false)
      pompa.isi.kalium.fill(true)
      seret.ulang()
    },
    detak(p, u, nyata, waktu) {
      const dua = p === 'dua'
      pompa.grup.visible = !dua
      gandeng.grup.visible = dua
      if (dua) {
        taruhAdegan(alat, gandeng, { mesin: 'gandeng', t: u * 3 }, nyata, waktu)
        return gandeng.label
      }
      const maju = clamp(tempuh / JAUH, 0, 1)
      const titik = p === 'cubit' ? 0 : p === 'kepal' ? lerp(ISI, TERDORONG, maju) : p === 'jempol' ? u * 4.97 : lerp(FOSFAT_LEPAS, HABIS, u)
      pompa.detak(titik, p === 'cubit' ? 'natrium' : p === 'kepal' ? 'dorong' : p === 'jempol' ? 'putar' : 'fosfat', tuas.kini, 0, nyata, waktu)
      return tepi(p === 'cubit' ? pompa.mesin.label.filter((l) => l.teks !== 'Tiga Na⁺') : pompa.mesin.label)
    },
    pegang: {
      cubit: { bidik: () => seret.bidik(), tekan: seret.tekan, gerak: seret.gerak, lepas: seret.lepas, maju: () => (seret.pegang ? 0.5 : 0), bantu: seret.bantu },
      kepal: {
        bidik: () => ({ di: pompa.tuas.gagang(tuas.kini), r: 0.5, kena: tuas.dipegang }),
        tekan: tuas.tekan,
        gerak: tuas.gerak,
        lepas: tuas.lepas,
        maju: () => clamp(tempuh / JAUH, 0, 1),
        bantu() {
          tempuh = JAUH
          latihan.beres()
        },
      },
    },
  })
  return latihan.ruang
}
