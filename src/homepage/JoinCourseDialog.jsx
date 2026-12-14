import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { CLASS_CODE_RE } from './progress.js'

// Uppercase, letters and numbers only, dash after the 3rd character: AAA-XXXX.
function formatCode(raw) {
  const chars = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)
  return chars.length > 3 ? `${chars.slice(0, 3)}-${chars.slice(3)}` : chars
}

function check(code, courses, enrolledCodes) {
  if (!code) return { error: 'Enter the class code your teacher shared.' }
  if (!CLASS_CODE_RE.test(code)) {
    return {
      error: 'Class codes are 3 letters, a dash, then 4 letters or numbers, like NSF-24A1.',
    }
  }
  const course = courses.find((c) => c.code === code)
  if (!course) return { error: `No course uses the code ${code}. Check it with your teacher.` }
  if (enrolledCodes.includes(code)) return { error: `You’re already in ${course.name}.` }
  return { course }
}

export default function JoinCourseDialog({ open, onClose, onJoin, enrolledCodes, courses }) {
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) {
      dialog.showModal()
      inputRef.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  // Fires for Esc, the close button, a backdrop click and a successful join.
  const handleClose = () => {
    setCode('')
    setError('')
    onClose()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const result = check(code, courses, enrolledCodes)
    if (result.error) {
      setError(result.error)
      inputRef.current?.focus()
      return
    }
    onJoin(result.course)
  }

  const pickSample = (sample) => {
    setCode(sample)
    setError('')
    inputRef.current?.focus()
  }

  return (
    <dialog
      ref={dialogRef}
      className="sh-dialog"
      aria-labelledby="sh-join-title"
      aria-describedby="sh-join-desc"
      onClose={handleClose}
      onClick={(e) => e.target === e.currentTarget && dialogRef.current.close()}
    >
      <form className="sh-dialog-inner" onSubmit={handleSubmit} noValidate>
        <div className="lab-card-head sh-dialog-head">
          <span className="window-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="lab-card-title" aria-hidden="true">
            enroll --class-code
          </span>
          <button
            type="button"
            className="sh-icon-btn"
            aria-label="Close"
            onClick={() => dialogRef.current.close()}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="sh-dialog-body">
          <h2 id="sh-join-title" className="sh-dialog-title">
            Join a course
          </h2>
          <label className="sh-code-label" htmlFor="sh-class-code">
            Class code
          </label>
          <div className={`sh-code-field${error ? ' has-error' : ''}`}>
            <span className="sh-code-prompt" aria-hidden="true">
              $
            </span>
            <input
              ref={inputRef}
              id="sh-class-code"
              name="classCode"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={8}
              placeholder="AAA-XXXX"
              value={code}
              onChange={(e) => {
                setCode(formatCode(e.target.value))
                if (error) setError('')
              }}
              aria-invalid={Boolean(error)}
              aria-describedby="sh-class-code-hint sh-class-code-error"
            />
          </div>
          <p id="sh-class-code-hint" className="sh-code-hint">
            3 letters, a dash, then 4 letters or numbers.
          </p>
          <p id="sh-class-code-error" className="sh-field-error" aria-live="polite">
            {error && (
              <>
                <Icon name="circleX" size={16} />
                {error}
              </>
            )}
          </p>
        </div>

        <div className="sh-dialog-foot">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => dialogRef.current.close()}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            <Icon name="circlePlus" size={18} />
            Join course
          </button>
        </div>
      </form>
    </dialog>
  )
}
