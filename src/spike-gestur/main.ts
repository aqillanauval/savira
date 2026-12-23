// PERCOBAAN SEKALI PAKAI (Fase 0). Pertanyaannya: apakah cubit-geser cukup andal
// dan cukup cepat di laptop kelas menengah? Kode ini tidak dipakai di produk;
// yang dibawa ke Fase 4 hanya src/engine/tangan.ts dan angka hasilnya.
import '../design/tokens.css'
import './spike.css'
import type { HandLandmarker } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import { buatOneEuro, cubitBerikut, keLayar, rasioCubit, type Titik } from '../engine/tangan.ts'

// shortcut: model diambil dari CDN Google saat kamera dinyalakan; di Fase 4 di-host sendiri.
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
const TOLERANSI_HILANG = 300

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const panggung = $('panggung')
const ekuator = $('ekuator')
const kursor = $('kursor')
const video = $<HTMLVideoElement>('video')
const kanvas = $<HTMLCanvasElement>('kerangka')
const pena = kanvas.getContext('2d')!

type Sumber = 'mouse' | 'tangan'
const kosong = () => ({ cubit: 0, kena: 0, meleset: 0, sampai: 0, hilang: 0 })
let hitung = { mouse: kosong(), tangan: kosong() }
let kromosom: HTMLElement[] = []
let dipegang: { el: HTMLElement; dx: number; dy: number } | null = null
let infer: number[] = []
let selang: number[] = []
let cahaya = 0
let rasio = 0
let delegasi = ''

function mulaiUlang() {
  kromosom.forEach((k) => k.remove())
  kromosom = [0.14, 0.26, 0.74, 0.86].map((x, i) => {
    const el = document.createElement('div')
    el.className = `kromosom ${i % 2 ? 'ayah' : 'ibu'}`
    el.innerHTML = '<i></i><i></i>'
    panggung.append(el)
    letakkan(el, x * panggung.clientWidth, (0.3 + (i % 2) * 0.35) * panggung.clientHeight)
    return el
  })
  dipegang = null
  hitung = { mouse: kosong(), tangan: kosong() }
  infer = []
  selang = []
  tampilkan()
}

function letakkan(el: HTMLElement, x: number, y: number) {
  el.dataset.x = String(x)
  el.dataset.y = String(y)
  el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
}
const pusat = (el: HTMLElement) => ({ x: Number(el.dataset.x), y: Number(el.dataset.y) })

/** Terdekat dalam 90 px: area genggam sengaja lebih besar dari gambarnya. */
function terdekat(x: number, y: number) {
  let hasil: HTMLElement | null = null
  let min = 90
  for (const el of kromosom) {
    const p = pusat(el)
    const d = Math.hypot(p.x - x, p.y - y)
    if (d < min) {
      min = d
      hasil = el
    }
  }
  return hasil
}

// Satu jalur untuk mouse dan tangan, sama seperti InputManager nanti.
function genggam(x: number, y: number, s: Sumber) {
  hitung[s].cubit++
  const el = terdekat(x, y)
  if (!el) hitung[s].meleset++
  else {
    hitung[s].kena++
    const p = pusat(el)
    dipegang = { el, dx: p.x - x, dy: p.y - y }
    el.classList.add('dipegang')
  }
}
function geser(x: number, y: number) {
  const dekat = terdekat(x, y)
  kromosom.forEach((k) => k.classList.toggle('dekat', !dipegang && k === dekat))
  if (dipegang) letakkan(dipegang.el, x + dipegang.dx, y + dipegang.dy)
}
function lepas(s: Sumber) {
  if (!dipegang) return
  const { el } = dipegang
  const p = pusat(el)
  const tengah = panggung.clientWidth / 2
  el.classList.remove('dipegang')
  if (Math.abs(p.x - tengah) < 70) {
    letakkan(el, tengah, p.y)
    if (!el.classList.contains('sampai')) hitung[s].sampai++
    el.classList.add('sampai')
  } else el.classList.remove('sampai')
  dipegang = null
  ekuator.classList.toggle('penuh', kromosom.every((k) => k.classList.contains('sampai')))
}

const lokal = (e: PointerEvent) => {
  const r = panggung.getBoundingClientRect()
  return [e.clientX - r.left, e.clientY - r.top] as const
}
panggung.addEventListener('pointerdown', (e) => {
  panggung.setPointerCapture(e.pointerId)
  genggam(...lokal(e), 'mouse')
})
panggung.addEventListener('pointermove', (e) => geser(...lokal(e)))
panggung.addEventListener('pointerup', () => lepas('mouse'))

const persentil = (a: number[], p: number) => [...a].sort((x, y) => x - y)[Math.floor(a.length * p)] ?? 0
function ringkasan() {
  const t = hitung.tangan
  const rata = selang.reduce((a, b) => a + b, 0) / (selang.length || 1)
  return {
    'Deteksi per detik': selang.length ? (1000 / rata).toFixed(1) : '-',
    'Waktu deteksi (tengah / lambat)': infer.length ? `${persentil(infer, 0.5).toFixed(0)} / ${persentil(infer, 0.95).toFixed(0)} ms` : '-',
    'Cubit kena / meleset': `${t.kena} / ${t.meleset}`,
    'Sampai ekuator': `${t.sampai} dengan tangan, ${hitung.mouse.sampai} dengan mouse`,
    'Terlepas karena tangan hilang': String(t.hilang),
    'Rasio cubit': rasio ? rasio.toFixed(2) : '-',
    'Cahaya (0-255)': cahaya ? cahaya.toFixed(0) : '-',
    'Mesin': delegasi || '-',
  }
}
function tampilkan() {
  $('angka').innerHTML = Object.entries(ringkasan())
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('')
}
setInterval(tampilkan, 400)

