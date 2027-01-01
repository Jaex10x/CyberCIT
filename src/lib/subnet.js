// IPv4 CIDR helpers, and the grading and explanations of the subnet drill.

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const toSuperscript = (n) => String(n).replace(/\d/g, (d) => SUPERSCRIPT[d])

const intToIp = (n) => [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join('.')

export function prefixToMask(prefix) {
  const bits = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  return intToIp(bits)
}

// Usable = 2^h − 2, which holds for /1–/30.
export function usableHosts(prefix) {
  return 2 ** (32 - prefix) - 2
}

const PRIVATE_RANGES = [
  { base: 0x0a000000, prefix: 8 }, // 10.0.0.0/8
  { base: 0xac100000, prefix: 12 }, // 172.16.0.0/12
  { base: 0xc0a80000, prefix: 16 }, // 192.168.0.0/16
]

// Practice problems for the interactive lab (student playground): a random
// private network, /22–/30, never the same prefix twice in a row.
export function generateProblem(previousPrefix) {
  let prefix
  do {
    prefix = 22 + Math.floor(Math.random() * 9) // 22..30
  } while (prefix === previousPrefix)

  const range = PRIVATE_RANGES[Math.floor(Math.random() * PRIVATE_RANGES.length)]
  const hostSpace = 2 ** (32 - range.prefix)
  const address = (range.base + Math.floor(Math.random() * hostSpace)) >>> 0
  const mask = (0xffffffff << (32 - prefix)) >>> 0
  return { network: intToIp((address & mask) >>> 0), prefix }
}

// The four numbers of a well written mask, or null.
export function readMask(input) {
  const octets = input.replace(/\s+/g, '').split('.')
  return octets.length === 4 && octets.every((o) => /^\d{1,3}$/.test(o) && Number(o) <= 255) ? octets.map(Number) : null
}

// A grade is { pass, message, wrong? }. `wrong` is only set on a well written answer, so
// a blank field or a typing mistake does not count as a wrong answer.
export function gradeMask(input, prefix) {
  const expected = prefixToMask(prefix)
  const value = input.replace(/\s+/g, '')

  if (!value) {
    return { pass: false, message: 'Enter a dotted-decimal mask, e.g. 255.255.255.0.' }
  }
  if (!readMask(value)) {
    return { pass: false, message: 'Use four octets between 0 and 255, separated by dots (a.b.c.d).' }
  }
  if (value === expected) {
    return { pass: true, message: `/${prefix} = ${expected}. ${prefix} network bits are set.` }
  }
  return {
    pass: false,
    wrong: true,
    message: `Hint: /${prefix} means ${prefix} ones followed by ${32 - prefix} zeros. Convert each 8-bit octet to decimal.`,
  }
}

export function gradeHosts(input, prefix) {
  const hostBits = 32 - prefix
  const expected = usableHosts(prefix)
  const value = input.replace(/[\s,]/g, '')

  if (!value) {
    return { pass: false, message: 'Enter the number of usable host addresses.' }
  }
  if (!/^\d+$/.test(value)) {
    return { pass: false, message: 'Use a whole number with no symbols.' }
  }
  const n = Number(value)
  if (n === expected) {
    return { pass: true, message: `2${toSuperscript(hostBits)} − 2 = ${expected} usable hosts.` }
  }
  if (n === 2 ** hostBits) {
    return {
      pass: false,
      wrong: true,
      message: 'Close. Subtract the network ID and broadcast address, which hosts cannot use.',
    }
  }
  return {
    pass: false,
    wrong: true,
    message: `Hint: there are ${hostBits} host bits. Usable hosts = 2ʰ − 2.`,
  }
}

export const PLACES = [128, 64, 32, 16, 8, 4, 2, 1]
const TH = ['1st', '2nd', '3rd', '4th']
const comma = (n) => n.toLocaleString('en-US')
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0)
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// The four octets of the mask: how many network bits, their place values, and the sum.
export function octetsOf(prefix) {
  return TH.map((_, i) => {
    const bits = Math.min(8, Math.max(0, prefix - i * 8))
    const places = PLACES.slice(0, bits)
    return { bits, value: sum(places), places }
  })
}

