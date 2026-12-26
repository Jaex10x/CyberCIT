import { useEffect, useId, useRef, useState } from 'react'
import PlugPicture from '../components/PlugPicture.jsx'
import { ALL_LESSONS, labCount } from '../data/tracks.js'
import { askForReset, logIn, resetPassword, signUp, useAccount } from '../lib/account.js'
import { useDone } from '../lib/progress.js'
import { ROUTES } from '../routes.js'
import './auth.css'

// Sign up, log in, and a new password. One form at a time, next to the same picture.

const PLUG_MS = 1500 // time to see the cable go in

const required = {
  name: 'Write the name you want to see here.',
  email: 'Write your email address.',
  password: 'Write your password.',
}

export default function AuthPage({ page, id, back }) {
  const { status, user } = useAccount()
  const [values, setValues] = useState({ name: '', email: '', password: '', remember: true })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [welcome, setWelcome] = useState(null) // { title, text } once the cable is in
  const [sentTo, setSentTo] = useState('')
  const form = useRef(null)

  // Another form: what was typed stays, except the password.
  const [shown, setShown] = useState(page)
  if (shown !== page) {
    setShown(page)
    setErrors({})
    setSentTo('')
    setValues((v) => ({ ...v, password: '' }))
  }

  // The first field with a problem gets the focus.
  useEffect(() => {
    form.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [errors])

  useEffect(() => {
    if (!welcome) return
    const timer = setTimeout(() => window.location.replace(back === ROUTES.home ? ROUTES.account : back), PLUG_MS)
    return () => clearTimeout(timer)
  }, [welcome, back])

  const fields = { signup: ['name', 'email', 'password'], login: ['email', 'password'], forgot: ['email'], reset: ['password'] }[page]

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const empty = fields.filter((f) => !values[f].trim())
    if (empty.length > 0) return setErrors(Object.fromEntries(empty.map((f) => [f, required[f]])))
    setErrors({})
    setBusy(true)
    const [uid, token] = id.split('/')
    const result = await {
      signup: () => signUp(values),
      login: () => logIn(values),
      forgot: () => askForReset(values.email),
      reset: () => resetPassword(uid, token, values.password),
    }[page]()
    setBusy(false)
    if (!result.ok) return setErrors(result.errors)
    if (page === 'forgot') return setSentTo(values.email.trim())
    if (page === 'reset') return setSentTo('done')
    const first = result.user.name.split(' ')[0]
    setWelcome(page === 'signup' ? `You are connected, ${first}.` : `Welcome back, ${first}.`)
  }

  const field = (name, more) => (
    <TextField
      name={name}
      value={values[name]}
      error={errors[name]}
      onChange={(value) => setValues({ ...values, [name]: value })}
      {...more}
    />
  )
  const newPassword = field('password', { label: page === 'reset' ? 'New password' : 'Password', autoComplete: 'new-password', isNew: true })

  let content
  if (welcome) {
    content = <Message title={welcome} status />
  } else if (status === 'off') {
    content = (
      <Message title="Accounts are not available right now">
        <p className="auth-say">Lessons, labs and exercises work without one. This browser remembers what you finish.</p>
        <a className="button" href={back}>Continue without an account</a>
      </Message>
    )
  } else if (user && page !== 'reset' && !busy) {
    content = (
      <Message title={`You are logged in, ${user.name.split(' ')[0]}`}>
        <p className="auth-say">With {user.email}.</p>
        <a className="button" href={ROUTES.account}>Go to your account</a>
      </Message>
    )
  } else if (page === 'forgot' && sentTo) {
    content = (
      <Message title="Check your email" status>
        <p className="auth-say">
          If <strong>{sentTo}</strong> has an account, a link to choose a new password is on its way. It works once, for one hour.
        </p>
        <p className="auth-swap">
          Nothing there? Look in your spam folder, or{' '}
          <button type="button" className="text-button" onClick={() => setSentTo('')}>try another email</button>.
        </p>
      </Message>
    )
  } else if (page === 'reset' && sentTo) {
    content = (
      <Message title="Your password is changed" status>
        <p className="auth-say">Log in with the new one. Other devices are logged out.</p>
        <a className="button" href={ROUTES.login}>Log in</a>
      </Message>
    )
  } else {
    content = (
      <form ref={form} className="auth-form" onSubmit={submit} noValidate>
        <FormHead page={page} />
        {errors.form && (
          <p className="auth-problem" role="alert">
            {errors.form}
            {page === 'reset' && <> <a href={ROUTES.forgot}>Get a new link</a></>}
          </p>
        )}
        <div className="auth-fields">
          {fields.includes('name') && field('name', { label: 'Your name', autoComplete: 'name', maxLength: 150 })}
          {fields.includes('email') && field('email', { label: 'Email', type: 'email', autoComplete: 'email', maxLength: 254 })}
          {page === 'login' && field('password', { label: 'Password', autoComplete: 'current-password' })}
          {(page === 'signup' || page === 'reset') && newPassword}
        </div>
        {page === 'login' && (
          <div className="auth-remember">
            <label>
              <input type="checkbox" checked={values.remember} onChange={(e) => setValues({ ...values, remember: e.target.checked })} />
              Keep me logged in
            </label>
            <a href={ROUTES.forgot}>Forgot your password?</a>
          </div>
        )}
        <SubmitButton page={page} busy={busy} />
        {page === 'signup' && <p className="auth-swap">Already have an account? <a href={ROUTES.login}>Log in</a></p>}
        {page === 'login' && <p className="auth-swap">New here? <a href={ROUTES.signup}>Create a free account</a></p>}
        {page === 'forgot' && <p className="auth-swap">Remembered it? <a href={ROUTES.login}>Log in</a></p>}
      </form>
    )
  }

  const titles = { signup: 'Create an account', login: 'Log in', forgot: 'Forgot your password?', reset: 'Choose a new password' }
  const name = welcome ? user?.name : page === 'signup' ? values.name : ''
  return (
    <div className="auth">
      <title>{`${titles[page]} | CyberCIT`}</title>
      <PlugPicture
        name={(name ?? '').trim().split(/\s+/)[0]}
        filled={fields.filter((f) => values[f].trim()).length}
        plugged={Boolean(welcome)}
        light={welcome ? 'green' : errors.form ? 'red' : 'off'}
      />
      <div className="wrap auth-body">{content}</div>
    </div>
  )
}

