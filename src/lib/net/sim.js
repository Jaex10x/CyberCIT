// The network bench: devices, cables and IPv4, worked out from a plain object, so
// it can be tested without a browser. Nothing here touches a real network.
//
//   net:    { devices: [device], cables: [cable] }
//   device: { id, kind, name, x, y, ports: { [port]: { ip, mask } }, gateway, routes }
//   cable:  { id, kind: 'straight' | 'crossover', a: { device, port }, b: { device, port } }

const switchPorts = Array.from({ length: 8 }, (_, i) => `Fa0/${i + 1}`)

export const KINDS = {
  pc: { label: 'PC', ports: ['Fa0'] },
  server: { label: 'Server', ports: ['Fa0'] },
  switch: { label: 'Switch', ports: switchPorts },
  router: { label: 'Router', ports: ['G0/0', 'G0/1', 'G0/2'] },
}

const isHost = (d) => d.kind === 'pc' || d.kind === 'server'

// ---- Addresses ---------------------------------------------------------------

export function parseIp(text = '') {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(text.trim())
  if (!m) return null
  const octets = m.slice(1).map(Number)
  return octets.some((o) => o > 255) ? null : octets.reduce((n, o) => n * 256 + o, 0)
}

// "255.255.255.0", "/24" or "24" → 24, or null.
export function parseMask(text = '') {
  const short = /^\/?(\d{1,2})$/.exec(text.trim())
  if (short) return Number(short[1]) <= 32 ? Number(short[1]) : null
  const n = parseIp(text)
  if (n === null) return null
  const bits = n.toString(2).padStart(32, '0')
  return /^1*0*$/.test(bits) ? bits.replace(/0/g, '').length : null
}

const networkOf = (ip, prefix) => ip - (ip % 2 ** (32 - prefix))
const sameNetwork = (a, b, prefix) => networkOf(a, prefix) === networkOf(b, prefix)

export const formatIp = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.')

// What is wrong with an address and mask as typed, or ''.
export function addressProblem(ipText, maskText) {
  if (!ipText && !maskText) return ''
  const ip = parseIp(ipText)
  if (ip === null) return 'An IP address is four numbers from 0 to 255, such as 192.168.1.10.'
  const prefix = parseMask(maskText)
  if (prefix === null) return 'A mask looks like 255.255.255.0 or /24.'
  if (prefix > 30) return ''
  const network = networkOf(ip, prefix)
  if (ip === network) return `${ipText} is the network’s own address. Pick one after it.`
  if (ip === network + 2 ** (32 - prefix) - 1) {
    return `${ipText} is the broadcast address of this network. Pick one before it.`
  }
  return ''
}

// The working IPv4 interfaces of a device: [{ port, ip, prefix }].
function interfacesOf(device) {
  if (device.kind === 'switch') return []
  return Object.entries(device.ports).flatMap(([port, { ip, mask }]) => {
    const n = parseIp(ip)
    const prefix = parseMask(mask)
    if (n === null || prefix === null || addressProblem(ip, mask)) return []
    return [{ port, ip: n, prefix }]
  })
}

// ---- Building ------------------------------------------------------------------

export function createDevice(kind, { id, name, x, y, ports = {}, gateway = '', routes = [] }) {
  return {
    id,
    kind,
    name: name ?? id,
    x,
    y,
    gateway,
    routes,
    ports: Object.fromEntries(
      KINDS[kind].ports.map((p) => [p, { ip: '', mask: '', ...ports[p] }]),
    ),
  }
}

export const deviceOf = (net, id) => net.devices.find((d) => d.id === id)

export const cableAt = (net, device, port) =>
  net.cables.find((c) => [c.a, c.b].some((end) => end.device === device && end.port === port))

