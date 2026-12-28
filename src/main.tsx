import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bowlby-one/400.css'
import '@fontsource-variable/figtree'
import './gaya.css'
import { App } from './App.js'

createRoot(document.getElementById('root')!).render(<StrictMode>
    <header className="kepala">
      <img src="/logo-siti-jewels.png" alt="Siti Jewels" width={582} height={411} />
    </header>
    <App />
  </StrictMode>,
)
