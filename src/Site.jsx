import { Component, Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore } from 'react'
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
  rack: () => import('./pages/RackPage.jsx'),
  subnet: () => import('./pages/SubnetPage.jsx'),
  auth: () => import('./pages/AuthPage.jsx'),
  account: () => import('./pages/AccountPage.jsx'),
  make: () => import('./pages/MakePage.jsx'),
  mine: () => import('./pages/MinePage.jsx'),
  share: () => import('./pages/SharedPage.jsx'),
}
const PAGES = Object.fromEntries(Object.entries(load).map(([name, get]) => [name, lazy(get)]))

const NAV = [
  { label: 'Topics', href: ROUTES.topics, pages: ['topics', 'topic', 'lesson'] },
  { label: 'Linux machine', href: ROUTES.machine, pages: ['machine'] },
  { label: 'Network bench', href: ROUTES.bench, pages: ['bench', 'make', 'mine', 'share'] },
  { label: 'Server rack', href: ROUTES.rack, pages: ['rack'] },
  { label: 'Subnet drill', href: ROUTES.subnet, pages: ['subnet'] },
]

// Pages that fill the window, so they have no footer.
const NO_FOOTER = ['bench', 'rack', 'make', 'mine', 'share', ...AUTH_PAGES]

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
  const [open, setOpen] = useState(false) // the menu on a phone
  const button = useRef(null)
  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || !open) return
    setOpen(false)
    button.current.focus()
  }
  return (
    <header
      className={`header${page === 'home' ? ' is-home' : ''}${AUTH_PAGES.includes(page) ? ' is-auth' : ''}`}
      onKeyDown={onKeyDown}
    >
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
            <button
              type="button"
              className="menu-button"
              ref={button}
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => setOpen(!open)}
            >
              {open ? 'Close' : 'Menu'}
            </button>
            <nav id="menu" className={`nav${open ? ' is-open' : ''}`} aria-label="Main" onClick={() => setOpen(false)}>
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

// The letters C, I and T make up a shield, and the I has a keyhole. The same shapes are
// in assets/home/logo.svg. docs/logo has files to use outside the site.
function LogoMark() {
  return (
    <svg width="29" height="34" viewBox="4 4 88 105" aria-hidden="true">
      <path fill="var(--logo)" d="M32 4H4V54C4 75.79 14.91 90.92 32 101.28V72H26C22 67 20 61 20 53V20H32zM64 4H92V20H86V79.19C82.2 86.26 76.74 92.23 70 97.25V20H64z" />
      <path fill="var(--logo-red)" fillRule="evenodd" d="M38 4H58V104.59C54.83 106.19 51.49 107.66 48 109C44.51 107.66 41.17 106.19 38 104.59zM48 30a6 6 0 0 0-3.1 11.1L42.8 56h10.4l-2.1-14.9A6 6 0 0 0 48 30z" />
    </svg>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <a className="logo" href={ROUTES.home} aria-label="CyberCIT home">
          <LogoMark />
          <span>
            Cyber<span className="logo-cit">CIT</span>
          </span>
        </a>
        <nav className="footer-nav" aria-label="Footer">
          {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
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
