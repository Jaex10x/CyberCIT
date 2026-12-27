import { useState } from 'react'
import { LAB_GUIDES } from '../data/labs.js'
import { AREAS, TRACKS, handsOnOf, labCount } from '../data/tracks.js'
import { clearProgress, useDone } from '../lib/progress.js'
import { ROUTES } from '../routes.js'
import { TOPIC_PICTURES } from '../data/topicPictures.js'

// Every lesson and lab on one page, with a search.

const itemsOf = (t) => [
  ...t.lessons.map((l) => ({ id: l.id, title: l.title, href: ROUTES.lesson(l.id), isLesson: true, text: `${l.summary} ${l.keywords}` })),
  ...t.labs.map((id) => ({ id, title: LAB_GUIDES[id].title, href: ROUTES.lab(id), kind: 'Linux lab', text: LAB_GUIDES[id].summary })),
  ...handsOnOf(t.id).map((h) => ({ ...h, kind: 'Network lab' })),
]
// A topic with more items than this gets a row of its own, so its list has room.
const LONG = 12

const INDEX = TRACKS.map((t) => ({ track: t, items: itemsOf(t) }))

export default function TopicsPage() {
  const done = useDone()
  const [query, setQuery] = useState('')
  const [asking, setAsking] = useState(false)

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = INDEX.map(({ track, items }) => ({
    track,
    items: items.filter((i) => words.every((w) => `${track.name} ${i.title} ${i.text}`.toLowerCase().includes(w))),
  })).filter((g) => g.items.length > 0)
  const total = found.reduce((n, g) => n + g.items.length, 0)
  const labs = labCount(done)

  return (
    <div className="wrap page">
      <title>All topics | CyberCIT</title>
      <div className="topics-head">
        <h1>All topics</h1>
        <div className="search">
          <label htmlFor="search">Search lessons and labs</label>
          <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="firewall, phishing, subnet" autoComplete="off" />
          <p role="status">
            {query ? (total === 0 ? 'Nothing found. Try a shorter word.' : `${total} found`) : `${labs.finished} of ${labs.all} labs finished`}
          </p>
        </div>
      </div>

      {AREAS.map((area) => {
        const groups = found.filter((g) => g.track.pair === area.pair)
        if (groups.length === 0) return null
        return (
          <section key={area.pair} className={`area is-${area.pair}`} aria-labelledby={`area-${area.pair}`}>
            <div className="area-name">
              <h2 id={`area-${area.pair}`}>{area.name}</h2>
              <p>{area.text}</p>
            </div>
            <div className="shelf">
              {groups.map(({ track, items }) => (
                <div key={track.id} className={`shelf-topic${items.length > LONG ? ' is-long' : ''}`}>
                  <a className="shelf-picture" href={ROUTES.topic(track.id)} tabIndex={-1} aria-hidden="true">
                    <img src={TOPIC_PICTURES[track.id]} width="1200" height="900" loading="lazy" alt="" />
                  </a>
                  <div className="shelf-text">
                    <h3><a href={ROUTES.topic(track.id)}>{track.name}</a></h3>
                    <div className="shelf-lists">
                      <Items items={items.filter((i) => i.isLesson)} done={done} />
                      <Items items={items.filter((i) => !i.isLesson)} done={done} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )
      })}

      {done.size > 0 && (
        <p className="forget">
          {asking ? (
            <>
              Forget everything you read and finished?{' '}
              <button type="button" className="text-button" onClick={() => { clearProgress(); setAsking(false) }}>Forget it</button>{' '}
              <button type="button" className="text-button" onClick={() => setAsking(false)}>Keep it</button>
            </>
          ) : (
            <button type="button" className="text-button" onClick={() => setAsking(true)}>Clear my progress</button>
          )}
        </p>
      )}
    </div>
  )
}

function Items({ items, done }) {
  if (items.length === 0) return null
  return (
    <ul>
      {items.map((i) => (
        <li key={i.id} className={`has-light${done.has(i.id) ? (i.isLesson ? ' is-read' : ' is-done') : ''}`}>
          <span>
            <a href={i.href}>{i.title}</a>
            {i.kind && <span className="kind">{i.kind}</span>}
            {done.has(i.id) && <span className="sh-sr-only"> ({i.isLesson ? 'read' : 'finished'})</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