// → { net } or { error }
export function connect(net, a, b, kind) {
  if (a.device === b.device) return { error: 'Both ends are on the same device. Pick a port on another one.' }
  for (const end of [a, b]) {
    if (cableAt(net, end.device, end.port)) {
      return { error: `Port ${end.port} on ${deviceOf(net, end.device).name} already has a cable.` }
    }
  }
  const id = `c${Math.max(0, ...net.cables.map((c) => Number(c.id.slice(1)))) + 1}`
  return { net: { ...net, cables: [...net.cables, { id, kind, a, b }] } }
}

export const unplug = (net, id) => ({ ...net, cables: net.cables.filter((c) => c.id !== id) })

export const removeDevice = (net, id) => ({
  devices: net.devices.filter((d) => d.id !== id),
  cables: net.cables.filter((c) => c.a.device !== id && c.b.device !== id),
})

export const updateDevice = (net, id, changes) => ({
  ...net,
  devices: net.devices.map((d) => (d.id === id ? { ...d, ...changes } : d)),
})

export function updatePort(net, id, port, changes) {
  const { ports } = deviceOf(net, id)
  return updateDevice(net, id, { ports: { ...ports, [port]: { ...ports[port], ...changes } } })
}

const PREFIX = { pc: 'PC', server: 'Server', switch: 'Switch', router: 'Router' }

export function addDevice(net, kind, x, y) {
  let n = 1
  while (deviceOf(net, `${PREFIX[kind]}${n}`)) n++
  const id = `${PREFIX[kind]}${n}`
  return { net: { ...net, devices: [...net.devices, createDevice(kind, { id, x, y })] }, id }
}

// A switch crosses the wires inside, the other devices do not. Two ends of the same
// type need a crossover cable. (Newer ports detect this; the bench uses older ones.)
export function neededCable(net, cable) {
  const [a, b] = [cable.a, cable.b].map((e) => deviceOf(net, e.device).kind === 'switch')
  return a === b ? 'crossover' : 'straight'
}
export const isLinkUp = (net, cable) => cable.kind === neededCable(net, cable)

// ---- Moving packets --------------------------------------------------------------

// Every interface a frame from this port can reach through cables and switches:
// [{ device, port, cables: [{ id, from }] }]. With `anyCable`, cables of the wrong type
// count too.
function segment(net, device, port, anyCable = false) {
  const found = []
  const seen = new Set()
  const queue = [{ device, port, cables: [] }]
  while (queue.length > 0) {
    const here = queue.shift()
    const cable = cableAt(net, here.device, here.port)
    if (!cable || seen.has(cable.id) || !(anyCable || isLinkUp(net, cable))) continue
    seen.add(cable.id)
    const near = cable.a.device === here.device && cable.a.port === here.port
    const far = near ? cable.b : cable.a
    const cables = [...here.cables, { id: cable.id, from: here.device }]
    const next = deviceOf(net, far.device)
    if (next.kind === 'switch') {
      for (const p of Object.keys(next.ports)) {
        if (p !== far.port) queue.push({ device: next.id, port: p, cables })
      }
    } else {
      found.push({ device: next.id, port: far.port, cables })
    }
  }
  return found
}

// The cables towards an address up to the first one of the wrong type, which gets
// `stop: true`. [] when no such cable is in the way.
function wayToWrongCable(net, device, port, ip) {
  const isWrong = ({ id }) => !isLinkUp(net, net.cables.find((c) => c.id === id))
  const own = cableAt(net, device, port)
  if (own && isWrong(own)) return [{ id: own.id, from: device, stop: true }]
  const target = segment(net, device, port, true).find((n) =>
    interfacesOf(deviceOf(net, n.device)).some((i) => i.port === n.port && i.ip === ip))
  const wrong = target ? target.cables.findIndex(isWrong) : -1
  return wrong < 0 ? [] : [...target.cables.slice(0, wrong), { ...target.cables[wrong], stop: true }]
}

