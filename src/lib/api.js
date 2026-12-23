// Requests to the account server (Django, under /api/ of the same address).

export const NO_ANSWER = 'CyberCIT did not answer. Check your internet connection, then try again.'
const STALE = 'That did not work. Reload the page, then try again.'

const csrfToken = () => /(?:^|; )csrftoken=([^;]+)/.exec(document.cookie)?.[1] ?? ''

async function request(method, path, data) {
  try {
    const response = await fetch(`/api/${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(method !== 'GET' && { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken() }),
      },
      body: data && JSON.stringify(data),
      keepalive: method !== 'GET' && JSON.stringify(data ?? '').length < 50_000, // finishes when the tab closes
    })
    const isJson = response.headers.get('Content-Type')?.includes('application/json')
    return { status: response.status, body: isJson ? await response.json() : null }
  } catch {
    return { status: 0, body: null }
  }
}

// → { ok, status, body, errors }. `errors` maps a field to its message; "form" is for
// the whole form. A body of null means that something else than the server answered.
export async function api(method, path, data) {
  if (method !== 'GET' && !csrfToken()) await request('GET', 'me/')
  let result = await request(method, path, data)
  if (result.status === 403 && !result.body) {
    await request('GET', 'me/') // a new token, then once more
    result = await request(method, path, data)
  }
  const { status, body } = result
  const ok = status >= 200 && status < 300 && body !== null
  return { ok, status, body, errors: ok ? {} : body?.errors ?? { form: status === 403 ? STALE : NO_ANSWER } }
}
