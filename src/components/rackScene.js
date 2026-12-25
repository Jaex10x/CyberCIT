import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DirectionalLight, Group, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { KINDS, cableAt } from '../lib/net/sim.js'
import { GEAR, OUTLETS, PCS, SWITCH_PORTS, UNITS, homeOf, isLive, isPowered, itemOf, needsPower } from '../lib/rack.js'
import {
  CORD, DEPTH, EYE, FACE, HEIGHT, JACK_SCALE, PATCH, PIVOT, RACK, SMALL, TRAY, UNIT, WIDTH, cableRun, cordPoints, faceOf, inletAt, inletOf, outletAt,
  outletOf, portAt, powerRun, socketOf, windowOf,
} from './rackSpace.js'

// Draws the server rack in 3D. RackCanvas.jsx lies on top of it and takes the clicks.

const INK = '#23292c'
const DENSE = 4 // pixels per unit of what is printed on the equipment
const SLIDE_MS = 320

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const ease = (t) => 1 - (1 - t) ** 3

export function createRackScene(canvas, { font }) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    failIfMajorPerformanceCaveat: true, // without a graphics card the flat drawing is better
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.95

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.6

  // The eye is above and to the left, but looks straight ahead: seen from the front, the
  // rack stays a rectangle.
  const [near, far] = [100, 4000]
  const camera = new PerspectiveCamera()
  camera.position.set(EYE.x - WIDTH / 2, HEIGHT / 2 - EYE.y, EYE.far)
  const k = near / EYE.far
  function look(view) {
    const { x, y, w, h } = windowOf(view)
    camera.projectionMatrix.makePerspective((x - EYE.x) * k, (x + w - EYE.x) * k, (EYE.y - y) * k, (EYE.y - y - h) * k, near, far)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }

  const world = ([x, y, z]) => new Vector3(x - WIDTH / 2, HEIGHT / 2 - y, z)

  // Everything tips around the middle of the rack.
  const middle = world([PIVOT.x, PIVOT.y, PIVOT.z])
  const tipper = new Group()
  tipper.position.copy(middle)
  const room = new Group()
  room.position.copy(middle).negate()
  tipper.add(room)
  scene.add(tipper)

  const sun = new DirectionalLight('#fff', 2.4)
  sun.position.set(-520, 900, 900)
  sun.target.position.set(60, -40, -160)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 1.2
  Object.assign(sun.shadow.camera, { left: -720, right: 720, top: 720, bottom: -720, near: 100, far: 2600 })
  scene.add(sun, sun.target)

  const floor = new Mesh(new PlaneGeometry(4000, 2400).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.25 }))
  floor.position.copy(world([WIDTH / 2, RACK.bottom + 20, 0]))
  floor.receiveShadow = true
  room.add(floor)

  // ---- Materials and models ------------------------------------------------------------

  const material = (color, more) => new MeshStandardMaterial({ color, roughness: 0.45, ...more })
  const glow = (color) => new MeshBasicMaterial({ color, toneMapped: false })
  const M = {
    shell: material('#f3f4f1', { roughness: 0.4 }),
    teal: material('#2f5f6b', { roughness: 0.42 }), // network equipment
    slate: material('#1d2528', { roughness: 0.55 }),
    grey: material('#aeb8bb', { roughness: 0.42 }),
    graphite: material('#2f373b', { roughness: 0.5 }),
    frame: material('#3b454a', { roughness: 0.5 }),
    inside: material('#20272a', { roughness: 0.8 }),
    tray: material('#465157', { roughness: 0.5 }),
    steel: material('#c6cccd', { metalness: 0.7, roughness: 0.33 }),
    black: material('#0b0d0e', { roughness: 0.6 }),
    gold: material('#d9a93a', { metalness: 1, roughness: 0.3 }),
    clear: material('#e6eff2', { roughness: 0.1, transparent: true, opacity: 0.6 }),
    cap: material('#8d979a'),
    blue: material('#1f55d6', { roughness: 0.42 }),
    yellow: material('#efae08', { roughness: 0.42 }),
    power: material('#59666c', { roughness: 0.55 }),
    off: material('#8a9490'),
    up: glow('#12b84e'),
    down: glow('#f03a2e'),
  }

  function model(build) {
    const parts = new Map()
    build((mat, geometry, x = 0, y = 0, z = 0) => {
      const g = (geometry.index ? geometry.toNonIndexed() : geometry).translate(x, y, z)
      parts.set(mat, [...(parts.get(mat) ?? []), g])
    })
    return [...parts].map(([mat, list]) => [mat, mergeGeometries(list)])
  }
  function show(parts, parent) {
    for (const [mat, geometry] of parts) {
      const mesh = new Mesh(geometry, mat)
      mesh.castShadow = mesh.receiveShadow = !(mat instanceof MeshBasicMaterial)
      parent.add(mesh)
    }
  }
  const box = (w, h, d, r = 1.5) => new RoundedBoxGeometry(w, h, d, 2, r)

  // Equipment has its origin in the middle of its front. `from` turns a place measured
  // from the top left corner into that.
  const sizeOf = (kind) => ({ w: FACE.w, h: GEAR[kind].size * UNIT - 2 })
  const from = (kind, { x, y }) => [x - FACE.w / 2, sizeOf(kind).h / 2 - y]

  function jack(put, x, y, s = 1, z = 1) {
    put(M.steel, box(25 * s, 21 * s, 2, 0.8), x, y, z)
    put(M.black, new BoxGeometry(19 * s, 15 * s, 2), x, y, z + 0.4)
    for (let i = 0; i < 8; i++) put(M.gold, new BoxGeometry(0.9 * s, 4 * s, 0.5), x + (i * 1.8 - 6.3) * s, y + 5 * s, z + 1.5)
  }
  const CASE = { panel: M.graphite, switch: M.teal, router: M.teal, server: M.graphite, ups: M.graphite }
  const socketsOf = (kind, id) =>
    kind === 'panel' ? PCS.map((device) => ({ device, port: 'Fa0' }))
      : kind === 'switch' ? SWITCH_PORTS.map((port) => ({ device: id, port }))
      : KINDS[kind] ? KINDS[kind].ports.map((port) => ({ device: id, port })) : []

  const FRONT = Object.fromEntries(Object.keys(GEAR).map((kind) => [kind, model((put) => {
    const { w, h } = sizeOf(kind)
    const long = kind === 'panel' ? 70 : DEPTH - 12
    put(CASE[kind], box(w - 44, h, long, 2), 0, 0, -long / 2)
    put(CASE[kind], box(w, h, 5, 1.6), 0, 0, -2)
    for (const side of [-1, 1]) {
      for (const y of GEAR[kind].size === 1 ? [0] : [h / 2 - 20, 20 - h / 2]) {
        put(M.steel, new CylinderGeometry(4, 4, 2.4, 16).rotateX(Math.PI / 2), side * (w / 2 - 9), y, 1)
      }
    }
    for (const { device, port } of socketsOf(kind, '')) jack(put, ...from(kind, socketOf(kind, device, port)), JACK_SCALE[kind])
    if (kind === 'panel') {
      for (let i = PCS.length; i < 8; i++) {
        const [x, y] = from(kind, { x: socketOf(kind, 'PC1').x + i * 37, y: 28 })
        put(M.tray, box(25, 21, 2, 0.8), x, y, 1)
        put(M.cap, box(18, 14, 3, 1), x, y, 1.6)
      }
    }
    if (kind === 'switch') {
      // A dark plate behind each block of ports, and the status lights with their button
      for (const [a, b] of [['Fa0/1', 'Fa0/11'], ['Fa0/13', 'Fa0/23']]) {
        const [l, r] = [socketOf(kind, '', a).x, socketOf(kind, '', b).x]
        put(M.slate, box(r - l + 21, h - 3, 2, 1), (l + r) / 2 - w / 2, 0, -0.1)
      }
      put(M.slate, box(45, h - 3, 2, 1), 435 - w / 2, 0, -0.1)
      put(M.grey, new CylinderGeometry(3.4, 3.4, 3, 18).rotateX(Math.PI / 2), 121 - w / 2, h / 2 - 32, 1)
    }
    if (kind === 'router') {
      put(M.slate, box(w - 178, h - 5, 2, 1), 72, 0, -0.1)
      put(M.grey, box(66, 29, 3, 1), 414 - w / 2, 0, 1) // an empty slot for a module
      for (const side of [-1, 1]) put(M.steel, new CylinderGeometry(3, 3, 2, 16).rotateX(Math.PI / 2), 414 - w / 2 + side * 26, 0, 3)
    }
    if (kind === 'server') {
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 4; i++) {
          const [x, y] = [-w / 2 + 178 + i * 60, h / 2 - 25 - row * 40]
          put(M.tray, box(55, 33, 4, 1.4), x, y, 1)
          put(M.steel, box(30, 4, 3, 1), x + 4, y - 9, 3)
          put(M.up, new BoxGeometry(3.4, 3.4, 1), x - 20, y - 9, 3.2)
        }
      }
    }
    if (kind === 'ups') {
      put(M.black, box(120, 54, 3, 1.4), 0, 14, 1)
      for (let i = 0; i < 12; i++) {
        for (const side of [-1, 1]) put(M.black, new BoxGeometry(3, 74, 2), side * (92 + i * 9), 6, 1)
      }
    }
  })]))

  const REAR = Object.fromEntries(Object.keys(GEAR).map((kind) => [kind, model((put) => {
    const { w, h } = sizeOf(kind)
    if (kind === 'panel') { // only the bundle that leaves for the offices
      put(M.frame, box(w - 44, h - 14, 4, 1.4), 0, 0, -DEPTH + 74)
      return
    }
    put(kind === 'ups' ? M.graphite : M.grey, box(w - 40, h - 2, 5, 1.6), 0, 0, -6)
    if (needsPower(kind)) {
      const [x, y] = from(kind, inletOf(kind))
      put(M.black, box(34, 24, 5, 1.6), x, y, -4)
      for (const i of [-1, 0, 1]) put(M.steel, new BoxGeometry(2.4, 8, 3), x + i * 7, y + (i ? -2 : 3), -1.5)
      for (let i = 0; i < 18; i++) put(M.black, new BoxGeometry(4, h - 22, 2), 40 + i * 9, 0, -4)
    } else {
      for (let n = 1; n <= OUTLETS; n++) {
        const [x, y] = from(kind, outletOf(n))
        put(M.black, box(40, 30, 5, 1.6), x, y, -4)
        for (const i of [-1, 0, 1]) put(M.steel, new BoxGeometry(2.4, 8, 3), x + i * 8, y + (i ? -2 : 4), -1.5)
      }
    }
  })]))

  const plugModel = (mat) => model((put) => {
    put(M.clear, box(15, 12, 8, 1), 0, 0, 2)
    put(mat, box(17, 15, 13, 2.6), 0, 0, 11)
    put(mat, box(12, 11, 6, 1.6), 0, 0, 20)
  })
  const PLUG = { blue: plugModel(M.blue), yellow: plugModel(M.yellow) }
  const POWER_PLUG = model((put) => {
    put(M.power, box(28, 19, 14, 3), 0, 0, 6)
    put(M.power, box(15, 13, 12, 3), 0, 0, 18)
  })

  // ---- Print ------------------------------------------------------------------------------

  function sheet(w, h, run) {
    const paper = document.createElement('canvas')
    paper.width = w * DENSE
    paper.height = h * DENSE
    const g = paper.getContext('2d')
    g.scale(DENSE, DENSE)
    run((text, x, y, { size, weight = 700, color = INK, align = 'left' }) => {
      g.font = `${weight} ${size}px ${font}`
      g.textAlign = align
      g.fillStyle = color
      g.fillText(text, x, y)
    })
    const map = new CanvasTexture(paper)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8
    return new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true, toneMapped: false }))
  }
  function frontPrint({ id, kind }) {
    const { w, h } = sizeOf(kind)
    const color = '#fff'
    return sheet(w, h, (write) => {
      write(id, 40, kind === 'server' || kind === 'ups' ? 32 : kind === 'switch' ? 21 : 29, { size: 19, weight: 800, color })
      if (kind === 'server' || kind === 'ups') write(GEAR[kind].label === 'UPS' ? 'Battery backup' : 'Server, 2U', 40, 52, { size: 13.5, weight: 500, color: '#c9d0d2' })
      if (kind === 'panel') PCS.forEach((pc) => write(pc, socketOf(kind, pc).x, 13, { size: 11.5, color, align: 'center' }))
      if (kind === 'switch') {
        const small = { size: 8, color: '#dfe9eb' }
        for (const n of [1, 2, 13, 14]) {
          const { x, y } = socketOf(kind, '', `Fa0/${n}`)
          write(String(n), x - 12, y + 3, { ...small, align: 'right' })
        }
        write('Gigabit', 435, 19, { ...small, align: 'center' })
        ;['SYS', 'STAT', 'SPD'].forEach((text, i) => write(text, 40 + i * 24, 40, { ...small, size: 7 }))
        write('MODE', 121, 42, { ...small, size: 6.5, align: 'center' })
      }
      if (kind === 'router') KINDS.router.ports.forEach((p) => write(p, socketOf(kind, '', p).x + 17, 33, { size: 12, color }))
      if (kind === 'ups') {
        write('100%', w / 2, 58, { size: 27, weight: 800, color: '#7fe0a4', align: 'center' })
        write('Battery full', w / 2, 74, { size: 10.5, weight: 600, color: '#c9d0d2', align: 'center' })
      }
    })
  }
  function rearPrint({ id, kind }) {
    const { w, h } = sizeOf(kind)
    return sheet(w, h, (write) => {
      if (kind === 'ups') {
        write(id, 40, 34, { size: 19, weight: 800, color: '#fff' })
        for (let n = 1; n <= OUTLETS; n++) write(String(n), outletOf(n).x, 66, { size: 13, color: '#fff', align: 'center' })
      } else if (kind === 'panel') write(`${id}, to the offices`, w / 2, 29, { size: 15, color: '#c9d0d2', align: 'center' })
      else write(id, 100, h / 2 + 7, { size: 19, weight: 800 })
    })
  }

  // ---- The rack itself --------------------------------------------------------------------

  const turner = new Group() // turns around its own middle
  turner.position.copy(middle)
  room.add(turner)
  const tall = RACK.bottom - RACK.top
  show(model((put) => {
    const w = RACK.w
    for (const side of [-1, 1]) {
      put(M.frame, box(6, tall + 24, DEPTH + 6, 2), side * (w / 2 + 3), 0, 0)
      for (const end of [-1, 1]) {
        const x = side * (w / 2 - 9)
        const z = end * (DEPTH / 2 - 7)
        put(M.steel, new BoxGeometry(18, tall, 4), x, 0, z)
        for (let i = 0; i < UNITS * 2; i++) put(M.black, new BoxGeometry(7, 7, 5), x, tall / 2 - 12 - i * (UNIT / 2), z)
        put(M.black, new CylinderGeometry(9, 9, 10, 18).rotateZ(Math.PI / 2), side * (w / 2 - 22), -tall / 2 - 13, end * (DEPTH / 2 - 26))
      }
    }
    put(M.frame, box(w + 12, 12, DEPTH + 6, 2.4), 0, tall / 2 + 6, 0)
    put(M.frame, box(w + 12, 10, DEPTH + 6, 2.4), 0, -tall / 2 - 5, 0)
    for (let i = 0; i < 9; i++) put(M.black, new BoxGeometry(w - 120, 1, 9), 0, tall / 2 + 12, -120 + i * 30)
    put(M.inside, new BoxGeometry(w, tall, 2), 0, 0, 0) // so nobody looks right through
  }), turner)
  const numbers = () => sheet(30, tall, (write) => {
    for (let u = 1; u <= UNITS; u++) write(String(u), 15, tall - (u - 0.5) * UNIT + 5, { size: 15, weight: 750, color: '#fff', align: 'center' })
  })
  for (const back of [false, true]) {
    const side = new Group()
    side.rotation.y = back ? Math.PI : 0
    const n = numbers()
    n.position.set(-RACK.w / 2 + 36, 0, DEPTH / 2 - 14)
    side.add(n)
    turner.add(side)
  }
  // What lies at the front and at the back, in the coordinates of the drawing.
  const inFront = new Group()
  const behind = new Group()
  behind.rotation.y = Math.PI
  turner.add(inFront, behind)
  const local = (p) => world(p).sub(middle)

  // The shelves for what is not mounted yet
  let shelves = null
  function buildShelves(rack) {
    shelves = new Group()
    const all = rack.items.map((i) => faceOf(rack, { ...i, u: null }))
    const deep = DEPTH * SMALL
    const topY = Math.min(...all.map((f) => f.y)) - 14
    const bottomY = RACK.bottom + 18
    show(model((put) => {
      for (const f of all) {
        const p = world([f.x + f.w / 2, f.y + f.h + 3.5, -deep / 2])
        put(M.shell, box(TRAY.w + 26, 5, deep + 8, 1.6), p.x, p.y, p.z)
      }
      for (const x of [TRAY.x - 11, TRAY.x + TRAY.w + 11]) {
        for (const z of [0, -deep]) {
          const p = world([x, (topY + bottomY) / 2, z])
          put(M.steel, new CylinderGeometry(3.4, 3.4, bottomY - topY, 14), p.x, p.y, p.z)
        }
      }
    }), shelves)
    room.add(shelves)
  }

  // ---- Keeping the scene equal to the rack ------------------------------------------------

  const gear = new Map() // id → { group, lamp, leds, spot, slide }
  let cords = new Group()
  let rearCords = new Group()
  let cordKey = ''
  let first = true

  function addGear(item) {
    const { id, kind } = item
    const group = new Group()
    show(FRONT[kind], group)
    const print = frontPrint(item)
    print.position.z = 4.4
    if (kind !== 'server' && kind !== 'ups') print.position.z = 1.2
    group.add(print)
    const rear = new Group()
    rear.rotation.y = Math.PI
    rear.position.z = -DEPTH / 2
    const back = new Group()
    back.position.z = DEPTH / 2
    show(REAR[kind], back)
    const backPrint = rearPrint(item)
    backPrint.position.z = kind === 'panel' ? -DEPTH + 77 : -2.6
    back.add(backPrint)
    rear.add(back)
    group.add(rear)
    let lamp = null
    if (needsPower(kind) || kind === 'ups') {
      lamp = new Mesh(new CylinderGeometry(4, 4, 3, 18).rotateX(Math.PI / 2), M.off)
      lamp.position.set(...from(kind, { x: 27, y: kind === 'server' || kind === 'ups' ? 26 : kind === 'switch' ? 15 : 23 }), 1.5)
      group.add(lamp)
    }
    const leds = socketsOf(kind, id).map((end) => {
      const { x, y } = socketOf(kind, end.device, end.port)
      // On a switch the lights of both rows are between them, side by side.
      const uplink = end.port.startsWith('Gi')
      const isTop = y < 20
      const led = new Mesh(kind === 'switch' ? new BoxGeometry(6, 3.4, 1.4) : new BoxGeometry(9, 3.6, 1.4), M.off)
      led.position.set(...from(kind, kind === 'switch' ? { x: uplink ? x : isTop ? x - 4.5 : x + 4.5, y: 22.5 } : { x, y: y - 15 }), 1)
      if (kind !== 'panel') group.add(led)
      return [end, led]
    })
    return { group, lamp, leds, key: null, slide: 0 }
  }

  function putGear(g, item, rack, hand) {
    const inHand = hand?.id === item.id
    const face = inHand ? { ...hand, scale: 1 } : faceOf(rack, item)
    const isIn = !inHand && item.u !== null
    const key = `${isIn}${item.u}`
    if (isIn && g.key !== key && !first && !still()) g.slide = performance.now()
    if (!isIn) g.slide = 0
    g.key = key
    const parent = isIn ? inFront : room
    if (g.group.parent !== parent) parent.add(g.group)
    const spot = [face.x + face.w / 2, face.y + face.h / 2, inHand ? 60 : 0]
    g.group.position.copy(isIn ? local(spot) : world(spot))
    g.home = g.group.position.z
    g.group.scale.setScalar(face.scale)
  }

  // `ends`: the equipment at both ends, for the size of the plugs
  function addCord(points, mat, plug, parent, ends) {
    const curve = new CatmullRomCurve3(points.map(local), false, 'centripetal')
    const tube = new Mesh(new TubeGeometry(curve, 120, ends ? PATCH : CORD, 10), mat)
    tube.castShadow = tube.receiveShadow = true
    parent.add(tube)
    for (const [i, end] of [points[0], points.at(-1)].entries()) {
      const p = new Group()
      show(plug, p)
      p.scale.setScalar(JACK_SCALE[ends?.[i]] ?? 1)
      p.position.copy(local(end))
      parent.add(p)
    }
  }
  function clearCords() {
    for (const group of [cords, rearCords]) {
      group.traverse((o) => { if (o.geometry instanceof TubeGeometry) o.geometry.dispose() })
      group.removeFromParent()
    }
    cords = new Group()
    rearCords = new Group()
    inFront.add(cords)
    behind.add(rearCords)
  }

  const kindAt = (rack, end) => itemOf(rack, homeOf(end.device)).kind
  const isOffice = (cable) => [cable.a, cable.b].some((e) => homeOf(e.device) === 'Panel1')

  // hand: { id, x, y, w, h } equipment that is being carried, or
  //       { from, outlet, inlet, x, y } a cord with one loose end
  function update({ rack, hand, view }) {
    if (!shelves) buildShelves(rack)
    for (const item of rack.items) {
      let g = gear.get(item.id)
      if (!g) gear.set(item.id, (g = addGear(item)))
      putGear(g, item, rack, hand)
      if (g.lamp) g.lamp.material = isPowered(rack, item.id) ? M.up : M.off
      for (const [end, led] of g.leds) {
        const cable = cableAt(rack.net, end.device, end.port)
        led.material = cable && isLive(rack, cable) ? M.up : M.off
      }
    }

    // The carried piece still holds its cords, so they are not drawn until it is dropped.
    const carried = hand?.id
    const key = JSON.stringify([rack.net.cables, rack.cords, rack.items.map((i) => i.u), carried, hand && !carried ? [hand.x, hand.y] : 0])
    if (key !== cordKey) {
      cordKey = key
      clearCords()
      for (const c of rack.net.cables) {
        if (carried && [c.a, c.b].some((e) => homeOf(e.device) === carried)) continue
        const color = isOffice(c) ? 'blue' : 'yellow'
        addCord(cableRun(rack, c), M[color], PLUG[color], cords, [kindAt(rack, c.a), kindAt(rack, c.b)])
      }
      for (const c of rack.cords) {
        if (carried === c.device || carried === 'UPS1') continue
        addCord(powerRun(rack, c), M.power, POWER_PLUG, rearCords)
      }
      if (hand && !carried) {
        if (hand.from) {
          const color = homeOf(hand.from.device) === 'Panel1' ? 'blue' : 'yellow'
          addCord(cordPoints(portAt(rack, hand.from), hand, 0, true), M[color], PLUG[color], cords, [kindAt(rack, hand.from), 'switch'])
        } else {
          const start = hand.inlet ? inletAt(rack, hand.inlet) : outletAt(rack, hand.outlet)
          addCord(cordPoints(start, hand, 0, true), M.power, POWER_PLUG, rearCords)
        }
      }
    }

    turner.rotation.y = view.yaw
    tipper.rotation.x = view.pitch
    look(view)
    first = false
    invalidate()
  }

  // ---- Drawing, only when something changed ------------------------------------------------

  let frame = 0

  function draw(now) {
    frame = 0
    let moving = false
    for (const g of gear.values()) {
      if (!g.slide) continue
      const t = MathUtils.clamp((now - g.slide) / SLIDE_MS, 0, 1)
      g.group.position.z = g.home + 150 * (1 - ease(t))
      if (t === 1) g.slide = 0
      moving = true
    }
    renderer.render(scene, camera)
    if (moving) invalidate()
  }
  function invalidate() {
    frame ||= requestAnimationFrame(draw)
  }

  return {
    update,
    resize() {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!w || !h) return
      renderer.setPixelRatio(2) // also on ordinary screens: it makes the small print sharp
      renderer.setSize(w, h, false)
      cancelAnimationFrame(frame)
      draw(performance.now()) // at once: a resized canvas is empty
    },
    dispose() {
      cancelAnimationFrame(frame)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
      })
      Object.values(M).forEach((m) => m.dispose())
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
