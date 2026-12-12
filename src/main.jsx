import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Login from './loginPage/login.jsx'

// No router yet: pick the page from the URL. Vite's SPA fallback serves
// index.html for /login, so the navbar's "Log in" link lands here.
const isLoginPage = window.location.pathname.replace(/\/+$/, '') === '/login'

createRoot(document.getElementById('root')).render(
  <StrictMode>{isLoginPage ? <Login /> : <App />}</StrictMode>,
)
