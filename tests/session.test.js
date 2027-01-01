import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMachine } from '../src/lib/vm/machine.js'

test('machine exportState and importState preserve files, firewall, ran history, and processes', () => {
  const first = createMachine()
  first.run(1, 'echo hello-cybercit > ~/project/saved.txt')
  first.run(1, 'sudo ufw deny from 10.20.30.40')
  first.run(1, 'sudo ufw enable')
  first.run(1, 'kill 2391')

  const exported = JSON.parse(JSON.stringify(first.exportState()))

  const restored = createMachine()
  assert.equal(restored.importState(exported), true)
  assert.equal(restored.entry('/home/student/project/saved.txt')?.content, 'hello-cybercit\n')
  assert.equal(restored.firewall.enabled, true)
  assert.equal(restored.firewall.rules.some((r) => r.from === '10.20.30.40'), true)
  assert.equal(restored.processes.some((p) => p.pid === 2391), false)
  assert.equal(restored.ran().some((words) => words.includes('ufw')), true)
})

test('importState safely rejects empty or malformed input', () => {
  const machine = createMachine()
  assert.equal(machine.importState(null), false)
  assert.equal(machine.importState({}), false)
  assert.equal(machine.importState({ files: [] }), false)
})
