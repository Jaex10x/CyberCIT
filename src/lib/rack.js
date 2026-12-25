import { connect, createDevice, deviceOf, neededCable, ping, runCommand } from './net/sim.js'

// The server rack: which equipment is mounted where, what has power, and the network it
// makes. A plain object, so it can be tested without a browser.
//
//   rack:  { items: [item], net, cords: [{ device, outlet }] }
//   item:  { id, kind, u }   `u` is the lowest unit it takes, or null when not mounted
//   net:   the network of lib/net/sim.js. Its PCs stand in the offices: PC1 is wired to
//          port 1 of the patch panel, and so on.

export const UNITS = 12
export const OUTLETS = 6
export const PCS = ['PC1', 'PC2', 'PC3', 'PC4']

// A rack switch: 24 ports in two rows, odd numbers on top, and two fast uplinks.
export const SWITCH_PORTS = [...Array.from({ length: 24 }, (_, i) => `Fa0/${i + 1}`), 'Gi0/1', 'Gi0/2']

export const GEAR = {
  panel: { label: 'Patch panel', size: 1 },
  switch: { label: 'Switch', size: 1 },
  router: { label: 'Router', size: 1 },
  server: { label: 'Server', size: 2 },
  ups: { label: 'UPS', size: 3 },
}
const KIND_OF = { Panel1: 'panel', Switch1: 'switch', Switch2: 'switch', Router1: 'router', Router2: 'router', Server1: 'server', Server2: 'server', UPS1: 'ups' }
export const EVERYTHING = Object.keys(KIND_OF)

const isNetworked = (kind) => kind === 'switch' || kind === 'router' || kind === 'server'
export const needsPower = isNetworked

// `settings` fills in devices: { PC1: { ports, gateway } }
export function newRack(ids = EVERYTHING, settings = {}) {
  const items = ids.map((id) => ({ id, kind: KIND_OF[id], u: null }))
  const inNet = [
    ...(ids.includes('Panel1') ? PCS.map((id) => ({ id, kind: 'pc' })) : []),
    ...items.filter((i) => isNetworked(i.kind)),
  ]
  const devices = inNet.map(({ id, kind }) => {
    const device = createDevice(kind, { id, x: 0, y: 0, ...settings[id] })
    return kind === 'switch' ? { ...device, ports: Object.fromEntries(SWITCH_PORTS.map((p) => [p, { ip: '', mask: '' }])) } : device
  })
  return { items, net: { devices, cables: [] }, cords: [] }
}

export const itemOf = (rack, id) => rack.items.find((i) => i.id === id)
export const isMounted = (rack, id) => (itemOf(rack, id)?.u ?? null) !== null
// What a cable of this device is plugged into: the PCs come out at the patch panel.
export const homeOf = (deviceId) => (PCS.includes(deviceId) ? 'Panel1' : deviceId)

const top = ({ kind, u }) => u + GEAR[kind].size - 1
const units = ({ kind, u }) => (GEAR[kind].size === 1 ? `U${u}` : `U${u} to U${top({ kind, u })}`)

// ---- Mounting --------------------------------------------------------------------------

// → { rack } or { error }
export function place(rack, id, u) {
  const item = { ...itemOf(rack, id), u }
  const { label, size } = GEAR[item.kind]
  if (u < 1 || top(item) > UNITS) {
    return { error: `${id} is ${size}U high. From U${u} it would stick out of the rack: the highest unit is U${UNITS}.` }
  }
  const other = rack.items.find((i) => i.id !== id && i.u !== null && i.u <= top(item) && top(i) >= u)
  if (other) return { error: `The ${label === 'UPS' ? label : label.toLowerCase()} needs ${units(item)}, but ${other.id} is in ${units(other)}.` }
  return { rack: { ...rack, items: rack.items.map((i) => (i.id === id ? item : i)) } }
}

// Its cables and power cords are unplugged first.
export function takeOut(rack, id) {
  const { kind } = itemOf(rack, id)
  const touches = (end) => homeOf(end.device) === id
  return {
    items: rack.items.map((i) => (i.id === id ? { ...i, u: null } : i)),
    net: { ...rack.net, cables: rack.net.cables.filter((c) => !touches(c.a) && !touches(c.b)) },
    cords: kind === 'ups' ? [] : rack.cords.filter((c) => c.device !== id),
  }
}

