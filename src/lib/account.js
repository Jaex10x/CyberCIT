import { useSyncExternalStore } from 'react'
import { api } from './api.js'
import {
  forgetAccountProgress, guestProgress, markSent, onChange, ownerOfProgress, pendingOf, takeAccountProgress,
} from './progress.js'
import { forgetDrafts } from './drafts.js'

// Who is logged in. status: 'loading', 'guest', 'user', or 'off' when the site runs
// without its server. Everything except accounts works then.

let account = { status: 'loading', user: null }
const subscribers = new Set()

function set(status, user = null) {
  account = { status, user }
  for (const notify of subscribers) notify()
}
const subscribe = (notify) => {
  subscribers.add(notify)
  return () => subscribers.delete(notify)
}
export const useAccount = () => useSyncExternalStore(subscribe, () => account)

function enter({ user, done }) {
  if (ownerOfProgress() !== null && ownerOfProgress() !== user.id) forgetAccountProgress()
  takeAccountProgress(user.id, done)
  set('user', user)
  sendProgress()
}

// The session ended by itself.
export function sessionEnded() {
  forgetAccountProgress()
  set('guest')
}

async function check() {
  const { ok, body } = await api('GET', 'me/')
  if (!ok || !('user' in body)) return set('off')
  if (body.user) return enter(body)
  if (ownerOfProgress() !== null) forgetDrafts() // logged out since the last visit
  sessionEnded()
}

let started = false
export function startAccount() {
  if (started) return
  started = true
  onChange(sendProgress)
  check()
  window.addEventListener('online', () => (account.status === 'user' ? sendProgress() : check()))
  // Another tab logged in or out.
  window.addEventListener('storage', (e) => e.key === 'cybercit.owner' && check())
}

let sending = false
async function sendProgress() {
  const user = account.user?.id
  if (sending || !user) return
  const batch = pendingOf(user)
  if (batch.add.length + batch.remove.length === 0) return
  sending = true
  const { ok, status } = await api('POST', 'progress/', batch)
  sending = false
  if (ok) {
    markSent(user, batch)
    sendProgress() // something may have changed in the meantime
  } else if (status === 401) sessionEnded()
  // Otherwise it stays in `pending` and goes along with the next change or visit.
}

// ---- Forms: each answers with { ok, errors, user } ------------------------------------

export async function signUp({ name, email, password }) {
  const { ok, body, errors } = await api('POST', 'signup/', { name, email, password, done: guestProgress() })
  if (ok) enter(body)
  return { ok, errors, user: body?.user }
}

export async function logIn({ email, password, remember }) {
  const { ok, body, errors } = await api('POST', 'login/', { email, password, remember, done: guestProgress() })
  if (ok) enter(body)
  return { ok, errors, user: body?.user }
}

export async function logOut() {
  const user = account.user?.id
  const batch = pendingOf(user)
  if (batch.add.length + batch.remove.length > 0) {
    const { ok } = await api('POST', 'progress/', batch)
    if (ok) markSent(user, batch)
  }
  const { ok, errors } = await api('POST', 'logout/')
  if (ok) {
    forgetDrafts()
    sessionEnded()
  }
  return { ok, errors }
}

export const askForReset = (email) => api('POST', 'password/forgot/', { email })
export const resetPassword = (uid, token, password) => api('POST', 'password/reset/', { uid, token, password })
