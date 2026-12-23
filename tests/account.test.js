import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applied, NOTHING, queued, unsent } from '../src/lib/progress.js'
import {
  addressGoals, exerciseProblem, goalMet, goalProblem, goalText, startOf, taskOf,
} from '../src/lib/net/exercise.js'
import { connect, createDevice, updatePort } from '../src/lib/net/sim.js'
import { hashOfPath, parseHash } from '../src/routes.js'

test('the last change to an item wins, and only sent items leave the queue', () => {
  let p = queued(NOTHING, { add: ['a', 'b'] })
  p = queued(p, { remove: ['a'] })
  assert.deepEqual(p, { add: ['b'], remove: ['a'] })
  p = queued(p, { add: ['a'] })
  assert.deepEqual(p, { add: ['b', 'a'], remove: [] })
  assert.deepEqual(unsent(queued(p, { add: ['c'] }), p), { add: ['c'], remove: [] })
  assert.deepEqual([...applied(['x', 'y'], { add: ['z'], remove: ['x'] })], ['y', 'z'])
})

test('addresses of the account pages', () => {
  assert.deepEqual(parseHash('#/reset/MQ/c1x-9f'), { page: 'reset', id: 'MQ/c1x-9f' })
  assert.deepEqual(parseHash('#/make/12'), { page: 'make', id: '12' })
  assert.equal(hashOfPath('/login/'), '#/login')
  assert.equal(hashOfPath('/'), null)
  assert.equal(hashOfPath('/constructor'), null)
})

// Two PCs behind a router, all working.
function network() {
  const pc = (id, ip, gateway) => createDevice('pc', { id, x: 0, y: 0, gateway, ports: { Fa0: { ip, mask: '/24' } } })
  let net = {
    devices: [
      pc('PC1', '10.0.1.10', '10.0.1.1'),
      pc('PC2', '10.0.2.10', '10.0.2.1'),
      createDevice('router', { id: 'Router1', x: 0, y: 0, ports: { 'G0/0': { ip: '10.0.1.1', mask: '/24' }, 'G0/1': { ip: '10.0.2.1', mask: '/24' } } }),
    ],
    cables: [],
  }
  net = connect(net, { device: 'PC1', port: 'Fa0' }, { device: 'Router1', port: 'G0/0' }, 'crossover').net
  return connect(net, { device: 'PC2', port: 'Fa0' }, { device: 'Router1', port: 'G0/1' }, 'crossover').net
}
const PING = { type: 'ping', from: 'PC1', to: 'PC2' }
const LINK = { type: 'link', a: 'PC1', b: 'Router1' }
const make = (changes) => ({ id: 7, title: 'Two rooms', brief: '', net: network(), goals: [PING, LINK], remove: ['cables'], ...changes })

test('goals describe and check the finished network', () => {
  const net = network()
  const address = addressGoals(net).at(-1)
  assert.deepEqual(address, { type: 'address', device: 'Router1', port: 'G0/1', network: '10.0.2.0', prefix: 24 })
  assert.equal(goalText(address, net), 'Router1 G0/1 has an address in 10.0.2.0 /24')
  for (const g of [PING, LINK, address]) assert.equal(goalProblem(g, net), '')
  assert.equal(goalMet(PING, net, []), false)
  assert.equal(goalMet(PING, net, ['PC2>PC1']), true)
  assert.match(goalProblem({ ...PING, to: 'PC9' }, net), /PC9 is no longer/)
  assert.match(goalProblem(PING, updatePort(net, 'PC2', 'Fa0', { ip: '' })), /PC2 has no IP address/)
})

test('an exercise can only be saved when it can be solved and is not solved yet', () => {
  assert.equal(exerciseProblem(make()), '')
  assert.match(exerciseProblem(make({ title: ' ' })), /title/)
  assert.match(exerciseProblem(make({ goals: [] })), /goal/)
  assert.match(exerciseProblem(make({ remove: [] })), /take away/)
  assert.match(exerciseProblem(make({ net: { ...network(), cables: [] } })), /does not work/)
  assert.match(exerciseProblem(make({ goals: [LINK], remove: ['addresses'] })), /already met/)
  assert.match(exerciseProblem(make({ net: { devices: [], cables: [] } })), /Build a network/)
})

test('each thing that is taken away leaves the rest, and the answer solves it', () => {
  const e = make({ remove: ['cables', 'addresses', 'routes'] })
  const start = startOf(e)
  assert.equal(start.cables.length, 0)
  assert.ok(start.devices.every((d) => d.gateway === '' && Object.values(d.ports).every((p) => p.ip === '')))
  assert.equal(startOf(make()).devices[0].gateway, '10.0.1.1')
  const task = taskOf(e)
  assert.equal(task.id, 'mine-7')
  assert.ok(!task.goals.some((g) => g.check(task.start(), [])))
  assert.ok(task.goals.every((g) => g.check(e.net, ['PC1>PC2'])))
})
