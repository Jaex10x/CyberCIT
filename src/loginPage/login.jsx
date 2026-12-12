import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Logo from '../components/Logo.jsx'
import { HERO_FEATURES } from '../data/site.jsx'
import '../App.css'
import './login.css'

// Front-end preview only: there is no backend, so "logging in" is simulated.
const SIMULATED_DELAY_MS = 1500
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const ROLES = {
  student: {
    label: 'Student',
    icon: 'graduationCap',
    idLabel: 'Student ID or email',
    idNoun: 'student ID',
    placeholder: '2024-00123 or name@school.edu',
  },
}

// Icons the shared Icon component doesn't have (same Lucide-style 24×24 grid).
const LOCAL_PATHS = {
  user: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </>
  ),
  lock: (
    <>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </>
  ),
  arrowLeft: (
    <>
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </>
  ),
  circleAlert: (
    <>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
}

function LocalIcon({ name, size = 20, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {LOCAL_PATHS[name]}
    </svg>
  )
}

function validate({ identifier, password }, role) {
  const errors = {}
  const id = identifier.trim()
  if (!id) {
    errors.identifier = `Please enter your ${role.idNoun} or school email.`
  } else if (id.includes('@') && !EMAIL_RE.test(id)) {
    errors.identifier = 'That email doesn’t look quite right. Check that it looks like name@school.edu.'
  }
  if (!password) {
    errors.password = 'Please enter your password.'
  }
  return errors
}

function FieldError({ id, message }) {
  // Always rendered so the live region exists before a message is added.
  return (
    <p id={id} className="login-error" aria-live="polite">
      {message && (
        <>
          <LocalIcon name="circleAlert" size={16} />
          <span>{message}</span>
        </>
      )}
    </p>
  )
}

