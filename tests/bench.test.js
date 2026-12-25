import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CABLE, SIZE, cableEnd, cablePoints, freeSpot, pathOf, project } from '../src/components/benchSpace.js'
import { LEG_MS, STOP_MS, momentOf, packetOf, testOf } from '../src/components/packet.js'
import { BENCH_TASKS, benchTaskOf, heroBench } from '../src/data/benchTasks.js'
import {
  addDevice, addressProblem, canReach, connect, deviceOf, parseMask, ping, removeDevice, runCommand, unplug, updateDevice, updatePort,
} from '../src/lib/net/sim.js'

const set = (net, id, ip, mask = '255.255.255.0', gateway = '', port = 'Fa0') =>
  updateDevice(updatePort(net, id, port, { ip, mask }), id, { gateway })
const plug = (net, a, b, kind = 'straight') =>
  connect(net, { device: a[0], port: a[1] }, { device: b[0], port: b[1] }, kind).net

// One right answer for every task.
const SOLUTIONS = {
  'two-computers': (n) =>
    set(set(plug(n, ['PC1', 'Fa0'], ['PC2', 'Fa0'], 'crossover'), 'PC1', '192.168.1.10'), 'PC2', '192.168.1.20', '/24'),
  'office-switch': (n) => {
    ;['PC1', 'PC2', 'PC3', 'Printer'].forEach((id, i) => {
      n = set(plug(n, [id, 'Fa0'], ['Switch1', `Fa0/${i + 1}`]), id, `192.168.10.${11 + i}`)
    })
    return n
  },
  'find-the-faults': (n) => {
    n = unplug(n, n.cables.find((c) => c.kind === 'crossover').id)
    n = plug(n, ['PC2', 'Fa0'], ['Switch1', 'Fa0/2'])
    return set(set(n, 'PC3', '192.168.5.13'), 'PC4', '192.168.5.14')
  },
  'router-gateway': (n) => {
    n = set(set(n, 'Router1', '192.168.1.1', '/24', '', 'G0/0'), 'Router1', '192.168.2.1', '/24', '', 'G0/1')
    return set(set(n, 'PC1', '192.168.1.10', '/24', '192.168.1.1'), 'PC2', '192.168.2.10', '/24', '192.168.2.1')
  },
  'split-the-network': (n) => {
    n = set(set(n, 'Router1', '192.168.20.1', '/26', '', 'G0/0'), 'Router1', '192.168.20.65', '/26', '', 'G0/1')
    return set(set(n, 'PC1', '192.168.20.10', '/26', '192.168.20.1'), 'PC2', '192.168.20.74', '/26', '192.168.20.65')
  },
  'static-routes': (n) => {
    n = updateDevice(n, 'Router1', { routes: [{ net: '10.0.2.0', mask: '/24', via: '10.0.0.2' }] })
    return updateDevice(n, 'Router2', { routes: [{ net: '10.0.1.0', mask: '255.255.255.0', via: '10.0.0.1' }] })
  },
}

for (const task of BENCH_TASKS) {
  test(`task ${task.id}: unsolved at the start, solved by its solution`, () => {
    const start = task.start()
    const pings = ['PC1>PC2', 'PC1>Printer']
    assert.ok(task.goals.some((g) => !g.check(start, pings)))
    const solved = SOLUTIONS[task.id](start)
    for (const g of task.goals) assert.equal(g.check(solved, pings), true, g.text)
  })
}

test('the last goal needs a real ping', () => {
  const task = benchTaskOf('two-computers')
  assert.equal(task.goals.at(-1).check(SOLUTIONS['two-computers'](task.start()), []), false)
})

test('home page bench works once PC2 is plugged in', () => {
  const net = heroBench()
  assert.match(ping(net, 'PC1', '192.168.1.20').why, /Nobody/)
  const done = plug(net, ['PC2', 'Fa0'], ['Switch1', 'Fa0/6'])
  const result = ping(done, 'PC1', '192.168.1.20')
  assert.equal(result.ok, true)
  assert.equal(result.cables.length, 4) // two there, two back
})

