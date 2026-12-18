// Data the Django backend puts into each page (see the backend's api/views.py):
// { csrfToken, user, supabase: { url, publishableKey }, next, google, form: { values, errors } }. Under `npm run dev`
// there is no backend, so it is an empty object.
let cached

export function getPageData() {
  if (cached === undefined) {
    const el = document.getElementById('page-data')
    try {
      cached = el ? JSON.parse(el.textContent) : {}
    } catch {
      cached = {}
    }
  }
  return cached
}
