// Short ways to write lesson blocks. LessonPage.jsx draws them; the block types are
// described at the top of pages/LessonPage.jsx.

const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const lesson = (...sections) => ({ sections })
// A text is a paragraph; anything else is a block.
export const section = (title, ...blocks) => ({
  id: slug(title),
  title,
  blocks: blocks.map((b) => (typeof b === 'string' ? { type: 'p', text: b } : b)),
})
export const list = (...items) => ({ type: 'list', items })
export const steps = (...items) => ({ type: 'list', ordered: true, items })
export const terms = (...items) => ({ type: 'terms', items: items.map(([term, text]) => ({ term, text })) })
export const table = (caption, head, ...rows) => ({ type: 'table', caption, head, rows })
export const example = (text) => ({ type: 'example', text })
export const callout = (title, text) => ({ type: 'callout', title, text })
export const code = (text, caption) => ({ type: 'code', text, caption })
export const diagram = (src, width, height, alt) => ({ type: 'image', diagram: true, src, width, height, alt })
// quiz([question, [options], index of the right one, why])
export const quiz = (...items) => section('Check yourself', {
  type: 'quiz',
  items: items.map(([q, options, answer, why]) => ({ q, options, answer, why })),
})
