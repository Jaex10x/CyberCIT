import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import VirtualMachine from '../components/VirtualMachine.jsx'
import { LAB_GUIDES } from '../data/labs.js'
import { createMachine } from '../lib/vm/machine.js'
import { ALL_UNITS, STUDENT_ROUTES } from './progress.js'
import './LabPage.css'

// Hands-on lab (#/lab/:id): steps from data/labs.js beside a simulated machine.
// Class names start with lb-.

// Labs in progress, so leaving the page and coming back keeps the work. Like the
// rest of the preview, a page refresh clears them.
const sessions = new Map()
let nextSessionKey = 1

// `results` holds the latest check of each step, by step index.
const newSession = () => ({ key: nextSessionKey++, machine: createMachine(), step: 0, results: {} })

export default function LabPage({ id, onPass }) {
  const guide = LAB_GUIDES[id]
  const unit = ALL_UNITS.find((u) => u.activities.some((a) => a.id === id))
  const index = unit.activities.findIndex((a) => a.id === id)
  const lab = unit.activities[index]
  const next = unit.activities[index + 1]

  const [session, setSession] = useState(() => sessions.get(id) ?? newSession())
  const { machine, step, results } = session
  const { steps } = guide
  const finished = isFinished(steps, results)

  const update = (changes) => {
    const updated = { ...session, ...changes }
    sessions.set(id, updated)
    setSession(updated)
  }

  // Put the keyboard and screen reader on a step when it opens, not on page load.
  const heading = useRef(null)
  const shownStep = useRef(step)
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'nearest' })
  }, [step])

  const check = () => {
    const updated = { ...results, [step]: steps[step].check(machine) }
    update({ results: updated })
    if (!finished && isFinished(steps, updated)) onPass(lab)
  }

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <a className="sh-back" href={STUDENT_ROUTES.skillTree(unit.id)}>
        <Icon name="arrowLeft" size={16} />
        {unit.tab} skill tree
      </a>

      <header className="lb-head">
        <p className="sh-eyebrow">
          Unit {unit.number} · {unit.tab} · {lab.code}
        </p>
        <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
          {lab.title}
        </h1>
        <p className="sh-lead">{guide.summary}</p>
        <p className="sh-item-meta lb-meta">
          <span className="sh-tag is-green">{lab.difficulty}</span>
          <span className={`pts-badge${finished ? ' is-earned' : ''}`}>
            {finished && <Icon name="circleCheck" size={14} />}+{lab.points} {finished ? 'earned' : 'pts'}
          </span>
        </p>
      </header>

      <div className="lb-layout">
        <div className="lb-guide">
          <StepNav steps={steps} step={step} results={results} onSelect={(i) => update({ step: i })} />
          {step < steps.length ? (
            <Step
              key={step}
              step={steps[step]}
              number={step + 1}
              total={steps.length}
              result={results[step]}
              headingRef={heading}
              onCheck={check}
              onBack={step > 0 ? () => update({ step: step - 1 }) : null}
              onNext={() => update({ step: step + 1 })}
            />
          ) : (
            <Summary
              guide={guide}
              results={results}
              finished={finished}
              next={next}
              headingRef={heading}
              onSelect={(i) => update({ step: i })}
            />
          )}
        </div>

        <div className="lb-machine">
          <VirtualMachine
            key={session.key}
            machine={machine}
            title={`${lab.code} // practice machine`}
            actions={<ResetButton onReset={() => update(newSession())} />}
          />
        </div>
      </div>
    </section>
  )
}

const isFinished = (steps, results) => steps.every((s, i) => !s.testCase || results[i]?.pass)

