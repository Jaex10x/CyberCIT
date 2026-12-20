import Icon from '../components/Icon.jsx'
import { lessonLength } from '../data/curriculum.js'
import {
  STUDENT_ROUTES,
  UNIT_BY_ID,
  UNIT_ICONS,
  courseProgress,
  examState,
  nextActivity,
  plural,
  stateFor,
  unitProgress,
} from './progress.js'

const MIN_SLOTS = 3

const STATE_LABEL = {
  'not-started': 'not started',
  'in-progress': 'in progress',
  completed: 'completed',
}

const slotNumber = (i) => String(i + 1).padStart(2, '0')

export function MyCourses({ student, courses, completed, onJoin }) {
  const empty = courses.length === 0
  const emptySlots = Math.max(MIN_SLOTS - courses.length - (empty ? 1 : 0), empty ? 0 : 1)
  const upNext = courses
    .map((course) => ({ course, next: nextActivity(course.unitIds, completed) }))
    .find((c) => c.next)

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      {/* <div className="sh-page-head">
        <div>
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
            Hi, {student.firstName}
          </h1>
          <p className="sh-lead">
            {empty
              ? 'Join your class with the code your teacher gives you. Lessons and labs are open in Study & practice anytime.'
              : 'Here are the courses you’re in. Open one to see its units.'}
          </p>
        </div>
        {!empty && (
          <button type="button" className="btn btn-primary" onClick={onJoin}>
            <Icon name="circlePlus" size={18} />
            Join course
          </button>
        )}
      </div> */}

      {upNext && <UpNext course={upNext.course} {...upNext.next} />}

      {/* Empty: the join tile sits alone in the center. With courses: the list
          fills the row and the join tile sits to its right. */}
      <div className={`sh-rack${empty ? ' is-empty' : ''}`}>
        {!empty && (
          <ol className="sh-slots">
            {courses.map((course, i) => (
              <CourseSlot key={course.code} course={course} index={i} completed={completed} />
            ))}
          </ol>
        )}

        <button type="button" className="sh-invite-btn" onClick={onJoin}>
          <Icon name="circlePlus" size={20} />
          Join course
        </button>
      </div>
    </section>
  )
}

function UpNext({ course, unit, activity }) {
  const isLesson = activity.type === 'lesson'
  const meta = isLesson ? lessonLength(activity) : null
  return (
    <div className="sh-upnext">
      <span className="sh-upnext-icon">
        <Icon name={isLesson ? 'bookOpen' : 'terminal'} size={20} />
      </span>
      <div className="sh-upnext-text">
        <p className="sh-upnext-kicker">
          Up next in {course.subject}, Unit {unit.number}
        </p>
        <p className="sh-upnext-title">
          {isLesson ? `Lesson ${activity.code}: ${activity.title}` : `${activity.code}: ${activity.title}`}
        </p>
      </div>
      {meta && <span className="sh-upnext-meta">{meta}</span>}
      <a className={`btn ${isLesson ? 'btn-primary' : 'btn-success'}`} href={activity.href}>
        <Icon name="play" size={15} />
        {isLesson ? 'Start lesson' : 'Start lab'}
      </a>
    </div>
  )
}

function Ports({ unitIds, completed }) {
  return (
    <ul className="sh-ports" aria-label="Unit progress">
      {unitIds.map((id) => {
        const unit = UNIT_BY_ID[id]
        const { done, total } = unitProgress(id, completed)
        const state = stateFor(done, total)
        const label = `Unit ${unit.number}, ${unit.tab}: ${done} of ${total} done`
        return (
          <li
            key={id}
            className={`sh-port is-${state}`}
            style={{ '--fill': `${(done / total) * 100}%` }}
            title={label}
          >
            <Icon name={UNIT_ICONS[id]} size={15} />
            <span className="sh-sr-only">{label}</span>
          </li>
        )
      })}
    </ul>
  )
}

function CourseSlot({ course, index, completed }) {
  const p = courseProgress(course, completed)
  return (
    <li className="sh-slot">
      <span className="sh-slot-num" aria-hidden="true">
        {slotNumber(index)}
      </span>
      <span className={`sh-light is-${p.state}`} aria-hidden="true" />
      <div className="sh-slot-main">
        <p className="sh-slot-meta">
          <span className="sh-subject">{course.subject}</span>
          <span className="sh-code-chip">{course.code}</span>
        </p>
        <h3 className="sh-slot-title">{course.name}</h3>
        <p className="sh-slot-text">
          {course.teacher}, {course.section}
        </p>
      </div>
      <div className="sh-slot-side">
        <Ports unitIds={course.unitIds} completed={completed} />
        <p className="sh-slot-count">
          {p.done}/{p.total} activities, {STATE_LABEL[p.state]}
        </p>
      </div>
      <a className="btn sh-btn-light sh-slot-cta" href={STUDENT_ROUTES.course(course.code)}>
        Open<span className="sh-sr-only"> {course.name}</span>
        <Icon name="arrowRight" size={16} />
      </a>
    </li>
  )
}

