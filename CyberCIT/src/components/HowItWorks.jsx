import { STEPS } from '../data/site.jsx'

export default function HowItWorks() {
  return (
    <section className="section section--slate" id="how-it-works">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">Pedagogical Workflow</p>
          <h2 className="section-title">How CyberCIT Works in the Classroom</h2>
          <p className="section-sub">
            Designed around active learning, moving students from foundational theory to
            verifiable technical execution.
          </p>
        </header>

        <ol className="steps-grid">
          {STEPS.map((step) => (
            <li className="step-card" key={step.num}>
              <span className={`step-num tone-solid-${step.tone}`}>{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <ul className="chip-row" aria-label="Includes">
                {step.tags.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
