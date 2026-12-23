// MD5, SHA-1 and SHA-256 of a text (as UTF-8), in hex. The browser's own
// crypto.subtle is asynchronous and has no MD5, and the shell is synchronous.

const rotl = (x, n) => (x << n) | (x >>> (32 - n))
const rotr = (x, n) => (x >>> n) | (x << (32 - n))
const hex = (n) => (n >>> 0).toString(16).padStart(8, '0')

// The message padded to 64-byte blocks, as a DataView.
function pad(text, littleEndian) {
  const bytes = new TextEncoder().encode(text)
  const size = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(size)
  padded.set(bytes)
  padded[bytes.length] = 0x80
  const view = new DataView(padded.buffer)
  const bits = bytes.length * 8
  view.setUint32(size - (littleEndian ? 8 : 4), bits, littleEndian)
  return view
}

const MD5_K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32))
const MD5_S = [[7, 12, 17, 22], [5, 9, 14, 20], [4, 11, 16, 23], [6, 10, 15, 21]]

export function md5(text) {
  const view = pad(text, true)
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]
  for (let at = 0; at < view.byteLength; at += 64) {
    let [a, b, c, d] = h
    for (let i = 0; i < 64; i++) {
      const round = i >> 4
      const f = [(b & c) | (~b & d), (d & b) | (~d & c), b ^ c ^ d, c ^ (b | ~d)][round]
      const g = [i, (5 * i + 1) % 16, (3 * i + 5) % 16, (7 * i) % 16][round]
      const sum = (a + f + MD5_K[i] + view.getUint32(at + g * 4, true)) | 0
      a = d
      d = c
      c = b
      b = (b + rotl(sum, MD5_S[round][i % 4])) | 0
    }
    ;[a, b, c, d].forEach((v, i) => (h[i] = (h[i] + v) | 0))
  }
  return h.map((n) => hex(((n & 0xff) << 24) | ((n & 0xff00) << 8) | ((n >>> 8) & 0xff00) | (n >>> 24))).join('')
}

export function sha1(text) {
  const view = pad(text, false)
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]
  for (let at = 0; at < view.byteLength; at += 64) {
    const w = Array.from({ length: 16 }, (_, i) => view.getUint32(at + i * 4))
    for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1)
    let [a, b, c, d, e] = h
    for (let i = 0; i < 80; i++) {
      const [f, k] =
        i < 20 ? [(b & c) | (~b & d), 0x5a827999]
        : i < 40 ? [b ^ c ^ d, 0x6ed9eba1]
        : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc]
        : [b ^ c ^ d, 0xca62c1d6]
      const next = (rotl(a, 5) + f + e + k + w[i]) | 0
      e = d
      d = c
      c = rotl(b, 30)
      b = a
      a = next
    }
    ;[a, b, c, d, e].forEach((v, i) => (h[i] = (h[i] + v) | 0))
  }
  return h.map(hex).join('')
}

// SHA-256 constants: the first 32 bits of the fractional parts of the square and
// cube roots of the first primes.
const PRIMES = []
for (let n = 2; PRIMES.length < 64; n++) if (PRIMES.every((p) => n % p)) PRIMES.push(n)
const fraction = (x) => Math.floor((x - Math.floor(x)) * 2 ** 32) | 0
const SHA_K = PRIMES.map((p) => fraction(Math.cbrt(p)))
const SHA_H = PRIMES.slice(0, 8).map((p) => fraction(Math.sqrt(p)))

export function sha256(text) {
  const view = pad(text, false)
  const h = [...SHA_H]
  for (let at = 0; at < view.byteLength; at += 64) {
    const w = Array.from({ length: 16 }, (_, i) => view.getUint32(at + i * 4))
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    const v = [...h]
    for (let i = 0; i < 64; i++) {
      const [a, b, c, , e, f, g] = v
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const t1 = (v[7] + s1 + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) | 0
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const t2 = (s0 + ((a & b) ^ (a & c) ^ (b & c))) | 0
      v.pop()
      v.unshift((t1 + t2) | 0)
      v[4] = (v[4] + t1) | 0
    }
    v.forEach((x, i) => (h[i] = (h[i] + x) | 0))
  }
  return h.map(hex).join('')
}