const status = (t: string) => ($('status').textContent = t)

async function muatModel() {
  const { HandLandmarker } = await import('@mediapipe/tasks-vision')
  const buat = (delegate: 'GPU' | 'CPU') =>
    HandLandmarker.createFromOptions(
      { wasmLoaderPath, wasmBinaryPath },
      { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numHands: 1 },
    )
  try {
    delegasi = 'GPU'
    return await buat('GPU')
  } catch {
    delegasi = 'CPU'
    return buat('CPU')
  }
}

let model: HandLandmarker | null = null
let aliran: MediaStream | null = null

function matikan() {
  aliran?.getTracks().forEach((t) => t.stop())
  aliran = null
  lepas('tangan')
  $('panel').hidden = true
  kursor.hidden = true
  $('kamera').textContent = 'Nyalakan kamera'
  status('Kamera mati. Kamu tetap bisa memakai mouse.')
}

async function nyalakan() {
  const tombol = $<HTMLButtonElement>('kamera')
  tombol.disabled = true
  try {
    status('Meminta izin kamera.')
    aliran = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' } })
    video.srcObject = aliran
    await video.play()
    status('Memuat pelacak tangan, sekitar 12 MB sekali unduh.')
    model ??= await muatModel()
    $('panel').hidden = false
    tombol.textContent = 'Matikan kamera'
    lacak(model, aliran)
  } catch (e) {
    matikan()
    const nama = e instanceof Error ? e.name : ''
    status(
      nama === 'NotAllowedError'
        ? 'Izin kamera ditolak. Izinkan kamera di bilah alamat, atau lanjut dengan mouse.'
        : nama === 'NotFoundError'
          ? 'Kamera tidak ditemukan. Lanjut dengan mouse.'
          : `Pelacak tangan gagal dimuat (${e instanceof Error ? e.message : e}). Lanjut dengan mouse.`,
    )
  } finally {
    tombol.disabled = false
  }
}

const RUAS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [5, 9, 13, 17, 0], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]]
function gambar(t: Titik[] | undefined, cubit: boolean) {
  const { width: w, height: h } = kanvas
  pena.setTransform(-1, 0, 0, 1, w, 0)
  pena.drawImage(video, 0, 0, w, h)
  if (!t) return
  pena.lineWidth = 2
  pena.strokeStyle = cubit ? '#fec633' : '#6cc4f8'
  for (const r of RUAS) {
    pena.beginPath()
    r.forEach((i) => pena.lineTo(t[i].x * w, t[i].y * h))
    pena.stroke()
  }
}
function ukurCahaya() {
  const d = pena.getImageData(0, 0, kanvas.width, kanvas.height).data
  let s = 0
  let n = 0
  for (let i = 0; i < d.length; i += 64, n++) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
  cahaya = s / n
}

function lacak(m: HandLandmarker, milik: MediaStream) {
  const fx = buatOneEuro(1.4, 0.012)
  const fy = buatOneEuro(1.4, 0.012)
  let cubit = false
  let terakhirAda = 0
  let terakhirFrame = 0
  let videoLalu = -1
  let n = 0
  const langkah = () => {
    if (aliran !== milik) return
    requestAnimationFrame(langkah)
    if (document.hidden || video.currentTime === videoLalu) return
    videoLalu = video.currentTime
    const t0 = performance.now()
    const tangan = m.detectForVideo(video, t0).landmarks[0]
    infer.push(performance.now() - t0)
    if (terakhirFrame) selang.push(t0 - terakhirFrame)
    terakhirFrame = t0
    if (infer.length > 600) infer.shift()
    if (selang.length > 600) selang.shift()

    gambar(tangan, cubit)
    if (n++ % 30 === 0) ukurCahaya()

    if (!tangan) {
      if (cubit && t0 - terakhirAda > TOLERANSI_HILANG) {
        if (dipegang) hitung.tangan.hilang++
        lepas('tangan')
        cubit = false
      }
      kursor.classList.add('hilang')
      if (t0 - terakhirAda > TOLERANSI_HILANG)
        status(cahaya < 60 ? 'Terlalu gelap. Tambah cahaya.' : 'Tangan tidak terlihat. Letakkan tangan di depan kamera.')
      return
    }
    terakhirAda = t0
    const p = keLayar(tangan[8], panggung.clientWidth, panggung.clientHeight)
    const x = fx(p.x, t0)
    const y = fy(p.y, t0)
    rasio = rasioCubit(tangan, video.videoWidth / video.videoHeight)
    const kini = cubitBerikut(cubit, rasio)
    if (kini && !cubit) genggam(x, y, 'tangan')
    if (!kini && cubit) lepas('tangan')
    cubit = kini
    geser(x, y)
    kursor.hidden = false
    kursor.className = cubit ? 'cubit' : ''
    kursor.style.transform = `translate(${x}px, ${y}px)`
    status(cubit ? 'Menggenggam. Geser ke garis tengah, lalu buka jari.' : 'Arahkan telunjuk ke kromosom, lalu cubit.')
  }
  langkah()
}

$('kamera').onclick = () => (aliran ? matikan() : void nyalakan())
$('ulang').onclick = mulaiUlang
$('salin').onclick = async () => {
  const teks = Object.entries({ ...ringkasan(), Perangkat: navigator.userAgent, Inti: navigator.hardwareConcurrency })
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
  await navigator.clipboard.writeText(teks)
  status('Hasil tersalin. Tempel di chat.')
}
mulaiUlang()
