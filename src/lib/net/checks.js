import { addressProblem, canReach, deviceOf, isLinkUp, parseIp, parseMask } from './sim.js'

// What the goals of tasks and exercises look for.

// A working cable between two devices.
export const cabled = (net, a, b) =>
  net.cables.some(
    (c) =>
      isLinkUp(net, c) &&
      ((c.a.device === a && c.b.device === b) || (c.a.device === b && c.b.device === a)),
  )

// The device's address on a port is valid and inside network/prefix.
export function addressed(net, id, network, prefix, port = 'Fa0') {
  const { ip, mask } = deviceOf(net, id)?.ports[port] ?? {}
  if (!ip || addressProblem(ip, mask) || parseMask(mask) !== prefix) return false
  const size = 2 ** (32 - prefix)
  return Math.floor(parseIp(ip) / size) === Math.floor(parseIp(network) / size)
}

// `pings` lists the pings that worked, as "PC1>PC2".
export const pinged = (net, pings, a, b) =>
  canReach(net, a, b) && (pings.includes(`${a}>${b}`) || pings.includes(`${b}>${a}`))
