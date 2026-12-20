import Icon from '../components/Icon.jsx'
import { lessonLength } from '../data/curriculum.js'
import { LESSON_NOTES } from '../data/lessons.js'
import { ALL_UNITS, STUDENT_ROUTES } from './progress.js'
import TopicList from './TopicList.jsx'

// Reading page for a lesson (#/lesson/:id): its notes from data/lessons.js, or
// its topic outline if the notes are not written yet.
// Class names start with ls-.

export default function LessonPage({ id }) {
  const notes = LESSON_NOTES[id]
  const unit = ALL_UNITS.find((u) => u.activities.some((a) => a.id === id))
  const index = unit.activities.findIndex((a) => a.id === id)
  const lesson = unit.activities[index]
  const next = unit.activities[index + 1]
  const length = lessonLength(lesson)

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <a className="sh-back" href={STUDENT_ROUTES.skillTree(unit.id)}>
        <Icon name="arrowLeft" size={16} />
        {unit.tab} skill tree
      </a>

      <header className="ls-head">
        <p className="sh-eyebrow">
          Unit {unit.number} · {unit.tab} · Lesson {lesson.code}
        </p>
        <h1 id="sh-page-title" tabIndex={-1} className="sh-title">
          {lesson.title}
        </h1>
        {notes && <p className="sh-lead">{notes.summary}</p>}
        <p className="sh-item-meta ls-meta">
          <span className="sh-tag is-sky">Lesson {lesson.code}</span>
          {length && (
            <span className="sh-meta-mono">
              <Icon name="bookOpen" size={14} />
              {length}
            </span>
          )}
        </p>
      </header>

      {notes ? (
        <Notes notes={notes} topics={lesson.topics} next={next} />
      ) : (
        <article className="ls-article">
          <section className="ls-section" aria-labelledby="ls-topics">
            <h2 id="ls-topics" className="ls-h2">
              Topics in this lesson
            </h2>
            <TopicList topics={lesson.topics} />
          </section>
          <footer className="ls-foot">
            <p className="ls-credit">The reading notes for this lesson are still being written.</p>
            <NextLink next={next} />
          </footer>
        </article>
      )}
    </section>
  )
}

