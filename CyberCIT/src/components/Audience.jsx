import Icon from './Icon.jsx'
import { AUDIENCES } from '../data/site.jsx'

export default function Audience() {
  return (
    <section className="section section--slate" id="educators">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Classroom Ecosystem</p>
          <h2 className="section-title">Built for Students &amp; Educators</h2>
        </header>

        <div className="audience-grid">
          {AUDIENCES.map((a) => (
            <article className="audience-card" key={a.id} id={`for-${a.id}`}>
              <span className={`audience-badge tone-${a.tone}`}>
                <Icon name={a.badgeIcon} size={17} />
                {a.badge}
              </span>
              <h3>{a.title}</h3>
              <ul className="check-list">
                {a.points.map((p, i) => (
                  <li key={i}>
                    <Icon name="check" size={18} strokeWidth={2.5} className={`ink-${a.tone}`} />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="audience-cta">
                <a className={`btn btn-${a.cta.variant} btn-block btn-lg`} href={a.cta.href}>
                  {a.cta.label}
                  <Icon name="arrowRight" size={18} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
