// Pages live behind the # in the address, so the site works on any static host.

export const ROUTES = {
  home: '#/',
  topics: '#/topics',
  topic: (id) => `#/topic/${id}`,
  lesson: (id) => `#/lesson/${id}`,
  machine: '#/machine',
  lab: (id) => `#/machine/${id}`,
  bench: '#/bench',
  task: (id) => `#/bench/${id}`,
  rack: '#/rack',
  rackTask: (id) => `#/rack/${id}`,
  subnet: '#/subnet',
  signup: '#/signup',
  login: '#/login',
  forgot: '#/forgot',
  account: '#/account',
  make: '#/make',
  edit: (id) => `#/make/${id}`,
  mine: (id) => `#/mine/${id}`,
  share: (encoded) => `#/share/${encoded}`,
}

// One form at a time, next to the same picture.
export const AUTH_PAGES = ['signup', 'login', 'forgot', 'reset']
const PAGES = ['topics', 'topic', 'lesson', 'machine', 'bench', 'rack', 'subnet', 'account', 'make', 'mine', 'share', ...AUTH_PAGES]

// Addresses from before the redesign.
const OLD = { courses: 'topics', practice: 'topics', playground: 'machine', lab: 'machine' }

// "#/lesson/linux-2" → { page: 'lesson', id: 'linux-2' }. The link in a password email
// has two parts: "#/reset/MQ/c1x-9f" → { page: 'reset', id: 'MQ/c1x-9f' }
export function parseHash(hash) {
  const [name = '', ...rest] = hash.replace(/^#\/?/, '').split('/')
  const id = name === 'reset' ? rest.join('/') : rest[0] ?? ''
  const page = OLD[name] ?? name
  if (page === '') return { page: 'home', id: '' }
  return PAGES.includes(page) ? { page, id } : { page: 'missing', id: '' }
}

// The addresses Django used for its own pages, before the site had the # pages.
const DJANGO = { login: ROUTES.login, signup: ROUTES.signup, home: ROUTES.account }
export const hashOfPath = (pathname) => {
  const name = pathname.replace(/\/$/, '').split('/').pop()
  return Object.hasOwn(DJANGO, name) ? DJANGO[name] : null
}
