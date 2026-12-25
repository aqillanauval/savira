import './halaman.css'

let tema: string | null = null
try {
  tema = localStorage.getItem('savira:tema')
} catch {
  // Penyimpanan diblokir: ikuti peranti saja.
}
document.documentElement.dataset.theme = (tema ? tema === 'gelap' : matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'

const tombol = document.querySelector<HTMLButtonElement>('#hapus-data')
tombol?.addEventListener('click', () => {
  if (!confirm('Hapus semua kemajuan belajar, pilihan, dan percakapan Vira di perangkat ini? Ini tidak bisa dibatalkan. Akunmu, kalau ada, tidak ikut terhapus.')) return
  const kabar = document.querySelector('#hapus-kabar')!
  try {
    for (const tempat of [localStorage, sessionStorage]) for (const k of Object.keys(tempat)) if (k.startsWith('savira:')) tempat.removeItem(k)
    kabar.textContent = 'Sudah dihapus dari perangkat ini.'
  } catch {
    kabar.textContent = 'Peramban ini tidak mengizinkannya. Hapus lewat setelan data situs di peramban.'
  }
})
