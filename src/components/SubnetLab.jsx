import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import {
  generateProblem,
  gradeHosts,
  gradeMask,
  prefixToMask,
  usableHosts,
} from '../lib/subnet.js'

// By default this is a static picture of a finished lab run (landing page hero):
// the answers are filled in and both test cases have passed. With `interactive`
// it becomes a working auto-grader with its own practice problems.
const EXAMPLE = { network: '172.19.91.128', prefix: 27 }
const MASK = prefixToMask(EXAMPLE.prefix)
const HOSTS = String(usableHosts(EXAMPLE.prefix))

const TESTS = [
  {
    name: `Test Case 1: Subnet Mask for /${EXAMPLE.prefix}`,
    message: gradeMask(MASK, EXAMPLE.prefix).message,
  },
  {
    name: `Test Case 2: Usable Host Count for /${EXAMPLE.prefix}`,
    message: gradeHosts(HOSTS, EXAMPLE.prefix).message,
  },
]

export default function SubnetLab({
  title = 'Preview // Activity 1.1: IPv4 CIDR Lab',
  promptLabel = 'Example: Subnetting Auto-Grader',
  idPrefix = 'lab',
  showPoints = true,
  interactive = false,
}) {
  if (interactive) {
    return (
      <LiveLab title={title} promptLabel={promptLabel} idPrefix={idPrefix} showPoints={showPoints} />
    )
  }

  return (
    <div className="lab-card">
      <LabHead title={title}>
        {showPoints && (
          <span className="pts-badge is-earned">
            <Icon name="circleCheck" size={14} />
            +100 earned
          </span>
        )}
      </LabHead>

      <div className="lab-card-body">
        <div className="lab-prompt">
          <p className="lab-prompt-label">{promptLabel}</p>
          <p>
            Given subnet{' '}
            <code>
              {EXAMPLE.network}/{EXAMPLE.prefix}
            </code>
            , find the dotted-decimal subnet mask and the usable host count. The auto-grader
            checks each answer with <strong>test cases</strong>.
          </p>
        </div>

        <dl className="lab-fields">
          <div className="field">
            <dt className="field-label">Subnet Mask (/{EXAMPLE.prefix})</dt>
            <dd className="field-value">{MASK}</dd>
          </div>
          <div className="field">
            <dt className="field-label">Usable Host Count</dt>
            <dd className="field-value">{HOSTS}</dd>
          </div>
        </dl>

        <div className="lab-actions">
          <span className="lab-help">Example run with the correct answers.</span>
          {/* Looks like the lab's button, but this preview is a picture, not a control. */}
          <span className="btn btn-success lab-run" aria-hidden="true">
            <Icon name="play" size={16} />
            Run Test Cases
          </span>
        </div>

        <ul className="test-list">
          {TESTS.map(({ name, message }) => (
            <li key={name} className="test-case is-pass">
              <div className="test-case-row">
                <span className="test-case-name">{name}</span>
                <span className="status is-pass">
                  <Icon name="circleCheck" size={13} />
                  Passed
                </span>
              </div>
              <p className="test-case-msg">{message}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function LabHead({ title, children }) {
  return (
    <div className="lab-card-head">
      <span className="window-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="lab-card-title">{title}</span>
      {children}
    </div>
  )
}

const READY = { status: 'ready', message: '' }
const STATUS_LABEL = { ready: 'Ready', running: 'Running', pass: 'Passed', fail: 'Failed' }
const STATUS_ICON = { running: 'loader', pass: 'circleCheck', fail: 'circleX' }
const FIRST_PROBLEM = { network: '192.168.40.64', prefix: 26 }

function LiveLab({ title, promptLabel, idPrefix, showPoints }) {
  const [problem, setProblem] = useState(FIRST_PROBLEM)
  const [mask, setMask] = useState('')
  const [hosts, setHosts] = useState('')
  const [results, setResults] = useState({ mask: READY, hosts: READY })
  const timer = useRef(null)
  const maskInput = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const running = results.mask.status === 'running'
  const passed = results.mask.status === 'pass' && results.hosts.status === 'pass'

  const runTests = (e) => {
    e.preventDefault()
    if (running) return
    setResults({ mask: { status: 'running', message: '' }, hosts: { status: 'running', message: '' } })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const m = gradeMask(mask, problem.prefix)
      const h = gradeHosts(hosts, problem.prefix)
      setResults({
        mask: { status: m.pass ? 'pass' : 'fail', message: m.message },
        hosts: { status: h.pass ? 'pass' : 'fail', message: h.message },
      })
    }, 550)
  }

  const newProblem = () => {
    clearTimeout(timer.current)
    setProblem((p) => generateProblem(p.prefix))
    setMask('')
    setHosts('')
    setResults({ mask: READY, hosts: READY })
    maskInput.current?.focus()
  }

  const edit = (key, setter) => (e) => {
    setter(e.target.value)
    if (results[key].status !== 'ready' && !running) {
      setResults((r) => ({ ...r, [key]: READY }))
    }
  }

  const tests = [
    { key: 'mask', name: `Test Case 1: Subnet Mask for /${problem.prefix}` },
    { key: 'hosts', name: `Test Case 2: Usable Host Count for /${problem.prefix}` },
  ]

  return (
    <div className="lab-card">
      <LabHead title={title}>
        {showPoints && (
          <span className={`pts-badge${passed ? ' is-earned' : ''}`}>
            <Icon name={passed ? 'circleCheck' : 'star'} size={14} />
            {passed ? '+100 earned' : '+100 pts'}
          </span>
        )}
      </LabHead>

      <form className="lab-card-body" onSubmit={runTests} noValidate>
        <div className="lab-prompt">
          <p className="lab-prompt-label">{promptLabel}</p>
          <p>
            Given subnet{' '}
            <code>
              {problem.network}/{problem.prefix}
            </code>
            , find the dotted-decimal subnet mask and the usable host count, then select{' '}
            <strong>Run Test Cases</strong>.
          </p>
        </div>

        <div className="lab-fields">
          <div className="field">
            <label className="field-label" htmlFor={`${idPrefix}-mask`}>
              Subnet Mask (/{problem.prefix})
            </label>
            <input
              ref={maskInput}
              id={`${idPrefix}-mask`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck="false"
              placeholder="255.255.255.0"
              value={mask}
              onChange={edit('mask', setMask)}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor={`${idPrefix}-hosts`}>
              Usable Host Count
            </label>
            <input
              id={`${idPrefix}-hosts`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="254"
              value={hosts}
              onChange={edit('hosts', setHosts)}
            />
          </div>
        </div>

        <div className="lab-actions">
          <div className="lab-actions-left">
            <span className="lab-help">Try a right or a wrong answer.</span>
            <button type="button" className="link-btn" onClick={newProblem}>
              <Icon name="refresh" size={14} />
              Generate new subnet
            </button>
          </div>
          <button type="submit" className="btn btn-success" disabled={running}>
            <Icon name={running ? 'loader' : 'play'} size={16} className={running ? 'spin' : undefined} />
            {running ? 'Running…' : 'Run Test Cases'}
          </button>
        </div>

        <ul className="test-list" aria-live="polite">
          {tests.map(({ key, name }) => {
            const { status, message } = results[key]
            return (
              <li key={key} className={`test-case is-${status}`}>
                <div className="test-case-row">
                  <span className="test-case-name">{name}</span>
                  <span className={`status is-${status}`}>
                    {STATUS_ICON[status] && (
                      <Icon
                        name={STATUS_ICON[status]}
                        size={13}
                        className={status === 'running' ? 'spin' : undefined}
                      />
                    )}
                    {STATUS_LABEL[status]}
                  </span>
                </div>
                {message && <p className="test-case-msg">{message}</p>}
              </li>
            )
          })}
        </ul>
      </form>
    </div>
  )
}
