import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  explain,
  gradeHosts,
  gradeIp,
  gradeMask,
  gradePrefix,
  gradeSameSubnet,
  octetsOf,
  prefixToMask,
  sameSubnet,
  subnetRange,
  usableHosts,
  vlsmFor,
} from '../src/lib/subnet.js'

test('only a well written wrong answer counts as wrong', () => {
  for (const input of ['', '  ', 'abc', '255.255.255', '255.255.255.300']) {
    assert.ok(!gradeMask(input, 26).pass && !gradeMask(input, 26).wrong, `mask "${input}"`)
  }
  for (const input of ['', 'ten', '-3']) {
    assert.ok(!gradeHosts(input, 26).pass && !gradeHosts(input, 26).wrong, `hosts "${input}"`)
  }
  assert.equal(gradeMask('255.255.255.224', 26).wrong, true)
  assert.equal(gradeHosts('64', 26).wrong, true)
  assert.equal(gradeHosts('30', 26).wrong, true)
  assert.ok(gradeMask('255.255.255.192', 26).pass && !gradeMask('255.255.255.192', 26).wrong)
  assert.ok(gradeHosts('62', 26).pass && !gradeHosts('62', 26).wrong)
})

test('the octets of a prefix add up to its mask', () => {
  assert.deepEqual(octetsOf(26).map((o) => o.bits), [8, 8, 8, 2])
  assert.deepEqual(octetsOf(26)[3], { bits: 2, value: 192, places: [128, 64] })
  assert.deepEqual(octetsOf(24)[3], { bits: 0, value: 0, places: [] })
  for (let prefix = 22; prefix <= 30; prefix++) {
    const octets = octetsOf(prefix)
    assert.equal(octets.map((o) => o.value).join('.'), prefixToMask(prefix))
    for (const o of octets) assert.equal(o.places.reduce((a, b) => a + b, 0), o.value)
  }
})

test('the steps explain a mask with a partly filled octet', () => {
  const [bits, mask, hosts] = explain(26)
  assert.equal(bits.text, '/26 means 26 network bits. Fill the octets from left to right: 26 = 8 + 8 + 8 + 2. The other 6 bits are host bits.')
  assert.equal(mask.text, 'A full octet of 8 bits is 255. In the 4th octet, the first 2 bits are 128 + 64 = 192. The mask is 255.255.255.192.')
  assert.equal(hosts.text, 'Each host bit doubles the number of addresses, so 6 host bits give 2⁶ = 64. Devices cannot use the first one (the network address) or the last one (the broadcast address): 64 − 2 = 62.')
})

test('the steps explain a mask that ends in the 3rd octet, and one without a partly filled octet', () => {
  assert.equal(explain(22)[0].text, '/22 means 22 network bits. Fill the octets from left to right: 22 = 8 + 8 + 6. The other 10 bits are host bits.')
  assert.equal(explain(22)[1].text, 'A full octet of 8 bits is 255. In the 3rd octet, the first 6 bits are 128 + 64 + 32 + 16 + 8 + 4 = 252. The 4th octet has no network bits, so it is 0. The mask is 255.255.252.0.')
  assert.equal(explain(24)[1].text, 'A full octet of 8 bits is 255. The 4th octet has no network bits, so it is 0. The mask is 255.255.255.0.')
  assert.equal(explain(25)[1].text, 'A full octet of 8 bits is 255. In the 4th octet, the first bit is 128. The mask is 255.255.255.128.')
  assert.match(explain(22)[2].text, /2¹⁰ = 1,024\..*1,024 − 2 = 1,022\.$/)
})

