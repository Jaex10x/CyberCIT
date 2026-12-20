import { runNmap } from './nmap.js'

// The programs on the simulated machine. Each one is (ctx, args) → result:
//   ctx:    { machine, term, root, stdin, tty }
//   result: { out, err, code, foreground }, all optional. `foreground` keeps the
//           terminal busy (a listener or the nano editor) until it is stopped.

const ok = (out = '') => ({ out, code: 0 })
const fail = (err, code = 1) => ({ err: `${err}\n`, code })
const lines = (list) => (list.length > 0 ? `${list.join('\n')}\n` : '')
const splitLines = (text) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'))

// ['-la', 'x'] → { flags: Set(l, a), rest: ['x'] }
function flagsOf(args) {
  const flags = new Set()
  const rest = []
  for (const a of args) {
    if (/^-[a-zA-Z0-9]+$/.test(a)) for (const f of a.slice(1)) flags.add(f)
    else if (a !== '--') rest.push(a)
  }
  return { flags, rest }
}

// ---- Files -----------------------------------------------------------------

// Text of the named files, or of the pipe when none are named.
function readInput(name, { machine, term, stdin }, files) {
  if (files.length === 0) {
    return stdin === null
      ? { texts: [], err: `${name}: give a file name, for example: ${name} notes.txt\n` }
      : { texts: [{ text: stdin }], err: '' }
  }
  let err = ''
  const texts = []
  for (const file of files) {
    const { text, error } = machine.readFile(machine.resolvePath(term, file))
    if (error) err += `${name}: ${file}: ${error}\n`
    else texts.push({ file, text })
  }
  return { texts, err }
}

function cat(ctx, args) {
  const { flags, rest } = flagsOf(args)
  const { texts, err } = readInput('cat', ctx, rest)
  let out = texts.map((t) => t.text).join('')
  if (flags.has('n')) {
    out = lines(splitLines(out).map((l, i) => `${String(i + 1).padStart(6)}  ${l}`))
  }
  return { out, err, code: err ? 1 : 0 }
}

function headOrTail(name) {
  return (ctx, args) => {
    let count = 10
    const files = []
    for (let i = 0; i < args.length; i++) {
      const m = /^-n?(\d+)$/.exec(args[i])
      if (m) count = Number(m[1])
      else if (args[i] === '-n') count = Number(args[++i])
      else files.push(args[i])
    }
    if (!Number.isInteger(count) || count < 0) return fail(`${name}: invalid number of lines`)
    const { texts, err } = readInput(name, ctx, files)
    const out = texts
      .map(({ text }) => {
        const all = splitLines(text)
        return lines(name === 'head' ? all.slice(0, count) : count === 0 ? [] : all.slice(-count))
      })
      .join('')
    return { out, err, code: err ? 1 : 0 }
  }
}

function grep(ctx, args) {
  const { flags, rest } = flagsOf(args)
  const [pattern, ...files] = rest
  if (pattern === undefined) return fail('Usage: grep [OPTION]... PATTERNS [FILE]...', 2)
  // Basic patterns write \| \+ \( where extended ones (-E) write | + (.
  const source = flags.has('E')
    ? pattern
    : flags.has('F')
      ? pattern.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')
      : pattern.replace(/\\?[|+?(){}]/g, (s) => (s.length === 2 ? s[1] : `\\${s}`))
  let re
  try {
    re = new RegExp(source, flags.has('i') ? 'i' : '')
  } catch {
    return fail('grep: Invalid regular expression', 2)
  }
  const { texts, err } = readInput('grep', ctx, files)
  let found = false
  const out = texts.flatMap(({ file, text }) => {
    const prefix = files.length > 1 ? `${file}:` : ''
    const hits = splitLines(text)
      .map((line, i) => ({ line, n: i + 1 }))
      .filter(({ line }) => re.test(line) !== flags.has('v'))
    if (hits.length > 0) found = true
    if (flags.has('c')) return [`${prefix}${hits.length}`]
    return hits.map(({ line, n }) => `${prefix}${flags.has('n') ? `${n}:` : ''}${line}`)
  })
  return { out: lines(out), err, code: err ? 2 : found ? 0 : 1 }
}