export default function Login() {
  const [values, setValues] = useState({ identifier: '', password: '' })
  // Errors appear after a field is left with a value, or after a submit attempt.
  const [shown, setShown] = useState({ identifier: false, password: false })
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [status, setStatus] = useState('idle') // idle | loading | success

  const identifierRef = useRef(null)
  const passwordRef = useRef(null)
  const successRef = useRef(null)
  const timerRef = useRef(null)

  const roleConfig = ROLES.student
  const errors = validate(values, roleConfig)
  const identifierError = shown.identifier ? errors.identifier : undefined
  const passwordError = shown.password ? errors.password : undefined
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

    setShown({ identifier: true, password: true })
    if (errors.identifier) return identifierRef.current?.focus()
    if (errors.password) return passwordRef.current?.focus()

    setStatus('loading')
    timerRef.current = setTimeout(() => setStatus('success'), SIMULATED_DELAY_MS)
  }

  const handleReset = () => {
    setStatus('idle')
    setValues({ identifier: '', password: '' })
    setShown({ identifier: false, password: false })
    setShowPassword(false)
    setForgotOpen(false)
    requestAnimationFrame(() => identifierRef.current?.focus())
  }

  const announcement =
    status === 'loading'
      ? 'Logging in, please wait.'
      : status === 'success'
        ? 'Login successful.'
        : ''

  return (
    <div className="login-page">
      <header className="login-brand">
        <div className="login-brand-inner">
          <Logo href="/" />

          <div className="login-brand-body">
            <span className="eyebrow-pill">
              <span className="pulse-dot" aria-hidden="true" />
              Student &amp; Teacher Portal
            </span>
            <h1 className="login-welcome">
              Welcome back to <span className="text-accent">CyberCIT</span>
            </h1>
            <p className="login-tagline">
              Pick up right where you left off. Your lessons, labs, and exam results are
              waiting for you.
            </p>
            <ul className="hero-features login-features">
              {HERO_FEATURES.map((f) => (
                <li key={f.label}>
                  <Icon name={f.icon} size={19} className={`ink-${f.tone}`} />
                  {f.label}
                </li>
              ))}
            </ul>
          </div>

          <p className="login-brand-foot">
            © {new Date().getFullYear()} CyberCIT · Networking &amp; Cybersecurity Classroom
          </p>
        </div>
      </header>

      <main id="main" className="login-main">
        <a className="login-back" href="/">
          <LocalIcon name="arrowLeft" size={18} />
          Back to home
        </a>

        <div className="login-panel">
          {status === 'success' ? (
            <section className="login-success" aria-labelledby="login-success-title">
              <span className="login-success-icon">
                <Icon name="circleCheck" size={30} />
              </span>
              <h2
                id="login-success-title"
                ref={successRef}
                tabIndex={-1}
                className="login-heading"
              >
                You’re logged in!
              </h2>
              <p className="login-sub">
                Welcome back. You signed in as a {roleConfig.label.toLowerCase()}. This is a
                preview of the portal, so no account was checked and nothing was sent.
              </p>
              <div className="login-success-actions">
                <a className="btn btn-primary" href="/">
                  Back to home
                </a>
                <button type="button" className="btn btn-outline" onClick={handleReset}>
                  Log in as someone else
                </button>
              </div>
            </section>
          ) : (
            <>
              <form
                className="login-form"
                noValidate
                onSubmit={handleSubmit}
                aria-labelledby="login-heading"
                aria-busy={loading}
              >
                <h2 id="login-heading" className="login-heading">
                  Log in to your account
                </h2>
                <p className="login-sub">
                  Enter your school details to continue.
                </p>

                <fieldset className="login-fieldset" disabled={loading}>
                  <div className="login-field">
                    <label htmlFor="login-identifier" className="login-label">
                      {roleConfig.idLabel}
                    </label>
                    <div className={`login-input${identifierError ? ' has-error' : ''}`}>
                      <LocalIcon name="user" className="login-input-icon" />
                      <input
                        id="login-identifier"
                        ref={identifierRef}
                        name="identifier"
                        type="text"
                        autoComplete="username"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder={roleConfig.placeholder}
                        value={values.identifier}
                        onChange={handleChange('identifier')}
                        onBlur={handleBlur('identifier')}
                        aria-invalid={Boolean(identifierError)}
                        aria-describedby="login-identifier-error"
                      />
                    </div>
                    <FieldError id="login-identifier-error" message={identifierError} />
                  </div>

                  <div className="login-field">
                    <label htmlFor="login-password" className="login-label">
                      Password
                    </label>
                    <div
                      className={`login-input has-toggle${passwordError ? ' has-error' : ''}`}
                    >
                      <LocalIcon name="lock" className="login-input-icon" />
                      <input
                        id="login-password"
                        ref={passwordRef}
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={values.password}
                        onChange={handleChange('password')}
                        onBlur={handleBlur('password')}
                        aria-invalid={Boolean(passwordError)}
                        aria-describedby="login-password-error"
                      />
                      <button
                        type="button"
                        className="login-reveal"
                        aria-label="Show password"
                        aria-pressed={showPassword}
                        aria-controls="login-password"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        <LocalIcon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
                      </button>
                    </div>
                    <FieldError id="login-password-error" message={passwordError} />
                  </div>

                  <div className="login-options">
                    <div className="login-row">
                      <label className="login-check">
                        <input
                          type="checkbox"
                          name="remember"
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                        />
                        Remember me
                      </label>
                      <button
                        type="button"
                        className="link-btn login-forgot"
                        aria-expanded={forgotOpen}
                        aria-controls="login-forgot-note"
                        onClick={() => setForgotOpen((v) => !v)}
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div id="login-forgot-note" aria-live="polite">
                      {forgotOpen && (
                        <p className="login-note">
                          <LocalIcon name="info" size={18} />
                          <span>
                            Password reset isn’t available in this preview yet. For now, ask
                            your teacher or school IT office to reset it for you.
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg btn-block login-submit"
                  >
                    {loading ? (
                      <>
                        <Icon name="loader" size={20} className="spin" />
                        Logging in…
                      </>
                    ) : (
                      <>
                        Log in
                        <Icon name="arrowRight" size={20} />
                      </>
                    )}
                  </button>
                </fieldset>
              </form>

              <p className="login-help">
                Trouble logging in? Ask your teacher or contact your school’s IT office.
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
