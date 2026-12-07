import Logo from './Logo.jsx'
import { FOOTER_LINKS, ROUTES } from '../data/site.jsx'
import { UNITS } from '../data/curriculum.js'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo dark />
          <p className="footer-tagline">
            A zero-setup classroom for networking and cybersecurity: structured lessons,
            auto-graded labs, and instant mastery exams in the browser.
          </p>
        </div>

        <div className="footer-col">
          <h4>Platform</h4>
          {FOOTER_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>

        <div className="footer-col">
          <h4>Get Started</h4>
          <a href={ROUTES.classroom}>Enter Classroom</a>
          <a href={ROUTES.studentWorkspace}>Student Workspace</a>
          <a href={ROUTES.builder}>Instructor Builder</a>
          <a href={ROUTES.quizBuilder}>Custom Quiz Builder</a>
        </div>

        <div className="footer-col">
          <h4>Domains</h4>
          <ul>
            {UNITS.map((u) => (
              <li key={u.id}>{u.tab}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} CyberCIT. Built for the classroom.</span>
        <span className="footer-status">
          <span className="status-dot" aria-hidden="true" />
          100% browser-based · No VMs required
        </span>
      </div>
    </footer>
  )
}
