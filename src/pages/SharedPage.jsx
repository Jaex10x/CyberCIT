import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import { saveDraft } from '../lib/drafts.js'
import { taskOf } from '../lib/net/exercise.js'
import { decodeExercise, shareUrlFor } from '../lib/net/share.js'
import { ROUTES } from '../routes.js'
import { Missing } from '../Site.jsx'
import { TaskBench } from './BenchPage.jsx'

// Solving an exercise opened from a shared link (#/share/<encoded>). Works with no account.
export default function SharedPage({ id }) {
  const result = decodeExercise(id)
  if (!result.ok) return <Missing>{result.error}</Missing>
  const { exercise } = result

  const remix = () => {
    saveDraft('new', {
      title: exercise.title,
      brief: exercise.brief,
      net: exercise.net,
      goals: exercise.goals,
      remove: exercise.remove,
    })
  }

  return (
    <TaskBench
      task={{ ...taskOf(exercise), id: exercise.id }}
      back={{ href: ROUTES.bench, label: 'Network bench' }}
      after={{ href: ROUTES.make, label: 'Make your own exercise' }}
    >
      <div className="bench-share">
        <ShareButton exercise={exercise} />
        <p className="bench-note">
          <a className="link" href={ROUTES.make} onClick={remix}>Remix in exercise maker</a>
        </p>
      </div>
    </TaskBench>
  )
}

export function ShareButton({ exercise, disabled = false, onBlocked }) {
  const [label, setLabel] = useState('Copy share link')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    if (disabled) {
      onBlocked?.()
      return
    }
    const url = shareUrlFor(exercise)
    let next = 'Link copied'
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      next = 'Copy failed'
    }
    setLabel(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLabel('Copy share link'), 2200)
  }

  return (
    <button type="button" className="button is-plain is-small bench-share-btn" onClick={copy}>
      <Icon name="share" size={15} />
      <span aria-live="polite">{label}</span>
    </button>
  )
}
