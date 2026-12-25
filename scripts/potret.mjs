// Memotret model 3D menjadi gambar di public/brand: gambar cadangan, logo navigasi, dan ikon.
// Jalankan setelah mengubah model: npm run dev, lalu di terminal lain: npm run potret
// Hanya gambar pratinjau tautan (pembuka halaman depan): npm run potret -- pratinjau
// Hanya wajah teman-teman Vira untuk akun: npm run potret -- teman
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ASAL = process.env.ASAL ?? 'http://localhost:5173'
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const profil = mkdtempSync(join(tmpdir(), 'potret-'))
const chrome = spawn(CHROME, ['--headless=new', '--enable-gpu', '--remote-debugging-port=9377', `--user-data-dir=${profil}`, 'about:blank'], { stdio: 'ignore' })
const tidur = (ms) => new Promise((r) => setTimeout(r, ms))

/** Dijalankan di dalam halaman. */
async function potret(pilihan) {
  const { pasang } = await import('/src/scenes/studio.ts')
  const jepret = async (nama, w, h, pose) => {
    const c = document.createElement('canvas')
    c.style.cssText = `position:fixed;top:0;left:0;width:${w}px;height:${h}px`
    document.body.append(c)
    const alat = await pasang(c, nama, true)
    if (pose) alat.pose(pose)
    await new Promise((r) => setTimeout(r, 200))
    const salin = Object.assign(document.createElement('canvas'), { width: c.width, height: c.height })
    salin.getContext('2d').drawImage(c, 0, 0)
    alat.lepas()
    c.remove()
    return salin
  }
  const hasil = {}
  const simpan = (nama, c) => (hasil[nama] = c.toDataURL(nama.endsWith('png') ? 'image/png' : 'image/webp', 0.9).split(',')[1])
  if (pilihan === 'teman') {
    const { buatTeman } = await import('/src/scenes/teman.ts')
    const { RUPA } = await import('/src/akun/aturan.ts')
    for (const r of RUPA) {
      const t = buatTeman(r, 'laptop')
      t.diam()
      simpan(`rupa-${r}.webp`, await jepret({ grup: t.grup, kotak: [3.35, 3.35, 0.3], awal: [0, -0.12], detak() {} }, 160, 160))
    }
    return hasil
  }
  for (const pose of ['tunjuk', 'pikir', 'sorak', 'laptop']) simpan(`vira-${pose}.webp`, await jepret('vira', 430, 470, pose))
  simpan('kromosom.webp', await jepret('kromosom', 396, 312))
  simpan('magnet.webp', await jepret('magnet', 440, 430))
  simpan('molekul.webp', await jepret('molekul', 400, 400))
  simpan('logo.webp', await jepret('logo', 396, 214))
  simpan('penutup.webp', await jepret('penutup', 740, 650))
  // Ikon: kepala Vira di petak kuning, dipotong dari potret besar.
  const besar = await jepret('vira', 1290, 1410, 'laptop')
  for (const u of [512, 192, 32]) {
    const c = Object.assign(document.createElement('canvas'), { width: u, height: u })
    const x = c.getContext('2d')
    const t = Math.max(2, u * 0.035)
    x.beginPath()
    x.roundRect(t / 2, t / 2, u - t, u - t, u * 0.2)
    x.fillStyle = '#fec633'
    x.fill()
    x.save()
    x.clip()
    x.imageSmoothingQuality = 'high'
    const { width: w } = besar
    x.drawImage(besar, w * 0.1745, besar.height * 0.128, w * 0.651, w * 0.651, 0, 0, u, u)
    x.restore()
    x.strokeStyle = '#1f1c1d'
    x.lineWidth = t
    x.stroke()
    simpan(`ikon-${u}.png`, c)
  }
  return hasil
}

try {
  let ws
  for (let i = 0; i < 40 && !ws; i++) {
    await tidur(250)
    const t = await fetch('http://127.0.0.1:9377/json').then((r) => r.json()).catch(() => [])
    const hal = t.find((x) => x.type === 'page')
    if (hal) ws = new WebSocket(hal.webSocketDebuggerUrl)
  }
  await new Promise((r) => (ws.onopen = r))
  let id = 0
  const tunggu = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    tunggu.get(d.id)?.(d.result)
  }
  const kirim = (method, params) => new Promise((r) => (tunggu.set(++id, r), ws.send(JSON.stringify({ id, method, params }))))
  const tulis = (nama, isi) => {
    writeFileSync(new URL(`../public/brand/${nama}`, import.meta.url), Buffer.from(isi, 'base64'))
    console.log(nama, Math.round((isi.length * 0.75) / 1024), 'KB')
  }
  if (process.argv[2] !== 'pratinjau') {
    await kirim('Emulation.setDeviceMetricsOverride', { width: 1300, height: 1400, deviceScaleFactor: 1.5, mobile: false })
    await kirim('Page.navigate', { url: `${ASAL}/gaya.html` })
    await tidur(2500)
    const r = await kirim('Runtime.evaluate', { expression: `(${potret})('${process.argv[2] ?? ''}')`, awaitPromise: true, returnByValue: true })
    if (!r.result?.value) throw new Error(JSON.stringify(r.exceptionDetails ?? r))
    for (const [nama, isi] of Object.entries(r.result.value)) tulis(nama, isi)
  }
  if (process.argv[2] !== 'teman') {
    await kirim('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false })
    await kirim('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
    await kirim('Page.navigate', { url: ASAL })
    await tidur(5000)
    await kirim('Runtime.evaluate', { expression: `document.head.append(Object.assign(document.createElement('style'), { textContent: '.nav, .hero-aksi, .pemilih, .penggaris, .kata-vira, .hero-petunjuk, .sel-label { display: none !important } ::-webkit-scrollbar { display: none }' }))` })
    await tidur(500)
    tulis('pratinjau.jpg', (await kirim('Page.captureScreenshot', { format: 'jpeg', quality: 86 })).data)
  }
} finally {
  chrome.kill()
  await tidur(500)
  rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
}
