import { useSyncExternalStore } from 'react'
import { read, write } from './storage.js'

// Finished lessons, labs and tasks, by id. They are always kept in this browser. When
// someone is logged in, `owner` is the id of that account, and every change also waits
// in `pending` until lib/account.js has sent it.

const KEY = 'cybercit.done'
const OWNER = 'cybercit.owner'
const PENDING = 'cybercit.pending' // { owner, add: [], remove: [] }

const list = (value) => (Array.isArray(value) ? value.filter((x) => typeof x === 'string') : [])

const subscribers = new Set()
let done = new Set(list(read(KEY)))
let owner = read(OWNER)
let waiting = read(PENDING) // used only when nothing can be stored
let send = () => {}

function show(next) {
  done = next
  for (const notify of subscribers) notify()
}
function update(next) {
  write(KEY, [...next])
  show(next)
}

// ---- What still has to be sent ------------------------------------------------------

export const NOTHING = { add: [], remove: [] }

// The last thing someone did with an item is the one that counts.
export function queued(pending, { add = [], remove = [] }) {
  return {
    add: [...new Set([...pending.add, ...add])].filter((id) => !remove.includes(id)),
    remove: [...new Set([...pending.remove, ...remove])].filter((id) => !add.includes(id)),
  }
}
// What is left after `sent` arrived. A change made in the meantime stays.
export const unsent = (pending, sent) => ({
  add: pending.add.filter((id) => !sent.add.includes(id)),
  remove: pending.remove.filter((id) => !sent.remove.includes(id)),
})
export const applied = (saved, pending) =>
  new Set([...saved, ...pending.add].filter((id) => !pending.remove.includes(id)))

export function pendingOf(user) {
  const p = read(PENDING, waiting)
  return p?.owner === user ? { add: list(p.add), remove: list(p.remove) } : NOTHING
}
function setPending(user, { add, remove }) {
  waiting = add.length + remove.length > 0 ? { owner: user, add, remove } : null
  write(PENDING, waiting)
}
export const markSent = (user, sent) => setPending(user, unsent(pendingOf(user), sent))

// ---- Changes the visitor makes -------------------------------------------------------

function change(next, what) {
  update(next)
  if (owner === null) return
  setPending(owner, queued(pendingOf(owner), what))
  send()
}
export const markDone = (id) => {
  if (!done.has(id)) change(new Set([...done, id]), { add: [id] })
}
export const unmark = (id) => {
  if (done.has(id)) change(new Set([...done].filter((d) => d !== id)), { remove: [id] })
}
export const clearProgress = () => change(new Set(), { remove: [...done] })

// ---- Used by lib/account.js ----------------------------------------------------------

export const onChange = (run) => { send = run }
export const ownerOfProgress = () => owner

// What someone finished here before they logged in.
export const guestProgress = () => (owner === null ? [...done] : [])

// This browser now shows the progress of an account. `saved` is what the server has.
export function takeAccountProgress(user, saved) {
  // Finished without an account, in this browser: it goes along.
  if (owner === null && done.size > 0) {
    const missing = [...done].filter((id) => !saved.includes(id))
    if (missing.length > 0) setPending(user, queued(pendingOf(user), { add: missing }))
  }
  owner = user
  write(OWNER, user)
  update(applied(saved, pendingOf(user)))
}

// Logged out: the next person at this computer starts empty. Changes that were not sent
// yet wait for the same account to come back.
export function forgetAccountProgress() {
  if (owner === null) return
  owner = null
  write(OWNER, null)
  update(new Set())
}

// Another tab changed something.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === OWNER) owner = read(OWNER)
    if (e.key === KEY || e.key === null) show(new Set(list(read(KEY))))
  })
}

const subscribe = (notify) => {
  subscribers.add(notify)
  return () => subscribers.delete(notify)
}
export const useDone = () => useSyncExternalStore(subscribe, () => done)
