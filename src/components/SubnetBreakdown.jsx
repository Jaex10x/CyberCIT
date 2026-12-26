import { useEffect, useRef, useState } from 'react'
import { explain, readMask } from '../lib/subnet.js'

// The right answer of a drill problem in three steps. The cubes (subnetScene.js, loaded
// when this opens) are decoration: the text of a step says everything they show.

const mayMove = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches

async function loadScene(canvas) {
  const font = "'Red Hat Mono Variable'"
  const [{ createSubnetScene }] = await Promise.all([
    import('./subnetScene.js'),
    document.fonts.load(`700 20px ${font}`),
  ])
  return createSubnetScene(canvas, { font })
}

// answers: what the student wrote, { mask, hosts }. start: the step to open at.
export default function SubnetBreakdown({ prefix, answers, start }) {
  const steps = explain(prefix, answers)
  const [at, setAt] = useState(start)
  const [scene, setScene] = useState(null)
  const [flat, setFlat] = useState(false)
  const canvas = useRef(null)
  const title = useRef(null)

  useEffect(() => title.current.focus(), [])

  useEffect(() => {
    let left = false
    let made
    const size = new ResizeObserver(() => made?.resize())
    size.observe(canvas.current)
    loadScene(canvas.current)
      .then((scene) => {
        if (left) return scene.dispose()
        made = scene
        made.resize()
        setScene(made)
      })
      .catch(() => !left && setFlat(true)) // no WebGL, or the download failed: the text stays
    return () => {
      left = true
      size.disconnect()
      made?.dispose()
      setScene(null)
    }
  }, [])

  useEffect(() => {
    scene?.show(at, prefix, readMask(answers.mask), mayMove())
  }, [scene, at, prefix, answers.mask])

  const step = steps[at]
  return (
    <section className="breakdown" aria-labelledby="breakdown-title">
      <h2 id="breakdown-title" ref={title} tabIndex={-1}>How to get the answer</h2>
      {!flat && <canvas ref={canvas} aria-hidden="true" />}
      <div className="breakdown-step" aria-live="polite">
        <h3>{at + 1}. {step.title}</h3>
        {step.yours && <p className="is-wrong">{step.yours}</p>}
        <p>{step.text}</p>
      </div>
      <div className="breakdown-nav">
        <button type="button" className="button is-plain is-small" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <span>Step {at + 1} of {steps.length}</span>
        <button type="button" className="button is-plain is-small" disabled={at === steps.length - 1} onClick={() => setAt(at + 1)}>Next step</button>
      </div>
    </section>
  )
}
