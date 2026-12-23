import { fail, flagsOf, lines, ok, readInput, splitLines } from './cli.js'
import { md5, sha1, sha256 } from './hash.js'

// More programs for the simulated machine: permissions, text tools, processes,
// network clients and security tools. Same shape as in commands.js.

// ---- Permissions -------------------------------------------------------------

export function modeText({ type, mode }) {
  const bits = [6, 3, 0].map((shift, i) => {
    const b = (mode >> shift) & 7
    const special = mode & [0o4000, 0o2000, 0o1000][i]
    const x = special ? (b & 1 ? 'sst'[i] : 'SST'[i]) : b & 1 ? 'x' : '-'
    return `${b & 4 ? 'r' : '-'}${b & 2 ? 'w' : '-'}${x}`
  })
  return `${type === 'dir' ? 'd' : '-'}${bits.join('')}`
}

// "600", "u+x", "go-rwx,u=rw" → the new mode, or null.
function newMode(spec, mode) {
  if (/^[0-7]{3,4}$/.test(spec)) return parseInt(spec, 8)
  for (const part of spec.split(',')) {
    const m = /^([ugoa]*)([-+=])([rwxs]*)$/.exec(part)
    if (!m) return null
    const who = !m[1] || m[1].includes('a') ? 'ugo' : m[1]
    let mask = 0
    let all = 0
    for (const w of who) {
      const shift = { u: 6, g: 3, o: 0 }[w]
      all |= 7 << shift
      for (const p of m[3]) {
        if (p === 's') mask |= { u: 0o4000, g: 0o2000, o: 0 }[w]
        else mask |= { r: 4, w: 2, x: 1 }[p] << shift
      }
    }
    if (m[2] === '+') mode |= mask
    else if (m[2] === '-') mode &= ~mask
    else mode = (mode & ~all) | mask
  }
  return mode
}

function onFiles(name, { machine, term, root }, files, recursive, changesOf) {
  let err = ''
  for (const file of files) {
    const path = machine.resolvePath(term, file)
    if (!machine.entry(path)) {
      err += `${name}: cannot access '${file}': No such file or directory\n`
      continue
    }
    for (const [p, e] of recursive ? machine.tree(path) : [[path, machine.entry(path)]]) {
      const error = machine.change(p, changesOf(e), { root })
      if (error) err += `${name}: changing '${file}': ${error}\n`
    }
  }
  return { err, code: err ? 1 : 0 }
}

function chmod(ctx, args) {
  const recursive = args[0] === '-R'
  const [spec, ...files] = recursive ? args.slice(1) : args
  if (!spec || files.length === 0) return fail('chmod: missing operand. Example: chmod 600 private.key')
  if (newMode(spec, 0) === null) return fail(`chmod: invalid mode: '${spec}'`)
  return onFiles('chmod', ctx, files, recursive, (e) => ({ mode: newMode(spec, e.mode) }))
}

function chown(ctx, args) {
  const { flags, rest } = flagsOf(args)
  const [spec, ...files] = rest
  if (!spec || files.length === 0) return fail('chown: missing operand. Example: sudo chown student file.txt')
  const owner = spec.split(':')[0]
  if (!usersOf(ctx.machine).some((u) => u.name === owner)) return fail(`chown: invalid user: '${spec}'`)
  if (!ctx.root) return fail(`chown: changing ownership of '${files[0]}': Operation not permitted`)
  return onFiles('chown', ctx, files, flags.has('R'), () => ({ owner }))
}

const usersOf = (machine) =>
  splitLines(machine.entry('/etc/passwd')?.content ?? '').map((row) => {
    const [name, , uid] = row.split(':')
    return { name, uid }
  })

function stat({ machine, term }, args) {
  const file = args.find((a) => !a.startsWith('-'))
  const e = file && machine.entry(machine.resolvePath(term, file))
  if (!e) return fail(`stat: cannot stat '${file ?? ''}': No such file or directory`)
  return ok(lines([
    `  File: ${file}`,
    `  Size: ${e.content?.length ?? 4096}\t${e.type === 'dir' ? 'directory' : 'regular file'}`,
    `Access: (${e.mode.toString(8).padStart(4, '0')}/${modeText(e)})  Owner: ${e.owner}`,
    `Modify: ${new Date(e.time).toISOString().replace('T', ' ').slice(0, 19)}`,
  ]))
}

