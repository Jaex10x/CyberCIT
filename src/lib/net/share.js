import { MAX_GOALS, REMOVABLE, exerciseProblem } from './exercise.js'
import { KINDS } from './sim.js'

// Encode and decode network bench exercises into URL-safe strings so teachers and
// classmates can share exercises as links without needing a server or account.

const MAX_DEVICES = 24
const MAX_CABLES = 48
const MAX_ENCODED = 16000
const CABLE_KINDS = new Set(['straight', 'crossover'])
const REMOVE_KEYS = new Set(Object.keys(REMOVABLE))

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function bytesToBase64Url(bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(text) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, '='))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function encodeExercise(exercise) {
  const payload = {
    v: 1,
    title: String(exercise.title ?? '').trim().slice(0, 80),
    brief: String(exercise.brief ?? '').trim().slice(0, 600),
    net: exercise.net,
    goals: exercise.goals,
    remove: (exercise.remove ?? []).filter((r) => REMOVE_KEYS.has(r)),
  }
  return bytesToBase64Url(encoder.encode(JSON.stringify(payload)))
}

export function shareIdOf(encoded) {
  let hash = 0x811c9dc5
  for (let i = 0; i < encoded.length; i++) {
    hash ^= encoded.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return `share-${(hash >>> 0).toString(16).padStart(8, '0')}`
}

const isStr = (v, max = 100) => typeof v === 'string' && v.length <= max
const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

function validDevice(d) {
  if (!d || typeof d !== 'object') return false
  if (!isStr(d.id, 32) || !d.id || !Object.hasOwn(KINDS, d.kind)) return false
  if (!isStr(d.name ?? d.id, 40) || !isNum(d.x) || !isNum(d.y)) return false
  if (!d.ports || typeof d.ports !== 'object') return false
  for (const port of KINDS[d.kind].ports) {
    const p = d.ports[port]
    if (!p || typeof p !== 'object' || !isStr(p.ip ?? '', 20) || !isStr(p.mask ?? '', 20)) return false
  }
  if (!isStr(d.gateway ?? '', 20)) return false
  if (!Array.isArray(d.routes ?? []) || (d.routes ?? []).length > 20) return false
  return (d.routes ?? []).every((r) => r && isStr(r.net ?? '', 20) && isStr(r.mask ?? '', 20) && isStr(r.via ?? '', 20))
}

function validCable(c, deviceMap) {
  if (!c || typeof c !== 'object' || !isStr(c.id, 24) || !CABLE_KINDS.has(c.kind)) return false
  for (const end of [c.a, c.b]) {
    if (!end || typeof end !== 'object') return false
    const device = deviceMap.get(end.device)
    if (!device || !KINDS[device.kind].ports.includes(end.port)) return false
  }
  return true
}

function validGoal(g, deviceMap) {
  if (!g || typeof g !== 'object') return false
  if (g.type === 'ping') return deviceMap.has(g.from) && deviceMap.has(g.to)
  if (g.type === 'link') return deviceMap.has(g.a) && deviceMap.has(g.b)
  if (g.type === 'address') {
    const d = deviceMap.get(g.device)
    return Boolean(
      d &&
      KINDS[d.kind].ports.includes(g.port) &&
      isStr(g.network, 20) &&
      Number.isInteger(g.prefix) &&
      g.prefix >= 0 &&
      g.prefix <= 32,
    )
  }
  return false
}

// → { ok: true, exercise } or { ok: false, error }
export function decodeExercise(encoded) {
  if (typeof encoded !== 'string' || !encoded || encoded.length > MAX_ENCODED) {
    return { ok: false, error: 'This shared link is missing or too long.' }
  }
  let data
  try {
    data = JSON.parse(decoder.decode(base64UrlToBytes(encoded)))
  } catch {
    return { ok: false, error: 'This shared link could not be read. Check that the whole link was copied.' }
  }
  if (!data || typeof data !== 'object' || !isStr(data.title, 80) || !isStr(data.brief ?? '', 600)) {
    return { ok: false, error: 'This shared link does not contain a valid exercise.' }
  }
  const { net, goals, remove } = data
  if (!net || !Array.isArray(net.devices) || net.devices.length === 0 || net.devices.length > MAX_DEVICES) {
    return { ok: false, error: 'This shared link has an invalid device list.' }
  }
  if (!Array.isArray(net.cables) || net.cables.length > MAX_CABLES) {
    return { ok: false, error: 'This shared link has an invalid cable list.' }
  }
  if (!net.devices.every(validDevice)) {
    return { ok: false, error: 'One of the devices in this shared link is not valid.' }
  }
  const deviceMap = new Map(net.devices.map((d) => [d.id, d]))
  if (!net.cables.every((c) => validCable(c, deviceMap))) {
    return { ok: false, error: 'One of the cables in this shared link is not valid.' }
  }
  if (!Array.isArray(goals) || goals.length === 0 || goals.length > MAX_GOALS || !goals.every((g) => validGoal(g, deviceMap))) {
    return { ok: false, error: 'The goals in this shared link are not valid.' }
  }
  if (!Array.isArray(remove) || !remove.every((r) => REMOVE_KEYS.has(r))) {
    return { ok: false, error: 'This shared link is not valid.' }
  }

  const exercise = {
    id: shareIdOf(encoded),
    title: data.title,
    brief: data.brief ?? '',
    net: {
      devices: net.devices.map((d) => ({
        id: d.id,
        kind: d.kind,
        name: d.name ?? d.id,
        x: d.x,
        y: d.y,
        gateway: d.gateway ?? '',
        routes: (d.routes ?? []).map((r) => ({ net: r.net ?? '', mask: r.mask ?? '', via: r.via ?? '' })),
        ports: Object.fromEntries(KINDS[d.kind].ports.map((p) => [p, { ip: d.ports[p].ip ?? '', mask: d.ports[p].mask ?? '' }])),
      })),
      cables: net.cables.map((c) => ({
        id: c.id,
        kind: c.kind,
        a: { device: c.a.device, port: c.a.port },
        b: { device: c.b.device, port: c.b.port },
      })),
    },
    goals,
    remove,
  }
  const problem = exerciseProblem(exercise)
  if (problem) return { ok: false, error: `This exercise has a problem: ${problem}` }
  return { ok: true, exercise }
}

export function shareUrlFor(exercise) {
  const encoded = encodeExercise(exercise)
  const origin = typeof window === 'undefined' ? '' : `${window.location.origin}${window.location.pathname}`
  return `${origin}#/share/${encoded}`
}
