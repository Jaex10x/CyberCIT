// A simulated nmap 7.80. It "scans" the machine's own listeners and the made-up
// hosts in machine.js. No real network traffic is ever sent.

const MAX_HOSTS = 1024
const MAX_PORT = 65535
// Like nmap, closed ports are listed one by one only when there are few of them.
const MAX_LISTED = 25

const SERVICES = {
  20: 'ftp-data', 21: 'ftp', 22: 'ssh', 23: 'telnet', 25: 'smtp', 53: 'domain', 80: 'http',
  110: 'pop3', 111: 'rpcbind', 135: 'msrpc', 139: 'netbios-ssn', 143: 'imap', 443: 'https',
  445: 'microsoft-ds', 993: 'imaps', 995: 'pop3s', 1234: 'hotline', 1433: 'ms-sql-s',
  3000: 'ppp', 3306: 'mysql', 3389: 'ms-wbt-server', 4444: 'krb524', 5432: 'postgresql',
  5900: 'vnc', 7777: 'cbt', 8000: 'http-alt', 8080: 'http-proxy', 8443: 'https-alt',
  8888: 'sun-answerbook', 9999: 'abyss',
}
const PORT_BY_NAME = Object.fromEntries(Object.entries(SERVICES).map(([p, n]) => [n, Number(p)]))

export const NMAP_VERSION = `Nmap version 7.80 ( https://nmap.org )
Platform: x86_64-pc-linux-gnu
Compiled with: liblua-5.3.6 openssl-3.0.2 nmap-libssh2-1.8.2 libz-1.2.11 libpcre-8.39 libpcap-1.10.1 nmap-libdnet-1.12 ipv6
Compiled without:
Available nsock engines: epoll poll select
`

const NMAP_HELP = `Nmap 7.80 ( https://nmap.org )
Usage: nmap [Scan Type(s)] [Options] {target specification}
These are the options this practice machine supports:
TARGET SPECIFICATION:
  Can pass hostnames, IP addresses, networks, etc.
  Ex: localhost, 172.18.0.1, 172.18.0.0/24, 172.18.0.1-10
HOST DISCOVERY:
  -sn: Ping Scan - disable port scan
  -Pn: Treat all hosts as online -- skip host discovery
  -n: Never do DNS resolution
SCAN TECHNIQUES:
  -sS/sT: TCP SYN/Connect() scans
PORT SPECIFICATION:
  -p <port ranges>: Only scan specified ports
    Ex: -p22; -p1-65535; -p 22,80,7777
  -F: Fast mode - Scan fewer ports than the default scan
SERVICE/VERSION DETECTION:
  -sV: Probe open ports to determine service/version info
TIMING:
  -T<0-5>: Set timing template (higher is faster)
OUTPUT:
  -oN <file>: Output scan in normal format to the given file.
  -v: Increase verbosity level
  --open: Only show open ports
MISC:
  -V: Print version number
  -h: Print this help summary page.
EXAMPLES:
  nmap -v -p 7777 localhost
  nmap -v -sn 172.18.0.0/24
`

// Real nmap options that need more than this machine can simulate.
const UNAVAILABLE = /^(-A|-O|-6|-D|-S|-e|-g|-f|-d+|-r|-R|-iL|-iR|-oX|-oG|-oS|-oA|-PS.*|-PA.*|-PU.*|-PE|-PP|-PM|-sC|-sU|-sA|-sW|-sM|-sN|-sF|-sX|-sO|-sY|-sZ|-sL|-sI|--script.*|--top-ports.*|--exclude.*|--traceroute|--reason|--packet-trace|--iflist|--osscan.*|--version-.+|--min-.+|--max-.+|--host-timeout.*|--scan-delay.*|--dns-servers.*|--system-dns|--append-output|--resume)$/

const usage = (message) => ({
  err: `${message}\nSee the output of nmap -h for a summary of options.\n`,
  code: 255,
})
const quit = (message) => ({ err: `${message}\nQUITTING!\n`, code: 1 })

