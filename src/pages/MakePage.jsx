import { useState } from 'react'
import { AccountNeeded, ExercisesProblem } from '../components/AccountNeeded.jsx'
import Workbench from '../components/Workbench.jsx'
import { useAccount } from '../lib/account.js'
import { benchWith, sessions } from '../lib/benchSessions.js'
import { draftOf, dropDraft, saveDraft } from '../lib/drafts.js'
import { saveExercise, useExercises } from '../lib/exercises.js'
import {
  MAX_GOALS, NEW_EXERCISE, REMOVABLE, addressGoals, exerciseProblem, goalProblem, goalText, sameGoal,
} from '../lib/net/exercise.js'
import { ROUTES } from '../routes.js'
import { Missing } from '../Site.jsx'
import { ShareButton } from './SharedPage.jsx'

// Making an exercise: build the finished network, say what has to work, and choose
// what is missing at the start. Without an account you can build one, but not save it.
export default function MakePage({ id }) {
  const { status } = useAccount()
  const { state, list } = useExercises()
  if (!id) return <Maker draftKey="new" exercise={NEW_EXERCISE} />
  if (status === 'guest' || status === 'off') return <AccountNeeded status={status} title="Log in to edit this exercise" />
  if (state === 'failed') return <ExercisesProblem />
  if (state === 'loading') return <p className="loading" role="status">Loading…</p>
  const exercise = list.find((e) => String(e.id) === id)
  if (!exercise) return <Missing>This exercise is not in your account.</Missing>
  return <Maker draftKey={id} exercise={exercise} />
}

