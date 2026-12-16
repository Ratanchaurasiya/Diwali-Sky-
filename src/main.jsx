import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import './styles/contentProtection.css'
import { initContentProtection } from './utils/contentProtection.js'
import App from './App.jsx'

initContentProtection()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
