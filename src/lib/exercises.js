import { useEffect, useSyncExternalStore } from 'react'
import { sessionEnded, useAccount } from './account.js'
import { api } from './api.js'
import { unmark } from './progress.js'

// The exercises someone made. state: 'loading', 'ready' or 'failed'.

const EMPTY = { owner: null, state: 'loading', list: [] }
let store = EMPTY
const subscribers = new Set()

function set(next) {
  store = next
  for (const notify of subscribers) notify()
}
const subscribe = (notify) => {
  subscribers.add(notify)
  return () => subscribers.delete(notify)
}

async function call(...request) {
  const result = await api(...request)
  if (result.status === 401) sessionEnded()
  return result
}

export async function loadExercises(owner) {
  set({ owner, state: 'loading', list: [] })
  const { ok, body } = await call('GET', 'exercises/')
  if (store.owner === owner) set({ owner, state: ok ? 'ready' : 'failed', list: ok ? body.exercises : [] })
}

export function useExercises() {
  const { user } = useAccount()
  const current = useSyncExternalStore(subscribe, () => store)
  const id = user?.id ?? null
  useEffect(() => {
    if (id !== null && store.owner !== id) loadExercises(id)
  }, [id])
  return current.owner === id ? current : EMPTY
}

// → { ok, errors, exercise }. Without an id it is a new exercise.
export async function saveExercise(id, data) {
  const { ok, body, errors } = await (id ? call('PUT', `exercises/${id}/`, data) : call('POST', 'exercises/', data))
  if (!ok) return { ok, errors }
  const { exercise } = body
  const list = id ? store.list.map((e) => (e.id === exercise.id ? exercise : e)) : [exercise, ...store.list]
  if (store.state === 'ready') set({ ...store, list })
  if (id) unmark(`mine-${id}`) // it is a different exercise now
  return { ok, errors, exercise }
}

export async function deleteExercise(id) {
  const { ok, status, errors } = await call('DELETE', `exercises/${id}/`)
  if (!ok && status !== 404) return { ok, errors }
  set({ ...store, list: store.list.filter((e) => e.id !== id) })
  unmark(`mine-${id}`)
  return { ok: true, errors: {} }
}