test('failures explain themselves', () => {
  const task = benchTaskOf('two-computers')
  let net = set(set(task.start(), 'PC1', '192.168.1.10'), 'PC2', '192.168.1.20')
  assert.match(ping(net, 'PC1', '192.168.1.20').why, /Nothing is plugged/)
  const wrong = plug(net, ['PC1', 'Fa0'], ['PC2', 'Fa0'], 'straight')
  assert.match(ping(wrong, 'PC1', '192.168.1.20').why, /crossover/)
  net = plug(net, ['PC1', 'Fa0'], ['PC2', 'Fa0'], 'crossover')
  assert.match(ping(net, 'PC1', '10.0.0.1').why, /no default gateway/)
  assert.match(ping(set(net, 'PC2', '192.168.1.10'), 'PC1', '192.168.1.20').why, /both use/)
  assert.match(ping(net, 'PC1', 'hello').why, /not an IP/)

  // A missing gateway on the far side: the ping arrives, the answer does not.
  const routed = SOLUTIONS['router-gateway'](benchTaskOf('router-gateway').start())
  const oneWay = updateDevice(routed, 'PC2', { gateway: '' })
  assert.match(ping(oneWay, 'PC1', '192.168.2.10').why, /could not come back/)
  assert.equal(canReach(oneWay, 'PC1', 'PC2'), false)
})

test('a loop of switches does not hang', () => {
  let net = { devices: [], cables: [] }
  for (const kind of ['switch', 'switch', 'pc']) net = addDevice(net, kind, 0, 0).net
  net = plug(net, ['Switch1', 'Fa0/1'], ['Switch2', 'Fa0/1'], 'crossover')
  net = plug(net, ['Switch1', 'Fa0/2'], ['Switch2', 'Fa0/2'], 'crossover')
  net = set(plug(net, ['PC1', 'Fa0'], ['Switch1', 'Fa0/3']), 'PC1', '10.0.0.1')
  assert.equal(ping(net, 'PC1', '10.0.0.2').ok, false)
  assert.equal(ping(net, 'PC1', '10.0.0.1').ok, true)
})

test('addresses and masks', () => {
  assert.equal(parseMask('255.255.255.192'), 26)
  assert.equal(parseMask('255.0.255.0'), null)
  assert.match(addressProblem('192.168.1.0', '/24'), /own address/)
  assert.match(addressProblem('192.168.1.255', '/24'), /broadcast/)
  assert.match(addressProblem('192.168.1.999', '/24'), /0 to 255/)
  assert.equal(addressProblem('192.168.1.7', '/24'), '')
})

test('cables: busy ports and self-connections are refused; removing a device unplugs it', () => {
  const net = heroBench()
  const end = (device, port) => ({ device, port })
  assert.match(connect(net, end('PC2', 'Fa0'), end('Switch1', 'Fa0/1'), 'straight').error, /already/)
  assert.match(connect(net, end('Switch1', 'Fa0/2'), end('Switch1', 'Fa0/3'), 'straight').error, /same device/)
  assert.equal(removeDevice(net, 'PC1').cables.length, 0)
})

test('device command line', () => {
  const net = SOLUTIONS['static-routes'](benchTaskOf('static-routes').start())
  assert.match(runCommand(net, 'PC1', 'ping 10.0.2.10').out.join('\n'), /Reply from 10\.0\.2\.10[\s\S]*Lost = 0/)
  assert.equal(runCommand(net, 'PC1', 'tracert 10.0.2.10').out.length, 4)
  assert.match(runCommand(net, 'PC1', 'arp -a').out[1], /10\.0\.1\.1/)
  assert.match(runCommand(net, 'PC1', 'ipconfig').out.join('\n'), /10\.0\.1\.10/)
  assert.match(runCommand(net, 'PC1', 'rm').out[0], /not a command/)
})

test('3D cables start and end in their ports and never sink into the table', () => {
  for (const task of BENCH_TASKS) {
    const net = SOLUTIONS[task.id](task.start())
    for (const c of net.cables) {
      const [a, b] = [c.a, c.b].map((end) => deviceOf(net, end.device))
      const ends = [cableEnd(a, c.a.port), cableEnd(b, c.b.port)]
      const points = cablePoints(...ends, a, b)
      const far = (p, end) => Math.hypot(...p.map((v, i) => v - end[i]))
      assert.ok(far(points[0], ends[0]) < 20 && far(points.at(-1), ends[1]) < 20)
      assert.ok(points.every((p) => p.every(Number.isFinite) && p[1] >= CABLE - 0.01))
      const jump = Math.max(...points.slice(1).map((p, i) => far(p, points[i])))
      assert.ok(jump < 90, `${task.id} ${c.id} jumps ${jump}`)
      assert.match(pathOf(points), /^M[-\d. L]+$/)
    }
  }
  assert.ok(project(cableEnd(BENCH_TASKS[0].start().devices[0], 'Fa0')).y > 190)
})

