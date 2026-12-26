import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BENCH_TASKS } from '../src/data/benchTasks.js'
import { RACK_TASKS } from '../src/data/rackTasks.js'
import { ALL_LESSONS, TRACKS, TRACK_BY_ID, labCount, labIdsOf, nextLabId } from '../src/data/tracks.js'

const { networking, linux, grc, devices } = TRACK_BY_ID

test('only labs, bench tasks and rack tasks count', () => {
  assert.deepEqual(labIdsOf(networking), [
    ...BENCH_TASKS.map((t) => t.id), ...RACK_TASKS.map((t) => t.id), 'networking-lab-1',
  ])
  assert.deepEqual(labIdsOf(linux), ['linux-files', 'linux-permissions', 'linux-firewall'])
  const lessons = new Set(ALL_LESSONS.map((l) => l.id))
  assert.ok(TRACKS.flatMap(labIdsOf).every((id) => !lessons.has(id)))
})

test('lessons and own exercises do not add to the count', () => {
  const read = new Set([...ALL_LESSONS.map((l) => l.id), 'mine-12', 'something-old'])
  assert.equal(labCount(read).finished, 0)
  assert.deepEqual(labCount(new Set([...read, 'linux-files']), [linux]), { all: 3, finished: 1 })
})

test('the total covers every topic', () => {
  assert.equal(labCount(new Set()).all, TRACKS.flatMap(labIdsOf).length)
  const everything = new Set(TRACKS.flatMap(labIdsOf))
  const { all, finished } = labCount(everything)
  assert.equal(finished, all)
})

test('topics without labs have nothing to finish', () => {
  for (const t of [grc, devices]) {
    assert.deepEqual(labCount(new Set(t.lessons.map((l) => l.id)), [t]), { all: 0, finished: 0 })
    assert.equal(nextLabId(t, new Set()), null)
  }
})

test('the next lab is the first one that is not finished', () => {
  assert.equal(nextLabId(linux, new Set()), 'linux-files')
  assert.equal(nextLabId(linux, new Set(['linux-files', 'linux-firewall'])), 'linux-permissions')
  assert.equal(nextLabId(linux, new Set(labIdsOf(linux))), null)
})
