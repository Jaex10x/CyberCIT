import { addressed, cabled, pinged } from '../lib/net/checks.js'
import { deviceOf } from '../lib/net/sim.js'
import { isMounted, isPowered, isRightAbove, itemOf, liveNet, newRack, place, plug, powerOn } from '../lib/rack.js'

// Tasks for the server rack. `start()` gives the rack, and each goal's
// `check(rack, pings)` looks at it after every change. Ids start with "rack-".

const host = (ip, mask = '255.255.255.0') => ({ ports: { Fa0: { ip, mask } } })
const OFFICES = { PC1: host('192.168.10.11'), PC2: host('192.168.10.12'), PC3: host('192.168.10.13'), PC4: host('192.168.10.14') }

// Mounts, powers and connects, for the tasks that start with a finished rack.
function build(rack, { at = {}, power = [], cables = [] }) {
  for (const [id, u] of Object.entries(at)) rack = place(rack, id, u).rack
  power.forEach((id, i) => { rack = powerOn(rack, id, i + 1).rack })
  for (const [a, b] of cables) rack = plug(rack, { device: a[0], port: a[1] }, { device: b[0], port: b[1] }).rack
  return rack
}

const at = (rack, id, u) => itemOf(rack, id)?.u === u
const linked = (rack, a, b) => cabled(liveNet(rack), a, b)
const reached = (rack, pings, a, b) => pinged(liveNet(rack), pings, a, b)

