import { useEffect, useRef, useState } from 'react'
import { cableAt, deviceOf } from '../lib/net/sim.js'
import { GEAR, OUTLETS, UNITS, homeOf, isLive, isMounted, itemOf, needsPower, place, plug, powerOn, takeOut } from '../lib/rack.js'
import { Packet } from './BenchCanvas.jsx'
import {
  CLEAR, FACE, HEIGHT, RACK, TRAY, UNIT, WIDTH, cableRun, cordPoints, faceOf, facing, inletAt, isWidest, jackSize, orbit, outletAt, outline,
  pan, pathOf, portAt, portsOf, powerRun, project, seen, sideOf, spotOf, unitAt, unitTop, unproject, windowOf, zoomBy,
} from './rackSpace.js'
import './bench.css'
import './rack.css'

// The drawing of the server rack. The rack is 3D (rackScene.js). The SVG on top of it is
// transparent and takes the clicks and the keyboard. Without WebGL the SVG draws
// everything, flat.
//
// Equipment and cords can be dragged, or chosen first and then put somewhere. Dragging
// anything else turns the rack. `view` (rackSpace.js) says how we look at it.

const SNAP = 30 // how close to a socket a cord has to be dropped
const TAP = 7 // a pointer that moved fewer pixels than this was a click
const CARRY = 60 // how far in front of the rack equipment is carried
const LOOSE = 34 // and the loose end of a cord

const maySolid = () =>
  'WebGL2RenderingContext' in window &&
  !navigator.connection?.saveData &&
  !/2g|3g/.test(navigator.connection?.effectiveType ?? '')

async function loadScene() {
  const font = "'Red Hat Display Variable'"
  const [{ createRackScene }] = await Promise.all([import('./rackScene.js'), document.fonts.load(`800 20px ${font}`)])
  return (canvas) => createRackScene(canvas, { font })
}

const pick = (run) => (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return
  e.preventDefault()
  run(e)
}
const svgOf = (e) => e.currentTarget.ownerSVGElement ?? e.currentTarget
const pointOf = (e) => {
  const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(svgOf(e).getScreenCTM().inverse())
  return { x, y }
}
const strayed = (e, { startX, startY }) => Math.hypot(e.clientX - startX, e.clientY - startY)
// Where a pointer is on the picture, from 0 to 1.
const partOf = (el, x, y) => {
  const r = el.getBoundingClientRect()
  return { x: (x - r.x) / r.width, y: (y - r.y) / r.height }
}
const samePort = (a, b) => a?.device === b.device && a.port === b.port

