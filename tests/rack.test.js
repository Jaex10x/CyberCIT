import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RACK_TASKS, rackTaskOf } from '../src/data/rackTasks.js'
import { updatePort } from '../src/lib/net/sim.js'
import {
  EVERYTHING, GEAR, UNITS, isLive, isPowered, isRack, itemOf, newRack, place, plug, powerOff, powerOn, runOnRack, takeOut,
} from '../src/lib/rack.js'
import { VIEW, facing, orbit, pan, project, sideOf, unproject, windowOf, zoomBy } from '../src/components/rackSpace.js'

const ok = ({ rack, error }) => (assert.equal(error, undefined), rack)
const put = (rack, at) => Object.entries(at).reduce((r, [id, u]) => ok(place(r, id, u)), rack)
const cord = (rack, a, b) => ok(plug(rack, { device: a[0], port: a[1] }, { device: b[0], port: b[1] }))
const address = (rack, id, ip) => ({ ...rack, net: updatePort(rack.net, id, 'Fa0', { ip, mask: '255.255.255.0' }) })
const start = (id) => rackTaskOf(id).start()

const SOLUTIONS = {
  'rack-heavy-first': (r) => [put(r, { UPS1: 1, Server2: 4, Server1: 6 }), []],
  'rack-order': (r) => [put(r, { Panel1: 12, Switch1: 11, Router1: 10, UPS1: 1, Server1: 4, Server2: 6 }), []],
  'rack-power-patch': (r) => {
    r = ok(powerOn(ok(powerOn(r, 'Switch1', 3)), 'Server1', 1))
    r = cord(cord(r, ['PC1', 'Fa0'], ['Switch1', 'Fa0/1']), ['Switch1', 'Fa0/5'], ['PC2', 'Fa0'])
    return [cord(r, ['Server1', 'Fa0'], ['Switch1', 'Fa0/8']), []]
  },
  'rack-server-online': (r) => {
    r = ok(powerOn(put(r, { Server2: 6 }), 'Server2', 3))
    return [address(cord(r, ['Server2', 'Fa0'], ['Switch1', 'Fa0/7']), 'Server2', '192.168.10.51'), ['PC1>Server2']]
  },
  'rack-find-faults': (r) => {
    r = address(ok(powerOn(r, 'Switch1', 2)), 'Server1', '192.168.10.50')
    return [cord(r, ['PC2', 'Fa0'], ['Switch1', 'Fa0/3']), ['PC1>Server1', 'PC2>Server1']]
  },
}

test('every rack task starts unsolved and can be solved', () => {
  for (const task of RACK_TASKS) {
    assert.match(task.id, /^rack-[a-z0-9-]{1,50}$/)
    const [solved, pings] = SOLUTIONS[task.id](task.start())
    assert.ok(task.goals.some((g) => !g.check(task.start(), [])), task.id)
    for (const g of task.goals) {
      assert.ok(g.check(solved, pings), `${task.id}: ${g.text}`)
      if (/pinged/.test(g.text)) assert.ok(!g.check(solved, []), g.text)
    }
  }
})

test('equipment only goes where there is room', () => {
  const rack = put(newRack(), { UPS1: 1, Server1: 4 })
  assert.match(place(rack, 'Switch1', 5).error, /needs U5, but Server1 is in U4 to U5/)
  assert.match(place(rack, 'UPS1', 11).error, /stick out/)
  assert.match(place(rack, 'Server2', 2).error, /UPS1 is in U1 to U3/)
  assert.equal(itemOf(ok(place(rack, 'UPS1', 6)), 'UPS1').u, 6)
  assert.equal(itemOf(ok(place(rack, 'Server1', 5)), 'Server1').u, 5) // over its own old place
  assert.equal(EVERYTHING.reduce((n, id) => n + GEAR[itemOf(rack, id).kind].size, 0), UNITS)
})

test('moving equipment keeps its cables, taking it out unplugs them', () => {
  const online = SOLUTIONS['rack-server-online'](start('rack-server-online'))[0]
  assert.equal(ok(place(online, 'Server2', 8)).net.cables.length, 4)
  const without = takeOut(online, 'Server2')
  assert.equal(without.net.cables.length, 3)
  assert.equal(without.cords.length, 2)
  assert.equal(takeOut(online, 'Panel1').net.cables.length, 2)
  const dark = takeOut(online, 'UPS1')
  assert.equal(dark.cords.length, 0)
  assert.ok(!isPowered(dark, 'Switch1') && !dark.net.cables.some((c) => isLive(dark, c)))
})

test('cords and cables that make no sense are refused', () => {
  const rack = start('rack-power-patch')
  assert.match(plug(rack, { device: 'PC1', port: 'Fa0' }, { device: 'PC2', port: 'Fa0' }).error, /patch panel/)
  assert.match(plug(rack, { device: 'Switch1', port: 'Fa0/1' }, { device: 'Switch1', port: 'Fa0/2' }).error, /same device/)
  const powered = ok(powerOn(rack, 'Switch1', 1))
  assert.match(powerOn(powered, 'Server1', 1).error, /Outlet 1/)
  assert.match(powerOn(powered, 'Switch1', 2).error, /already has/)
  assert.ok(!isPowered(powerOff(powered, 'Switch1'), 'Switch1'))
})

