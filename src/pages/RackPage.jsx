import { useState } from 'react'
import RackBench from '../components/RackBench.jsx'
import TaskPanel from '../components/TaskPanel.jsx'
import { RACK_TASKS, rackTaskOf } from '../data/rackTasks.js'
import { sessions } from '../lib/benchSessions.js'
import { markDone, useDone } from '../lib/progress.js'
import { isRack, newRack } from '../lib/rack.js'
import { read, write } from '../lib/storage.js'
import { ROUTES } from '../routes.js'

const SAVED = 'cybercit.rack'
const FREE = 'rack' // its place in `sessions`, next to the task ids
const freshState = (rack) => ({ rack, pings: [], consoles: {} })

export default function RackPage({ id }) {
  const task = rackTaskOf(id)
  return task ? <TaskRack task={task} /> : <FreeRack />
}

// The free rack is saved in the browser.
function FreeRack() {
  const done = useDone()
  const [state, setState] = useState(() => {
    const saved = read(SAVED)
    return sessions.get(FREE) ?? freshState(isRack(saved) ? saved : newRack())
  })
  const change = (next) => {
    sessions.set(FREE, next)
    setState(next)
    write(SAVED, next.rack)
  }
  return (
    <RackBench state={state} onChange={change} resetLabel="Empty the rack" onReset={() => change(freshState(newRack()))}>
      <title>Server rack | CyberCIT</title>
      <aside className="bench-task" aria-label="Tasks">
        <h1>Server rack</h1>
        <p>Fill the rack any way you like, or work through these tasks in order.</p>
        <ol className="bench-tasks">
          {RACK_TASKS.map((t) => (
            <li key={t.id} className={done.has(t.id) ? 'is-met' : undefined}>
              <a href={ROUTES.rackTask(t.id)}>{t.title}</a>
              {done.has(t.id) && <span className="sh-sr-only"> (finished)</span>}
            </li>
          ))}
        </ol>
      </aside>
    </RackBench>
  )
}

function TaskRack({ task }) {
  const [state, setState] = useState(() => sessions.get(task.id) ?? freshState(task.start()))
  const change = (next) => {
    sessions.set(task.id, next)
    setState(next)
    if (task.goals.every((g) => g.check(next.rack, next.pings))) markDone(task.id)
  }
  const next = RACK_TASKS[RACK_TASKS.indexOf(task) + 1]
  return (
    <RackBench state={state} onChange={change} resetLabel="Start over" onReset={() => change(freshState(task.start()))}>
      <title>{`${task.title} | CyberCIT`}</title>
      <TaskPanel
        task={task}
        goals={task.goals.map((g) => ({ text: g.text, met: g.check(state.rack, state.pings) }))}
        back={{ href: ROUTES.rack, label: 'All tasks' }}
        after={next ? { href: ROUTES.rackTask(next.id), label: `Next: ${next.title}` } : { href: ROUTES.rack, label: 'Fill a rack of your own' }}
      />
    </RackBench>
  )
}
