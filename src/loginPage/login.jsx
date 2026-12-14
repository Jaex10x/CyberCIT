import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import {
  AuthIcon,
  AuthLogo,
  BackHomeLink,
  FieldError,
  GoogleLogo,
} from '../components/AuthParts.jsx'
import '../App.css'
import './login.css'

// Front-end preview only: there is no backend, so "logging in" is simulated.
const SIMULATED_DELAY_MS = 1500
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const FIELDS = ['email', 'password']
const EMPTY = { email: '', password: '' }

function validate({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(email.trim()))
    errors.email = 'That email doesn’t look quite right. Check that it looks like name@school.edu.'
  if (!password) errors.password = 'Please enter your password.'
  return errors
}

export default function Login() {
  const [values, setValues] = useState(EMPTY)
  // Errors appear after a field is left with a value, or after a submit attempt.
  const [shown, setShown] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [googleNote, setGoogleNote] = useState(false)
  const [status, setStatus] = useState('idle') // idle | loading | success

  const successRef = useRef(null)
  const timerRef = useRef(null)

  const errors = validate(values)
  const errorFor = (field) => (shown[field] ? errors[field] : undefined)
  const loading = status === 'loading'

  useEffect(() => {
    document.title = 'Log in | CyberCIT'
    return () => clearTimeout(timerRef.current)
  }, [])

  useEffect(() => {
    if (status === 'success') successRef.current?.focus()
  }, [status])

  const handleChange = (field) => (e) => {
    const { value } = e.target
    setValues((v) => ({ ...v, [field]: value }))
  }

  const handleBlur = (field) => () => {
    if (values[field]) setShown((s) => ({ ...s, [field]: true }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (loading) return

    setShown({ email: true, password: true })
    const firstInvalid = FIELDS.find((f) => errors[f])
    if (firstInvalid) return document.getElementById(`login-${firstInvalid}`)?.focus()

    setStatus('loading')
    timerRef.current = setTimeout(() => setStatus('success'), SIMULATED_DELAY_MS)
  }

  const handleReset = () => {
    setStatus('idle')
    setValues(EMPTY)
    setShown({})
    setShowPassword(false)
    setForgotOpen(false)
    setGoogleNote(false)
    requestAnimationFrame(() => document.getElementById('login-email')?.focus())
  }

  const emailError = errorFor('email')
  const passwordError = errorFor('password')

  const announcement =
    status === 'loading'
      ? 'Signing in, please wait.'
      : status === 'success'
        ? 'Signed in.'
        : ''

  return (
    <div className="login-page">
      <main id="main" className="login-main">
        <BackHomeLink />

        <div className="login-panel">
          <AuthLogo />

          {status === 'success' ? (
            <section className="login-success" aria-labelledby="login-success-title">
              <span className="login-success-icon">
                <Icon name="circleCheck" size={30} />
              </span>
              <h1
                id="login-success-title"
                ref={successRef}
                tabIndex={-1}
                className="login-heading"
              >
                You’re signed in!
              </h1>
              <p className="login-sub">
                Welcome back. This is a preview of the portal, so no account was checked and
                nothing was sent.
              </p>
              <div className="login-success-actions">
                <a className="btn btn-primary login-pill" href="/home">
                  Go to my courses
                </a>
                <button type="button" className="btn btn-outline login-pill" onClick={handleReset}>
                  Sign in as someone else
                </button>
              </div>
            </section>
          ) : (
            <>
              <h1 id="login-heading" className="login-heading login-welcome">
                Welcome!
              </h1>

              <div className="login-divider">
                <span>Sign in with</span>
              </div>

              <div className="login-providers">
                <button
                  type="button"
                  className="login-provider"
                  aria-label="Sign in with Google"
                  aria-expanded={googleNote}
                  aria-controls="login-google-note"
                  disabled={loading}
                  onClick={() => setGoogleNote(true)}
                >
                  <GoogleLogo size={22} />
                </button>
              </div>
              <div id="login-google-note" aria-live="polite">
                {googleNote && (
                  <p className="login-note">
                    <AuthIcon name="info" size={18} />
                    <span>
                      Sign in with Google isn’t connected in this preview yet. Please use your
                      email and password for now.
                    </span>
                  </p>
                )}
              </div>

              <div className="login-divider">
                <span>or</span>
              </div>

              <form
                className="login-form"
                noValidate
                onSubmit={handleSubmit}
                aria-labelledby="login-heading"
                aria-busy={loading}
              >
                <fieldset className="login-fieldset" disabled={loading}>
                  <div className="login-field">
                    <div className={`float-field${emailError ? ' has-error' : ''}`}>
                      <input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder=" "
                        required
                        value={values.email}
                        onChange={handleChange('email')}
                        onBlur={handleBlur('email')}
                        aria-invalid={Boolean(emailError)}
                        aria-describedby="login-email-error"
                      />
                      <label htmlFor="login-email">
                        Email
                        <span className="float-required" aria-hidden="true">
                          *
                        </span>
                      </label>
                    </div>
                    <FieldError id="login-email-error" message={emailError} />
                  </div>

                  <div className="login-field">
                    <div className={`float-field has-toggle${passwordError ? ' has-error' : ''}`}>
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder=" "
                        required
                        value={values.password}
                        onChange={handleChange('password')}
                        onBlur={handleBlur('password')}
                        aria-invalid={Boolean(passwordError)}
                        aria-describedby="login-password-error"
                      />
                      <label htmlFor="login-password">
                        Password
                        <span className="float-required" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <button
                        type="button"
                        className="login-reveal"
                        aria-label="Show password"
                        aria-pressed={showPassword}
                        aria-controls="login-password"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        <AuthIcon name={showPassword ? 'eye' : 'eyeOff'} size={22} />
                      </button>
                    </div>
                    <FieldError id="login-password-error" message={passwordError} />
                  </div>

                  <div>
                    <button
                      type="button"
                      className="link-btn login-forgot"
                      aria-expanded={forgotOpen}
                      aria-controls="login-forgot-note"
                      onClick={() => setForgotOpen((v) => !v)}
                    >
                      Forgot password?
                    </button>
                    <div id="login-forgot-note" aria-live="polite">
                      {forgotOpen && (
                        <p className="login-note">
                          <AuthIcon name="info" size={18} />
                          <span>
                            Password reset isn’t available in this preview yet. For now, ask
                            your teacher or school IT office to reset it for you.
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <button type="submit" className="btn btn-lg btn-block login-pill login-submit">
                    {loading ? (
                      <>
                        <Icon name="loader" size={20} className="spin" />
                        Signing in…
                      </>
                    ) : (
                      'Sign in'
                    )}
                  </button>
                </fieldset>
              </form>

              <p className="login-switch">
                New to CyberCIT? <a href="/signup">Create an account</a>
              </p>
            </>
          )}
        </div>

        <p className="login-sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </main>
    </div>
  )
}
