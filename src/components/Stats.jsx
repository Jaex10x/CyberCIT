import Icon from './Icon.jsx'
import { STATS } from '../data/site.jsx'

export default function Stats() {
  return (
    <section className="stats" aria-label="Platform at a glance">
      <div className="container stats-grid">
        {STATS.map((s) => (
          <div className="stat" key={s.value}>
            <span className={`icon-tile tone-${s.tone}`}>
              <Icon name={s.icon} size={24} />
            </span>
            <div>
              <p className="stat-value">{s.value}</p>
              <p className="stat-label">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
