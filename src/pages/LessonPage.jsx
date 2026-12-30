import { use, useEffect, useState } from 'react'
import { Missing } from '../Site.jsx'
import SubnetDrill from '../components/SubnetDrill.jsx'
import { LAB_GUIDES } from '../data/labs.js'
import { OVERVIEWS } from '../data/overviews.js'
import { LESSON_BY_ID, TRACK_BY_ID, handsOnOf } from '../data/tracks.js'
import { markDone, unmark, useDone } from '../lib/progress.js'
import { lessonLength } from '../lib/reading.js'
import { ROUTES } from '../routes.js'
import { loadNotes } from './notes.js'
import './lesson.css'

// Reading page of a lesson. Its notes are { summary?, sections, source?, partial? }.
// A section is { id, title, blocks, part?, partIntro? }; `part` starts a new part of a
// long lesson. The block types are the cases in Block below; data/notes/blocks.js has
// short ways to write the common ones.

export default function LessonPage({ id }) {
  const lesson = Object.hasOwn(LESSON_BY_ID, id) ? LESSON_BY_ID[id] : null
  return lesson ? <Lesson lesson={lesson} /> : <Missing>There is no lesson with this name.</Missing>
}

function Lesson({ lesson }) {
  const notes = use(loadNotes(lesson))
  const done = useDone().has(lesson.id)
  const topic = TRACK_BY_ID[lesson.track]
  const next = topic.lessons[lesson.number]
  const previous = topic.lessons[lesson.number - 2]

  const at = useSectionInView(notes.sections)

  useEffect(() => {
    if (next) loadNotes(next).catch(() => {})
  }, [next])

  return (
    <div className={`wrap page lesson is-${topic.pair}`}>
      <title>{`${lesson.title} | CyberCIT`}</title>
      <header className="ls-head">
        <a className="back" href={ROUTES.topic(topic.id)}>{topic.name}</a>
        <h1>{lesson.title}</h1>
        <p className="lead">{notes.summary ?? lesson.summary}</p>
        <Overview lesson={lesson} length={lessonLength(notes)} />
      </header>

      <aside className="ls-side">
        <nav aria-labelledby="ls-toc-title">
          <h2 id="ls-toc-title">On this page</h2>
          <ol className="ls-toc">
            {notes.sections.map((s, i) => (
              <li key={s.id} className={i <= at ? 'is-passed' : undefined}>
                {s.part && <span className="ls-toc-part">{s.part}</span>}
                {/* The site routes on the URL hash, so jump without changing it. */}
                <a href={`#ls-${s.id}`} aria-current={i === at ? 'location' : undefined} onClick={(e) => jumpTo(e, `ls-${s.id}`)}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <aside className="ls-practice-side" aria-label="Practice">
        {lesson.id === 'networking-5' ? <SubnetDrill /> : <PracticeLinks topic={topic} />}
      </aside>

      <article className="ls-article">
        {notes.sections.map((s) => (
          <section key={s.id} className={`ls-section${s.part ? ' has-part' : ''}`} aria-labelledby={`ls-${s.id}`}>
            {s.part && <p className="ls-part-label">{s.part}</p>}
            {s.partIntro && <p className="ls-p">{s.partIntro}</p>}
            <h2 id={`ls-${s.id}`} className="ls-h2" tabIndex={-1}>{s.title}</h2>
            {s.blocks.map((b, i) => <Block key={i} block={b} />)}
          </section>
        ))}

        <footer className="ls-foot">
          <button
            type="button"
            className={`button${done ? ' is-plain' : ''}`}
            aria-pressed={done}
            onClick={() => (done ? unmark(lesson.id) : markDone(lesson.id))}
          >
            {done ? 'Read. Mark as unread' : 'Mark as read'}
          </button>
          <nav className="ls-next" aria-label="More lessons">
            {next && <a href={ROUTES.lesson(next.id)} onClick={() => markDone(lesson.id)}>Next lesson<strong>{next.title}</strong></a>}
            {!next && topic.labs[0] && <a href={ROUTES.lab(topic.labs[0])} onClick={() => markDone(lesson.id)}>Now try it<strong>{LAB_GUIDES[topic.labs[0]].title}</strong></a>}
            {previous && <a href={ROUTES.lesson(previous.id)}>Previous lesson<strong>{previous.title}</strong></a>}
          </nav>
          {notes.source && (
            <p className="ls-credit">
              {notes.source.covers} adapted from{' '}
              <a href={notes.source.href} target="_blank" rel="noreferrer">{notes.source.label}</a>{' '}
              ({notes.source.license} license).
            </p>
          )}
        </footer>
      </article>
    </div>
  )
}

// What to expect before reading: how long it takes, what it is good for, and what helps.
function Overview({ lesson, length }) {
  const { goals, before } = OVERVIEWS[lesson.id]
  return (
    <div className="ls-overview">
      <section aria-labelledby="ls-goals-title">
        <h2 id="ls-goals-title">After this lesson you can</h2>
        <ul className="ls-list">
          {goals.map((g) => <li key={g}>{g}</li>)}
        </ul>
      </section>
      <dl>
        <div>
          <dt>Length</dt>
          <dd>{length}</dd>
        </div>
        <div>
          <dt>Read first</dt>
          {before.length === 0 && <dd>Nothing. You can start here.</dd>}
          {before.map((id) => {
            const { title, track } = LESSON_BY_ID[id]
            return (
              <dd key={id}>
                <a href={ROUTES.lesson(id)}>{track === lesson.track ? title : `${TRACK_BY_ID[track].name}: ${title}`}</a>
              </dd>
            )
          })}
        </div>
      </dl>
    </div>
  )
}

// The index of the last section whose heading has scrolled past the top of the window.
function useSectionInView(sections) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    const headings = sections.map((s) => document.getElementById(`ls-${s.id}`))
    const update = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const last = headings.findLastIndex((h) => h?.getBoundingClientRect().top < 180)
      setAt(atEnd ? headings.length - 1 : Math.max(0, last))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [sections])
  return at
}

function PracticeLinks({ topic }) {
  const labs = [
    ...handsOnOf(topic.id),
    ...topic.labs.map((id) => ({ id, title: LAB_GUIDES[id].title, href: ROUTES.lab(id) })),
  ]
  const done = useDone()
  if (labs.length === 0) return null
  return (
    <div className="ls-try">
      <h2>Practice</h2>
      <ul>
        {labs.map((l) => (
          <li key={l.id} className={`has-light${done.has(l.id) ? ' is-done' : ''}`}>
            <a href={l.href}>{l.title}</a>
            {done.has(l.id) && <span className="sh-sr-only"> (finished)</span>}
          </li>
        ))}
      </ul>
    </div>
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
    case 'quiz':
      return <Quiz items={b.items} />
    case 'code':
      return (
        <figure className="ls-code">
          <pre tabIndex={0}><code>{b.text}</code></pre>
          {b.caption && <figcaption>{b.caption}</figcaption>}
        </figure>
      )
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

// ---- Quiz: choose an answer and see at once why it is right or wrong ------------

function Quiz({ items }) {
  return (
    <ol className="ls-quiz">
      {items.map((item) => <Question key={item.q} {...item} />)}
    </ol>
  )
}

function Question({ q, options, answer, why }) {
  const [chosen, setChosen] = useState(null)
  const right = chosen === answer
  return (
    <li>
      <fieldset>
        <legend>{q}</legend>
        {options.map((o, i) => (
          <label key={o} className={chosen === i ? (right ? 'is-right' : 'is-wrong') : undefined}>
            <input type="radio" name={q} checked={chosen === i} onChange={() => setChosen(i)} />
            {o}
          </label>
        ))}
      </fieldset>
      <p role="status">
        {chosen !== null && (right ? <><strong>Right.</strong> {why}</> : <><strong>Not quite.</strong> Try another answer.</>)}
      </p>
    </li>
  )
}
