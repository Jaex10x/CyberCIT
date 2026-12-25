import { useEffect, useRef, useState } from 'react'
import { KINDS, cableAt, connect, deviceOf, isLinkUp, updateDevice } from '../lib/net/sim.js'
import { cableEnd, cablePoints, outlineOf, pathOf, project } from './benchSpace.js'
import { momentOf, testOf } from './packet.js'
import './bench.css'

// The drawing of the network bench: devices to move and ports to join with cables.
// Drag from port to port, or choose one port and then another (mouse or keyboard).
//
// The devices and cables are 3D (benchScene.js). The SVG on top of them is transparent
// and takes the clicks and the keyboard. It also draws the data in the cables. Without
// WebGL the SVG draws everything, flat.

const SNAP = 42 // how close to a port a cable end has to be dropped
const TRAIL = 90 // how much of the cable lights up behind the data

function flatPort(device, port) {
  const i = KINDS[device.kind].ports.indexOf(port)
  if (device.kind === 'switch') return { x: device.x - 98 + i * 28, y: device.y + 22 }
  if (device.kind === 'router') return { x: device.x + (i - 1) * 50, y: device.y + 22 }
  return { x: device.x, y: device.y + (device.kind === 'pc' ? 48 : 54) }
}

const HALF_WIDTH = { pc: 58, server: 46, router: 93, switch: 125 }

// Cables leave a port downward and hang a little. A cable that comes from far above
// goes around the lower device, given as `aDevice` or `bDevice`, not behind it.
function flatCable(a, b, aDevice, bDevice) {
  const lower = a.y > b.y ? aDevice : bDevice
  if (lower && Math.abs(a.y - b.y) > 90) {
    const [high, low] = a.y > b.y ? [b, a] : [a, b]
    const lean = low.x - lower.x || high.x - lower.x // the side the port is on
    const side = lower.x + (lean >= 0 ? 1 : -1) * (HALF_WIDTH[lower.kind] + 16)
    const points = [
      [high.x, high.y + 6], [high.x, high.y + 70], [side, low.y - 140], [side, low.y - 40],
      [side, low.y + 34], [low.x, low.y + 46], [low.x, low.y + 6],
    ]
    if (low === a) points.reverse()
    const [start, ...rest] = points.map((p) => p.join(' '))
    return `M${start} C${rest.join(' ')}`
  }
  const sag = 44 + Math.min(110, Math.hypot(a.x - b.x, a.y - b.y) * 0.16)
  return `M${a.x} ${a.y + 6} C${a.x} ${a.y + sag} ${b.x} ${b.y + sag} ${b.x} ${b.y + 6}`
}

// Where the ports are and how the cables run, for both ways of drawing.
const FLAT = {
  port: flatPort,
  cable: (net, { a, b }) => {
    const [aDevice, bDevice] = [a, b].map((end) => deviceOf(net, end.device))
    return flatCable(flatPort(aDevice, a.port), flatPort(bDevice, b.port), aDevice, bDevice)
  },
}
const SOLID = {
  port: (device, port) => project(cableEnd(device, port)),
  cable: (net, { a, b }) => {
    const [aDevice, bDevice] = [a, b].map((end) => deviceOf(net, end.device))
    return pathOf(cablePoints(cableEnd(aDevice, a.port), cableEnd(bDevice, b.port), aDevice, bDevice))
  },
}

const maySolid = () =>
  'WebGL2RenderingContext' in window &&
  !navigator.connection?.saveData &&
  !/2g|3g/.test(navigator.connection?.effectiveType ?? '')

async function loadScene() {
  const [font, mono] = ["'Red Hat Display Variable'", "'Red Hat Mono Variable'"]
  const [{ createBenchScene }] = await Promise.all([
    import('./benchScene.js'),
    document.fonts.load(`800 20px ${font}`),
    document.fonts.load(`500 14px ${mono}`),
  ])
  return (canvas, size) => createBenchScene(canvas, { ...size, font, mono })
}

