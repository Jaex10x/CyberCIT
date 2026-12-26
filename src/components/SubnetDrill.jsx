import { useRef, useState } from 'react'
import { generateProblem, gradeHosts, gradeMask, prefixToMask, usableHosts } from '../lib/subnet.js'
import SubnetBreakdown from './SubnetBreakdown.jsx'

// Endless practice for subnet masks and host counts. After a wrong answer the student can
// ask for a breakdown of the right one, and a second wrong answer opens it.
export default function SubnetDrill() {
  const [problem, setProblem] = useState(() => generateProblem())
  const [answers, setAnswers] = useState({ mask: '', hosts: '' })
  const [results, setResults] = useState(null)
  const [misses, setMisses] = useState(0)
  const [shown, setShown] = useState(false) // the breakdown is open
  const [row, setRow] = useState(0)
  const first = useRef(null)

  const solved = results?.mask.pass && results.hosts.pass

  const check = (e) => {
    e.preventDefault()
    if (solved || shown) return
    const next = { mask: gradeMask(answers.mask, problem.prefix), hosts: gradeHosts(answers.hosts, problem.prefix) }
    setResults(next)
    setRow(next.mask.pass && next.hosts.pass ? row + 1 : 0)
    if (next.mask.wrong || next.hosts.wrong) {
      setMisses(misses + 1)
      setShown(misses > 0)
    }
  }
  const another = () => {
    setProblem((p) => generateProblem(p.prefix))
    setAnswers({ mask: '', hosts: '' })
    setResults(null)
    setMisses(0)
    setShown(false)
    first.current?.focus()
  }

  const right = { mask: prefixToMask(problem.prefix), hosts: usableHosts(problem.prefix).toLocaleString('en-US') }
  const note = (key) => {
    if (!results) return null
    if (results[key].pass) return <span className="is-right">{results[key].message}</span>
    if (shown) return <>The answer is <b>{right[key]}</b></>
    return <span className="is-wrong">{results[key].message}</span>
  }

  const field = (key, label, placeholder, ref) => (
    <div className="field">
      <label htmlFor={`subnet-${key}`}>{label}</label>
      <input
        id={`subnet-${key}`}
        ref={ref}
        value={answers[key]}
        placeholder={placeholder}
        inputMode="decimal"
        autoComplete="off"
        readOnly={solved || shown}
        aria-describedby={`subnet-${key}-result`}
        onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })}
      />
      <p id={`subnet-${key}-result`} role="status">{note(key)}</p>
    </div>
  )

  return (
    <form className="drill" onSubmit={check}>
      <p className="drill-problem">
        <span className="sh-sr-only">Network </span>{problem.network}<b>/{problem.prefix}</b>
      </p>
      {field('mask', 'Subnet mask', '255.255.255.0', first)}
      {field('hosts', 'Usable addresses', '254')}
      {shown && <SubnetBreakdown prefix={problem.prefix} answers={answers} start={results.mask.pass ? 2 : 0} />}
      <div className="buttons">
        {solved || shown
          ? <button type="button" className="button" onClick={another}>Next one</button>
          : <button type="submit" className="button">Check</button>}
        {misses > 0 && !solved && !shown && <button type="button" className="text-button" onClick={() => setShown(true)}>Show me how</button>}
        {!solved && !shown && <button type="button" className="text-button" onClick={another}>Skip</button>}
        {row > 0 && <span>{row} in a row</span>}
      </div>
    </form>
  )
}