// Which port a device sends to `dst` from, and to which address next.
function route(device, dst) {
  const interfaces = interfacesOf(device)
  if (interfaces.length === 0) return { error: `${device.name} has no working IP address yet.` }
  const direct = interfaces.find((i) => sameNetwork(i.ip, dst, i.prefix))
  if (direct) return { via: direct, next: dst }

  let next = null
  if (isHost(device)) {
    if (!device.gateway) {
      return { error: `${formatIp(dst)} is in another network, and ${device.name} has no default gateway to send it to.` }
    }
    next = parseIp(device.gateway)
    if (next === null) return { error: `The default gateway of ${device.name} is not a valid address.` }
  } else {
    const best = device.routes
      .map((r) => ({ net: parseIp(r.net), prefix: parseMask(r.mask), via: parseIp(r.via) }))
      .filter((r) => r.net !== null && r.prefix !== null && r.via !== null && sameNetwork(r.net, dst, r.prefix))
      .sort((a, b) => b.prefix - a.prefix)[0]
    if (!best) return { error: `${device.name} has no route to the network of ${formatIp(dst)}.` }
    next = best.via
  }
  const via = interfaces.find((i) => sameNetwork(i.ip, next, i.prefix))
  if (!via) {
    return { error: `${device.name} should send to ${formatIp(next)}, but that address is outside its own network.` }
  }
  return { via, next }
}

const MAX_HOPS = 16

// Follows a packet from a device to an address.
// → { ok, device, cables, hops: [ip], source, error, sent }
function deliver(net, fromId, dst) {
  let device = deviceOf(net, fromId)
  const cables = []
  const hops = []
  let source = null
  for (let i = 0; i < MAX_HOPS; i++) {
    const own = interfacesOf(device).find((x) => x.ip === dst)
    if (own) return { ok: true, device, cables, hops, source: source ?? dst }
    const step = route(device, dst)
    if (step.error) return { ok: false, cables, hops, source, error: step.error, sent: i > 0 }
    source ??= step.via.ip

    const neighbors = segment(net, device.id, step.via.port).flatMap((n) => {
      const i = interfacesOf(deviceOf(net, n.device)).find((x) => x.port === n.port)
      return i ? [{ ...n, ip: i.ip }] : []
    })
    const twin = neighbors.find((n) => n.ip === step.via.ip)
    if (twin) {
      return { ok: false, cables, hops, source, sent: i > 0,
        error: `${device.name} and ${deviceOf(net, twin.device).name} both use ${formatIp(twin.ip)}. Every device needs its own address.` }
    }
    const matches = neighbors.filter((n) => n.ip === step.next)
    if (matches.length > 1) {
      return { ok: false, cables, hops, source, sent: i > 0,
        error: `Two devices both use ${formatIp(step.next)}. Every device needs its own address.` }
    }
    if (matches.length === 0) {
      const cable = cableAt(net, device.id, step.via.port)
      let error = `Nobody on ${device.name}’s network answers to ${formatIp(step.next)}.`
      if (!cable) error = `Nothing is plugged into ${step.via.port} on ${device.name}.`
      else if (!isLinkUp(net, cable)) {
        error = `The cable on ${device.name} is the wrong type for this connection. It needs a ${neededCable(net, cable) === 'crossover' ? 'crossover' : 'straight-through'} cable.`
      }
      cables.push(...wayToWrongCable(net, device.id, step.via.port, step.next))
      return { ok: false, cables, hops, source, error, sent: i > 0 }
    }
    cables.push(...matches[0].cables)
    hops.push(step.next)
    device = deviceOf(net, matches[0].device)
  }
  return { ok: false, cables, hops, source, sent: true, error: 'The packet went around in circles until it was dropped.' }
}

