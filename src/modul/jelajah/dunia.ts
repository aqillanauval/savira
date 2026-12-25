import type { RefObject } from 'react'
import * as THREE from 'three'
import { POSE, campurPose, titikTangan } from '../../engine/contoh.ts'
import { TANPA_TANGAN, type Tangan } from '../../engine/pelacak.ts'
import { KUNING } from '../../scenes/benda.ts'
import { pasangLabel, type Label } from '../../scenes/label.ts'
import { buatTangan3d, type Tangan3d } from '../../scenes/tangan3d.ts'
import { aturKabut, aturTepi, lampu } from '../../scenes/tinta.ts'
import { isyaratTahan, kemudi, langkahMain, tahap, type Latih, type Main, type RuangMain } from './aturan.ts'
import type { Alat, Ruang, Sasaran, Titik } from './ruang.ts'

const { clamp, damp } = THREE.MathUtils
/** Pinggir layar yang tertutup panel, dalam piksel. Adegannya dipusatkan di sisa ruangnya. */
export type Bebas = { atas: number; kanan: number; bawah: number; kiri: number; /** Sudut kanan atas yang tertutup panel kamera di HP. */ kamera?: { kiri: number; bawah: number } | null }
type Opsi = {
  ruang: RuangMain[]
  buatRuang: (id: string, alat: Alat, untuk?: string) => Ruang
  kanvas: HTMLCanvasElement
  /** Tempat label, berisi sebuah svg untuk garisnya. */
  lapis: HTMLElement
  /** Cincin yang mengitari benda yang bisa ditekan. */
  cincin: HTMLElement
  /** Kursor tangan. Cincin di dalamnya terisi selama sebuah gerakan ditahan. */
  kursor: HTMLElement
  /** Garis yang terisi selama sebuah langkah ditahan. */
  garis: RefObject<HTMLElement | null>
  /** Penunjuk arah ke bagian berikutnya saat letaknya di luar pandangan. */
  panah: HTMLElement
  /** Bingkai kosong tempat tangan contoh digambar. */
  contoh: RefObject<HTMLElement | null>
  still: boolean
  tindak: (aksi: string) => Main
  /** Gerakan yang sedang dilatih sudah benar. */
  latihBeres: () => void
}

/** Lebih jauh dari ini (dari permukaannya), bagian yang tadi dituju dianggap sudah ditinggalkan. */
const JANGKAU = 13
/** Lebih jauh dari ini, tanda tanyanya belum ditampilkan. */
const PANDANG = 45
const LUAS_CINCIN = 120
/** Lama sebuah gerakan harus ditahan, dalam detik. */
const LAMA = { lanjut: 0.8, latih: 0.9, antar: 0.6, tuju: 0.5, langkah: 1.7, jawab: 0.8, selingan: 0.9 }
type Tahan = keyof typeof LAMA

