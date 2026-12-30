import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lessonLength, readingMinutes } from '../src/lib/reading.js'

const words = (n) => Array(n).fill('word').join(' ')
const notes = (...blocks) => ({ sections: [{ id: 'one', title: '', blocks }] })
const question = { q: words(500), options: ['a', 'b'], answer: 0, why: words(500) }

test('reading time comes from the words that people read', () => {
  assert.equal(readingMinutes(notes({ type: 'p', text: words(800) })), 5)
  assert.equal(readingMinutes(notes({ type: 'table', caption: '', head: [words(160)], rows: [[words(160)]] })), 2)
})

test('a part of a minute counts as a whole one', () => {
  assert.equal(readingMinutes(notes({ type: 'p', text: words(170) })), 2)
})

test('a very short lesson still takes a minute', () => {
  assert.equal(readingMinutes(notes({ type: 'p', text: 'Hello' })), 1)
})

test('questions, descriptions of pictures and file names do not count', () => {
  const extra = [
    { type: 'image', src: words(900), alt: words(900) },
    { type: 'quiz', items: [question] },
    { type: 'practice', items: [{ q: words(900), a: words(900) }] },
  ]
  assert.equal(readingMinutes(notes({ type: 'p', text: words(320) }, ...extra)), 2)
})

test('the length says how many questions follow', () => {
  const text = { type: 'p', text: words(320) }
  assert.equal(lessonLength(notes(text)), '2 min read')
  assert.equal(lessonLength(notes(text, { type: 'quiz', items: [question] })), '2 min read, then 1 question')
  assert.equal(lessonLength(notes(text, { type: 'quiz', items: [question, question] })), '2 min read, then 2 questions')
})
