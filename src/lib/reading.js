// How long a lesson takes, calculated from its notes, so it stays right when they change.

const WORDS_PER_MINUTE = 160 // slower than a story: there are new words, tables and diagrams

// Not text on the page, or something that people do instead of read.
const NOT_TEXT = new Set(['type', 'id', 'src', 'alt', 'width', 'height'])
const TO_DO = ['quiz', 'practice']

function countWords(value) {
  if (typeof value === 'string') return value.split(/\s+/).filter(Boolean).length
  if (Array.isArray(value)) return value.reduce((n, v) => n + countWords(v), 0)
  if (value === null || typeof value !== 'object' || TO_DO.includes(value.type)) return 0
  return Object.entries(value).reduce((n, [key, v]) => (NOT_TEXT.has(key) ? n : n + countWords(v)), 0)
}

export const readingMinutes = ({ sections }) =>
  Math.max(1, Math.ceil(countWords(sections) / WORDS_PER_MINUTE))

// "9 min read, then 5 questions"
export function lessonLength(notes) {
  const questions = notes.sections
    .flatMap((s) => s.blocks)
    .reduce((n, b) => (b.type === 'quiz' ? n + b.items.length : n), 0)
  const read = `${readingMinutes(notes)} min read`
  return questions === 0 ? read : `${read}, then ${questions} ${questions === 1 ? 'question' : 'questions'}`
}
