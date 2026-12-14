import Icon from '../components/Icon.jsx'
import {
  ALL_UNITS,
  PASSING_SCORE,
  STUDENT_ROUTES,
  UNIT_ICONS,
  examState,
  plural,
  unitProgress,
} from './progress.js'

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export default function Certifications({ progress }) {
  const states = ALL_UNITS.map((unit) => ({ unit, state: examState(unit.id, progress) }))
  const earned = states.filter((s) => s.state === 'passed').length

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <div className="sh-page-head">
        <div>
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
            Certifications
          </h1>
          <p className="sh-lead">
            Each unit has a certificate. Finish the unit’s lessons and labs to unlock its
            mastery exam, then score {PASSING_SCORE}% or more to earn it.
          </p>
        </div>
        <dl className="sh-tally">
          <div>
            <dt>Earned</dt>
            <dd>
              {earned}/{ALL_UNITS.length}
            </dd>
          </div>
        </dl>
      </div>

      <ul className="sh-cert-grid">
        {states.map(({ unit, state }) => {
          const { done, total, left } = unitProgress(unit.id, progress.completed)
          const result = progress.exams[unit.id]
          return (
            <li key={unit.id} className={`sh-cert is-${state}`}>
              <div className="sh-cert-top">
                <span className="sh-cert-seal">
                  <Icon name={state === 'passed' ? 'award' : UNIT_ICONS[unit.id]} size={22} />
                </span>
                <span
                  className={`sh-tag is-${state === 'passed' ? 'green' : state === 'unlocked' ? 'blue' : 'muted'}`}
                >
                  {state === 'locked' && <Icon name="lock" size={12} />}
                  {state === 'locked' ? 'Locked' : state === 'unlocked' ? 'Exam unlocked' : 'Earned'}
                </span>
              </div>
              <p className="sh-cert-kicker">Unit {unit.number} certificate</p>
              <h2 className="sh-cert-title">{unit.name}</h2>

              <div className="sh-cert-foot">
                {state === 'locked' && (
                  <>
                    <div
                      className="sh-bar"
                      role="progressbar"
                      aria-label={`Unit ${unit.number} activities done`}
                      aria-valuemin={0}
                      aria-valuemax={total}
                      aria-valuenow={done}
                    >
                      <span style={{ width: `${(done / total) * 100}%` }} />
                    </div>
                    <p className="sh-cert-note">
                      {plural(left, 'activity', 'activities')} left to unlock the exam
                    </p>
                  </>
                )}
                {state === 'unlocked' && (
                  <a className="btn btn-primary sh-btn-sm" href={STUDENT_ROUTES.exam(unit.id)}>
                    Take the exam<span className="sh-sr-only"> for unit {unit.number}</span>
                    <Icon name="arrowRight" size={15} />
                  </a>
                )}
                {state === 'passed' && (
                  <p className="sh-cert-note sh-cert-earned">
                    Earned {DATE_FORMAT.format(new Date(result.date))}, score {result.score}%
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