/** Dunia 3D sebuah permainan: satu kanvas selayar penuh, satu ruang aktif, dan kamera yang diterbangkan siswa. */
export function bukaDunia({ ruang: RUANG, buatRuang, kanvas, lapis, cincin, kursor: elKursor, garis, panah, contoh, still, tindak, latihBeres }: Opsi) {
  const gl = new THREE.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  gl.toneMapping = THREE.NoToneMapping
  const kamera = new THREE.PerspectiveCamera(56, 1, 0.1, 140)
  const adegan = new THREE.Scene()
  const kabut = new THREE.Fog('#ffffff', 1, 100)
  adegan.fog = kabut
  lampu(adegan)

  let ruang: Ruang | null = null
  let id = ''
  let main: Main | null = null
  const data = () => RUANG.find((x) => x.id === id)
  /** Langkah yang sedang dikerjakan di ruang kerja. */
  const langkah = () => langkahMain(data(), main)
  let pamer = true
  let layar = { w: 1, h: 1 }
  let bebas: Bebas = { atas: 0, kanan: 0, bawah: 0, kiri: 0 }
  let kursor: Titik | null = null
  let mulaiTekan: { lalu: Titik; kapan: number; jauh: number; tangan: boolean } | null = null
  let dekat: Sasaran | null = null
  /** Bagian yang baru saja dituju dan masih terjangkau. */
  let tiba: Sasaran | null = null
  /** Bagian jauh yang sedang ditunjuk tangan. */
  let tertunjuk: Sasaran | null = null
  /** Baru tiba dengan jari yang masih menunjuk: kameranya diam sampai gerakannya berganti, supaya tidak hanyut lagi. */
  let diam = false
  let tangan: Tangan = TANPA_TANGAN
  let diTombol = false
  /** Gerakan yang sedang dilatih. `jeda`: baru saja berhasil, menunggu yang berikutnya. */
  let latih: Latih | 'jeda' | null = null
  const dilatih = () => (latih === 'jeda' ? undefined : latih?.id)
  const tombol = new Set<string>()

  // ---------- Kamera ----------
  const di = new THREE.Vector3()
  let toleh = 0
  let dongak = 0
  let laju = 0
  /** Sedang berputar balik dari tepi ruang. */
  let pulang = false
  const condong = { x: 0, y: 0 }
  const arah = new THREE.Vector3()
  const hadap = (t = toleh, d = dongak) => arah.set(-Math.sin(t) * Math.cos(d), Math.sin(d), -Math.cos(t) * Math.cos(d))
  const lihat = (v: THREE.Vector3) => {
    v.normalize()
    dongak = Math.asin(clamp(v.y, -1, 1))
    toleh = Math.atan2(-v.x, -v.z)
  }
  type Antar = { t: number; lama: number; dari: THREE.Vector3; ke: THREE.Vector3; putar: THREE.Quaternion; pandang: THREE.Vector3; tuju: THREE.Vector3; usai?: () => void }
  let antar: Antar | null = null
  const lurus = new THREE.Quaternion()
  function terbangKe(ke: THREE.Vector3, tuju: THREE.Vector3, lama: number, usai?: () => void) {
    const dari = di.clone()
    pulang = false
    tiba = null
    antar = { t: still ? 1 : 0, lama, dari, ke: ke.clone(), putar: new THREE.Quaternion().setFromUnitVectors(dari.clone().normalize(), ke.clone().normalize()), pandang: hadap().clone(), tuju: tuju.clone(), usai }
  }

  const tengah = { x: 0, y: 0, s: 0 }
  const lega = (b: Bebas) => {
    const w = Math.max(120, layar.w - b.kiri - b.kanan)
    const h = Math.max(120, layar.h - b.atas - b.bawah)
    return { w, h, x: b.kiri + w / 2, y: b.atas + h / 2 }
  }
  /** Meja kerja dilihat lurus dari depan, jadi panel kamera tidak boleh menutupinya: adegannya pindah ke bawah atau ke kiri panel, mana yang lebih lega. */
  const areaBebas = () => {
    const k = bebas.kamera
    if (!k || !ruang?.kerja) return lega(bebas)
    const [kw, kh] = ruang.kerja.kotak
    const [turun, menepi] = [lega({ ...bebas, atas: Math.max(bebas.atas, k.bawah) }), lega({ ...bebas, kanan: layar.w - k.kiri })]
    return Math.min(turun.w / kw, turun.h / kh) >= Math.min(menepi.w / kw, menepi.h / kh) ? turun : menepi
  }
  function aturKamera(dt: number) {
    const a = areaBebas()
    const { w, h } = layar
    const langsung = still || !tengah.s
    const kejar = (kini: number, tuju: number) => (langsung ? tuju : damp(kini, tuju, 5, dt))
    tengah.x = kejar(tengah.x, w / 2 - a.x)
    tengah.y = kejar(tengah.y, h / 2 - a.y)
    kamera.aspect = w / h
    if (ruang?.kerja) {
      const [kw, kh, kx, ky] = ruang.kerja.kotak
      tengah.s = kejar(tengah.s, Math.min(a.w / kw, a.h / kh))
      kamera.fov = 34
      kamera.position.set(kx, ky, h / (2 * tengah.s * Math.tan((kamera.fov * Math.PI) / 360)))
      kamera.rotation.set(0, 0, 0)
    } else {
      tengah.s ||= 1
      kamera.fov = w < h ? 74 : 58
      kamera.position.copy(di)
      kamera.rotation.set(dongak + condong.y, toleh + condong.x, 0, 'YXZ')
    }
    kamera.setViewOffset(w, h, tengah.x, tengah.y, w, h)
    kamera.updateMatrixWorld()
  }

  const v = new THREE.Vector3()
  /** Selama latihan, tindakannya hanya membuktikan gerakannya bisa. Misinya belum berjalan. */
  function lakukan(aksi: string) {
    if (aksi === 'seret' && latih && latih !== 'jeda' && latih.lalu) bereskan()
    return latih || id === 'latihan' ? main! : tindak(aksi)
  }
  function bereskan() {
    latih = 'jeda'
    latihBeres()
  }
  const alat: Alat = {
    still,
    tindak: lakukan,
    keBidang(p, z = 0) {
      const q = new THREE.Vector3((p.x / layar.w) * 2 - 1, 1 - (p.y / layar.h) * 2, 0.5).unproject(kamera).sub(kamera.position)
      return q.multiplyScalar((z - kamera.position.z) / q.z).add(kamera.position)
    },
    keLayar(p) {
      v.copy(p).project(kamera)
      return { x: ((v.x + 1) / 2) * layar.w, y: ((1 - v.y) / 2) * layar.h }
    },
  }

  // ---------- Menunjuk ----------
  /** Benar bila bola di pusat ruang menutupi titik itu. */
  const terhalang = (p: THREE.Vector3, r: number) => {
    if (!r) return false
    v.subVectors(p, di)
    const t = clamp(-di.dot(v) / v.lengthSq(), 0, 1)
    return v.multiplyScalar(t).add(di).length() < r
  }
  const depan = new THREE.Vector3()
  const tampak = (s: Sasaran) => depan.subVectors(s.di, di).dot(hadap()) > 0 && !terhalang(s.di, ruang!.terbang!.halang)
  const besarLayar = (r: number, jauh: number) => (r / (Math.tan((kamera.fov * Math.PI) / 360) * jauh)) * (layar.h / 2)
  const terjangkau = (s: Sasaran) => s.di.distanceTo(di) - s.r <= JANGKAU
  /** `baru`: abaikan bagian yang sudah ditemukan, selama masih ada yang dicari. */
  function pilih(p: Titik | null, longgar = 46, baru = false) {
    let hasil: Sasaran | null = null
    let min = Infinity
    const r = data()
    const lewati = baru && r && main && tahap(r, main) === 'cari' ? main.temuan : []
    if (p && ruang?.terbang)
      for (const s of ruang.terbang.sasaran) {
        const jauh = s.di.distanceTo(di)
        if (jauh > PANDANG || lewati.includes(s.id) || !tampak(s)) continue
        const q = alat.keLayar(s.di)
        const d = Math.hypot(q.x - p.x, q.y - p.y)
        if (d < Math.max(longgar, besarLayar(s.r, jauh) * 1.15) && d < min) [min, hasil] = [d, s]
      }
    return hasil
  }
  /** Tangan sering masih di tempat ia menunjuk tadi. Mencubit memeriksa bagian yang sudah didatangi, kecuali cubitannya tepat di tanda tanya lain. */
  function dicubit(p: Titik | null) {
    const s = pilih(p, 70)
    if (!s || !p || !tiba) return s ?? tiba
    const q = alat.keLayar(s.di)
    return Math.hypot(q.x - p.x, q.y - p.y) > 46 ? tiba : s
  }
  const terdekat = (semua: Sasaran[]) => [...semua].sort((a, b) => a.dari.distanceToSquared(di) - b.dari.distanceToSquared(di))[0] as Sasaran | undefined
  /** Bagian berikutnya: yang belum ditemukan, atau yang berikut dalam daftar saat menjawab, supaya jawabannya tidak bocor. */
  function berikut() {
    const r = data()
    if (!main || !ruang?.terbang || !r || !('temuan' in r)) return
    const t = tahap(r, main)
    if (t === 'selesai') return
    const { sasaran } = ruang.terbang
    if (t === 'cari') return terdekat(sasaran.filter((s) => !main!.temuan.includes(s.id)))
    const n = r.temuan.findIndex((x) => x.id === tiba?.id)
    return terdekat(sasaran.filter((s) => s.id === r.temuan[(n + 1) % r.temuan.length].id))
  }
  function antarKe(s: Sasaran | undefined) {
    if (!s) return
    terbangKe(s.dari, s.di, 1.6, () => {
      tiba = s
      diIkut.copy(s.di)
      sisa.x = sisa.y = 0
      diam = tangan.isyarat === 'tunjuk'
      if (dilatih() === 'dekat') bereskan()
    })
    // Bendanya boleh terus bergerak selama kameranya terbang ke sana.
    if (antar) antar.tuju = s.di
  }
  /** Letak benda yang dikunjungi pada bingkai sebelumnya, dan sudut yang belum diikuti kameranya. */
  const diIkut = new THREE.Vector3()
  const sisa = { x: 0, y: 0 }
  const sudutKe = (p: THREE.Vector3) => {
    v.subVectors(p, di)
    return [Math.atan2(-v.x, -v.z), Math.atan2(v.y, Math.hypot(v.x, v.z))]
  }
  /** Kameranya ikut menoleh kalau benda yang dikunjungi bergerak, supaya tidak keluar dari layar yang sempit. */
  function ikuti(s: Sasaran, dt: number) {
    const [lalu, kini] = [sudutKe(diIkut), sudutKe(s.di)]
    diIkut.copy(s.di)
    sisa.x += Math.atan2(Math.sin(kini[0] - lalu[0]), Math.cos(kini[0] - lalu[0]))
    sisa.y += kini[1] - lalu[1]
    const g = still ? 1 : 1 - Math.exp(-4 * dt)
    toleh += sisa.x * g
    dongak = clamp(dongak + sisa.y * g, -1.25, 1.25)
    sisa.x *= 1 - g
    sisa.y *= 1 - g
  }
  /** Sentuhan pertama terbang ke sana, sentuhan kedua memeriksanya. */
  function sentuh(s: Sasaran | null) {
    if (!s) return
    if (s !== tiba) return antarKe(s)
    if (dilatih() === 'dekat') return bereskan()
    if (latih) return
    dekat = s
    lakukan(s.id)
  }

  const label: { grup: THREE.Object3D; label: Label[] } = { grup: adegan, label: [] }
  const tempel = pasangLabel(lapis, label as Parameters<typeof pasangLabel>[1])
  function labelTerbang(sasaran: Sasaran[]): Label[] {
    const r = data()
    if (!main || !r || !('temuan' in r) || tahap(r, main) === 'selesai') return []
    const cari = tahap(r, main) === 'cari'
    const sudah = new Set<string>()
    const hasil: Label[] = []
    // Bagian yang ada dua atau empat cukup ditandai di yang paling dekat.
    for (const s of [...sasaran].sort((a, b) => a.di.distanceToSquared(di) - b.di.distanceToSquared(di))) {
      if (sudah.has(s.id) || !tampak(s) || s.di.distanceTo(di) > PANDANG) continue
      sudah.add(s.id)
      const kenal = cari && main.temuan.includes(s.id)
      hasil.push(kenal ? { teks: r.temuan.find((t) => t.id === s.id)!.nama, di: s.di, ke: [54, -60] } : { teks: '?', di: s.di, ke: [0, 0], jenis: 'judul' })
    }
    return hasil
  }
  let kena = false
  function gambarCincin() {
    const b = ruang?.kerja?.bidik() ?? (dekat ? { di: dekat.di, r: dekat.r, kena: dekat === tiba } : null)
    cincin.hidden = !b || !!antar || pamer
    if (!b) return
    const p = alat.keLayar(b.di)
    const r = Math.max(34, besarLayar(b.r, b.di.distanceTo(kamera.position)) * 1.1)
    const skala = (r * 2) / LUAS_CINCIN
    cincin.style.transform = `translate(${p.x}px, ${p.y}px) scale(${skala})`
    cincin.style.setProperty('--skala', String(skala))
    if (kena !== b.kena) cincin.classList.toggle('kena', (kena = b.kena))
  }

  /** Panah kecil di sekitar tengah layar: ke mana harus menoleh supaya bagian berikutnya terlihat. */
  const balik = new THREE.Quaternion()
  function gambarPanah() {
    const r = data()
    const s = ruang?.terbang && !pamer && !antar && !latih && r && main && tahap(r, main) === 'cari' ? berikut() : undefined
    if (s) v.copy(s.di).sub(kamera.position).applyQuaternion(balik.copy(kamera.quaternion).invert())
    const tepi = Math.tan((kamera.fov * Math.PI) / 360) * 0.86
    panah.hidden = !s || (v.z < 0 && Math.abs(v.y / v.z) < tepi && Math.abs(v.x / v.z) < tepi * kamera.aspect)
    if (panah.hidden) return
    const sudut = Math.atan2(-v.y, v.x)
    panah.style.transform = `translate(${layar.w / 2 + Math.cos(sudut) * layar.w * 0.21}px, ${layar.h / 2 + Math.sin(sudut) * layar.h * 0.25}px)`
    panah.style.setProperty('--arah', `${sudut}rad`)
  }

  // ---------- Gerakan yang ditahan ----------
  const tombolLanjut = () => document.querySelector<HTMLElement>('[data-lanjut]:not(:disabled)')
  let tahan = { id: '', u: 0, usai: false }
  /** Gerakan yang baru saja dipakai menjawab. Harus dilepas dulu sebelum menjawab soal berikutnya. */
  let bekas: Tangan['isyarat'] = null
  /** Kemajuan langkah yang sedang dikerjakan. Tidak berkurang saat tangannya lepas. */
  let alir = 0
  const menahan = () => !!mulaiTekan && !mulaiTekan.tangan
  /** `jenis:rincian`. Rincian yang berganti memulai hitungannya dari awal. */
  function yangDitahan(): `${Tahan}:${string}` | '' {
    const { isyarat } = tangan
    if (latih) {
      if (latih === 'jeda' || latih.lalu) return ''
      return isyarat === latih.id || (latih.id === 'tahan' && (menahan() || tombol.has('Space'))) ? 'latih:' : ''
    }
    if (isyarat === 'jempol' && tombolLanjut()) return 'lanjut:'
    const r = data()
    if (!main || !r || pamer || antar) return ''
    if (ruang?.terbang) {
      if (isyarat === 'dua' && berikut()) return 'antar:'
      return tertunjuk && tertunjuk !== tiba ? `tuju:${tertunjuk.id}` : ''
    }
    if (isyarat !== bekas) bekas = null
    if (ruang?.kerja?.sibuk?.()) return ''
    const butuh = isyaratTahan(r, main)
    if (butuh && ((isyarat === butuh && !diTombol) || menahan() || tombol.has('Space'))) return `langkah:${main.langkah}`
    const pilihan = diTombol || bekas ? undefined : langkah()?.jawab?.find((j) => j.isyarat === isyarat)
    if (pilihan) return `jawab:${pilihan.aksi}`
    return 'selingan' in r && r.selingan?.isyarat === isyarat ? `selingan:${r.selingan.aksi}` : ''
  }
  function selesaiTahan(jenis: Tahan, rincian: string) {
    if (jenis === 'lanjut') tombolLanjut()?.click()
    else if (jenis === 'antar') antarKe(berikut())
    else if (jenis === 'jawab' || jenis === 'selingan') {
      bekas = tangan.isyarat
      lakukan(rincian)
    } else if (jenis === 'latih') {
      if (dilatih() === 'dua') antarKe(berikut())
      bereskan()
    } else if (jenis === 'langkah') {
      alir = 0
      lakukan(langkah()?.id ?? '')
    } else antarKe(tertunjuk ?? undefined)
  }
  function hitungTahan(dt: number) {
    const apa = yangDitahan()
    const [jenis, rincian] = apa.split(':') as [Tahan, string]
    if (apa !== tahan.id) tahan = { id: apa, u: jenis === 'langkah' ? alir : 0, usai: false }
    if (!apa || tahan.usai) return
    tahan.u = Math.min(1, tahan.u + dt / ((jenis === 'langkah' && langkah()?.lama) || LAMA[jenis]))
    if (jenis === 'langkah') alir = tahan.u
    if (jenis === 'langkah' || jenis === 'latih') ruang?.kerja?.alirkan(tahan.u, latih === 'jeda' ? undefined : (latih ?? undefined))
    if (tahan.u < 1) return
    tahan.usai = true
    selesaiTahan(jenis, rincian)
  }
  /** Seberapa penuh garis di bawah tugasnya. */
  function kemajuan() {
    if (latih === 'jeda') return 1
    if (latih) return latih.lalu ? (ruang?.kerja?.maju?.() ?? 0) : tahan.id === 'latih:' ? tahan.u : 0
    return langkah()?.jenis === 'gerak' ? (ruang?.kerja?.maju?.() ?? 0) : alir
  }

  // ---------- Menggenggam ----------
  /** Gerakan yang memegang benda. Mencubit selalu bisa; langkah atau latihannya boleh meminta yang lain, misalnya mengepal. */
  const penggenggam = () => {
    if (latih) return latih !== 'jeda' && latih.lalu ? latih.id : ''
    const l = langkah()
    return l?.jenis === 'gerak' ? l.isyarat : ''
  }
  let menggenggam = false
  function tekan(p: Titik, dariTangan = false) {
    if (!ruang || pamer || antar) return
    kursor = p
    mulaiTekan = { lalu: p, kapan: performance.now(), jauh: 0, tangan: dariTangan }
    ruang.kerja?.tekan(p)
    if (!dariTangan || !ruang.terbang) return
    sentuh(dicubit(p))
  }
  function lepas(p: Titik) {
    if (!mulaiTekan) return
    const ketuk = mulaiTekan.jauh < 10 && performance.now() - mulaiTekan.kapan < 450
    const { tangan: dariTangan } = mulaiTekan
    mulaiTekan = null
    ruang?.kerja?.lepas(p, ketuk)
    if (ketuk && !dariTangan && ruang?.terbang) sentuh(pilih(p))
  }

  // ---------- Tangan di atas layar ----------
  // Digambar dengan kamera sendiri setelah ruangnya, jadi tidak pernah tertutup benda.
  const meja = new THREE.Scene()
  meja.fog = kabut
  lampu(meja)
  const lensa = new THREE.PerspectiveCamera(20, 1, 1, 30)
  const milikku = buatTangan3d(KUNING)
  const teladan = buatTangan3d('#fffcf4')
  meja.add(milikku.grup, teladan.grup)
  const JAUH = 10
  const satuan = () => (2 * JAUH * Math.tan((lensa.fov * Math.PI) / 360)) / layar.h
  const panas = new THREE.Vector3()
  const kini = { x: 0, y: 0, ada: false }
  let mulaiLatih = 0
  /** Gerakan yang dicontohkan. Tetap terlihat sebentar setelah berhasil ditiru. */
  let dicontohkan = ''
  let ayun: Latih['ayun']
  function taruh(h: Tangan3d, p: Titik, telapak: number, poros: THREE.Vector3) {
    const s = satuan()
    h.grup.scale.setScalar(telapak * s)
    h.grup.position.set((p.x - layar.w / 2) * s, (layar.h / 2 - p.y) * s, -JAUH).sub(v.copy(poros).multiplyScalar(telapak * s).applyEuler(h.grup.rotation))
  }
  function gambarTangan(dt: number) {
    milikku.grup.visible = tangan.ada
    elKursor.hidden = !tangan.ada
    if (!tangan.ada) {
      kini.ada = false
      milikku.lupa()
    } else {
      const ikut = kini.ada ? 1 - Math.exp(-24 * dt) : 1
      kini.x += (tangan.x * layar.w - kini.x) * ikut
      kini.y += (tangan.y * layar.h - kini.y) * ikut
      milikku.bentuk(tangan.titik, ikut)
      // Ujung telunjuk, titik cubitan, atau tengah telapak yang berada tepat di kursor.
      const [a, b] = tangan.isyarat === 'tunjuk' || tangan.isyarat === 'dua' ? [8, 8] : tangan.isyarat === 'cubit' ? [4, 8] : [0, 9]
      panas.lerp(v.addVectors(milikku.kini[a], milikku.kini[b]).multiplyScalar(0.5), kini.ada ? 1 - Math.exp(-14 * dt) : 1)
      kini.ada = true
      taruh(milikku, kini, clamp(Math.min(layar.h * 0.08, layar.w * 0.15), 42, 72), panas)
      elKursor.style.transform = `translate(${kini.x}px, ${kini.y}px)`
      elKursor.style.setProperty('--u', String(tahan.id && !tahan.usai ? tahan.u : 0))
    }
    const bingkai = latih ? contoh.current?.getBoundingClientRect() : undefined
    if (latih && latih !== 'jeda') {
      dicontohkan = latih.id
      ayun = latih.ayun
    }
    const nama = dicontohkan as keyof typeof POSE
    teladan.grup.visible = !!bingkai?.width && nama in POSE
    if (!bingkai || !teladan.grup.visible) return
    mulaiLatih += dt
    // Berulang: dari pose lain, masuk ke gerakannya, bertahan, lalu lepas.
    const w = mulaiLatih % 2.8
    const e = still || latih === 'jeda' ? 1 : THREE.MathUtils.smoothstep(w, 0.15, 0.6) - THREE.MathUtils.smoothstep(w, 2.4, 2.75)
    teladan.bentuk(titikTangan(campurPose(POSE[nama === 'telapak' ? 'kepal' : 'telapak'], POSE[nama], e)))
    teladan.grup.rotation.y = still ? 0 : Math.sin(mulaiLatih * 1.1) * 0.3
    const [min, max] = [new THREE.Vector3(9, 9, 0), new THREE.Vector3(-9, -9, 0)]
    for (const p of teladan.kini) {
      min.min(p)
      max.max(p)
    }
    // Gerakan yang harus digeser atau diputar ikut dicontohkan arahnya.
    const geser = ayun && !still ? bingkai.width * 0.2 * e : 0
    const x = bingkai.left + bingkai.width / 2 + (ayun === 'naik' ? 0 : Math.sin(mulaiLatih * 3.4) * geser)
    const y = bingkai.top + bingkai.height * 0.45 - (ayun === 'putar' ? Math.cos(mulaiLatih * 3.4) * geser * 0.7 : ayun === 'naik' ? Math.sin(mulaiLatih * 3.4) * geser * 0.7 : 0)
    taruh(teladan, { x, y }, Math.min(bingkai.height * 0.36, bingkai.width * 0.44) * (ayun ? 0.78 : 1), min.add(max).multiplyScalar(0.5).setZ(0))
  }
  function gambarMeja(dt: number) {
    gambarTangan(dt)
    if (!milikku.grup.visible && !teladan.grup.visible) return
    lensa.aspect = layar.w / layar.h
    lensa.updateProjectionMatrix()
    aturTepi(clamp(layar.h / 260, 2, 3) * 1.5, layar.h, lensa.fov)
    gl.autoClear = false
    gl.clearDepth()
    gl.render(meja, lensa)
    gl.autoClear = true
  }

  // ---------- Satu bingkai ----------
  const denyut = new Map<THREE.Object3D, number>()
  let peraga: { u: number; jalan: ((u: number) => void)[] } | null = null
  /** Sudah menoleh dan menempuh berapa jauh, untuk latihannya. */
  const jejak = { toleh: 0, tempuh: 0 }
  function putarPandang(x: number, y: number) {
    const lalu = [toleh, dongak]
    toleh += x
    dongak = clamp(dongak + y, -1.25, 1.25)
    jejak.toleh += Math.hypot(toleh - lalu[0], dongak - lalu[1])
  }
  function terbang(dt: number, waktu: number) {
    const t = ruang!.terbang!
    if (pamer) {
      const a = still ? 0.2 : waktu * 0.05 + 0.2
      const jauh = t.awal.length()
      di.set(Math.sin(a) * jauh, jauh * 0.12, Math.cos(a) * jauh)
      return lihat(v.copy(di).negate())
    }
    tertunjuk = null
    if (antar) {
      antar.t = Math.min(1, antar.t + dt / antar.lama)
      const e = antar.t * antar.t * (3 - 2 * antar.t)
      // Melingkari pusat ruang, jadi tidak menembus inti atau kromosomnya.
      di.copy(antar.dari).normalize().applyQuaternion(lurus.identity().slerp(antar.putar, e)).multiplyScalar(THREE.MathUtils.lerp(antar.dari.length(), antar.ke.length(), e))
      lihat(v.subVectors(antar.tuju, di).normalize().lerp(antar.pandang, 1 - e))
      if (antar.t === 1) {
        const { usai } = antar
        antar = null
        laju = 0
        usai?.()
      }
      return
    }
    const a = areaBebas()
    const x = (tombol.has('ArrowRight') || tombol.has('KeyD') ? 1 : 0) - (tombol.has('ArrowLeft') || tombol.has('KeyA') ? 1 : 0)
    const y = (tombol.has('ArrowUp') ? 1 : 0) - (tombol.has('ArrowDown') ? 1 : 0)
    const mundur = tombol.has('KeyS') || (tangan.isyarat === 'kepal' && !diTombol)
    const maju = (tombol.has('Space') || tombol.has('KeyW') ? 1 : 0) - (mundur ? 0.6 : 0)
    if (tangan.isyarat !== 'tunjuk') diam = false
    // Saat latihan, menunjuk hanya mengemudi selama gerakan itu yang dilatih. Kalau tidak, kameranya hanyut ke tempat kosong.
    const tunjuk = tangan.isyarat === 'tunjuk' && !diTombol && (!latih || dilatih() === 'tunjuk') && kursor
    // Tanda tanya di dekat ujung jari menahan arahnya, supaya mudah dibidik.
    tertunjuk = tunjuk && !latih ? pilih(tunjuk, 84, true) : null
    const k = tertunjuk || (tunjuk && diam) ? { x: 0, y: 0, maju: 0 } : tunjuk ? kemudi(clamp((tunjuk.x - a.x) / (a.w / 2), -1, 1), clamp((a.y - tunjuk.y) / (a.h / 2), -1, 1)) : { x: x * 0.7, y: y * 0.7, maju }
    putarPandang(-k.x * (tunjuk ? 1.1 : 1.5) * dt, k.y * (tunjuk ? 0.8 : 1.2) * dt)
    laju = damp(laju, k.maju * t.laju * (tunjuk ? 0.55 : 1), 4, dt)
    di.addScaledVector(hadap(), laju * dt)
    jejak.tempuh += Math.max(0, laju * dt)
    if ((dilatih() === 'toleh' && jejak.toleh > 0.22) || (dilatih() === 'maju' && jejak.tempuh > 2.5)) bereskan()
    t.batas(di)
    if (tiba && !terjangkau(tiba)) tiba = null
    if (tiba) ikuti(tiba, dt)
    const keluar = v.copy(di).normalize()
    const lurusKeluar = hadap().dot(keluar)
    if (laju > 0.5 && di.length() > t.luar - 0.5 && lurusKeluar > 0.2) pulang = true
    if (pulang) {
      // Berputar lewat samping, karena arah yang tepat berlawanan tidak punya jalan terpendek.
      const tuju = new THREE.Vector3(-keluar.z, 0, keluar.x).multiplyScalar(0.8 * Math.max(0, lurusKeluar)).sub(keluar)
      if (still) lihat(tuju.copy(di).negate())
      else lihat(v.copy(arah).lerp(tuju, Math.min(1, dt * 2.6)))
      pulang = !still && hadap().dot(tuju.copy(di).normalize()) > -0.92
    }
    if (di.length() > t.luar) di.setLength(t.luar)
  }

  let waktu = 0
  let lama = 0
  let bingkai = 0
  let mutu = 1.5
  const lambat = { n: 0, ms: 0 }
  function putar(kini: number) {
    bingkai = requestAnimationFrame(putar)
    const ms = kini - lama
    lama = kini
    if (!ruang) return
    const dt = Math.min(ms / 1000, 0.05)
    waktu += dt
    // Laptop sekolah umumnya memakai grafis terintegrasi: turunkan ketajaman sebelum tersendat.
    if (ms < 250 && mutu > 0.75) {
      lambat.ms += ms
      if (++lambat.n === 45) {
        if (lambat.ms / 45 > 26) {
          mutu = mutu > 1 ? 1 : 0.75
          ukur()
        }
        lambat.n = lambat.ms = 0
      }
    }
    hitungTahan(dt)
    if (tombol.has('Space') && !latih && langkah()?.jenis === 'gerak') ruang.kerja?.dorong?.(dt)
    if (ruang.terbang) terbang(dt, waktu)
    const sasarCondong = kursor && !mulaiTekan && !still && !pamer && ruang.terbang ? { x: -(kursor.x / layar.w - 0.5) * 0.14, y: -(kursor.y / layar.h - 0.5) * 0.1 } : { x: 0, y: 0 }
    condong.x = damp(condong.x, sasarCondong.x, 4, dt)
    condong.y = damp(condong.y, sasarCondong.y, 4, dt)
    aturKamera(dt)
    ruang.detak(still ? 0 : dt, still ? 0 : waktu, dt)
    for (const [b, t] of denyut) {
      const u = Math.min(1, t + dt / 0.5)
      b.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.16)
      if (u < 1) denyut.set(b, u)
      else denyut.delete(b)
    }
    if (peraga) {
      peraga.u = Math.min(1, peraga.u + dt / 1.8)
      for (const j of peraga.jalan) j(peraga.u)
      if (peraga.u === 1) peraga = null
    }
    if (ruang.terbang) {
      dekat = pamer || antar || diTombol ? null : tangan.ada ? dicubit(kursor) : (pilih(kursor) ?? tiba)
      label.label = pamer || antar ? [] : labelTerbang(ruang.terbang.sasaran)
    } else label.label = ruang.label
    kanvas.dataset.dekat = dekat ? 'ya' : ''
    kanvas.dataset.sibuk = ruang.kerja?.sibuk?.() ? 'ya' : ''
    aturTepi(clamp(Math.min(layar.w, layar.h) / 260, 1.6, 3), layar.h, kamera.fov)
    gl.render(adegan, kamera)
    gambarMeja(dt)
    tempel(kamera, layar.w, layar.h)
    gambarCincin()
    gambarPanah()
    const bilah = garis.current
    if (bilah) bilah.style.transform = `scaleX(${kemajuan()})`
  }

  function ukur() {
    layar = { w: Math.max(1, kanvas.clientWidth), h: Math.max(1, kanvas.clientHeight) }
    gl.setPixelRatio(Math.min(devicePixelRatio, mutu))
    gl.setSize(layar.w, layar.h, false)
  }
  const pengukur = new ResizeObserver(ukur)
  pengukur.observe(kanvas)
  ukur()
  bingkai = requestAnimationFrame(putar)

  let latar = '--bg'
  function warnai() {
    if (!ruang) return
    const [near, far] = ruang.kabut
    kabut.color.set(getComputedStyle(document.documentElement).getPropertyValue(latar).trim() || '#c6e6d0')
    Object.assign(kabut, { near, far })
    aturKabut(kabut.color, near, far)
  }
  const buang = (r: Ruang) => {
    adegan.remove(r.grup)
    r.grup.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
  }

  /** Menyelesaikan satu langkah tanpa menahan atau menyeret. */
  function lakukanSatu(aksi = '') {
    if (dilatih() === 'tahan') return bereskan()
    const r = data()
    if (r && main && !latih && isyaratTahan(r, main)) {
      alir = 0
      lakukan(langkah()!.id)
    } else ruang?.kerja?.bantu(aksi)
  }

  return {
    warnai,
    /** `untuk`: ruang yang latihannya sedang dibuka. `sebagaiPamer`: hanya latar layar pembuka, kameranya mengitari ruang sendiri. */
    async masuk(baru: string, m: Main, untuk = baru, sebagaiPamer = false) {
      const r = buatRuang(baru, alat, untuk)
      latar = RUANG.find((x) => x.id === untuk)!.latar
      const lamaRuang = ruang
      ruang = null
      if (lamaRuang) buang(lamaRuang)
      adegan.add(r.grup)
      id = baru
      main = m
      pamer = sebagaiPamer
      antar = mulaiTekan = dekat = tiba = tertunjuk = latih = peraga = null
      diam = false
      alir = 0
      denyut.clear()
      tombol.clear()
      pulang = false
      laju = 0
      tengah.s = 0
      if (r.terbang) {
        di.copy(r.terbang.awal)
        lihat(v.copy(di).negate())
      }
      await gl.compileAsync(adegan, kamera)
      ruang = r
      warnai()
      r.terapkan(m)
      bekas = tangan.isyarat
    },
    terapkan(m: Main) {
      const diperiksa = m.pesan !== main?.pesan && m.pesan?.nada !== 'keliru' && ruang?.terbang ? dekat : null
      const lalu = langkah()
      main = m
      // Langkah yang diulang boleh ditahan terus. Langkah baru harus ditekan lagi, supaya penjelasannya sempat dibaca.
      if (langkah() !== lalu) {
        mulaiTekan = null
        if (ruang?.kerja) tombol.delete('Space')
        bekas = tangan.isyarat
      }
      if (diperiksa) {
        if (diperiksa.benda && !still) denyut.set(diperiksa.benda, 0)
        const jalan = ruang!.terbang!.sasaran.flatMap((s) => (s.id === diperiksa.id && s.peraga ? [s.peraga] : []))
        peraga = { u: still ? 1 : 0, jalan }
      }
      ruang?.terapkan(m)
    },
    /** Gerakan yang harus dibuktikan siswa sekarang. Null berarti misinya berjalan. */
    latih(baru: Latih | null) {
      const misiMulai = latih !== null && baru === null && !tiba
      latih = baru
      mulaiLatih = jejak.toleh = jejak.tempuh = 0
      tahan = { id: '', u: 0, usai: false }
      if (baru) ruang?.kerja?.alirkan(0, baru)
      // Tangan yang kebetulan sudah terbuka saat misinya mulai bukan jawaban.
      else bekas = tangan.isyarat
      // Setelah menoleh dan maju, bisa jadi tidak ada tanda tanya yang terlihat.
      if ((baru?.id === 'dekat' || misiMulai) && ruang?.terbang) terbangKe(ruang.terbang.awal, v.set(0, 0, 0), 1.1)
    },
    /** Tangan terbaru dari kamera. `p`: letaknya di layar. `padaTombol`: kursornya sedang di atas tombol. */
    tangan(t: Tangan, p: Titik, padaTombol: boolean) {
      tangan = t
      diTombol = padaTombol
      const pegang = t.ada && !!t.isyarat && (t.isyarat === 'cubit' || t.isyarat === penggenggam())
      if (pegang && !menggenggam && !padaTombol) tekan(p, true)
      else if (!pegang && menggenggam && mulaiTekan?.tangan) lepas(p)
      menggenggam = pegang
    },
    aturBebas(b: Bebas) {
      bebas = b
    },
    arahkan(p: Titik | null) {
      kursor = p
      if (!p) return
      ruang?.kerja?.gerak(p)
      if (!mulaiTekan) return
      const [x, y] = [p.x - mulaiTekan.lalu.x, p.y - mulaiTekan.lalu.y]
      mulaiTekan.lalu = p
      mulaiTekan.jauh += Math.hypot(x, y)
      if (!ruang?.terbang || antar || mulaiTekan.jauh < 8) return
      // Ruangnya ikut terseret, seperti menggeser peta.
      pulang = false
      const s = ((kamera.fov * Math.PI) / 180 / layar.h) * 1.7
      putarPandang(x * s, y * s)
    },
    /** Mouse dan sentuhan menunggu dilepas, karena bisa jadi sedang menggeser. Tangan yang menggenggam langsung berlaku. */
    tekan: (p: Titik) => tekan(p),
    lepas,
    /** Roda mouse: maju dan mundur. */
    roda(n: number) {
      if (!ruang?.terbang || pamer || antar) return
      laju = clamp(laju - n * 0.05, -ruang.terbang.laju, ruang.terbang.laju * 1.3)
    },
    /** Tombol keyboard. Mengembalikan benar bila tombolnya dipakai. */
    kunci(kode: string, turun: boolean) {
      if (!turun) return tombol.delete(kode)
      if (!ruang || pamer) return false
      if (ruang.kerja) {
        if (kode === 'Enter') lakukanSatu()
        else if (kode === 'Space') tombol.add(kode)
        return kode === 'Enter' || kode === 'Space'
      }
      if (kode === 'Enter' || kode === 'KeyN') {
        if (antar) return true
        const r = data()
        const sudah = !!tiba && !!r && !!main && tahap(r, main) === 'cari' && main.temuan.includes(tiba.id)
        sentuh(kode === 'KeyN' || !tiba || sudah ? (berikut() ?? null) : tiba)
        return true
      }
      if (!/^(Arrow(Up|Down|Left|Right)|Space|Key[WASD])$/.test(kode)) return false
      tombol.add(kode)
      kursor = null
      return true
    },
    lupakanTombol: () => tombol.clear(),
    /** Mengantar siswa ke bagian yang dicari, atau mengerjakan satu langkah di ruang kerja. */
    bantu(aksi: string) {
      if (ruang?.kerja) lakukanSatu(aksi)
      else antarKe(terdekat(ruang?.terbang?.sasaran.filter((s) => s.id === aksi) ?? []))
    },
    /** Jawaban lewat tombol. Menunggu peragaannya selesai, sama seperti jawaban lewat tangan. */
    jawab: (aksi: string) => !ruang?.kerja?.sibuk?.() && lakukan(aksi),
    antarBerikut: () => !antar && antarKe(berikut()),
    /** Terbang menembus pintu ruang, kalau ada. */
    keluar: () =>
      new Promise<void>((usai) => {
        const pintu = ruang?.terbang?.pintu
        if (!pintu || still) return usai()
        terbangKe(pintu.clone().setLength(pintu.length() + 9), pintu, 1.3, () => terbangKe(pintu.clone().multiplyScalar(0.9), v.set(0, 0, 0), 0.9, usai))
      }),
    tutup() {
      cancelAnimationFrame(bingkai)
      pengukur.disconnect()
      if (ruang) buang(ruang)
      milikku.grup.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
      teladan.grup.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
      gl.dispose()
    },
  }
}
export type Dunia = ReturnType<typeof bukaDunia>
