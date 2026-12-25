import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../design/tokens.css'
import '../beranda/bagian.css'
import '../beranda/selam.css'
import './akun.css'
import './dasbor.css'
import { Dasbor } from './Dasbor.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Dasbor />
  </StrictMode>,
)
