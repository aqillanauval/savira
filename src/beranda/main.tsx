import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import '../design/tokens.css'
import './bagian.css'
import './selam.css'
import { Beranda } from './Beranda.tsx'

// Dirender langsung, sebelum peramban selesai memuat. Kalau tidak, letak guliran dan tujuan tautan # hilang karena halamannya masih kosong.
flushSync(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Beranda />
    </StrictMode>,
  ),
)