function parseArgs(args) {
  const o = { verbose: false, ports: null, targets: [], types: new Set(), output: null }
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    const type = /^-s([TSVn]+)$/.exec(a)
    if (!a.startsWith('-') || a === '-') o.targets.push(a)
    else if (a === '--version' || a === '-V') return { version: true }
    else if (a === '-h' || a === '--help') return { help: true }
    else if (/^-v+\d?$/.test(a)) o.verbose = true
    else if (type) for (const t of type[1]) o.types.add(t)
    else if (a === '-Pn') o.noPing = true
    else if (a === '-n') o.noDns = true
    else if (a === '-F') o.fast = true
    else if (a === '--open') o.openOnly = true
    else if (/^-T([0-5]|paranoid|sneaky|polite|normal|aggressive|insane)$/.test(a)) continue
    else if (a === '-T') {
      if (!args[++i]) return usage("nmap: option requires an argument -- 'T'")
    } else if (a === '-oN') {
      o.output = args[++i]
      if (!o.output) return usage("nmap: option '-oN' requires an argument")
    } else if (a.startsWith('-p')) {
      const spec = a.length > 2 ? a.slice(2) : args[++i]
      if (!spec) return usage("nmap: option requires an argument -- 'p'")
      const ports = parsePorts(spec)
      if (ports.err) return ports
      o.ports = ports.ranges
    } else if (UNAVAILABLE.test(a)) {
      return { err: `nmap: the option ${a} is not available on this practice machine. Run nmap -h to see what is.\n`, code: 1 }
    } else return usage(`nmap: unrecognized option '${a}'`)
  }
  return o
}

// "22,80,1-100" → sorted ranges with overlaps merged: [[1, 100]]
function parsePorts(spec) {
  const ranges = []
  for (const part of spec.split(',')) {
    const name = Object.hasOwn(PORT_BY_NAME, part) ? PORT_BY_NAME[part] : null
    const m = /^(\d*)(-?)(\d*)$/.exec(part)
    const lo = name ?? (m && part ? Number(m[1] || 1) : NaN)
    const hi = name ?? (m?.[2] ? Number(m[3] || MAX_PORT) : lo)
    if (!(lo <= hi && hi <= MAX_PORT)) {
      return quit(
        'Error #487: Your port specifications are illegal.  Example of proper form: "-100,200-1024,T:3000-4000,U:60000-"',
      )
    }
    ranges.push([lo, hi])
  }
  ranges.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [lo, hi] of ranges) {
    const last = merged.at(-1)
    if (last && lo <= last[1] + 1) last[1] = Math.max(last[1], hi)
    else merged.push([lo, hi])
  }
  return { ranges: merged }
}

// One part of "172.18.0.1-10": a number, a range, a list or *.
function parseOctet(text) {
  const values = new Set()
  for (const part of text.split(',')) {
    const m = /^(?:(\d{1,3})|(\d{0,3})-(\d{0,3})|\*)$/.exec(part)
    if (!m) return null
    const lo = part === '*' ? 0 : Number(m[1] ?? (m[2] || 0))
    const hi = part === '*' ? 255 : Number(m[1] ?? (m[3] || 255))
    if (lo > hi || hi > 255) return null
    for (let n = lo; n <= hi; n++) values.add(n)
  }
  return [...values].sort((a, b) => a - b)
}

// A target → { ips } | { tooMany } | null when it cannot be resolved.
function resolveTarget(target, machine) {
  const known = machine.resolve(target)
  if (known && !/^[\d.]+$/.test(target)) return { ips: [known], name: target }

  const cidr = /^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d{1,2})$/.exec(target)
  if (cidr) {
    const [a, b, c, d, prefix] = cidr.slice(1).map(Number)
    if ([a, b, c, d].some((n) => n > 255) || prefix > 32) return null
    const size = 2 ** (32 - prefix)
    if (size > MAX_HOSTS) return { tooMany: true }
    const address = a * 2 ** 24 + b * 2 ** 16 + c * 256 + d
    const first = address - (address % size)
    return {
      ips: Array.from({ length: size }, (_, i) =>
        [24, 16, 8, 0].map((shift) => Math.floor((first + i) / 2 ** shift) % 256).join('.'),
      ),
    }
  }

  const parts = target.split('.')
  if (parts.length !== 4) return null
  const octets = parts.map(parseOctet)
  if (octets.includes(null)) return null
  if (octets.reduce((n, o) => n * o.length, 1) > MAX_HOSTS) return { tooMany: true }
  const [as, bs, cs, ds] = octets
  return {
    ips: as.flatMap((a) =>
      bs.flatMap((b) => cs.flatMap((c) => ds.map((d) => `${a}.${b}.${c}.${d}`))),
    ),
  }
}

