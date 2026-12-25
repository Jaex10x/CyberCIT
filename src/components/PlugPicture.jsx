import { useEffect, useRef, useState } from 'react'
import logoUrl from '../assets/home/logo.svg'
import bandIn from '../assets/auth/band-in.webp'
import bandOut from '../assets/auth/band-out.webp'
import wideIn from '../assets/auth/wide-in.webp'
import wideOut from '../assets/auth/wide-out.webp'

// The port next to the sign up and log in forms. Large screens get the 3D scene
// (plugScene.js, loaded only for that). Everything else gets two pictures of it, one
// with the cable out and one with it plugged in. It is decoration: the form says
// everything in words.

const LARGE = '(min-width: 1200px)'

const mayMove = () =>
  window.matchMedia(`${LARGE} and (prefers-reduced-motion: no-preference)`).matches &&
  !navigator.connection?.saveData &&
  !/2g|3g/.test(navigator.connection?.effectiveType ?? '')

async function loadScene() {
  const logo = new Image(880, 1050)
  logo.src = logoUrl
  const font = "'Red Hat Display Variable'"
  const [{ createPlugScene }] = await Promise.all([
    import('./plugScene.js'),
    logo.decode(),
    document.fonts.load(`900 40px ${font}`),
  ])
  return (canvas) => createPlugScene(canvas, { font, logo })
}

// filled: how many fields are filled in. light: 'off', 'green' or 'red'.
export default function PlugPicture({ name, filled, plugged, light }) {
  const canvas = useRef(null)
  const [scene, setScene] = useState(null)
  const [move] = useState(mayMove)

  useEffect(() => {
    if (!move) return
    let left = false
    let made
    const resize = () => made?.resize()
    loadScene()
      .then((create) => {
        if (left) return
        made = create(canvas.current)
        made.resize()
        setScene(made)
      })
      .catch(() => {}) // no WebGL, or the download failed: the picture stays
    window.addEventListener('resize', resize)
    return () => {
      left = true
      window.removeEventListener('resize', resize)
      made?.dispose()
      setScene(null)
    }
  }, [move])

  useEffect(() => scene?.name(name), [scene, name])
  useEffect(() => scene?.light(light), [scene, light])
  useEffect(() => scene?.move(plugged ? 0 : 1 - 0.14 * filled), [scene, plugged, filled])

  return (
    <div className={`auth-picture${plugged ? ' is-plugged' : ''}${scene ? ' has-scene' : ''}`} aria-hidden="true">
      {[['is-out', wideOut, bandOut], ['is-in', wideIn, bandIn]].map(([state, wide, band]) => (
        <picture key={state} className={state}>
          <source media={LARGE} srcSet={wide} />
          <img src={band} alt="" />
        </picture>
      ))}
      {move && <canvas ref={canvas} />}
    </div>
  )
}
