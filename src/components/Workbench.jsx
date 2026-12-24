import { useId, useState } from 'react'
import BenchCanvas from './BenchCanvas.jsx'
import { freeSpot } from './benchSpace.js'
import { packetOf } from './packet.js'
import {
  KINDS, addDevice, addressProblem, deviceOf, isLinkUp, neededCable, removeDevice, runCommand, unplug, updateDevice, updatePort,
} from '../lib/net/sim.js'

// The bench itself: tools, drawing, and the settings of what is selected. The free
// bench, the tasks and the exercise maker each put their own panel on the left.

const WIDTH = 960
const HEIGHT = 560
const CABLE_NAMES = { straight: 'Straight-through', crossover: 'Crossover' }

// bench: { net, pings, consoles }. `pings` lists the pings that worked, as "PC1>PC2".
// The panel (children) comes first on a small screen, or with `benchFirst` last.
export default function Workbench({ bench, onChange, resetLabel, onReset, empty, benchFirst = false, children }) {
  const [selected, setSelected] = useState(null)
  const [cableKind, setCableKind] = useState('straight')
  const [packet, setPacket] = useState(null)
  const [problem, setProblem] = useState('')
  const { net, pings, consoles } = bench

  const update = (changes) => onChange({ ...bench, ...changes })
  const change = (next) => {
    setProblem('')
    update({ net: next })
  }

  const add = (kind) => {
    const { x, y } = freeSpot(net, kind, WIDTH, HEIGHT)
    const { net: next, id: added } = addDevice(net, kind, x, y)
    change(next)
    setSelected({ type: 'device', id: added })
  }

  const run = (deviceId, line) => {
    const { out, ping } = runCommand(net, deviceId, line)
    const prompt = { kind: 'cmd', text: line }
    const why = ping && !ping.ok ? [{ kind: 'why', text: ping.why }] : []
    const log = [...(consoles[deviceId] ?? []), prompt, ...out.map((text) => ({ kind: 'out', text })), ...why].slice(-200)
    setPacket(packetOf(net, ping))
    update({
      consoles: { ...consoles, [deviceId]: log },
      pings: ping?.ok && ping.to ? [...new Set([...pings, `${deviceId}>${ping.to}`])] : pings,
    })
  }

  const startOver = () => {
    setSelected(null)
    setPacket(null)
    setProblem('')
    onReset()
  }

  const device = selected?.type === 'device' ? deviceOf(net, selected.id) : null
  const cable = selected?.type === 'cable' ? net.cables.find((c) => c.id === selected.id) : null

  return (
    <div className={`bench-page${benchFirst ? ' is-bench-first' : ''}`}>
      {!benchFirst && children}

      <section className="bench-main" aria-label="Bench">
        <div className="bench-tools">
          <div role="group" aria-label="Add a device">
            <span>Add</span>
            {Object.entries(KINDS).map(([kind, { label }]) => (
              <button key={kind} type="button" onClick={() => add(kind)}>{label}</button>
            ))}
          </div>
          <fieldset>
            <legend>Cable</legend>
            {Object.entries(CABLE_NAMES).map(([kind, name]) => (
              <label key={kind} className={`cable-choice is-${kind}`}>
                <input type="radio" name="cable" checked={cableKind === kind} onChange={() => setCableKind(kind)} />
                {name}
              </label>
            ))}
          </fieldset>
          <button type="button" className="text-button" onClick={startOver}>{resetLabel}</button>
        </div>
        <div className="bench-surface">
          <BenchCanvas
            net={net}
            onChange={change}
            width={WIDTH}
            height={HEIGHT}
            cableKind={cableKind}
            selected={selected}
            onSelect={setSelected}
            onProblem={setProblem}
            packet={packet}
            label="Network bench. Choose a port, then another port, to connect them."
          />
          {net.devices.length === 0 && (
            <p className="bench-empty">{empty}</p>
          )}
        </div>
        <p className="bench-problem" role="status">{problem}</p>
      </section>

      <aside className="bench-side" aria-label="Settings">
        {device && (
          <DeviceSettings
            key={device.id}
            device={device}
            log={consoles[device.id] ?? []}
            onPort={(port, changes) => change(updatePort(net, device.id, port, changes))}
            onDevice={(changes) => change(updateDevice(net, device.id, changes))}
            onRemove={() => { setSelected(null); change(removeDevice(net, device.id)) }}
            onRun={(line) => run(device.id, line)}
          />
        )}
        {cable && <CableSettings net={net} cable={cable} onUnplug={() => { setSelected(null); change(unplug(net, cable.id)) }} />}
        {!device && !cable && (
          <>
            <h2>How it works</h2>
            <ul className="bench-help">
              <li>Drag from one port to another to plug in a cable. Or click one port, then the other.</li>
              <li>Click a device to set its address and use its command line.</li>
              <li>Click a cable to unplug it.</li>
              <li>A green light means the link works. A red one means it is the wrong type of cable.</li>
            </ul>
          </>
        )}
      </aside>
      {benchFirst && children}
    </div>
  )
}

