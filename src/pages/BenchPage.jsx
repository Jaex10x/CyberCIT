import { useState } from 'react'
import NetThumb from '../components/NetThumb.jsx'
import Workbench from '../components/Workbench.jsx'
import { BENCH_TASKS, EMPTY_BENCH, benchTaskOf } from '../data/benchTasks.js'
import { useAccount } from '../lib/account.js'
import { benchWith, sessions } from '../lib/benchSessions.js'
import { useExercises } from '../lib/exercises.js'
import { markDone, useDone } from '../lib/progress.js'
import { read, write } from '../lib/storage.js'
import { ROUTES } from '../routes.js'

const SAVED = 'cybercit.bench'

// The free bench is saved in the browser.
function loadFree() {
  const net = read(SAVED)
  return Array.isArray(net?.devices) && Array.isArray(net.cables) ? net : EMPTY_BENCH
}

export default function BenchPage({ id }) {
  const task = benchTaskOf(id)
  if (!task) return <FreeBench />
  const next = BENCH_TASKS[BENCH_TASKS.indexOf(task) + 1]
  return (
    <TaskBench
      task={task}
      back={{ href: ROUTES.bench, label: 'All tasks' }}
      after={next ? { href: ROUTES.task(next.id), label: `Next: ${next.title}` } : { href: ROUTES.bench, label: 'Build something of your own' }}
    />
  )
}

function FreeBench() {
  const [bench, setBench] = useState(() => sessions.get('') ?? benchWith(loadFree()))
  const change = (next) => {
    sessions.set('', next)
    setBench(next)
    write(SAVED, next.net)
  }
  return (
    <Workbench
      bench={bench}
      onChange={change}
      resetLabel="Clear the bench"
      onReset={() => change(benchWith(EMPTY_BENCH))}
      empty="The bench is empty. Add two PCs and a switch, then drag cables between their ports."
    >
      <title>Network bench | CyberCIT</title>
      <aside className="bench-task" aria-label="Tasks">
        <h1>Network bench</h1>
        <p>Build any network you like, or work through these tasks in order.</p>
        <TaskList />
        <OwnExercises />
      </aside>
    </Workbench>
  )
}

function TaskList() {
  const done = useDone()
  return (
    <ol className="bench-tasks">
      {BENCH_TASKS.map((t) => (
        <li key={t.id} className={done.has(t.id) ? 'is-met' : undefined}>
          <a href={ROUTES.task(t.id)}>{t.title}</a>
          {done.has(t.id) && <span className="sh-sr-only"> (finished)</span>}
        </li>
      ))}
    </ol>
  )
}

function OwnExercises() {
  const { status } = useAccount()
  const { list } = useExercises()
  if (status !== 'guest' && status !== 'user') return null
  return (
    <section className="bench-own" aria-labelledby="own">
      <h2 id="own">Your own exercises</h2>
      {list.length === 0 && <p>Build a network, set the goals, and try it again later.</p>}
      <ul>
        {list.slice(0, 4).map((e) => (
          <li key={e.id}>
            <a href={ROUTES.mine(e.id)}><NetThumb net={e.net} />{e.title}</a>
          </li>
        ))}
      </ul>
      {list.length > 4 && <p><a className="back" href={ROUTES.account}>See all {list.length}</a></p>}
      <a className="button is-small" href={ROUTES.make}>Make an exercise</a>
    </section>
  )
}

// One task, or one exercise that a visitor made. `after` is where to go once it works.
export function TaskBench({ task, back, after, children }) {
  const [bench, setBench] = useState(() => sessions.get(task.id) ?? benchWith(task.start()))
  const change = (next) => {
    sessions.set(task.id, next)
    setBench(next)
    if (task.goals.every((g) => g.check(next.net, next.pings))) markDone(task.id)
  }
  const goals = task.goals.map((g) => ({ text: g.text, met: g.check(bench.net, bench.pings) }))
  return (
    <Workbench
      bench={bench}
      onChange={change}
      resetLabel="Start over"
      onReset={() => change(benchWith(task.start()))}
      empty="The bench is empty. Start over to get the devices back."
    >
      <title>{`${task.title} | CyberCIT`}</title>
      <aside className="bench-task" aria-label="Task">
        <a className="back" href={back.href}>{back.label}</a>
        <h1>{task.title}</h1>
        {task.brief && <p className="bench-brief">{task.brief}</p>}
        <ul className="goals">
          {goals.map((g, i) => (
            <li key={i} className={g.met ? 'is-met' : undefined}>
              {g.text}
              <span className="sh-sr-only">{g.met ? ' (done)' : ' (not done)'}</span>
            </li>
          ))}
        </ul>
        <div role="status">
          {goals.every((g) => g.met) && (
            <p className="solved">
              <strong>It works.</strong> <a href={after.href}>{after.label}</a>
            </p>
          )}
        </div>
        {task.notes.map((n) => <p key={n} className="bench-note">{n}</p>)}
        {task.hint && <details><summary>Show a hint</summary><p>{task.hint}</p></details>}
        {children}
      </aside>
    </Workbench>
  )
}
