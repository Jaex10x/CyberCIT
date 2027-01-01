import { useRef, useState } from 'react'
import { read, write } from '../lib/storage.js'
import {
  generateProblem,
  generateRangeProblem,
  generateSameSubnetProblem,
  generateVlsmProblem,
  gradeHosts,
  gradeIp,
  gradeMask,
  gradePrefix,
  gradeSameSubnet,
  prefixToMask,
  subnetRange,
  usableHosts,
  vlsmFor,
} from '../lib/subnet.js'
import SubnetBreakdown from './SubnetBreakdown.jsx'

const BEST_KEY = 'cybercit.subnetBest'
const MODES = [
  { id: 'mask', label: 'Mask & hosts' },
  { id: 'range', label: 'Network range' },
  { id: 'same', label: 'Same subnet?' },
  { id: 'vlsm', label: 'VLSM sizing' },
]

function loadBest() {
  const n = read(BEST_KEY)
  return typeof n === 'number' && n > 0 ? n : 0
}

// Endless practice for subnetting: mask & hosts (with 3D breakdown), network range,
// same-subnet check, and VLSM prefix sizing.
export default function SubnetDrill() {
  const [mode, setMode] = useState('mask')
  const [row, setRow] = useState(0)
  const [best, setBest] = useState(loadBest)

  const record = (ok) => {
    const next = ok ? row + 1 : 0
    setRow(next)
    if (next > best) {
      setBest(next)
      write(BEST_KEY, next)
    }
  }

  return (
    <div className="drill">
      <div className="drill-modes" role="tablist" aria-label="Drill mode">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'mask' && <MaskDrill row={row} best={best} onResult={record} />}
      {mode === 'range' && <RangeDrill row={row} best={best} onResult={record} />}
      {mode === 'same' && <SameSubnetDrill row={row} best={best} onResult={record} />}
      {mode === 'vlsm' && <VlsmDrill row={row} best={best} onResult={record} />}
    </div>
  )
}

function Streak({ row, best }) {
  if (row === 0 && best === 0) return null
  return (
    <span className="drill-streak">
      {row > 0 && `${row} in a row`}
      {row > 0 && best > 0 && ' · '}
      {best > 0 && `Best: ${best}`}
    </span>
  )
}

function MaskDrill({ row, best, onResult }) {
  const [problem, setProblem] = useState(() => generateProblem())
  const [answers, setAnswers] = useState({ mask: '', hosts: '' })
  const [results, setResults] = useState(null)
  const [misses, setMisses] = useState(0)
  const [shown, setShown] = useState(false)
  const first = useRef(null)

  const solved = results?.mask.pass && results.hosts.pass

  const check = (e) => {
    e.preventDefault()
    if (solved || shown) return
    const next = { mask: gradeMask(answers.mask, problem.prefix), hosts: gradeHosts(answers.hosts, problem.prefix) }
    setResults(next)
    onResult(next.mask.pass && next.hosts.pass)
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
    <form className="drill-form" onSubmit={check}>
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
        <Streak row={row} best={best} />
      </div>
    </form>
  )
}

function RangeDrill({ row, best, onResult }) {
  const [problem, setProblem] = useState(() => generateRangeProblem())
  const [answers, setAnswers] = useState({ network: '', first: '', last: '', broadcast: '' })
  const [results, setResults] = useState(null)
  const [shown, setShown] = useState(false)
  const firstInput = useRef(null)

  const expected = subnetRange(problem.ip, problem.prefix)
  const solved = results && Object.values(results).every((r) => r.pass)

  const check = (e) => {
    e.preventDefault()
    if (solved || shown) return
    const next = {
      network: gradeIp(answers.network, expected.network, 'Network ID'),
      first: gradeIp(answers.first, expected.first, 'First usable IP'),
      last: gradeIp(answers.last, expected.last, 'Last usable IP'),
      broadcast: gradeIp(answers.broadcast, expected.broadcast, 'Broadcast address'),
    }
    setResults(next)
    onResult(Object.values(next).every((r) => r.pass))
  }

  const another = () => {
    setProblem((p) => generateRangeProblem(p.prefix))
    setAnswers({ network: '', first: '', last: '', broadcast: '' })
    setResults(null)
    setShown(false)
    firstInput.current?.focus()
  }

  const fields = [
    ['network', 'Network ID', expected.network],
    ['first', 'First usable IP', expected.first],
    ['last', 'Last usable IP', expected.last],
    ['broadcast', 'Broadcast address', expected.broadcast],
  ]

  return (
    <form className="drill-form" onSubmit={check}>
      <p className="drill-prompt">Find the subnet range that contains this host:</p>
      <p className="drill-problem">
        {problem.ip}<b>/{problem.prefix}</b>
      </p>
      <div className="drill-grid">
        {fields.map(([key, label, right], i) => (
          <div key={key} className="field">
            <label htmlFor={`range-${key}`}>{label}</label>
            <input
              id={`range-${key}`}
              ref={i === 0 ? firstInput : undefined}
              value={answers[key]}
              placeholder="192.168.1.0"
              inputMode="decimal"
              autoComplete="off"
              readOnly={solved || shown}
              aria-describedby={`range-${key}-result`}
              onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })}
            />
            <p id={`range-${key}-result`} role="status">
              {results?.[key]?.pass && <span className="is-right">{results[key].message}</span>}
              {results && !results[key].pass && (shown
                ? <>Answer: <b>{right}</b></>
                : <span className="is-wrong">{results[key].message}</span>)}
              {!results && shown && <>Answer: <b>{right}</b></>}
            </p>
          </div>
        ))}
      </div>
      {shown && (
        <p className="drill-explain">
          /{problem.prefix} has mask <code>{prefixToMask(problem.prefix)}</code> and a block size of <b>{expected.blockSize}</b> ({expected.usable} usable hosts). Subnets jump by {expected.blockSize}: the range is <code>{expected.network}</code> to <code>{expected.broadcast}</code>.
        </p>
      )}
      <div className="buttons">
        {solved || shown
          ? <button type="button" className="button" onClick={another}>Next one</button>
          : <button type="submit" className="button">Check</button>}
        {!solved && !shown && <button type="button" className="text-button" onClick={() => setShown(true)}>Show answer</button>}
        {!solved && !shown && <button type="button" className="text-button" onClick={another}>Skip</button>}
        <Streak row={row} best={best} />
      </div>
    </form>
  )
}

