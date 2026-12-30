import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { test } from 'node:test'
import { BENCH_TASKS } from '../src/data/benchTasks.js'
import { LAB_GUIDES } from '../src/data/labs.js'
import { OVERVIEWS } from '../src/data/overviews.js'
import { RACK_TASKS } from '../src/data/rackTasks.js'
import { ALL_LESSONS, AREAS, LESSON_BY_ID, TRACKS } from '../src/data/tracks.js'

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
        assert.equal(new Set(b.items.map((q) => q.q)).size, b.items.length, `${name}: questions are different`)
        for (const q of b.items) {
          assert.ok(q.options[q.answer] && q.why, `${name}: ${q.q}`)
          assert.equal(new Set(q.options).size, q.options.length, `${name}: options of ${q.q}`)
        }
      }
    }
  }
}

for (const track of TRACKS) {
  test(`${track.id}: every lesson has notes, every lab exists`, async () => {
    if (track.id === 'networking') {
      assert.equal(readdirSync('src/data/notes/networking').length, track.lessons.length)
      for (const l of track.lessons) {
        const { default: notes } = await import(`../src/data/notes/networking/${l.number}.js`)
        checkSections(l.id, notes)
        const last = notes.sections.at(-1)
        assert.equal(last.title, 'Check yourself', l.id)
        const { type, items } = last.blocks[0]
        assert.equal(type, 'quiz', l.id)
        assert.equal(items.length, 5, l.id)
        assert.ok(new Set(items.map((q) => q.answer)).size > 1, `${l.id}: the right answer moves around`)
      }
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

test('every lesson says what you learn and what to read first', () => {
  assert.deepEqual(Object.keys(OVERVIEWS).sort(), ALL_LESSONS.map((l) => l.id).sort())
  for (const [id, { goals, before }] of Object.entries(OVERVIEWS)) {
    assert.ok(goals.length === 2 || goals.length === 3, `${id}: 2 or 3 goals`)
    assert.equal(new Set(goals).size, goals.length, `${id}: goals are different`)
    assert.ok(before.length <= 2, `${id}: at most 2 lessons to read first`)
    for (const b of before) assert.ok(LESSON_BY_ID[b], `${id}: ${b} exists`)
  }
})

test('what to read first never leads in a circle', () => {
  const visit = (id, path) => {
    assert.ok(!path.includes(id), [...path, id].join(' > '))
    for (const b of OVERVIEWS[id].before) visit(b, [...path, id])
  }
  for (const id of Object.keys(OVERVIEWS)) visit(id, [])
})