function wc(ctx, args) {
  const { flags, rest } = flagsOf(args)
  const { texts, err } = readInput('wc', ctx, rest)
  const out = texts.map(({ file, text }) => {
    const counts = {
      l: (text.match(/\n/g) ?? []).length,
      w: text.split(/\s+/).filter(Boolean).length,
      c: text.length,
    }
    const keys = flags.size > 0 ? ['l', 'w', 'c'].filter((k) => flags.has(k)) : ['l', 'w', 'c']
    return [...keys.map((k) => counts[k]), file].filter((v) => v !== undefined).join(' ')
  })
  return { out: lines(out), err, code: err ? 1 : 0 }
}

function tee({ machine, term, root, stdin }, args) {
  const { flags, rest } = flagsOf(args)
  const text = stdin ?? ''
  let err = ''
  for (const file of rest) {
    const error = machine.writeFile(machine.resolvePath(term, file), text, {
      append: flags.has('a'),
      root,
    })
    if (error) err += `tee: ${file}: ${error}\n`
  }
  return { out: text, err, code: err ? 1 : 0 }
}

// One line of `ls -l`.
function longRow(name, entry) {
  const dir = entry.type === 'dir'
  const owner = entry.root ? 'root   ' : 'student'
  const size = String(dir ? 4096 : entry.content.length).padStart(6)
  const time = new Date(entry.time)
  const month = time.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
  const day = String(time.getUTCDate()).padStart(2)
  const when = `${month} ${day} ${time.toISOString().slice(11, 16)}`
  return `${dir ? 'drwxr-xr-x' : '-rw-r--r--'} 1 ${owner} ${owner} ${size} ${when} ${name}`
}

function ls({ machine, term, tty }, args) {
  const { flags, rest } = flagsOf(args)
  const targets = rest.length > 0 ? rest : ['.']
  const onOneLine = tty && !flags.has('l') && !flags.has('1')
  let err = ''
  const blocks = []
  for (const target of targets) {
    const path = machine.resolvePath(term, target)
    const entry = machine.entry(path)
    if (!entry) {
      err += `ls: cannot access '${target}': No such file or directory\n`
      continue
    }
    const items =
      entry.type === 'dir' && !flags.has('d')
        ? machine.list(path).filter((i) => flags.has('a') || !i.name.startsWith('.'))
        : [{ name: target, entry }]
    const rows = items.map((i) => (flags.has('l') ? longRow(i.name, i.entry) : i.name))
    const text = onOneLine && rows.length > 0 ? `${rows.join('  ')}\n` : lines(rows)
    blocks.push(targets.length > 1 && entry.type === 'dir' ? `${target}:\n${text}` : text)
  }
  return { out: blocks.join(''), err, code: err ? 2 : 0 }
}

function cd({ machine, term }, args) {
  if (args.length > 1) return fail('bash: cd: too many arguments')
  const target = args[0] ?? machine.home
  const path = target === '-' ? (term.previousDir ?? term.cwd) : machine.resolvePath(term, target)
  const entry = machine.entry(path)
  if (!entry) return fail(`bash: cd: ${target}: No such file or directory`)
  if (entry.type !== 'dir') return fail(`bash: cd: ${target}: Not a directory`)
  term.previousDir = term.cwd
  term.cwd = path
  return ok(target === '-' ? `${path}\n` : '')
}

// Runs `action(path, name)` for each name; it returns an error message or ''.
function forEachPath({ machine, term }, names, action) {
  let err = ''
  for (const name of names) {
    const error = action(machine.resolvePath(term, name), name)
    if (error) err += `${error}\n`
  }
  return { err, code: err ? 1 : 0 }
}

function mkdir(ctx, args) {
  const { machine, root } = ctx
  const { flags, rest } = flagsOf(args)
  if (rest.length === 0) return fail('mkdir: missing operand')
  return forEachPath(ctx, rest, (path, name) => {
    if (machine.entry(path)) {
      return flags.has('p') ? '' : `mkdir: cannot create directory '${name}': File exists`
    }
    const error = machine.makeDir(path, { parents: flags.has('p'), root })
    return error && `mkdir: cannot create directory '${name}': ${error}`
  })
}

