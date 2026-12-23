import { useEffect, useRef, useState } from 'react'
import FileManager from '../components/FileManager.jsx'
import Icon from '../components/Icon.jsx'
import { DesktopIcon, Taskbar, Window } from '../components/LinuxDesktop.jsx'
import VirtualMachine from '../components/VirtualMachine.jsx'
import { LAB_GUIDES } from '../data/labs.js'
import { TRACKS } from '../data/tracks.js'
import { createMachine } from '../lib/vm/machine.js'
import { markDone, useDone } from '../lib/progress.js'
import { ROUTES } from '../routes.js'
import './machine.css'

// The simulated Linux machine (#/machine, or #/machine/:labId with a lab open). It fills
// the screen: a boot log, then a desktop with a terminal, a file manager, and the lab
// steps, which check the work. All labs share one machine. Class names start with lb-.

// The machine keeps running while the site is open. A page refresh starts a new one.
// `results` holds the latest check of each step: { [labId]: { [step]: { pass, message } } }.
let nextKey = 1
const newSession = (booted) => ({ key: nextKey++, machine: createMachine(), booted, steps: {}, results: {} })
let saved = null

const PLACES = {
  terminal: { left: '116px', top: '4%', width: 'min(58%, 860px)', height: '78%' },
  files: { left: '22%', top: '14%', width: 'min(46%, 620px)', height: '60%' },
  steps: { left: 'calc(100% - min(37%, 480px) - 20px)', top: '4%', width: 'min(37%, 480px)', height: '90%' },
}

export default function MachinePage({ id }) {
  const labId = Object.hasOwn(LAB_GUIDES, id) ? id : null
  const [session, setSession] = useState(() => (saved ??= newSession(false)))
  const [open, setOpen] = useState({ terminal: true, files: false, steps: true })
  // Small screens show one window at a time. The steps come first there.
  const [small] = useState(() => window.matchMedia('(max-width: 860px)').matches)
  const [stack, setStack] = useState(['files', 'terminal', 'steps']) // the last one is on top
  const { machine, booted } = session

  const update = (changes) => setSession((s) => (saved = { ...s, ...changes }))
  const raise = (name) => setStack((s) => (s.at(-1) === name ? s : [...s.filter((n) => n !== name), name]))
  const show = (name) => {
    setOpen((o) => ({ ...o, [name]: true }))
    raise(name)
  }

  const frame = (name, title) => ({
    id: name,
    title,
    place: PLACES[name],
    order: stack.indexOf(name) + 1,
    hidden: !open[name],
    onFocus: () => raise(name),
    onClose: () => setOpen((o) => ({ ...o, [name]: false })),
  })

  const windows = [
    { id: 'terminal', icon: 'terminal', label: 'Terminal' },
    { id: 'files', icon: 'folder', label: 'Files' },
    { id: 'steps', icon: 'clipboardList', label: 'Labs' },
  ].map((w) => ({
    ...w,
    open: open[w.id],
    show: () => show(w.id),
    // Like on a real desktop: a click brings a covered window up, and hides the top one.
    toggle: () => (open[w.id] && stack.filter((n) => open[n]).at(-1) === w.id ? setOpen({ ...open, [w.id]: false }) : show(w.id)),
  }))
  const exitHref = labId ? ROUTES.topic(LAB_GUIDES[labId].track) : ROUTES.home

  return (
    <div className="lb-full" data-theme="linux">
      <title>{`${labId ? LAB_GUIDES[labId].title : 'Linux machine'} | CyberCIT`}</title>
      <h1 className="sh-sr-only">{labId ? LAB_GUIDES[labId].title : 'Linux machine'}</h1>
      {!booted ? (
        <Boot key={session.key} onDone={() => update({ booted: true })} />
      ) : (
        <>
          <div className="lb-desktop lx-wallpaper">
            <div className="lb-icons">
              {windows.map((w) => <DesktopIcon key={w.id} icon={w.icon} label={w.label} onOpen={w.show} />)}
              <DesktopIcon icon="logOut" label="Exit" href={exitHref} />
            </div>
            <Window {...frame('terminal', 'Terminal')}>
              <VirtualMachine
                key={session.key}
                machine={machine}
                title="Terminal of the practice machine"
                autoFocus={!small}
                actions={<ResetButton onReset={() => setSession(() => (saved = newSession(false)))} />}
              />
            </Window>
            <Window {...frame('files', 'Files')}>
              <FileManager key={session.key} machine={machine} />
            </Window>
            <Window {...frame('steps', labId ? LAB_GUIDES[labId].title : 'Labs')}>
              <div className="lb-guide-body">
                {labId ? (
                  <Guide
                    key={`${session.key}${labId}`}
                    labId={labId}
                    machine={machine}
                    step={session.steps[labId] ?? 0}
                    results={session.results[labId] ?? {}}
                    onStep={(step) => update({ steps: { ...session.steps, [labId]: step } })}
                    onResults={(results) => update({ results: { ...session.results, [labId]: results } })}
                  />
                ) : (
                  <LabList />
                )}
              </div>
            </Window>
          </div>
          <Taskbar windows={windows} exitHref={exitHref} />
        </>
      )}
    </div>
  )
}

