import {
  BoxGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DirectionalLight, Group, MathUtils, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// One port of the switch, close up, for the sign up and log in pages. Its label shows
// the visitor's name. The cable comes closer with every field, and plugs in at the end.

const PX = 110 // pixels per unit of what is printed on the case
const WIDE = 1.088 // a narrower canvas keeps this width in view
const LIGHTS = { off: null, green: '#12b84e', red: '#f03a2e' }

// `band` is the framing for a low, wide picture above the form.
export function createPlugScene(canvas, { font, logo, band = false, still = false }) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    failIfMajorPerformanceCaveat: !still, // without a graphics card the picture is better
    preserveDrawingBuffer: still,
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.95

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55

  const fov = band ? 17 : 21
  const camera = new PerspectiveCamera(fov, 1, 1, 200)
  camera.position.set(-13, 6.5, 30)
  camera.lookAt(band ? 0.2 : -0.2, band ? -0.4 : -0.9, 0.8)

  const sun = new DirectionalLight('#fff', 2.5)
  sun.position.set(-9, 17, 15)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 6
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, far: 60 })
  scene.add(sun)

  const material = (color, more) => new MeshStandardMaterial({ color, roughness: 0.45, ...more })
  const add = (geometry, mat, x, y, z, parent = scene) => {
    const mesh = new Mesh(geometry, mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  // A transparent sheet to print on: { draw(run) }
  const sheet = (width, height, x, y, z) => {
    const paper = document.createElement('canvas')
    paper.width = width * PX
    paper.height = height * PX
    const g = paper.getContext('2d')
    g.scale(PX, PX)
    const map = new CanvasTexture(paper)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8
    const mat = material('#fff', { map, transparent: true, roughness: 0.9, envMapIntensity: 0.2 })
    add(new PlaneGeometry(width, height), mat, x, y, z).castShadow = false
    return {
      draw(run) {
        g.clearRect(0, 0, width, height)
        g.fillStyle = '#23292c'
        run(g)
        map.needsUpdate = true
      },
    }
  }

  // The case, with the logo printed on it
  add(new PlaneGeometry(160, 100), new ShadowMaterial({ opacity: 0.24 }), 0, 0, -2.4).castShadow = false
  add(new RoundedBoxGeometry(26, 6.4, 2.4, 6, 0.34), material('#f3f4f1', { roughness: 0.4 }), 8.6, 0.35, -1.2)
  sheet(12, 3, 9.6, 0.4, 0.012).draw((g) => {
    g.drawImage(logo, 0, 0.35, 1.75, 2.09)
    g.font = `900 1.5px ${font}`
    g.letterSpacing = '-0.012px'
    g.fillText('Cyber', 2.1, 1.92)
    const width = g.measureText('Cyber').width
    g.fillStyle = '#c8102e'
    g.fillText('CIT', 2.1 + width, 1.92)
  })

  // The port, its label and its light
  add(new RoundedBoxGeometry(3, 0.82, 0.08, 3, 0.04), material('#fff', { roughness: 0.7 }), 0, 2.45, 0.02)
  const label = sheet(3, 0.82, 0, 2.45, 0.075)
  add(new RoundedBoxGeometry(3.3, 3.5, 0.2, 4, 0.16), material('#c6cccd', { metalness: 0.7, roughness: 0.33 }), 0, -0.1, 0.02)
  add(new RoundedBoxGeometry(2.75, 2.7, 0.2, 3, 0.05), material('#0b0d0e', { roughness: 0.95 }), 0, 0.02, 0.06)
  const gold = material('#d9a93a', { metalness: 1, roughness: 0.3 })
  for (let i = 0; i < 8; i++) add(new BoxGeometry(0.11, 0.7, 0.06), gold, -0.94 + i * 0.27, 0.95, 0.17)
  const unlit = material('#9aa3a0')
  const led = add(new RoundedBoxGeometry(0.62, 0.3, 0.12, 3, 0.05), unlit, 2.45, 2.45, 0.02)

  // The plug and its cable
  const plug = new Group()
  scene.add(plug)
  const rubber = material('#1f55d6', { roughness: 0.42 })
  const clear = material('#e6eff2', { roughness: 0.1, transparent: true, opacity: 0.55 })
  add(new RoundedBoxGeometry(2.4, 2.1, 2.3, 4, 0.1), clear, 0, 0, 0.95, plug)
  const contact = material('#e0b040', { metalness: 1, roughness: 0.25 })
  const wires = ['#e8883e', '#d9651b', '#4f9d5d', '#2f66d0', '#7ea3e0', '#1c7a3a', '#a97a55', '#6e4524']
  wires.forEach((color, i) => {
    const x = -0.94 + i * 0.27
    add(new CylinderGeometry(0.1, 0.1, 1.9, 12).rotateX(Math.PI / 2), material(color), x, 0.1, 1.1, plug)
    add(new BoxGeometry(0.13, 0.62, 0.5), contact, x, 0.78, 0.12, plug)
  })
  add(new RoundedBoxGeometry(0.8, 0.14, 2.2, 3, 0.05).rotateX(0.16), clear, 0, -1.25, 1.2, plug)
  add(new RoundedBoxGeometry(2.46, 2.3, 2.1, 5, 0.36), rubber, 0, 0, 2.95, plug)
  for (let k = 0; k < 4; k++) {
    add(new RoundedBoxGeometry(2 - 0.14 * k, 1.95 - 0.14 * k, 0.26, 4, 0.12), rubber, 0, 0, 4.2 + k * 0.4, plug)
  }
  const route = [[0, 0, 4.2], [0, 0, 6], [-0.4, -0.7, 7.6], [-1.6, -2.6, 8.4], [-3, -5.4, 7.6], [-3.6, -9, 6], [-3.6, -13, 5]]
  const curve = new CatmullRomCurve3(route.map((p) => new Vector3(...p)), false, 'centripetal')
  add(new TubeGeometry(curve, 140, 0.62, 24), rubber, 0, 0, 0, plug)

  const place = (out) => plug.position.set(-0.35 * out, -0.25 * out, 4.4 * out)

  // ---- Moving. Nothing is drawn while nothing changes. ----
  let out = 1 // 1: in front of the port, 0: plugged in
  let target = 1
  let frame = 0
  let last = 0
  place(out)

  const render = () => renderer.render(scene, camera)
  const step = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    out = MathUtils.damp(out, target, target === 0 ? 7 : 5, dt)
    if (Math.abs(out - target) < 0.004) out = target
    place(out)
    render()
    frame = out === target ? 0 : requestAnimationFrame(step)
  }
  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }

  return {
    resize(ratio = Math.min(2, window.devicePixelRatio)) {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!w || !h) return
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      const tall = Math.max(1, WIDE / camera.aspect)
      camera.fov = 2 * MathUtils.radToDeg(Math.atan(Math.tan(MathUtils.degToRad(fov / 2)) * tall))
      camera.updateProjectionMatrix()
      render()
    },
    name(text) {
      label.draw((g) => {
        g.textAlign = 'center'
        g.font = `800 0.54px ${font}`
        const size = Math.min(0.54, (0.54 * 2.7) / Math.max(0.01, g.measureText(text).width))
        g.font = `800 ${size}px ${font}`
        g.fillText(text, 1.5, 0.41 + size * 0.35)
      })
      wake()
    },
    light(color) {
      if (led.material !== unlit) led.material.dispose()
      led.material = LIGHTS[color] ? new MeshBasicMaterial({ color: LIGHTS[color], toneMapped: false }) : unlit
      wake()
    },
    move(to, now = false) {
      target = to
      if (now) out = to
      wake()
    },
    dispose() {
      cancelAnimationFrame(frame)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
      })
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
