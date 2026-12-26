import {
  CanvasTexture, Color, DirectionalLight, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  Quaternion, Scene, ShadowMaterial, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { octetsOf, PLACES } from '../lib/subnet.js'

// The cubes of the subnet drill. Step 0 and 1 show the 32 bits of the mask, one row for
// each octet. Step 2 shows the addresses, doubling once for every host bit.

const NETWORK = new Color('#1f55d6')
const HOST = new Color('#d5dcde')
const TAKEN = new Color('#e2481c') // the network and the broadcast address
const INK = '#15191b'
const RED = '#bb1f1f'

const GAP = 1.12 // from one bit to the next
const ROW = 1.42
const LOW = 0.26 // height of a host bit
const VIEW = 12.6 // units that always fit in the width
const MOST = 1024 // addresses in a /22

const ease = (t) => MathUtils.smootherstep(t, 0, 1)

export function createSubnetScene(canvas, { font }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.toneMapping = NeutralToneMapping

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.6

  const camera = new PerspectiveCamera(20, 1, 1, 120)
  camera.position.set(0, 27, 22)
  camera.lookAt(0, 0, 0.1)

  const sun = new DirectionalLight('#fff', 2.3)
  sun.position.set(-7, 15, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, far: 40 })
  scene.add(sun)

  const floor = new Mesh(new PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.2 }))
  floor.receiveShadow = true
  scene.add(floor)

  // ---- Text, printed on flat sheets ----
  const prints = new Map()
  const print = (text, color, wrong = '') => {
    const key = `${text} ${color} ${wrong}`
    if (!prints.has(key)) {
      const paper = document.createElement('canvas')
      paper.width = paper.height = 192
      const g = paper.getContext('2d')
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const write = (words, size, y, ink) => {
        g.font = `700 ${size}px ${font}`
        g.fillStyle = ink
        g.fillText(words, 96, y)
        return g.measureText(words).width
      }
      write(text, text.length > 2 ? 100 : text.length > 1 ? 116 : 128, wrong ? 58 : 100, color)
      if (wrong) {
        const width = write(wrong, 62, 146, RED)
        g.fillRect(96 - width / 2 - 5, 141, width + 10, 6)
      }
      const map = new CanvasTexture(paper)
      map.colorSpace = SRGBColorSpace
      map.anisotropy = 8
      prints.set(key, new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }))
    }
    return prints.get(key)
  }
  // Longer than wide, because the camera looks at it from the side.
  const sheet = new PlaneGeometry(1, 1.3).rotateX(-Math.PI / 2)

  // ---- The 32 bits, and a number after each row ----
  const board = new Group()
  scene.add(board)
  const cube = new RoundedBoxGeometry(0.98, 1, 0.98, 4, 0.1).translate(0, 0.5, 0)
  const bits = Array.from({ length: 32 }, (_, i) => {
    const box = new Mesh(cube, new MeshStandardMaterial({ roughness: 0.5 }))
    box.castShadow = box.receiveShadow = true
    const digit = new Mesh(sheet, print('0', INK))
    digit.scale.setScalar(0.86)
    const x = ((i % 8) - 3.5) * GAP - 1.05
    const z = (Math.floor(i / 8) - 1.5) * ROW
    box.position.set(x, 0, z)
    digit.position.set(x, 1, z)
    board.add(box, digit)
    return { box, digit }
  })
  const ends = Array.from({ length: 4 }, (_, row) => {
    const label = new Mesh(sheet, print('0', INK))
    label.position.set(4.85, 0.02, (row - 1.5) * ROW)
    board.add(label)
    return label
  })

  // ---- The addresses ----
  const block = new InstancedMesh(new RoundedBoxGeometry(0.86, 0.5, 0.86, 2, 0.07).translate(0, 0.25, 0), new MeshStandardMaterial({ roughness: 0.5 }), MOST)
  block.castShadow = block.receiveShadow = true
  block.frustumCulled = false
  scene.add(block)

  const at = new Vector3()
  const size = new Vector3()
  const flat = new Quaternion()
  const matrix = new Matrix4()
  const color = new Color()

  function placeBits(step, octets, wrong, t) {
    for (let i = 0; i < 32; i++) {
      const row = Math.floor(i / 8)
      const { bits: on, places } = octets[row]
      const network = i % 8 < on
      const up = !network ? 0 : step === 0 ? ease((t - 0.25 - i * 0.045) / 0.3) : 1
      const { box, digit } = bits[i]
      const height = LOW + (1 - LOW) * up
      box.scale.y = height
      box.material.color.lerpColors(HOST, NETWORK, up)
      digit.position.y = height + 0.012
      // The partly filled octet shows what each of its bits is worth.
      const worth = step === 1 && on < 8 && i % 8 < places.length
      digit.material = worth ? print(String(PLACES[i % 8]), '#fff') : up > 0.5 ? print('1', '#fff') : print('0', '#566165')
    }
    ends.forEach((label, row) => {
      const { bits: on, value } = octets[row]
      const start = step === 0 ? 0.3 + (row * 8 + on) * 0.045 : 0.2 + row * 0.22
      const written = step === 1 && wrong && wrong[row] !== value ? String(wrong[row]) : ''
      label.material = step === 0 ? print(String(on), INK) : print(String(value), INK, written)
      label.visible = step === 1 || on > 0
      label.scale.setScalar(Math.max(0.001, ease((t - start) / 0.3)) * (step === 0 ? 1.1 : 1.5))
    })
  }

  // Every host bit copies the block that is there: to the right, then to the front, in turn.
  function placeAddresses(hostBits, t) {
    const total = 2 ** hostBits
    const columns = 2 ** Math.ceil(hostBits / 2)
    const rows = 2 ** Math.floor(hostBits / 2)
    const pitch = Math.min(1.35, 10.4 / columns, 6.2 / rows)
    const lift = ease((t - 0.5 - hostBits * 0.28) / 0.45)
    block.count = total
    for (let i = 0; i < total; i++) {
      let x = 0
      let z = 0
      for (let bit = 0; bit < hostBits; bit++) {
        if (!(i & (1 << bit))) continue
        if (bit % 2) z += 2 ** ((bit - 1) / 2)
        else x += 2 ** (bit / 2)
      }
      const born = i ? Math.floor(Math.log2(i)) + 1 : 0
      const taken = i === 0 || i === total - 1
      const grown = Math.max(0.0001, ease((t - 0.1 - born * 0.28) / 0.26)) * pitch
      at.set((x - (columns - 1) / 2) * pitch, taken ? lift * 0.32 : 0, (z - (rows - 1) / 2) * pitch)
      // Small ones grow a little, so that they stay easy to find.
      size.setScalar(taken ? grown * (1 + lift * Math.max(0, 0.42 / pitch - 0.42)) : grown)
      block.setMatrixAt(i, matrix.compose(at, flat, size))
      block.setColorAt(i, taken ? color.lerpColors(HOST, TAKEN, lift) : HOST)
    }
    block.instanceMatrix.needsUpdate = true
    block.instanceColor.needsUpdate = true
  }

  // ---- Moving. Nothing is drawn once a step has ended. ----
  let shown = null // { step, prefix, wrong, octets, length }
  let frame = 0
  let started = 0

  const draw = (t) => {
    if (!shown) return
    const { step, prefix, wrong, octets } = shown
    board.visible = step < 2
    block.visible = step === 2
    if (step < 2) placeBits(step, octets, wrong, t)
    else placeAddresses(32 - prefix, t)
    renderer.render(scene, camera)
  }
  const tick = (now) => {
    const t = Math.max(0, now - started) / 1000
    draw(t)
    frame = t < shown.length ? requestAnimationFrame(tick) : 0
  }

  return {
    // wrong: the four numbers of a wrong mask, or null. move: false shows the end at once.
    show(step, prefix, wrong, move) {
      cancelAnimationFrame(frame)
      const length = [0.7 + prefix * 0.045, 1.3, 1.1 + (32 - prefix) * 0.28][step]
      shown = { step, prefix, wrong, octets: octetsOf(prefix), length }
      started = performance.now()
      if (move) frame = requestAnimationFrame(tick)
      else draw(length)
    },
    resize() {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!w || !h) return
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      const half = VIEW / 2 / camera.position.length()
      camera.fov = 2 * MathUtils.radToDeg(Math.atan(half / camera.aspect))
      camera.updateProjectionMatrix()
      if (!frame) draw(shown?.length)
    },
    dispose() {
      cancelAnimationFrame(frame)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose()
      })
      for (const m of prints.values()) {
        m.map.dispose()
        m.dispose()
      }
      block.dispose()
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