// How to get the right answer, in three steps: { title, text, yours? }. `yours` says what
// was wrong with the student's answer.
export function explain(prefix, { mask = '', hosts = '' } = {}) {
  const octets = octetsOf(prefix)
  const hostBits = 32 - prefix
  const total = 2 ** hostBits
  const part = octets.findIndex((o) => o.bits > 0 && o.bits < 8)
  const empty = octets.findIndex((o) => o.bits === 0)
  const { bits, places, value } = octets[part] ?? {}

  return [
    {
      title: 'Count the bits',
      text: [
        `/${prefix} means ${prefix} network bits.`,
        `Fill the octets from left to right: ${prefix} = ${octets.filter((o) => o.bits).map((o) => o.bits).join(' + ')}.`,
        `The other ${hostBits} bits are host bits.`,
      ].join(' '),
    },
    {
      title: 'Turn the bits into the mask',
      text: [
        'A full octet of 8 bits is 255.',
        bits === 1 && `In the ${TH[part]} octet, the first bit is ${value}.`,
        bits > 1 && `In the ${TH[part]} octet, the first ${bits} bits are ${places.join(' + ')} = ${value}.`,
        empty > 0 && `The ${TH[empty]} octet has no network bits, so it is 0.`,
        `The mask is ${prefixToMask(prefix)}.`,
      ].filter(Boolean).join(' '),
      yours: maskMistake(octets, readMask(mask)),
    },
    {
      title: 'Count the addresses',
      text: `Each host bit doubles the number of addresses, so ${hostBits} host bits give 2${toSuperscript(hostBits)} = ${comma(total)}. Devices cannot use the first one (the network address) or the last one (the broadcast address): ${comma(total)} − 2 = ${comma(total - 2)}.`,
      yours: gradeHosts(hosts, prefix).wrong ? hostsMistake(Number(hosts.replace(/[\s,]/g, '')), total) : undefined,
    },
  ]
}

function maskMistake(octets, written) {
  const at = written ? written.findIndex((n, i) => n !== octets[i].value) : -1
  if (at < 0) return undefined
  const start = `You wrote ${written[at]} in the ${TH[at]} octet`
  const bits = PLACES.findIndex((_, i) => sum(PLACES.slice(0, i)) === written[at])
  const found = written[at] === 255 ? 8 : bits
  return found < 0
    ? `${start}, not ${octets[at].value}.`
    : `${start}. That is ${plural(found, 'network bit')}, not ${octets[at].bits}.`
}

function hostsMistake(n, total) {
  const start = `You wrote ${comma(n)}`
  if (n === total) return `${start}. That still includes the network and broadcast addresses.`
  const bits = Math.log2(n + 2)
  return Number.isInteger(bits) && bits >= 2 && bits <= 31 ? `${start}, which is the answer for /${32 - bits}.` : `${start}.`
}

// ---- Extra drill modes: network range, same subnet, and VLSM sizing ---------

function ipToInt(text) {
  const octets = readMask(text)
  if (!octets) return null
  return (((octets[0] << 24) >>> 0) + (octets[1] << 16) + (octets[2] << 8) + octets[3]) >>> 0
}

export function subnetRange(ipText, prefix) {
  const ip = ipToInt(ipText)
  if (ip === null || prefix < 1 || prefix > 30) return null
  const mask = (0xffffffff << (32 - prefix)) >>> 0
  const blockSize = 2 ** (32 - prefix)
  const net = (ip & mask) >>> 0
  const bcast = (net + blockSize - 1) >>> 0
  return {
    network: intToIp(net),
    first: intToIp((net + 1) >>> 0),
    last: intToIp((bcast - 1) >>> 0),
    broadcast: intToIp(bcast),
    blockSize,
    usable: blockSize - 2,
  }
}

export function generateRangeProblem(previousPrefix) {
  let prefix
  do {
    prefix = 24 + Math.floor(Math.random() * 7) // 24..30
  } while (prefix === previousPrefix)
  const range = PRIVATE_RANGES[Math.floor(Math.random() * PRIVATE_RANGES.length)]
  const hostSpace = 2 ** (32 - range.prefix)
  const address = (range.base + Math.floor(Math.random() * hostSpace)) >>> 0
  return { ip: intToIp(address), prefix }
}

