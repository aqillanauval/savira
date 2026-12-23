import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../design/tokens.css'
import './style-tile.css'
import './varian.css'
import { StyleTile } from './StyleTile.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StyleTile />
  </StrictMode>,
)
