// Loads the notes of a lesson when they are needed, and keeps them.

const topics = import.meta.glob(['../data/notes/*.js', '!../data/notes/blocks.js'], { import: 'default' })
const networking = import.meta.glob('../data/notes/networking/*.js', { import: 'default' })

const loaded = new Map()

export function loadNotes({ id, track, number }) {
  if (!loaded.has(id)) {
    const notes =
      track === 'networking'
        ? networking[`../data/notes/networking/${number}.js`]()
        : topics[`../data/notes/${track}.js`]().then((all) => all[number - 1])
    notes.catch(() => loaded.delete(id)) // a failed download can be tried again
    loaded.set(id, notes)
  }
  return loaded.get(id)
}
