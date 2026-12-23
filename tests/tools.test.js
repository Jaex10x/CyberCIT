import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { md5, sha1, sha256 } from '../src/lib/vm/hash.js'
import { createMachine } from '../src/lib/vm/machine.js'

function run(m, line) {
  const term = () => m.getSnapshot().terminals[0]
  const before = term().lines.at(-1)?.key ?? -1
  m.run(1, line)
  return term().lines.filter((l) => l.key > before && l.kind !== 'cmd').map((l) => l.text).join('\n')
}

test('hashes match the real algorithms', () => {
  for (const text of ['', 'abc', 'ñ kumusta', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'y'.repeat(1000)]) {
    for (const [name, hash] of Object.entries({ md5, sha1, sha256 })) {
      assert.equal(hash(text), createHash(name).update(text).digest('hex'), `${name} of ${text.length} characters`)
    }
  }
})

test('permissions are enforced', () => {
  const m = createMachine()
  assert.match(run(m, 'cat /etc/shadow'), /Permission denied/)
  assert.match(run(m, 'sudo cat /etc/shadow'), /student/)
  assert.match(run(m, 'ls /root'), /Permission denied/)
  assert.match(run(m, 'cat /root/notes.txt'), /Permission denied/)
  assert.match(run(m, 'cp /etc/shadow x'), /Permission denied/)
  assert.match(run(m, 'chmod 777 /etc/passwd'), /not permitted/)
  assert.match(run(m, 'nano /etc/shadow'), /Permission denied/)
  run(m, 'echo hi > f; chmod 400 f')
  assert.match(run(m, 'echo no > f'), /Permission denied/)
  assert.match(run(m, 'ls -l f'), /^-r-{8} 1 student/)
  assert.match(run(m, 'chmod u=rwx,go+r f; ls -l f'), /^-rwxr--r--/)
  assert.match(run(m, 'cat < /etc/shadow'), /Permission denied/)
})

test('text tools', () => {
  const m = createMachine()
  run(m, 'echo "b 2" > t; echo "a 10" >> t; echo "b 2" >> t')
  assert.equal(run(m, 'sort t | uniq -c'), '      1 a 10\n      2 b 2')
  assert.equal(run(m, "awk '{print $2, $1}' t | head -1"), '2 b')
  assert.equal(run(m, "cut -d ':' -f 1,3 /etc/passwd | head -1"), 'root:0')
  assert.equal(run(m, "echo hello | tr 'a-z' 'A-Z'"), 'HELLO')
  assert.equal(run(m, 'echo a.b.a | sed "s/a/x/g"'), 'x.b.x')
  assert.equal(run(m, 'echo kumusta | base64 | base64 -d'), 'kumusta')
  assert.match(run(m, 'echo %%% | base64 -d'), /invalid input/)
})

test('scripts, variables and for loops', () => {
  const m = createMachine()
  assert.equal(run(m, 'NAME=Ana; echo "hi $NAME"'), 'hi Ana')
  assert.equal(run(m, 'for n in 1 2 3; do echo n$n; done'), 'n1\nn2\nn3')
  run(m, 'echo "bash loop.sh" > loop.sh')
  assert.match(run(m, 'bash loop.sh'), /too many scripts/)
  assert.match(run(m, './loop.sh'), /Permission denied/)
})

test('find, processes, web, DNS and firewall', () => {
  const m = createMachine()
  assert.equal(run(m, 'find / -perm -4000 2> /dev/null | wc -l'), '3')
  assert.equal(run(m, 'find ~/labs -name "*.json"'), '/home/student/labs/cloud/policy.json')
  assert.match(run(m, 'kill 412'), /not permitted/)
  assert.equal(run(m, 'kill 2391'), '')
  assert.doesNotMatch(run(m, 'ps aux'), /kworkerd/)
  assert.match(run(m, 'curl -I files.lab'), /200 OK/)
  assert.match(run(m, 'curl http://files.lab/nope'), /404/)
  assert.match(run(m, 'curl https://files.lab'), /refused/)
  assert.match(run(m, 'curl http://google.com'), /Could not resolve/)
  assert.equal(run(m, 'dig school.example MX +short'), '10 mail.school.example.')
  assert.match(run(m, 'ufw enable'), /root/)
  assert.match(run(m, 'sudo ufw allow ssh; sudo ufw enable; sudo ufw status'), /22\/tcp +ALLOW +Anywhere/)
})
