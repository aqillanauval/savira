import * as THREE from 'three'
import { buatKromosom, buatMagnet, buatMolekul, type Benda } from './benda.ts'
import { buatLogo } from './logo.ts'
import { aturTepi, lampu } from './tinta.ts'
import { buatVira, type NamaPose, type Vira } from './vira.ts'

type Arah = { x: number; y: number }
export type Isi = {
  grup: THREE.Object3D
  /** Bidang yang selalu muat di kanvas: lebar, tinggi, dan titik tengahnya. */
  kotak: [lebar: number, tinggi: number, tengah: number]
  awal: [x: number, y: number]
  detak: (dt: number, waktu: number, hidup: number, arah: Arah) => void
  vira?: Vira
  /** Kena sinar kursor. `tekan` benar saat diklik. */
  kena?: (sinar: THREE.Raycaster, tekan: boolean) => void
  /** Model pelajaran: tidak berayun, dan tetap di posisi terakhir setelah diputar. */
  tetap?: boolean
  /** Dipanggil setelah tiap gambar, untuk menempelkan label. Ukuran dalam piksel CSS. */
  usai?: (kamera: THREE.Camera, lebar: number, tinggi: number) => void
}

const benda = (b: Benda, kotak: Isi['kotak'], awal: Isi['awal']): Isi => ({ grup: b.grup, kotak, awal, detak: (dt, waktu, hidup) => b.detak(dt, waktu, hidup) })

/** Huruf SAVIRA; dengan `penumpang`, Vira berdiri di atasnya. */
function logo(penumpang: boolean): Isi {
  const l = buatLogo()
  const grup = new THREE.Group()
  grup.add(l.grup)
  const vira = penumpang ? buatVira('sorak') : undefined
  if (vira) {
    vira.grup.scale.setScalar(0.42)
    vira.grup.position.set(0.98, 2.02, 0)
    grup.add(vira.grup)
  }
  let di = -1
  let antre = 0
  return {
    grup,
    vira,
    kotak: penumpang ? [3.85, 3.4, 1.5] : [3.7, 2, 0.82],
    awal: [0.06, -0.16],
    kena(sinar, tekan) {
      const i = l.grup.children.findIndex((h) => sinar.intersectObject(h).length > 0)
      if (i >= 0 && (tekan || i !== di)) l.senggol(i, i % 2 ? 1 : -1)
      if (tekan && i < 0) vira?.sapa()
      di = i
    },
    detak(dt, waktu, _hidup, arah) {
      // Satu per satu melompat saat pertama terlihat.
      if (antre < 6 && waktu > 0.2 + antre * 0.09) l.senggol(antre, antre++ % 2 ? 1 : -1)
      l.detak(dt)
      l.grup.rotation.set(-arah.y * 0.08, arah.x * 0.22, 0)
      vira?.detak(dt, waktu, arah)
    },
  }
}

const ISI = {
  kromosom: () => benda(buatKromosom(), [3.3, 2.6, 0], [0, 0]),
  magnet: () => benda(buatMagnet(), [4.4, 4.3, 0.1], [0.3, -0.5]),
  molekul: () => benda(buatMolekul(), [3.7, 3.7, 0.05], [0.18, -0.75]),
  vira: (): Isi => {
    const vira = buatVira()
    return { grup: vira.grup, vira, kotak: [4.3, 4.7, -0.35], awal: [0, 0], kena: (_, tekan) => tekan && vira.sapa(), detak: (dt, waktu, _hidup, arah) => vira.detak(dt, waktu, arah) }
  },
  logo: () => logo(false),
  penutup: () => logo(true),
}
export type NamaIsi = keyof typeof ISI

const FOV = 24
const { clamp, damp } = THREE.MathUtils
const semua = new Set<{ tampak: boolean; kotor: boolean; gambar: (dt: number) => void }>()
let pelukis: THREE.WebGLRenderer | undefined
let penunjuk: Arah | null = null
let bingkai = 0
let lama = 0
let halus = true // turun bila komputernya kewalahan
const lambat = { n: 0, ms: 0 }

function putar(kini: number) {
  const ms = kini - lama
  lama = kini
  bingkai = 0
  let jalan = 0
  for (const t of semua) if (t.tampak && t.kotor) t.gambar(Math.min(ms / 1000, 0.05))
  for (const t of semua) if (t.tampak && t.kotor) jalan++
  if (jalan && ms < 250) {
    lambat.ms += ms
    if (++lambat.n === 45) {
      if (lambat.ms / 45 > 26) halus = false
      lambat.n = lambat.ms = 0
    }
  }
  if (jalan) bingkai = requestAnimationFrame(putar)
}
const mulai = () => {
  if (bingkai) return
  lama = performance.now()
  bingkai = requestAnimationFrame(putar)
}