export function CoursePage({ course, code, progress, onJoin }) {
  if (!course) {
    return (
      <section className="sh-section" aria-labelledby="sh-page-title">
        <a className="sh-back" href={STUDENT_ROUTES.courses}>
          <Icon name="arrowLeft" size={16} />
          My courses
        </a>
        <div className="sh-placeholder">
          <span className="sh-placeholder-icon">
            <Icon name="lock" size={26} />
          </span>
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title sh-title--sm">
            You’re not in {code} yet
          </h1>
          <p className="sh-lead">
            Course pages open after you join with the class code. In this preview, joined
            courses reset when the page reloads.
          </p>
          <button type="button" className="btn btn-success" onClick={onJoin}>
            <Icon name="circlePlus" size={18} />
            Join course
          </button>
        </div>
      </section>
    )
  }

  const p = courseProgress(course, progress.completed)

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <a className="sh-back" href={STUDENT_ROUTES.courses}>
        <Icon name="arrowLeft" size={16} />
        My courses
      </a>

      <header className="sh-course-hero">
        <p className="sh-slot-meta">
          <span className="sh-subject">{course.subject}</span>
          <span className="sh-code-chip">{course.code}</span>
        </p>
        <h1 id="sh-page-title" tabIndex={-1} className="sh-course-title">
          {course.name}
        </h1>
        <dl className="sh-course-facts">
          <div>
            <dt>Teacher</dt>
            <dd>{course.teacher}</dd>
          </div>
          <div>
            <dt>Section</dt>
            <dd>{course.section}</dd>
          </div>
          <div>
            <dt>Term</dt>
            <dd>{course.term}</dd>
          </div>
        </dl>
        <div className="sh-course-progress">
          <div
            className="sh-bar sh-bar--dark"
            role="progressbar"
            aria-label="Course progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={p.percent}
          >
            <span style={{ width: `${p.percent}%` }} />
          </div>
          <p className="sh-course-progress-text">
            {p.done}/{p.total} activities, {p.percent}%
          </p>
        </div>
      </header>

      <h2 className="sh-subhead">Units</h2>
      <ol className="sh-unit-list">
        {course.unitIds.map((id) => (
          <UnitRow key={id} unitId={id} progress={progress} />
        ))}
      </ol>
    </section>
  )
}

function UnitRow({ unitId, progress }) {
  const { completed } = progress
  const unit = UNIT_BY_ID[unitId]
  const { done, total, left } = unitProgress(unitId, completed)
  const state = stateFor(done, total)
  const next = unit.activities.find((a) => !completed.has(a.id)) ?? unit.activities[0]
  const lessons = unit.activities.filter((a) => a.type === 'lesson').length
  const labs = total - lessons
  const exam = examState(unitId, progress)
  const action = state === 'not-started' ? 'Start' : state === 'in-progress' ? 'Continue' : 'Review'

  return (
    <li className="sh-unit-row">
      <span className={`sh-unit-icon is-${state}`}>
        <Icon name={UNIT_ICONS[unitId]} size={20} />
      </span>
      <div className="sh-unit-main">
        <p className="sh-unit-kicker">Unit {unit.number}</p>
        <h3 className="sh-unit-title">{unit.name}</h3>
        <p className="sh-unit-meta">
          {plural(lessons, 'lesson')}, {plural(labs, 'lab')}, mastery exam{' '}
          {exam === 'locked'
            ? `locked (${plural(left, 'activity', 'activities')} left)`
            : exam === 'passed'
              ? 'passed'
              : 'unlocked'}
        </p>
      </div>
      <div className="sh-unit-progress">
        <div
          className="sh-bar"
          role="progressbar"
          aria-label={`Unit ${unit.number} progress`}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <span style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <span className="sh-unit-count">
          {done}/{total}
        </span>
      </div>
      <a
        className={`btn ${state === 'not-started' ? 'btn-outline' : 'btn-primary'} sh-btn-sm`}
        href={next.href}
      >
        {action}
        <span className="sh-sr-only"> unit {unit.number}</span>
        <Icon name="arrowRight" size={15} />
      </a>
    </li>
  )
}
