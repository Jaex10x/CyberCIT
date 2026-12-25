import { useCallback, useEffect, useRef, useState } from 'react'
import { VIEW } from './rackSpace.js'

const smooth = (t) => t * t * (3 - 2 * t)

// How the rack is looked at. `glide(change, ms)` goes to the view that `change(view)`
// gives little by little, and `setView` goes there at once.
export function useRackView() {
  const [view, show] = useState(VIEW)
  const now = useRef(VIEW) // several changes can come before React draws one
  const frame = useRef(0)

  const go = useCallback((next) => {
    now.current = next
    show(next)
  }, [])
  const setView = useCallback((change) => {
    cancelAnimationFrame(frame.current)
    go(change(now.current))
  }, [go])
  const glide = useCallback((change, ms) => {
    cancelAnimationFrame(frame.current)
    const from = now.current
    const to = change(from)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go(to)
    let start
    const step = (time) => {
      start ??= time
      const t = Math.min(1, (time - start) / ms)
      go(t === 1 ? to : Object.fromEntries(Object.keys(to).map((k) => [k, from[k] + (to[k] - from[k]) * smooth(t)])))
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }, [go])
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  return { view, setView, glide }
}