export function gradeIp(input, expected, label) {
  const value = input.replace(/\s+/g, '')
  if (!value) return { pass: false, message: `Enter the ${label.toLowerCase()}.` }
  if (!readMask(value)) return { pass: false, message: 'Use four octets between 0 and 255 (a.b.c.d).' }
  if (value === expected) return { pass: true, message: `${label} is ${expected}.` }
  return { pass: false, wrong: true, message: `Not ${value}. Check the subnet boundaries for this prefix.` }
}

export function generateSameSubnetProblem() {
  const prefix = 24 + Math.floor(Math.random() * 7) // 24..30
  const block = 2 ** (32 - prefix)
  const baseNet = (0xc0a80000 + Math.floor(Math.random() * 255) * 256) >>> 0
  const subnetStart = (baseNet + Math.floor(Math.random() * Math.max(1, 256 / block)) * block) >>> 0
  const same = Math.random() < 0.5
  const pickHost = (net) => (net + 1 + Math.floor(Math.random() * Math.max(1, block - 2))) >>> 0
  const a = pickHost(subnetStart)
  let otherNet = subnetStart
  if (!same) {
    // Pick an adjacent subnet so the question is realistic and non-trivial.
    const next = subnetStart + block
    const prev = subnetStart - block
    otherNet = Math.floor(next / 256) === Math.floor(subnetStart / 256) ? next : prev
  }
  let b = pickHost(otherNet)
  if (same && block > 3 && b === a) b = a === subnetStart + 1 ? a + 1 : a - 1
  return { a: intToIp(a), b: intToIp(b), prefix }
}

export function sameSubnet(a, b, prefix) {
  const ra = subnetRange(a, prefix)
  const rb = subnetRange(b, prefix)
  return Boolean(ra && rb && ra.network === rb.network)
}

export function gradeSameSubnet(choice, a, b, prefix) {
  const ra = subnetRange(a, prefix)
  const rb = subnetRange(b, prefix)
  const answer = ra.network === rb.network ? 'yes' : 'no'
  const detail = answer === 'yes'
    ? `Both belong to ${ra.network}/${prefix}.`
    : `${a} is in ${ra.network}/${prefix}, while ${b} is in ${rb.network}/${prefix}.`
  if (choice === answer) return { pass: true, message: detail }
  return { pass: false, wrong: true, message: `Not quite. ${detail}` }
}

const VLSM_NEEDS = [2, 5, 6, 10, 12, 14, 20, 25, 30, 45, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500]

export function vlsmFor(needed) {
  let hostBits = 2
  while (2 ** hostBits - 2 < needed) hostBits++
  const prefix = 32 - hostBits
  const total = 2 ** hostBits
  return { prefix, mask: prefixToMask(prefix), total, usable: total - 2, hostBits }
}

export function generateVlsmProblem(previousNeeded) {
  let needed
  do {
    needed = VLSM_NEEDS[Math.floor(Math.random() * VLSM_NEEDS.length)]
  } while (needed === previousNeeded)
  return { needed }
}

export function gradePrefix(input, needed) {
  const value = input.trim().replace(/^\//, '')
  const right = vlsmFor(needed)
  if (!value) return { pass: false, message: 'Enter a CIDR prefix such as /26.' }
  if (!/^\d{1,2}$/.test(value) || Number(value) < 1 || Number(value) > 30) {
    return { pass: false, message: 'Use a prefix between /1 and /30.' }
  }
  const p = Number(value)
  if (p === right.prefix) {
    return { pass: true, message: `/${p} (${right.mask}) gives 2${toSuperscript(right.hostBits)} − 2 = ${comma(right.usable)} usable hosts.` }
  }
  const given = usableHosts(p)
  if (given < needed) {
    return { pass: false, wrong: true, message: `/${p} only holds ${comma(given)} usable hosts. You need at least ${comma(needed)}.` }
  }
  return { pass: false, wrong: true, message: `/${p} holds ${comma(given)} usable hosts, which wastes addresses. A tighter prefix fits ${comma(needed)}.` }
}