export const RACK_TASKS = [
  {
    id: 'rack-heavy-first',
    title: 'Start with the heavy equipment',
    brief: 'An empty rack tips over easily when the weight is at the top. Mount the UPS and the two servers where they belong.',
    notes: [
      'A rack unit (U) is 1.75 inches high. U1 is the lowest one. This rack has 12; a full-size rack often has 42.',
      'A UPS is a battery that keeps everything running when the electricity fails. It is the heaviest thing here.',
    ],
    hint: 'Drag the UPS to the very bottom. It fills U1 to U3, so the first server starts at U4 and the second at U6.',
    start: () => newRack(['Server1', 'Server2', 'UPS1']),
    goals: [
      { text: 'The UPS is at the bottom of the rack', check: (rack) => at(rack, 'UPS1', 1) },
      { text: 'One server is right above the UPS', check: (rack) => ['Server1', 'Server2'].some((id) => isRightAbove(rack, id, 'UPS1')) },
      { text: 'The other server is right above the first', check: (rack) =>
        [['Server1', 'Server2'], ['Server2', 'Server1']].some(([low, high]) => isRightAbove(rack, low, 'UPS1') && isRightAbove(rack, high, low)) },
    ],
  },
  {
    id: 'rack-order',
    title: 'Put a whole rack in order',
    brief: 'Mount all six pieces so that the cords stay short and the weight stays low.',
    notes: [
      'The cables from the offices come in at the top, so the patch panel goes there. With the switch right under it, short patch cords are enough.',
      'The empty units in the middle are room to grow. In a real rack you cover them with blanking panels, so that hot air does not flow back to the front.',
    ],
    hint: 'From the top: patch panel in U12, switch in U11, router in U10. From the bottom: UPS in U1, then the servers.',
    start: () => newRack(['Panel1', 'Switch1', 'Router1', 'Server1', 'Server2', 'UPS1']),
    goals: [
      { text: 'The patch panel is at the top', check: (rack) => at(rack, 'Panel1', 12) },
      { text: 'The switch is right under the patch panel', check: (rack) => isRightAbove(rack, 'Panel1', 'Switch1') },
      { text: 'The router is right under the switch', check: (rack) => isRightAbove(rack, 'Switch1', 'Router1') },
      { text: 'The UPS is at the bottom', check: (rack) => at(rack, 'UPS1', 1) },
      { text: 'Both servers are mounted, lower than the router', check: (rack) =>
        isMounted(rack, 'Router1') && ['Server1', 'Server2'].every((id) => isMounted(rack, id) && itemOf(rack, id).u < itemOf(rack, 'Router1').u) },
    ],
  },
  {
    id: 'rack-power-patch',
    title: 'Give it power and patch it',
    brief: 'Everything is mounted, but nothing is plugged in. Connect the power at the back and the network at the front.',
    notes: [
      'Ports 1 to 4 of the patch panel lead to PC1 to PC4 in the offices. The panel itself is only sockets and wires, so it needs no power.',
      'A link light turns green only when both devices are on.',
    ],
    hint: 'Turn the rack around. Drag from the power inlet of a device to any outlet of the UPS. Then turn it back, and drag from port 1 of the patch panel to a port of the switch.',
    start: () => build(newRack(['Panel1', 'Switch1', 'Server1', 'UPS1'], OFFICES), { at: { Panel1: 12, Switch1: 11, Server1: 4, UPS1: 1 } }),
    goals: [
      { text: 'The switch and the server get power from the UPS', check: (rack) => ['Switch1', 'Server1'].every((id) => isPowered(rack, id)) },
      { text: 'PC1 and PC2 are patched to the switch, with a green light', check: (rack) => ['PC1', 'PC2'].every((id) => linked(rack, id, 'Switch1')) },
      { text: 'The server is connected to the switch, with a green light', check: (rack) => linked(rack, 'Server1', 'Switch1') },
    ],
  },
  {
    id: 'rack-server-online',
    title: 'Bring a new server online',
    brief: 'A second server has arrived. Mount it, connect it, give it an address, and prove that an office can reach it.',
    notes: [
      'The offices use the network 192.168.10.0 with mask 255.255.255.0. Server1 already has 192.168.10.50.',
      'Click the patch panel to choose an office PC and use its command prompt.',
    ],
    hint: 'Mount Server2 in U6. Plug its power into a free outlet at the back, and its network port into the switch. Give it 192.168.10.51 with mask 255.255.255.0, then type ping 192.168.10.51 on PC1.',
    start: () => build(newRack(['Panel1', 'Switch1', 'Server1', 'Server2', 'UPS1'], { ...OFFICES, Server1: host('192.168.10.50') }), {
      at: { Panel1: 12, Switch1: 11, Server1: 4, UPS1: 1 },
      power: ['Switch1', 'Server1'],
      cables: [[['PC1', 'Fa0'], ['Switch1', 'Fa0/1']], [['PC2', 'Fa0'], ['Switch1', 'Fa0/2']], [['Server1', 'Fa0'], ['Switch1', 'Fa0/8']]],
    }),
    goals: [
      { text: 'Server2 is mounted and has power', check: (rack) => isMounted(rack, 'Server2') && isPowered(rack, 'Server2') },
      { text: 'Server2 is connected to the switch', check: (rack) => linked(rack, 'Server2', 'Switch1') },
      { text: 'Server2 has its own address in 192.168.10.0', check: (rack) => {
        const { net } = rack
        const { ip } = deviceOf(net, 'Server2').ports.Fa0
        return addressed(net, 'Server2', '192.168.10.0', 24) && net.devices.every((d) => d.id === 'Server2' || d.ports.Fa0?.ip !== ip)
      } },
      { text: 'PC1 has pinged Server2', check: (rack, pings) => reached(rack, pings, 'PC1', 'Server2') },
    ],
  },
  {
    id: 'rack-find-faults',
    title: 'Find out why nothing works',
    brief: 'After last night’s maintenance, PC1 and PC2 cannot reach Server1 at 192.168.10.50. There are three faults. Find them and fix them.',
    notes: [
      'Look before you change something: start with the lights, then the cords, then the addresses. Most faults are found in that order.',
      'Ping again after every fix. The command prompt tells you what is still wrong.',
    ],
    hint: 'One device has no power cord at the back. One cord is in the wrong port of the patch panel. One address belongs to another network.',
    start: () => build(newRack(['Panel1', 'Switch1', 'Server1', 'UPS1'], { ...OFFICES, Server1: host('192.168.100.50') }), {
      at: { Panel1: 12, Switch1: 11, Server1: 4, UPS1: 1 },
      power: ['Server1'],
      cables: [[['PC1', 'Fa0'], ['Switch1', 'Fa0/1']], [['PC3', 'Fa0'], ['Switch1', 'Fa0/2']], [['Server1', 'Fa0'], ['Switch1', 'Fa0/8']]],
    }),
    goals: [
      { text: 'Every device in the rack has power', check: (rack) => ['Switch1', 'Server1'].every((id) => isMounted(rack, id) && isPowered(rack, id)) },
      { text: 'Server1 has the address 192.168.10.50 again', check: ({ net }) =>
        addressed(net, 'Server1', '192.168.10.0', 24) && deviceOf(net, 'Server1').ports.Fa0.ip.trim() === '192.168.10.50' },
      { text: 'PC1 has pinged Server1', check: (rack, pings) => reached(rack, pings, 'PC1', 'Server1') },
      { text: 'PC2 has pinged Server1', check: (rack, pings) => reached(rack, pings, 'PC2', 'Server1') },
    ],
  },
]

export const rackTaskOf = (id) => RACK_TASKS.find((t) => t.id === id) ?? null
