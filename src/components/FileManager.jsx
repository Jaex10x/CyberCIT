import { useState, useSyncExternalStore } from 'react'
import Icon from './Icon.jsx'

// A window onto the machine's files. It has the rights of a normal user, so protected
// folders stay closed, as in the terminal.
export default function FileManager({ machine }) {
  useSyncExternalStore(machine.subscribe, machine.getSnapshot) // redraw after every command
  const [path, setPath] = useState(machine.home)
  const entry = machine.entry(path)
  const parent = path.slice(0, path.lastIndexOf('/')) || '/'

  let content
  if (!entry) content = <p className="fm-text">This was moved or deleted. Go up to continue.</p>
  else if (!machine.canRead(path)) content = <p className="fm-text">Permission denied. Only an administrator can open this. In the terminal, sudo can.</p>
  else if (entry.type === 'dir') {
    const items = machine.list(path).filter((i) => !i.name.startsWith('.'))
    content = items.length === 0 ? <p className="fm-text">This folder is empty.</p> : (
      <ul className="fm-items">
        {items.map((i) => (
          <li key={i.path}>
            <button type="button" className={i.entry.type === 'dir' ? 'is-folder' : undefined} onClick={() => setPath(i.path)}>
              <Icon name={i.entry.type === 'dir' ? 'folder' : 'file'} size={38} strokeWidth={1.4} />
              {i.name}
            </button>
          </li>
        ))}
      </ul>
    )
  } else if (entry.content.startsWith('\u007fELF')) {
    content = <p className="fm-text">This is a program, whatever its name says. Look at it with file and strings in the terminal.</p>
  } else content = <pre className="fm-text" tabIndex={0}>{entry.content || '(empty file)'}</pre>

  return (
    <div className="fm">
      <div className="fm-bar">
        <button type="button" disabled={path === '/'} onClick={() => setPath(parent)}>Up</button>
        <button type="button" onClick={() => setPath(machine.home)}>Home</button>
        <span className="fm-path">{path}</span>
      </div>
      {content}
    </div>
  )
}