const BOOT_LOG = [
  'CyberCIT Virtual BIOS 2.1    Memory: 4096 MB OK    Disk: 20 GB OK',
  'GNU GRUB    Booting Ubuntu 22.04 LTS',
  '[    0.000000] Linux version 5.15.0-91-generic (x86_64)',
  '[    0.412880] eth0: link up, 1000 Mbps, full duplex',
  '[  OK  ] Mounted /home',
  '[  OK  ] Started Network Manager',
  '[  OK  ] Started OpenSSH server',
  '[  OK  ] Started Regular background program processing daemon (cron)',
  '[  OK  ] Reached target Graphical Interface',
  '',
  'cybercit login: student (automatic login)',
]
const BOOT_LINE_MS = 140

function Boot({ onDone }) {
  const [shown, setShown] = useState(1)
  const finish = useRef(onDone)
  useEffect(() => {
    finish.current = onDone
  })
  useEffect(() => {
    const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(
      () => (shown < BOOT_LOG.length && !quick ? setShown(shown + 1) : finish.current()),
      quick ? 0 : BOOT_LINE_MS,
    )
    return () => clearTimeout(t)
  }, [shown])
  return (
    <div className="lb-boot" onClick={onDone}>
      <pre aria-hidden="true">{BOOT_LOG.slice(0, shown).join('\n')}</pre>
      <button type="button" className="lb-skip" onClick={onDone}>Skip</button>
    </div>
  )
}

// Every lab, by topic.
function LabList() {
  const done = useDone()
  return (
    <>
      <h2 className="lb-step-title">Choose a lab</h2>
      <p className="lb-p">
        Each lab gives you steps to follow and checks what you did. You can also close this window and
        explore. Type help in the terminal to see the commands.
      </p>
      {TRACKS.filter((t) => t.labs.length > 0).map((t) => (
        <section key={t.id} className="lb-topic">
          <h3>{t.name}</h3>
          <ul>
            {t.labs.map((id) => (
              <li key={id}>
                <a href={ROUTES.lab(id)}>{LAB_GUIDES[id].title}</a>
                {done.has(id) && <span> (finished)</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

function Guide({ labId, machine, step, results, onStep, onResults }) {
  const guide = LAB_GUIDES[labId]
  const { steps } = guide
  const finished = isFinished(steps, results)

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
    onResults(updated)
    if (isFinished(steps, updated)) markDone(labId)
  }

  return (
    <>
      <a className="lb-all" href={ROUTES.machine}>All labs</a>
      <StepNav steps={steps} step={step} results={results} onSelect={onStep} />
      {step === 0 && <p className="lb-p lb-intro">{guide.summary}</p>}
      {step < steps.length ? (
        <Step
          key={step}
          step={steps[step]}
          number={step + 1}
          total={steps.length}
          result={results[step]}
          headingRef={heading}
          onCheck={check}
          onBack={step > 0 ? () => onStep(step - 1) : null}
          onNext={() => onStep(step + 1)}
        />
      ) : (
        <Summary guide={guide} results={results} finished={finished} headingRef={heading} onSelect={onStep} />
      )}
    </>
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
      <p className="lb-count">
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
          <button type="button" className="button is-plain" onClick={onBack}>
            Back
          </button>
        )}
        {result?.pass ? (
          <button type="button" className="button" onClick={onNext}>
            Continue
            <Icon name="arrowRight" size={16} />
          </button>
        ) : (
          <button type="button" className="button" onClick={onCheck}>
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

function Summary({ guide, results, finished, headingRef, onSelect }) {
  const topic = TRACKS.find((t) => t.id === guide.track)
  const graded = guide.steps.map((s, i) => ({ ...s, index: i })).filter((s) => s.testCase)
  const left = graded.filter((s) => !results[s.index]?.pass)
  return (
    <article className="lb-step" aria-labelledby="lb-step-title">
            <h2 id="lb-step-title" ref={headingRef} tabIndex={-1} className="lb-step-title">
        {finished ? 'Lab finished' : 'Almost there'}
      </h2>
      <p className="lb-p">
        {finished
          ? `All ${graded.length} checks passed. Here is what you practiced:`
          : `${graded.length - left.length} of ${graded.length} checks passed. Check the remaining steps to finish the lab.`}
      </p>

      {finished && (
        <ul className="lb-recap">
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
          <button type="button" className="button" onClick={() => onSelect(left[0].index)}>
            Go to step {left[0].index + 1}
            <Icon name="arrowRight" size={16} />
          </button>
        )}
      </div>

      {finished && (
        <p className="lb-p">
          <a href={ROUTES.topic(topic.id)}>Back to {topic.name}</a>
        </p>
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
        <aside className="lb-note">
          <p><strong>{b.title}</strong></p>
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
      <button type="button" className="lb-link" onClick={() => setAsking(true)}>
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
        className="lb-link lb-reset-yes"
        onClick={() => {
          setAsking(false)
          onReset()
        }}
      >
        Reset
      </button>
      <button type="button" className="lb-link" autoFocus onClick={() => setAsking(false)}>
        Cancel
      </button>
    </span>
  )
}
