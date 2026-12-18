// Pieces shared by the log in and sign up pages. Styles live in loginPage/login.css.
import Logo from './Logo.jsx'
import { getPageData } from '../lib/pageData.js'

// Icons the shared Icon component doesn't have (same Lucide-style 24×24 grid).
const AUTH_PATHS = {
  user: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </>
  ),
  mail: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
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

export function AuthIcon({ name, size = 20, className }) {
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
      {AUTH_PATHS[name]}
    </svg>
  )
}

export function GoogleLogo({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  )
}

export function FieldError({ id, message }) {
  // Always rendered so the live region exists before a message is added.
  return (
    <p id={id} className="login-error" aria-live="polite">
      {message && (
        <>
          <AuthIcon name="circleAlert" size={16} />
          <span>{message}</span>
        </>
      )}
    </p>
  )
}

// Logo centered at the top of the card; links back to the landing page.
export function AuthLogo() {
  return (
    <div className="login-logo">
      <Logo href="/" />
    </div>
  )
}

export function BackHomeLink() {
  return (
    <a className="login-back" href="/">
      <AuthIcon name="arrowLeft" size={18} />
      Back to home
    </a>
  )
}

// Django checks this token on every form post (CSRF protection).
export function CsrfField() {
  return <input type="hidden" name="csrfmiddlewaretoken" value={getPageData().csrfToken ?? ''} />
}

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'teacher', label: 'Teacher' },
]

// Student / Teacher switch: a pair of radio buttons styled as one pill.
export function RoleToggle({ value, onChange, legend = 'I am a' }) {
  return (
    <fieldset className="role-toggle">
      <legend className="login-sr-only">{legend}</legend>
      {ROLES.map((role) => (
        <label key={role.id} className="role-toggle-option">
          <input
            type="radio"
            name="role"
            value={role.id}
            checked={value === role.id}
            onChange={() => onChange(role.id)}
          />
          <span>{role.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
