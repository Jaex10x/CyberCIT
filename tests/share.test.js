import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decodeExercise, encodeExercise, shareIdOf } from '../src/lib/net/share.js'
import { connect, createDevice } from '../src/lib/net/sim.js'

function sampleExercise(overrides = {}) {
  const pc1 = createDevice('pc', { id: 'PC1', x: 200, y: 200, ports: { Fa0: { ip: '192.168.1.10', mask: '255.255.255.0' } } })
  const pc2 = createDevice('pc', { id: 'PC2', x: 600, y: 200, ports: { Fa0: { ip: '192.168.1.20', mask: '255.255.255.0' } } })
  const { net } = connect({ devices: [pc1, pc2], cables: [] }, { device: 'PC1', port: 'Fa0' }, { device: 'PC2', port: 'Fa0' }, 'crossover')
  return {
    title: 'Connect two lab PCs — Room 302',
    brief: 'Use the right cable so PC1 can ping PC2.',
    net,
    goals: [{ type: 'ping', from: 'PC1', to: 'PC2' }],
    remove: ['cables'],
    ...overrides,
  }
}

test('encode and decode preserve a valid exercise including UTF-8 text', () => {
  const original = sampleExercise()
  const encoded = encodeExercise(original)
  assert.ok(/^[A-Za-z0-9_-]+$/.test(encoded), 'must be URL-safe base64')
  const result = decodeExercise(encoded)
  assert.equal(result.ok, true, result.error)
  assert.equal(result.exercise.title, original.title)
  assert.equal(result.exercise.brief, original.brief)
  assert.equal(result.exercise.id, shareIdOf(encoded))
  assert.deepEqual(result.exercise.goals, original.goals)
  assert.deepEqual(result.exercise.remove, original.remove)
  assert.equal(result.exercise.net.devices.length, 2)
  assert.equal(result.exercise.net.cables.length, 1)
})

test('shareIdOf is deterministic and compact', () => {
  const encoded = encodeExercise(sampleExercise())
  assert.equal(shareIdOf(encoded), shareIdOf(encoded))
  assert.match(shareIdOf(encoded), /^share-[0-9a-f]{8}$/)
})

test('decodeExercise rejects malformed, invalid, or unsolvable links', () => {
  assert.equal(decodeExercise('').ok, false)
  assert.equal(decodeExercise('not-valid-base64!!!').ok, false)
  const missingTitle = encodeExercise(sampleExercise({ title: '' }))
  assert.equal(decodeExercise(missingTitle).ok, false)
  const badGoals = encodeExercise(sampleExercise({ goals: [] }))
  assert.equal(decodeExercise(badGoals).ok, false)
  const nothingRemoved = encodeExercise(sampleExercise({ remove: [] }))
  assert.equal(decodeExercise(nothingRemoved).ok, false)
  const badCable = sampleExercise()
  badCable.net.cables[0].a.port = 'NOPE'
  assert.equal(decodeExercise(encodeExercise(badCable)).ok, false)
})
