import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'
import { closeTab, openTab, shownTabs } from '../lib/terminals.js'
import { firstBox, fitBox, moveBox, resizeBox } from '../lib/windowBox.js'
import './TerminalWindow.css'

// The command lines of the devices, in a window that looks like the Windows Terminal:
// a tab for each device. It floats over the page, which stays usable, so that you can
// fix the network and ping again.

const EDGES = ['n', 'e', 's', 'w', 'ne', 'se', 'sw', 'nw']

// The visible part of the page: smaller while a phone shows its keyboard.
const screenWidth = () => Math.floor(window.visualViewport.width * window.visualViewport.scale)
const screenHeight = () => Math.floor(window.visualViewport.height * window.visualViewport.scale)
function onScreenChange(notify) {
  window.visualViewport.addEventListener('resize', notify)
  return () => window.visualViewport.removeEventListener('resize', notify)
}

// terminals: see lib/terminals.js. `opener` is the button that gets the keyboard back.
export default function TerminalWindow({ terminals, onTerminals, devices, consoles, onRun, opener }) {
  const view = { width: useSyncExternalStore(onScreenChange, screenWidth), height: useSyncExternalStore(onScreenChange, screenHeight) }
  const [placed, setPlaced] = useState(() => firstBox(view))
  const [full, setFull] = useState(false)
  const drag = useRef(null)
  const { tabs, active } = shownTabs(terminals, devices)
  if (tabs.length === 0) return null

  const { minimized, asked } = terminals
  const box = full ? { x: 0, y: 0, ...view } : fitBox(placed, view)
  const show = (id) => onTerminals((t) => openTab(t, id))
  const close = (id) => {
    if (tabs.length === 1) opener.current?.focus()
    onTerminals((t) => closeTab(t, id))
  }
  const closeAll = () => {
    opener.current?.focus()
    onTerminals((t) => tabs.reduce(closeTab, t))
  }

  // For the title bar (no edge) and the edges.
  const dragging = (edge) => ({
    onMouseDown: (e) => e.preventDefault(), // the command line keeps the keyboard
    onPointerDown: (e) => {
      if (full || e.button !== 0 || e.target.closest('button')) return
      drag.current = { x: e.clientX, y: e.clientY, box }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e) => {
      if (!drag.current) return
      const dx = e.clientX - drag.current.x
      const dy = e.clientY - drag.current.y
      setPlaced(edge ? resizeBox(drag.current.box, edge, dx, dy, view) : moveBox(drag.current.box, dx, dy, view))
    },
    onPointerUp: () => { drag.current = null },
    onPointerCancel: () => { drag.current = null },
  })

  return createPortal(
    <>
      <section
        className={`wt${full ? ' is-full' : ''}`}
        role="dialog"
        aria-label="Terminal"
        hidden={minimized}
        style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
      >
        <div
          className="wt-titlebar"
          {...dragging()}
          onDoubleClick={(e) => { if (!e.target.closest('button')) setFull(!full) }}
        >
          <div className="wt-tabs" role="group" aria-label="Devices">
            {tabs.map((id) => (
              <div key={id} className={`wt-tab${id === active ? ' is-active' : ''}`}>
                <button type="button" className="wt-tab-name" aria-pressed={id === active} onClick={() => show(id)}>
                  <span className="wt-icon"><Icon name="terminal" size={11} strokeWidth={3} /></span>
                  <span>{nameOf(devices, id)}: Command Prompt</span>
                </button>
                <button type="button" className="wt-tab-close" aria-label={`Close ${nameOf(devices, id)}`} onClick={() => close(id)}>
                  <Glyph name="close" />
                </button>
              </div>
            ))}
          </div>
          <div className="wt-controls">
            <button type="button" aria-label="Minimize" onClick={() => onTerminals((t) => ({ ...t, minimized: true }))}><Glyph name="minimize" /></button>
            <button type="button" aria-label={full ? 'Restore size' : 'Maximize'} onClick={() => setFull(!full)}><Glyph name={full ? 'restore' : 'maximize'} /></button>
            <button type="button" className="is-close" aria-label="Close terminal" onClick={closeAll}><Glyph name="close" /></button>
          </div>
        </div>
        {tabs.map((id) => (
          <Console
            key={id}
            device={devices.find((d) => d.id === id)}
            log={consoles[id] ?? []}
            onRun={(line) => onRun(id, line)}
            visible={id === active && !minimized}
            asked={asked}
          />
        ))}
        {!full && EDGES.map((edge) => <div key={edge} className={`wt-edge is-${edge}`} {...dragging(edge)} />)}
      </section>
      {minimized && (
        <button type="button" className="wt-taskbar" autoFocus onClick={() => show(active)}>
          <span className="wt-icon"><Icon name="terminal" size={11} strokeWidth={3} /></span>
          {nameOf(devices, active)}: Command Prompt
        </button>
      )}
    </>,
    document.body,
  )
}