test('the steps say what was wrong with the answer', () => {
  const yours = (prefix, mask, hosts) => explain(prefix, { mask, hosts }).map((s) => s.yours)
  assert.deepEqual(yours(26, '255.255.255.224', '64'), [
    undefined,
    'You wrote 224 in the 4th octet. That is 3 network bits, not 2.',
    'You wrote 64. That still includes the network and broadcast addresses.',
  ])
  assert.deepEqual(yours(26, ' 255.255.255.200 ', '30'), [
    undefined,
    'You wrote 200 in the 4th octet, not 192.',
    'You wrote 30, which is the answer for /27.',
  ])
  assert.equal(yours(26, '255.255.0.0', '61')[1], 'You wrote 0 in the 3rd octet. That is 0 network bits, not 8.')
  assert.equal(yours(26, '255.255.0.0', '61')[2], 'You wrote 61.')
  assert.equal(yours(23, '255.255.255.0', '')[1], 'You wrote 255 in the 3rd octet. That is 8 network bits, not 7.')
  assert.equal(yours(26, '255.255.255.255', '')[1], 'You wrote 255 in the 4th octet. That is 8 network bits, not 2.')
  assert.deepEqual(yours(26, '255.255.255.192', '62'), [undefined, undefined, undefined])
  assert.deepEqual(yours(26, 'abc', ''), [undefined, undefined, undefined])
})

test('every prefix of the drill ends at the right number', () => {
  for (let prefix = 22; prefix <= 30; prefix++) {
    assert.ok(explain(prefix)[2].text.endsWith(`= ${usableHosts(prefix).toLocaleString('en-US')}.`))
  }
})

test('subnetRange computes network, usable bounds, broadcast, and block size', () => {
  assert.deepEqual(subnetRange('192.168.10.77', 26), {
    network: '192.168.10.64',
    first: '192.168.10.65',
    last: '192.168.10.126',
    broadcast: '192.168.10.127',
    blockSize: 64,
    usable: 62,
  })
  assert.deepEqual(subnetRange('10.0.0.5', 30), {
    network: '10.0.0.4',
    first: '10.0.0.5',
    last: '10.0.0.6',
    broadcast: '10.0.0.7',
    blockSize: 4,
    usable: 2,
  })
  assert.equal(subnetRange('bad', 24), null)
})

test('gradeIp distinguishes empty, malformed, wrong, and right answers', () => {
  assert.equal(gradeIp('', '192.168.1.0', 'Network ID').wrong, undefined)
  assert.equal(gradeIp('nope', '192.168.1.0', 'Network ID').wrong, undefined)
  assert.equal(gradeIp('192.168.1.64', '192.168.1.0', 'Network ID').wrong, true)
  assert.equal(gradeIp('192.168.1.0', '192.168.1.0', 'Network ID').pass, true)
})

test('sameSubnet and gradeSameSubnet check subnet membership accurately', () => {
  assert.equal(sameSubnet('192.168.1.65', '192.168.1.120', 26), true)
  assert.equal(sameSubnet('192.168.1.62', '192.168.1.65', 26), false)
  assert.equal(gradeSameSubnet('yes', '192.168.1.65', '192.168.1.120', 26).pass, true)
  assert.equal(gradeSameSubnet('no', '192.168.1.65', '192.168.1.120', 26).wrong, true)
  assert.match(gradeSameSubnet('yes', '192.168.1.62', '192.168.1.65', 26).message, /192\.168\.1\.0\/26.*192\.168\.1\.64\/26/)
})

test('vlsmFor and gradePrefix pick the tightest prefix', () => {
  assert.equal(vlsmFor(2).prefix, 30)
  assert.equal(vlsmFor(50).prefix, 26)
  assert.equal(vlsmFor(62).prefix, 26)
  assert.equal(vlsmFor(63).prefix, 25)
  assert.equal(vlsmFor(300).prefix, 23)
  assert.equal(gradePrefix('/26', 50).pass, true)
  assert.equal(gradePrefix('26', 50).pass, true)
  assert.match(gradePrefix('/27', 50).message, /only holds 30/)
  assert.match(gradePrefix('/24', 50).message, /wastes addresses/)
  assert.equal(gradePrefix('', 50).wrong, undefined)
})