function StepNav({ steps, step, results, onSelect }) {
  const items = [...steps.map((s) => s.title), 'Summary']
  return (
    <nav aria-label="Lab steps">
      <ol className="lb-steps">
        {items.map((title, i) => {
          const isSummary = i === steps.length
          const done = results[i]?.pass
          return (
            <li key={title}>
              <button
                type="button"
                className={`lb-step-btn${done ? ' is-done' : ''}`}
                aria-current={i === step ? 'step' : undefined}
                title={title}
                onClick={() => onSelect(i)}
              >
                <span aria-hidden="true">
                  {done ? <Icon name="check" size={14} /> : isSummary ? <Icon name="award" size={15} /> : i + 1}
                </span>
                <span className="sh-sr-only">
                  {isSummary ? title : `Step ${i + 1}: ${title}`}
                  {done && ' (done)'}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function Step({ step, number, total, result, headingRef, onCheck, onBack, onNext }) {
  return (
    <article className="lb-step" aria-labelledby="lb-step-title">
      <p className="sh-eyebrow">
        Step {number} of {total}
      </p>
      <h2 id="lb-step-title" ref={headingRef} tabIndex={-1} className="lb-step-title">
        {step.title}
      </h2>

      {step.blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}

      <details className="lb-hint">
        <summary>Need a hint?</summary>
        <p>{step.hint}</p>
      </details>

      <div role="status">{result && <Result name={step.testCase ?? step.title} result={result} />}</div>

      <div className="lb-actions">
        {onBack && (
          <button type="button" className="btn btn-outline" onClick={onBack}>
            Back
          </button>
        )}
        {result?.pass ? (
          <button type="button" className="btn btn-primary" onClick={onNext}>
            Continue
            <Icon name="arrowRight" size={16} />
          </button>
        ) : (
          <button type="button" className="btn btn-success" onClick={onCheck}>
            <Icon name="circleCheck" size={16} />
            Check step
          </button>
        )}
      </div>
    </article>
  )
}

// One graded check, drawn like the test cases of the other labs.
function Result({ name, result }) {
  const state = result ? (result.pass ? 'pass' : 'fail') : 'ready'
  return (
    <div className={`test-case is-${state}`}>
      <div className="test-case-row">
        <span className="test-case-name">{name}</span>
        <span className={`status is-${state}`}>
          {result && <Icon name={result.pass ? 'circleCheck' : 'circleX'} size={13} />}
          {{ pass: 'Passed', fail: 'Not yet', ready: 'Not checked' }[state]}
        </span>
      </div>
      {result && <p className="test-case-msg">{result.message}</p>}
    </div>
  )
}

function Summary({ guide, results, finished, next, headingRef, onSelect }) {
  const graded = guide.steps.map((s, i) => ({ ...s, index: i })).filter((s) => s.testCase)
  const left = graded.filter((s) => !results[s.index]?.pass)
  return (
    <article className="lb-step" aria-labelledby="lb-step-title">
      <p className="sh-eyebrow">Summary</p>
      <h2 id="lb-step-title" ref={headingRef} tabIndex={-1} className="lb-step-title">
        {finished ? 'Lab passed' : 'Almost there'}
      </h2>
      <p className="lb-p">
        {finished
          ? `All ${graded.length} test cases passed. Here is what you practiced:`
          : `${graded.length - left.length} of ${graded.length} test cases passed. Check the remaining steps to pass the lab.`}
      </p>

      {finished && (
        <ul className="ls-list">
          {guide.recap.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}

      <ul className="test-list">
        {graded.map((s) => (
          <li key={s.title}>
            <Result name={s.testCase} result={results[s.index]} />
          </li>
        ))}
      </ul>

      <div className="lb-actions">
        {!finished && (
          <button type="button" className="btn btn-primary" onClick={() => onSelect(left[0].index)}>
            Go to step {left[0].index + 1}
            <Icon name="arrowRight" size={16} />
          </button>
        )}
      </div>

      {finished && next && (
        <a className="ls-next" href={next.href}>
          <span className="ls-next-kicker">Up next</span>
          <span className="ls-next-title">
            {next.type === 'lab' ? next.code : `Lesson ${next.code}`}: {next.title}
          </span>
          <Icon name="arrowRight" size={18} />
        </a>
      )}
    </article>
  )
}

function Block({ block: b }) {
  switch (b.type) {
    case 'p':
      return <p className="lb-p">{b.text}</p>
    case 'command':
      return <Command text={b.text} terminal={b.terminal} />
    case 'output':
      return (
        <pre className="lb-output" aria-label="Example output" tabIndex={0}>
          {b.text}
        </pre>
      )
    case 'list':
      return (
        <dl className="lb-options">
          {b.items.map(([term, text]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )
    case 'note':
      return (
        <aside className="ls-callout">
          <p className="ls-callout-title">{b.title}</p>
          <p>{b.text}</p>
        </aside>
      )
    default:
      return null
  }
}

const COPIED_MS = 2000

function Command({ text, terminal }) {
  const [label, setLabel] = useState('Copy')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    let done = 'Copied'
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      done = 'Copy failed' // No clipboard access: the student can still select the text.
    }
    setLabel(done)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLabel('Copy'), COPIED_MS)
  }

  return (
    <div className="lb-command">
      {terminal && <p className="lb-command-where">Terminal {terminal}</p>}
      <code>{text}</code>
      <button type="button" onClick={copy}>
        <span aria-live="polite">{label}</span>
        <span className="sh-sr-only">: {text}</span>
      </button>
    </div>
  )
}

function ResetButton({ onReset }) {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button type="button" className="link-btn" onClick={() => setAsking(true)}>
        <Icon name="refresh" size={14} />
        Reset machine
      </button>
    )
  }
  return (
    <span className="lb-reset" role="group" aria-label="Reset machine">
      Erase files and start over?
      <button
        type="button"
        className="link-btn lb-reset-yes"
        onClick={() => {
          setAsking(false)
          onReset()
        }}
      >
        Reset
      </button>
      <button type="button" className="link-btn" autoFocus onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  )
}
