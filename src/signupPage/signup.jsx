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
import '../loginPage/login.css'
import './signup.css'

// Front-end preview only: there is no backend, so "creating an account" is simulated.
const SIMULATED_DELAY_MS = 1500
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MIN_PASSWORD = 8
const FIELDS = ['email', 'password', 'confirm']
const EMPTY = { email: '', password: '', confirm: '' }
// No privacy policy page exists yet. Point this at it once it does.
const PRIVACY_POLICY_URL = '#privacy-policy'

function validate({ email, password, confirm }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(email.trim()))
    errors.email = 'That email doesn’t look quite right. Check that it looks like name@school.edu.'

  if (!password) errors.password = 'Please create a password.'
  else if (password.length < MIN_PASSWORD)
    errors.password = `Use at least ${MIN_PASSWORD} characters so your account stays safe.`

  if (!confirm) errors.confirm = 'Please type your password again.'
  else if (confirm !== password) errors.confirm = 'The passwords don’t match. Please try again.'

  return errors
}

export default function Signup() {
  const [values, setValues] = useState(EMPTY)
  // Errors appear after a field is left with a value, or after a submit attempt.
  const [shown, setShown] = useState({})
  const [visible, setVisible] = useState({ password: false, confirm: false })
  const [googleNote, setGoogleNote] = useState(false)
  const [status, setStatus] = useState('idle') // idle | loading | success

  const successRef = useRef(null)
  const timerRef = useRef(null)

  const errors = validate(values)
  const errorFor = (field) => (shown[field] ? errors[field] : undefined)
  const loading = status === 'loading'

  useEffect(() => {
    document.title = 'Sign up | CyberCIT'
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

    setShown({ email: true, password: true, confirm: true })
    const firstInvalid = FIELDS.find((f) => errors[f])
    if (firstInvalid) return document.getElementById(`signup-${firstInvalid}`)?.focus()

    setStatus('loading')
    timerRef.current = setTimeout(() => setStatus('success'), SIMULATED_DELAY_MS)
  }

  // One filled field with its label inside; the label floats up once the field has focus or text.
  const renderField = ({ field, label, type, autoComplete, toggle }) => {
    const error = errorFor(field)
    const isHidden = toggle && !visible[field]
    return (
      <div className="login-field">
        <div className={`float-field${toggle ? ' has-toggle' : ''}${error ? ' has-error' : ''}`}>
          <input
            id={`signup-${field}`}
            name={field}
            type={toggle ? (isHidden ? 'password' : 'text') : type}
            autoComplete={autoComplete}
            autoCapitalize={type === 'email' ? 'none' : undefined}
            spellCheck={type === 'email' ? false : undefined}
            placeholder=" "
            required
            value={values[field]}
            onChange={handleChange(field)}
            onBlur={handleBlur(field)}
            aria-invalid={Boolean(error)}
            aria-describedby={`signup-${field}-error`}
          />
          <label htmlFor={`signup-${field}`}>
            {label}
            <span className="float-required" aria-hidden="true">
              *
            </span>
          </label>
          {toggle && (
            <button
              type="button"
              className="login-reveal"
              aria-label={`Show ${label.toLowerCase()}`}
              aria-pressed={!isHidden}
              aria-controls={`signup-${field}`}
              onClick={() => setVisible((v) => ({ ...v, [field]: !v[field] }))}
            >
              <AuthIcon name={isHidden ? 'eyeOff' : 'eye'} size={20} />
            </button>
          )}
        </div>
        <FieldError id={`signup-${field}-error`} message={error} />
      </div>
    )
  }

  const announcement =
    status === 'loading'
      ? 'Creating your account, please wait.'
      : status === 'success'
        ? 'Account created.'
        : ''

  return (
    <div className="login-page">
      <main id="main" className="login-main">
        <BackHomeLink />

        <div className="login-panel signup-panel">
          <AuthLogo />

          {status === 'success' ? (
            <section className="login-success" aria-labelledby="signup-success-title">
              <span className="login-success-icon">
                <Icon name="circleCheck" size={30} />
              </span>
              <h1
                id="signup-success-title"
                ref={successRef}
                tabIndex={-1}
                className="login-heading"
              >
                Your account is ready!
              </h1>
              <p className="login-sub">
                Welcome to CyberCIT. This is a preview of the portal, so no account was
                actually created and nothing was sent.
              </p>
              <div className="login-success-actions">
                <a className="btn btn-primary login-pill" href="/login">
                  Go to log in
                </a>
                <a className="btn btn-outline login-pill" href="/">
                  Back to home
                </a>
              </div>
            </section>
          ) : (
            <>
              <form
                className="login-form"
                noValidate
                onSubmit={handleSubmit}
                aria-labelledby="signup-heading"
                aria-busy={loading}
              >
                <h1 id="signup-heading" className="login-heading">
                  Create your account
                </h1>
                <p className="login-sub">
                  By creating an account, you agree to our{' '}
                  <a className="signup-policy" href={PRIVACY_POLICY_URL}>
                    Privacy Policy
                  </a>
                  .
                </p>

                <fieldset className="login-fieldset signup-fieldset" disabled={loading}>
                  {renderField({
                    field: 'email',
                    label: 'Email address',
                    type: 'email',
                    autoComplete: 'email',
                  })}
                  {renderField({
                    field: 'password',
                    label: 'Password',
                    autoComplete: 'new-password',
                    toggle: true,
                  })}
                  {renderField({
                    field: 'confirm',
                    label: 'Confirm password',
                    autoComplete: 'new-password',
                    toggle: true,
                  })}

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg btn-block login-pill login-submit"
                  >
                    {loading ? (
                      <>
                        <Icon name="loader" size={20} className="spin" />
                        Creating account…
                      </>
                    ) : (
                      <>
                        Create account
                        <Icon name="arrowRight" size={20} />
                      </>
                    )}
                  </button>
                </fieldset>
              </form>

              <div className="signup-divider">
                <span>or sign up with</span>
              </div>

              <button
                type="button"
                className="btn btn-outline btn-lg btn-block login-pill signup-google"
                disabled={loading}
                aria-expanded={googleNote}
                aria-controls="signup-google-note"
                onClick={() => setGoogleNote(true)}
              >
                <GoogleLogo />
                Google
              </button>
              <div id="signup-google-note" aria-live="polite">
                {googleNote && (
                  <p className="login-note">
                    <AuthIcon name="info" size={18} />
                    <span>
                      Sign up with Google isn’t connected in this preview yet. Please use the
                      form above for now.
                    </span>
                  </p>
                )}
              </div>

              <p className="login-switch">
                Already have an account? <a href="/login">Log in instead</a>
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
