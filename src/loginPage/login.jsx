import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import {
  AuthIcon,
  AuthLogo,
  BackHomeLink,
  CsrfField,
  FieldError,
  GoogleLogo,
  RoleToggle,
} from '../components/AuthParts.jsx'
import { getPageData } from '../lib/pageData.js'
import { isGoogleSignInAvailable, startGoogleSignIn } from '../lib/googleSignIn.js'
import '../App.css'
import './login.css'

// The form posts to Django (backend api/views.py). On a wrong email/student ID or
// password, Django sends this page back with page data: the values typed (never
// the password) and one generic error.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const FIELDS = ['identifier', 'password']

// A copy of obj without key.
function omit(obj, key) {
  const copy = { ...obj }
  delete copy[key]
  return copy
}

function validate({ role, identifier, password }) {
  const errors = {}
  const id = identifier.trim()
  if (role === 'teacher') {
    if (!id) errors.identifier = 'Please enter your email address.'
    else if (!EMAIL_RE.test(id))
      errors.identifier =
        'That email doesn’t look quite right. Check that it looks like name@school.edu.'
  } else if (!id) {
    errors.identifier = 'Please enter your student ID or email.'
  } else if (id.includes('@') && !EMAIL_RE.test(id)) {
    errors.identifier =
      'That email doesn’t look quite right. Check that it looks like name@school.edu.'
  }
  if (!password) errors.password = 'Please enter your password.'
  return errors
}

export default function Login() {
  const [page] = useState(getPageData)
  const sent = page.form?.values ?? {}
  const [values, setValues] = useState({
    role: sent.role === 'teacher' ? 'teacher' : 'student',
    identifier: sent.identifier ?? '',
    password: '',
    remember: Boolean(sent.remember),
  })
  // Field errors the server sent back; each clears once its field is edited.
  const [serverErrors, setServerErrors] = useState(() => omit(page.form?.errors ?? {}, 'form'))
  const [formError, setFormError] = useState(page.form?.errors?.form ?? '')
  // Errors appear after a field is left with a value, or after a submit attempt.
  const [shown, setShown] = useState(() =>
    Object.fromEntries(Object.keys(page.form?.errors ?? {}).map((f) => [f, true])),
  )
  const [showPassword, setShowPassword] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [googleNote, setGoogleNote] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | google

  const errors = validate(values)
  const errorFor = (field) => (shown[field] ? errors[field] || serverErrors[field] : undefined)
  const loading = status !== 'idle'

  useEffect(() => {
    document.title = 'Log in | CyberCIT'
    // Coming back with the browser's Back button: the page may be restored mid-"loading".
    const onShow = (e) => e.persisted && setStatus('idle')
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  // After a failed sign in, start again from the password.
  useEffect(() => {
    if (page.form?.errors?.form) document.getElementById('login-password')?.focus()
  }, [page])

  const handleGoogle = async () => {
    if (loading) return
    if (!isGoogleSignInAvailable()) {
      return setGoogleNote(
        'Sign in with Google isn’t available here. Please use your email or student ID and password.',
      )
    }
    setGoogleNote('')
    setStatus('google')
    try {
      await startGoogleSignIn({ next: page.next, remember: values.remember })
    } catch {
      setStatus('idle')
      setGoogleNote('Couldn’t reach Google sign in. Please try again in a moment.')
    }
  }

  const handleChange = (field) => (e) => {
    const { value } = e.target
    setValues((v) => ({ ...v, [field]: value }))
    setServerErrors((errs) => omit(errs, field))
    setFormError('')
  }

  const handleBlur = (field) => () => {
    if (values[field]) setShown((s) => ({ ...s, [field]: true }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (loading) return

    setShown({ identifier: true, password: true })
    const firstInvalid = FIELDS.find((f) => errors[f])
    if (firstInvalid) return document.getElementById(`login-${firstInvalid}`)?.focus()

    setFormError('')
    setStatus('loading')
    // A real form post. The browser reads the fields now, before React disables them.
    e.currentTarget.submit()
  }

  const isTeacher = values.role === 'teacher'
  const identifierLabel = isTeacher ? 'Email' : 'Student ID or email'
  const identifierError = errorFor('identifier')
  const passwordError = errorFor('password')

  return (
    <div className="login-page">
      <main id="main" className="login-main">
        <BackHomeLink />

        <div className="login-panel">
          <AuthLogo />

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
              aria-describedby="login-google-note"
              disabled={loading}
              onClick={handleGoogle}
            >
              {status === 'google' ? (
                <Icon name="loader" size={22} className="spin" />
              ) : (
                <GoogleLogo size={22} />
              )}
            </button>
          </div>
          <div id="login-google-note" aria-live="polite">
            {googleNote && (
              <p className="login-note">
                <AuthIcon name="info" size={18} />
                <span>{googleNote}</span>
              </p>
            )}
          </div>

          <div className="login-divider">
            <span>or</span>
          </div>

          <form
            className="login-form"
            method="post"
            action="/login/"
            noValidate
            onSubmit={handleSubmit}
            aria-labelledby="login-heading"
            aria-busy={loading}
          >
            <CsrfField />
            {page.next && <input type="hidden" name="next" value={page.next} />}

            <fieldset className="login-fieldset" disabled={loading}>
              <RoleToggle
                value={values.role}
                legend="Sign in as"
                onChange={(role) => setValues((v) => ({ ...v, role }))}
              />

              <div className="login-field">
                <div className={`float-field${identifierError ? ' has-error' : ''}`}>
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    inputMode={isTeacher ? 'email' : 'text'}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder=" "
                    required
                    value={values.identifier}
                    onChange={handleChange('identifier')}
                    onBlur={handleBlur('identifier')}
                    aria-invalid={Boolean(identifierError || formError)}
                    aria-describedby="login-identifier-error login-form-error"
                  />
                  <label htmlFor="login-identifier">
                    {identifierLabel}
                    <span className="float-required" aria-hidden="true">
                      *
                    </span>
                  </label>
                </div>
                <FieldError id="login-identifier-error" message={identifierError} />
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
                    aria-invalid={Boolean(passwordError || formError)}
                    aria-describedby="login-password-error login-form-error"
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
                <div className="login-options">
                  <label className="login-remember">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={values.remember}
                      onChange={(e) => setValues((v) => ({ ...v, remember: e.target.checked }))}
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
                      <AuthIcon name="info" size={18} />
                      <span>
                        Password reset isn’t available yet. For now, ask your teacher or
                        school IT office to reset it for you.
                      </span>
                    </p>
                  )}
                </div>
                <FieldError id="login-form-error" message={formError} />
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
            New to CyberCIT? <a href="/signup/">Create an account</a>
          </p>
        </div>

        <p className="login-sr-only" role="status" aria-live="polite">
          {status === 'google'
            ? 'Opening Google sign in, please wait.'
            : loading
              ? 'Signing in, please wait.'
              : ''}
        </p>
      </main>
    </div>
  )
}
