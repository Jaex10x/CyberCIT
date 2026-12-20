import { Buffer } from 'node:buffer'
import fs from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import path from 'node:path'
import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// The Django backend (CyberCIt-backend, `python manage.py runserver`).
const DEFAULT_BACKEND = 'http://127.0.0.1:8000'

// Answers "up" or "down": whether Django is running.
const DJANGO_STATUS_PATH = '/__django-status'

// Added to pages loaded while Django is down. They have no CSRF token, so their
// forms would fail with "CSRF token missing" once Django is up. Reload them then.
const RELOAD_WHEN_DJANGO_IS_UP = `<script type="module">
  const timer = setInterval(async () => {
    const status = await fetch('${DJANGO_STATUS_PATH}').then((r) => r.text()).catch(() => 'down')
    if (status !== 'up') return
    clearInterval(timer)
    location.replace(location.href)
  }, 1000)
</script>`

const PAGE_DATA_RE = /<script id="page-data" type="application\/json">[\s\S]*?<\/script>/

// Under `npm run dev`, Django still owns the pages: forms post to it (/login/,
// /signup/, /logout/ ...) and it puts the page data (CSRF token, user, form
// errors) into each page. This sends page loads and form posts to Django, then
// moves its page data into Vite's own index.html, so hot reload keeps working.
// The Host header is kept, so Django's CSRF check sees the page's own origin.
// If Django is not running, pages load without page data, and reload once it is.
function djangoDevBridge(backend) {
  const target = new URL(backend)

  // Requests Django should answer: form posts, page navigations, and its own
  // admin and static files. Vite keeps its modules, assets and dev tools.
  function forDjango(req) {
    const { pathname } = new URL(req.url, 'http://dev')
    if (pathname.startsWith('/@') || pathname.startsWith('/__')) return false
    if (pathname.startsWith('/admin/') || pathname.startsWith('/static/')) return true
    if (req.method !== 'GET' && req.method !== 'HEAD') return true
    const isPage = req.headers['sec-fetch-dest'] === 'document' || req.headers.accept?.includes('text/html')
    return isPage && !path.extname(pathname)
  }

  return {
    name: 'django-dev-bridge',
    apply: 'serve',
    configureServer(server) {
      // Vite's own index.html, with extra tags at the end of its <head>.
      async function renderIndex(req, headTags) {
        const index = fs.readFileSync(path.join(server.config.root, 'index.html'), 'utf8')
        const html = await server.transformIndexHtml(req.originalUrl ?? req.url, index)
        return html.replace('</head>', () => `${headTags}\n</head>`)
      }

      server.middlewares.use(DJANGO_STATUS_PATH, (req, res) => {
        const socket = net.connect(Number(target.port) || 80, target.hostname)
        const answer = (status) => {
          socket.destroy()
          res.setHeader('Cache-Control', 'no-store')
          res.end(status)
        }
        socket.once('connect', () => answer('up'))
        socket.once('error', () => answer('down'))
      })

      server.middlewares.use((req, res, next) => {
        if (!forDjango(req)) return next()

        const headers = { ...req.headers }
        delete headers['accept-encoding'] // Plain text, so the page data can be read.
        const upstream = http.request(
          {
            hostname: target.hostname,
            port: target.port || 80,
            method: req.method,
            path: req.url,
            headers,
          },
          (djangoRes) => {
            const chunks = []
            djangoRes.on('data', (c) => chunks.push(c))
            djangoRes.on('end', async () => {
              const body = Buffer.concat(chunks)
              const pageData = djangoRes.headers['content-type']?.includes('text/html')
                ? body.toString('utf8').match(PAGE_DATA_RE)?.[0]
                : undefined
              if (!pageData) {
                // Redirects, the admin, static files, errors: pass them through.
                res.writeHead(djangoRes.statusCode, djangoRes.headers)
                return res.end(body)
              }
              try {
                const html = await renderIndex(req, pageData)
                const outHeaders = { ...djangoRes.headers }
                delete outHeaders['content-length']
                res.writeHead(djangoRes.statusCode, outHeaders)
                res.end(html)
              } catch (err) {
                next(err)
              }
            })
          },
        )
        upstream.on('error', async () => {
          if (req.method === 'GET' || req.method === 'HEAD') {
            if (path.extname(new URL(req.url, 'http://dev').pathname)) return next()
            try {
              const html = await renderIndex(req, RELOAD_WHEN_DJANGO_IS_UP)
              res.setHeader('Content-Type', 'text/html; charset=utf-8')
              res.setHeader('Cache-Control', 'no-store')
              return res.end(html)
            } catch (err) {
              return next(err)
            }
          }
          res.statusCode = 502
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(
            `The Django backend is not running at ${backend}.\n` +
              'Start it in the CyberCIt-backend folder with: python manage.py runserver',
          )
        })
        req.pipe(upstream)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    // Django serves the build's files under /static/ (see the backend's settings.py).
    base: command === 'build' ? '/static/' : '/',
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react(), djangoDevBridge(env.DJANGO_BACKEND || DEFAULT_BACKEND)],
  }
})
