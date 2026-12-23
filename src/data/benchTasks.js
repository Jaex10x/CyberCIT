import { addressed, cabled, pinged } from '../lib/net/checks.js'
import { canReach, connect, createDevice, deviceOf, parseMask } from '../lib/net/sim.js'

// Tasks for the network bench. `start()` builds the bench, and each goal's
// `check(net, pings)` looks at it after every change. `pings` lists the pings that
// worked, as "PC1>PC2".

const pc = (id, x, y, more = {}) => createDevice('pc', { id, x, y, ...more })
const host = (ip, mask = '255.255.255.0') => ({ Fa0: { ip, mask } })
const wire = (net, a, b, kind = 'straight') => {
  const [from, to] = [a, b].map((t) => ({ device: t[0], port: t[1] }))
  return connect(net, from, to, kind).net
}

export const EMPTY_BENCH = { devices: [], cables: [] }

// The small bench on the home page.
export function heroBench(narrow = false) {
  const [left, middle, right] = narrow ? [66, 300, 534] : [150, 560, 970]
  const net = {
    devices: [
      pc('PC1', left, 78, { ports: host('192.168.1.10') }),
      createDevice('switch', { id: 'Switch1', x: middle, y: narrow ? 200 : 92 }),
      pc('PC2', right, 78, { ports: host('192.168.1.20') }),
    ],
    cables: [],
  }
  return wire(net, ['PC1', 'Fa0'], ['Switch1', 'Fa0/1'])
}