function touch(ctx, args) {
  const { machine, root } = ctx
  const { rest } = flagsOf(args)
  if (rest.length === 0) return fail('touch: missing file operand')
  return forEachPath(ctx, rest, (path, name) => {
    if (machine.entry(path)) return ''
    const error = machine.writeFile(path, '', { root })
    return error && `touch: cannot touch '${name}': ${error}`
  })
}

function rm(ctx, args) {
  const { machine, root } = ctx
  const { flags, rest } = flagsOf(args)
  if (rest.length === 0) return flags.has('f') ? ok() : fail('rm: missing operand')
  return forEachPath(ctx, rest, (path, name) => {
    const entry = machine.entry(path)
    if (!entry) {
      return flags.has('f') ? '' : `rm: cannot remove '${name}': No such file or directory`
    }
    if (entry.type === 'dir' && !flags.has('r') && !flags.has('R')) {
      return `rm: cannot remove '${name}': Is a directory`
    }
    if (path === '/') return "rm: it is dangerous to operate recursively on '/'"
    const error = machine.remove(path, { root })
    return error && `rm: cannot remove '${name}': ${error}`
  })
}

function copyOrMove(name) {
  const verb = name === 'cp' ? 'copy' : 'move'
  return (ctx, args) => {
    const { machine, term, root } = ctx
    const { flags, rest } = flagsOf(args)
    if (rest.length === 0) return fail(`${name}: missing file operand`)
    if (rest.length === 1) {
      return fail(`${name}: missing destination file operand after '${rest[0]}'`)
    }
    const target = rest.pop()
    const targetPath = machine.resolvePath(term, target)
    const intoDir = machine.entry(targetPath)?.type === 'dir'
    if (rest.length > 1 && !intoDir) return fail(`${name}: target '${target}' is not a directory`)
    return forEachPath(ctx, rest, (from, source) => {
      const entry = machine.entry(from)
      if (!entry) return `${name}: cannot stat '${source}': No such file or directory`
      if (entry.type === 'dir' && name === 'cp' && !flags.has('r') && !flags.has('R')) {
        return `cp: -r not specified; omitting directory '${source}'`
      }
      const base = from.split('/').pop()
      const to = intoDir ? `${targetPath === '/' ? '' : targetPath}/${base}` : targetPath
      if (to === from) return `${name}: '${source}' and '${target}' are the same file`
      if (from === '/' || to.startsWith(`${from}/`)) {
        return `${name}: cannot ${verb} '${source}' to a subdirectory of itself`
      }
      const error = machine[name === 'cp' ? 'copy' : 'move'](from, to, { root })
      return error && `${name}: cannot ${verb} '${source}' to '${target}': ${error}`
    })
  }
}

function nano({ machine, term, root, tty }, args) {
  const file = args.find((a) => !a.startsWith('-'))
  if (!file) return fail('nano: give a file name, for example: nano notes.txt')
  if (!tty) return fail('nano: Standard output is not a terminal')
  const path = machine.resolvePath(term, file)
  const entry = machine.entry(path)
  if (entry?.type === 'dir') return fail(`nano: "${file}" is a directory`)
  return {
    code: 0,
    foreground: { type: 'editor', path, name: file, content: entry?.content ?? '', root },
  }
}

// ---- Network ---------------------------------------------------------------

function nmap({ machine, term, root }, args) {
  const result = runNmap(args, {
    machine,
    root,
    writeFile: (file, text) => machine.writeFile(machine.resolvePath(term, file), text, { root }),
  })
  if (result.scan) machine.recordScan(result.scan)
  return result
}

const NC_HELP = `OpenBSD netcat (Debian patchlevel 1.218-4ubuntu1)
usage: nc [-46CDdFhklNnrStUuvZz] [-p source_port] [-w timeout] [destination] [port]
  Command Summary:
    -h    This help text
    -k    Keep inbound sockets open for multiple connects
    -l    Listen mode, for inbound connects
    -n    Suppress name/port resolutions
    -p port    Specify local port for remote connects
    -v    Verbose
    -w timeout    Timeout for connects and final net reads
    -z    Zero-I/O mode [used for scanning]
`

