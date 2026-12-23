import { useRef, useState } from 'react'
import { generateProblem, gradeHosts, gradeMask } from '../lib/subnet.js'

// Endless practice for subnet masks and host counts.
export default function SubnetDrill() {
  const [problem, setProblem] = useState(() => generateProblem())
  const [answers, setAnswers] = useState({ mask: '', hosts: '' })
  const [results, setResults] = useState(null)
  const [row, setRow] = useState(0)
  const first = useRef(null)

  const solved = results?.mask.pass && results.hosts.pass

  const check = (e) => {
    e.preventDefault()
    if (solved) return
    const next = { mask: gradeMask(answers.mask, problem.prefix), hosts: gradeHosts(answers.hosts, problem.prefix) }
    setResults(next)
    setRow(next.mask.pass && next.hosts.pass ? row + 1 : 0)
  }
  const another = () => {
    setProblem((p) => generateProblem(p.prefix))
    setAnswers({ mask: '', hosts: '' })
    setResults(null)
    first.current?.focus()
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
        readOnly={solved}
        aria-describedby={`subnet-${key}-result`}
        onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })}
      />
      <p id={`subnet-${key}-result`} role="status" className={results ? (results[key].pass ? 'is-right' : 'is-wrong') : undefined}>
        {results?.[key].message}
      </p>
    </div>
  )

  return (
    <form className="drill" onSubmit={check}>
      <p className="drill-problem">
        <span className="sh-sr-only">Network </span>{problem.network}<b>/{problem.prefix}</b>
      </p>
      {field('mask', 'Subnet mask', '255.255.255.0', first)}
      {field('hosts', 'Usable addresses', '254')}
      <div className="buttons">
        {solved
          ? <button type="button" className="button" onClick={another}>Next one</button>
          : <button type="submit" className="button">Check</button>}
        {!solved && <button type="button" className="text-button" onClick={another}>Skip</button>}
        {row > 0 && <span>{row} in a row</span>}
      </div>
    </form>
  )
}
