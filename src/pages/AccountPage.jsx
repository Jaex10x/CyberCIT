import { useState } from 'react'
import { AccountNeeded } from '../components/AccountNeeded.jsx'
import NetThumb from '../components/NetThumb.jsx'
import '../components/bench.css'
import { TRACKS, labCount } from '../data/tracks.js'
import { logOut, useAccount } from '../lib/account.js'
import { deleteExercise, loadExercises, useExercises } from '../lib/exercises.js'
import { useDone } from '../lib/progress.js'
import { ROUTES } from '../routes.js'
import './account.css'

export default function AccountPage() {
  const { status, user } = useAccount()
  const [problem, setProblem] = useState('')
  const [leaving, setLeaving] = useState(false)
  if (status === 'loading') return <p className="loading" role="status">Loading…</p>
  if (!user) return <AccountNeeded status={status} title="Log in to see your account" />

  const leave = async () => {
    if (leaving) return
    setLeaving(true)
    const { ok, errors } = await logOut()
    if (ok) window.location.assign(ROUTES.home)
    else {
      setLeaving(false)
      setProblem(errors.form)
    }
  }
  return (
    <div className="wrap page account">
      <title>Your account | CyberCIT</title>
      <header className="account-head">
        <div>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
        </div>
        <div>
          <button type="button" className="button is-plain is-small" aria-disabled={leaving} onClick={leave}>
            {leaving ? 'Logging out…' : 'Log out'}
          </button>
          <p role="alert">{problem}</p>
        </div>
      </header>
      <div className="account-body">
        <Progress />
        <Exercises user={user} />
      </div>
    </div>
  )
}

// One cable per topic, as long as the labs that are finished.
function Progress() {
  const done = useDone()
  const topics = TRACKS.map((t) => ({ topic: t, ...labCount(done, [t]) }))
  const { all: total, finished } = labCount(done)
  return (
    <section aria-labelledby="progress">
      <h2 id="progress">Your progress</h2>
      <p>
        {finished === 0
          ? 'No labs finished yet. Each lab you finish makes a cable longer.'
          : `${finished} of ${total} labs finished.`}
      </p>
      <ul className="runs">
        {topics.map(({ topic, all, finished: n }) => (
          <li key={topic.id} className={`is-${topic.pair}`}>
            <a href={ROUTES.topic(topic.id)}>{topic.name}</a>
            {all > 0 ? (
              <>
                <span className="run" aria-hidden="true">
                  {n > 0 && <span className={n === all ? 'is-full' : undefined} style={{ width: `${(n / all) * 100}%` }} />}
                </span>
                <span>{n} of {all}</span>
              </>
            ) : (
              <span className="runs-none">Reading only</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Exercises({ user }) {
  const { state, list } = useExercises()
  return (
    <section aria-labelledby="exercises">
      <h2 id="exercises">Your exercises</h2>
      {state === 'loading' && <p role="status">Loading…</p>}
      {state === 'failed' && (
        <p role="alert">
          They did not load. <button type="button" className="text-button" onClick={() => loadExercises(user.id)}>Try again</button>
        </p>
      )}
      {state === 'ready' && (
        <>
          <p>
            {list.length === 0
              ? 'Build a network on the bench, say what has to work, and choose what is missing at the start. Then solve it, today or next month.'
              : 'Only you can see them.'}
          </p>
          <ul className="own-list">
            {list.map((e) => <Exercise key={e.id} exercise={e} />)}
          </ul>
          <a className="button" href={ROUTES.make}>{list.length === 0 ? 'Make your first exercise' : 'Make an exercise'}</a>
        </>
      )}
    </section>
  )
}

function Exercise({ exercise }) {
  const { id, title, net, goals } = exercise
  const solved = useDone().has(`mine-${id}`)
  const [asking, setAsking] = useState(false)
  const [problem, setProblem] = useState('')
  const remove = async () => {
    const { ok, errors } = await deleteExercise(id)
    if (!ok) setProblem(errors.form)
  }
  return (
    <li>
      <a href={ROUTES.mine(id)} tabIndex={-1} aria-hidden="true"><NetThumb net={net} /></a>
      <div>
        <h3><a href={ROUTES.mine(id)}>{title}</a></h3>
        <p className={`light${solved ? ' is-done' : ''}`}>
          {solved ? 'Solved' : `Not solved yet, ${goals.length} ${goals.length === 1 ? 'goal' : 'goals'}`}
        </p>
        {asking ? (
          <p className="own-actions">
            Delete it for good?{' '}
            <button type="button" className="text-button is-danger" onClick={remove}>Delete</button>
            <button type="button" className="text-button" autoFocus onClick={() => setAsking(false)}>Keep it</button>
          </p>
        ) : (
          <p className="own-actions">
            <a href={ROUTES.edit(id)}>Edit<span className="sh-sr-only"> {title}</span></a>
            <button type="button" className="text-button" onClick={() => setAsking(true)}>Delete<span className="sh-sr-only"> {title}</span></button>
          </p>
        )}
        <p role="alert" className="own-problem">{problem}</p>
      </div>
    </li>
  )
}
