import { Missing } from '../Site.jsx'
import { LAB_GUIDES } from '../data/labs.js'
import { TRACK_BY_ID, TRACKS, areaOf, handsOnOf, labCount, nextLabId } from '../data/tracks.js'
import { useDone } from '../lib/progress.js'
import { ROUTES } from '../routes.js'
import { TOPIC_PICTURES } from '../data/topicPictures.js'

// One topic: its lessons in order along a cable, then its labs.
export default function TopicPage({ id }) {
  const done = useDone()
  const topic = Object.hasOwn(TRACK_BY_ID, id) ? TRACK_BY_ID[id] : null
  if (!topic) return <Missing>There is no topic with this name.</Missing>

  const labs = [
    ...handsOnOf(id),
    ...topic.labs.map((l) => ({ id: l, title: LAB_GUIDES[l].title, text: LAB_GUIDES[l].summary, where: 'Linux machine', href: ROUTES.lab(l) })),
  ]
  const { finished } = labCount(done, [topic])
  const next = topic.lessons.find((l) => !done.has(l.id))
  const nextLab = labs.find((l) => l.id === nextLabId(topic, done))
  const others = TRACKS.filter((t) => t.pair === topic.pair && t !== topic)

  return (
    <div className={`wrap page topic is-${topic.pair}`}>
      <title>{`${topic.name} | CyberCIT`}</title>
      <header className="topic-head">
        <img src={TOPIC_PICTURES[id]} width="1200" height="900" alt="" />
        <div>
          <h1>{topic.name}</h1>
          <p className="lead">{topic.description}</p>
          <div className="topic-start">
            {next ? (
              <a className="button" href={ROUTES.lesson(next.id)}>
                {next.number === 1 ? 'Start the first lesson' : `Continue with lesson ${next.number}`}
              </a>
            ) : nextLab ? (
              <a className="button" href={nextLab.href}>Practice: {nextLab.title}</a>
            ) : (
              <p className="all-read">You have read every lesson here.</p>
            )}
          </div>
        </div>
      </header>

      <div className="topic-body">
        <section aria-labelledby="lessons">
          <h2 id="lessons">Lessons</h2>
          <ol className="wire">
            {topic.lessons.map((l) => (
              <li key={l.id} className={done.has(l.id) ? 'is-done' : undefined}>
                <a href={ROUTES.lesson(l.id)}>
                  <strong>{l.title}</strong>
                  <span>{l.summary}</span>
                </a>
                {done.has(l.id) && <span className="sh-sr-only">Read</span>}
              </li>
            ))}
          </ol>
        </section>

        <aside>
          {labs.length > 0 && (
            <section aria-labelledby="labs">
              <h2 id="labs">Practice</h2>
              <p className="labs-count">{finished} of {labs.length} {labs.length === 1 ? 'lab' : 'labs'} finished</p>
              <ul className="labs">
                {labs.map((l) => (
                  <li key={l.id} className={`has-light${done.has(l.id) ? ' is-done' : ''}`}>
                    <a href={l.href}>
                      <strong>{l.title}</strong>
                      <span>{l.text}</span>
                      <em>{l.where}{done.has(l.id) && ', finished'}</em>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="related">
            <h2 id="related">More in {areaOf(topic).name.toLowerCase()}</h2>
            <ul className="link-list">
              {others.map((t) => <li key={t.id}><a href={ROUTES.topic(t.id)}>{t.name}</a></li>)}
              {id === 'networking' && <li><a href={ROUTES.subnet}>Subnet drill</a></li>}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