export default function BenchCanvas({
  net, onChange, width, height, cableKind = 'straight', selected, onSelect, onProblem, onPlug, packet, movable = true, label,
}) {
  const svg = useRef(null)
  const canvas = useRef(null)
  const [solid, setSolid] = useState(maySolid)
  const [scene, setScene] = useState(null)
  const { port: portPoint, cable: cablePath } = solid ? SOLID : FLAT
  const moving = useRef(null) // { id, dx, dy }
  const [loose, setLoose] = useState(null) // a cable with one end plugged in: { from, x, y, startX, startY, held }

  useEffect(() => {
    if (!solid) return
    const el = canvas.current
    const flat = () => setSolid(false) // no graphics card, a lost connection, a tired phone
    let left = false
    let made
    const sizes = new ResizeObserver(() => made?.resize())
    // The bench on the home page loads when it comes near.
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      loadScene()
        .then((create) => {
          if (left) return
          made = create(el, { width, height })
          sizes.observe(el)
          setScene(made)
        })
        .catch(() => { if (!left) flat() })
    }, { rootMargin: '400px' })
    near.observe(el)
    el.addEventListener('webglcontextlost', flat)
    return () => {
      left = true
      near.disconnect()
      sizes.disconnect()
      el.removeEventListener('webglcontextlost', flat)
      made?.dispose()
      setScene(null)
    }
  }, [solid, width, height])

  useEffect(() => {
    scene?.update({ net, selected, held: loose && { ...loose, kind: cableKind } })
  }, [scene, net, selected, loose, cableKind])

  const pointOf = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse())
    return { x: p.x, y: p.y }
  }

  const plug = (to) => {
    const { net: next, error } = connect(net, loose.from, to, cableKind)
    setLoose(null)
    if (error) onProblem?.(error)
    else {
      onChange(next)
      onPlug?.(testOf(next, next.cables.at(-1).id))
    }
  }

  // A port was pressed, or chosen with the keyboard.
  const choosePort = (device, port, point) => {
    const cable = cableAt(net, device.id, port)
    if (loose && (loose.from.device !== device.id || loose.from.port !== port)) return plug({ device: device.id, port })
    if (loose) return setLoose(null)
    if (cable) return onSelect?.({ type: 'cable', id: cable.id })
    const at = portPoint(device, port)
    setLoose({ from: { device: device.id, port }, x: at.x + 14, y: at.y + 40, startX: at.x, startY: at.y, held: Boolean(point) })
  }

  const onPortDown = (e, device, port) => {
    e.stopPropagation()
    svg.current.setPointerCapture(e.pointerId)
    choosePort(device, port, pointOf(e))
  }

  const onDeviceDown = (e, device) => {
    e.stopPropagation()
    onSelect?.({ type: 'device', id: device.id })
    if (!movable) return
    svg.current.setPointerCapture(e.pointerId)
    const p = pointOf(e)
    moving.current = { id: device.id, dx: device.x - p.x, dy: device.y - p.y }
  }

  const onMove = (e) => {
    const p = pointOf(e)
    if (moving.current) {
      const { id, dx, dy } = moving.current
      const x = Math.min(width - 60, Math.max(60, p.x + dx))
      const y = Math.min(height - 80, Math.max(56, p.y + dy))
      onChange(updateDevice(net, id, { x, y }))
    } else if (loose) setLoose({ ...loose, x: p.x, y: p.y })
  }

  const onUp = (e) => {
    moving.current = null
    if (!loose?.held) return
    const p = pointOf(e)
    if (Math.hypot(p.x - loose.startX, p.y - loose.startY) < 24) return setLoose({ ...loose, held: false })
    const nearest = net.devices
      .filter((d) => d.id !== loose.from.device)
      .flatMap((d) => KINDS[d.kind].ports.map((port) => {
        const at = portPoint(d, port)
        return { device: d.id, port, far: Math.hypot(at.x - p.x, at.y + 6 - p.y), busy: Boolean(cableAt(net, d.id, port)) }
      }))
      .filter((c) => c.far < SNAP)
      .sort((a, b) => a.busy - b.busy || a.far - b.far)[0]
    if (nearest) plug({ device: nearest.device, port: nearest.port })
    else setLoose(null)
  }

  return (
    <div className={`bench-stage${solid ? ' is-solid' : ''}${scene ? ' is-ready' : ''}`}>
      {solid && <canvas ref={canvas} aria-hidden="true" />}
      <svg
        ref={svg}
        className={`bench${loose ? ' is-plugging' : ''}`}
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-label={label}
        onPointerDown={() => { setLoose(null); onSelect?.(null) }}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => { moving.current = null; setLoose(null) }}
        onKeyDown={(e) => e.key === 'Escape' && setLoose(null)}
      >
        {net.cables.map((c) => {
          const path = cablePath(net, c)
          const isSelected = selected?.type === 'cable' && selected.id === c.id
          return (
            <g
              key={c.id}
              className={`bench-cable is-${c.kind}${isSelected ? ' is-selected' : ''}`}
              onPointerDown={(e) => { e.stopPropagation(); onSelect?.({ type: 'cable', id: c.id }) }}
            >
              <path data-cable={c.id} className="bench-cable-hit" d={path} />
              {!solid && <path className="bench-cable-line" d={path} />}
            </g>
          )
        })}

        {net.devices.map((d) => (
          <Device
            key={d.id}
            device={d}
            net={net}
            portPoint={portPoint}
            solid={solid}
            movable={movable}
            from={loose?.from}
            selected={selected?.type === 'device' && selected.id === d.id}
            onDown={(e) => onDeviceDown(e, d)}
            onOpen={() => onSelect?.({ type: 'device', id: d.id })}
            onPortDown={onPortDown}
            onPortKey={choosePort}
          />
        ))}

        {loose && !solid && (
          <path
            className={`bench-loose is-${cableKind}`}
            d={flatCable(flatPort(deviceOf(net, loose.from.device), loose.from.port), { x: loose.x, y: loose.y - 6 })}
          />
        )}
        {packet && <Packet key={packet.key} svg={svg} packet={packet} />}
      </svg>
    </div>
  )
}

