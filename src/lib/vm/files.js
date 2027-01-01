// The simulated machine's files: a map from absolute path to
// { type: 'file' | 'dir', content, time, owner, mode }. In the functions, `root`
// means the command runs with sudo, which skips the permission checks.
// Functions that change files return an error message, or '' when they worked.

const parentOf = (path) => path.slice(0, path.lastIndexOf('/')) || '/'

const USER = 'student'
const ownerOf = (root) => (root ? 'root' : USER)

export function createFiles({ now, home, seed, folders = [] }) {
  const files = new Map()

  const addDir = (path, owner, mode = 0o755) => files.set(path, { type: 'dir', time: now(), owner, mode })
  // Folders on the way to a path that are not there yet.
  function addParents(path, owner) {
    const parent = parentOf(path)
    if (files.has(parent)) return
    if (parent !== '/') addParents(parent, owner)
    addDir(parent, parent.startsWith(`${home}/`) ? USER : owner)
  }
  for (const { path, owner, mode } of folders) {
    addParents(path, 'root')
    addDir(path, owner, mode)
  }
  for (const [path, file] of Object.entries(seed)) {
    const { content, owner = 'root', mode = 0o644 } = typeof file === 'string' ? { content: file } : file
    addParents(path, owner)
    files.set(path, { type: 'file', content, time: now(), owner, mode })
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

  // Whether the user may read a path: its own read bit, and every folder above it.
  function canRead(path, root = false) {
    if (root) return true
    const allows = (e, bit) => !e || Boolean(e.mode & (e.owner === USER ? bit * 64 : bit))
    if (!allows(entry(path), 4)) return false
    for (let dir = path; dir !== '/'; ) {
      dir = parentOf(dir)
      if (!allows(entry(dir), 1)) return false
    }
    return true
  }

  function readFile(path, { root = false } = {}) {
    if (path === '/dev/null') return { text: '' }
    if (!canRead(path, root)) return { error: 'Permission denied' }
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
    if (!canWrite(path, root)) return 'Permission denied'
    const e = entry(path)
    const locked = e?.type === 'file' && !root && !(e.owner === USER ? e.mode & 0o200 : e.mode & 0o002)
    return locked ? 'Permission denied' : ''
  }

  function writeFile(path, text, { append = false, root = false } = {}) {
    if (path === '/dev/null') return ''
    const e = entry(path)
    if (e?.type === 'dir') return 'Is a directory'
    const error = writeError(path, root)
    if (error) return error
    const content = append && e ? e.content + text : text
    files.set(path, {
      type: 'file', content, time: now(), owner: e?.owner ?? ownerOf(root), mode: e?.mode ?? 0o644,
    })
    return ''
  }

  function makeDir(path, { parents = false, root = false } = {}) {
    const error =
      (parents && !entry(parentOf(path)) && makeDir(parentOf(path), { parents, root })) ||
      writeError(path, root)
    if (!error) addDir(path, ownerOf(root))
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
      files.set(to + p.slice(from.length), { ...e, time: now(), owner: ownerOf(root) })
    }
    return ''
  }

  function move(from, to, { root = false } = {}) {
    if (!canWrite(from, root)) return 'Permission denied'
    return copy(from, to, { root }) || remove(from, { root })
  }

  function change(path, changes, { root = false } = {}) {
    const e = entry(path)
    if (!e) return 'No such file or directory'
    if (!root && e.owner !== USER) return 'Operation not permitted'
    files.set(path, { ...e, ...changes })
    return ''
  }

  function exportFiles() {
    return [...files.entries()].map(([path, e]) => [path, { ...e }])
  }

  function importFiles(entries) {
    if (!Array.isArray(entries) || entries.length === 0) return false
    files.clear()
    for (const [path, e] of entries) {
      if (typeof path === 'string' && e && (e.type === 'file' || e.type === 'dir')) {
        files.set(path, { ...e })
      }
    }
    return files.size > 0
  }

  return {
    entry, resolvePath, list, tree, glob, canRead, readFile, writeFile, makeDir, remove, copy, move, change,
    exportFiles, importFiles,
  }
}
