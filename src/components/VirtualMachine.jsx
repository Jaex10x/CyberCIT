import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import Icon from './Icon.jsx'
import './VirtualMachine.css'

// The terminal window of a simulated Linux machine (lib/vm/machine.js): tabs, a
// command line, and the nano editor. Class names start with vm-.

export default function VirtualMachine({ machine, title, actions, autoFocus = false }) {
  const { terminals, canOpenTerminal } = useSyncExternalStore(machine.subscribe, machine.getSnapshot)
  const [activeId, setActiveId] = useState(terminals[0].id)
  // Take the keyboard when the student picks a terminal, but not on page load.
  const [used, setUsed] = useState(autoFocus)
  const active = terminals.find((t) => t.id === activeId) ?? terminals.at(-1)

  const show = (id) => {
    setUsed(true)
    setActiveId(id)
  }

  return (
    <div className="vm" role="group" aria-label={title}>
      <div className="vm-tabs" role="group" aria-label="Terminals">
        {terminals.map((t) => (
          <span key={t.id} className={`vm-tab${t === active ? ' is-active' : ''}`}>
            <button type="button" aria-pressed={t === active} onClick={() => show(t.id)}>
              {t.foreground && <span className="vm-tab-dot" aria-hidden="true" />}
              {t.name}
              {t.foreground && <span className="sh-sr-only"> (busy)</span>}
            </button>
            {terminals.length > 1 && (
              <button
                type="button"
                className="vm-tab-close"
                aria-label={`Close ${t.name}`}
                onClick={() => machine.closeTerminal(t.id)}
              >
                <Icon name="x" size={14} />
              </button>
            )}
          </span>
        ))}
        {canOpenTerminal && (
          <button type="button" className="vm-new" onClick={() => show(machine.openTerminal())}>
            <Icon name="circlePlus" size={15} />
            New terminal
          </button>
        )}
        {actions && <div className="vm-actions">{actions}</div>}
      </div>

      <Terminal key={active.id} machine={machine} terminal={active} focusOnOpen={used} />
    </div>
  )
}

// "student@cybercit:~/project$ " in the colors of an Ubuntu terminal.
function Prompt({ text }) {
  const [, user, folder] = /^([^:]+):(.+)\$ $/.exec(text) ?? []
  if (!user) return <span className="vm-prompt">{text}</span>
  return (
    <span className="vm-prompt">
      <span className="vm-prompt-user">{user}</span>:<span className="vm-prompt-folder">{folder}</span>
      {'$ '}
    </span>
  )
}

function Terminal({ machine, terminal, focusOnOpen }) {
  const { id, name, lines, history, foreground, prompt } = terminal
  const [text, setText] = useState('')
  const [recall, setRecall] = useState(null) // place in the history, or null
  const screen = useRef(null)
  const input = useRef(null)
  const editing = foreground?.type === 'editor'

  useLayoutEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight
  }, [lines, editing])

  // Focus the command line when the tab opens, and again when nano closes.
  const wantsFocus = useRef(focusOnOpen)
  useEffect(() => {
    if (editing) wantsFocus.current = true
    else if (wantsFocus.current) {
      input.current?.focus({ preventScroll: true })
      wantsFocus.current = false
    }
  }, [editing])

  if (editing) return <Nano machine={machine} id={id} file={foreground} />

  const setLine = (value) => {
    setText(value)
    setRecall(null)
  }

  const recallLine = (step) => {
    const i = Math.max(0, Math.min((recall ?? history.length) + step, history.length))
    setRecall(i)
    setText(history[i] ?? '')
  }

  const stop = () => {
    machine.interrupt(id, text)
    setLine('')
    input.current?.focus({ preventScroll: true })
  }

  const onKeyDown = (e) => {
    const key = e.key.toLowerCase()
    if (e.ctrlKey && !e.shiftKey && !e.altKey) {
      // Ctrl+C still copies when some text is selected.
      const el = e.currentTarget
      const selecting = el.selectionStart !== el.selectionEnd || String(window.getSelection())
      if (key === 'c' && !selecting) stop()
      else if (key === 'l') machine.clear(id)
      else if (key === 'u') setLine('')
      else return
      e.preventDefault()
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (!foreground) recallLine(e.key === 'ArrowUp' ? -1 : 1)
    } else if (e.key === 'Tab' && !e.shiftKey && text && !foreground) {
      // On an empty line, Tab moves on as usual, so the keyboard is never stuck.
      e.preventDefault()
      setLine(machine.complete(id, text))
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()
    machine.run(id, text)
    setLine('')
  }

  // A click anywhere on the screen goes to the command line, unless it selects text.
  const onClick = () => {
    if (!String(window.getSelection())) input.current?.focus({ preventScroll: true })
  }

  return (
    <div className="vm-body">
      <div ref={screen} className="vm-screen" onClick={onClick}>
        <div role="log" aria-label={`${name} output`}>
          {lines.length === 0 && (
            <p className="vm-line is-muted">Type a command and press Enter. Type help to see them all.</p>
          )}
          {lines.map((l) => (
            <p key={l.key} className={`vm-line is-${l.kind}`}>
              {l.prompt && <Prompt text={l.prompt} />}
              {l.text}
            </p>
          ))}
        </div>
        <form className="vm-entry" onSubmit={onSubmit}>
          <Prompt text={prompt} />
          <input
            ref={input}
            type="text"
            aria-label={`${name} command line`}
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
      {foreground && (
        <div className="vm-busy">
          <span>Listening on port {foreground.port}</span>
          <button type="button" onClick={stop}>
            Stop (Ctrl+C)
          </button>
        </div>
      )}
    </div>
  )
}