// → { flags, port, rest } or { error }
function parseNc(args) {
  const flags = new Set()
  const rest = []
  let port = null
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (!/^-./.test(a)) {
      rest.push(a)
      continue
    }
    for (let j = 1; j < a.length; j++) {
      const f = a[j]
      if ('pwqisTIOXxmMPVW'.includes(f)) {
        // These take a value: "-p 7777" or "-p7777".
        const value = a.slice(j + 1) || args[++i]
        if (value === undefined) return { error: `nc: option requires an argument -- '${f}'` }
        if (f === 'p') port = value
        break
      }
      if (!'46bCDdFhklNnrStUuvZz'.includes(f)) return { error: `nc: invalid option -- '${f}'` }
      flags.add(f)
    }
  }
  return { flags, port, rest }
}

const isPort = (p) => /^\d+$/.test(p) && Number(p) >= 1 && Number(p) <= 65535

function nc({ machine, root, tty }, args) {
  const { flags, port, rest, error } = parseNc(args)
  if (error) return fail(error)
  if (flags.has('h')) return ok(NC_HELP)

  if (flags.has('l')) {
    const text = port ?? rest.at(-1)
    if (text === undefined) return fail('nc: missing port with option -l')
    if (!isPort(text)) return fail(`nc: port number invalid: ${text}`)
    const number = Number(text)
    if (number < 1024 && !root) return fail('nc: Permission denied')
    if (machine.listeners().some((l) => l.port === number)) return fail('nc: Address already in use')
    if (!tty) return fail('nc: on this practice machine a listener cannot be part of a pipe')
    return {
      code: 0,
      foreground: {
        type: 'listener',
        port: number,
        verbose: flags.has('v'),
        numeric: flags.has('n'),
        keepOpen: flags.has('k'),
      },
    }
  }

  const [host, dest] = rest
  if (!host || !dest) return { err: NC_HELP, code: 1 }
  const address = machine.resolve(host)
  if (!address) return fail(`nc: getaddrinfo for host "${host}" port ${dest}: Name or service not known`)
  if (!isPort(dest)) return fail(`nc: port number invalid: ${dest}`)
  if (!flags.has('z')) {
    return fail(`nc: this practice machine can only test a port. Try: nc -zv ${host} ${dest}`)
  }
  const open = machine.openPorts(address).some((p) => p.port === Number(dest))
  if (open) machine.connect(address, Number(dest))
  if (!flags.has('v')) return { code: open ? 0 : 1 }
  if (open) {
    return { err: `Connection to ${host} (${address}) ${dest} port [tcp/*] succeeded!\n`, code: 0 }
  }
  const reason = machine.isUp(address) ? 'Connection refused' : 'No route to host'
  return fail(`nc: connect to ${host} (${address}) port ${dest} (tcp) failed: ${reason}`)
}

function ip({ machine }, args) {
  const [object = ''] = args.filter((a) => !a.startsWith('-'))
  const { address, prefix, gateway, network, broadcast } = machine.network
  if (object && 'address'.startsWith(object)) {
    return ok(`1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default
    link/ether 02:42:ac:12:00:03 brd ff:ff:ff:ff:ff:ff
    inet ${address}/${prefix} brd ${broadcast} scope global eth0
       valid_lft forever preferred_lft forever
`)
  }
  if (object && 'route'.startsWith(object)) {
    return ok(`default via ${gateway} dev eth0
${network}/${prefix} dev eth0 proto kernel scope link src ${address}
`)
  }
  return fail('Usage: ip addr show | ip route show', 255)
}

const ss = ({ machine }) =>
  ok(
    lines([
      'State   Recv-Q  Send-Q  Local Address:Port  Peer Address:Port',
      ...machine
        .listeners()
        .map((l) => `LISTEN  0       1       ${`0.0.0.0:${l.port}`.padEnd(18)}  0.0.0.0:*`),
    ]),
  )

const MAX_PINGS = 20