function ambilPelukis() {
  if (pelukis) return pelukis
  pelukis = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  pelukis.toneMapping = THREE.NoToneMapping
  window.addEventListener('pointermove', (e) => (penunjuk = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null), { passive: true })
  return pelukis
}

const persediaan: Partial<Record<NamaIsi, Isi>> = {}
/**
 * Membuat dan menggambar tiap model sekali selagi pengunjung masih di pembuka.
 * GPU baru menyusun shader saat gambar pertama; tanpa ini jedanya jatuh di tengah gulir.
 */
export async function siapkan() {
  const gl = ambilPelukis()
  const kamera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  kamera.position.z = 12
  for (const nama of ['vira', 'magnet', 'molekul', 'kromosom', 'penutup'] as const) {
    await new Promise((r) => setTimeout(r, 150))
    const isi = ISI[nama]()
    const adegan = new THREE.Scene()
    lampu(adegan)
    adegan.add(isi.grup)
    await gl.compileAsync(adegan, kamera)
    gl.render(adegan, kamera)
    persediaan[nama] = isi
  }
}

/**
 * Menyalakan satu kanvas kecil. Semua kanvas dilukis oleh satu konteks WebGL yang sama,
 * dan hanya yang sedang terlihat di layar yang digambar.
 */
export async function pasang(kanvas: HTMLCanvasElement, nama: NamaIsi | Isi, still: boolean) {
  const gl = ambilPelukis()
  const isi = typeof nama === 'object' ? nama : (persediaan[nama] ?? ISI[nama]())
  if (typeof nama === 'string') delete persediaan[nama]
  const adegan = new THREE.Scene()
  lampu(adegan)
  adegan.add(isi.grup)
  const kamera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60)
  const sinar = new THREE.Raycaster()
  const lukis = kanvas.getContext('2d')!
  const s = { x: 0, y: 0, vx: 0, vy: 0, seret: false, hidup: 0, sampai: 0, kenaLama: '' }
  let waktu = 0
  let sasaran: Element | null = null

  const ukur = () => {
    const rapat = Math.min(devicePixelRatio, halus ? (kanvas.clientWidth > 420 ? 1.5 : 2) : 1)
    const w = Math.max(1, Math.round(kanvas.clientWidth * rapat))
    const h = Math.max(1, Math.round(kanvas.clientHeight * rapat))
    if (kanvas.width !== w) kanvas.width = w
    if (kanvas.height !== h) kanvas.height = h
    return { w, h, rapat }
  }
  /** Titik layar ke koordinat kanvas, -1 sampai 1. */
  const keKanvas = (p: Arah) => {
    const r = kanvas.getBoundingClientRect()
    return new THREE.Vector2(((p.x - r.left) / r.width) * 2 - 1, 1 - ((p.y - r.top) / r.height) * 2)
  }
  const kena = (p: Arah, tekan: boolean) => {
    sinar.setFromCamera(keKanvas(p), kamera)
    isi.kena?.(sinar, tekan)
  }

  function gambar(dt: number) {
    const { w, h, rapat } = ukur()
    if (!still) waktu += dt
    const [lebar, tinggi, tengah] = isi.kotak
    kamera.aspect = w / h
    kamera.position.set(0, tengah, Math.max(tinggi, lebar / kamera.aspect) / 2 / Math.tan((FOV * Math.PI) / 360))
    kamera.updateProjectionMatrix()

    if (!s.seret) {
      s.vy *= 0.94
      s.vx *= 0.9
      s.y += s.vy
      s.x = isi.tetap ? clamp(s.x + s.vx, -0.9, 0.9) : damp(s.x + s.vx, 0, 1.5, dt)
    }
    s.hidup = damp(s.hidup, s.seret || performance.now() < s.sampai ? 1 : 0, 6, dt)
    let arah: Arah = { x: Math.sin(waktu * 0.6) * 0.35, y: 0.05 }
    const r = kanvas.getBoundingClientRect()
    const t = sasaran?.getBoundingClientRect()
    const ke = t ? { x: t.left + t.width / 2, y: t.top + t.height / 2 } : penunjuk
    if (ke) arah = { x: clamp((ke.x - r.left - r.width / 2) / (innerWidth * 0.3), -1, 1), y: clamp((r.top + r.height * 0.4 - ke.y) / (innerHeight * 0.4), -1, 1) }
    if (penunjuk && isi.kena && nama !== 'vira') {
      const di = `${penunjuk.x},${penunjuk.y}`
      if (di !== s.kenaLama && penunjuk.x > r.left && penunjuk.x < r.right && penunjuk.y > r.top && penunjuk.y < r.bottom) kena(penunjuk, false)
      s.kenaLama = di
    }
    if (still) isi.vira?.diam()
    if (!still || !isi.vira) isi.detak(still ? 0 : dt, waktu, still ? 0 : s.hidup, arah)
    const ayun = isi.vira || isi.tetap || still ? 0 : Math.sin(waktu * 0.5) * 0.18
    isi.grup.rotation.set(isi.awal[0] + s.x, isi.awal[1] + s.y + ayun, 0)

    aturTepi(clamp(Math.min(w, h) / 105, 1.3 * rapat, 3 * rapat), h, FOV)
    const kini = gl.getSize(new THREE.Vector2())
    if (kini.x < w || kini.y < h) gl.setSize(Math.max(kini.x, w), Math.max(kini.y, h), false)
    gl.setViewport(0, 0, w, h)
    gl.setScissor(0, 0, w, h)
    gl.setScissorTest(true)
    gl.clear()
    gl.render(adegan, kamera)
    lukis.clearRect(0, 0, w, h)
    lukis.drawImage(gl.domElement, 0, gl.domElement.height - h, w, h, 0, 0, w, h)
    isi.usai?.(kamera, w / rapat, h / rapat)
    if (still) tampilan.kotor = s.seret || Math.abs(s.vy) > 0.0005
  }
  const tampilan = { tampak: false, kotor: true, gambar }
  const segar = () => {
    tampilan.kotor = true
    if (tampilan.tampak) mulai()
  }

  const batal = new AbortController()
  const dengar = <K extends keyof HTMLElementEventMap>(el: HTMLElement, jenis: K, f: (e: HTMLElementEventMap[K]) => void) => el.addEventListener(jenis, f, { signal: batal.signal })
  const wilayah = kanvas.closest<HTMLElement>('.pintu') ?? kanvas
  dengar(wilayah, 'pointerenter', () => (s.sampai = Infinity))
  dengar(wilayah, 'pointerleave', (e) => (s.sampai = e.pointerType === 'mouse' ? 0 : performance.now() + 1600))
  dengar(kanvas, 'pointerdown', (e) => {
    if (isi.kena) return kena({ x: e.clientX, y: e.clientY }, true)
    s.seret = true
    kanvas.setPointerCapture(e.pointerId)
    segar()
  })
  dengar(kanvas, 'pointermove', (e) => {
    if (!s.seret) return
    s.vy = e.movementX * 0.009
    s.vx = e.movementY * 0.006
    s.y += s.vy
    s.x = clamp(s.x + s.vx, -0.9, 0.9)
    segar()
  })
  for (const jenis of ['pointerup', 'pointercancel'] as const) dengar(kanvas, jenis, () => (s.seret = false))

  await gl.compileAsync(adegan, kamera)
  const io = new IntersectionObserver(([e]) => {
    tampilan.tampak = e.isIntersecting
    if (tampilan.tampak) mulai()
  })
  const ro = new ResizeObserver(segar)
  io.observe(kanvas)
  ro.observe(kanvas)
  semua.add(tampilan)
  gambar(0)

  return {
    pose(p: NamaPose) {
      if (!isi.vira || isi.vira.pose === p) return
      isi.vira.pose = p
      if (p === 'sorak') isi.vira.sapa()
      segar()
    },
    segar,
    /** Memutar lewat tombol panah; tanpa angka berarti kembali menghadap depan. */
    putar(x?: number, y = 0) {
      s.vx = s.vy = 0
      s.y = x === undefined ? 0 : s.y + x
      s.x = x === undefined ? 0 : clamp(s.x + y, -0.9, 0.9)
      segar()
    },
    /** Vira melihat ke elemen ini; null berarti kembali mengikuti kursor. */
    lihat(el: Element | null) {
      sasaran = el
    },
    lepas() {
      io.disconnect()
      ro.disconnect()
      batal.abort()
      semua.delete(tampilan)
      adegan.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose())
    },
  }
}
