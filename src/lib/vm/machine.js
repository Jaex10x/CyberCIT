import { COMMANDS } from './commands.js'
import { createFiles } from './files.js'
import { expandWord, forLoop, isLoop, isLoopOpen, loopBody, parseLine } from './shell.js'
import { DNS, FILES, FOLDERS, PROCESSES, SITES } from './world.js'

// A small simulated Linux machine: files, terminals, and a made-up network.
// Everything runs in the browser and nothing touches the real network.
// Components read it with useSyncExternalStore(machine.subscribe, machine.getSnapshot).

const MAX_LINES = 1000
const MAX_TERMINALS = 4
const MAX_SCRIPT_DEPTH = 5

const USER = 'student'
const HOSTNAME = 'cybercit'
const HOME = `/home/${USER}`

const NETWORK = {
  address: '172.18.0.3',
  prefix: 16,
  network: '172.18.0.0',
  broadcast: '172.18.255.255',
  gateway: '172.18.0.1',
}

const SSH = {
  port: 22,
  service: 'ssh',
  version: 'OpenSSH 8.9p1 Ubuntu 3ubuntu0.6 (Ubuntu Linux; protocol 2.0)',
}
const HTTP = { port: 80, service: 'http', version: 'nginx 1.18.0 (Ubuntu)' }

// Other computers on the practice network.
const HOSTS = {
  '172.18.0.1': { name: 'gateway.lab', ports: [] },
  '172.18.0.2': { name: 'files.lab', ports: [SSH, HTTP] },
  '172.18.0.7': { name: 'printer.lab', ports: [HTTP, { port: 7777 }] },
}

const SEED_FILES = {
  ...FILES,
  '/etc/hostname': `${HOSTNAME}\n`,
  '/etc/hosts': [
    '127.0.0.1 localhost',
    `${NETWORK.address} ${HOSTNAME}`,
    ...Object.entries(HOSTS).map(([address, h]) => `${address} ${h.name}`),
    '',
  ].join('\n'),
}

const isLocal = (ip) => ip.startsWith('127.') || ip === NETWORK.address
const hostAt = (ip) => (Object.hasOwn(HOSTS, ip) ? HOSTS[ip] : null)
const isUp = (ip) => isLocal(ip) || hostAt(ip) !== null

function nameOf(ip) {
  if (ip === '127.0.0.1') return 'localhost'
  return ip === NETWORK.address ? HOSTNAME : (hostAt(ip)?.name ?? null)
}

// A host name or a plain IPv4 address → the address, or null.
function resolve(name) {
  if (name === 'localhost') return '127.0.0.1'
  if (name === HOSTNAME) return NETWORK.address
  const octets = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(name)
  if (octets) return octets.slice(1).every((n) => Number(n) <= 255) ? name : null
  return Object.keys(HOSTS).find((ip) => HOSTS[ip].name === name) ?? null
}

