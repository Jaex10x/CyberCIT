import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { test } from 'node:test'
import { BENCH_TASKS } from '../src/data/benchTasks.js'
import { LAB_GUIDES } from '../src/data/labs.js'
import { RACK_TASKS } from '../src/data/rackTasks.js'
import { AREAS, TRACKS } from '../src/data/tracks.js'

// Images are imported by the notes; Node only needs a name for them.
registerHooks({
  load: (url, context, next) =>
    /\.(svg|webp|png|jpg)$/.test(url) ? { format: 'module', source: 'export default "image"', shortCircuit: true } : next(url, context),
})

const BLOCKS = ['p', 'example', 'image', 'list', 'terms', 'layerStack', 'encapsulation', 'layerCards', 'table', 'callout', 'ipBits', 'worked', 'practice', 'code', 'quiz']

function checkSections(name, { sections }) {
  assert.ok(sections.length >= 2, `${name} has sections`)
  assert.equal(new Set(sections.map((s) => s.id)).size, sections.length, `${name}: section ids are unique`)
  for (const s of sections) {
    for (const b of s.blocks) {
      assert.ok(BLOCKS.includes(b.type), `${name}: block ${b.type}`)
      if (b.type === 'table') for (const r of b.rows) assert.equal(r.length, b.head.length, `${name}: ${b.caption}`)
      if (b.type === 'quiz') {
        for (const q of b.items) assert.ok(q.options[q.answer] && q.why, `${name}: ${q.q}`)
      }
    }
  }
}

for (const track of TRACKS) {
  test(`${track.id}: every lesson has notes, every lab exists`, async () => {
    if (track.id === 'networking') {
      assert.equal(readdirSync('src/data/notes/networking').length, track.lessons.length)
      for (const l of track.lessons) checkSections(l.id, (await import(`../src/data/notes/networking/${l.number}.js`)).default)
    } else {
      const { default: notes } = await import(`../src/data/notes/${track.id}.js`)
      assert.equal(notes.length, track.lessons.length)
      notes.forEach((n, i) => {
        checkSections(track.lessons[i].id, n)
        assert.equal(n.sections.at(-1).title, 'Check yourself')
      })
    }
    for (const id of track.labs) assert.equal(LAB_GUIDES[id]?.track, track.id, id)
    assert.ok(AREAS.some((a) => a.pair === track.pair))
  })
}

test('every lab is listed under its topic, and ids are unique', () => {
  const listed = TRACKS.flatMap((t) => t.labs)
  assert.deepEqual([...listed].sort(), Object.keys(LAB_GUIDES).sort())
  const all = [...listed, ...BENCH_TASKS.map((t) => t.id), ...RACK_TASKS.map((t) => t.id), ...TRACKS.flatMap((t) => t.lessons.map((l) => l.id))]
  assert.equal(new Set(all).size, all.length)
})
