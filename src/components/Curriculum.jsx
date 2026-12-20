import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { UNITS, lessonLength } from '../data/curriculum.js'
import { ROUTES } from '../data/site.jsx'

export default function Curriculum() {
  const [active, setActive] = useState(0)
  const tabRefs = useRef([])
  const unit = UNITS[active]
  const unitNumber = active + 1
  const lessons = unit.modules.filter((m) => m.type === 'lesson').length
  const labs = unit.modules.length - lessons

  const onTabKeyDown = (e, i) => {
    const last = UNITS.length - 1
    const next =
      e.key === 'ArrowRight' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null
    if (next === null) return
    e.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <section className="section" id="curriculum">
      <div className="container">
        <header className="curriculum-head">
          <div>
            <p className="eyebrow">Complete Syllabus</p>
            <h2 className="section-title">Explore the 6-Unit Curriculum</h2>
            <p className="section-sub">
              Click any unit below to see its reading modules, hands-on labs, and learning
              outcomes.
            </p>
          </div>
          <a className="btn btn-soft" href={ROUTES.courseMap}>
            Open Full Course Map
            <Icon name="arrowRight" size={16} />
          </a>
        </header>

        <div className="unit-tabs" role="tablist" aria-label="Curriculum units">
          {UNITS.map((u, i) => (
            <button
              key={u.id}
              ref={(el) => (tabRefs.current[i] = el)}
              id={`tab-${u.id}`}
              type="button"
              role="tab"
              className="unit-tab"
              aria-selected={i === active}
              aria-controls="unit-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
            >
              {i + 1}. {u.tab}
            </button>
          ))}
        </div>

        <div
          key={unit.id}
          id="unit-panel"
          className="unit-panel"
          role="tabpanel"
          aria-labelledby={`tab-${unit.id}`}
        >
          <div className="unit-info">
            <div className="unit-meta">
              <span className="unit-tag">{unit.tag}</span>
              <span className="unit-count">
                {lessons} Lessons • {labs} Hands-On Labs
              </span>
            </div>
            <h3 className="unit-title">{unit.title}</h3>
            <p className="unit-desc">{unit.description}</p>

            <p className="mini-label">Key Skills Covered</p>
            <ul className="skills-list">
              {unit.skills.map((s) => (
                <li key={s}>
                  <Icon name="check" size={18} strokeWidth={2.5} />
                  {s}
                </li>
              ))}
            </ul>

            <a className="btn btn-primary unit-cta" href={ROUTES.classroom}>
              Start Unit {unitNumber}: {unit.tab} in Classroom
              <Icon name="arrowRight" size={18} />
            </a>
          </div>

          <div className="unit-modules">
            <p className="mini-label">Included Unit Modules &amp; Labs</p>
            <ul className={`module-list${unit.modules.length > 6 ? ' is-long' : ''}`}>
              {unit.modules.map((m) => {
                const meta = m.type === 'lab' ? null : lessonLength(m)
                return (
                  <li className={`module module--${m.type}`} key={m.title}>
                    <span className="module-icon">
                      <Icon name={m.type === 'lab' ? 'zap' : 'bookOpen'} size={17} />
                    </span>
                    <span className="module-title">{m.title}</span>
                    {meta && <span className="module-meta">{meta}</span>}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
