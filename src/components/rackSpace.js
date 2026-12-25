import { GEAR, PCS, SWITCH_PORTS, homeOf, isMounted, itemOf } from '../lib/rack.js'
import { KINDS } from '../lib/net/sim.js'

// Where everything on the rack page is, in the units of its drawing (x to the right, y
// down). The 3D scene and the SVG on top of it share this. Until someone turns it, the
// front of the rack is the plane z = 0, seen straight on, so there a point of the scene is
// a point of the SVG. `project` and `unproject` do the rest.

export const WIDTH = 1010
export const HEIGHT = 748
export const UNIT = 46
export const DEPTH = 400
export const RACK = { x: 430, w: 490, top: 78, bottom: 78 + 12 * UNIT }
export const FACE = { x: RACK.x + 8, w: RACK.w - 16 }
export const EYE = { x: 120, y: -104, far: 1100 }
export const SMALL = 0.6 // the size of equipment that is not mounted
export const CORD = 4.6 // half the thickness of a power cord
export const PATCH = 3.3 // and of a patch cord

// ---- The view --------------------------------------------------------------------------------

// `yaw` turns the rack on the floor, `pitch` tips everything towards you. `zoom` with the
// middle of the picture (x, y) says which part of the drawing is shown.
export const VIEW = { yaw: 0, pitch: 0, zoom: 1, x: WIDTH / 2, y: HEIGHT / 2 }
export const PIVOT = { x: RACK.x + RACK.w / 2, y: (RACK.top + RACK.bottom) / 2, z: -DEPTH / 2 }
const PITCH = [-0.32, 0.65]
const ZOOM = [0.7, 5]
const clamp = (n, [low, high]) => Math.min(high, Math.max(low, n))

const inside = (at, size, whole) => (size >= whole ? whole / 2 : clamp(at, [size / 2, whole - size / 2]))
function tidy(view) {
  const zoom = clamp(view.zoom, ZOOM)
  return { ...view, zoom, pitch: clamp(view.pitch, PITCH), x: inside(view.x, WIDTH / zoom, WIDTH), y: inside(view.y, HEIGHT / zoom, HEIGHT) }
}
export const windowOf = ({ zoom, x, y }) => {
  const [w, h] = [WIDTH / zoom, HEIGHT / zoom]
  return { x: x - w / 2, y: y - h / 2, w, h }
}

// Movements are parts of the size of the picture: 1 is all the way across.
export const orbit = (view, dx, dy) => tidy({ ...view, yaw: view.yaw + dx * 3.6, pitch: view.pitch + dy * 1.8 })
export const pan = (view, dx, dy) => tidy({ ...view, x: view.x - (dx * WIDTH) / view.zoom, y: view.y - (dy * HEIGHT) / view.zoom })
// The place `at` (0 to 1, from the top left) stays where it is.
export function zoomBy(view, factor, at = { x: 0.5, y: 0.5 }) {
  const zoom = clamp(view.zoom * factor, ZOOM)
  const grow = 1 / view.zoom - 1 / zoom
  return tidy({ ...view, zoom, x: view.x + (at.x - 0.5) * WIDTH * grow, y: view.y + (at.y - 0.5) * HEIGHT * grow })
}
export const isWidest = (view) => view.zoom <= ZOOM[0]

// The nearest way to look straight at one side.
export function facing(view, side) {
  const turn = side === 'back' ? Math.PI : 0
  return { ...view, yaw: turn + Math.round((view.yaw - turn) / (2 * Math.PI)) * 2 * Math.PI, pitch: 0 }
}

