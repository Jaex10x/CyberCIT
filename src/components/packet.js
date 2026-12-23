let key = 0

// The way of a ping as BenchCanvas draws it, or null when nothing left the device.
export function packetOf(net, result) {
  if (!result?.cables?.length) return null
  return {
    key: ++key,
    cables: result.cables.map(({ id, from }) => ({
      id,
      reverse: net.cables.find((c) => c.id === id).a.device !== from,
    })),
  }
}
