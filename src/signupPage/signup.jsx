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
import '../loginPage/login.css'
import './signup.css'

// The form posts to Django (backend api/views.py), which checks everything again
// (unique email and student ID, Django's password rules). If something is wrong it
// sends this page back with page data: the values typed (never the passwords) and
// an error per field. On success it signs the new user in and opens /home/.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MIN_PASSWORD = 8
const FIELDS = ['full_name', 'email', 'student_id', 'password', 'confirm']
// No privacy policy page exists yet. Point this at it once it does.
const PRIVACY_POLICY_URL = '#privacy-policy'

// A copy of obj without key.
function omit(obj, key) {
  const copy = { ...obj }
  delete copy[key]
  return copy
}

function validate({ role, full_name, email, student_id, password, confirm }) {
  const errors = {}
  if (!full_name.trim()) errors.full_name = 'Please enter your full name.'

  if (!email.trim()) errors.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(email.trim()))
    errors.email = 'That email doesn’t look quite right. Check that it looks like name@school.edu.'

  if (role === 'student' && !student_id.trim()) errors.student_id = 'Please enter your student ID.'

  if (!password) errors.password = 'Please create a password.'
  else if (password.length < MIN_PASSWORD)
    errors.password = `Use at least ${MIN_PASSWORD} characters so your account stays safe.`

  if (!confirm) errors.confirm = 'Please type your password again.'
  else if (confirm !== password) errors.confirm = 'The passwords don’t match. Please try again.'

  return errors
}

export default function Signup() {
  const [page] = useState(getPageData)
  const sent = page.form?.values ?? {}
  const [values, setValues] = useState({
    role: sent.role === 'teacher' ? 'teacher' : 'student',
    full_name: sent.full_name ?? '',
    email: sent.email ?? '',
    student_id: sent.student_id ?? '',
    password: '',
    confirm: '',
  })
  // Errors the server sent back; each clears once its field is edited.
  const [serverErrors, setServerErrors] = useState(page.form?.errors ?? {})
  // Errors appear after a field is left with a value, or after a submit attempt.
  const [shown, setShown] = useState(() =>
    Object.fromEntries(Object.keys(page.form?.errors ?? {}).map((f) => [f, true])),
  )
  const [visible, setVisible] = useState({ password: false, confirm: false })
  const [googleNote, setGoogleNote] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | google

  const errors = validate(values)
  const errorFor = (field) => (shown[field] ? errors[field] || serverErrors[field] : undefined)
  const loading = status !== 'idle'
  const isStudent = values.role === 'student'

  useEffect(() => {
    document.title = 'Sign up | CyberCIT'
    // Coming back with the browser's Back button: the page may be restored mid-"loading".
    const onShow = (e) => e.persisted && setStatus('idle')
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  // After the server finds a problem, put the cursor in the first field it flagged.
  useEffect(() => {
    const firstFlagged = FIELDS.find((f) => page.form?.errors?.[f])
    if (firstFlagged) document.getElementById(`signup-${firstFlagged}`)?.focus()
  }, [page])

  // New Google users pick their role and student ID on /signup/google/ next.
  const handleGoogle = async () => {
    if (loading) return
    if (!isGoogleSignInAvailable()) {
      return setGoogleNote('Sign up with Google isn’t available here. Please use the form above.')
    }
    setGoogleNote('')
    setStatus('google')
    try {
      await startGoogleSignIn()
    } catch {
      setStatus('idle')
      setGoogleNote('Couldn’t reach Google sign in. Please try again in a moment.')
    }
  }

  const handleChange = (field) => (e) => {
    const { value } = e.target
    setValues((v) => ({ ...v, [field]: value }))
    setServerErrors((errs) => omit(errs, field))
  }

  const handleBlur = (field) => () => {
    if (values[field]) setShown((s) => ({ ...s, [field]: true }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (loading) return

    setShown(Object.fromEntries(FIELDS.map((f) => [f, true])))
    const firstInvalid = FIELDS.find((f) => errors[f])
    if (firstInvalid) return document.getElementById(`signup-${firstInvalid}`)?.focus()

    setStatus('loading')
    // A real form post. The browser reads the fields now, before React disables them.
    e.currentTarget.submit()
  }

  // One filled field with its label inside; the label floats up once the field has focus or text.
  const renderField = ({ field, label, type = 'text', autoComplete, toggle }) => {
    const error = errorFor(field)
    const isHidden = toggle && !visible[field]
    const noAutoFix = type === 'email' || field === 'student_id'
    return (
      <div className="login-field">
        <div className={`float-field${toggle ? ' has-toggle' : ''}${error ? ' has-error' : ''}`}>
          <input
            id={`signup-${field}`}
            name={field}
            type={toggle ? (isHidden ? 'password' : 'text') : type}
            autoComplete={autoComplete}
            autoCapitalize={noAutoFix ? 'none' : undefined}
            spellCheck={noAutoFix ? false : undefined}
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

  return (
    <div className="login-page">
      <main id="main" className="login-main">
        <BackHomeLink />

        <div className="login-panel signup-panel">
          <AuthLogo />

          <form
            className="login-form"
            method="post"
            action="/signup/"
            noValidate
            onSubmit={handleSubmit}
            aria-labelledby="signup-heading"
            aria-busy={loading}
          >
            <CsrfField />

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
              <RoleToggle
                value={values.role}
                onChange={(role) => setValues((v) => ({ ...v, role }))}
              />
              {renderField({ field: 'full_name', label: 'Full name', autoComplete: 'name' })}
              {renderField({
                field: 'email',
                label: 'Email address',
                type: 'email',
                autoComplete: 'email',
              })}
              {isStudent &&
                renderField({ field: 'student_id', label: 'Student ID', autoComplete: 'off' })}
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
            aria-describedby="signup-google-note"
            onClick={handleGoogle}
          >
            {status === 'google' ? <Icon name="loader" size={20} className="spin" /> : <GoogleLogo />}
            Google
          </button>
          <div id="signup-google-note" aria-live="polite">
            {googleNote && (
              <p className="login-note">
                <AuthIcon name="info" size={18} />
                <span>{googleNote}</span>
              </p>
            )}
          </div>

          <p className="login-switch">
            Already have an account? <a href="/login/">Log in instead</a>
          </p>
        </div>

        <p className="login-sr-only" role="status" aria-live="polite">
          {status === 'google'
            ? 'Opening Google sign in, please wait.'
            : loading
              ? 'Creating your account, please wait.'
              : ''}
        </p>
      </main>
    </div>
  )
}
