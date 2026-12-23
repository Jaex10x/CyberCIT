import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import penguin from '../assets/penguin.svg'
import './LinuxDesktop.css'

// Parts of the Ubuntu-style desktop that a lab runs on. The colors come from
// data-theme="linux" in LinuxDesktop.css. Class names start with lx-.

// Opens a window (onOpen), or is a link to another page (href).
export function DesktopIcon({ ref, icon, label, onOpen, href }) {
  const content = (
    <>
      <span className="lx-icon-tile">
        <Icon name={icon} size={24} />
      </span>
      {label}
    </>
  )
  if (href) {
    return (
      <a className="lx-icon" href={href}>
        {content}
      </a>
    )
  }
  return (
    <button ref={ref} type="button" className="lx-icon" onClick={onOpen}>
      {content}
    </button>
  )
}

const CLOCK_DATE = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const CLOCK_TIME = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const CLOCK_MS = 5000

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), CLOCK_MS)
    return () => clearInterval(t)
  }, [])
  return (
    <time className="lx-clock">
      <span className="lx-clock-date">{CLOCK_DATE.format(now)}</span>
      {CLOCK_TIME.format(now)}
    </time>
  )
}

// The bar along the bottom: an Applications menu, a button for each window, and
// the clock. `windows` is [{ id, icon, label, open, show, toggle }].
export function Taskbar({ windows, exitHref }) {
  return (
    <div className="lx-taskbar" role="group" aria-label="Taskbar">
      <button type="button" className="lx-start" popoverTarget="lx-menu" aria-label="Applications">
        <img src={penguin} alt="" width="19" height="22" />
        <span>Applications</span>
      </button>
      {/* A native popover: Escape or a click elsewhere closes it. */}
      <div id="lx-menu" popover="auto" className="lx-menu">
        {windows.map((w) => (
          <button
            key={w.id}
            type="button"
            popoverTarget="lx-menu"
            popoverTargetAction="hide"
            onClick={w.show}
          >
            <Icon name={w.icon} size={18} />
            {w.label}
          </button>
        ))}
        <a href={exitHref}>
          <Icon name="logOut" size={18} />
          Exit
        </a>
      </div>

      <div className="lx-tasks">
        {windows.map((w) => (
          <button key={w.id} type="button" className="lx-task" aria-pressed={w.open} onClick={w.toggle}>
            <Icon name={w.icon} size={17} />
            <span>{w.label}</span>
          </button>
        ))}
      </div>

      <span className="lx-status" aria-hidden="true">
        <Icon name="network" size={16} />
        <Icon name="volume" size={16} />
        <Icon name="battery" size={18} />
      </span>
      <Clock />
    </div>
  )
}

// A window to drag by its title bar, resize by its corner, and maximize. `place` is
// its first position and size. A hidden window keeps its content.
export function Window({ id, title, place, order, hidden, onFocus, onClose, children }) {
  const [moved, setMoved] = useState(null) // { left, top } after the first drag
  const [full, setFull] = useState(false)
  const frame = useRef(null)
  const drag = useRef(null)

  const onPointerDown = (e) => {
    if (full || e.target.closest('button')) return
    const desk = frame.current.offsetParent.getBoundingClientRect()
    const box = frame.current.getBoundingClientRect()
    drag.current = { x: e.clientX - box.left + desk.left, y: e.clientY - box.top + desk.top, desk }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    const { x, y, desk } = drag.current
    // Part of the title bar always stays on the desktop.
    setMoved({
      left: Math.min(desk.width - 90, Math.max(90 - frame.current.offsetWidth, e.clientX - x)),
      top: Math.min(desk.height - 40, Math.max(0, e.clientY - y)),
    })
  }
  const stop = () => (drag.current = null)

  return (
    <section
      ref={frame}
      id={`window-${id}`}
      className={`lx-window${full ? ' is-full' : ''}`}
      style={{ ...place, ...moved, zIndex: order }}
      aria-label={title}
      hidden={hidden}
      onPointerDownCapture={onFocus}
      onFocusCapture={onFocus}
    >
      <div
        className="lx-titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
        onDoubleClick={() => setFull(!full)}
      >
        <span className="lx-window-title">{title}</span>
        <button type="button" className="lx-full" aria-label={full ? 'Restore size' : 'Maximize'} onClick={() => setFull(!full)}>
          <span aria-hidden="true" />
        </button>
        <button type="button" className="lx-close" aria-label={`Close ${title}`} onClick={onClose}>
          <Icon name="x" size={12} strokeWidth={3} />
        </button>
      </div>
      {children}
    </section>
  )
}