test('a failed ping says when power is the reason', () => {
  const [rack] = SOLUTIONS['rack-find-faults'](start('rack-find-faults'))
  const say = (r, id = 'PC1', to = '192.168.10.50') => runOnRack(r, id, `ping ${to}`)
  assert.ok(say(rack).ping.ok)
  assert.equal(say(powerOff(rack, 'Switch1')).ping.why, 'Switch1 has no power, so its links are down.')
  assert.equal(say(powerOff(rack, 'Server1')).ping.why, 'Server1 has no power, so its links are down.')
  assert.deepEqual(say(powerOff(rack, 'Server1'), 'Server1').out, ['Server1 has no power.'])
  assert.match(say(powerOff(rack, 'Switch1'), 'PC4').ping.why, /Nothing is plugged into/)
  assert.match(say(address(rack, 'Server1', '192.168.100.50')).ping.why, /Nobody|no default gateway/)
  assert.ok(runOnRack(rack, 'PC1', 'ping').out.length > 0 && runOnRack(rack, 'PC1', '').out.length === 0)
  assert.ok(runOnRack(rack, 'PC1', 'ping nonsense').ping.invalid)
})

test('a damaged rack from storage is not used', () => {
  const full = put(newRack(), { UPS1: 1, Switch1: 11, Panel1: 12 })
  const used = cord(ok(powerOn(full, 'Switch1', 1)), ['PC1', 'Fa0'], ['Switch1', 'Fa0/1'])
  assert.ok(isRack(newRack()) && isRack(JSON.parse(JSON.stringify(used))))
  const bad = [null, {}, [], 'x', { ...full, items: [] }, { ...used, net: { devices: [], cables: [] } },
    { ...full, items: full.items.map((i) => ({ ...i, u: 1 })) }, { ...used, items: newRack().items }, { ...used, cords: [{ device: 'Switch1', outlet: 99 }] }]
  for (const value of bad) assert.ok(!isRack(value), JSON.stringify(value)?.slice(0, 80))
})

test('every port of a rack switch passes traffic on, the uplinks too', () => {
  let rack = newRack(['Panel1', 'Switch1', 'Switch2', 'UPS1'], {
    PC1: { ports: { Fa0: { ip: '10.0.0.1', mask: '/24' } } },
    PC2: { ports: { Fa0: { ip: '10.0.0.2', mask: '/24' } } },
  })
  for (const [id, u] of [['Panel1', 12], ['Switch1', 11], ['Switch2', 10], ['UPS1', 1]]) rack = place(rack, id, u).rack
  rack = powerOn(powerOn(rack, 'Switch1', 1).rack, 'Switch2', 2).rack
  const ends = [
    [{ device: 'PC1', port: 'Fa0' }, { device: 'Switch1', port: 'Fa0/24' }],
    [{ device: 'Switch1', port: 'Gi0/2' }, { device: 'Switch2', port: 'Gi0/1' }],
    [{ device: 'Switch2', port: 'Fa0/13' }, { device: 'PC2', port: 'Fa0' }],
  ]
  for (const [a, b] of ends) rack = plug(rack, a, b).rack
  assert.equal(runOnRack(rack, 'PC1', 'ping 10.0.0.2').ping.ok, true)
})

test('the drawing fits on the 3D rack from every angle', () => {
  const near = (a, b) => assert.ok(Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6, `${JSON.stringify(a)} is not ${JSON.stringify(b)}`)
  const spot = { x: 500, y: 300 }
  // Seen straight on, the front is drawn as it is, and so is the back after half a turn.
  near(project(VIEW, 'front', [500, 300, 0]), spot)
  near(project(facing(VIEW, 'back'), 'back', [500, 300, 0]), spot)
  for (const [dx, dy] of [[0.1, 0.1], [-0.2, 0.3], [0.7, -0.1], [2.4, 0.2]]) {
    const view = orbit(VIEW, dx, dy)
    for (const side of ['front', 'back', 'floor']) near(unproject(view, side, project(view, side, [500, 300, 34]), 34), spot)
    assert.equal(sideOf(facing(view, 'back')), 'back')
    assert.ok(Math.abs(facing(view, 'front').yaw - view.yaw) <= Math.PI)
  }
})

test('zooming keeps the place under the pointer, and stays on the rack', () => {
  const at = { x: 0.7, y: 0.4 }
  const under = (view) => { const w = windowOf(view); return [w.x + at.x * w.w, w.y + at.y * w.h] }
  const close = zoomBy(VIEW, 3, at)
  under(close).forEach((n, i) => assert.ok(Math.abs(n - under(VIEW)[i]) < 1e-6))
  assert.deepEqual(zoomBy(close, 0.01).x, VIEW.x)
  const w = windowOf(pan(close, 9, 9))
  assert.ok(w.x >= 0 && w.y >= 0)
})
