import { isLinkUp } from '../lib/net/sim.js'

// Data on its way through the cables, as BenchCanvas draws it: { key, cables }, with
// cables: [{ id, reverse, text, stop }]. `stop` marks a cable of the wrong type, where
// the data gets to the far end and no further.

export const LEG_MS = 900 // the time in one cable
export const STOP_MS = 1600 // how long data stays at the end of a wrong cable

let key = 0

// The way of a ping, or null when nothing left the device.
export function packetOf(net, result) {
  if (!result?.cables?.length) return null
  return {
    key: ++key,
    cables: result.cables.map(({ id, from, reply = false, stop = false }) => ({
      id,
      reverse: net.cables.find((c) => c.id === id).a.device !== from,
      text: reply ? 'REPLY' : 'PING',
      stop,
    })),
  }
}

// The test signal of a cable that was just plugged in. It needs no addresses.
export function testOf(net, id) {
  const leg = { id, reverse: false, text: 'TEST', stop: false }
  const isUp = isLinkUp(net, net.cables.find((c) => c.id === id))
  return { key: ++key, cables: isUp ? [leg, { ...leg, reverse: true }] : [{ ...leg, stop: true }] }
}

// Where the data is after some time, or null when it is gone. `at` runs from 0 to 1
// along the cable as it is drawn; `back` means that the data moves towards 0.
export function momentOf(cables, ms) {
  const n = Math.floor(ms / LEG_MS)
  const leg = cables[n]
  if (leg) {
    const t = (ms % LEG_MS) / LEG_MS
    return { id: leg.id, at: leg.reverse ? 1 - t : t, back: leg.reverse, text: leg.text, stopped: false }
  }
  const last = cables.at(-1)
  if (!last?.stop || ms >= cables.length * LEG_MS + STOP_MS) return null
  return { id: last.id, at: last.reverse ? 0 : 1, back: last.reverse, text: last.text, stopped: true }
}