// Whether `id` sits directly on `under`.
export const isRightAbove = (rack, id, under) =>
  isMounted(rack, id) && isMounted(rack, under) && itemOf(rack, id).u === top(itemOf(rack, under)) + 1

// ---- Power -------------------------------------------------------------------------------

const upsOf = (rack) => rack.items.find((i) => i.kind === 'ups' && i.u !== null)

export function powerOn(rack, device, outlet) {
  if (rack.cords.some((c) => c.outlet === outlet)) return { error: `Outlet ${outlet} is already in use.` }
  if (rack.cords.some((c) => c.device === device)) return { error: `${device} already has a power cord.` }
  return { rack: { ...rack, cords: [...rack.cords, { device, outlet }] } }
}
export const powerOff = (rack, device) => ({ ...rack, cords: rack.cords.filter((c) => c.device !== device) })

// A patch panel is only sockets and wires, and the PCs have power in their offices.
export const isPowered = (rack, id) =>
  PCS.includes(id) || itemOf(rack, id)?.kind === 'ups' ||
  Boolean(upsOf(rack) && rack.cords.some((c) => c.device === id))

// ---- Network -------------------------------------------------------------------------------

// The ports here find out by themselves which wires to use, so there is one kind of cord.
export function plug(rack, a, b) {
  if (homeOf(a.device) === 'Panel1' && homeOf(b.device) === 'Panel1') {
    return { error: 'Both ends are on the patch panel. Plug the other end into a switch, a router or a server.' }
  }
  const { net, error } = connect(rack.net, a, b, a.device === b.device ? 'straight' : neededCable(rack.net, { a, b }))
  return error ? { error } : { rack: { ...rack, net } }
}

export const isLive = (rack, cable) => isPowered(rack, cable.a.device) && isPowered(rack, cable.b.device)

// The network as it works now: cables to a device without power do nothing.
export const liveNet = (rack) => ({ ...rack.net, cables: rack.net.cables.filter((c) => isLive(rack, c)) })

// Like runCommand of the simulator, and says so when power is the problem.
export function runOnRack(rack, id, line) {
  if (!isPowered(rack, id)) return { out: [`${id} has no power.`] }
  const result = runCommand(liveNet(rack), id, line)
  const target = result.ping
  if (!target || target.ok || target.invalid) return result
  const address = line.trim().split(/\s+/).slice(1).find((a) => !a.startsWith('-')) ?? ''
  const powered = ping(rack.net, id, address)
  if (!powered.ok) return { ...result, ping: { ...target, why: powered.why } }
  const dark = powered.cables.flatMap(({ id: cable }) => {
    const { a, b } = rack.net.cables.find((c) => c.id === cable)
    return [a.device, b.device].filter((device) => !isPowered(rack, device))
  })[0]
  return { ...result, ping: { ...target, why: `${dark} has no power, so its links are down.` } }
}

// ---- Saved racks ----------------------------------------------------------------------------

// Whether something read from storage is a rack with all the equipment in it.
export function isRack(value) {
  try {
    return (
      value.items.length === EVERYTHING.length &&
      EVERYTHING.every((id) => {
        const { kind, u } = itemOf(value, id)
        return kind === KIND_OF[id] && (u === null || Boolean(place(value, id, u).rack))
      }) &&
      [...PCS, ...EVERYTHING.filter((id) => isNetworked(KIND_OF[id]))].every((id) => deviceOf(value.net, id).ports && Array.isArray(deviceOf(value.net, id).routes)) &&
      EVERYTHING.filter((id) => KIND_OF[id] === 'switch').every((id) => SWITCH_PORTS.every((p) => p in deviceOf(value.net, id).ports)) &&
      value.net.cables.every((c) => [c.a, c.b].every((e) => e.port in deviceOf(value.net, e.device).ports && isMounted(value, homeOf(e.device)))) &&
      value.cords.every((c) => isMounted(value, c.device) && c.outlet >= 1 && c.outlet <= OUTLETS)
    )
  } catch {
    return false
  }
}
