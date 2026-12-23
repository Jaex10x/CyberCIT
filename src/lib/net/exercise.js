import { cabled, addressed } from './checks.js'
import { addressProblem, deviceOf, formatIp, parseIp, parseMask, ping } from './sim.js'

// Exercises that visitors make on the network bench. An exercise is
//   { title, brief, net, goals, remove }
// `net` is the finished network, so every goal can be tested on it before it is saved:
// an exercise always has an answer. `remove` lists what is missing at the start.
//
// Goals: { type: 'ping', from, to }
//        { type: 'link', a, b }
//        { type: 'address', device, port, network, prefix }

export const NEW_EXERCISE = { title: '', brief: '', net: { devices: [], cables: [] }, goals: [], remove: ['cables'] }
export const MAX_GOALS = 12

export const REMOVABLE = {
  cables: { label: 'All cables', in: (net) => net.cables.length > 0 },
  addresses: {
    label: 'All IP addresses and masks',
    in: (net) => net.devices.some((d) => Object.values(d.ports).some((p) => p.ip || p.mask)),
  },
  routes: {
    label: 'Gateways and static routes',
    in: (net) => net.devices.some((d) => d.gateway || d.routes.length > 0),
  },
}

const nameOf = (net, id) => deviceOf(net, id)?.name ?? id

// "PC1", or "Router1 G0/0" for a device with several addresses.
const portName = (net, id, port) => (port === 'Fa0' ? nameOf(net, id) : `${nameOf(net, id)} ${port}`)

export function goalText(goal, net) {
  if (goal.type === 'ping') return `${nameOf(net, goal.from)} has pinged ${nameOf(net, goal.to)}`
  if (goal.type === 'link') return `${nameOf(net, goal.a)} and ${nameOf(net, goal.b)} are connected with the right cable`
  return `${portName(net, goal.device, goal.port)} has an address in ${goal.network} /${goal.prefix}`
}

const devicesOf = (goal) => (goal.type === 'ping' ? [goal.from, goal.to] : goal.type === 'link' ? [goal.a, goal.b] : [goal.device])

const addressesOf = (device) => Object.values(device?.ports ?? {}).filter((p) => p.ip && !addressProblem(p.ip, p.mask))

// Why the first device cannot reach the second one, or ''.
function pingProblem(net, from, to) {
  const target = deviceOf(net, to)
  const all = addressesOf(target)
  if (all.length === 0) return `${target.name} has no IP address yet.`
  const tries = all.map((p) => ping(net, from, p.ip))
  return tries.some((t) => t.ok) ? '' : tries[0].why
}

// What keeps a goal from being true in this network, or ''. A ping only has to be
// possible here; whoever solves the exercise has to send it.
export function goalProblem(goal, net) {
  const gone = devicesOf(goal).find((id) => !deviceOf(net, id))
  if (gone) return `${gone} is no longer on the bench. Remove this goal.`
  if (goal.type === 'ping') return pingProblem(net, goal.from, goal.to)
  if (goal.type === 'link') return cabled(net, goal.a, goal.b) ? '' : 'There is no working cable between them.'
  return addressed(net, goal.device, goal.network, goal.prefix, goal.port) ? '' : 'It has a different address now.'
}

export const goalMet = (goal, net, pings) =>
  goalProblem(goal, net) === '' &&
  (goal.type !== 'ping' || pings.includes(`${goal.from}>${goal.to}`) || pings.includes(`${goal.to}>${goal.from}`))

export const sameGoal = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Every address in the network that an address goal can be about.
export const addressGoals = (net) =>
  net.devices.flatMap((d) =>
    Object.entries(d.ports)
      .filter(([, p]) => p.ip && !addressProblem(p.ip, p.mask))
      .map(([port, { ip, mask }]) => {
        const prefix = parseMask(mask)
        const n = parseIp(ip)
        return { type: 'address', device: d.id, port, network: formatIp(n - (n % 2 ** (32 - prefix))), prefix }
      }),
  )

// The bench as someone finds it when they open the exercise.
export function startOf({ net, remove }) {
  return {
    cables: remove.includes('cables') ? [] : net.cables,
    devices: net.devices.map((d) => ({
      ...d,
      ...(remove.includes('addresses') && {
        ports: Object.fromEntries(Object.keys(d.ports).map((p) => [p, { ip: '', mask: '' }])),
      }),
      ...(remove.includes('routes') && { gateway: '', routes: [] }),
    })),
  }
}

// The first thing to repair before an exercise can be saved, or ''.
export function exerciseProblem(exercise) {
  const { title, net, goals } = exercise
  const remove = exercise.remove.filter((r) => REMOVABLE[r].in(net))
  if (net.devices.length === 0) return 'Build a network on the bench first.'
  if (goals.length === 0) return 'Add at least one goal.'
  if (goals.some((g) => goalProblem(g, net))) return 'One of the goals does not work in your network yet.'
  if (remove.length === 0) return 'Choose at least one thing to take away.'
  if (goals.every((g) => goalMet(g, startOf({ net, remove }), []))) {
    return 'The goals are already met at the start. Take away something they need, or add a ping.'
  }
  return title.trim() ? '' : 'Give the exercise a title.'
}

// In the shape of the tasks in data/benchTasks.js.
export const taskOf = (exercise) => ({
  id: `mine-${exercise.id}`,
  title: exercise.title,
  brief: exercise.brief,
  notes: [],
  start: () => startOf(exercise),
  goals: exercise.goals.map((g) => ({
    text: goalText(g, exercise.net),
    check: (net, pings) => goalMet(g, net, pings),
  })),
})
