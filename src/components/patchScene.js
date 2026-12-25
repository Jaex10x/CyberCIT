import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera,
  Plane, PlaneGeometry, PMREMGenerator, Raycaster, Scene, ShadowMaterial, SRGBColorSpace,
  TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// The network switch on the home page: one port per topic, in groups of three.
// The canvas always has the shape of ASPECT, and cable n leaves its bottom edge in
// the middle of column n, so the topic names below can be a plain CSS grid.

export const ASPECT = 1440 / 530
const CABLES = { blue: '#1f55d6', orange: '#e2481c', green: '#17894c', yellow: '#efae08' }
const CENTER = 0.2 // height of the switch
const FRONT = 2.2 // its front face
const portX = (i) => -7.05 + i * 1.62 + Math.floor(i / 3) * 0.42

const material = (color, more) => new MeshStandardMaterial({ color, roughness: 0.45, ...more })

// cables: [{ color }] → { empty(), play(), dispose() }
export function createPatchScene(canvas, cables, { font, logo }) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    failIfMajorPerformanceCaveat: true, // without a graphics card the picture is better
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.92

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.5

  const camera = new PerspectiveCamera(12.7, ASPECT, 1, 200)
  camera.position.set(0, 7.4, 62)
  camera.lookAt(0, -2.05, 0)
  camera.updateMatrixWorld()

  const sun = new DirectionalLight('#fff', 2.3)
  sun.position.set(-9, 30, 20)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 16, bottom: -16, far: 80 })
  scene.add(sun)

  const add = (geometry, mat, x, y, z, parent = scene) => {
    const mesh = new Mesh(geometry, mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  const wall = add(new PlaneGeometry(140, 80), new ShadowMaterial({ opacity: 0.26 }), 0, 0, -0.6)
  wall.castShadow = false

  // The case, its mounting ears and vents
  const shell = material('#f1f2ef', { roughness: 0.42 })
  add(new RoundedBoxGeometry(29, 3.5, 2.8, 5, 0.2), shell, 0, CENTER, FRONT - 1.4)
  for (let i = 0; i < 34; i++) {
    add(new BoxGeometry(0.42, 0.02, 1.5), material('#9ea6a8'), -13 + i * 0.79, CENTER + 1.75, FRONT - 1.3)
  }
  for (const side of [-1, 1]) {
    add(new RoundedBoxGeometry(1.5, 3.5, 0.24, 3, 0.1), shell, side * 15.1, CENTER, FRONT - 0.35)
    for (const y of [-1, 1]) {
      const screw = new CylinderGeometry(0.24, 0.24, 0.12, 24).rotateX(Math.PI / 2)
      add(screw, material('#8b9296', { metalness: 0.9, roughness: 0.3 }), side * 15.25, CENTER + y, FRONT - 0.18)
    }
  }

  // What is printed on the front
  const PX = 80
  const print = document.createElement('canvas')
  print.width = 29 * PX
  print.height = 3.5 * PX
  const g = print.getContext('2d')
  g.fillStyle = '#23292c'
  g.font = `900 66px ${font}`
  g.letterSpacing = '-0.5px'
  g.fillText('Cyber', 2.2 * PX, 1.97 * PX)
  const cyberWidth = g.measureText('Cyber').width
  g.fillStyle = '#c8102e'
  g.fillText('CIT', 2.2 * PX + cyberWidth, 1.97 * PX)
  g.fillStyle = '#23292c'
  g.letterSpacing = '0px'
  g.drawImage(logo, 0.85 * PX, 1.04 * PX, 1.2 * PX, 1.43 * PX)
  g.font = `700 32px ${font}`
  g.textAlign = 'center'
  cables.forEach((_, i) => g.fillText(i + 1, (portX(i) + 14.32) * PX, 60))
  const texture = new CanvasTexture(print)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  const printed = material('#fff', { map: texture, transparent: true, roughness: 0.9, envMapIntensity: 0.2 })
  add(new PlaneGeometry(29, 3.5), printed, 0, CENTER, FRONT + 0.012).castShadow = false

  const ray = new Raycaster()
  const bottomOf = (column, z) => {
    ray.setFromCamera(new Vector2(((column + 0.5) / cables.length) * 2 - 1, -1), camera)
    return ray.ray.intersectPlane(new Plane(new Vector3(0, 0, 1), -z), new Vector3())
  }

  const off = material('#9aa3a0')
  const lit = new MeshBasicMaterial({ color: '#12b84e', toneMapped: false })
  const steel = material('#c9cecf', { metalness: 0.7, roughness: 0.35 })
  const hole = material('#0b0d0e', { roughness: 0.9 })
  const clear = material('#e9f1f3', { roughness: 0.12, transparent: true, opacity: 0.62 })
  const y = CENTER - 0.22

  const plugs = cables.map(({ color }, i) => {
    const x = portX(i)
    add(new RoundedBoxGeometry(1.42, 1.62, 0.1, 3, 0.1), steel, x, y, FRONT)
    add(new BoxGeometry(1.14, 1.2, 0.1), hole, x, y, FRONT + 0.03)
    const led = add(new RoundedBoxGeometry(0.32, 0.17, 0.08, 2, 0.05), off, x + 0.42, CENTER + 1.12, FRONT)

    const plug = new Group()
    scene.add(plug)
    const rubber = material(CABLES[color], { roughness: 0.42 })
    add(new RoundedBoxGeometry(1, 1, 0.9, 3, 0.07), clear, x, y, FRONT + 0.35, plug)
    add(new RoundedBoxGeometry(1.04, 1.06, 1.05, 4, 0.17), rubber, x, y, FRONT + 1.15, plug)
    for (let k = 0; k < 3; k++) {
      add(new RoundedBoxGeometry(0.88 - 0.07 * k, 0.9 - 0.07 * k, 0.13, 3, 0.06), rubber, x, y, FRONT + 1.82 + k * 0.2, plug)
    }
    const z = FRONT + 2.1
    const end = bottomOf(i, FRONT + 1.6)
    const dx = end.x - x
    const path = new CatmullRomCurve3([
      new Vector3(x, y, z - 0.2),
      new Vector3(x, y - 0.04, z + 0.55),
      new Vector3(x + dx * 0.04, y - 0.8, z + 1.2),
      new Vector3(x + dx * 0.24, y - 1.8, z + 1.15),
      new Vector3(x + dx * 0.72, y - 3.3, z + 0.55),
      new Vector3(x + dx * 0.97, end.y + 1.5, z),
      new Vector3(end.x, end.y, FRONT + 1.6),
      new Vector3(end.x, end.y - 2, FRONT + 1.6),
    ], false, 'centripetal')
    add(new TubeGeometry(path, 90, 0.27, 16), rubber, 0, 0, 0, plug)
    return { plug, led }
  })

  let frame = 0
  let time = Infinity // seconds since the first plug moved; Infinity when all are in
  const draw = () => {
    plugs.forEach(({ plug, led }, i) => {
      const t = Math.min(1, Math.max(0, (time - i * 0.13) / 0.5))
      plug.position.z = 5 * (1 - t) ** 4
      plug.visible = t > 0
      led.material = t === 1 ? lit : off
    })
    renderer.render(scene, camera)
  }

  const resize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(canvas.clientWidth, canvas.clientWidth / ASPECT, false)
    draw()
  }
  const watcher = new ResizeObserver(resize)
  resize()
  watcher.observe(canvas)

  return {
    empty() {
      time = -1
      draw()
    },
    // Plugs the cables in one after another, then calls `onEnd`.
    play(onEnd) {
      const start = performance.now()
      const length = (plugs.length - 1) * 0.13 + 0.5
      const step = () => {
        time = (performance.now() - start) / 1000
        if (time >= length) time = Infinity
        draw()
        if (time < Infinity) frame = requestAnimationFrame(step)
        else onEnd?.()
      }
      step()
    },
    dispose() {
      cancelAnimationFrame(frame)
      watcher.disconnect()
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
      texture.dispose()
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
