import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Login from './loginPage/login.jsx'
import Signup from './signupPage/signup.jsx'
import StudentHome from './homepage/StudentHome.jsx'
import GoogleCallback from './authCallback/GoogleCallback.jsx'
import GoogleSignup from './signupPage/GoogleSignup.jsx'

// No router yet: pick the page from the URL. Vite's SPA fallback serves
// index.html for /login, /signup and /home, so links to them land here.
const path = window.location.pathname.replace(/\/+$/, '')

function pageFor(path) {
  if (path === '/login') return <Login />
  if (path === '/signup') return <Signup />
  if (path === '/signup/google') return <GoogleSignup />
  if (path === '/auth/callback') return <GoogleCallback />
  if (path === '/home') return <StudentHome />
  return <App />
}

createRoot(document.getElementById('root')).render(<StrictMode>{pageFor(path)}</StrictMode>)
