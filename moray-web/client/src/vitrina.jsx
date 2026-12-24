import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import './styles/tokens.css'
import './index.css'
import Vitrina from './pages/Vitrina.jsx'

// Entrada de la vitrina de piezas (vitrina/index.html).
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MemoryRouter>
      <Vitrina />
    </MemoryRouter>
  </StrictMode>,
)