function Device({ device, net, portPoint, solid, movable, from, selected, onDown, onOpen, onPortDown, onPortKey }) {
  const { id, kind, x, y, name } = device
  const pick = (e, run) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    run()
  }
  return (
    <g className={`bench-device${selected ? ' is-selected' : ''}`}>
      <g
        className={`bench-body${movable ? ' is-movable' : ''}`}
        transform={`translate(${x} ${y})`}
        role="button"
        tabIndex={0}
        aria-pressed={selected}
        aria-label={`${name}, ${KINDS[kind].label}`}
        onPointerDown={onDown}
        onKeyDown={(e) => pick(e, onOpen)}
      >
        {solid ? (
          <path className="bench-hit" d={outlineOf(kind).path} transform={`translate(0 ${outlineOf(kind).y})`} />
        ) : (
          <>
            <Shape kind={kind} />
            <text className="bench-name" y={{ pc: -8, server: -58, switch: -36, router: -36 }[kind]}>{name}</text>
          </>
        )}
        {!solid && device.ports.Fa0 && (
          <text className="bench-ip" y={{ pc: 11, server: 5 }[kind]}>{device.ports.Fa0.ip || 'no address'}</text>
        )}
      </g>
      {KINDS[kind].ports.map((port) => {
        const p = portPoint(device, port)
        const cable = cableAt(net, id, port)
        const state = !cable ? 'empty' : isLinkUp(net, cable) ? 'connected' : 'wrong cable type'
        const armed = from?.device === id && from.port === port
        return (
          <g
            key={port}
            className={`bench-port${armed ? ' is-armed' : ''}`}
            transform={`translate(${p.x} ${p.y})`}
            role="button"
            tabIndex={0}
            aria-label={`${name} port ${port}, ${state}`}
            onPointerDown={(e) => onPortDown(e, device, port)}
            onKeyDown={(e) => pick(e, () => onPortKey(device, port))}
          >
            <rect className="bench-port-hit" x="-14" y="-16" width="28" height="42" />
            {solid ? (
              <rect className="bench-port-ring" x="-12.500" y="-11" width="25" height="22" rx="4" />
            ) : (
              <>
                <path className="bench-port-hole" d="M-9 -8h18v11h-4v4h-10v-4h-4z" />
                {cable && <rect className={`bench-plug is-${cable.kind}`} x="-6" y="-5" width="12" height="17" rx="1.500" />}
                <circle className={`bench-light is-${!cable ? 'off' : state === 'connected' ? 'up' : 'down'}`} cx="0" cy="-14" r="3" />
              </>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Shape({ kind }) {
  if (kind === 'pc') {
    return (
      <>
        <rect className="bench-case" x="-58" y="-42" width="116" height="70" rx="4" />
        <rect className="bench-screen" x="-52" y="-36" width="104" height="58" />
        <path className="bench-case" d="M-30 36h60v18h-60z" />
        <path className="bench-case" d="M-9 28h18v8h-18z" />
      </>
    )
  }
  if (kind === 'server') {
    return (
      <>
        <rect className="bench-case" x="-46" y="-50" width="92" height="110" rx="4" />
        <path className="bench-vents" d="M-34 -36h50M-34 -27h50M-34 -18h50" />
        <rect className="bench-screen" x="-46" y="-9" width="92" height="21" />
      </>
    )
  }
  const w = kind === 'switch' ? 250 : 186
  return (
    <>
      <rect className={`bench-case is-${kind}`} x={-w / 2} y="-28" width={w} height="60" rx="4" />
      <text className="bench-kind" x={-w / 2 + 10} y="-12">{KINDS[kind].label}</text>
    </>
  )
}

// Data that follows its cables, with a bright stretch of cable behind it. It moves
// directly, without re-rendering.
export function Packet({ svg, packet }) {
  const box = useRef(null)
  const trail = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame
    let start
    const step = (now) => {
      start ??= now
      const moment = momentOf(packet.cables, now - start)
      const path = moment && svg.current?.querySelector(`[data-cable="${moment.id}"]`)
      for (const el of [box.current, trail.current]) el?.setAttribute('visibility', path ? 'visible' : 'hidden')
      if (!path || !box.current) return // it arrived, or someone pulled the cable out
      const length = path.getTotalLength()
      const head = length * moment.at
      const { x, y } = path.getPointAtLength(head)
      box.current.setAttribute('transform', `translate(${x} ${y})`)
      box.current.classList.toggle('is-stopped', moment.stopped)
      box.current.lastChild.textContent = moment.text
      const from = moment.back ? head : Math.max(0, head - TRAIL)
      const to = moment.back ? Math.min(length, head + TRAIL) : head
      trail.current.setAttribute('d', path.getAttribute('d'))
      trail.current.setAttribute('stroke-dasharray', `0 ${from} ${to - from} ${length}`)
      trail.current.classList.toggle('is-stopped', moment.stopped)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [packet, svg])
  return (
    <g className="bench-data" aria-hidden="true">
      <path ref={trail} className="bench-trail" visibility="hidden" />
      <g ref={box} className="bench-packet" visibility="hidden">
        <rect x="-28" y="-12" width="56" height="24" rx="3" />
        <text y="4.5" />
      </g>
    </g>
  )
}