function Nano({ machine, id, file }) {
  const [text, setText] = useState(file.content)
  const [saved, setSaved] = useState(file.content)
  const [message, setMessage] = useState('')
  const [asking, setAsking] = useState(false) // "Save before leaving?"
  const editor = useRef(null)
  const changed = text !== saved

  useEffect(() => editor.current?.focus({ preventScroll: true }), [])

  const save = () => {
    const ok = machine.saveEditor(id, text)
    if (ok) setSaved(text)
    setMessage(ok ? `Saved ${file.name}` : `Error writing ${file.name}: Permission denied`)
    return ok
  }
  const stay = () => {
    setAsking(false)
    editor.current?.focus({ preventScroll: true })
  }
  const exit = () => (changed ? setAsking(true) : machine.closeEditor(id))
  const saveAndExit = () => (save() ? machine.closeEditor(id) : stay())

  const onKeyDown = (e) => {
    const key = e.key.toLowerCase()
    let action = null
    if (asking) {
      if (key === 'y') action = saveAndExit
      else if (key === 'n') action = () => machine.closeEditor(id)
      else if (key === 'escape' || (e.ctrlKey && key === 'c')) action = stay
    } else if (e.ctrlKey && key === 'x') action = exit
    else if (e.ctrlKey && (key === 'o' || key === 's')) action = save
    if (!action) return
    e.preventDefault()
    action()
  }

  return (
    <div className="vm-body vm-nano" onKeyDown={onKeyDown}>
      <p className="vm-nano-title">
        <span>GNU nano</span>
        <span>{file.name}</span>
        <span>{changed ? 'Modified' : ''}</span>
      </p>
      <textarea
        ref={editor}
        aria-label={`Editing ${file.name}`}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setMessage('')
        }}
        readOnly={asking}
        wrap="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <p className="vm-nano-message" role="status">
        {asking ? 'Save your changes before leaving?' : message}
      </p>
      <div className="vm-nano-keys">
        {asking ? (
          <>
            <NanoKey keys="Y" label="Yes" onClick={saveAndExit} />
            <NanoKey keys="N" label="No" onClick={() => machine.closeEditor(id)} />
            <NanoKey keys="Esc" label="Cancel" onClick={stay} />
          </>
        ) : (
          <>
            <NanoKey keys="Ctrl+X" label="Exit" onClick={exit} />
            <NanoKey keys="Ctrl+O" label="Save" onClick={save} />
          </>
        )}
      </div>
    </div>
  )
}

function NanoKey({ keys, label, onClick }) {
  return (
    <button type="button" onClick={onClick}>
      <kbd>{keys}</kbd> {label}
    </button>
  )
}
