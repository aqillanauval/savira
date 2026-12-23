import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../design/tokens.css'
import './bagian.css'
import './gaya.css'
import './selam.css'
import { Beranda } from './Beranda.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Beranda />
  </StrictMode>,
)