const nameOf = (devices, id) => devices.find((d) => d.id === id).name

// The thin signs on the buttons of a window.
const GLYPHS = {
  minimize: 'M0 5.5h10',
  maximize: 'M.5 .5h9v9h-9z',
  restore: 'M.5 2.5h7v7h-7zM2.5 2.5v-2h7v7h-2',
  close: 'M.5 .5l9 9M9.5 .5l-9 9',
}
function Glyph({ name }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden="true">
      <path d={GLYPHS[name]} />
    </svg>
  )
}

const BANNER = 'Microsoft Windows [Version 10.0.26100.1742]\n(c) Microsoft Corporation. All rights reserved.\n\n'
const COMPLETIONS = ['arp -a', 'cls', 'help', 'ipconfig', 'ping ', 'tracert ']

// The command line of a device, like the Command Prompt of Windows: you type on the
// screen itself, after the prompt. A hidden one keeps what you typed.
function Console({ device, log, onRun, visible, asked }) {
  const [text, setText] = useState('')
  const [recall, setRecall] = useState(null) // place in the history, or null
  const screen = useRef(null)
  const input = useRef(null)
  const { name } = device
  const isRouter = device.kind === 'router'
  const prompt = isRouter ? `${name}>` : 'C:\\>'
  const history = log.filter((l) => l.kind === 'cmd' && l.text.trim()).map((l) => l.text)
  const cleared = log.findLastIndex((l) => l.kind === 'clear')
  const lines = log.slice(cleared + 1)

  useLayoutEffect(() => {
    if (visible) screen.current.scrollTop = screen.current.scrollHeight
  }, [log, visible])

  useEffect(() => {
    if (visible) input.current.focus({ preventScroll: true })
  }, [visible, asked])

  const setLine = (value) => {
    setText(value)
    setRecall(null)
  }

  const submit = (e) => {
    e.preventDefault()
    onRun(text)
    setLine('')
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const step = e.key === 'ArrowUp' ? -1 : 1
      const i = Math.max(0, Math.min((recall ?? history.length) + step, history.length))
      setRecall(i)
      setText(history[i] ?? '')
    } else if (e.key === 'Escape' && text) {
      setLine('')
    } else if (e.key === 'Tab' && !e.shiftKey && text) {
      // On an empty line, Tab moves on as usual, so the keyboard is never stuck.
      setLine(COMPLETIONS.find((command) => command.startsWith(text.toLowerCase())) ?? text)
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      onRun('cls')
    } else return
    e.preventDefault()
  }

  // A click anywhere on the screen goes to the command line, unless it selects text.
  const onClick = () => {
    if (!String(window.getSelection())) input.current.focus({ preventScroll: true })
  }

  return (
    <div ref={screen} className="wt-screen" role="group" aria-label={`${name} command line`} hidden={!visible} onClick={onClick}>
      {!isRouter && cleared === -1 && <p>{BANNER}</p>}
      <div role="log" aria-label={`${name} output`}>
        {log.length === 0 && <p className="is-hint">Type help to see the commands, or try: ping 192.168.1.20</p>}
        {lines.map((l, i) => <p key={i} className={`is-${l.kind}`}>{l.kind === 'cmd' ? prompt + l.text : l.text}</p>)}
      </div>
      <form onSubmit={submit}>
        <span>{prompt}</span>
        <input
          ref={input}
          type="text"
          aria-label={`${name} command`}
          value={text}
          onChange={(e) => setLine(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
        />
      </form>
    </div>
  )
}
