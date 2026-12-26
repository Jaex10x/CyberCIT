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
