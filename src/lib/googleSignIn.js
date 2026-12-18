// Sign in with Google, through Supabase Auth.
//
// 1. startGoogleSignIn() sends the browser to Google (via Supabase Auth).
// 2. Google sends it back to /auth/callback/, where finishGoogleSignIn() turns
//    the one-time code into a Supabase access token.
// 3. The callback page posts that token to Django (/auth/google/), which checks
//    it with Supabase and signs the user in with its own session.
//
// Django puts the Supabase URL and publishable key into the page data. Without
// them (for example under `npm run dev`), Google sign-in is off.
import { getPageData } from './pageData.js'

// Where to go after signing in, and "Remember me", kept across the trip to Google.
const PENDING_KEY = 'cybercit-google-signin'

export const isGoogleSignInAvailable = () => Boolean(getPageData().supabase)

let clientPromise
function getClient() {
  const config = getPageData().supabase
  if (!config) return Promise.reject(new Error('Google sign-in is not configured.'))
  // Loaded only when needed, so other pages don't download supabase-js.
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(config.url, config.publishableKey, {
      auth: {
        flowType: 'pkce',
        // Only for the round trip to Google: Django keeps the real session.
        storage: window.sessionStorage,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }),
  )
  return clientPromise
}

export async function startGoogleSignIn({ next = '', remember = false } = {}) {
  const supabase = await getClient()
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ next, remember }))
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/auth/callback/` },
  })
  if (error) throw error
}

// Clears what supabase-js stored in this tab (its keys start with "sb-").
function forgetSupabaseSession() {
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith('sb-')) sessionStorage.removeItem(key)
  }
}

// On /auth/callback/: returns { accessToken, next, remember }, or throws an
// Error whose message can be shown to the user.
export async function finishGoogleSignIn(search = window.location.search) {
  const params = new URLSearchParams(search)
  const pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || '{}')
  sessionStorage.removeItem(PENDING_KEY)

  if (params.get('error')) {
    throw new Error(
      params.get('error') === 'access_denied'
        ? 'Google sign in was cancelled.'
        : 'Google sign in didn’t work. Please try again.',
    )
  }
  const code = params.get('code')
  if (!code) throw new Error('Google sign in didn’t finish. Please try again.')

  const supabase = await getClient()
  const { data, error } = await supabase.auth.exchangeCodeForSession(code)
  forgetSupabaseSession()
  if (error || !data?.session) {
    throw new Error('Google sign in didn’t work. Please try again.')
  }
  return {
    accessToken: data.session.access_token,
    next: pending.next || '',
    remember: Boolean(pending.remember),
  }
}