const inRanges = (port, ranges) => ranges.some(([lo, hi]) => port >= lo && port <= hi)
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`

// Scan results for one host that is up (or assumed up with -Pn).
function scanPorts(ip, o, machine) {
  const isUp = machine.isUp(ip)
  const open = machine.openPorts(ip).filter((p) => !o.ports || inRanges(p.port, o.ports))
  const total = o.ports
    ? o.ports.reduce((n, [lo, hi]) => n + hi - lo + 1, 0)
    : o.fast
      ? 100
      : 1000
  const idle = isUp ? 'closed' : 'filtered'
  const rows = open.map((p) => ({ ...p, state: 'open' }))
  let hidden = total - rows.length
  if (o.ports && total <= MAX_LISTED) {
    for (const [lo, hi] of o.ports) {
      for (let port = lo; port <= hi; port++) {
        if (!open.some((p) => p.port === port)) rows.push({ port, state: idle })
      }
    }
    hidden = 0
  }
  rows.sort((a, b) => a.port - b.port)
  return { ip, rows, hidden, idle, total }
}

function portTable(rows, withVersion) {
  const cells = rows.map((r) => {
    const known = SERVICES[r.port] ?? 'unknown'
    // With -sV, a ? marks a service that answered but was not recognised.
    const service = withVersion && r.state === 'open' ? (r.service ?? `${known}?`) : known
    return [`${r.port}/tcp`, r.state, service, (withVersion && r.version) || '']
  })
  const table = [['PORT', 'STATE', 'SERVICE', withVersion ? 'VERSION' : ''], ...cells]
  const widths = [0, 1, 2].map((c) => Math.max(...table.map((row) => row[c].length)))
  return table.map((row) => row.map((t, c) => t.padEnd(widths[c] ?? 0)).join(' ').trimEnd())
}

function hostReport(host, o, root, label, machine) {
  const lines = [`Nmap scan report for ${label}`]
  const local = machine.isLocal(host.ip)
  lines.push(`Host is up${machine.isUp(host.ip) ? ` (0.0000${local ? 40 : 55}s latency).` : '.'}`)
  if (host.rows) {
    const rows = o.openOnly ? host.rows.filter((r) => r.state === 'open') : host.rows
    if (host.hidden > 0 && host.rows.length === 0) {
      lines.push(`All ${plural(host.total, 'scanned port')} on ${label} are ${host.idle}`)
    } else if (host.hidden > 0) {
      lines.push(`Not shown: ${plural(host.hidden, `${host.idle} port`)}`)
    }
    if (rows.length > 0) {
      if (host.hidden === 0) lines.push('')
      lines.push(...portTable(rows, o.types.has('V')))
    }
  }
  if (root && !local && machine.isUp(host.ip)) {
    const hex = host.ip.split('.').map((n) => Number(n).toString(16).padStart(2, '0').toUpperCase())
    lines.push(`MAC Address: 02:42:${hex.join(':')} (Unknown)`)
  }
  return [...lines, '']
}

// → { out, err, code, scan }. `scan` describes a finished scan, for the lab checks.
export function runNmap(args, { machine, root, writeFile }) {
  const o = parseArgs(args)
  if (o.version) return { out: NMAP_VERSION, code: 0 }
  if (o.help || args.length === 0) return { out: NMAP_HELP, code: 0 }
  if (o.err) return o

  const { types, verbose } = o
  if (types.has('S') && !root) {
    return quit('You requested a scan type which requires root privileges.')
  }
  if (types.has('n') && (o.ports || o.fast)) {
    return quit('You cannot use -F (fast scan) or -p (explicit port selection) when not doing a port scan')
  }

  let err = ''
  const ips = new Set()
  const givenNames = {}
  for (const target of o.targets) {
    const found = resolveTarget(target, machine)
    if (found?.tooMany || (found && ips.size + found.ips.length > MAX_HOSTS)) {
      return quit(`"${target}" is too many addresses: this practice machine scans up to ${MAX_HOSTS} at a time.`)
    }
    if (!found) err += `Failed to resolve "${target}".\n`
    for (const ip of found?.ips ?? []) {
      ips.add(ip)
      if (found.name) givenNames[ip] = found.name
    }
  }

  const stamp = new Date(machine.now()).toISOString()
  const clock = stamp.slice(11, 16)
  const started = `${stamp.slice(0, 10)} ${clock} UTC`
  const head = [`Starting Nmap 7.80 ( https://nmap.org ) at ${started}`]
  if (ips.size === 0) {
    err += 'WARNING: No targets were specified, so 0 hosts scanned.\n'
    return {
      out: `${head[0]}\nNmap done: 0 IP addresses (0 hosts up) scanned in 0.02 seconds\n`,
      err,
      code: 0,
    }
  }

  const label = (ip) => {
    const name = givenNames[ip] ?? (o.noDns ? null : machine.nameOf(ip))
    return name ? `${name} (${ip})` : ip
  }
  const all = [...ips]
  const up = o.noPing ? all : all.filter((ip) => machine.isUp(ip))
  const hosts = up.map((ip) => (types.has('n') ? { ip } : scanPorts(ip, o, machine)))
  const openCount = hosts.reduce(
    (n, h) => n + (h.rows?.filter((r) => r.state === 'open').length ?? 0),
    0,
  )
  const subject = (list) => (list.length === 1 ? label(list[0]) : `${list.length} hosts`)

  if (verbose) {
    const phase = (name, scanning, completed, seconds = '0.01') =>
      head.push(
        `Initiating ${name} at ${clock}`,
        `Scanning ${scanning}`,
        `Completed ${name} at ${clock}, ${seconds}s elapsed (${completed})`,
      )
    if (!o.noPing) {
      phase('Ping Scan', `${subject(all)} [2 ports]`, `${plural(all.length, 'total host')}`)
      for (const ip of all) {
        if (!machine.isUp(ip)) head.push(`Nmap scan report for ${ip} [host down]`)
      }
    }
    if (!types.has('n') && hosts.length > 0) {
      const name = root && !types.has('T') ? 'SYN Stealth Scan' : 'Connect Scan'
      const { total } = hosts[0]
      head.push(`Initiating ${name} at ${clock}`, `Scanning ${subject(up)} [${plural(total, 'port')}]`)
      for (const h of hosts) {
        for (const r of h.rows) {
          if (r.state === 'open') head.push(`Discovered open port ${r.port}/tcp on ${h.ip}`)
        }
      }
      head.push(`Completed ${name} at ${clock}, 0.01s elapsed (${plural(total * up.length, 'total port')})`)
      if (types.has('V') && openCount > 0) {
        phase(
          'Service scan',
          `${plural(openCount, 'service')} on ${subject(up)}`,
          `${plural(openCount, 'service')} on ${plural(up.length, 'host')}`,
          '6.06',
        )
      }
    }
  }

  const report = hosts
    .filter((h) => !o.openOnly || h.rows?.some((r) => r.state === 'open'))
    .flatMap((h) => hostReport(h, o, root, label(h.ip), machine))
  const foot = []
  if (verbose) foot.push('Read data files from: /usr/bin/../share/nmap')
  if (types.has('V')) {
    foot.push(
      'Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .',
    )
  }
  if (up.length === 0 && !verbose) {
    foot.push('Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn')
  }
  const seconds = types.has('V') && openCount > 0 ? '6.31' : '0.05'
  const addresses = `${all.length} IP address${all.length === 1 ? '' : 'es'}`
  const done = `${addresses} (${plural(up.length, 'host')} up) scanned in ${seconds} seconds`

  const out = [...head, ...report, ...foot, `Nmap done: ${done}`].join('\n') + '\n'
  const outputs = [out]
  if (o.output) {
    const saved = [
      `# Nmap 7.80 scan initiated ${started} as: nmap ${args.join(' ')}`,
      ...report,
      ...foot,
      `# Nmap done at ${started} -- ${done}`,
    ].join('\n') + '\n'
    const failed = writeFile(o.output, saved)
    if (failed) return quit(`Failed to open normal output file ${o.output} for writing: ${failed}`)
    outputs.push(saved)
  }

  // A full connection reaches the listener; a root SYN scan never finishes the
  // handshake, so only service detection does.
  const connects = !types.has('n') && (!root || types.has('T') || types.has('V'))
  if (connects) {
    for (const h of hosts) {
      for (const r of h.rows) if (r.state === 'open') machine.connect(h.ip, r.port)
    }
  }

  return {
    out,
    err,
    code: 0,
    scan: { hosts, root, serviceDetection: types.has('V'), outputs },
  }
}
