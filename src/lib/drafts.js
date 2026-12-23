import { read, write } from './storage.js'

// Exercises that someone is still making, by exercise id, or "new". They survive a
// reload, and the way through the sign up page.

const KEY = 'cybercit.drafts'

export const draftOf = (id) => read(KEY, {})[id] ?? null
export const saveDraft = (id, draft) => write(KEY, { ...read(KEY, {}), [id]: draft })
export function dropDraft(id) {
  const drafts = read(KEY, {})
  delete drafts[id]
  write(KEY, drafts)
}
export const forgetDrafts = () => write(KEY, null)
