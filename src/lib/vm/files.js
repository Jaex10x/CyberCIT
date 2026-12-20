// The simulated machine's files: a map from absolute path to
// { type: 'file' | 'dir', content, time, root }, `root` meaning owned by root.
// Functions that change files return an error message, or '' when they worked.

const parentOf = (path) => path.slice(0, path.lastIndexOf('/')) || '/'

export function createFiles({ now, home, seed }) {
  const files = new Map()

  const addDir = (path, root) => files.set(path, { type: 'dir', time: now(), root })
  for (const dir of ['/', '/etc', '/home', '/usr', '/usr/bin', '/var']) addDir(dir, true)
  for (const dir of ['/tmp', home, `${home}/project`]) addDir(dir, false)
  for (const [path, content] of Object.entries(seed)) {
    files.set(path, { type: 'file', content, time: now(), root: true })
  }

  const entry = (path) => files.get(path) ?? null

  function resolvePath(cwd, path) {
    const parts = []
    for (const part of (path.startsWith('/') ? path : `${cwd}/${path}`).split('/')) {
      if (part === '..') parts.pop()
      else if (part && part !== '.') parts.push(part)
    }
    return `/${parts.join('/')}`
  }

  // What is directly inside a folder, sorted by name.
  function list(dir) {
    const prefix = dir === '/' ? '/' : `${dir}/`
    return [...files]
      .map(([path, e]) => ({ path, name: path.slice(prefix.length), entry: e }))
      .filter(({ path, name }) => path.startsWith(prefix) && name && !name.includes('/'))
      .sort((a, b) => (a.name < b.name ? -1 : 1))
  }

  // A path and everything inside it.
  const tree = (path) => [...files].filter(([p]) => p === path || p.startsWith(`${path}/`))

  // "*.txt" or "logs/*": a star in the last part of a path.
  function glob(cwd, pattern) {
    const cut = pattern.lastIndexOf('/') + 1
    const dir = pattern.slice(0, cut)
    const name = pattern.slice(cut)
    const parts = name.split(/\*+/).map((s) => s.replace(/[\\^$.+?()[\]{}|]/g, '\\$&'))
    const re = new RegExp(`^${parts.join('.*')}$`)
    return list(resolvePath(cwd, dir || '.'))
      .filter((i) => re.test(i.name) && i.name.startsWith('.') === name.startsWith('.'))
      .map((i) => dir + i.name)
  }

  function readFile(path) {
    if (path === '/dev/null') return { text: '' }
    const e = entry(path)
    if (!e) return { error: 'No such file or directory' }
    return e.type === 'dir' ? { error: 'Is a directory' } : { text: e.content }
  }

  const canWrite = (path, root) =>
    root || [home, '/tmp'].some((dir) => path.startsWith(`${dir}/`))

  function writeError(path, root) {
    const parent = entry(parentOf(path))
    if (!parent) return 'No such file or directory'
    if (parent.type !== 'dir') return 'Not a directory'
    return canWrite(path, root) ? '' : 'Permission denied'
  }

  function writeFile(path, text, { append = false, root = false } = {}) {
    if (path === '/dev/null') return ''
    const e = entry(path)
    if (e?.type === 'dir') return 'Is a directory'
    const error = writeError(path, root)
    if (error) return error
    const content = append && e ? e.content + text : text
    files.set(path, { type: 'file', content, time: now(), root: e?.root ?? root })
    return ''
  }

  function makeDir(path, { parents = false, root = false } = {}) {
    const error =
      (parents && !entry(parentOf(path)) && makeDir(parentOf(path), { parents, root })) ||
      writeError(path, root)
    if (!error) addDir(path, root)
    return error
  }

  function remove(path, { root = false } = {}) {
    if (!canWrite(path, root)) return 'Permission denied'
    for (const [p] of tree(path)) files.delete(p)
    return ''
  }

  function copy(from, to, { root = false } = {}) {
    const error = writeError(to, root)
    if (error) return error
    if (entry(to)?.type === 'dir') return 'Is a directory'
    for (const [p, e] of tree(from)) {
      files.set(to + p.slice(from.length), { ...e, time: now(), root })
    }
    return ''
  }

  function move(from, to, { root = false } = {}) {
    if (!canWrite(from, root)) return 'Permission denied'
    return copy(from, to, { root }) || remove(from, { root })
  }

  return { entry, resolvePath, list, glob, readFile, writeFile, makeDir, remove, copy, move }
}
