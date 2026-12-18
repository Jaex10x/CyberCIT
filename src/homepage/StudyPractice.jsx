import { useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import TopicArt from '../components/TopicArt.jsx'
import {
  ALL_ACTIVITIES,
  ALL_UNITS,
  PASSING_SCORE,
  STUDENT_ROUTES,
  TEST_CASES_PER_LAB,
  UNIT_BY_ID,
  examState,
  plural,
  totalPoints,
} from './progress.js'

// Study & practice follows a "learn hub" layout:
//   hub (#/practice): featured skill trees → exam prep → all activities → CTA
//   skill tree (#/practice/:unitId): header + topic pills, learning path

const DIFFICULTY_TONE = { Beginner: 'green', Intermediate: 'sky', Advanced: 'navy' }

const TYPE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'lesson', label: 'Lessons' },
  { id: 'lab', label: 'Labs' },
]

const EXAM_TONE = { passed: 'green', unlocked: 'blue', locked: 'muted' }

// ---------------------------------------------------------------------------
// Hub
// ---------------------------------------------------------------------------

export default function StudyPractice({ progress }) {
  const { completed } = progress
  const lessons = ALL_ACTIVITIES.filter((a) => a.type === 'lesson')
  const labs = ALL_ACTIVITIES.filter((a) => a.type === 'lab')
  const lessonsRead = lessons.filter((a) => completed.has(a.id)).length
  const labsPassed = labs.filter((a) => completed.has(a.id)).length

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <div className="sh-page-head">
        <div>
          <p className="sh-eyebrow">Study &amp; practice</p>
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
            Start learning with hands-on labs
          </h1>
          <p className="sh-lead">
            Pick a skill tree and learn by doing. Every lesson, lab and mastery exam is open to
            you, in a course or not. A lab gives points when all {TEST_CASES_PER_LAB} test cases
            pass.
          </p>
        </div>
        <dl className="sh-tally">
          <div>
            <dt>Lessons read</dt>
            <dd>
              {lessonsRead}/{lessons.length}
            </dd>
          </div>
          <div>
            <dt>Labs passed</dt>
            <dd>
              {labsPassed}/{labs.length}
            </dd>
          </div>
          <div>
            <dt>Points</dt>
            <dd>{totalPoints(completed)}</dd>
          </div>
        </dl>
      </div>

      <FeaturedTrees />
      <ExamPrep progress={progress} />
      <AllActivities completed={completed} />
      <PlaygroundCta />
    </section>
  )
}

function SectionHead({ id, title, action }) {
  return (
    <div className="sp-section-head">
      <h2 id={id} className="sp-section-title">
        {title}
      </h2>
      {action}
    </div>
  )
}