// Coordinates belong to the 'front' or the 'back' of the rack, or to the 'floor', which
// does not turn with it. These are the turns that bring them into the scene, and back.
const turnOf = (view, side) => (side === 'floor' ? 0 : side === 'back' ? view.yaw - Math.PI : view.yaw)
function toScene(view, side, [px, py, pz]) {
  const a = turnOf(view, side)
  const [x, y, z] = [px - PIVOT.x, PIVOT.y - py, pz - PIVOT.z]
  const [x1, z1] = [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)]
  const p = view.pitch
  return [x1 + PIVOT.x, PIVOT.y - (y * Math.cos(p) - z1 * Math.sin(p)), y * Math.sin(p) + z1 * Math.cos(p) + PIVOT.z]
}
function fromScene(view, side, [px, py, pz]) {
  const p = view.pitch
  const [x, y, z] = [px - PIVOT.x, PIVOT.y - py, pz - PIVOT.z]
  const [y1, z1] = [y * Math.cos(p) + z * Math.sin(p), z * Math.cos(p) - y * Math.sin(p)]
  const a = turnOf(view, side)
  return [x * Math.cos(a) - z1 * Math.sin(a) + PIVOT.x, PIVOT.y - y1, z1 * Math.cos(a) + x * Math.sin(a) + PIVOT.z]
}

export function project(view, side, point) {
  const [x, y, z] = toScene(view, side, point)
  const s = EYE.far / (EYE.far - z)
  return { x: EYE.x + (x - EYE.x) * s, y: EYE.y + (y - EYE.y) * s }
}
// Which point at depth z lies under a point of the drawing.
export function unproject(view, side, { x, y }, z = 0) {
  const eye = fromScene(view, side, [EYE.x, EYE.y, EYE.far])
  const far = fromScene(view, side, [x, y, 0])
  const t = (z - eye[2]) / (far[2] - eye[2])
  return { x: eye[0] + (far[0] - eye[0]) * t, y: eye[1] + (far[1] - eye[1]) * t }
}

// How well a side can be seen: 1 is straight on, 0 is from its edge, below 0 is not at all.
export function seen(view, side) {
  const [x, y, z] = fromScene(view, side, [EYE.x, EYE.y, EYE.far])
  return z / Math.hypot(x - PIVOT.x, y - PIVOT.y, z)
}
export const CLEAR = 0.22 // from here on its sockets can be used
export const sideOf = (view) => (seen(view, 'back') > seen(view, 'front') ? 'back' : 'front')

// The outline of a rectangle, as the points of a polygon.
export const outline = (view, side, { x, y, w, h }, z = 0) =>
  [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
    .map(([px, py]) => project(view, side, [px, py, z]))
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ')

// ---- Equipment -------------------------------------------------------------------------------

const heightOf = (item) => GEAR[item.kind].size * UNIT - 2

// The front of a piece of equipment: { x, y, w, h, scale }.
const mountedFace = (item, u) => ({
  x: FACE.x, y: RACK.bottom - (u + GEAR[item.kind].size - 1) * UNIT, w: FACE.w, h: heightOf(item), scale: 1,
})
export const TRAY = { x: 36, w: FACE.w * SMALL, gap: 15 }
function trayFace(rack, item) {
  const below = rack.items.slice(rack.items.findIndex((i) => i.id === item.id) + 1)
  const h = heightOf(item) * SMALL
  const y = RACK.bottom - h - below.reduce((sum, i) => sum + heightOf(i) * SMALL + TRAY.gap, 0)
  return { x: TRAY.x, y, w: TRAY.w, h, scale: SMALL }
}
export const faceOf = (rack, item) => (item.u === null ? trayFace(rack, item) : mountedFace(item, item.u))
export const spotOf = (item, u) => mountedFace(item, u)
export const unitTop = (u) => RACK.bottom - u * UNIT

// The lowest unit of equipment whose middle is at height y.
export function unitAt(item, y) {
  const { size } = GEAR[item.kind]
  const u = Math.round((RACK.bottom - y) / UNIT - size / 2) + 1
  return Math.min(12 - size + 1, Math.max(1, u))
}

// ---- Sockets, from the top left corner of the equipment -----------------------------------

const JACKS = { x: 176, step: 37, y: 28 }
// How big a port is. The 26 ports of a switch are smaller, or they would not fit.
const JACK = [27, 23]
export const JACK_SCALE = { switch: 0.72 }
export const jackSize = (kind) => JACK.map((n) => n * (JACK_SCALE[kind] ?? 1))

// Odd ports above even ones, in two blocks of twelve, then the uplinks.
function switchSocket(port) {
  const i = SWITCH_PORTS.indexOf(port)
  if (i >= 24) return { x: 424 + (i - 24) * 22, y: 33 }
  const column = Math.floor(i / 2)
  return { x: 156 + column * 20.5 + (column > 5 ? 14 : 0), y: i % 2 ? 33 : 12 }
}
export function socketOf(kind, device, port) {
  if (kind === 'panel') return { x: JACKS.x + PCS.indexOf(device) * JACKS.step, y: JACKS.y }
  if (kind === 'switch') return switchSocket(port)
  if (kind === 'router') return { x: JACKS.x + KINDS.router.ports.indexOf(port) * 2 * JACKS.step, y: JACKS.y }
  return { x: JACKS.x + 7 * JACKS.step, y: 66 }
}
// At the back
export const inletOf = (kind) => ({ x: 64, y: (GEAR[kind].size * UNIT) / 2 })
export const outletOf = (n) => ({ x: 118 + (n - 1) * 57, y: 88 })

const onRack = (rack, id, { x, y }) => {
  const face = faceOf(rack, itemOf(rack, id))
  return { x: face.x + x, y: face.y + y }
}
export const portAt = (rack, { device, port }) => {
  const id = homeOf(device)
  return onRack(rack, id, socketOf(itemOf(rack, id).kind, device, port))
}
export const inletAt = (rack, id) => onRack(rack, id, inletOf(itemOf(rack, id).kind))
export const outletAt = (rack, n) => onRack(rack, 'UPS1', outletOf(n))

// Every socket that can be used now: [{ device, port }]
export const portsOf = (rack) =>
  rack.net.devices
    .filter((d) => isMounted(rack, homeOf(d.id)))
    .flatMap((d) => Object.keys(d.ports).map((port) => ({ device: d.id, port })))

// ---- Cords -----------------------------------------------------------------------------------

// A smooth line through the points (Catmull-Rom).
function smooth(points, steps = 12) {
  const at = (i) => points[Math.min(points.length - 1, Math.max(0, i))]
  const out = []
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      out.push(b.map((_, k) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)))
    }
  }
  return [...out, points.at(-1)]
}

