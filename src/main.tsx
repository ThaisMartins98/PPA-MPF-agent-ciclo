import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/flora-tokens.css'
import './styles/gport-module.css'
import './index.css'
import './styles/gport-shell.css'
import './styles/gport-cycle.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
