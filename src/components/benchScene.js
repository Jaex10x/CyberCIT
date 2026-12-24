import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, OrthographicCamera, PCFShadowMap, PlaneGeometry,
  PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { KINDS, cableAt, deviceOf, isLinkUp } from '../lib/net/sim.js'
import {
  CABLE, COS, MONITOR, SIN, SIZE, YAW, cableEnd, cablePoints, heldEnd, portSpot, standsAt,
} from './benchSpace.js'

// Draws the network bench in 3D. BenchCanvas.jsx lies on top of it and takes the clicks.

const COLORS = { straight: '#1f55d6', crossover: '#e2481c' }
const INK = '#23292c'
const DENSE = 5 // pixels per unit of what is printed on a device
const CABLE_MS = 380 // a packet's time in one cable
const DROP_MS = 260

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function createBenchScene(canvas, { width, height, font, mono }) {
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
  scene.environmentIntensity = 0.55

  const middle = new Vector3(width / 2, 0, height / 2 / SIN)
  const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 1, 6000)
  camera.position.copy(middle).add(new Vector3(0, SIN, COS).multiplyScalar(3000))
  camera.lookAt(middle)

  const sun = new DirectionalLight('#fff', 2.5)
  sun.target.position.copy(middle)
  sun.position.copy(middle).add(new Vector3(-520, 1150, 560))
  sun.castShadow = true
  sun.shadow.mapSize.set(3072, 3072)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.9
  const reach = Math.hypot(width / 2, height / 2 / SIN) + 80
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 3200 })
  scene.add(sun, sun.target)

  const table = new Mesh(new PlaneGeometry(width * 3, height * 8).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.27 }))
  table.position.copy(middle)
  table.receiveShadow = true
  scene.add(table)

  // ---- Materials and models ------------------------------------------------------------

  const material = (color, more) => new MeshStandardMaterial({ color, roughness: 0.45, ...more })
  const glow = (color) => new MeshBasicMaterial({ color, toneMapped: false })
  const M = {
    shell: material('#f3f4f1', { roughness: 0.4 }),
    grey: material('#aeb8bb', { roughness: 0.42 }),
    graphite: material('#2f373b', { roughness: 0.5 }),
    tray: material('#465157', { roughness: 0.5 }),
    steel: material('#c6cccd', { metalness: 0.7, roughness: 0.33 }),
    black: material('#0b0d0e', { roughness: 0.6 }),
    vent: material('#8d979a'),
    gold: material('#d9a93a', { metalness: 1, roughness: 0.3 }),
    clear: material('#e6eff2', { roughness: 0.1, transparent: true, opacity: 0.6 }),
    straight: material(COLORS.straight, { roughness: 0.42 }),
    crossover: material(COLORS.crossover, { roughness: 0.42 }),
    off: material('#8a9490'),
    up: glow('#12b84e'),
    down: glow('#f03a2e'),
    chosen: glow('#1f55d6'),
    packet: material('#efae08', { roughness: 0.35, emissive: '#efae08', emissiveIntensity: 0.35 }),
  }

  // A model is one mesh per material: far fewer things to draw than one mesh per part.
  function model(build) {
    const parts = new Map()
    build((mat, geometry, x = 0, y = 0, z = 0) => {
      const g = (geometry.index ? geometry.toNonIndexed() : geometry).translate(x, y, z)
      parts.set(mat, [...(parts.get(mat) ?? []), g])
    })
    return [...parts].map(([mat, list]) => [mat, mergeGeometries(list)])
  }
  function place(parts, parent) {
    for (const [mat, geometry] of parts) {
      const mesh = new Mesh(geometry, mat)
      mesh.castShadow = !(mat instanceof MeshBasicMaterial)
      mesh.receiveShadow = true
      parent.add(mesh)
    }
  }
  const box = (w, h, d, r = 2) => new RoundedBoxGeometry(w, h, d, 3, r)

  function ports(put, kind) {
    for (const port of KINDS[kind].ports) {
      const [x, y, z] = portSpot(kind, port)
      put(M.steel, box(21, 18.5, 1.6, 0.7), x, y, z)
      put(M.black, new BoxGeometry(16.5, 13.5, 1.6), x, y, z + 0.3)
      for (let i = 0; i < 8; i++) put(M.gold, new BoxGeometry(0.8, 3.6, 0.4), x - 5.6 + i * 1.6, y + 4.6, z + 1.2)
    }
  }
  const ledSpot = (kind, port) => {
    const [x, y, z] = portSpot(kind, port)
    return kind === 'pc' || kind === 'server' ? [x + 18, y, z + 0.6] : [x, y + 14.6, z + 0.6]
  }

  const MODELS = {
    pc: model((put) => {
      const { w, h, d } = SIZE.pc
      put(M.shell, box(w, h, d, 3), 0, h / 2)
      put(M.black, box(27, 3, 1.4, 0.6), -33, 14, d / 2)
      put(M.steel, new CylinderGeometry(3, 3, 1.6, 20).rotateX(Math.PI / 2), 42, 11, d / 2)
      put(M.steel, box(13, 16, 6, 2), 0, h + 6, MONITOR.z - 6)
      put(M.steel, box(46, 2.4, 30, 1), 0, h + 1, MONITOR.z)
      const m = MONITOR
      put(M.shell, box(m.w, m.h, m.d, 3), 0, m.up + m.h / 2, m.z)
      put(M.shell, box(m.w * 0.66, m.h * 0.66, 9, 4), 0, m.up + m.h / 2, m.z - 6)
      put(M.black, box(m.w - 7, m.h - 8, 1.6, 0.7), 0, m.up + m.h / 2 + 0.5, m.z + m.d / 2 - 0.3)
      ports(put, 'pc')
    }),
    server: model((put) => {
      const { w, h, d } = SIZE.server
      put(M.graphite, box(w, h, d, 3), 0, h / 2)
      put(M.black, box(w - 10, 33, 1.6, 0.7), 0, h - 21, d / 2)
      for (let i = 0; i < 3; i++) {
        put(M.tray, box(w - 12, 9.5, 2.4, 1), 0, 58 - i * 12, d / 2)
        put(M.steel, box(18, 3, 2, 0.8), -25, 58 - i * 12, d / 2 + 1.6)
        put(M.up, new BoxGeometry(2.6, 2.6, 1), 32, 58 - i * 12, d / 2 + 1.4)
      }
      for (let i = 0; i < 9; i++) put(M.black, new BoxGeometry(1.4, 60, 1), -w / 2 - 0.1, 52, -24 + i * 6)
      for (let i = 0; i < 7; i++) put(M.black, new BoxGeometry(w - 26, 0.8, 2), 0, h, -21 + i * 7)
      ports(put, 'server')
    }),
    switch: model((put) => {
      const { w, h, d } = SIZE.switch
      put(M.shell, box(w, h, d, 3.4), 0, h / 2)
      for (let i = 0; i < 7; i++) put(M.vent, new BoxGeometry(1, 14, 3), -w / 2, h / 2, -21 + i * 7)
      ports(put, 'switch')
    }),
    router: model((put) => {
      const { w, h, d } = SIZE.router
      put(M.grey, box(w, h, d, 3.4), 0, h / 2)
      for (let i = 0; i < 7; i++) put(M.black, new BoxGeometry(1, 16, 3), -w / 2, h / 2, -21 + i * 7)
      for (const side of [-1, 1]) {
        put(M.graphite, new CylinderGeometry(4.4, 4.4, 9, 20), side * (w / 2 - 17), h + 3, -d / 2 + 9)
        put(M.graphite, new CapsuleGeometry(3, 46, 6, 16), side * (w / 2 - 17), h + 31, -d / 2 + 9)
      }
      ports(put, 'router')
    }),
  }
  const PLUG = Object.fromEntries(['straight', 'crossover'].map((kind) => [kind, model((put) => {
    put(M.clear, box(13, 11, 9, 1), 0, 0, 1)
    put(M[kind], box(14.5, 13, 11, 2.6), 0, 0, 9)
    put(M[kind], box(11.5, 11, 3, 1.4), 0, 0, 16)
    put(M[kind], box(10, 9.6, 3, 1.4), 0, 0, 19.6)
  })]))
  const LED = new BoxGeometry(5.4, 3, 1.2)
  const PACKET = box(17, 11, 13, 2)

  // ---- What is printed on a device ------------------------------------------------------

  function sheet(w, h) {
    const paper = document.createElement('canvas')
    paper.width = w * DENSE
    paper.height = h * DENSE
    const map = new CanvasTexture(paper)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8
    const mat = new MeshBasicMaterial({ map, transparent: true, toneMapped: false })
    const mesh = new Mesh(new PlaneGeometry(w, h), mat)
    const g = paper.getContext('2d')
    return {
      mesh,
      draw(run) {
        g.setTransform(DENSE, 0, 0, DENSE, 0, 0)
        g.clearRect(0, 0, w, h)
        run(g)
        map.needsUpdate = true
        invalidate()
      },
      dispose() {
        mesh.geometry.dispose()
        map.dispose()
        mat.dispose()
      },
    }
  }
  // Text that never gets wider than `most`.
  function write(g, text, x, y, { size, weight = 600, family = font, color = INK, align = 'center', most }) {
    g.font = `${weight} ${size}px ${family}`
    g.textAlign = align
    g.fillStyle = color
    g.fillText(text, x, y, most)
  }

  function label(device) {
    const { kind } = device
    if (kind === 'pc' || kind === 'server') {
      const [w, h] = kind === 'pc' ? [MONITOR.w - 8, MONITOR.h - 9] : [SIZE.server.w - 11, 32]
      const s = sheet(w, h)
      if (kind === 'pc') s.mesh.position.set(0, MONITOR.up + MONITOR.h / 2 + 0.5, MONITOR.z + MONITOR.d / 2 + 0.7)
      else s.mesh.position.set(0, SIZE.server.h - 21, SIZE.server.d / 2 + 1)
      return {
        ...s,
        text: ({ name, ports: { Fa0 } }) => `${name}\n${Fa0.ip}`,
        print: ({ name, ports: { Fa0 } }) => s.draw((g) => {
          const [top, below, big] = kind === 'pc' ? [28, 46, 18] : [14, 27, 14.5]
          write(g, name, w / 2, top, { size: big, weight: 750, color: '#fff', most: w - 6 })
          write(g, Fa0.ip || 'no address', w / 2, below, {
            size: kind === 'pc' ? 13.5 : 11.5, weight: 500, family: Fa0.ip ? mono : font, color: Fa0.ip ? '#a9e6bf' : '#c4ccce', most: w - 6,
          })
        }),
      }
    }
    // On top of the case. The camera squeezes that side, so the print is stretched.
    const { w, h, d } = SIZE[kind]
    const s = sheet(w - 16, 30)
    s.mesh.scale.y = COS / SIN
    s.mesh.rotation.x = -Math.PI / 2
    s.mesh.position.set(0, h + 0.4, kind === 'router' ? 6 : 0)
    if (kind === 'router') s.mesh.scale.y = (d - 26) / 30
    return {
      ...s,
      text: ({ name }) => name,
      print: ({ name }) => s.draw((g) => {
        write(g, name, 8, 22, { size: 19, weight: 800, align: 'left', most: w - 90 })
        write(g, KINDS[kind].label, w - 24, 21, { size: 13, weight: 500, align: 'right', color: '#4c565a' })
      }),
    }
  }
  function portNames(parent) {
    const { w, d } = SIZE.router
    const s = sheet(w, 12)
    s.mesh.position.set(0, 28, d / 2 + 0.5)
    s.draw((g) => {
      for (const port of KINDS.router.ports) {
        write(g, port, w / 2 + portSpot('router', port)[0] + 6, 9.6, { size: 10.5, weight: 700, align: 'left' })
      }
    })
    parent.add(s.mesh)
    return s
  }

  // ---- Keeping the scene equal to the network ---------------------------------------------

  const devices = new Map() // id → { group, seen, label, leds, ring, sheets, drop }
  const cables = new Map() // id → { key, points, tube, plugs }
  let first = true

  function addDevice(device) {
    const { kind } = device
    const group = new Group()
    group.rotation.y = YAW
    place(MODELS[kind], group)
    const print = label(device)
    group.add(print.mesh)
    const sheets = [print]
    if (kind === 'router') sheets.push(portNames(group))
    const leds = KINDS[kind].ports.map((port) => {
      const led = new Mesh(LED, M.off)
      led.position.set(...ledSpot(kind, port))
      if (kind === 'router') led.position.x -= 5
      group.add(led)
      return [port, led]
    })
    const { w, d } = SIZE[kind]
    const ring = new Mesh(box(w + 22, 1.6, d + 22, 0.7), M.chosen)
    ring.position.y = 0.8
    ring.receiveShadow = true
    ring.visible = false
    group.add(ring)
    scene.add(group)
    return { group, print, sheets, leds, ring, text: null, drop: first || still() ? 0 : performance.now() }
  }

  function plugAt(kind, end) {
    const group = new Group()
    place(PLUG[kind], group)
    group.rotation.y = YAW
    group.position.set(...end)
    return group
  }
  function addCable({ kind, ends, points, chosen }) {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'centripetal')
    const tube = new Mesh(new TubeGeometry(curve, 110, chosen ? CABLE + 1.8 : CABLE, 14), M[kind])
    tube.castShadow = tube.receiveShadow = true
    const group = new Group()
    group.add(tube, ...ends.map((end) => plugAt(kind, end)))
    scene.add(group)
    return { group, curve, tube }
  }
  function dropCable(c) {
    scene.remove(c.group)
    c.tube.geometry.dispose()
  }

  let loose = null
  function update({ net, selected, held }) {
    for (const device of net.devices) {
      let d = devices.get(device.id)
      if (!d) devices.set(device.id, (d = addDevice(device)))
      const [x, , z] = standsAt(device)
      d.group.position.x = x
      d.group.position.z = z
      const text = d.print.text(device)
      if (d.text !== text) {
        d.text = text
        d.print.print(device)
      }
      d.ring.visible = selected?.type === 'device' && selected.id === device.id
      for (const [port, led] of d.leds) {
        const cable = cableAt(net, device.id, port)
        led.material = !cable ? M.off : isLinkUp(net, cable) ? M.up : M.down
      }
    }
    for (const [id, d] of devices) {
      if (deviceOf(net, id)) continue
      scene.remove(d.group)
      d.ring.geometry.dispose()
      d.sheets.forEach((s) => s.dispose())
      devices.delete(id)
    }

    for (const c of net.cables) {
      const [a, b] = [c.a, c.b].map((end) => deviceOf(net, end.device))
      const chosen = selected?.type === 'cable' && selected.id === c.id
      const key = [c.kind, c.a.port, c.b.port, a.x, a.y, b.x, b.y, chosen].join()
      const old = cables.get(c.id)
      if (old?.key === key) continue
      if (old) dropCable(old)
      const ends = [cableEnd(a, c.a.port), cableEnd(b, c.b.port)]
      cables.set(c.id, { key, ...addCable({ kind: c.kind, ends, chosen, points: cablePoints(...ends, a, b) }) })
    }
    for (const [id, c] of cables) {
      if (net.cables.some((x) => x.id === id)) continue
      dropCable(c)
      cables.delete(id)
    }

    if (loose) dropCable(loose)
    loose = null
    if (held) {
      const ends = [cableEnd(deviceOf(net, held.from.device), held.from.port), heldEnd(held)]
      loose = addCable({ kind: held.kind, ends, points: cablePoints(...ends) })
    }
    first = false
    invalidate()
  }

  // ---- Drawing, only when something changed ------------------------------------------------

  let frame = 0
  let ping = null // { cables, start }
  const packet = new Mesh(PACKET, M.packet)
  packet.castShadow = true
  packet.visible = false
  scene.add(packet)

  function draw(now) {
    frame = 0
    let moving = false
    for (const d of devices.values()) {
      if (!d.drop) continue
      const t = Math.min(1, Math.max(0, (now - d.drop) / DROP_MS))
      d.group.position.y = 60 * (1 - t) ** 3
      if (t === 1) d.drop = 0
      moving = true
    }
    if (ping) {
      ping.start ??= now
      const at = Math.max(0, now - ping.start) / CABLE_MS
      const leg = ping.cables[Math.floor(at)]
      const cable = leg && cables.get(leg.id)
      packet.visible = Boolean(cable)
      if (cable) {
        const t = leg.reverse ? 1 - (at % 1) : at % 1
        const [p, way] = [cable.curve.getPointAt(t), cable.curve.getTangentAt(t)]
        packet.position.set(p.x, p.y + 7, p.z)
        packet.rotation.y = -Math.atan2(way.z, way.x)
        moving = true
      } else ping = null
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
    send(cableList) {
      if (still()) return
      ping = { cables: cableList }
      invalidate()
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