export const BENCH_TASKS = [
  {
    id: 'two-computers',
    title: 'Join two computers with one cable',
    brief:
      'The smallest network there is: two PCs and a cable. Connect them directly, give each one an address, and make them talk.',
    notes: [
      'Two devices of the same type need a crossover cable, where the sending wires of one end meet the receiving wires of the other. Current network cards sort this out by themselves; the ports on this bench are older.',
      'Click a PC to open its settings.',
    ],
    hint: 'Choose Crossover, then drag from the port under PC1 to the port under PC2. Both addresses must start with 192.168.1 and end differently.',
    start: () => ({ devices: [pc('PC1', 260, 190), pc('PC2', 700, 190)], cables: [] }),
    goals: [
      { text: 'PC1 and PC2 are connected and the link lights are green', check: (net) => cabled(net, 'PC1', 'PC2') },
      { text: 'PC1 has an address in 192.168.1.0 with mask 255.255.255.0', check: (net) => addressed(net, 'PC1', '192.168.1.0', 24) },
      { text: 'PC2 has a different address in the same network', check: (net) =>
        addressed(net, 'PC2', '192.168.1.0', 24) && deviceOf(net, 'PC1')?.ports.Fa0.ip !== deviceOf(net, 'PC2').ports.Fa0.ip },
      { text: 'One PC has pinged the other', check: (net, pings) => pinged(net, pings, 'PC1', 'PC2') },
    ],
  },
  {
    id: 'office-switch',
    title: 'Build a small office network',
    brief: 'One cable only joins two computers. A switch joins many. Connect three PCs and a printer server to the switch.',
    notes: [
      'A PC and a switch are different types, so they need a straight-through cable.',
      'A switch does not need an IP address to pass traffic between its ports.',
    ],
    hint: 'Use a straight-through cable from each device to any free switch port. Good addresses are 192.168.10.11, .12, .13 and .50, all with mask 255.255.255.0.',
    start: () => ({
      devices: [
        createDevice('switch', { id: 'Switch1', x: 480, y: 130 }),
        pc('PC1', 150, 330),
        pc('PC2', 370, 370),
        pc('PC3', 590, 370),
        createDevice('server', { id: 'Printer', x: 810, y: 330 }),
      ],
      cables: [],
    }),
    goals: [
      { text: 'All four devices are connected to the switch', check: (net) => ['PC1', 'PC2', 'PC3', 'Printer'].every((id) => cabled(net, id, 'Switch1')) },
      { text: 'All four have their own address in 192.168.10.0 /24', check: (net) => {
        const ids = ['PC1', 'PC2', 'PC3', 'Printer']
        return ids.every((id) => addressed(net, id, '192.168.10.0', 24)) && new Set(ids.map((id) => deviceOf(net, id).ports.Fa0.ip)).size === 4
      } },
      { text: 'PC1 has pinged the printer', check: (net, pings) => pinged(net, pings, 'PC1', 'Printer') },
    ],
  },
  {
    id: 'find-the-faults',
    title: 'Repair a broken network',
    brief: 'Yesterday everyone could use the server. Today nobody can. There are three separate faults. Find and repair them all.',
    notes: [
      'Work from the bottom up: first the cable and its lights, then the address, then the mask.',
      'The server is correct. Do not change it.',
    ],
    hint: 'PC2 has a cable problem. PC3 uses an address that is already taken. PC4 typed the wrong network.',
    start: () => {
      let net = {
        devices: [
          createDevice('switch', { id: 'Switch1', x: 480, y: 250 }),
          createDevice('server', { id: 'Server', x: 480, y: 90, ports: host('192.168.5.2') }),
          pc('PC1', 140, 180, { ports: host('192.168.5.11') }),
          pc('PC2', 200, 400, { ports: host('192.168.5.12') }),
          pc('PC3', 740, 400, { ports: host('192.168.5.11') }),
          pc('PC4', 830, 180, { ports: host('192.168.50.14') }),
        ],
        cables: [],
      }
      net = wire(net, ['Server', 'Fa0'], ['Switch1', 'Fa0/4'])
      net = wire(net, ['PC1', 'Fa0'], ['Switch1', 'Fa0/1'])
      net = wire(net, ['PC2', 'Fa0'], ['Switch1', 'Fa0/2'], 'crossover')
      net = wire(net, ['PC3', 'Fa0'], ['Switch1', 'Fa0/7'])
      return wire(net, ['PC4', 'Fa0'], ['Switch1', 'Fa0/8'])
    },
    goals: ['PC1', 'PC2', 'PC3', 'PC4'].map((id) => ({
      text: `${id} can reach the server`,
      check: (net) => deviceOf(net, 'Server')?.ports.Fa0.ip === '192.168.5.2' && canReach(net, id, 'Server'),
    })),
  },
  {
    id: 'router-gateway',
    title: 'Connect two networks with a router',
    brief: 'Sales and Accounting have separate networks. Set up the router between them so that a PC in one can reach a PC in the other.',
    notes: [
      'A router needs one address in each network it joins. PCs send anything for another network to that address: their default gateway.',
      'The cables are already in place.',
    ],
    hint: 'Router1 G0/0: 192.168.1.1. G0/1: 192.168.2.1. Both with mask 255.255.255.0. Then set the gateway on both PCs.',
    start: () => {
      let net = {
        devices: [
          createDevice('router', { id: 'Router1', x: 480, y: 110 }),
          createDevice('switch', { id: 'Sales', x: 240, y: 260 }),
          createDevice('switch', { id: 'Accounting', x: 730, y: 260 }),
          pc('PC1', 200, 410, { ports: host('192.168.1.10') }),
          pc('PC2', 760, 410, { ports: host('192.168.2.10') }),
        ],
        cables: [],
      }
      net = wire(net, ['Router1', 'G0/0'], ['Sales', 'Fa0/1'])
      net = wire(net, ['Router1', 'G0/1'], ['Accounting', 'Fa0/1'])
      net = wire(net, ['PC1', 'Fa0'], ['Sales', 'Fa0/5'])
      return wire(net, ['PC2', 'Fa0'], ['Accounting', 'Fa0/5'])
    },
    goals: [
      { text: 'Router1 has an address in 192.168.1.0 on G0/0', check: (net) => addressed(net, 'Router1', '192.168.1.0', 24, 'G0/0') },
      { text: 'Router1 has an address in 192.168.2.0 on G0/1', check: (net) => addressed(net, 'Router1', '192.168.2.0', 24, 'G0/1') },
      { text: 'PC1 has pinged PC2 through the router', check: (net, pings) => pinged(net, pings, 'PC1', 'PC2') },
    ],
  },
  {
    id: 'split-the-network',
    title: 'Split one network into subnets',
    brief:
      'You were given 192.168.20.0 /24 for two departments. Split it: the lab gets the first /26, and the office gets the second /26.',
    notes: [
      'A /26 mask is 255.255.255.192. It leaves 6 host bits, so each subnet has 64 addresses and 62 usable ones.',
      'The first subnet is 192.168.20.0 to .63. Work out where the second one starts.',
    ],
    hint: 'Lab: router .1, PC1 .10. Office: the subnet runs from .64 to .127, so router .65, PC2 .74. The mask is 255.255.255.192 everywhere.',
    start: () => {
      let net = {
        devices: [
          createDevice('router', { id: 'Router1', x: 480, y: 130 }),
          pc('PC1', 200, 320, { name: 'PC1 (lab)' }),
          pc('PC2', 760, 320, { name: 'PC2 (office)' }),
        ],
        cables: [],
      }
      net = wire(net, ['Router1', 'G0/0'], ['PC1', 'Fa0'], 'crossover')
      return wire(net, ['Router1', 'G0/1'], ['PC2', 'Fa0'], 'crossover')
    },
    goals: [
      { text: 'PC1 and G0/0 are in the first /26', check: (net) => addressed(net, 'PC1', '192.168.20.0', 26) && addressed(net, 'Router1', '192.168.20.0', 26, 'G0/0') },
      { text: 'PC2 and G0/1 are in the second /26', check: (net) => addressed(net, 'PC2', '192.168.20.64', 26) && addressed(net, 'Router1', '192.168.20.64', 26, 'G0/1') },
      { text: 'PC1 has pinged PC2', check: (net, pings) => pinged(net, pings, 'PC1', 'PC2') },
    ],
  },
  {
    id: 'static-routes',
    title: 'Route between two buildings',
    brief: 'Two buildings, two routers, one link between them. All addresses are set, yet the PCs cannot reach each other. Teach each router the way to the far network.',
    notes: [
      'A router only knows the networks it is plugged into. For any other network it needs a route: which network, and which neighbor to send it to.',
      'Traffic has to find its way there and back, so both routers need a route.',
    ],
    hint: 'On Router1 add 10.0.2.0, mask 255.255.255.0, via 10.0.0.2. On Router2 add 10.0.1.0, mask 255.255.255.0, via 10.0.0.1.',
    start: () => {
      const net24 = '255.255.255.0'
      let net = {
        devices: [
          createDevice('router', { id: 'Router1', x: 330, y: 140, ports: { 'G0/0': { ip: '10.0.1.1', mask: net24 }, 'G0/2': { ip: '10.0.0.1', mask: '255.255.255.252' } } }),
          createDevice('router', { id: 'Router2', x: 650, y: 140, ports: { 'G0/0': { ip: '10.0.0.2', mask: '255.255.255.252' }, 'G0/2': { ip: '10.0.2.1', mask: net24 } } }),
          pc('PC1', 170, 350, { ports: host('10.0.1.10'), gateway: '10.0.1.1' }),
          pc('PC2', 800, 350, { ports: host('10.0.2.10'), gateway: '10.0.2.1' }),
        ],
        cables: [],
      }
      net = wire(net, ['PC1', 'Fa0'], ['Router1', 'G0/0'], 'crossover')
      net = wire(net, ['Router1', 'G0/2'], ['Router2', 'G0/0'], 'crossover')
      return wire(net, ['Router2', 'G0/2'], ['PC2', 'Fa0'], 'crossover')
    },
    goals: [
      { text: 'Router1 has a route to 10.0.2.0', check: (net) => deviceOf(net, 'Router1')?.routes.some((r) => r.net === '10.0.2.0' && r.via === '10.0.0.2' && parseMask(r.mask) === 24) ?? false },
      { text: 'Router2 has a route to 10.0.1.0', check: (net) => deviceOf(net, 'Router2')?.routes.some((r) => r.net === '10.0.1.0' && r.via === '10.0.0.1' && parseMask(r.mask) === 24) ?? false },
      { text: 'PC1 has pinged PC2', check: (net, pings) => pinged(net, pings, 'PC1', 'PC2') },
    ],
  },
]

export const benchTaskOf = (id) => BENCH_TASKS.find((t) => t.id === id) ?? null
