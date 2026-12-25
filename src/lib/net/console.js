const KEEP = 200 // lines of one device

// Runs a line on the command prompt of a device. `run` gives { out: [line], ping? }.
// → { consoles, pings, ping } with the output added. "cls" clears the screen, but keeps
// the commands, so that the arrow keys still find them.
export function runLine({ consoles, pings }, id, line, run) {
  const add = (...lines) => ({ ...consoles, [id]: [...(consoles[id] ?? []), { kind: 'cmd', text: line }, ...lines].slice(-KEEP) })
  if (/^\s*(cls|clear)\s*$/i.test(line)) return { consoles: add({ kind: 'clear' }), pings }
  const { out, ping } = run()
  const why = ping && !ping.ok ? [{ kind: 'why', text: ping.why }] : []
  return {
    ping,
    consoles: add(...out.map((text) => ({ kind: 'out', text })), ...why),
    pings: ping?.ok && ping.to ? [...new Set([...pings, `${id}>${ping.to}`])] : pings,
  }
}
