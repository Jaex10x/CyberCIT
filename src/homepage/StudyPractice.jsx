import { useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import {
  ALL_ACTIVITIES,
  ALL_UNITS,
  PASSING_SCORE,
  STUDENT_ROUTES,
  TEST_CASES_PER_LAB,
  examState,
  nextLesson,
  plural,
  totalPoints,
  unitProgress,
} from './progress.js'

const TABS = [
  { id: 'lessons', label: 'Lessons', icon: 'bookOpen' },
  { id: 'labs', label: 'Labs', icon: 'terminal' },
  { id: 'exams', label: 'Mastery exams', icon: 'squareCheck' },
]

const DIFFICULTY_TONE = { Beginner: 'green', Intermediate: 'sky', Advanced: 'navy' }

export default function StudyPractice({ progress }) {
  const [tab, setTab] = useState('lessons')
  const tabRefs = useRef({})
  const { completed } = progress

  const lessons = ALL_ACTIVITIES.filter((a) => a.type === 'lesson')
  const labs = ALL_ACTIVITIES.filter((a) => a.type === 'lab')
  const lessonsRead = lessons.filter((a) => completed.has(a.id)).length
  const labsPassed = labs.filter((a) => completed.has(a.id)).length
  const examsPassed = ALL_UNITS.filter((u) => examState(u.id, progress) === 'passed').length

  const counts = {
    lessons: `${lessonsRead}/${lessons.length}`,
    labs: `${labsPassed}/${labs.length}`,
    exams: `${examsPassed}/${ALL_UNITS.length}`,
  }

  // Arrow keys move between tabs (automatic activation), Home/End jump to the ends.
  const onTabKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab)
    const moves = {
      ArrowRight: (i + 1) % TABS.length,
      ArrowLeft: (i - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }
    if (!(e.key in moves)) return
    e.preventDefault()
    const next = TABS[moves[e.key]].id
    setTab(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <div className="sh-page-head">
        <div>
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
            Study &amp; practice
          </h1>
          <p className="sh-lead">
            Every lesson, lab and mastery exam is open to you, in a course or not. A lab gives
            points when all {TEST_CASES_PER_LAB} test cases pass.
          </p>
        </div>
        <dl className="sh-tally">
          <div>
            <dt>Lessons read</dt>
            <dd>{counts.lessons}</dd>
          </div>
          <div>
            <dt>Labs passed</dt>
            <dd>{counts.labs}</dd>
          </div>
          <div>
            <dt>Points</dt>
            <dd>{totalPoints(completed)}</dd>
          </div>
        </dl>
      </div>

      <div className="lab-card sh-study-card">
        <div className="lab-card-head sh-study-head">
          <span className="window-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <div className="sh-seg" role="tablist" aria-label="Study and practice">
            {TABS.map((t) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el
                }}
                id={`sh-tab-${t.id}`}
                type="button"
                role="tab"
                className="sh-seg-tab"
                aria-selected={tab === t.id}
                aria-controls={`sh-panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={onTabKey}
              >
                <Icon name={t.icon} size={16} />
                {t.label}
                <span className="sh-seg-count">{counts[t.id]}</span>
              </button>
            ))}
          </div>
        </div>

        {TABS.map((t) => (
          <div
            key={t.id}
            id={`sh-panel-${t.id}`}
            role="tabpanel"
            aria-labelledby={`sh-tab-${t.id}`}
            className="sh-study-body"
            hidden={tab !== t.id}
            tabIndex={0}
          >
            {t.id === 'lessons' && <LessonList completed={completed} />}
            {t.id === 'labs' && <LabList completed={completed} />}
            {t.id === 'exams' && <ExamList progress={progress} />}
          </div>
        ))}
      </div>
    </section>
  )
}

function UnitGroup({ unit, children }) {
  return (
    <section className="sh-group" aria-labelledby={`sh-group-${unit.id}`}>
      <h2 id={`sh-group-${unit.id}`} className="sh-group-title">
        <span className="sh-group-num">Unit {unit.number}</span>
        {unit.name}
      </h2>
      <ul className="sh-items">{children}</ul>
    </section>
  )
}

function LessonList({ completed }) {
  const upNext = nextLesson(completed)
  return ALL_UNITS.map((unit) => (
    <UnitGroup key={unit.id} unit={unit}>
      {unit.activities
        .filter((a) => a.type === 'lesson')
        .map((lesson) => {
          const done = completed.has(lesson.id)
          const isNext = upNext?.id === lesson.id
          return (
            <li key={lesson.id} className={`sh-item${isNext ? ' is-next' : ''}`}>
              <span className="sh-item-code">{lesson.code}</span>
              <div className="sh-item-main">
                <p className="sh-item-title">{lesson.title}</p>
                <p className="sh-item-meta">
                  <span className="sh-meta-mono">
                    <Icon name="clock" size={14} />
                    {lesson.minutes} min
                  </span>
                  {isNext && <span className="sh-tag is-blue">Up next</span>}
                  {done && <span className="sh-tag is-green">Read</span>}
                </p>
              </div>
              <a
                className={`btn ${isNext ? 'btn-primary' : 'btn-soft'} sh-btn-sm`}
                href={lesson.href}
              >
                <Icon name="bookOpen" size={15} />
                Read lesson<span className="sh-sr-only"> {lesson.code}</span>
              </a>
            </li>
          )
        })}
    </UnitGroup>
  ))
}

function LabList({ completed }) {
  return ALL_UNITS.map((unit) => (
    <UnitGroup key={unit.id} unit={unit}>
      {unit.activities
        .filter((a) => a.type === 'lab')
        .map((lab) => {
          const passed = completed.has(lab.id)
          return (
            <li key={lab.id} className="sh-item">
              <span className="sh-item-code">{lab.code}</span>
              <div className="sh-item-main">
                <p className="sh-item-title">{lab.title}</p>
                <p className="sh-item-meta">
                  <span className={`sh-tag is-${DIFFICULTY_TONE[lab.difficulty]}`}>
                    {lab.difficulty}
                  </span>
                  <span className="sh-meta-mono sh-meta-pts">+{lab.points} pts</span>
                  <span className="sh-meta-text">
                    {TEST_CASES_PER_LAB} auto-graded test cases
                  </span>
                  {passed && <span className="sh-tag is-green">Passed</span>}
                </p>
              </div>
              <a className="btn btn-success sh-btn-sm" href={lab.href}>
                <Icon name="play" size={14} />
                {passed ? 'Retry lab' : 'Start lab'}
                <span className="sh-sr-only"> {lab.code}</span>
              </a>
            </li>
          )
        })}
    </UnitGroup>
  ))
}

function ExamList({ progress }) {
  return (
    <ul className="sh-items">
      {ALL_UNITS.map((unit) => {
        const state = examState(unit.id, progress)
        const { left } = unitProgress(unit.id, progress.completed)
        const result = progress.exams[unit.id]
        const statusId = `sh-exam-status-${unit.id}`
        return (
          <li key={unit.id} className={`sh-item${state === 'locked' ? ' is-locked' : ''}`}>
            <span className="sh-item-code">Unit {unit.number}</span>
            <div className="sh-item-main">
              <p className="sh-item-title">{unit.name}</p>
              <p className="sh-item-meta">
                <span id={statusId} className={`sh-tag is-${state === 'passed' ? 'green' : state === 'unlocked' ? 'blue' : 'muted'}`}>
                  {state === 'locked' && <Icon name="lock" size={12} />}
                  {state === 'locked' && `Locked: ${plural(left, 'activity', 'activities')} left`}
                  {state === 'unlocked' && 'Unlocked'}
                  {state === 'passed' && `Passed, ${result.score}%`}
                </span>
                <span className="sh-meta-text">Passing score {PASSING_SCORE}%</span>
              </p>
            </div>
            {state === 'locked' ? (
              <button
                type="button"
                className="btn btn-outline sh-btn-sm"
                disabled
                aria-describedby={statusId}
              >
                <Icon name="lock" size={14} />
                Take exam<span className="sh-sr-only"> for unit {unit.number}</span>
              </button>
            ) : (
              <a className="btn btn-primary sh-btn-sm" href={STUDENT_ROUTES.exam(unit.id)}>
                {state === 'passed' ? 'Review exam' : 'Take exam'}
                <span className="sh-sr-only"> for unit {unit.number}</span>
                <Icon name="arrowRight" size={15} />
              </a>
            )}
          </li>
        )
      })}
    </ul>
  )
}