function SameSubnetDrill({ row, best, onResult }) {
  const [problem, setProblem] = useState(() => generateSameSubnetProblem())
  const [result, setResult] = useState(null)

  const pick = (choice) => {
    if (result) return
    const next = gradeSameSubnet(choice, problem.a, problem.b, problem.prefix)
    setResult({ ...next, choice })
    onResult(next.pass)
  }

  const another = () => {
    setProblem(generateSameSubnetProblem())
    setResult(null)
  }

  return (
    <div className="drill-form">
      <p className="drill-prompt">Are these two addresses in the same subnet?</p>
      <div className="drill-pair">
        <p><code>{problem.a}</code></p>
        <p><code>{problem.b}</code></p>
        <p className="drill-pair-mask">Mask: <b>/{problem.prefix}</b> ({prefixToMask(problem.prefix)})</p>
      </div>
      <div className="drill-choices" role="group" aria-label="Your answer">
        <button
          type="button"
          className={`button${result ? (result.choice === 'yes' ? (result.pass ? ' is-choice-right' : ' is-choice-wrong') : ' is-plain') : ' is-plain'}`}
          disabled={Boolean(result)}
          onClick={() => pick('yes')}
        >
          Yes, same subnet
        </button>
        <button
          type="button"
          className={`button${result ? (result.choice === 'no' ? (result.pass ? ' is-choice-right' : ' is-choice-wrong') : ' is-plain') : ' is-plain'}`}
          disabled={Boolean(result)}
          onClick={() => pick('no')}
        >
          No, different subnets
        </button>
      </div>
      <p role="status" className={result ? (result.pass ? 'is-right' : 'is-wrong') : undefined}>
        {result?.message}
      </p>
      <div className="buttons">
        {result
          ? <button type="button" className="button" onClick={another}>Next one</button>
          : <button type="button" className="text-button" onClick={another}>Skip</button>}
        <Streak row={row} best={best} />
      </div>
    </div>
  )
}

function VlsmDrill({ row, best, onResult }) {
  const [problem, setProblem] = useState(() => generateVlsmProblem())
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState(null)
  const [shown, setShown] = useState(false)
  const input = useRef(null)

  const right = vlsmFor(problem.needed)
  const solved = result?.pass

  const check = (e) => {
    e.preventDefault()
    if (solved || shown) return
    const next = gradePrefix(answer, problem.needed)
    setResult(next)
    onResult(next.pass)
  }

  const another = () => {
    setProblem((p) => generateVlsmProblem(p.needed))
    setAnswer('')
    setResult(null)
    setShown(false)
    input.current?.focus()
  }

  return (
    <form className="drill-form" onSubmit={check}>
      <p className="drill-prompt">What is the tightest CIDR prefix for this department?</p>
      <p className="drill-problem">
        <b>{problem.needed}</b> usable hosts
      </p>
      <div className="field">
        <label htmlFor="vlsm-prefix">Smallest CIDR prefix</label>
        <input
          id="vlsm-prefix"
          ref={input}
          value={answer}
          placeholder="/26"
          autoComplete="off"
          readOnly={solved || shown}
          aria-describedby="vlsm-result"
          onChange={(e) => setAnswer(e.target.value)}
        />
        <p id="vlsm-result" role="status">
          {result?.pass && <span className="is-right">{result.message}</span>}
          {result && !result.pass && !shown && <span className="is-wrong">{result.message}</span>}
          {shown && (
            <>Answer: <b>/{right.prefix}</b> ({right.mask}) gives {right.usable.toLocaleString('en-US')} usable hosts.</>
          )}
        </p>
      </div>
      {shown && (
        <p className="drill-explain">
          Find the smallest power of 2 where 2<sup>h</sup> − 2 ≥ {problem.needed}. Here h = {right.hostBits} (2<sup>{right.hostBits}</sup> − 2 = {right.usable}), so prefix = 32 − {right.hostBits} = <b>/{right.prefix}</b>.
        </p>
      )}
      <div className="buttons">
        {solved || shown
          ? <button type="button" className="button" onClick={another}>Next one</button>
          : <button type="submit" className="button">Check</button>}
        {!solved && !shown && <button type="button" className="text-button" onClick={() => setShown(true)}>Show answer</button>}
        {!solved && !shown && <button type="button" className="text-button" onClick={another}>Skip</button>}
        <Streak row={row} best={best} />
      </div>
    </form>
  )
}
