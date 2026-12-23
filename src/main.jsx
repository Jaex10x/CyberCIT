import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/red-hat-display/wght.css'
import '@fontsource-variable/red-hat-text/wght.css'
import '@fontsource-variable/red-hat-mono/wght.css'
import './index.css'
import './site.css'
import Site from './Site.jsx'
import { hashOfPath } from './routes.js'

// Django still answers at /login/, /signup/ and /home/. Those open the same site.
const { pathname, hash } = window.location
if (!hash && hashOfPath(pathname)) {
  window.history.replaceState(null, '', pathname.replace(/[^/]+\/?$/, '') + hashOfPath(pathname))
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Site />
  </StrictMode>,
)