export default function RackCanvas({ rack, onChange, view: wanted, onView, onTurn, selected, onSelect, onProblem, packet }) {
  const svg = useRef(null)
  const canvas = useRef(null)
  const [solid, setSolid] = useState(maySolid)
  const [scene, setScene] = useState(null)
  // What is being moved: { id, x, y, w, h, dx, dy } equipment, or { from | inlet | outlet, x, y }
  // a cord. `held` while the pointer is down, `moved` once it is really a drag.
  const [inHand, setHand] = useState(null)
  // The pointers that are down, and what they do when they move nothing: 'orbit' or 'pan'.
  const grip = useRef({ pointers: new Map(), mode: null })

  // The flat drawing has only a front and a back.
  const side = sideOf(wanted)
  const view = solid ? wanted : facing(wanted, side)
  const back = side === 'back'
  const clear = seen(view, side) > CLEAR
  // A loose cord is dropped when the rack turns its other side to us.
  const hand = inHand && !inHand.id && Boolean(inHand.from) === back ? null : inHand

  useEffect(() => {
    if (!solid) return
    const el = canvas.current
    const flat = () => setSolid(false) // no graphics card, a lost connection, a tired phone
    let left = false
    let made
    const sizes = new ResizeObserver(() => made?.resize())
    loadScene()
      .then((create) => {
        if (left) return
        made = create(el)
        sizes.observe(el)
        setScene(made)
      })
      .catch(() => { if (!left) flat() })
    el.addEventListener('webglcontextlost', flat)
    return () => {
      left = true
      sizes.disconnect()
      el.removeEventListener('webglcontextlost', flat)
      made?.dispose()
      setScene(null)
    }
  }, [solid])

  const isCarried = Boolean(hand?.id && hand.moved)
  const isCord = Boolean(hand && !hand.id)
  useEffect(() => {
    scene?.update({ rack, view, hand: isCarried || isCord ? hand : null })
  }, [scene, rack, view, hand, isCarried, isCord])

  // Not onWheel: React's listener cannot stop the page from scrolling.
  const atWidest = isWidest(view)
  useEffect(() => {
    const el = svg.current
    const onWheel = (e) => {
      if (atWidest && e.deltaY > 0) return // nothing left to zoom out: scroll the page
      e.preventDefault()
      const lines = e.deltaMode === 1 ? 33 : 1
      const step = Math.max(-120, Math.min(120, e.deltaY * lines)) * (e.ctrlKey ? 4 : 1)
      onView((v) => zoomBy(v, Math.exp(-step * 0.0016), partOf(el, e.clientX, e.clientY)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [atWidest, onView])

  const finish = ({ rack: next, error }) => {
    setHand(null)
    if (error) onProblem(error)
    else onChange(next)
  }

  // ---- Equipment ---------------------------------------------------------------------

  const take = (e, item) => {
    if (isCord) {
      e.stopPropagation()
      return setHand(null)
    }
    onSelect(item.id)
    if (item.u !== null && (back || !clear)) return grab(e)
    e.stopPropagation()
    svgOf(e).setPointerCapture(e.pointerId)
    if (back || !clear) onTurn('front')
    const p = pointOf(e)
    const { w, h } = spotOf(item, 1)
    const face = faceOf(rack, item)
    // It grows when it leaves the shelf: keep the same spot of it under the pointer.
    const on = unproject(view, item.u === null ? 'floor' : 'front', p)
    const grabbed = { id: item.id, w, h, dx: (on.x - face.x) / face.scale, dy: (on.y - face.y) / face.scale }
    setHand({ ...grabbed, startX: e.clientX, startY: e.clientY, held: true, moved: false })
  }
  const arm = (item, more) => {
    if (back || !clear) onTurn('front')
    setHand({ id: item.id, held: false, moved: false, ...more })
  }
  const choose = (item) => {
    onSelect(item.id)
    if (item.u === null) arm(item, { byKey: true })
  }
  // With the keyboard the focus goes on to the units, and back once it is mounted.
  const canMount = Boolean(hand?.id) && !hand.held && !back && clear
  const goesToUnits = canMount && Boolean(hand.byKey)
  useEffect(() => {
    if (goesToUnits) svg.current.querySelector('.rack-unit').focus()
  }, [goesToUnits])
  const putInUnit = (e, id, u) => {
    e.currentTarget.parentNode.querySelector(`[data-gear="${id}"]`).focus()
    finish(place(rack, id, u))
  }
  const targetOf = ({ id, x, y, w, h }) => {
    if (back || !clear) return null
    const middle = unproject(view, 'front', project(view, 'floor', [x + w / 2, y + h / 2, CARRY]))
    return Math.abs(middle.x - (RACK.x + RACK.w / 2)) < RACK.w / 2 + 15 ? unitAt(itemOf(rack, id), middle.y) : null
  }
  const target = isCarried ? targetOf(hand) : null
  const dropGear = (at) => {
    const item = itemOf(rack, at.id)
    const u = targetOf(at)
    if (u !== null) return finish(place(rack, item.id, u))
    finish({ rack: item.u === null ? rack : takeOut(rack, item.id) })
  }

  // ---- Cords --------------------------------------------------------------------------

  const startCord = (e, end, at) => {
    setHand({ ...end, x: at.x + 12, y: at.y + 34, startX: e?.clientX, startY: e?.clientY, held: Boolean(e) })
  }
  const pressPort = (e, end) => {
    if (e) {
      e.stopPropagation()
      svgOf(e).setPointerCapture(e.pointerId)
    }
    if (hand?.from) return samePort(hand.from, end) ? setHand(null) : finish(plug(rack, hand.from, end))
    if (cableAt(rack.net, end.device, end.port)) {
      setHand(null)
      return onSelect(cableAt(rack.net, end.device, end.port).id)
    }
    startCord(e, { from: end }, portAt(rack, end))
  }
  const pressSocket = (e, { inlet, outlet }) => {
    if (e) {
      e.stopPropagation()
      svgOf(e).setPointerCapture(e.pointerId)
    }
    if (hand?.inlet && outlet) return finish(powerOn(rack, hand.inlet, outlet))
    if (hand?.outlet && inlet) return finish(powerOn(rack, inlet, hand.outlet))
    const cord = rack.cords.find((c) => c.device === inlet || c.outlet === outlet)
    if (cord) {
      setHand(null)
      return onSelect(`power ${cord.device}`)
    }
    if (inlet && inlet === hand?.inlet) return setHand(null)
    startCord(e, inlet ? { inlet } : { outlet }, inlet ? inletAt(rack, inlet) : outletAt(rack, outlet))
  }

  const mounted = rack.items.filter((i) => i.u !== null)
  const inlets = mounted.filter((i) => needsPower(i.kind)).map((i) => ({ inlet: i.id }))
  const outlets = isMounted(rack, 'UPS1') ? Array.from({ length: OUTLETS }, (_, i) => ({ outlet: i + 1 })) : []

  const dropCord = (p) => {
    const nearest = (list, at) => list
      .map((end) => {
        const { x, y } = project(view, side, [at(end).x, at(end).y, 0])
        return { end, far: Math.hypot(x - p.x, y - p.y) }
      })
      .filter((c) => c.far < SNAP)
      .sort((a, b) => a.far - b.far)[0]?.end
    if (hand.from) {
      const end = nearest(portsOf(rack).filter((o) => !samePort(hand.from, o)), (o) => portAt(rack, o))
      return end ? finish(plug(rack, hand.from, end)) : setHand(null)
    }
    if (hand.inlet) {
      const end = nearest(outlets, (o) => outletAt(rack, o.outlet))
      return end ? finish(powerOn(rack, hand.inlet, end.outlet)) : setHand(null)
    }
    const end = nearest(inlets, (o) => inletAt(rack, o.inlet))
    return end ? finish(powerOn(rack, end.inlet, hand.outlet)) : setHand(null)
  }

  // ---- Pointer --------------------------------------------------------------------------

  // Turns the picture, unless equipment or a cord is taken: those stop the event.
  const grab = (e, onNothing = false) => {
    e.stopPropagation()
    const isPan = !solid || e.button > 0 || e.shiftKey
    Object.assign(grip.current, { mode: isPan ? 'pan' : 'orbit', startX: e.clientX, startY: e.clientY, moved: false, onNothing })
    svgOf(e).setPointerCapture(e.pointerId)
  }
  // Two fingers always zoom and move, wherever they are.
  const onDownFirst = (e) => {
    const { pointers } = grip.current
    if (e.isPrimary) pointers.clear()
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.size < 2) {
      grip.current.mode = null
      if (e.button > 0) grab(e)
      return
    }
    e.stopPropagation()
    svgOf(e).setPointerCapture(e.pointerId)
    Object.assign(grip.current, { mode: 'pinch', moved: true })
    if (hand?.held) setHand(null)
  }
  const onGrip = (e) => {
    const g = grip.current
    const last = g.pointers.get(e.pointerId)
    if (!last) return
    const el = svgOf(e)
    const before = [...g.pointers.values()]
    g.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const a = partOf(el, last.x, last.y)
    const b = partOf(el, e.clientX, e.clientY)
    if (g.mode === 'pinch') {
      if (before.length < 2) return
      const now = [...g.pointers.values()]
      const gap = ([p, q]) => Math.max(20, Math.hypot(p.x - q.x, p.y - q.y))
      const at = partOf(el, (now[0].x + now[1].x) / 2, (now[0].y + now[1].y) / 2)
      const factor = gap(now) / gap(before)
      return onView((v) => zoomBy(pan(v, (b.x - a.x) / 2, (b.y - a.y) / 2), factor, at))
    }
    if (!g.moved && strayed(e, g) < TAP) {
      g.pointers.set(e.pointerId, last) // the first bit still counts once it is a drag
      return
    }
    g.moved = true
    const move = g.mode === 'pan' ? pan : orbit
    onView((v) => move(v, b.x - a.x, b.y - a.y))
  }

  const carriedTo = (e) => {
    const p = pointOf(e)
    if (!hand.id) return { ...hand, ...unproject(view, side, p, LOOSE) }
    const on = unproject(view, 'floor', p, CARRY)
    return { ...hand, x: on.x - hand.dx, y: on.y - hand.dy, moved: hand.moved || strayed(e, hand) > TAP }
  }
  const onMove = (e) => {
    if (grip.current.mode) return onGrip(e)
    if (!hand || (hand.id && !hand.held)) return
    const next = carriedTo(e)
    if (!hand.id || next.moved) setHand(next)
  }
  const onUp = (e) => {
    const g = grip.current
    g.pointers.delete(e.pointerId)
    if (g.mode) {
      // After a pinch the finger that is left does nothing.
      if (!g.moved && g.onNothing && e.type === 'pointerup') {
        setHand(null)
        onSelect(null)
      }
      if (g.pointers.size === 0) g.mode = null
      return
    }
    if (e.type === 'pointercancel') return setHand(null)
    if (!hand?.held) return
    // The last move may not be drawn yet, so look at where the pointer is now.
    const at = carriedTo(e)
    if (at.id && at.moved) return dropGear(at)
    if (hand.id) {
      const item = itemOf(rack, hand.id)
      return item.u === null ? arm(item) : setHand(null)
    }
    if (strayed(e, hand) < TAP * 2) return setHand({ ...hand, held: false })
    dropCord(pointOf(e))
  }

  const armed = canMount ? itemOf(rack, hand.id) : null
  const shown = windowOf(view)

  return (
    <div className={`bench-stage${solid ? ' is-solid' : ''}${scene ? ' is-ready' : ''}`}>
      {solid && <canvas ref={canvas} aria-hidden="true" />}
      <svg
        ref={svg}
        className={`bench rack${isCord ? ' is-plugging' : ''}${isCarried ? ' is-carrying' : ''}`}
        viewBox={`${shown.x} ${shown.y} ${shown.w} ${shown.h}`}
        style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
        role="group"
        aria-label={`Server rack, seen from the ${back ? 'back' : 'front'}. ${back ? 'Choose a power inlet, then an outlet of the UPS.' : 'Choose equipment, then a unit of the rack. Choose a port, then another port, to connect them.'}`}
        onPointerDownCapture={onDownFirst}
        onPointerDown={(e) => grab(e, true)}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => e.key === 'Escape' && setHand(null)}
      >
        {!solid && <FlatRack rack={rack} />}

        {rack.items.map((item) => {
          const isInHand = isCarried && hand.id === item.id
          const face = isInHand ? { ...hand, scale: 1 } : faceOf(rack, item)
          const plane = isInHand || item.u === null ? 'floor' : side
          if (plane === side && !clear) return null
          const size = { x: face.x, y: face.y, w: FACE.w * face.scale, h: (GEAR[item.kind].size * UNIT - 2) * face.scale }
          const where = item.u === null ? 'not mounted' : `mounted from U${item.u}`
          return (
            <g
              key={item.id}
              className={`rack-gear${selected === item.id ? ' is-selected' : ''}${plane === 'back' ? '' : ' is-movable'}`}
              role="button"
              tabIndex={0}
              aria-pressed={selected === item.id}
              aria-label={`${item.id}, ${GEAR[item.kind].label}, ${GEAR[item.kind].size}U, ${where}`}
              onPointerDown={(e) => take(e, item)}
              onKeyDown={pick(() => choose(item))}
              data-gear={item.id}
            >
              {!solid && <FlatGear item={item} face={face} back={back} />}
              <polygon className="rack-hit" points={outline(view, plane, size, isInHand ? CARRY : 0)} />
            </g>
          )
        })}

        {!back && clear && rack.net.cables.map((c) => {
          if (isCarried && [c.a, c.b].some((end) => homeOf(end.device) === hand.id)) return null
          return (
            <Cord
              key={c.id}
              id={c.id}
              path={pathOf(view, side, cableRun(rack, c))}
              color={[c.a, c.b].some((end) => homeOf(end.device) === 'Panel1') ? 'blue' : 'yellow'}
              solid={solid}
              selected={selected === c.id}
              onSelect={onSelect}
            />
          )
        })}
        {back && clear && rack.cords.map((c) => (
          <Cord key={c.device} id={`power ${c.device}`} path={pathOf(view, side, powerRun(rack, c))} color="power" solid={solid} selected={selected === `power ${c.device}`} onSelect={onSelect} />
        ))}

        {!back && clear && !isCarried && portsOf(rack).map((end) => {
          const cable = cableAt(rack.net, end.device, end.port)
          const state = !cable ? 'empty' : isLive(rack, cable) ? 'connected' : 'connected, no light'
          const name = homeOf(end.device) === 'Panel1' ? `Patch panel port to ${end.device}` : `${deviceOf(rack.net, end.device).name} port ${end.port}`
          return (
            <Socket
              key={`${end.device} ${end.port}`}
              view={view}
              side={side}
              at={portAt(rack, end)}
              size={jackSize(itemOf(rack, homeOf(end.device)).kind)}
              solid={solid}
              light={cable && (isLive(rack, cable) ? 'up' : 'down')}
              armed={samePort(hand?.from, end)}
              label={`${name}, ${state}`}
              onUse={(e) => pressPort(e, end)}
            />
          )
        })}
        {back && clear && [...inlets, ...outlets].map((s) => {
          const cord = rack.cords.some((c) => c.device === s.inlet || c.outlet === s.outlet)
          return (
            <Socket
              key={s.inlet ?? s.outlet}
              view={view}
              side={side}
              at={s.inlet ? inletAt(rack, s.inlet) : outletAt(rack, s.outlet)}
              size={[42, 32]}
              solid={solid}
              armed={s.inlet ? hand?.inlet === s.inlet : hand?.outlet === s.outlet}
              label={`${s.inlet ? `${s.inlet} power inlet` : `UPS outlet ${s.outlet}`}, ${cord ? 'connected' : 'empty'}`}
              onUse={(e) => pressSocket(e, s)}
            />
          )
        })}

        {armed && Array.from({ length: UNITS }, (_, i) => UNITS - i).map((u) => (
          <g
            key={u}
            className="rack-unit"
            role="button"
            tabIndex={0}
            aria-label={`Put ${armed.id} in from U${u}`}
            onPointerDown={(e) => { e.stopPropagation(); finish(place(rack, armed.id, u)) }}
            onKeyDown={pick((e) => putInUnit(e, armed.id, u))}
          >
            <polygon points={outline(view, 'front', { x: FACE.x, y: unitTop(u), w: FACE.w, h: UNIT - 2 })} />
            {!mounted.some((m) => m.u <= u && m.u + GEAR[m.kind].size > u) && (
              <text dy="6" {...project(view, 'front', [FACE.x + FACE.w / 2, unitTop(u) + 22, 0])}>U{u}</text>
            )}
          </g>
        ))}
        {target !== null && (
          <polygon
            className={`rack-target${place(rack, hand.id, target).error ? ' is-full' : ''}`}
            points={outline(view, 'front', spotOf(itemOf(rack, hand.id), target))}
          />
        )}
        {isCord && !solid && <path className="rack-cord-line is-loose" d={pathOf(view, side, cordPoints(hand.from ? portAt(rack, hand.from) : hand.inlet ? inletAt(rack, hand.inlet) : outletAt(rack, hand.outlet), hand, 0, true))} />}
        {packet && !back && clear && <Packet key={packet.key} svg={svg} packet={packet} />}
      </svg>
    </div>
  )
}

function Socket({ view, side, at, size: [w, h], solid, light, armed, label, onUse }) {
  const pad = w < 24 ? 1 : 5 // the ports of a switch are close together
  const around = (more) => outline(view, side, { x: at.x - w / 2 - more, y: at.y - h / 2 - more, w: w + 2 * more, h: h + 2 * more })
  return (
    <g
      className={`rack-socket${armed ? ' is-armed' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerDown={onUse}
      onKeyDown={pick(() => onUse(null))}
    >
      <title>{label}</title>
      <polygon className="rack-socket-hit" points={around(pad)} />
      {!solid && <polygon className="bench-port-hole" points={around(-2)} />}
      {!solid && light && <circle className={`rack-light is-${light}`} cx={at.x} cy={at.y - h / 2 - 3} r="4" />}
      <polygon className="rack-socket-ring" points={around(0)} />
    </g>
  )
}

function Cord({ id, path, color, solid, selected, onSelect }) {
  return (
    <g className={`rack-cord is-${color}${selected ? ' is-selected' : ''}`} onPointerDown={(e) => { e.stopPropagation(); onSelect(id) }}>
      <path data-cable={id} className="rack-cord-hit" d={path} />
      {!solid && <path className="rack-cord-line" d={path} />}
      {selected && <path className="rack-cord-chosen" d={path} />}
    </g>
  )
}

function FlatRack({ rack }) {
  return (
    <g aria-hidden="true">
      <rect className="rack-frame" x={RACK.x - 6} y={RACK.top - 12} width={RACK.w + 12} height={RACK.bottom - RACK.top + 22} rx="4" />
      {Array.from({ length: UNITS }, (_, i) => i + 1).map((u) => (
        <g key={u}>
          <rect className="rack-slot" x={FACE.x} y={unitTop(u)} width={FACE.w} height={UNIT - 2} rx="2" />
          <text className="rack-number" x={FACE.x + 14} y={unitTop(u) + 28}>{u}</text>
        </g>
      ))}
      {rack.items.map((i) => {
        const f = faceOf(rack, { ...i, u: null })
        return <rect key={i.id} className="rack-shelf" x={TRAY.x - 12} y={f.y + f.h} width={TRAY.w + 24} height="4" />
      })}
    </g>
  )
}

function FlatGear({ item: { id, kind }, face, back }) {
  const h = GEAR[kind].size * UNIT - 2
  const nameX = !back || face.scale < 1 ? 24 : kind === 'ups' ? 40 : 100 // next to the power inlet
  return (
    <g transform={`translate(${face.x} ${face.y}) scale(${face.scale})`}>
      <rect className={`rack-case is-${kind}`} width={FACE.w} height={h} rx="3" />
      <text className="rack-name" x={nameX} y={kind === 'ups' ? 38 : h / 2 + 6}>{id}</text>
    </g>
  )
}