// Between neighbors a cord hangs in a loop. Over a longer way it runs along the side of
// the rack, so that it does not cover what lies between. `lane` keeps such cords apart.
export function cordPoints(a, b, lane = 0, loose = false) {
  const out = 26
  if (loose || Math.abs(a.y - b.y) < 2.2 * UNIT) {
    const low = Math.max(a.y, b.y) + 22 + Math.min(40, Math.abs(a.x - b.x) * 0.12)
    const x = (a.x + b.x) / 2
    return smooth([[a.x, a.y, 0], [a.x, a.y + 2, out], [x, low, out + 16], [b.x, b.y + 2, loose ? 40 : out], [b.x, b.y, loose ? 34 : 0]])
  }
  const right = (a.x + b.x) / 2 > RACK.x + RACK.w / 2
  const side = right ? RACK.x + RACK.w - 19 - lane * 9 : RACK.x + 19 + lane * 9
  const [high, low] = a.y < b.y ? [a, b] : [b, a]
  const turn = right ? 26 : -26
  const points = smooth([
    [high.x, high.y, 0], [high.x, high.y + 4, out], [side - turn, high.y + 24, out + 8], [side, high.y + 52, out + 8],
    [side, low.y - 20, out + 8], [side - turn, low.y + 20 + lane * 5, out + 8],
    [low.x + turn / 2, low.y + 20 + lane * 5, out + 6], [low.x, low.y + 4, out], [low.x, low.y, 0],
  ])
  return high === a ? points : points.reverse()
}

const lanes = (list, id) => list.findIndex((c) => c === id) % 4
export const cableRun = (rack, cable) =>
  cordPoints(portAt(rack, cable.a), portAt(rack, cable.b), lanes(rack.net.cables, cable))
export const powerRun = (rack, cord) =>
  cordPoints(inletAt(rack, cord.device), outletAt(rack, cord.outlet), lanes(rack.cords, cord))

export const pathOf = (view, side, points) =>
  `M${points.map((p) => project(view, side, p)).map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`