function FormHead({ page }) {
  const done = useDone()
  const { finished } = labCount(done)
  const hasRead = ALL_LESSONS.some((l) => done.has(l.id))
  const [title, text] = {
    signup: ['Keep what you finish.', 'A free account saves your progress on every device, and the exercises you make yourself.'],
    login: ['Plug back in.', 'Your lessons, labs and exercises are where you left them.'],
    forgot: ['Forgot your password?', 'Write the email of your account. We send you a link to choose a new password.'],
    reset: ['Choose a new password', 'Use at least 8 characters. A short sentence is easy to remember and hard to guess.'],
  }[page]
  return (
    <div>
      <h1>{title}</h1>
      <p className="auth-say">{text}</p>
      {(finished > 0 || hasRead) && (page === 'signup' || page === 'login') && (
        <p className="auth-finished light is-done">
          {finished === 0
            ? 'Your place in the lessons comes with you.'
            : finished === 1
              ? 'The one lab you finished in this browser comes with you.'
              : `The ${finished} labs you finished in this browser come with you.`}
        </p>
      )}
    </div>
  )
}

function SubmitButton({ page, busy }) {
  const [label, working] = {
    signup: ['Create account', 'Creating your account…'],
    login: ['Log in', 'Logging in…'],
    forgot: ['Send the link', 'Sending…'],
    reset: ['Change password', 'Changing…'],
  }[page]
  return <button type="submit" className="button" aria-disabled={busy}>{busy ? working : label}</button>
}

function Message({ title, status, children }) {
  return (
    <div className="auth-form" role={status ? 'status' : undefined}>
      <h1>{title}</h1>
      {children}
    </div>
  )
}

function TextField({ name, label, value, error, onChange, type = 'text', isNew = false, ...more }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = name === 'password'
  const described = [error && `${id}-error`, isNew && `${id}-hint`].filter(Boolean).join(' ')
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input">
        <input
          id={id}
          name={name}
          type={isPassword && !visible ? 'password' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={described || undefined}
          autoCapitalize={name === 'name' ? 'words' : 'none'}
          spellCheck={false}
          {...more}
        />
        {isPassword && (
          <button type="button" aria-pressed={visible} aria-label="Show password" onClick={() => setVisible(!visible)}>
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {isNew && <p id={`${id}-hint`} className={`auth-hint light${value.length >= 8 ? ' is-done' : ''}`}>8 characters or more</p>}
      {error && <p id={`${id}-error`} className="auth-error">{error}</p>}
    </div>
  )
}