function FeaturedTrees() {
  return (
    <section className="sp-section" aria-labelledby="sp-trees-title">
      <SectionHead id="sp-trees-title" title="Featured skill trees" />
      <ul className="sp-tree-grid">
        {ALL_UNITS.map((unit) => {
          const lessonCount = unit.activities.filter((a) => a.type === 'lesson').length
          const labCount = unit.activities.length - lessonCount
          return (
            <li key={unit.id}>
              <a className="sp-tree" href={STUDENT_ROUTES.skillTree(unit.id)}>
                <TopicArt topic={unit.id} size={72} className="sp-tree-art" />
                <span className="sp-tree-kicker">Unit {unit.number}</span>
                <span className="sp-tree-name">{unit.tab}</span>
                <span className="sp-tree-desc">{unit.description}</span>
                <span className="sp-tree-meta">
                  {plural(lessonCount, 'lesson')} · {plural(labCount, 'lab')}
                </span>
                <span className="sp-tree-cta">
                  Explore
                  <Icon name="arrowRight" size={15} />
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function ExamPrep({ progress }) {
  return (
    <section className="sp-section" aria-labelledby="sp-exams-title">
      <SectionHead
        id="sp-exams-title"
        title="Mastery exam prep"
        action={
          <a className="sp-link" href={STUDENT_ROUTES.certifications}>
            View certifications
            <Icon name="arrowRight" size={15} />
          </a>
        }
      />
      <p className="sp-section-lead">
        Each skill tree ends in a mastery exam. Finish its lessons and labs to unlock it, then
        score {PASSING_SCORE}% or more to pass.
      </p>
      <ul className="sp-chips">
        {ALL_UNITS.map((unit) => {
          const state = examState(unit.id, progress)
          const label = `Unit ${unit.number} · ${unit.tab}`
          const status =
            state === 'passed'
              ? `passed, ${progress.exams[unit.id].score}%`
              : state === 'unlocked'
                ? 'unlocked'
                : 'locked'
          return (
            <li key={unit.id}>
              <a
                className={`sp-chip is-${EXAM_TONE[state]}`}
                href={
                  state === 'locked'
                    ? STUDENT_ROUTES.skillTree(unit.id)
                    : STUDENT_ROUTES.exam(unit.id)
                }
              >
                <Icon
                  name={state === 'passed' ? 'circleCheck' : state === 'locked' ? 'lock' : 'squareCheck'}
                  size={15}
                />
                {label}
                <span className="sh-sr-only">, exam {status}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const PAGE_SIZE = 9 // 3 × 3 grid
const VISIBLE_TAGS = 2

// Page numbers with gaps: [1, 2, 3, 4, 5, '…', 18] style, always keeping the
// first and last page and a window around the current one.
function pageList(page, count) {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const start = Math.max(2, Math.min(page - 1, count - 4))
  const end = Math.min(count - 1, Math.max(page + 1, 5))
  const pages = [1]
  if (start > 2) pages.push('gap-start')
  for (let n = start; n <= end; n++) pages.push(n)
  if (end < count - 1) pages.push('gap-end')
  pages.push(count)
  return pages
}

function TopicNav({ label, options, value, onChange }) {
  return (
    <div className="sp-topics-group" role="group" aria-labelledby={`sp-topics-${label}`}>
      <p id={`sp-topics-${label}`} className="sp-topics-label">
        {label}
      </p>
      <ul className="sp-topics-list">
        {options.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              className="sp-topic"
              aria-pressed={value === o.id}
              onClick={() => onChange(o.id)}
            >
              {o.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function AllActivities({ completed }) {
  const [topic, setTopic] = useState('all')
  const [type, setType] = useState('all')
  const [page, setPage] = useState(1)
  const headRef = useRef(null)

  const ofType = (a) => type === 'all' || a.type === type
  const topics = [{ id: 'all', label: 'All' }, ...ALL_UNITS.map((u) => ({ id: u.id, label: u.tab }))]
  const shown = ALL_UNITS.filter((u) => topic === 'all' || u.id === topic).flatMap((u) =>
    u.activities.filter(ofType).map((a) => ({ unit: u, a })),
  )

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE))
  const current = Math.min(page, pageCount)
  const first = (current - 1) * PAGE_SIZE
  const pageItems = shown.slice(first, first + PAGE_SIZE)

  const changeTopic = (id) => {
    setTopic(id)
    setPage(1)
  }
  const changeType = (id) => {
    setType(id)
    setPage(1)
  }
  const goTo = (n) => {
    setPage(n)
    headRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="sp-section" aria-labelledby="sp-all-title">
      <div ref={headRef} className="sp-scroll-anchor">
        <SectionHead
          id="sp-all-title"
          title="All lessons & labs"
          action={
            <a className="sp-link" href={STUDENT_ROUTES.playground}>
              Open playground
              <Icon name="arrowRight" size={15} />
            </a>
          }
        />
      </div>

      <div className="sp-catalog">
        <nav className="sp-topics" aria-label="Filter lessons and labs">
          <TopicNav label="Topics" options={topics} value={topic} onChange={changeTopic} />
          <TopicNav label="Type" options={TYPE_FILTERS} value={type} onChange={changeType} />
        </nav>

        <div className="sp-catalog-main">
          <p className="sp-count" role="status">
            {shown.length === 0
              ? 'No activities match these filters'
              : `Showing ${first + 1}–${first + pageItems.length} of ${shown.length}`}
          </p>
          <ul className="sp-card-grid">
            {pageItems.map(({ unit, a }) => (
              <li key={a.id}>
                <ActivityCard unit={unit} activity={a} done={completed.has(a.id)} />
              </li>
            ))}
          </ul>
          {pageCount > 1 && <Pagination page={current} count={pageCount} onChange={goTo} />}
        </div>
      </div>
    </section>
  )
}

function Pagination({ page, count, onChange }) {
  return (
    <nav className="sp-pager" aria-label="Pages">
      <button
        type="button"
        className="sp-pager-btn"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        Prev<span className="sh-sr-only">ious page</span>
      </button>
      {pageList(page, count).map((n) =>
        typeof n === 'number' ? (
          <button
            key={n}
            type="button"
            className="sp-pager-btn"
            aria-current={n === page ? 'page' : undefined}
            onClick={() => onChange(n)}
          >
            <span className="sh-sr-only">Page </span>
            {n}
          </button>
        ) : (
          <span key={n} className="sp-pager-gap" aria-hidden="true">
            …
          </span>
        ),
      )}
      <button
        type="button"
        className="sp-pager-btn"
        disabled={page === count}
        onClick={() => onChange(page + 1)}
      >
        Next<span className="sh-sr-only"> page</span>
      </button>
    </nav>
  )
}

function ActivityCard({ unit, activity: a, done }) {
  const isLab = a.type === 'lab'
  const tags = [
    unit.tab,
    isLab ? 'Lab' : 'Lesson',
    isLab ? a.difficulty : `${a.minutes} min read`,
    ...(isLab ? [`+${a.points} pts`] : []),
  ]
  const hidden = tags.slice(VISIBLE_TAGS)

  return (
    <a className={`sp-card is-${unit.id}${done ? ' is-done' : ''}`} href={a.href}>
      <span className="sp-cover" aria-hidden="true">
        <TopicArt topic={unit.id} size={124} className="sp-cover-art" />
        <span className="sp-cover-code">{isLab ? a.code : `Lesson ${a.code}`}</span>
        {done && (
          <span className="sp-cover-done">
            <Icon name="check" size={14} />
          </span>
        )}
      </span>
      <span className="sp-card-body">
        <span className="sp-card-title">
          {a.title}
          {done && <span className="sh-sr-only"> ({isLab ? 'passed' : 'read'})</span>}
        </span>
        <span className="sp-card-tags">
          {tags.slice(0, VISIBLE_TAGS).map((t) => (
            <span key={t} className="sp-pill">
              {t}
            </span>
          ))}
          {hidden.length > 0 && (
            <span className="sp-pill-more" title={hidden.join(', ')}>
              <span aria-hidden="true">+{hidden.length}</span>
              <span className="sh-sr-only">{hidden.join(', ')}</span>
            </span>
          )}
        </span>
      </span>
    </a>
  )
}

function PlaygroundCta() {
  return (
    <aside className="sp-cta" aria-labelledby="sp-cta-title">
      <div>
        <h2 id="sp-cta-title" className="sp-cta-title">
          Practice for free in the playground
        </h2>
        <p className="sp-cta-text">
          Hands-on practice is the fastest way to learn. Try tools in a safe sandbox: no grading,
          no points, no pressure.
        </p>
      </div>
      <a className="btn btn-primary" href={STUDENT_ROUTES.playground}>
        <Icon name="flask" size={17} />
        Open playground
      </a>
    </aside>
  )
}

// ---------------------------------------------------------------------------
// Skill tree detail
// ---------------------------------------------------------------------------

export function SkillTree({ unitId, progress }) {
  const unit = UNIT_BY_ID[unitId]
  const back = (
    <a className="sh-back" href={STUDENT_ROUTES.practice}>
      <Icon name="arrowLeft" size={16} />
      Study &amp; practice
    </a>
  )

  if (!unit) {
    return (
      <section className="sh-section" aria-labelledby="sh-page-title">
        {back}
        <div className="sh-placeholder">
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title sh-title--sm">
            Skill tree not found
          </h1>
          <p className="sh-lead">There’s no skill tree at this address. Go back and pick one.</p>
        </div>
      </section>
    )
  }

  const { completed } = progress

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      {back}

      <header className="sp-tree-hero">
        <TopicArt topic={unit.id} size={104} className="sp-hero-art" />
        <div>
          <p className="sh-eyebrow">Skill tree · Unit {unit.number}</p>
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
            Learn {unit.tab}
          </h1>
          <p className="sh-lead">{unit.description}</p>
          <ul className="sp-topic-pills" aria-label="Topics covered">
            {unit.topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </header>

      <div className="sp-tree-layout">
        <div className="sp-tree-main">
          <article className="sp-path" aria-labelledby="sp-path-title">
            <div className="sp-path-cover" aria-hidden="true">
              <span className="window-dots">
                <span />
                <span />
                <span />
              </span>
              <span className="sp-path-prompt">~/cybercit/{unit.id}$ start --path</span>
            </div>
            <div className="sp-path-body">
              <p className="sp-card-tags">
                <span className="sh-tag">{unit.tab}</span>
                <span className="sh-tag is-blue">Learning path</span>
              </p>
              <h2 id="sp-path-title" className="sp-path-title">
                {unit.name}
              </h2>
              <ol className="sp-steps">
                {unit.activities.map((a, i) => {
                  const done = completed.has(a.id)
                  const isLab = a.type === 'lab'
                  return (
                    <li key={a.id} className={`sp-step${done ? ' is-done' : ''}`}>
                      <span className="sp-step-num" aria-hidden="true">
                        {done ? <Icon name="check" size={14} /> : i + 1}
                      </span>
                      <div className="sp-step-main">
                        <h3 className="sp-step-title">{a.title}</h3>
                        <p className="sh-item-meta">
                          <span className={`sh-tag${isLab ? ` is-${DIFFICULTY_TONE[a.difficulty]}` : ' is-sky'}`}>
                            {isLab ? `${a.code} · ${a.difficulty}` : `Lesson ${a.code}`}
                          </span>
                          {isLab ? (
                            <span className="sh-meta-mono sh-meta-pts">+{a.points} pts</span>
                          ) : (
                            <span className="sh-meta-mono">
                              <Icon name="clock" size={14} />
                              {a.minutes} min
                            </span>
                          )}
                          {done && <span className="sh-tag is-green">{isLab ? 'Passed' : 'Read'}</span>}
                        </p>
                      </div>
                      <a
                        className={`btn ${isLab ? 'btn-success' : 'btn-soft'} sh-btn-sm`}
                        href={a.href}
                      >
                        <Icon name={isLab ? 'play' : 'bookOpen'} size={14} />
                        {isLab ? 'Start lab' : 'Read'}
                        <span className="sh-sr-only">: {a.title}</span>
                      </a>
                    </li>
                  )
                })}
              </ol>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
