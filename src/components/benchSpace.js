import { KINDS } from '../lib/net/sim.js'

// The shape of the bench in 3D, without drawing anything. benchScene.js draws it, and
// BenchCanvas.jsx uses the same numbers to know where to click.
//
// Everything stands on a table seen from above the front edge, without perspective. One
// unit is one unit of the drawing, so a device's x and y mean the same as in the flat one.

const PITCH = 0.54 // how far the camera looks down
export const YAW = 0.3 // devices are turned a little, so one side shows
export const SIN = Math.sin(PITCH)
export const COS = Math.cos(PITCH)
const FRONT = [Math.sin(YAW), 0, Math.cos(YAW)] // where the front of every device points

export const CABLE = 4 // radius
const PLUG = 15 // how far a plug sticks out of its port

// Boxes: width, height, depth. A PC is a monitor on a flat case.
export const SIZE = {
  pc: { w: 108, h: 23, d: 74 },
  server: { w: 88, h: 102, d: 68 },
  switch: { w: 246, h: 36, d: 76 },
  router: { w: 184, h: 40, d: 80 },
}
export const MONITOR = { w: 112, h: 70, d: 7, up: 32, z: -8 }

// From a device's x and y to the spot on the table under its middle.
const BASE = { pc: 40, server: 50, switch: 15, router: 18 }
export const standsAt = (device) => [device.x, 0, (device.y + BASE[device.kind]) / SIN]

// The middle of a port's opening, seen from the middle of the device's underside.
export function portSpot(kind, port) {
  const i = KINDS[kind].ports.indexOf(port)
  const x = kind === 'switch' ? -98 + i * 28 : kind === 'router' ? (i - 1) * 54 : 0
  return [x, { pc: 11, server: 13, switch: 13, router: 13 }[kind], SIZE[kind].d / 2]
}

const turned = ([x, y, z]) => [x * Math.cos(YAW) + z * Math.sin(YAW), y, z * Math.cos(YAW) - x * Math.sin(YAW)]
const plus = (a, b, by = 1) => a.map((v, i) => v + b[i] * by)

export const project = ([x, y, z]) => ({ x, y: z * SIN - y * COS })

// The end of a cable: where its plug meets a port.
export const cableEnd = (device, port) => plus(standsAt(device), turned(portSpot(device.kind, port)))
export const heldEnd = ({ x, y }) => [x, 22, (y + 22 * COS) / SIN]

// Where a new device fits on the bench without touching another one.
export function freeSpot(net, kind, width, height) {
  const w = SIZE[kind].w
  const isFree = (x, y) =>
    net.devices.every((d) => Math.abs(d.x - x) >= (SIZE[d.kind].w + w) / 2 + 30 || Math.abs(d.y - y) >= 130)
  for (let y = 110; y <= height - 110; y += 160) {
    for (let x = w / 2 + 40; x <= width - w / 2 - 40; x += 10) if (isFree(x, y)) return { x, y }
  }
  const n = net.devices.length // the bench is full: at least never on the same spot
  return { x: 160 + ((n * 67) % (width - 320)), y: 110 + ((n * 41) % (height - 220)) }
}

// ---- Cables ---------------------------------------------------------------------------

function bezier(out, a, b, c, d, steps) {
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const s = 1 - t
    out.push(a.map((_, k) => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]))
  }
}
const onTable = (x, y) => [x, CABLE, y / SIN] // from a point of the drawing

// A cable leaves its plug, drops to the table and lies there in a bow. When one device
// stands far behind the other, it goes around the one in front. → points in space
export function cablePoints(a, b, aDevice, bDevice) {
  const [ay, by] = [project(a).y, project(b).y]
  const landing = (end) => {
    const p = plus(end, FRONT, 54)
    return [p[0], CABLE, p[2]]
  }
  const [a1, b1] = [landing(a), landing(b)]
  const drop = (end, floor) => {
    const from = plus(end, FRONT, PLUG)
    const points = [from]
    bezier(points, from, plus(from, FRONT, 17), plus(floor, FRONT, -18), floor, 9)
    return points
  }

  let middle = [a1]
  const front = ay > by ? aDevice : bDevice
  if (front && Math.abs(ay - by) > 90) {
    const fromFront = ay > by
    const [back, near, nearEnd] = fromFront ? [b1, a1, a] : [a1, b1, b]
    const lean = nearEnd[0] - front.x - FRONT[0] * (SIZE[front.kind].d / 2)
    const side = Math.abs(lean) > 2 ? Math.sign(lean) : Math.sign(back[0] - front.x) || 1
    const { w, d } = SIZE[front.kind]
    const x = front.x + side * ((w * Math.cos(YAW) + d * Math.sin(YAW)) / 2 + 20)
    // The front corner on this side: devices are turned, so the left one is nearer.
    const corner = project(plus(standsAt(front), turned([(side * w) / 2, 0, d / 2]))).y
    const y = Math.max(ay, by, corner - 4)
    const turn = onTable(x, y - 26)
    middle = [back]
    bezier(middle, back, plus(back, FRONT, 90), onTable(x, y - 130), turn, 22)
    bezier(middle, turn, onTable(x, y + 40), plus(near, FRONT, 60), near, 18)
    if (fromFront) middle.reverse()
  } else {
    const bow = 40 + Math.min(150, Math.hypot(a[0] - b[0], ay - by) * 0.26)
    bezier(middle, a1, plus(a1, FRONT, bow), plus(b1, FRONT, bow), b1, 34)
  }
  return [...drop(a, a1), ...middle.slice(1), ...drop(b, b1).reverse().slice(1)]
}

export const pathOf = (points) =>
  `M${points.map((p) => { const { x, y } = project(p); return `${x.toFixed(1)} ${y.toFixed(1)}` }).join('L')}`

// ---- The outline of a device, for clicking --------------------------------------------

function outline(points) {
  const sorted = [...points].sort((p, q) => p.x - q.x || p.y - q.y)
  const half = (list) => {
    const hull = []
    for (const p of list) {
      while (hull.length > 1) {
        const [o, q] = hull.slice(-2)
        if ((q.x - o.x) * (p.y - o.y) - (q.y - o.y) * (p.x - o.x) > 0) break
        hull.pop()
      }
      hull.push(p)
    }
    return hull.slice(0, -1)
  }
  return `M${[...half(sorted), ...half(sorted.reverse())].map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z`
}
function boxOutline({ w, h, d, up = 0, z = 0 }) {
  const corners = []
  for (const x of [-w / 2, w / 2]) for (const y of [up, up + h]) for (const s of [-d / 2, d / 2]) corners.push([x, y, z + s])
  return outline(corners.map((c) => project(turned(c))))
}
const OUTLINES = Object.fromEntries(
  Object.keys(SIZE).map((kind) => [kind, boxOutline(SIZE[kind]) + (kind === 'pc' ? boxOutline(MONITOR) : '')]),
)
// Relative to the device's x and y.
export const outlineOf = (kind) => ({ path: OUTLINES[kind], y: BASE[kind] })