function Maker({ draftKey, exercise }) {
  const { status } = useAccount()
  const [draft, setDraft] = useState(() => draftOf(draftKey) ?? exercise)
  const [bench, setBench] = useState(() => benchWith(draft.net))
  const [busy, setBusy] = useState(false)
  const [asked, setAsked] = useState(false)
  const [errors, setErrors] = useState({})
  const { title, brief, net, goals } = draft
  const remove = draft.remove.filter((r) => REMOVABLE[r].in(net))
  const isNew = !exercise.id

  const change = (changes) => {
    const next = { ...draft, ...changes }
    setDraft(next)
    setErrors({})
    saveDraft(draftKey, next)
  }
  const onBench = (next) => {
    setBench(next)
    if (next.net !== net) change({ net: next.net })
  }

  const problem = exerciseProblem(draft)
  const save = async (e) => {
    e.preventDefault()
    setAsked(true)
    if (busy || problem) return
    setBusy(true)
    const result = await saveExercise(exercise.id, { title, brief, net, goals, remove })
    setBusy(false)
    if (!result.ok) return setErrors(result.errors)
    dropDraft(draftKey)
    sessions.delete(`mine-${result.exercise.id}`)
    window.location.assign(ROUTES.mine(result.exercise.id))
  }
  const startAgain = () => {
    dropDraft(draftKey)
    setDraft(exercise)
    setBench(benchWith(exercise.net))
    setAsked(false)
    setErrors({})
  }

  const message = Object.values(errors)[0] ?? (asked ? problem : '')
  return (
    <Workbench
      bench={bench}
      onChange={onBench}
      resetLabel={isNew ? 'Clear the bench' : 'Undo my changes'}
      onReset={startAgain}
      benchFirst
      empty="Build the network the way it should work in the end. Add devices above, join them with cables, and click a device to give it an address."
    >
      <title>{`${isNew ? 'Make an exercise' : 'Edit an exercise'} | CyberCIT`}</title>
      <form className="bench-task maker" aria-label="Exercise" onSubmit={save} noValidate>
        <a className="back" href={isNew ? ROUTES.bench : ROUTES.mine(exercise.id)}>{isNew ? 'Network bench' : 'Back to the exercise'}</a>
        <h1>{isNew ? 'Make an exercise' : 'Edit your exercise'}</h1>

        <section>
          <h2>Build the finished network</h2>
          <p>Make it work first, with every cable and address. You take things away in step 3.</p>
        </section>

        <section>
          <h2>Set the goals</h2>
          {goals.length > 0 && (
            <ul className="goals">
              {goals.map((g, i) => {
                const why = goalProblem(g, net)
                return (
                  <li key={i} className={why ? undefined : 'is-met'}>
                    {goalText(g, net)}
                    <span className="sh-sr-only">{why ? '' : ' (possible in your network)'}</span>
                    {why && <p>{why}</p>}{' '}
                    <button type="button" className="text-button" onClick={() => change({ goals: goals.filter((_, j) => j !== i) })}>
                      Remove<span className="sh-sr-only"> goal {i + 1}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {goals.length < MAX_GOALS && <GoalForm net={net} goals={goals} onAdd={(g) => change({ goals: [...goals, g] })} />}
        </section>

        <section>
          <h2>Take things away</h2>
          <fieldset>
            <legend>At the start, these are missing:</legend>
            {Object.entries(REMOVABLE).map(([what, { label, in: has }]) => (
              <label key={what} className="maker-check">
                <input
                  type="checkbox"
                  checked={remove.includes(what)}
                  disabled={!has(net)}
                  onChange={(e) => change({ remove: e.target.checked ? [...remove, what] : remove.filter((r) => r !== what) })}
                />
                {label}
              </label>
            ))}
          </fieldset>
        </section>

        <section>
          <h2>Describe and save it</h2>
          <label>
            Title
            <input value={title} maxLength={80} autoComplete="off" placeholder="Connect the two classrooms" onChange={(e) => change({ title: e.target.value })} />
          </label>
          <label>
            What to do (optional)
            <textarea value={brief} maxLength={600} placeholder="Room 1 uses 192.168.1.0 /24, room 2 uses 192.168.2.0 /24." onChange={(e) => change({ brief: e.target.value })} />
          </label>
          <p className="maker-problem" role="alert">{message}</p>
          <ShareButton
            exercise={{ title, brief, net, goals, remove }}
            disabled={Boolean(problem)}
            onBlocked={() => setAsked(true)}
          />
          {status === 'guest' ? (
            <>
              <p>You can share this exercise right away with the link above, or save it in a free account.</p>
              <a className="button" href={ROUTES.signup}>Create a free account</a>
              <p><a className="link" href={ROUTES.login}>Log in</a></p>
            </>
          ) : status === 'off' ? (
            <p>Accounts are not available right now, so use the share link above to save or send this exercise.</p>
          ) : (
            <button type="submit" className="button" aria-disabled={busy}>
              {busy ? 'Saving…' : isNew ? 'Save and try it' : 'Save changes'}
            </button>
          )}
        </section>
      </form>
    </Workbench>
  )
}

const KIND_NAMES = {
  ping: 'One device pings another',
  link: 'Two devices are connected',
  address: 'A device has an address in a network',
}

function GoalForm({ net, goals, onAdd }) {
  const [kind, setKind] = useState('ping')
  const [picked, setPicked] = useState(['', ''])
  const addresses = addressGoals(net)
  const devices = kind === 'ping' ? net.devices.filter((d) => d.kind !== 'switch') : net.devices

  // A device that was removed, or picked twice, makes room for the first free one.
  const ids = devices.map((d) => d.id)
  const from = ids.includes(picked[0]) ? picked[0] : ids[0]
  const others = devices.filter((d) => d.id !== from)
  const to = others.some((d) => d.id === picked[1]) ? picked[1] : others[0]?.id
  const [spot, setSpot] = useState(0)

  const goal =
    kind === 'address' ? addresses[Math.min(spot, addresses.length - 1)]
      : !from || !to ? undefined
        : kind === 'ping' ? { type: 'ping', from, to } : { type: 'link', a: from, b: to }
  const twice = goal && goals.some((g) => sameGoal(g, goal))
  const missing = kind === 'address' ? 'Give a device an IP address first.' : 'Put two devices on the bench first.'

  const pick = (label, value, options, onPick) => (
    <label>
      {label}
      <select value={value} onChange={(e) => onPick(e.target.value)}>
        {options.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
    </label>
  )
  return (
    <div className="maker-goal">
      <label className="is-full">
        New goal
        <select value={kind} onChange={(e) => setKind(e.target.value)}>
          {Object.entries(KIND_NAMES).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
        </select>
      </label>
      {!goal && <p className="is-full">{missing}</p>}
      {goal && kind === 'address' && (
        <label className="is-full">
          Which one
          <select value={addresses.indexOf(goal)} onChange={(e) => setSpot(Number(e.target.value))}>
            {addresses.map((g, i) => <option key={i} value={i}>{goalText(g, net).replace(' has an address', '')}</option>)}
          </select>
        </label>
      )}
      {goal && kind !== 'address' && pick(kind === 'ping' ? 'From' : 'First', from, devices, (v) => setPicked([v, to]))}
      {goal && kind !== 'address' && pick(kind === 'ping' ? 'To' : 'Second', to, others, (v) => setPicked([from, v]))}
      {goal && (
        <button type="button" className="button is-plain is-small is-full" disabled={twice} onClick={() => onAdd(goal)}>
          {twice ? 'You have this goal' : 'Add this goal'}
        </button>
      )}
    </div>
  )
}
