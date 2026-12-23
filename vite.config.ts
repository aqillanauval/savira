import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  build: { rolldownOptions: { input: ['index.html', 'pembelahan-sel.html', 'jelajah-sel.html', 'induksi-magnet.html', 'nyalakan-kota.html', 'bentuk-molekul.html', 'rakit-molekul.html', 'gaya.html', 'spike-gestur.html'] } },
})
