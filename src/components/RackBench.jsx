import { useRef, useState } from 'react'
import { deviceOf, updateDevice, updatePort } from '../lib/net/sim.js'
import { runLine } from '../lib/net/console.js'
import { GEAR, PCS, isLive, isPowered, itemOf, liveNet, needsPower, powerOff, runOnRack, takeOut } from '../lib/rack.js'
import { NO_TERMINALS, openTab } from '../lib/terminals.js'
import { packetOf } from './packet.js'
import RackCanvas from './RackCanvas.jsx'
import { VIEW, facing, sideOf, zoomBy } from './rackSpace.js'
import { useRackView } from './useRackView.js'
import TerminalWindow from './TerminalWindow.jsx'
import { DeviceSettings } from './Workbench.jsx'

// The rack page around the drawing: tools, and the settings of what is selected.
// state: { rack, pings, consoles }. The panel (children) comes first.
export default function RackBench({ state, onChange, resetLabel, onReset, children }) {
  const [selected, setSelected] = useState(null) // an item, a cable id, or "power Switch1"
  const { view, setView, glide } = useRackView()
  const [office, setOffice] = useState('PC1')
  const [problem, setProblem] = useState('')
  const [packet, setPacket] = useState(null)
  const [terminals, setTerminals] = useState(NO_TERMINALS)
  const terminalButton = useRef(null)
  const { rack } = state

  const change = (next) => {
    setProblem('')
    onChange({ ...state, rack: next })
  }
  const setNet = (net) => change({ ...rack, net })
  const run = (id, line) => {
    const { ping, ...changes } = runLine(state, id, line, () => runOnRack(rack, id, line))
    setPacket(packetOf(liveNet(rack), ping))
    onChange({ ...state, ...changes })
  }
  const back = sideOf(view) === 'back'
  const turnTo = (side) => glide((v) => facing(v, side), 700)
  // The same turn on every full round, so that it does not spin back.
  const reset = () => glide((v) => ({ ...VIEW, yaw: facing(v, 'front').yaw }), 500)
  const startOver = () => {
    setSelected(null)
    reset()
    setPacket(null)
    setProblem('')
    setTerminals(NO_TERMINALS)
    onReset()
  }

  const item = selected && itemOf(rack, selected)
  const cable = rack.net.cables.find((c) => c.id === selected)
  const cord = rack.cords.find((c) => `power ${c.device}` === selected)
  const deviceId = item?.kind === 'panel' ? office : item?.id
  const device = deviceId && deviceOf(rack.net, deviceId)

  return (
    <div className="bench-page">
      {children}

      <section className="bench-main" aria-label="Rack">
        <div className="bench-tools">
          <div>
            <button type="button" onClick={() => turnTo(back ? 'front' : 'back')}>Turn the rack around</button>
            <span role="status">{back ? 'Back: power' : 'Front: network'}</span>
          </div>
          <div role="group" aria-label="View">
            <button type="button" aria-label="Zoom out" onClick={() => glide((v) => zoomBy(v, 1 / 1.5), 200)}>−</button>
            <button type="button" aria-label="Zoom in" onClick={() => glide((v) => zoomBy(v, 1.5), 200)}>+</button>
            <button type="button" onClick={reset}>Reset view</button>
          </div>
          <button type="button" className="text-button" onClick={startOver}>{resetLabel}</button>
        </div>
        <div className="bench-surface">
          <div className="rack-stage">
            <RackCanvas
              rack={rack}
              onChange={change}
              view={view}
              onView={setView}
              onTurn={turnTo}
              selected={selected}
              onSelect={(id) => { setProblem(''); setSelected(id) }}
              onProblem={setProblem}
              packet={packet}
            />
          </div>
        </div>
        <p className="bench-problem" role="status">{problem}</p>
      </section>

      <aside className="bench-side" aria-label="Settings">
        {item?.kind === 'panel' && <Offices office={office} onOffice={setOffice} />}
        {device && (
          <DeviceSettings
            key={device.id}
            device={device}
            onPort={(port, changes) => setNet(updatePort(rack.net, device.id, port, changes))}
            onDevice={(changes) => setNet(updateDevice(rack.net, device.id, changes))}
            terminalButton={terminalButton}
            onTerminal={() => setTerminals((t) => openTab(t, device.id))}
          />
        )}
        {item?.kind === 'ups' && (
          <>
            <h2>{item.id}</h2>
            <p>A battery with six outlets at the back. It keeps the rack running for a while when the electricity fails.</p>
          </>
        )}
        {item && <Mounting rack={rack} item={item} onTakeOut={() => change(takeOut(rack, item.id))} />}
        {cable && (
          <>
            <h2>Patch cord</h2>
            <p>From {endName(cable.a)} to {endName(cable.b)}.</p>
            <p>{isLive(rack, cable) ? 'The link works.' : `The link is down: ${[cable.a, cable.b].map((e) => e.device).find((id) => !isPowered(rack, id))} has no power.`}</p>
            <button type="button" className="button is-small" onClick={() => { setSelected(null); setNet({ ...rack.net, cables: rack.net.cables.filter((c) => c !== cable) }) }}>Unplug</button>
          </>
        )}
        {cord && (
          <>
            <h2>Power cord</h2>
            <p>From {cord.device} to outlet {cord.outlet} of the UPS.</p>
            <button type="button" className="button is-small" onClick={() => { setSelected(null); change(powerOff(rack, cord.device)) }}>Unplug</button>
          </>
        )}
        {!item && !cable && !cord && (
          <>
            <h2>How it works</h2>
            <ul className="bench-help">
              <li>Drag equipment from the shelves into the rack. Or click it, then click a unit.</li>
              <li>Drag next to the equipment to rotate the rack. Scroll, or pinch with two fingers, to zoom. To move a zoomed picture, drag with the right mouse button or with two fingers.</li>
              <li>Turn the rack around to plug the power cords into the UPS.</li>
              <li>At the front, drag from one port to another to plug in a patch cord.</li>
              <li>Click a device to set its address and open its Command Prompt. Click a cord to unplug it.</li>
              <li>A green light at a port means the link works. It needs power at both ends.</li>
            </ul>
          </>
        )}
      </aside>
      <TerminalWindow
        terminals={terminals}
        onTerminals={setTerminals}
        devices={rack.net.devices}
        consoles={state.consoles}
        onRun={run}
        opener={terminalButton}
      />
    </div>
  )
}

const endName = ({ device, port }) => (PCS.includes(device) ? `the patch panel, ${device}` : `${device} ${port}`)

function Offices({ office, onOffice }) {
  return (
    <>
      <h2>Patch panel</h2>
      <p>Its ports lead to the PCs in the offices. Choose one to use it.</p>
      <div className="rack-offices" role="group" aria-label="Office PC">
        {PCS.map((pc) => <button key={pc} type="button" aria-pressed={pc === office} onClick={() => onOffice(pc)}>{pc}</button>)}
      </div>
    </>
  )
}

function Mounting({ rack, item, onTakeOut }) {
  const { size } = GEAR[item.kind]
  if (item.u === null) return <p>{size}U high. It is not in the rack yet: drag it there, or click a unit of the rack.</p>
  return (
    <>
      <p>
        {size}U high, in {size === 1 ? `U${item.u}` : `U${item.u} to U${item.u + size - 1}`}.
        {needsPower(item.kind) && (isPowered(rack, item.id) ? ' It has power.' : ' It has no power: plug it in at the back.')}
      </p>
      <button type="button" className="text-button is-danger" onClick={onTakeOut}>Take {item.id} out of the rack</button>
    </>
  )
}