test('new devices do not stand in each other', () => {
  let net = { devices: [], cables: [] }
  for (const kind of ['pc', 'pc', 'switch', 'router', 'server', 'pc', 'switch', 'server']) {
    const { x, y } = freeSpot(net, kind, 960, 560)
    for (const d of net.devices) {
      assert.ok(Math.abs(d.x - x) >= (SIZE[d.kind].w + SIZE[kind].w) / 2 || Math.abs(d.y - y) >= 130, `${kind} on ${d.id}`)
    }
    net = addDevice(net, kind, x, y).net
  }
  for (let i = 0; i < 30; i++) {
    const { x, y } = freeSpot(net, 'pc', 960, 560)
    assert.ok(!net.devices.some((d) => d.x === x && d.y === y) && x > 50 && x < 910 && y > 50 && y < 500)
    net = addDevice(net, 'pc', x, y).net
  }
})

test('a ping shows its way there and back', () => {
  const net = plug(heroBench(), ['PC2', 'Fa0'], ['Switch1', 'Fa0/6'])
  const { cables } = packetOf(net, ping(net, 'PC1', '192.168.1.20'))
  assert.deepEqual(cables.map((c) => [c.id, c.reverse, c.text, c.stop]), [
    ['c1', false, 'PING', false], ['c2', true, 'PING', false],
    ['c2', false, 'REPLY', false], ['c1', true, 'REPLY', false],
  ])
})

test('a ping stops at a cable of the wrong type', () => {
  // On the PC itself.
  let net = plug(benchTaskOf('two-computers').start(), ['PC1', 'Fa0'], ['PC2', 'Fa0'])
  net = set(set(net, 'PC1', '192.168.1.10'), 'PC2', '192.168.1.20')
  assert.deepEqual(packetOf(net, ping(net, 'PC1', '192.168.1.20')).cables, [
    { id: 'c1', reverse: false, text: 'PING', stop: true },
  ])
  // Behind a switch: the good cable comes first.
  net = plug(heroBench(), ['PC2', 'Fa0'], ['Switch1', 'Fa0/6'], 'crossover')
  const result = ping(net, 'PC1', '192.168.1.20')
  assert.equal(result.ok, false)
  assert.deepEqual(packetOf(net, result).cables, [
    { id: 'c1', reverse: false, text: 'PING', stop: false },
    { id: 'c2', reverse: true, text: 'PING', stop: true },
  ])
})

test('nothing moves when nothing is sent', () => {
  const net = heroBench()
  assert.equal(packetOf(net, ping(net, 'PC1', '192.168.1.20')), null)
  assert.equal(packetOf(net, undefined), null)
})

test('plugging in a cable sends a test signal, without any address', () => {
  const start = benchTaskOf('two-computers').start()
  const good = plug(start, ['PC1', 'Fa0'], ['PC2', 'Fa0'], 'crossover')
  assert.deepEqual(testOf(good, 'c1').cables, [
    { id: 'c1', reverse: false, text: 'TEST', stop: false },
    { id: 'c1', reverse: true, text: 'TEST', stop: false },
  ])
  const wrong = plug(start, ['PC1', 'Fa0'], ['PC2', 'Fa0'], 'straight')
  assert.deepEqual(testOf(wrong, 'c1').cables, [{ id: 'c1', reverse: false, text: 'TEST', stop: true }])
  assert.notEqual(testOf(good, 'c1').key, testOf(good, 'c1').key)
})

test('data moves from cable to cable, then disappears', () => {
  const there = { id: 'c1', reverse: false, text: 'PING', stop: false }
  const back = { id: 'c1', reverse: true, text: 'REPLY', stop: false }
  assert.deepEqual(momentOf([there, back], LEG_MS / 4), { id: 'c1', at: 0.25, back: false, text: 'PING', stopped: false })
  assert.deepEqual(momentOf([there, back], LEG_MS * 1.25), { id: 'c1', at: 0.75, back: true, text: 'REPLY', stopped: false })
  assert.equal(momentOf([there, back], LEG_MS * 2), null)
})

test('data waits in red at the far end of a wrong cable', () => {
  const stop = { id: 'c1', reverse: false, text: 'PING', stop: true }
  assert.equal(momentOf([stop], LEG_MS / 2).stopped, false)
  assert.deepEqual(momentOf([stop], LEG_MS + 10), { id: 'c1', at: 1, back: false, text: 'PING', stopped: true })
  assert.equal(momentOf([{ ...stop, reverse: true }], LEG_MS + 10).at, 0)
  assert.equal(momentOf([stop], LEG_MS + STOP_MS), null)
})