export function createMachine({ now = Date.now } = {}) {
  const files = createFiles({ now, home: HOME, seed: SEED_FILES, folders: FOLDERS })
  const processes = PROCESSES.map((p) => ({ ...p }))
  const firewall = { enabled: false, incoming: 'deny', rules: [] }
  const terminals = []
  const scans = []
  const ran = []
  const subscribers = new Set()
  let nextKey = 0
  let nextTerminalId = 1
  let nextSourcePort = 41000
  let snapshot = null

  const find = (id) => terminals.find((t) => t.id === id)
  const resolvePath = (term, path) => files.resolvePath(term.cwd, path)

  // ---- What a terminal shows -------------------------------------------------

  function addLine(term, line) {
    term.lines.push({ key: nextKey++, ...line })
    if (term.lines.length > MAX_LINES) term.lines.splice(0, term.lines.length - MAX_LINES)
  }

  function print(term, text, kind = 'out') {
    if (text === '') return
    for (const line of text.replace(/\n$/, '').split('\n')) addLine(term, { kind, text: line })
  }

  // The line the user typed, after its prompt.
  const echo = (term, text) => addLine(term, { kind: 'cmd', prompt: promptOf(term), text })

  // The folder a terminal is in, with the home folder written as ~.
  function folderOf({ cwd }) {
    const inHome = cwd === HOME || cwd.startsWith(`${HOME}/`)
    return inHome ? `~${cwd.slice(HOME.length)}` : cwd
  }

  function promptOf(term) {
    if (term.foreground) return ''
    if (term.pending !== null) return '> '
    return `${USER}@${HOSTNAME}:${folderOf(term)}$ `
  }

  function commit() {
    snapshot = {
      canOpenTerminal: terminals.length < MAX_TERMINALS,
      terminals: terminals.map((t) => ({
        id: t.id,
        name: `Terminal ${t.id}`,
        title: `${USER}@${HOSTNAME}: ${folderOf(t)}`,
        lines: [...t.lines],
        history: [...t.history],
        foreground: t.foreground,
        prompt: promptOf(t),
      })),
    }
    for (const notify of subscribers) notify()
  }

  function openTerminal() {
    if (terminals.length >= MAX_TERMINALS) return null
    const id = nextTerminalId++
    terminals.push({
      id,
      cwd: `${HOME}/project`,
      previousDir: null,
      lines: [],
      history: [],
      foreground: null,
      pending: null, // a loop typed over several lines, until its "done"
      status: 0,
      vars: {},
      depth: 0, // scripts running inside scripts
    })
    commit()
    return id
  }

  // Closing a terminal stops what runs in it. The last one stays open.
  function closeTerminal(id) {
    const i = terminals.findIndex((t) => t.id === id)
    if (i < 0 || terminals.length === 1) return false
    terminals.splice(i, 1)
    commit()
    return true
  }

  // ---- Listeners -------------------------------------------------------------

  const listeners = () =>
    terminals
      .filter((t) => t.foreground?.type === 'listener')
      .map((t) => ({ ...t.foreground, terminalId: t.id }))

  const openPorts = (ip) =>
    isLocal(ip) ? listeners().map(({ port }) => ({ port })) : (hostAt(ip)?.ports ?? [])

  function announceListener(term) {
    const { verbose, port } = term.foreground
    if (verbose) print(term, `Listening on 0.0.0.0 ${port}`)
  }

  // A full connection to a port. netcat serves one connection and exits, unless
  // a loop restarts it or it keeps listening (-k).
  function connect(ip, port) {
    if (!isLocal(ip)) return
    const term = terminals.find(
      (t) => t.foreground?.type === 'listener' && t.foreground.port === port,
    )
    if (!term) return
    const { verbose, numeric, loop, keepOpen } = term.foreground
    const from = numeric ? ip : (nameOf(ip) ?? ip)
    if (verbose) print(term, `Connection received on ${from} ${nextSourcePort++}`)
    if (loop) announceListener(term)
    else if (!keepOpen) term.foreground = null
  }

  // ---- Running commands --------------------------------------------------------

  // Runs one pipeline and returns its exit status.
  function runPipeline(term, pipeline, loop) {
    const env = {
      vars: {
        ...term.vars,
        HOME,
        USER,
        PWD: term.cwd,
        SHELL: '/bin/bash',
        HOSTNAME,
        '?': String(term.status),
      },
      home: HOME,
      glob: (pattern) => files.glob(term.cwd, pattern),
    }
    let stdin = null
    let status = 0

    for (const [i, command] of pipeline.entries()) {
      const [name, ...args] = command.words.flatMap((w) => expandWord(w, env))
      let outFile = null
      let errFile = null
      let mergeErr = false
      let failed = ''

      for (const { op, word } of command.redirects) {
        if (op === '2>&1') {
          mergeErr = true
          continue
        }
        const [target = ''] = expandWord(word, env)
        const path = resolvePath(term, target)
        let error
        if (op === '<') {
          const input = files.readFile(path)
          error = input.error
          stdin = input.text ?? ''
        } else {
          // Like bash, the file is created (or emptied) before the command runs.
          error = files.writeFile(path, '', { append: op.endsWith('>>') })
          if (op.startsWith('2')) errFile = path
          else outFile = path
          if (op === '&>') mergeErr = true
        }
        if (error) {
          failed = `bash: ${target}: ${error}\n`
          break
        }
      }

      let result = { code: 0 }
      if (failed) {
        outFile = errFile = null
        mergeErr = false
        result = { err: failed, code: 1 }
      } else if (command.words.length > 0 && /^[A-Za-z_]\w*=/.test(name ?? '') && args.length === 0) {
        const cut = name.indexOf('=')
        term.vars[name.slice(0, cut)] = name.slice(cut + 1)
      } else if (name?.includes('/')) {
        result = runFile(term, name)
      } else if (name !== undefined) {
        ran.push([name, ...args])
        const tty = pipeline.length === 1 && outFile === null
        result = Object.hasOwn(COMMANDS, name)
          ? COMMANDS[name]({ machine, term, root: false, stdin, tty }, args)
          : { err: `${name}: command not found\n`, code: 127 }
      }

      let { out = '', err = '' } = result
      if (mergeErr) {
        out += err
        err = ''
      }
      if (errFile) files.writeFile(errFile, err, { append: true })
      else print(term, err, 'err')
      if (outFile) {
        files.writeFile(outFile, out, { append: true })
        out = ''
      }
      if (i === pipeline.length - 1) print(term, out)
      stdin = out
      status = result.code

      if (result.foreground) {
        term.foreground = { ...result.foreground, loop }
        if (term.foreground.type === 'listener') announceListener(term)
      }
    }
    return status
  }

  // "./check.sh": a script needs its execute bit to run by name.
  function runFile(term, name) {
    const path = resolvePath(term, name)
    const file = files.entry(path)
    if (!file) return { err: `bash: ${name}: No such file or directory\n`, code: 127 }
    if (file.type === 'dir') return { err: `bash: ${name}: Is a directory\n`, code: 126 }
    if (!(file.mode & (file.owner === USER ? 0o100 : 0o001))) {
      return { err: `bash: ${name}: Permission denied\n`, code: 126 }
    }
    if (file.content.startsWith('\u007fELF')) {
      return { err: `bash: ${name}: this practice machine does not run unknown programs\n`, code: 126 }
    }
    ran.push([path])
    return runText(term, name, file.content)
  }

  function runText(term, name, text) {
    if (term.depth >= MAX_SCRIPT_DEPTH) return { err: `bash: ${name}: too many scripts inside scripts\n`, code: 1 }
    term.depth++
    runScript(term, text)
    term.depth--
    return { code: term.status }
  }

  function runScript(term, script, loop = false) {
    const each = forLoop(script)
    if (each) {
      const words = parseLine(`echo ${each.words}`).statements?.[0].pipeline[0].words.slice(1) ?? []
      const env = { vars: term.vars, home: HOME, glob: (pattern) => files.glob(term.cwd, pattern) }
      for (const value of words.flatMap((w) => expandWord(w, env))) {
        term.vars[each.name] = value
        runScript(term, each.body)
        if (term.foreground) return
      }
      return
    }
    const { statements, error } = parseLine(script)
    if (error) {
      print(term, error, 'err')
      term.status = 2
      return
    }
    for (const { joiner, background, pipeline } of statements) {
      if (joiner === '&&' && term.status !== 0) continue
      if (joiner === '||' && term.status === 0) continue
      if (background) {
        print(
          term,
          'bash: background jobs (&) are not available here. Open another terminal instead.',
          'err',
        )
        term.status = 1
        return
      }
      term.status = runPipeline(term, pipeline, loop)
      if (term.foreground) return // the terminal is busy now
    }
  }

  // The only endless loop this machine runs is one around a netcat listener.
  function runLoop(term, line) {
    const body = loopBody(line)
    let problem = ''
    if (body === null) {
      problem = 'bash: syntax error in the loop. Write it as: while true; do COMMAND; done'
    } else if (!/^(sudo\s+)?(nc|netcat)\s+(.*\s)?-\w*l/.test(body)) {
      problem = 'bash: on this practice machine a while loop can only repeat a listener (nc -l).'
    }
    if (problem) {
      print(term, problem, 'err')
      term.status = 2
    } else {
      runScript(term, body, true)
    }
  }

  function run(id, line) {
    const term = find(id)
    if (!term || term.foreground?.type === 'editor') return
    echo(term, line)
    // While netcat listens, it reads what is typed, but nobody is connected.
    if (!term.foreground) {
      const script = term.pending === null ? line : `${term.pending}\n${line}`
      term.pending = isLoopOpen(script) ? script : null
      if (term.pending === null && script.trim()) {
        // A loop typed over several lines is remembered as one line.
        const entry = script.replace(/\bdo\s*\n/g, 'do ').replace(/\s*;?\s*\n\s*/g, '; ')
        if (term.history.at(-1) !== entry) term.history.push(entry)
        if (isLoop(script)) runLoop(term, script)
        else runScript(term, script)
      }
    }
    commit()
  }

  // Ctrl+C: stops a listener, or drops the line being typed.
  function interrupt(id, typed = '') {
    const term = find(id)
    if (!term || term.foreground?.type === 'editor') return
    echo(term, `${typed}^C`)
    term.foreground = null
    term.pending = null
    term.status = 130
    commit()
  }

  // Tab: the typed text with its last word completed as far as it is certain.
  // When there are several choices, they are listed in the terminal.
  function complete(id, text) {
    const term = find(id)
    if (!term || term.foreground) return text
    const start = text.search(/[^\s|;&<>]*$/)
    const word = text.slice(start)
    const cut = word.lastIndexOf('/') + 1
    const base = word.slice(cut)
    const isCommand = !cut && /(^|[|;&]|\bsudo\s)\s*$/.test(text.slice(0, start))
    let choices
    if (isCommand) {
      choices = Object.keys(COMMANDS)
        .filter((c) => c.startsWith(word))
        .map((c) => `${c} `)
    } else {
      const dir = word.slice(0, cut).replace(/^~(?=\/)/, HOME)
      choices = files
        .list(resolvePath(term, dir || '.'))
        .filter((i) => i.name.startsWith(base) && i.name.startsWith('.') === base.startsWith('.'))
        .map((i) => i.name + (i.entry.type === 'dir' ? '/' : ' '))
    }
    if (choices.length === 0) return text
    let common = choices[0]
    for (const c of choices) while (!c.startsWith(common)) common = common.slice(0, -1)
    if (choices.length > 1 && common === base) {
      echo(term, text)
      print(term, choices.map((c) => c.trimEnd()).join('  '))
      commit()
    }
    return text.slice(0, start) + word.slice(0, cut) + common
  }

  function clear(id) {
    const term = find(id)
    if (!term) return
    term.lines = []
    commit()
  }

  // ---- nano --------------------------------------------------------------------

  // Returns true when the file was saved.
  function saveEditor(id, content) {
    const term = find(id)
    if (term?.foreground?.type !== 'editor') return false
    const { path, root } = term.foreground
    const text = content === '' || content.endsWith('\n') ? content : `${content}\n`
    const saved = files.writeFile(path, text, { root }) === ''
    if (saved) commit()
    return saved
  }

  function closeEditor(id) {
    const term = find(id)
    if (term?.foreground?.type !== 'editor') return
    term.foreground = null
    commit()
  }

  function exportState() {
    return {
      files: files.exportFiles(),
      processes: processes.map((p) => ({ ...p })),
      firewall: {
        enabled: firewall.enabled,
        incoming: firewall.incoming,
        rules: firewall.rules.map((r) => ({ ...r })),
      },
      scans: scans.map((s) => ({ ...s, hosts: s.hosts.map((h) => ({ ...h })), outputs: [...s.outputs] })),
      ran: ran.map((words) => [...words]),
    }
  }

  function importState(state) {
    if (!state || typeof state !== 'object') return false
    if (!files.importFiles(state.files)) return false
    if (Array.isArray(state.processes)) {
      processes.length = 0
      for (const p of state.processes) processes.push({ ...p })
    }
    if (state.firewall && typeof state.firewall === 'object') {
      firewall.enabled = Boolean(state.firewall.enabled)
      firewall.incoming = state.firewall.incoming === 'allow' ? 'allow' : 'deny'
      firewall.rules = Array.isArray(state.firewall.rules) ? state.firewall.rules.map((r) => ({ ...r })) : []
    }
    if (Array.isArray(state.scans)) {
      scans.length = 0
      for (const s of state.scans) scans.push({ ...s })
    }
    if (Array.isArray(state.ran)) {
      ran.length = 0
      for (const words of state.ran) if (Array.isArray(words)) ran.push([...words])
    }
    if (terminals[0]) {
      print(terminals[0], 'Previous session restored. Background listeners must be restarted if needed.\n\n', 'muted')
    }
    commit()
    return true
  }

  const machine = {
    ...files,
    user: USER,
    hostname: HOSTNAME,
    home: HOME,
    network: NETWORK,
    now,
    sites: SITES,
    dns: DNS,
    processes,
    firewall,
    runText,
    resolvePath,
    isLocal,
    isUp,
    nameOf,
    resolve,
    openPorts,
    connect,
    listeners,
    recordScan: (scan) => scans.push(scan),
    // What happened so far, for lab checks.
    scans: () => scans,
    ran: () => ran,
    exportState,
    importState,
    openTerminal,
    closeTerminal,
    run,
    interrupt,
    complete,
    clear,
    saveEditor,
    closeEditor,
    subscribe(notify) {
      subscribers.add(notify)
      return () => subscribers.delete(notify)
    },
    getSnapshot: () => snapshot,
  }

  // The first terminal greets the student the way a login to Linux does.
  openTerminal()
  print(terminals[0], 'Welcome to Ubuntu 22.04 LTS (GNU/Linux 5.15.0-91-generic x86_64)\n\n')
  print(terminals[0], 'Your files are in ~/project and ~/labs. Type help to see the commands.\n\n', 'muted')
  commit()
  return machine
}
