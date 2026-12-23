import { useState } from 'react'
import { LAB_GUIDES } from '../data/labs.js'
import { ALL_LESSONS, AREAS, TRACKS, benchTasksOf } from '../data/tracks.js'
import { clearProgress, useDone } from '../lib/progress.js'
import { ROUTES } from '../routes.js'

// Every lesson and lab on one page, with a search.

const itemsOf = (t) => [
  ...t.lessons.map((l) => ({ id: l.id, title: l.title, href: ROUTES.lesson(l.id), text: `${l.summary} ${l.keywords}` })),
  ...t.labs.map((id) => ({ id, title: LAB_GUIDES[id].title, href: ROUTES.lab(id), kind: 'Linux lab', text: LAB_GUIDES[id].summary })),
  ...benchTasksOf(t.id).map((b) => ({ id: b.id, title: b.title, href: ROUTES.task(b.id), kind: 'Network lab', text: b.brief })),
]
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
  const read = ALL_LESSONS.filter((l) => done.has(l.id)).length

  return (
    <div className="wrap page">
      <title>All topics | CyberCIT</title>
      <div className="topics-head">
        <h1>All topics</h1>
        <div className="search">
          <label htmlFor="search">Search lessons and labs</label>
          <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="firewall, phishing, subnet" autoComplete="off" />
          <p role="status">
            {query ? (total === 0 ? 'Nothing found. Try a shorter word.' : `${total} found`) : `${read} of ${ALL_LESSONS.length} lessons read`}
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
            <div className="area-topics">
              {groups.map(({ track, items }) => (
                <div key={track.id}>
                  <h3><a href={ROUTES.topic(track.id)}>{track.name}</a></h3>
                  <ul>
                    {items.map((i) => (
                      <li key={i.id} className={`has-light${done.has(i.id) ? ' is-done' : ''}`}>
                        <span>
                          <a href={i.href}>{i.title}</a>
                          {i.kind && <span className="kind">{i.kind}</span>}
                          {done.has(i.id) && <span className="sh-sr-only"> (finished)</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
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
              Forget everything you finished?{' '}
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
