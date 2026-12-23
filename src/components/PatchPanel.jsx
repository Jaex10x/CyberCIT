import { useEffect, useRef, useState } from 'react'
import { AREAS, TRACKS, itemsOf } from '../data/tracks.js'
import { useDone } from '../lib/progress.js'
import { ROUTES } from '../routes.js'
import emptySwitch from '../assets/home/switch-empty.webp'
import fullSwitch from '../assets/home/switch-full.webp'
import logoUrl from '../assets/home/logo.svg'
import './PatchPanel.css'

// The switch on the home page. Every cable ends at a topic. On a large screen the
// cables plug themselves in once per visit (patchScene.js, loaded only for that).
// Otherwise it is a picture of the finished switch.

const TOPICS = AREAS.flatMap((area) => TRACKS.filter((t) => t.pair === area.pair))
// The yellow cables belong to the area whose `pair` is brown.
const CABLES = TOPICS.map((t) => ({ color: t.pair === 'brown' ? 'yellow' : t.pair }))

let played = false

const mayPlay = () =>
  !played &&
  window.matchMedia('(min-width: 1201px) and (prefers-reduced-motion: no-preference)').matches &&
  !navigator.connection?.saveData &&
  !/2g|3g/.test(navigator.connection?.effectiveType ?? '')

async function loadScene(canvas) {
  const logo = new Image(880, 1070)
  logo.src = logoUrl
  const font = "'Red Hat Display Variable'"
  const [{ createPatchScene }] = await Promise.all([
    import('./patchScene.js'),
    logo.decode(),
    document.fonts.load(`800 40px ${font}`),
  ])
  return () => createPatchScene(canvas, CABLES, { font, logo })
}

export default function PatchPanel() {
  const canvas = useRef(null)
  const [animate] = useState(mayPlay)
  const [stage, setStage] = useState(animate ? 'empty' : 'full') // then 'playing', then 'full'

  useEffect(() => {
    if (!animate) return
    let left = false
    let scene
    loadScene(canvas.current)
      .then((create) => {
        if (left) return
        scene = create()
        scene.empty()
        setStage('playing')
        scene.play(() => {
          played = true
          setStage('full')
        })
      })
      .catch(() => { if (!left) setStage('full') }) // no WebGL, or the download failed
    return () => {
      left = true
      scene?.dispose()
    }
  }, [animate])

  return (
    <div className="patch">
      <div className={`patch-switch is-${stage}`}>
        {animate && <img src={emptySwitch} width="2880" height="1060" alt="" className="patch-empty" />}
        {animate && <canvas ref={canvas} aria-hidden="true" />}
        <img
          src={fullSwitch}
          width="2880"
          height="1060"
          className="patch-full"
          alt="A CyberCIT network switch with twelve patch cables, one for each topic."
        />
      </div>
      <Topics />
    </div>
  )
}

function Topics() {
  const done = useDone()
  return (
    <nav className="patch-areas" aria-label="Topics">
      {AREAS.map((area) => (
        <section key={area.pair} className={`patch-area is-${area.pair}`} aria-labelledby={`patch-${area.pair}`}>
          <div className="patch-area-name">
            <h2 id={`patch-${area.pair}`}>{area.name}</h2>
            <p>{area.text}</p>
          </div>
          <ul>
            {TOPICS.filter((t) => t.pair === area.pair).map((t) => (
              <li key={t.id}>
                <a href={ROUTES.topic(t.id)}>
                  <strong>{t.name}</strong>
                  <TopicCount topic={t} done={done} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}

function TopicCount({ topic, done }) {
  const all = itemsOf(topic)
  const finished = all.filter((id) => done.has(id)).length
  const labs = all.length - topic.lessons.length
  if (finished > 0) return <span>{finished} of {all.length} done</span>
  return <span>{topic.lessons.length} lessons{labs > 0 && `, ${labs} ${labs === 1 ? 'lab' : 'labs'}`}</span>
}
