import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Login from './loginPage/login.jsx'
import Signup from './signupPage/signup.jsx'

// No router yet: pick the page from the URL. Vite's SPA fallback serves
// index.html for /login and /signup, so the navbar's links land here.
const path = window.location.pathname.replace(/\/+$/, '')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {path === '/login' ? <Login /> : path === '/signup' ? <Signup /> : <App />}
  </StrictMode>,
)