function typeOf({ type, content }) {
  if (type === 'dir') return 'directory'
  if (content === '') return 'empty'
  if (content.startsWith('\u007fELF')) return 'ELF 64-bit LSB executable, x86-64'
  if (content.startsWith('JFIF')) return 'JPEG image data, JFIF standard'
  if (content.startsWith('#!')) return `${/#!\S*\/(\w+)/.exec(content)?.[1] ?? 'sh'} script, ASCII text executable`
  if (/^\s*[[{]/.test(content)) return 'JSON data'
  return 'ASCII text'
}

function file({ machine, term, root }, args) {
  if (args.length === 0) return fail('Usage: file FILE...')
  return ok(lines(args.map((a) => {
    const path = machine.resolvePath(term, a)
    const e = machine.entry(path)
    if (!e) return `${a}: cannot open (No such file or directory)`
    return `${a}: ${machine.canRead(path, root) ? typeOf(e) : 'regular file, no read permission'}`
  })))
}

const globRe = (pattern, flags) =>
  new RegExp(`^${pattern.replace(/[\\^$.+()[\]{}|]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, flags)

function find({ machine, term, root }, args) {
  const starts = []
  let i = 0
  while (i < args.length && !args[i].startsWith('-')) starts.push(args[i++])
  const tests = []
  for (; i < args.length; i += 2) {
    const [option, value] = [args[i], args[i + 1]]
    if (option === '-print' || option === '-ls') { i--; continue }
    if (value === undefined) return fail(`find: missing argument to '${option}'`)
    if (option === '-name' || option === '-iname') {
      const re = globRe(value, option === '-iname' ? 'i' : '')
      tests.push((path) => re.test(path.split('/').pop()))
    } else if (option === '-type') tests.push((_, e) => e.type === (value === 'd' ? 'dir' : 'file'))
    else if (option === '-user') tests.push((_, e) => e.owner === value)
    else if (option === '-perm') {
      const bits = parseInt(value.replace(/^[-/]/, ''), 8)
      if (Number.isNaN(bits)) return fail(`find: invalid mode '${value}'`)
      tests.push((_, e) =>
        value[0] === '-' ? (e.mode & bits) === bits : value[0] === '/' ? (e.mode & bits) !== 0 : e.mode === bits)
    } else return fail(`find: unknown option '${option}'. Here you can use -name, -iname, -type, -user and -perm.`)
  }
  let err = ''
  const out = (starts.length > 0 ? starts : ['.']).flatMap((start) => {
    const base = machine.resolvePath(term, start)
    if (!machine.entry(base)) {
      err += `find: '${start}': No such file or directory\n`
      return []
    }
    return machine.tree(base === '/' ? '' : base)
      .filter(([path, e]) => {
        if (!machine.canRead(path, root)) {
          if (e.type === 'dir') err += `find: '${path}': Permission denied\n`
          return false
        }
        return tests.every((t) => t(path, e))
      })
      .map(([path]) => (start.startsWith('/') ? path : (start.replace(/\/$/, '') + path.slice(base.length)) || '/'))
      .sort()
  })
  return { out: lines(out), err, code: err ? 1 : 0 }
}

function tree({ machine, term, root }, args) {
  const start = args.find((a) => !a.startsWith('-')) ?? '.'
  const base = machine.resolvePath(term, start)
  if (machine.entry(base)?.type !== 'dir') return fail(`${start} [error opening dir]`)
  const out = [start]
  const walk = (dir, indent) => {
    const items = machine.list(dir).filter((i) => args.includes('-a') || !i.name.startsWith('.'))
    items.forEach((item, i) => {
      const last = i === items.length - 1
      out.push(`${indent}${last ? '└── ' : '├── '}${item.name}`)
      if (item.entry.type === 'dir' && machine.canRead(item.path, root)) walk(item.path, `${indent}${last ? '    ' : '│   '}`)
    })
  }
  walk(base, '')
  return ok(lines(out))
}

// ---- Text ----------------------------------------------------------------------

// Reads every input as one list of lines, then maps it with `run`.
const onLines = (name, run) => (ctx, args) => {
  const { flags, rest } = flagsOf(args)
  const { texts, err } = readInput(name, ctx, rest)
  return { out: lines(run(texts.flatMap((t) => splitLines(t.text)), flags)), err, code: err ? 1 : 0 }
}

const sort = onLines('sort', (rows, flags) => {
  const number = (s) => parseFloat(s) || 0
  let out = [...rows].sort((a, b) => (flags.has('n') ? number(a) - number(b) : 0) || (a < b ? -1 : a > b ? 1 : 0))
  if (flags.has('r')) out.reverse()
  if (flags.has('u')) out = out.filter((row, i) => row !== out[i - 1])
  return out
})

const uniq = onLines('uniq', (rows, flags) => {
  const groups = []
  for (const row of rows) {
    if (groups.at(-1)?.row === row) groups.at(-1).n++
    else groups.push({ row, n: 1 })
  }
  return groups
    .filter((g) => (!flags.has('d') || g.n > 1) && (!flags.has('u') || g.n === 1))
    .map((g) => (flags.has('c') ? `${String(g.n).padStart(7)} ${g.row}` : g.row))
})

// "1,3-4" → a test for column numbers.
function columns(spec = '') {
  const ranges = spec.split(',').map((p) => /^(\d*)(-?)(\d*)$/.exec(p))
  if (!spec || ranges.includes(null)) return null
  return (n) => ranges.some(([, a, dash, b]) => (dash ? n >= Number(a || 1) && n <= Number(b || Infinity) : n === Number(a)))
}

function cut(ctx, args) {
  const options = {}
  const files = []
  for (let i = 0; i < args.length; i++) {
    const m = /^-([dfc])(.*)$/.exec(args[i])
    if (m) options[m[1]] = m[2] || args[++i]
    else files.push(args[i])
  }
  const wanted = columns(options.f ?? options.c)
  if (!wanted) return fail("cut: say which fields, for example: cut -d ':' -f 1 /etc/passwd")
  const separator = options.c ? '' : (options.d ?? '\t')
  const { texts, err } = readInput('cut', ctx, files)
  const out = texts.flatMap((t) => splitLines(t.text)).map((row) =>
    !options.c && !row.includes(separator) ? row : row.split(separator).filter((_, i) => wanted(i + 1)).join(separator))
  return { out: lines(out), err, code: err ? 1 : 0 }
}

const letters = (set) =>
  [...set.replace('[:lower:]', 'a-z').replace('[:upper:]', 'A-Z').replace('[:digit:]', '0-9').replace('\\n', '\n')
    .replace(/(.)-(.)/g, (_, a, b) => {
      let s = ''
      for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) s += String.fromCharCode(c)
      return s
    })]

function tr({ stdin }, args) {
  const { flags, rest } = flagsOf(args)
  if (stdin === null || rest.length === 0) return fail("tr: use it after a pipe, for example: cat f.txt | tr 'a-z' 'A-Z'")
  const from = letters(rest[0])
  if (flags.has('d')) return ok([...stdin].filter((c) => !from.includes(c)).join(''))
  const to = letters(rest[1] ?? '')
  if (to.length === 0) return fail('tr: missing operand')
  return ok([...stdin].map((c) => (from.includes(c) ? (to[from.indexOf(c)] ?? to.at(-1)) : c)).join(''))
}

function sed(ctx, args) {
  const inPlace = args.includes('-i')
  const [script = '', ...files] = args.filter((a) => a !== '-i' && a !== '-e' && a !== '-E')
  const m = /^s(.)(.*?)\1(.*?)\1([gi]*)$/.exec(script)
  if (!m) return fail("sed: on this machine use s/old/new/ or s/old/new/g")
  let re
  try {
    re = new RegExp(m[2], m[4])
  } catch {
    return fail('sed: invalid pattern')
  }
  const change = (text) => lines(splitLines(text).map((row) => row.replace(re, m[3].replace(/&/g, '$$&').replace(/\\(\d)/g, '$$$1'))))
  const { texts, err: readErr } = readInput('sed', ctx, files)
  let err = readErr
  if (!inPlace) return { out: texts.map((t) => change(t.text)).join(''), err, code: err ? 1 : 0 }
  for (const t of texts) {
    const error = ctx.machine.writeFile(ctx.machine.resolvePath(ctx.term, t.file), change(t.text), { root: ctx.root })
    if (error) err += `sed: couldn't edit ${t.file}: ${error}\n`
  }
  return { err, code: err ? 1 : 0 }
}

// awk '{print $1, $3}', with an optional -F separator and /pattern/.
function awk(ctx, args) {
  let separator = /\s+/
  const rest = []
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('-F')) separator = args[i].slice(2) || args[++i]
    else rest.push(args[i])
  }
  const [program = '', ...files] = rest
  const m = /^\s*(?:\/(.*)\/)?\s*\{\s*print\s*(.*?)\s*\}\s*$/.exec(program)
  if (!m) return fail("awk: on this machine use '{print $1}' or '/word/ {print $1, $3}'")
  const { texts, err } = readInput('awk', ctx, files)
  const value = (row, part) => {
    if (part.startsWith('"')) return part.slice(1, -1)
    const fields = (separator instanceof RegExp ? row.trim() : row).split(separator)
    if (part === '$NF') return fields.at(-1)
    const n = Number(part.slice(1))
    return n === 0 ? row : (fields[n - 1] ?? '')
  }
  const out = texts.flatMap((t) => splitLines(t.text))
    .filter((row) => !m[1] || new RegExp(m[1]).test(row))
    .map((row) => (m[2] || '$0').split(',').map((group) => (group.match(/"[^"]*"|\$\w+/g) ?? []).map((p) => value(row, p)).join('')).join(' '))
  return { out: lines(out), err, code: err ? 1 : 0 }
}

function diff(ctx, args) {
  const { texts, err } = readInput('diff', ctx, args.filter((a) => !a.startsWith('-')))
  if (err || texts.length !== 2) return fail(err.trim() || 'diff: give two files to compare', 2)
  const [a, b] = texts.map((t) => splitLines(t.text))
  const out = [...a.filter((r) => !b.includes(r)).map((r) => `< ${r}`), ...b.filter((r) => !a.includes(r)).map((r) => `> ${r}`)]
  return { out: lines(out), code: out.length > 0 ? 1 : 0 }
}

// ---- Security --------------------------------------------------------------------

const checksum = (name, hash) => (ctx, args) => {
  const check = args.includes('-c') || args.includes('--check')
  const { texts, err } = readInput(name, ctx, args.filter((a) => !a.startsWith('-')))
  if (!check) return { out: lines(texts.map((t) => `${hash(t.text)}  ${t.file ?? '-'}`)), err, code: err ? 1 : 0 }
  let bad = 0
  const out = texts.flatMap((t) => splitLines(t.text)).map((row) => {
    const [expected, target] = row.split(/\s+/)
    const { text, error } = ctx.machine.readFile(ctx.machine.resolvePath(ctx.term, target ?? ''), { root: ctx.root })
    const good = !error && hash(text) === expected
    if (!good) bad++
    return `${target}: ${error ? 'FAILED open or read' : good ? 'OK' : 'FAILED'}`
  })
  const warning = bad > 0 ? `${name}: WARNING: ${bad} computed checksum${bad === 1 ? '' : 's'} did NOT match\n` : ''
  return { out: lines(out), err: err + warning, code: err || bad ? 1 : 0 }
}

const toBytes = (text) => new TextEncoder().encode(text)

function base64(ctx, args) {
  const decode = args.includes('-d') || args.includes('--decode')
  const { texts, err } = readInput('base64', ctx, args.filter((a) => !a.startsWith('-')))
  if (err) return fail(err.trim())
  const text = texts.map((t) => t.text).join('')
  if (!decode) return ok(`${btoa(String.fromCharCode(...toBytes(text)))}\n`)
  try {
    const bytes = Uint8Array.from(atob(text.replace(/\s+/g, '')), (c) => c.charCodeAt(0))
    const out = new TextDecoder().decode(bytes)
    return ok(out.endsWith('\n') ? out : `${out}\n`)
  } catch {
    return fail('base64: invalid input')
  }
}

function strings(ctx, args) {
  const { texts, err } = readInput('strings', ctx, args.filter((a) => !a.startsWith('-')))
  const out = texts.flatMap((t) => t.text.match(/[\x20-\x7e]{4,}/g) ?? [])
  return { out: lines(out), err, code: err ? 1 : 0 }
}

const MAX_XXD_ROWS = 64

function xxd(ctx, args) {
  const { texts, err } = readInput('xxd', ctx, args.filter((a) => !a.startsWith('-')))
  const bytes = [...toBytes(texts.map((t) => t.text).join(''))]
  const out = []
  for (let i = 0; i < bytes.length && out.length < MAX_XXD_ROWS; i += 16) {
    const row = bytes.slice(i, i + 16)
    const hex = row.map((b, j) => b.toString(16).padStart(2, '0') + (j % 2 ? ' ' : '')).join('')
    const shown = row.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('')
    out.push(`${i.toString(16).padStart(8, '0')}: ${hex.padEnd(41)} ${shown}`)
  }
  return { out: lines(out), err, code: err ? 1 : 0 }
}

const JOHN_POT = '/home/student/.john/john.pot'
const JOHN_LIST = '/usr/share/wordlists/common.txt'

// Hashes every word of a list and compares, like John the Ripper on raw MD5.
function john({ machine, term }, args) {
  const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]
  const target = args.find((a) => !a.startsWith('-'))
  if (!target) return fail(`Usage: john [--wordlist=${JOHN_LIST}] FILE\n       john --show FILE`)
  const { text, error } = machine.readFile(machine.resolvePath(term, target))
  if (error) return fail(`john: ${target}: ${error}`)
  const hashes = splitLines(text).map((row) => row.split(':')).filter(([, h]) => /^[0-9a-f]{32}$/.test(h ?? ''))
  if (hashes.length === 0) return ok('No password hashes loaded. This machine reads lines like name:md5hash.\n')
  const pot = new Map(splitLines(machine.entry(JOHN_POT)?.content ?? '').map((row) => row.split(':')))
  if (args.includes('--show')) {
    const known = hashes.filter(([, h]) => pot.has(h))
    return ok(lines([...known.map(([name, h]) => `${name}:${pot.get(h)}`), '', `${known.length} password hashes cracked, ${hashes.length - known.length} left`]))
  }
  const list = option('wordlist') ?? JOHN_LIST
  const words = machine.readFile(machine.resolvePath(term, list))
  if (words.error) return fail(`john: ${list}: ${words.error}`)
  const found = []
  for (const word of splitLines(words.text)) {
    const hash = md5(word)
    for (const [name, h] of hashes) if (h === hash) found.push([name, word, h])
  }
  machine.makeDir('/home/student/.john', { parents: true })
  machine.writeFile(JOHN_POT, lines([...new Map([...pot, ...found.map(([, w, h]) => [h, w])])].map((p) => p.join(':'))))
  return ok(lines([
    `Loaded ${hashes.length} password hashes (Raw-MD5)`,
    ...found.map(([name, word]) => `${word.padEnd(16)} (${name})`),
    `${found.length} cracked, ${splitLines(words.text).length} words tried. Use --show to see them again.`,
  ]))
}

// ---- Processes -------------------------------------------------------------------

function processList(machine) {
  return [
    ...machine.processes,
    ...machine.listeners().map((l) => ({ pid: 3000 + l.terminalId, user: 'student', cpu: 0, mem: 0.1, start: '15:00', cmd: `nc -lvp ${l.port}` })),
    { pid: 3104, user: 'student', cpu: 0, mem: 0.3, start: '15:00', cmd: '-bash' },
  ]
}

function ps({ machine }, args) {
  const all = args.some((a) => /a|e|A/.test(a))
  const shown = processList(machine).filter((p) => all || p.cmd === '-bash')
  return ok(lines([
    'USER         PID  %CPU  %MEM  START  COMMAND',
    ...shown.map((p) => `${p.user.padEnd(10)}${String(p.pid).padStart(6)}${p.cpu.toFixed(1).padStart(6)}${p.mem.toFixed(1).padStart(6)}  ${p.start}  ${p.cmd}`),
  ]))
}

function top({ machine }) {
  const list = processList(machine).sort((a, b) => b.cpu - a.cpu)
  const busy = list.reduce((n, p) => n + p.cpu, 0)
  return ok(lines([
    `Tasks: ${list.length} total   %Cpu(s): ${busy.toFixed(1)} used   Mem: 3936 MiB total`,
    '',
    '   PID USER       %CPU  %MEM COMMAND',
    ...list.map((p) => `${String(p.pid).padStart(6)} ${p.user.padEnd(10)}${p.cpu.toFixed(1).padStart(5)}${p.mem.toFixed(1).padStart(6)} ${p.cmd}`),
  ]))
}

function stop(machine, root, p) {
  if (p.user !== 'student' && !root) return `(${p.pid}) - Operation not permitted`
  const i = machine.processes.indexOf(p)
  if (i >= 0) machine.processes.splice(i, 1)
  return ''
}

function kill({ machine, root }, args) {
  const pids = args.filter((a) => !a.startsWith('-'))
  if (pids.length === 0) return fail('kill: usage: kill [-9] PID')
  const err = pids.map((pid) => {
    const p = machine.processes.find((x) => String(x.pid) === pid)
    return p ? stop(machine, root, p) : `(${pid}) - No such process`
  }).filter(Boolean).map((e) => `bash: kill: ${e}\n`).join('')
  return { err, code: err ? 1 : 0 }
}

function pkill({ machine, root }, args) {
  const name = args.find((a) => !a.startsWith('-'))
  if (!name) return fail('pkill: give part of a process name')
  const found = machine.processes.filter((p) => p.cmd.includes(name))
  const err = found.map((p) => stop(machine, root, p)).filter(Boolean).map((e) => `pkill: ${e}\n`).join('')
  return { err, code: err || found.length === 0 ? 1 : 0 }
}

function crontab(_, args) {
  if (!args.includes('-l')) return fail('crontab: only -l (list) works here')
  return fail('no crontab for student. System jobs are in /etc/crontab and /etc/cron.d.')
}

// ---- Network clients -------------------------------------------------------------

function curl({ machine, term, root }, args) {
  const { flags } = flagsOf(args)
  const output = args.includes('-o') ? args[args.indexOf('-o') + 1] : null
  const url = args.find((a, i) => !a.startsWith('-') && args[i - 1] !== '-o')
  if (!url) return fail("curl: try 'curl http://files.lab/'", 2)
  const m = /^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/.exec(url)
  if (!m) return fail('curl: (3) URL rejected: Malformed input to a URL function', 3)
  const [, scheme = 'http', host, port = scheme === 'https' ? '443' : '80', path = '/'] = m
  const address = machine.resolve(host)
  if (!address) return fail(`curl: (6) Could not resolve host: ${host}`, 6)
  if (!machine.openPorts(address).some((p) => p.port === Number(port))) {
    return fail(`curl: (7) Failed to connect to ${host} port ${port}: Connection refused`, 7)
  }
  const site = machine.sites[machine.nameOf(address)]
  if (!site) return fail('curl: (52) Empty reply from server', 52)
  const found = Object.hasOwn(site.pages, path)
  const body = found ? site.pages[path] : '<h1>404 Not Found</h1>\n'
  const head = lines([`HTTP/1.1 ${found ? '200 OK' : '404 Not Found'}`, ...site.headers, `Content-Length: ${body.length}`, ''])
  const text = flags.has('I') ? head : flags.has('i') || flags.has('v') ? head + body : body
  if (output) {
    const error = machine.writeFile(machine.resolvePath(term, output), text, { root })
    return error ? fail(`curl: (23) ${output}: ${error}`, 23) : ok()
  }
  return ok(text)
}

function wget(ctx, args) {
  const url = args.find((a) => !a.startsWith('-'))
  if (!url) return fail('wget: missing URL')
  const name = url.replace(/\/$/, '').split('/').pop()
  const saved = /\/\/[^/]+\/.+[^/]$/.test(url) || /^[^/]+\/.+[^/]$/.test(url) ? name : 'index.html'
  const result = curl(ctx, [url, '-o', saved])
  return result.err ? result : ok(`‘${saved}’ saved\n`)
}

function lookup(machine, name, type) {
  const clean = name.replace(/\.$/, '').toLowerCase()
  if (Object.hasOwn(machine.dns, clean)) return machine.dns[clean][type] ?? []
  const address = machine.resolve(clean)
  return address ? (type === 'A' ? [address] : []) : null
}

const RECORDS = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME']

function dig({ machine }, args) {
  const words = args.filter((a) => !a.startsWith('+') && !a.startsWith('@'))
  const type = words.find((w) => RECORDS.includes(w.toUpperCase()))?.toUpperCase() ?? 'A'
  const name = words.find((w) => !RECORDS.includes(w.toUpperCase()))
  if (!name) return fail('Usage: dig NAME [A|MX|NS|TXT]')
  const found = lookup(machine, name, type)
  if (args.includes('+short')) return ok(lines(found ?? []))
  return ok(lines([
    `;; status: ${found ? 'NOERROR' : 'NXDOMAIN'}, ANSWER: ${found?.length ?? 0}`,
    '',
    ';; QUESTION SECTION:',
    `;${name}.\t\tIN\t${type}`,
    ...(found?.length ? ['', ';; ANSWER SECTION:', ...found.map((r) => `${name}.\t300\tIN\t${type}\t${r}`)] : []),
    '',
    ';; SERVER: 172.18.0.1#53',
  ]))
}

function nslookup({ machine }, args) {
  const name = args.find((a) => !a.startsWith('-'))
  if (!name) return fail('Usage: nslookup NAME')
  const found = lookup(machine, name, 'A')
  if (!found) return fail(`** server can't find ${name}: NXDOMAIN`)
  return ok(lines(['Server:   172.18.0.1', '', `Name:     ${name}`, ...found.map((a) => `Address:  ${a}`)]))
}

function traceroute({ machine }, args) {
  const host = args.find((a) => !a.startsWith('-'))
  if (!host) return fail('Usage: traceroute HOST')
  const address = machine.resolve(host)
  if (!address) return fail(`${host}: Name or service not known`, 2)
  const reached = machine.isUp(address)
  return ok(lines([`traceroute to ${host} (${address}), 30 hops max`, reached ? ` 1  ${host} (${address})  0.055 ms` : ' 1  * * *']))
}

function arp() {
  const near = ['172.18.0.1', '172.18.0.2', '172.18.0.7']
  const macOf = (ip) => `02:42:${ip.split('.').map((n) => Number(n).toString(16).padStart(2, '0')).join(':')}`
  return ok(lines(['Address         HWaddress          Iface', ...near.map((ip) => `${ip.padEnd(16)}${macOf(ip)}  eth0`)]))
}

// ufw, the simple firewall of Ubuntu.
function ufw({ machine: { firewall }, root }, args) {
  if (!root) return fail('ERROR: You need to be root to run this script. Put sudo in front.')
  const [action = '', ...rest] = args
  if (action === 'enable' || action === 'disable') {
    firewall.enabled = action === 'enable'
    return ok(firewall.enabled ? 'Firewall is active and enabled on system startup\n' : 'Firewall stopped and disabled on system startup\n')
  }
  if (action === 'default' && /^(allow|deny|reject)$/.test(rest[0])) {
    if ((rest[1] ?? 'incoming') === 'incoming') firewall.incoming = rest[0]
    return ok(`Default ${rest[1] ?? 'incoming'} policy changed to '${rest[0]}'\n`)
  }
  if (/^(allow|deny|reject|delete)$/.test(action)) {
    const remove = action === 'delete'
    const verb = remove ? rest.shift() : action
    const names = { ssh: '22/tcp', http: '80/tcp', https: '443/tcp' }
    const from = rest[0] === 'from' ? rest[1] : 'Anywhere'
    const port = rest[0] === 'from' ? (rest.includes('port') ? rest[rest.indexOf('port') + 1] : 'Any') : rest[0]
    const to = names[port] ?? port
    if (!/^(\d+(\/(tcp|udp))?|Any)$/.test(to ?? '')) return fail('ERROR: Could not find a port or service like that. Try: ufw allow 22/tcp')
    const same = (r) => r.to === to && r.from === from && r.action === verb
    if (remove) {
      const before = firewall.rules.length
      firewall.rules = firewall.rules.filter((r) => !same(r))
      return ok(before === firewall.rules.length ? 'Could not delete non-existent rule\n' : 'Rule deleted\n')
    }
    if (firewall.rules.some(same)) return ok('Skipping adding existing rule\n')
    firewall.rules.push({ to, action: verb, from })
    return ok('Rule added\n')
  }
  if (action === 'status') {
    if (!firewall.enabled) return ok('Status: inactive\n')
    return ok(lines([
      'Status: active',
      ...(rest[0] === 'verbose' ? [`Default: ${firewall.incoming} (incoming), allow (outgoing)`] : []),
      '',
      `${'To'.padEnd(16)}${'Action'.padEnd(12)}From`,
      ...firewall.rules.map((r) => `${r.to.padEnd(16)}${r.action.toUpperCase().padEnd(12)}${r.from}`),
    ]))
  }
  return fail('Usage: ufw enable | disable | status | default deny incoming | allow PORT | delete allow PORT')
}

// ---- System ------------------------------------------------------------------------

function bash({ machine, term, root }, args) {
  const name = args.find((a) => !a.startsWith('-'))
  if (!name) return ok()
  const { text, error } = machine.readFile(machine.resolvePath(term, name), { root })
  return error ? fail(`bash: ${name}: ${error}`, 127) : machine.runText(term, name, text)
}

const MAN = {
  ls: ['list files', 'ls [-l] [-a] [FOLDER]', '-l  permissions, owner, size and date\n-a  also hidden files, whose names start with a dot'],
  chmod: ['change the permissions of a file', 'chmod MODE FILE', 'read = 4, write = 2, execute = 1, added up for owner, group and others.\n600  only the owner reads and writes\n755  the owner changes it, everyone runs it\nu+x  give the owner execute'],
  grep: ['print the lines that match a pattern', 'grep [-i] [-v] [-c] [-n] [-E] PATTERN FILE', '-i  ignore upper and lower case\n-v  lines that do not match\n-c  only count\n-n  show line numbers'],
  find: ['look for files in a folder and everything under it', 'find FOLDER [-name PATTERN] [-type f|d] [-perm -4000] [-user NAME]', '-perm -4000 finds SUID programs, which run as their owner.'],
  nmap: ['scan computers for open ports', 'nmap [-p PORTS] [-sV] [-v] TARGET', 'Run nmap -h for every option on this machine.'],
  nc: ['read and write network connections', 'nc -lvp PORT | nc -zv HOST PORT', 'Run nc -h for more.'],
  john: ['test how easily password hashes are guessed', 'john [--wordlist=FILE] HASHFILE', '--show  print the passwords found so far'],
  curl: ['fetch a web page', 'curl [-I] [-i] [-o FILE] URL', '-I  only the response headers\n-i  headers and page'],
  dig: ['ask DNS for a record', 'dig NAME [A|MX|NS|TXT] [+short]', 'TXT records hold SPF and DMARC, which protect email.'],
  ufw: ['a simple firewall', 'sudo ufw allow PORT | default deny incoming | enable | status', 'Allow the ports you need before you enable it.'],
  ps: ['list running programs', 'ps aux', 'PID is the number to give to kill.'],
  sha256sum: ['print or check SHA-256 checksums', 'sha256sum FILE | sha256sum -c LIST', '-c  compare files with a list of checksums'],
  base64: ['encode or decode base64', 'base64 [-d] FILE', '-d  decode'],
}

function man(_, args) {
  const name = args[0]
  if (!name) return fail('What manual page do you want? For example: man chmod')
  if (!Object.hasOwn(MAN, name)) return fail(`No manual entry for ${name}. There are pages for: ${Object.keys(MAN).join(', ')}`)
  const [what, usage, more] = MAN[name]
  return ok(`NAME\n    ${name} - ${what}\n\nSYNOPSIS\n    ${usage}\n\nDESCRIPTION\n${more.split('\n').map((l) => `    ${l}`).join('\n')}\n`)
}

export const TOOLS = {
  chmod, chown, stat, file, find, tree,
  sort, uniq, cut, tr, sed, awk, diff,
  md5sum: checksum('md5sum', md5),
  sha1sum: checksum('sha1sum', sha1),
  sha256sum: checksum('sha256sum', sha256),
  base64, strings, xxd, john,
  ps, top, htop: top, kill, pkill, crontab,
  curl, wget, dig, nslookup, host: nslookup, traceroute, arp, ufw,
  bash, sh: bash, man,
  groups: () => ok('student sudo\n'),
  df: () => ok(lines(['Filesystem      Size  Used Avail Use% Mounted on', '/dev/sda1        20G  6.1G   13G  33% /', 'tmpfs           1.9G     0  1.9G   0% /tmp'])),
  free: () => ok(lines(['               total        used        free', 'Mem:            3936        1204        2732', 'Swap:           2047           0        2047'])),
  uptime: ({ machine }) => ok(` 15:02:11 up 7:04,  1 user,  load average: ${machine.processes.some((p) => p.cpu > 50) ? '1.02, 0.98, 0.91' : '0.04, 0.10, 0.31'}\n`),
  env: ({ machine, term }) => ok(lines([`HOME=${machine.home}`, `USER=${machine.user}`, `PWD=${term.cwd}`, 'SHELL=/bin/bash', ...Object.entries(term.vars).map((v) => v.join('='))])),
  export: ({ term }, args) => {
    for (const a of args) {
      const cutAt = a.indexOf('=')
      if (cutAt > 0) term.vars[a.slice(0, cutAt)] = a.slice(cutAt + 1)
    }
    return ok()
  },
  last: () => ok(lines(['student  pts/0  172.18.0.1     Fri Dec 18 17:00   still logged in', 'backup   pts/1  203.0.113.77   Fri Dec 18 14:14 - 14:31  (00:17)', 'maria    pts/0  198.51.100.23  Fri Dec 18 08:19 - 11:40  (03:20)'])),
  ssh: () => fail('ssh: this practice machine cannot log in to other computers. Use nmap, nc and curl to look at them.', 255),
}
