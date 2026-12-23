import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LAB_GUIDES } from '../src/data/labs.js'
import { createMachine } from '../src/lib/vm/machine.js'

const steps = LAB_GUIDES['networking-lab-1'].steps
const [version, listener, scan, service, range] = steps
const LISTEN = 'while true; do nc -n -lvp 7777; done'

function start({ listen = true } = {}) {
  const m = createMachine()
  const second = m.openTerminal()
  if (listen) m.run(second, LISTEN)
  return { m, second }
}

test('the lab has five steps and four test cases', () => {
  assert.equal(steps.length, 5)
  assert.equal(steps.filter((s) => s.testCase).length, 4)
})

test('every step fails on a fresh machine and says why', () => {
  const m = createMachine()
  for (const s of steps) {
    const r = s.check(m)
    assert.equal(r.pass, false, s.title)
    assert.ok(r.message.length > 10)
  }
})

test('running the commands shown in the lab passes every step', () => {
  const m = createMachine()
  const second = m.openTerminal()
  for (const s of steps) {
    for (const block of s.blocks.filter((b) => b.type === 'command')) {
      const id = block.terminal ?? 1
      m.run(id === 2 ? second : 1, block.text)
      if (m.getSnapshot().terminals[0].foreground?.type === 'editor') m.closeEditor(1)
    }
    const r = s.check(m)
    assert.equal(r.pass, true, `${s.title}: ${r.message}`)
  }
})

test('step 1 accepts -V too', () => {
  const m = createMachine()
  m.run(1, 'nmap -V')
  assert.equal(version.check(m).pass, true)
})

test('listener: wrong port and missing loop are explained', () => {
  const m = createMachine()
  m.run(1, 'while true; do nc -lvp 8888; done')
  assert.match(listener.check(m).message, /8888/)
  m.interrupt(1)
  m.run(1, 'nc -n -lvp 7777')
  assert.equal(listener.check(m).pass, false)
  assert.match(listener.check(m).message, /loop/)
})

test('saved scan: closed port, unsaved scan and forged file do not pass', () => {
  const a = start({ listen: false }).m
  a.run(1, 'nmap -v -p 7777 localhost > ~/project/nmap_scan_output.txt')
  assert.match(scan.check(a).message, /closed/)

  const b = start().m
  b.run(1, 'nmap -v -p 7777 localhost')
  assert.equal(scan.check(b).pass, false)
  b.run(1, 'echo "7777/tcp open cbt" > ~/project/nmap_scan_output.txt')
  assert.equal(scan.check(b).pass, false)
})

test('saved scan accepts 127.0.0.1, -oN, tee and a relative path', () => {
  for (const line of [
    'nmap -p 7777 127.0.0.1 > nmap_scan_output.txt',
    'nmap -p7777 localhost -oN nmap_scan_output.txt',
    'nmap -v -p 7777 localhost | tee nmap_scan_output.txt',
  ]) {
    const { m } = start()
    m.run(1, line)
    assert.equal(scan.check(m).pass, true, line)
  }
})

test('service scan without -sV is explained', () => {
  const { m } = start()
  m.run(1, 'nmap -v -p 7777 localhost > nmap_service_scan.txt')
  assert.match(service.check(m).message, /-sV/)
})

test('range scan must include this machine', () => {
  const { m } = start()
  m.run(1, 'sudo nmap -p 7777 172.18.0.5-9 > network_scan.txt')
  assert.match(range.check(m).message, /172\.18\.0\.3/)
  m.run(1, 'nmap -p 7777 172.18.0.1-10 > network_scan.txt')
  assert.equal(range.check(m).pass, true)
})

// ---- The other labs -----------------------------------------------------------

const TIGHT_POLICY = JSON.stringify({
  Statement: [{ Effect: 'Allow', Action: 's3:PutObject', Resource: 'arn:aws:s3:::school-backups/*' }],
})

for (const [id, guide] of Object.entries(LAB_GUIDES).filter(([key]) => key !== 'networking-lab-1')) {
  test(`${id}: fails on a fresh machine, passes with the commands it shows`, () => {
    const fresh = createMachine()
    for (const s of guide.steps) assert.equal(s.check(fresh).pass, false, s.title)

    const m = createMachine()
    for (const s of guide.steps) {
      for (const block of s.blocks.filter((b) => b.type === 'command')) {
        const seen = m.getSnapshot().terminals[0].lines.at(-1)?.key ?? -1
        m.run(1, block.text)
        if (m.getSnapshot().terminals[0].foreground?.type === 'editor') {
          m.saveEditor(1, TIGHT_POLICY)
          m.closeEditor(1)
        }
        const errors = m.getSnapshot().terminals[0].lines.filter((l) => l.key > seen && l.kind === 'err').map((l) => l.text)
        // These show an error on purpose.
        const expected = /^(cat \/etc\/shadow|\.\/check\.sh|sha256sum -c)/.test(block.text)
        if (!expected) assert.deepEqual(errors, [], block.text)
      }
      const r = s.check(m)
      assert.equal(r.pass, true, `${s.title}: ${r.message}`)
    }
  })
}
