import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { AuthIcon, AuthLogo, BackHomeLink, CsrfField } from '../components/AuthParts.jsx'
import { finishGoogleSignIn } from '../lib/googleSignIn.js'
import '../App.css'
import '../loginPage/login.css'

// /auth/callback/: Google (through Supabase Auth) sends the browser here. This
// page swaps the one-time code for an access token and posts it to Django
// (backend api/views.py google_login), which signs the user in.

// The code can be used once; StrictMode runs effects twice in development.
let started = false

export default function GoogleCallback() {
  const formRef = useRef(null)
  const [error, setError] = useState('')
  const [token, setToken] = useState(null)

  useEffect(() => {
    document.title = 'Signing in | CyberCIT'
    if (started) return
    started = true
    finishGoogleSignIn().then(setToken, (e) => setError(e.message))
  }, [])

  // Post once the hidden fields hold the token.
  useEffect(() => {
    if (token) formRef.current?.submit()
  }, [token])

  return (
    <div className="login-page">
      <main id="main" className="login-main">
        <BackHomeLink />

        <div className="login-panel">
          <AuthLogo />

          {error ? (
            <>
              <h1 className="login-heading">Couldn’t sign you in</h1>
              <p className="login-note" role="alert">
                <AuthIcon name="circleAlert" size={18} />
                <span>{error}</span>
              </p>
              <a className="btn btn-primary btn-lg btn-block login-pill" href="/login/">
                Back to log in
              </a>
            </>
          ) : (
            <>
              <h1 className="login-heading">Signing you in…</h1>
              <p className="login-sub" role="status">
                <Icon name="loader" size={20} className="spin" /> Finishing your Google sign in.
              </p>
            </>
          )}

          {token && (
            <form ref={formRef} method="post" action="/auth/google/" hidden>
              <CsrfField />
              <input type="hidden" name="access_token" value={token.accessToken} />
              {token.next && <input type="hidden" name="next" value={token.next} />}
              {token.remember && <input type="hidden" name="remember" value="on" />}
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
