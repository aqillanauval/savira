import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../design/tokens.css'
import '../../../beranda/bagian.css'
import '../../../beranda/selam.css'
import '../../modul.css'
import './jelajah.css'
import { Jelajah } from './Jelajah.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Jelajah />
  </StrictMode>,
)
