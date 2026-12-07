import Icon from './Icon.jsx'
import SubnetLab from './SubnetLab.jsx'
import { HERO_FEATURES, ROUTES } from '../data/site.jsx'

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow-pill">
            <span className="pulse-dot" aria-hidden="true" />
            Academic Networking &amp; Cybersecurity Platform
          </span>

          <h1 className="hero-title">
            Master Networking &amp; Cybersecurity Through{' '}
            <span className="text-accent">
              <span className="nowrap">Hands-On</span> Practice.
            </span>
          </h1>

          <p className="hero-lead">
            A clean, zero-setup classroom platform built for students and educators. Read
            structured lessons, solve auto-graded labs in{' '}
            <strong>IPv4 Subnetting, SOC Log Triage, GRC Risk Matrices, and Firewall ACLs</strong>,
            and take instant mastery exams.
          </p>

          <div className="hero-ctas">
            <a className="btn btn-primary btn-lg" href={ROUTES.classroom}>
              Start Learning Free
              <Icon name="arrowRight" size={20} />
            </a>
            <a className="btn btn-outline btn-lg" href="#curriculum">
              Explore 6-Unit Curriculum
            </a>
          </div>

          <ul className="hero-features">
            {HERO_FEATURES.map((f) => (
              <li key={f.label}>
                <Icon name={f.icon} size={19} className={`ink-${f.tone}`} />
                {f.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-visual" id="labs">
          <SubnetLab />
        </div>
      </div>
    </section>
  )
}