function Notes({ notes, topics, next }) {
  return (
    <div className="ls-layout">
      <article className="ls-article">
        {topics && (
          <details className="ls-topics">
            <summary>Topics in this lesson</summary>
            <TopicList topics={topics} />
          </details>
        )}
        {notes.sections.map((s) => (
          <section
            key={s.id}
            className={`ls-section${s.part ? ' has-part' : ''}`}
            aria-labelledby={`ls-${s.id}`}
          >
            {s.part && <p className="ls-part-label">{s.part}</p>}
            {s.partIntro && <p className="ls-p ls-part-intro">{s.partIntro}</p>}
            <h2 id={`ls-${s.id}`} className="ls-h2" tabIndex={-1}>
              {s.title}
            </h2>
            {s.blocks.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </section>
        ))}

        <footer className="ls-foot">
          {notes.partial && (
            <p className="ls-credit">
              Notes for the other topics in this lesson are still being written.
            </p>
          )}
          {notes.source && (
            <p className="ls-credit">
              {notes.source.covers} adapted from{' '}
              <a href={notes.source.href} target="_blank" rel="noreferrer">
                {notes.source.label}
              </a>{' '}
              ({notes.source.license} license).
            </p>
          )}
          <NextLink next={next} />
        </footer>
      </article>

      <aside className="ls-side" aria-label="Lesson contents">
        <nav className="sp-panel" aria-labelledby="ls-toc-title">
          <h2 id="ls-toc-title" className="sp-panel-title">
            <Icon name="bookOpen" size={18} />
            On this page
          </h2>
          <ol className="ls-toc">
            {notes.sections.map((s) => (
              <li key={s.id}>
                {s.part && <span className="ls-toc-part">{s.part}</span>}
                {/* The app routes on the URL hash, so jump without changing it. */}
                <a href={`#ls-${s.id}`} onClick={(e) => jumpTo(e, `ls-${s.id}`)}>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
    </div>
  )
}

function NextLink({ next }) {
  if (!next) return null
  return (
    <a className="ls-next" href={next.href}>
      <span className="ls-next-kicker">Up next</span>
      <span className="ls-next-title">
        {next.type === 'lab' ? next.code : `Lesson ${next.code}`}: {next.title}
      </span>
      <Icon name="arrowRight" size={18} />
    </a>
  )
}

function jumpTo(event, targetId) {
  event.preventDefault()
  const heading = document.getElementById(targetId)
  heading?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  heading?.focus({ preventScroll: true })
}

function Block({ block: b }) {
  switch (b.type) {
    case 'p':
      return <p className="ls-p">{b.text}</p>
    case 'example':
      return (
        <p className="ls-example">
          <strong>Example:</strong> {b.text}
        </p>
      )
    case 'image':
      return (
        <img
          className={`ls-image${b.diagram ? ' is-diagram' : ''}`}
          src={b.src}
          width={b.width}
          height={b.height}
          alt={b.alt}
          loading="lazy"
        />
      )
    case 'list': {
      const List = b.ordered ? 'ol' : 'ul'
      return (
        <List className="ls-list">
          {b.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </List>
      )
    }
    case 'terms':
      return (
        <dl className="ls-terms">
          {b.items.map(({ term, text, points, example, image }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
              {points && (
                <dd>
                  <ul className="ls-list">
                    {points.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </dd>
              )}
              {example && (
                <dd className="ls-example">
                  <strong>Example:</strong> {example}
                </dd>
              )}
              {image && (
                <dd className="ls-terms-image">
                  <img className="ls-image" {...image} loading="lazy" />
                </dd>
              )}
            </div>
          ))}
        </dl>
      )
    case 'callout':
      return (
        <aside className="ls-callout">
          <p className="ls-callout-title">{b.title}</p>
          <p>{b.text}</p>
        </aside>
      )
    case 'layerStack':
      return <LayerStack layers={b.layers} />
    case 'encapsulation':
      return <Encapsulation rows={b.rows} />
    case 'layerCards':
      return <LayerCards layers={b.layers} />
    case 'table':
      return <Table {...b} />
    case 'ipBits':
      return <IpBits {...b} />
    case 'worked':
      return <Worked {...b} />
    case 'practice':
      return <Practice items={b.items} />
    default:
      return null
  }
}

// ---- Layer stack: one 3D block per layer ---------------------------------

const FRONT = 232
const SIDE = 50
const DEPTH = 12
const HEIGHT = 56

function LayerBlock({ n, name }) {
  const w = FRONT + SIDE
  const h = HEIGHT + DEPTH
  return (
    <svg
      className="ls-block"
      viewBox={`-1 -1 ${w + 2} ${h + 2}`}
      aria-hidden="true"
      focusable="false"
    >
      <polygon
        className="ls-block-top"
        points={`0,${DEPTH} ${SIDE},0 ${w},0 ${FRONT},${DEPTH}`}
      />
      <rect className="ls-block-front" x="0" y={DEPTH} width={FRONT} height={HEIGHT} />
      <polygon
        className="ls-block-side"
        points={`${FRONT},${DEPTH} ${w},0 ${w},${HEIGHT} ${FRONT},${h}`}
      />
      <text className="ls-block-label" x={FRONT / 2} y={DEPTH + HEIGHT / 2}>
        {name} layer
      </text>
      <text className="ls-block-num" x={FRONT + SIDE / 2} y={(DEPTH + HEIGHT) / 2 + 1}>
        {n}
      </text>
    </svg>
  )
}

function LayerStack({ layers }) {
  return (
    <ol className="ls-stack" aria-label="The seven OSI layers, from top to bottom">
      {layers.map((l) => (
        <li key={l.n} className={`ls-stack-row is-l${l.n}`}>
          <LayerBlock n={l.n} name={l.name} />
          <p className="ls-stack-text">
            <span className="sh-sr-only">
              Layer {l.n}, {l.name}:{' '}
            </span>
            {l.summary}
          </p>
        </li>
      ))}
    </ol>
  )
}

// ---- Encapsulation: headers added at each layer ----------------------------

const PART_LAYER = { 'TCP/UDP': 4, IP: 3, Frame: 2, FCS: 2 }

function Encapsulation({ rows }) {
  return (
    <ol className="ls-encap" aria-label="Encapsulation, from the upper layers down to Layer 1">
      {rows.map((r) => (
        <li key={r.layer} className="ls-encap-row">
          <span className="ls-encap-layer">
            {r.layer}
            <span className="ls-encap-pdu">{r.pdu}</span>
          </span>
          <span className="ls-encap-parts">
            {r.parts.map((p) => {
              const n = PART_LAYER[p]
              const kind = r.pdu === 'Bits' ? 'is-bits' : n ? `is-header is-l${n}` : 'is-data'
              return (
                <span key={p} className={`ls-part ${kind}`}>
                  {p}
                  {n && <span className="sh-sr-only"> {p === 'FCS' ? 'trailer' : 'header'}</span>}
                </span>
              )
            })}
          </span>
        </li>
      ))}
    </ol>
  )
}

// ---- Layer cards ------------------------------------------------------------

function LayerCards({ layers }) {
  return (
    <ol className="ls-cards">
      {layers.map((l) => (
        <li key={l.n} className="ls-card">
          <h3 className="ls-card-title">
            Layer {l.n}: {l.name}
          </h3>
          <ul className="ls-list ls-card-does">
            {l.does.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <dl className="ls-card-facts">
            <div>
              <dt>PDU:</dt> <dd>{l.pdu}</dd>
            </div>
            <div>
              <dt>Devices:</dt> <dd>{l.devices.join(', ')}</dd>
            </div>
            <div>
              <dt>{l.n === 1 ? 'Media:' : 'Protocols:'}</dt> <dd>{l.protocols.join(', ')}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  )
}

function Table({ caption, head, rows, mono }) {
  const isMono = (i) => mono === true || (Array.isArray(mono) && mono.includes(i))
  return (
    <div className="ls-table-wrap">
      <table className="ls-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => {
                const className = isMono(i) ? 'is-mono' : undefined
                return i === 0 ? (
                  <th key={i} scope="row" className={className}>
                    {c}
                  </th>
                ) : (
                  <td key={i} className={className}>
                    {c}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ---- IPv4 bits: each octet in binary, network bits vs host bits -----------

function IpBits({ address, prefix, caption }) {
  const octets = address.split('.').map(Number)
  return (
    <figure className="ls-ipbits">
      <div className="ls-ipbits-octets" aria-hidden="true">
        {octets.map((o, i) => (
          <div key={i} className="ls-octet">
            <span className="ls-octet-dec">{o}</span>
            <span className="ls-octet-bits">
              {o
                .toString(2)
                .padStart(8, '0')
                .split('')
                .map((bit, j) => (
                  <span key={j} className={i * 8 + j < prefix ? 'is-net' : 'is-host'}>
                    {bit}
                  </span>
                ))}
            </span>
          </div>
        ))}
      </div>
      <p className="ls-ipbits-legend" aria-hidden="true">
        <span className="is-net">Network bits ({prefix})</span>
        <span className="is-host">Host bits ({32 - prefix})</span>
      </p>
      <figcaption className="ls-ipbits-caption">
        <span className="sh-sr-only">
          {address} in binary is{' '}
          {octets.map((o) => o.toString(2).padStart(8, '0')).join('.')}.{' '}
        </span>
        {caption}
      </figcaption>
    </figure>
  )
}

// ---- Worked example ---------------------------------------------------------

function Worked({ title, given, steps, answer }) {
  return (
    <div className="ls-worked">
      <p className="ls-worked-head">
        <span className="ls-worked-title">{title}</span>
        <code className="ls-worked-given">{given}</code>
      </p>
      <ol className="ls-worked-steps">
        {steps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      <dl className="ls-worked-answer">
        {answer.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// ---- Practice questions: answer stays hidden until the student opens it ---

function Practice({ items }) {
  return (
    <ol className="ls-practice">
      {items.map(({ q, a }) => (
        <li key={q} className="ls-q">
          <p className="ls-q-text">{q}</p>
          <details className="ls-q-answer">
            <summary>Show answer</summary>
            <p>{a}</p>
          </details>
        </li>
      ))}
    </ol>
  )
}
