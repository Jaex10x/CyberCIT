import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import {
  INITIAL_PROBLEM,
  generateProblem,
  gradeHosts,
  gradeMask,
  prefixToMask,
  usableHosts,
} from '../lib/subnet.js'

const READY = { status: 'ready', message: '' }
const STATUS_LABEL = { ready: 'Ready', running: 'Running', pass: 'Passed', fail: 'Failed' }
const STATUS_ICON = { running: 'loader', pass: 'circleCheck', fail: 'circleX' }

export default function SubnetLab() {
  const [problem, setProblem] = useState(INITIAL_PROBLEM)
  // Pre-filled with the correct answers so visitors can see a passing run first.
  const [mask, setMask] = useState(prefixToMask(INITIAL_PROBLEM.prefix))
  const [hosts, setHosts] = useState(String(usableHosts(INITIAL_PROBLEM.prefix)))
  const [results, setResults] = useState({ mask: READY, hosts: READY })
  const timer = useRef(null)
  const maskInput = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const running = results.mask.status === 'running'
  const earned = results.mask.status === 'pass' && results.hosts.status === 'pass'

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
      <div className="lab-card-head">
        <span className="window-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="lab-card-title">Live Preview // Activity 1.1: IPv4 CIDR Lab</span>
        <span className={`pts-badge${earned ? ' is-earned' : ''}`}>
          <Icon name={earned ? 'circleCheck' : 'star'} size={14} />
          {earned ? '+100 earned' : '+100 pts'}
        </span>
      </div>

      <form className="lab-card-body" onSubmit={runTests} noValidate>
        <div className="lab-prompt">
          <p className="lab-prompt-label">Try it live: Subnetting Auto-Grader</p>
          <p>
            Given subnet{' '}
            <code>
              {problem.network}/{problem.prefix}
            </code>
            , find the dotted-decimal subnet mask and the usable host count, then click{' '}
            <strong>Run Test Cases</strong>.
          </p>
        </div>

        <div className="lab-fields">
          <div className="field">
            <label htmlFor="lab-mask">Subnet Mask (/{problem.prefix})</label>
            <input
              ref={maskInput}
              id="lab-mask"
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
            <label htmlFor="lab-hosts">Usable Host Count</label>
            <input
              id="lab-hosts"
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
            <span className="lab-help">Edit the values above to try a pass or a fail.</span>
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
