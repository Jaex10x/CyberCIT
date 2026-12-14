import Icon from '../components/Icon.jsx'
import SubnetLab from '../components/SubnetLab.jsx'

const SANDBOXES = [
  { icon: 'network', title: 'Firewall ACL tester', text: 'Send test packets through your own rule list.' },
  { icon: 'key', title: 'Hash and cipher bench', text: 'Hash, encrypt and compare outputs side by side.' },
  { icon: 'activity', title: 'Log search console', text: 'Filter sample Windows and Linux logs.' },
  { icon: 'bug', title: 'Port scan reader', text: 'Paste scan output and see what each port means.' },
  { icon: 'cloud', title: 'IAM policy checker', text: 'Find over-broad permissions in a policy.' },
]

export default function Playground() {
  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <div className="sh-page-head">
        <div>
          <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
            Playground
          </h1>
          <p className="sh-lead">
            Practice as much as you like. Nothing here is graded or saved, and no points are
            given. Labs in Study &amp; practice are where points count.
          </p>
        </div>
      </div>

      <div className="sh-play-grid">
        <SubnetLab
          interactive
          title="playground // ipv4-subnet-sandbox"
          promptLabel="Subnetting practice"
          idPrefix="sh-play"
          showPoints={false}
        />

        <aside className="sh-sandboxes" aria-labelledby="sh-sandboxes-title">
          <h2 id="sh-sandboxes-title" className="sh-subhead">
            More sandboxes
          </h2>
          <ul className="sh-sandbox-list">
            {SANDBOXES.map((s) => (
              <li key={s.title} className="sh-sandbox">
                <span className="sh-sandbox-icon">
                  <Icon name={s.icon} size={18} />
                </span>
                <div>
                  <p className="sh-sandbox-title">{s.title}</p>
                  <p className="sh-sandbox-text">{s.text}</p>
                </div>
                <span className="sh-tag is-muted">Coming soon</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  )
}
