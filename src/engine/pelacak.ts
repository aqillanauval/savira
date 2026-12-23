import type { HandLandmarker } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import { buatOneEuro, buatPenetap, keLayar, kenali, rasioCubit, type Isyarat, type Titik } from './tangan.ts'

// shortcut: modelnya diambil dari server Google saat kamera dinyalakan; simpan di server sendiri sebelum rilis.
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
/** Tangan yang hilang sebentar tidak langsung melepas genggaman. */
const TOLERANSI_HILANG = 300
const RUAS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]]

/** `x` dan `y` dalam pecahan layar, 0 sampai 1. `titik`: bentuk tangannya, seperti di cermin dan dengan panjang telapak 1. */
export type Tangan = { ada: boolean; x: number; y: number; isyarat: Isyarat | null; titik: Titik[] }
export const TANPA_TANGAN: Tangan = { ada: false, x: 0.5, y: 0.5, isyarat: null, titik: [] }
export type StatusKamera = 'izin' | 'muat' | 'terlihat' | 'hilang' | 'gelap' | 'ditolak' | 'kosong' | 'gagal'

let model: Promise<HandLandmarker> | undefined
async function muatModel() {
  const { HandLandmarker } = await import('@mediapipe/tasks-vision')
  const buat = (delegate: 'GPU' | 'CPU') => HandLandmarker.createFromOptions({ wasmLoaderPath, wasmBinaryPath }, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numHands: 1 })
  return buat('GPU').catch(() => buat('CPU'))
}

/**
 * Menyalakan kamera dan melacak satu tangan. Videonya hanya digambar ke `kanvas` di peranti ini.
 * Mengembalikan cara mematikannya; bila gagal, `onStatus` sudah dipanggil dan hasilnya null.
 */
export async function nyalakanTangan(kanvas: HTMLCanvasElement, onTangan: (t: Tangan) => void, onStatus: (s: StatusKamera) => void) {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  let aliran: MediaStream | undefined
  let hidup = true
  const matikan = () => {
    hidup = false
    aliran?.getTracks().forEach((t) => t.stop())
  }
  try {
    onStatus('izin')
    // Di alamat tanpa HTTPS, mediaDevices tidak ada sama sekali.
    if (!navigator.mediaDevices) throw new DOMException('', 'NotFoundError')
    aliran = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } })
    video.srcObject = aliran
    await video.play()
    onStatus('muat')
    model ??= muatModel()
    lacak(await model)
    return matikan
  } catch (e) {
    matikan()
    model = undefined
    const nama = e instanceof Error ? e.name : ''
    onStatus(nama === 'NotAllowedError' ? 'ditolak' : nama === 'NotFoundError' ? 'kosong' : 'gagal')
    return null
  }

  function lacak(m: HandLandmarker) {
    const pena = kanvas.getContext('2d', { willReadFrequently: true })!
    const [fx, fy] = [buatOneEuro(1.4, 0.012), buatOneEuro(1.4, 0.012)]
    let tetapkan = buatPenetap()
    let kini = TANPA_TANGAN
    let status: StatusKamera | undefined
    let terakhirAda = 0
    let videoLalu = -1
    let n = 0
    let terang = 255
    const lapor = (s: StatusKamera) => s !== status && onStatus((status = s))
    const langkah = () => {
      if (!hidup) return
      requestAnimationFrame(langkah)
      if (document.hidden || video.currentTime === videoLalu) return
      videoLalu = video.currentTime
      const t0 = performance.now()
      const hasil = m.detectForVideo(video, t0)
      const tangan = hasil.landmarks[0] as Titik[] | undefined
      gambar(tangan)
      if (n++ % 30 === 0) terang = ukurTerang()
      if (!tangan) {
        if (t0 - terakhirAda < TOLERANSI_HILANG) return
        if (kini.ada) {
          tetapkan = buatPenetap()
          onTangan((kini = { ...kini, ada: false, isyarat: null }))
        }
        return lapor(terang < 60 ? 'gelap' : 'hilang')
      }
      terakhirAda = t0
      const ruang = hasil.worldLandmarks[0] as Required<Titik>[]
      const isyarat = tetapkan(kenali(ruang, rasioCubit(tangan, video.videoWidth / video.videoHeight), kini.isyarat), t0)
      // Pangkal telunjuk hampir diam saat jari menekuk, jadi kursornya tidak melompat ketika gerakannya berganti.
      const p = keLayar(tangan[5], 1000, 1000, 0.7, 0.56)
      const besar = Math.hypot(ruang[9].x - ruang[0].x, ruang[9].y - ruang[0].y, ruang[9].z - ruang[0].z) || 1
      onTangan((kini = { ada: true, x: fx(p.x, t0) / 1000, y: fy(p.y, t0) / 1000, isyarat, titik: ruang.map(({ x, y, z }) => ({ x: (ruang[0].x - x) / besar, y: (y - ruang[0].y) / besar, z: (z - ruang[0].z) / besar })) }))
      lapor('terlihat')
    }
    const gambar = (t?: Titik[]) => {
      const { width: w, height: h } = kanvas
      pena.setTransform(-1, 0, 0, 1, w, 0)
      pena.drawImage(video, 0, 0, w, h)
      if (!t) return
      pena.lineWidth = 3
      pena.strokeStyle = kini.isyarat ? '#fec633' : '#7cc9f7'
      for (const r of RUAS) {
        pena.beginPath()
        for (const i of r) pena.lineTo(t[i].x * w, t[i].y * h)
        pena.stroke()
      }
    }
    const ukurTerang = () => {
      const d = pena.getImageData(0, 0, kanvas.width, kanvas.height).data
      let s = 0
      for (let i = 0; i < d.length; i += 64) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
      return s / (d.length / 64)
    }
    langkah()
  }
}
