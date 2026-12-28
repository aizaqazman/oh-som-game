import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bowlby-one/400.css'
import '@fontsource-variable/figtree'
import './gaya.css'
import { App } from './App.js'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