// → { ok, why, cables, to }. `cables` is the way there and back, for the animation:
// [{ id, from, reply, stop }]. It ends at a cable with `stop` when that has the wrong type.
export function ping(net, fromId, target) {
  const dst = parseIp(target)
  if (dst === null) return { ok: false, why: `“${target}” is not an IP address.`, cables: [], invalid: true }
  const there = deliver(net, fromId, dst)
  if (!there.ok) return { ok: false, why: there.error, cables: there.cables, sent: there.sent }
  const back = deliver(net, there.device.id, there.source)
  const cables = [...there.cables, ...back.cables.map((c) => ({ ...c, reply: true }))]
  if (!back.ok) {
    return { ok: false, sent: true, cables,
      why: `The ping reached ${there.device.name}, but the answer could not come back. ${back.error}` }
  }
  return { ok: true, why: '', cables, to: there.device.id, hops: there.hops }
}

// Whether a device can ping every address of another one.
export const canReach = (net, from, to) => {
  const target = deviceOf(net, to)
  const all = target ? interfacesOf(target) : []
  return Boolean(deviceOf(net, from)) && all.length > 0 && all.every((i) => ping(net, from, formatIp(i.ip)).ok)
}

// ---- Command line of a device ------------------------------------------------------

const HELP = [
  'ping ADDRESS      test whether another device answers',
  'ipconfig          show this device’s addresses',
  'tracert ADDRESS   show the routers on the way',
  'arp -a            show the neighbors on this network',
  'cls               clear the screen',
]

const macOf = (device, port) => {
  const text = `${device}${port}`
  let n = 7
  for (const ch of text) n = (n * 31 + ch.charCodeAt(0)) % 0xffffff
  return `00-1a-2b-${n.toString(16).padStart(6, '0').match(/../g).join('-')}`
}

// → { out: [line], ping? }
export function runCommand(net, id, line) {
  const device = deviceOf(net, id)
  const [name = '', ...args] = line.trim().split(/\s+/)
  const target = args.find((a) => !a.startsWith('-')) ?? ''
  switch (name.toLowerCase()) {
    case '':
      return { out: [] }
    case 'help':
    case '?':
      return { out: HELP }
    case 'ping': {
      if (!target) return { out: ['Usage: ping ADDRESS'] }
      const result = ping(net, id, target)
      if (result.invalid) return { out: [`Ping request could not find host ${target}.`], ping: result }
      const reply = result.ok
        ? `Reply from ${target}: bytes=32 time<1ms TTL=128`
        : result.sent
          ? 'Request timed out.'
          : 'Destination host unreachable.'
      return {
        out: [
          `Pinging ${target} with 32 bytes of data:`,
          ...Array(4).fill(reply),
          `Packets: Sent = 4, Received = ${result.ok ? 4 : 0}, Lost = ${result.ok ? 0 : 4}`,
        ],
        ping: result,
      }
    }
    case 'ipconfig':
    case 'ifconfig':
      return {
        out: [
          ...Object.entries(device.ports).map(
            ([port, { ip, mask }]) => `${port.padEnd(6)} ${ip || 'no address'}${ip ? `  mask ${mask || 'not set'}` : ''}`,
          ),
          ...(isHost(device) ? [`Default gateway  ${device.gateway || 'not set'}`] : []),
        ],
      }
    case 'tracert':
    case 'traceroute': {
      const result = ping(net, id, target)
      if (!result.ok) return { out: [`Trace to ${target || '(no address)'} failed.`], ping: result }
      return { out: [...result.hops.map((ip, i) => `${String(i + 1).padStart(3)}  <1 ms  ${formatIp(ip)}`), 'Trace complete.'], ping: result }
    }
    case 'arp': {
      const rows = interfacesOf(device).flatMap((i) =>
        segment(net, id, i.port).flatMap((n) => {
          const other = interfacesOf(deviceOf(net, n.device)).find((x) => x.port === n.port)
          return other && sameNetwork(other.ip, i.ip, i.prefix)
            ? [`${formatIp(other.ip).padEnd(17)}${macOf(n.device, n.port)}`]
            : []
        }),
      )
      return { out: rows.length > 0 ? ['Internet address Physical address', ...rows] : ['No ARP entries found.'] }
    }
    default:
      return { out: [`'${name}' is not a command here. Type help to see them.`] }
  }
}