function ping({ machine }, args) {
  let count = 4
  let host = null
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '-c') count = Number(args[++i])
    else if (!args[i].startsWith('-')) host = args[i]
  }
  if (!host) return fail('ping: usage error: Destination address required', 2)
  if (!Number.isInteger(count) || count < 1) return fail('ping: invalid count')
  const address = machine.resolve(host)
  if (!address) return fail(`ping: ${host}: Name or service not known`, 2)
  const sent = Math.min(count, MAX_PINGS)
  const up = machine.isUp(address)
  const replies = Array.from(
    { length: up ? sent : 0 },
    (_, i) => `64 bytes from ${address}: icmp_seq=${i + 1} ttl=64 time=0.0${40 + ((i * 7) % 20)} ms`,
  )
  return {
    out: lines([
      `PING ${host} (${address}) 56(84) bytes of data.`,
      ...replies,
      '',
      `--- ${host} ping statistics ---`,
      `${sent} packets transmitted, ${replies.length} received, ${up ? 0 : 100}% packet loss`,
    ]),
    code: up ? 0 : 1,
  }
}

// ---- System ----------------------------------------------------------------

function sudo(ctx, args) {
  const [name, ...rest] = args
  if (!name || name.startsWith('-')) return fail('usage: sudo command [arguments]')
  if (name === 'cd' || !Object.hasOwn(COMMANDS, name)) return fail(`sudo: ${name}: command not found`)
  return COMMANDS[name]({ ...ctx, root: true }, rest)
}

function id({ machine: { user }, root }) {
  if (root) return ok('uid=0(root) gid=0(root) groups=0(root)\n')
  return ok(`uid=1000(${user}) gid=1000(${user}) groups=1000(${user}),27(sudo)\n`)
}

function uname({ machine }, args) {
  const kernel = '5.15.0-91-generic'
  if (args.includes('-a')) {
    return ok(`Linux ${machine.hostname} ${kernel} #101-Ubuntu SMP x86_64 GNU/Linux\n`)
  }
  return ok(args.includes('-r') ? `${kernel}\n` : 'Linux\n')
}

function which(_, args) {
  const found = args.filter((a) => Object.hasOwn(COMMANDS, a))
  return {
    out: lines(found.map((a) => `/usr/bin/${a}`)),
    code: found.length === args.length ? 0 : 1,
  }
}

function man(_, args) {
  const hint = { nmap: 'nmap -h', nc: 'nc -h' }
  return fail(`man: no manual pages here. Try: ${Object.hasOwn(hint, args[0]) ? hint[args[0]] : 'help'}`)
}

const noInternet = (name) => () =>
  fail(`${name}: this practice machine has no internet access. Nmap and netcat are already installed.`)

const HELP = `Commands on this practice machine:
  Network   nmap  nc  ip  ss  ping
  Files     ls  cd  pwd  cat  less  nano  grep  head  tail  wc  tee
            mkdir  touch  cp  mv  rm
  Other     sudo  echo  history  whoami  id  hostname  uname  date  which
            clear  exit  help

Join commands with | ; && or ||, and save output with > or >>.
Press Tab to complete a name, the up arrow for earlier commands, and Ctrl+C to
stop a running command.
`

export const COMMANDS = {
  nmap,
  nc,
  netcat: nc,
  ip,
  ss,
  ping,
  ls,
  cd,
  pwd: ({ term }) => ok(`${term.cwd}\n`),
  cat,
  less: cat,
  more: cat,
  nano,
  grep,
  head: headOrTail('head'),
  tail: headOrTail('tail'),
  wc,
  tee,
  mkdir,
  touch,
  cp: copyOrMove('cp'),
  mv: copyOrMove('mv'),
  rm,
  sudo,
  echo: (_, args) => ok(args[0] === '-n' ? args.slice(1).join(' ') : `${args.join(' ')}\n`),
  history: ({ term }) =>
    ok(lines(term.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`))),
  whoami: ({ machine, root }) => ok(`${root ? 'root' : machine.user}\n`),
  id,
  hostname: ({ machine }, args) =>
    ok(`${args.includes('-I') ? machine.network.address : machine.hostname}\n`),
  uname,
  date: ({ machine }) => ok(`${new Date(machine.now()).toUTCString().replace('GMT', 'UTC')}\n`),
  which,
  clear: ({ term }) => {
    term.lines = []
    return ok()
  },
  exit: ({ machine, term }) =>
    machine.closeTerminal(term.id)
      ? ok()
      : fail('exit: this is the only terminal, so it stays open'),
  true: () => ok(),
  false: () => ({ code: 1 }),
  sleep: () => ok(),
  man,
  apt: noInternet('apt'),
  'apt-get': noInternet('apt-get'),
  help: () => ok(HELP),
}
