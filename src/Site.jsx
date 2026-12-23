import { Component, Suspense, lazy, useEffect, useRef, useSyncExternalStore } from 'react'
import { startAccount, useAccount } from './lib/account.js'
import { AUTH_PAGES, ROUTES, parseHash } from './routes.js'
import Home from './pages/Home.jsx'

// Every page except the first one loads when it is needed.
const load = {
  topics: () => import('./pages/TopicsPage.jsx'),
  topic: () => import('./pages/TopicPage.jsx'),
  lesson: () => import('./pages/LessonPage.jsx'),
  machine: () => import('./pages/MachinePage.jsx'),
  bench: () => import('./pages/BenchPage.jsx'),
  subnet: () => import('./pages/SubnetPage.jsx'),
  auth: () => import('./pages/AuthPage.jsx'),
  account: () => import('./pages/AccountPage.jsx'),
  make: () => import('./pages/MakePage.jsx'),
  mine: () => import('./pages/MinePage.jsx'),
}
const PAGES = Object.fromEntries(Object.entries(load).map(([name, get]) => [name, lazy(get)]))

const NAV = [
  { label: 'Topics', href: ROUTES.topics, pages: ['topics', 'topic', 'lesson'] },
  { label: 'Linux machine', href: ROUTES.machine, pages: ['machine'] },
  { label: 'Network bench', href: ROUTES.bench, pages: ['bench', 'make', 'mine'] },
  { label: 'Subnet drill', href: ROUTES.subnet, pages: ['subnet'] },
]

// Pages that fill the window, so they have no footer.
const NO_FOOTER = ['bench', 'make', 'mine', ...AUTH_PAGES]

// Where to go after logging in: the page someone came from.
let lastPage = ROUTES.home

const subscribe = (notify) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

export default function Site() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const { page, id } = parseHash(hash)
  const main = useRef(null)
  const isAuth = AUTH_PAGES.includes(page)

  useEffect(startAccount, [])
  useEffect(() => {
    if (!isAuth) lastPage = hash || ROUTES.home
  }, [isAuth, hash])

  // Fetch the other pages once this one is ready, so that opening them is instant.
  useEffect(() => {
    const later = window.requestIdleCallback ?? ((run) => setTimeout(run, 1500))
    const cancel = window.cancelIdleCallback ?? clearTimeout
    // Offline: the page is fetched again, with a message, when it is opened.
    const handle = later(() => Object.values(load).forEach((get) => get().catch(() => {})))
    return () => cancel(handle)
  }, [])

  // A new page starts at its top, and screen readers continue from there.
  const shown = useRef(hash)
  useEffect(() => {
    if (shown.current === hash) return
    shown.current = hash
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [hash])

  const Page = PAGES[isAuth ? 'auth' : page]
  const fullScreen = page === 'machine'
  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }}>
        Skip to content
      </a>
      {!fullScreen && <Header page={page} />}
      <main id="main" ref={main} tabIndex={-1}>
        <LoadProblem key={isAuth ? 'auth' : hash}>
          <Suspense fallback={<p className="loading" role="status">Loading…</p>}>
            {page === 'home' && <Home />}
            {/* The machine keeps running while you switch between its labs, and the
                account forms share one picture. */}
            {Page && <Page key={fullScreen ? page : isAuth ? 'auth' : hash} id={id} {...(isAuth && { page, back: lastPage })} />}
            {page === 'missing' && <Missing />}
          </Suspense>
        </LoadProblem>
      </main>
      {!fullScreen && !NO_FOOTER.includes(page) && <Footer />}
    </>
  )
}

function Header({ page }) {
  return (
    <header className={`header${page === 'home' ? ' is-home' : ''}${AUTH_PAGES.includes(page) ? ' is-auth' : ''}`}>
      <div className="wrap header-row">
        <a className="logo" href={ROUTES.home} aria-label="CyberCIT home">
          <LogoMark />
          <span>
            Cyber<span className="logo-cit">CIT</span>
          </span>
        </a>
        {AUTH_PAGES.includes(page) ? (
          <a className="link header-skip" href={lastPage}>Continue without an account</a>
        ) : (
          <>
            <nav className="nav" aria-label="Main">
              {NAV.map((n) => (
                <a key={n.href} href={n.href} aria-current={n.pages.includes(page) ? 'page' : undefined}>
                  {n.label}
                </a>
              ))}
            </nav>
            <AccountLink page={page} />
          </>
        )}
      </div>
    </header>
  )
}

// The site works without an account, and without the server that keeps them. The link
// only shows when that server answers.
function AccountLink({ page }) {
  const { status, user } = useAccount()
  if (status === 'off') return null
  return (
    <div className="header-account">
      {status === 'guest' && <a className="link" href={ROUTES.login}>Log in</a>}
      {status === 'user' && (
        <a className="link" href={ROUTES.account} aria-current={page === 'account' ? 'page' : undefined}>
          <span className="sh-sr-only">Your account, </span>{user.name.split(' ')[0]}
        </a>
      )}
    </div>
  )
}

// A padlock whose body is the shield and whose keyhole is a network port. The port has
// no contacts here because they blur at this size; assets/home/logo.svg has them.
function LogoMark() {
  return (
    <svg width="28" height="34" viewBox="4 4 88 107" aria-hidden="true">
      <path fill="var(--logo)" d="M9 6H87a3 3 0 0 1 3 3V52C90 80 74 98 48 109 22 98 6 80 6 52V9a3 3 0 0 1 3-3z" />
      <path fill="none" stroke="#fff" strokeWidth="6.72" d="M29.52 49V40.6a18.48 18.48 0 0 1 36.96 0V49" />
      <path fill="#fff" d="M22 47H74a2 2 0 0 1 2 2V52C76 76 61.03 86.95 48 93.54C34.97 86.95 20 76 20 52V49a2 2 0 0 1 2-2z" />
      <path fill="var(--logo)" d="M32.04 54.56h31.92v14.7h-7.56v7.44h-16.8v-7.44h-7.56z" />
    </svg>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <p>
          CyberCIT is free, with or without an account. Without one, what you finish is saved only
          in this browser.
        </p>
        <p>
          Practice on the machines here or on your own. Never test a system without permission from
          its owner.
        </p>
      </div>
    </footer>
  )
}

export function Missing({ children = 'There is no page at this address.' }) {
  return (
    <div className="wrap page">
      <h1>Page not found</h1>
      <p className="lead">{children}</p>
      <p><a className="button" href={ROUTES.topics}>See all topics</a></p>
    </div>
  )
}

// A page that could not be downloaded, for example because the connection dropped.
class LoadProblem extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="wrap page">
        <h1>This page did not load</h1>
        <p className="lead">Check your internet connection, then load it again.</p>
        <button type="button" className="button" onClick={() => window.location.reload()}>Load again</button>
      </div>
    )
  }
}
