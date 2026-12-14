// IPv4 CIDR helpers + auto-grader messages used by the hero lab preview.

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

export function gradeMask(input, prefix) {
  const expected = prefixToMask(prefix)
  const value = input.replace(/\s+/g, '')

  if (!value) {
    return { pass: false, message: 'Enter a dotted-decimal mask, e.g. 255.255.255.0.' }
  }
  if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(value) || value.split('.').some((o) => Number(o) > 255)) {
    return { pass: false, message: 'Use four octets between 0 and 255, separated by dots (a.b.c.d).' }
  }
  if (value === expected) {
    return { pass: true, message: `/${prefix} = ${expected}. ${prefix} network bits are set.` }
  }
  return {
    pass: false,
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
      message: 'Close. Subtract the network ID and broadcast address, which hosts cannot use.',
    }
  }
  return {
    pass: false,
    message: `Hint: there are ${hostBits} host bits. Usable hosts = 2ʰ − 2.`,
  }
}
