import { AccountNeeded, ExercisesProblem } from '../components/AccountNeeded.jsx'
import { useAccount } from '../lib/account.js'
import { useExercises } from '../lib/exercises.js'
import { taskOf } from '../lib/net/exercise.js'
import { ROUTES } from '../routes.js'
import { Missing } from '../Site.jsx'
import { TaskBench } from './BenchPage.jsx'
import { ShareButton } from './SharedPage.jsx'

// Solving an exercise that you made.
export default function MinePage({ id }) {
  const { status } = useAccount()
  const { state, list } = useExercises()
  if (status === 'guest' || status === 'off') return <AccountNeeded status={status} title="Log in to open this exercise" />
  if (state === 'failed') return <ExercisesProblem />
  if (state === 'loading') return <p className="loading" role="status">Loading…</p>
  const exercise = list.find((e) => String(e.id) === id)
  if (!exercise) return <Missing>This exercise is not in your account.</Missing>
  return (
    <TaskBench
      task={taskOf(exercise)}
      back={{ href: ROUTES.account, label: 'Your exercises' }}
      after={{ href: ROUTES.make, label: 'Make another exercise' }}
    >
      <div className="bench-share">
        <ShareButton exercise={exercise} />
        <p className="bench-note"><a className="link" href={ROUTES.edit(exercise.id)}>Edit this exercise</a></p>
      </div>
    </TaskBench>
  )
}