function Field({ label, value, onChange, placeholder }) {
  const id = useId()
  return (
    <div className="bench-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} placeholder={placeholder} autoComplete="off" spellCheck={false} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function DeviceSettings({ device, log, onPort, onDevice, onRemove, onRun }) {
  const isHost = device.kind === 'pc' || device.kind === 'server'
  return (
    <>
      <h2>{device.name}</h2>
      {device.kind === 'switch' ? (
        <p>A switch passes traffic between its ports by itself. There is nothing to set here.</p>
      ) : (
        Object.entries(device.ports).map(([port, { ip, mask }]) => (
          <fieldset key={port} className="bench-port-form">
            <legend>{isHost ? 'Address' : port}</legend>
            <Field label="IP address" value={ip} placeholder="192.168.1.10" onChange={(v) => onPort(port, { ip: v })} />
            <Field label="Subnet mask" value={mask} placeholder="255.255.255.0" onChange={(v) => onPort(port, { mask: v })} />
            <p className="bench-warning">{addressProblem(ip, mask)}</p>
          </fieldset>
        ))
      )}
      {isHost && <Field label="Default gateway" value={device.gateway} placeholder="the router’s address" onChange={(gateway) => onDevice({ gateway })} />}
      {device.kind === 'router' && <Routes routes={device.routes} onChange={(routes) => onDevice({ routes })} />}
      {device.kind !== 'switch' && <Console name={device.name} log={log} onRun={onRun} />}
      <button type="button" className="text-button is-danger" onClick={onRemove}>Remove {device.name}</button>
    </>
  )
}

function Routes({ routes, onChange }) {
  const edit = (i, changes) => onChange(routes.map((r, j) => (j === i ? { ...r, ...changes } : r)))
  return (
    <div className="bench-routes">
      <h3>Static routes</h3>
      {routes.map((r, i) => (
        <fieldset key={i} className="bench-port-form">
          <legend>Route {i + 1}</legend>
          <Field label="To network" value={r.net} placeholder="10.0.2.0" onChange={(net) => edit(i, { net })} />
          <Field label="Mask" value={r.mask} placeholder="255.255.255.0" onChange={(mask) => edit(i, { mask })} />
          <Field label="Send to" value={r.via} placeholder="the next router" onChange={(via) => edit(i, { via })} />
          <button type="button" className="text-button" onClick={() => onChange(routes.filter((_, j) => j !== i))}>Remove route {i + 1}</button>
        </fieldset>
      ))}
      <button type="button" className="text-button" onClick={() => onChange([...routes, { net: '', mask: '', via: '' }])}>Add a route</button>
    </div>
  )
}

function Console({ name, log, onRun }) {
  const [line, setLine] = useState('')
  const id = useId()
  const submit = (e) => {
    e.preventDefault()
    if (!line.trim()) return
    onRun(line)
    setLine('')
  }
  return (
    <div className="bench-console">
      <label htmlFor={id}>Command line</label>
      <div className="bench-screen-log" role="log" aria-label={`${name} output`} ref={(el) => { if (el) el.scrollTop = el.scrollHeight }}>
        {log.length === 0 && <p>Try: ping 192.168.1.20</p>}
        {log.map((l, i) => <p key={i} className={`is-${l.kind}`}>{l.kind === 'cmd' ? `> ${l.text}` : l.text}</p>)}
      </div>
      <form onSubmit={submit}>
        <input id={id} value={line} onChange={(e) => setLine(e.target.value)} placeholder="ping, ipconfig, tracert, arp -a" autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <button type="submit">Run</button>
      </form>
    </div>
  )
}

function CableSettings({ net, cable, onUnplug }) {
  const end = (e) => `${deviceOf(net, e.device).name} ${e.port}`
  return (
    <>
      <h2>{CABLE_NAMES[cable.kind]} cable</h2>
      <p>From {end(cable.a)} to {end(cable.b)}.</p>
      <p>
        {isLinkUp(net, cable)
          ? 'The link works.'
          : `The link is down. These two devices need a ${CABLE_NAMES[neededCable(net, cable)].toLowerCase()} cable.`}
      </p>
      <button type="button" className="button is-small" onClick={onUnplug}>Unplug</button>
    </>
  )
}
