import { useEffect, useState } from 'react'
import Icon from '../components/Icon.jsx'
import {
  AuthLogo,
  BackHomeLink,
  CsrfField,
  FieldError,
  GoogleLogo,
  RoleToggle,
} from '../components/AuthParts.jsx'
import { getPageData } from '../lib/pageData.js'
import '../App.css'
import '../loginPage/login.css'
import './signup.css'

// /signup/google/: the first Google sign in for an email with no account yet.
// Django (backend api/views.py google_signup_view) already knows the Google
// email; this page asks for the rest. The form posts back to Django, which
// sends the page back with errors, or signs the new user in.
const FIELDS = ['full_name', 'student_id']

function validate({ role, full_name, student_id }) {
  const errors = {}
  if (!full_name.trim()) errors.full_name = 'Please enter your full name.'
  if (role === 'student' && !student_id.trim()) errors.student_id = 'Please enter your student ID.'
  return errors
}

export default function GoogleSignup() {
  const [page] = useState(getPageData)
  const google = page.google ?? {}
  const sent = page.form?.values ?? {}
  const [values, setValues] = useState({
    role: sent.role === 'teacher' ? 'teacher' : 'student',
    full_name: sent.full_name ?? google.fullName ?? '',
    student_id: sent.student_id ?? '',
  })
  const [serverErrors, setServerErrors] = useState(page.form?.errors ?? {})
  const [shown, setShown] = useState(() =>
    Object.fromEntries(Object.keys(page.form?.errors ?? {}).map((f) => [f, true])),
  )
  const [status, setStatus] = useState('idle') // idle | loading

  const errors = validate(values)
  const errorFor = (field) => (shown[field] ? errors[field] || serverErrors[field] : undefined)
  const loading = status === 'loading'
  const isStudent = values.role === 'student'

  useEffect(() => {
    document.title = 'Finish signing up | CyberCIT'
    const onShow = (e) => e.persisted && setStatus('idle')
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  useEffect(() => {
    const firstFlagged = FIELDS.find((f) => page.form?.errors?.[f])
    if (firstFlagged) document.getElementById(`gsignup-${firstFlagged}`)?.focus()
  }, [page])

  const handleChange = (field) => (e) => {
    const { value } = e.target
    setValues((v) => ({ ...v, [field]: value }))
    setServerErrors((errs) => {
      const copy = { ...errs }
      delete copy[field]
      delete copy.form
      return copy
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (loading) return
    setShown({ full_name: true, student_id: true })
    const firstInvalid = FIELDS.find((f) => errors[f] && (f !== 'student_id' || isStudent))
    if (firstInvalid) return document.getElementById(`gsignup-${firstInvalid}`)?.focus()
    setStatus('loading')
    e.currentTarget.submit()
  }

  const renderField = ({ field, label, autoComplete }) => {
    const error = errorFor(field)
    return (
      <div className="login-field">
        <div className={`float-field${error ? ' has-error' : ''}`}>
          <input
            id={`gsignup-${field}`}
            name={field}
            type="text"
            autoComplete={autoComplete}
            autoCapitalize={field === 'student_id' ? 'none' : undefined}
            spellCheck={field === 'student_id' ? false : undefined}
            placeholder=" "
            required
            value={values[field]}
            onChange={handleChange(field)}
            onBlur={() => values[field] && setShown((s) => ({ ...s, [field]: true }))}
            aria-invalid={Boolean(error)}
            aria-describedby={`gsignup-${field}-error`}
          />
          <label htmlFor={`gsignup-${field}`}>
            {label}
            <span className="float-required" aria-hidden="true">
              *
            </span>
          </label>
        </div>
        <FieldError id={`gsignup-${field}-error`} message={error} />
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
            action="/signup/google/"
            noValidate
            onSubmit={handleSubmit}
            aria-labelledby="gsignup-heading"
            aria-busy={loading}
          >
            <CsrfField />

            <h1 id="gsignup-heading" className="login-heading">
              Finish signing up
            </h1>
            <p className="login-sub">
              <GoogleLogo size={18} /> Signed in with Google as <strong>{google.email}</strong>
            </p>

            <fieldset className="login-fieldset signup-fieldset" disabled={loading}>
              <RoleToggle
                value={values.role}
                onChange={(role) => setValues((v) => ({ ...v, role }))}
              />
              {renderField({ field: 'full_name', label: 'Full name', autoComplete: 'name' })}
              {isStudent &&
                renderField({ field: 'student_id', label: 'Student ID', autoComplete: 'off' })}
              <FieldError id="gsignup-form-error" message={serverErrors.form} />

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

          <p className="login-switch">
            Not you? <a href="/login/">Use a different account</a>
          </p>
        </div>
      </main>
    </div>
  )
}
