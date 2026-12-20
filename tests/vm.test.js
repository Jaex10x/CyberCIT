import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMachine } from '../src/lib/vm/machine.js'

const LISTEN = 'while true; do nc -n -lvp 7777; done'

// Runs a command in a terminal (1 by default) and returns the text it printed.
function run(m, line, id = 1) {
  const term = () => m.getSnapshot().terminals.find((t) => t.id === id)
  const before = term().lines.at(-1)?.key ?? -1
  m.run(id, line)
  return term()
    .lines.filter((l) => l.key > before && l.kind !== 'cmd')
    .map((l) => l.text)
    .join('\n')
}

function withListener(command = LISTEN) {
  const m = createMachine()
  const second = m.openTerminal()
  m.run(second, command)
  return { m, second }
}

test('shell: quotes, pipes, redirects and chaining', () => {
  const m = createMachine()
  assert.equal(run(m, 'echo "a  b" \'c|d\''), 'a  b c|d')
  assert.equal(run(m, 'echo one > f.txt; echo two >> f.txt; cat f.txt'), 'one\ntwo')
  assert.equal(run(m, 'cat f.txt | grep tw'), 'two')
  assert.equal(run(m, 'cat nope && echo yes'), 'cat: nope: No such file or directory')
  assert.equal(run(m, 'cat nope 2> err.txt || echo no'), 'no')
  assert.match(run(m, 'cat err.txt'), /No such file/)
  assert.equal(run(m, 'echo $HOME ~ $?'), '/home/student /home/student 0')
  assert.equal(run(m, 'echo hi # comment'), 'hi')
})

test('shell: mistakes give bash-style errors', () => {
  const m = createMachine()
  assert.equal(run(m, 'nmpa -v'), 'nmpa: command not found')
  assert.equal(run(m, 'constructor'), 'constructor: command not found')
  assert.match(run(m, 'echo "oops'), /unexpected EOF/)
  assert.match(run(m, '| cat'), /syntax error near unexpected token `\|'/)
  assert.match(run(m, 'echo hi >'), /syntax error near unexpected token `newline'/)
  assert.match(run(m, 'echo hi > /no/where'), /No such file or directory/)
  assert.match(run(m, 'echo hi > /etc/x'), /Permission denied/)
  assert.match(run(m, 'nmap localhost &'), /another terminal/)
  assert.equal(run(m, ''), '')
})

test('files: cd, ls, mkdir, cp, mv, rm', () => {
  const m = createMachine()
  assert.equal(run(m, 'pwd'), '/home/student/project')
  assert.equal(run(m, 'mkdir a; touch a/x; cp a/x a/y; mv a/y a/z; ls a'), 'x  z')
  assert.equal(run(m, 'cd a; pwd; cd ..; rm -r a; ls'), '/home/student/project/a')
  assert.match(run(m, 'cd nope'), /cd: nope: No such file/)
  assert.match(run(m, 'ls nope'), /cannot access 'nope'/)
  assert.match(run(m, 'mkdir p; cat p'), /Is a directory/)
})

test('a while loop can be typed over several lines', () => {
  const m = createMachine()
  m.run(1, 'while true')
  assert.equal(m.getSnapshot().terminals[0].prompt, '> ')
  m.run(1, 'do nc -n -lvp 7777')
  m.run(1, 'done')
  assert.equal(m.getSnapshot().terminals[0].foreground.type, 'listener')
})

test('a loop without a listener is refused, not run forever', () => {
  const m = createMachine()
  assert.match(run(m, 'while true; do echo hi; done'), /listener/)
})

test('nmap --version and missing targets', () => {
  const m = createMachine()
  assert.match(run(m, 'nmap --version'), /^Nmap version 7\.80/)
  assert.match(run(m, 'nmap -v -p 7777'), /No targets were specified, so 0 hosts scanned/)
  assert.match(run(m, 'nmap -p 7777 nosuchhost'), /Failed to resolve "nosuchhost"/)
  assert.match(run(m, 'nmap -p 99999 localhost'), /port specifications are illegal/)
  assert.match(run(m, 'nmap --wat localhost'), /unrecognized option '--wat'/)
  assert.match(run(m, 'nmap -sS localhost'), /requires root privileges/)
})

test('the port is open only while the listener runs', () => {
  const { m, second } = withListener()
  assert.match(run(m, 'nmap -v -p 7777 localhost'), /7777\/tcp open {2}cbt/)
  m.interrupt(second)
  assert.match(run(m, 'nmap -v -p 7777 localhost'), /7777\/tcp closed cbt/)
})

test('a looped listener reopens after a scan; a plain one exits', () => {
  const looped = withListener()
  run(looped.m, 'nmap -p 7777 localhost')
  const lines = looped.m.getSnapshot().terminals[1].lines.map((l) => l.text)
  assert.ok(lines.some((l) => l.startsWith('Connection received on 127.0.0.1')))
  assert.equal(lines.at(-1), 'Listening on 0.0.0.0 7777')

  const plain = withListener('nc -n -lvp 7777')
  assert.match(run(plain.m, 'nmap -p 7777 localhost'), /open/)
  assert.equal(plain.m.getSnapshot().terminals[1].foreground, null)
  assert.match(run(plain.m, 'nmap -p 7777 localhost'), /closed/)
})

test('two listeners cannot share a port', () => {
  const { m } = withListener()
  assert.match(run(m, 'nc -lvp 7777'), /Address already in use/)
  assert.match(run(m, 'nc -lvp 80'), /Permission denied/)
})

test('closing a terminal stops its listener', () => {
  const { m, second } = withListener()
  m.closeTerminal(second)
  assert.equal(m.listeners().length, 0)
  m.closeTerminal(1)
  assert.equal(m.getSnapshot().terminals.length, 1)
})

test('service detection adds a VERSION column', () => {
  const { m } = withListener()
  const out = run(m, 'nmap -v -p 7777 -sV localhost')
  assert.match(out, /PORT +STATE SERVICE VERSION/)
  assert.match(out, /7777\/tcp open {2}cbt\?/)
})

test('range scan reports each host and redirects to a file', () => {
  const { m } = withListener()
  assert.equal(run(m, 'sudo nmap -v -p 7777 172.18.0.1-10 > net.txt'), '')
  const out = run(m, 'cat net.txt')
  for (let i = 1; i <= 10; i++) assert.ok(out.includes(`scan report for 172.18.0.${i}`) || out.includes(`(172.18.0.${i})`), `host ${i}`)
  assert.match(out, /Nmap done: 10 IP addresses \(4 hosts up\)/)
})

test('port lists, full scans and -oN', () => {
  const { m } = withListener()
  assert.match(run(m, 'nmap -p 22,7777 localhost'), /22\/tcp +closed ssh\n7777\/tcp +open +cbt/)
  assert.match(run(m, 'nmap localhost'), /Not shown: 999 closed ports/)
  assert.match(run(m, 'nmap -p- localhost'), /Not shown: 65534 closed ports/)
  run(m, 'nmap -p7777 -oN saved.nmap localhost')
  assert.match(run(m, 'cat saved.nmap'), /7777\/tcp open/)
})

test('huge target ranges are refused quickly', () => {
  const m = createMachine()
  assert.match(run(m, 'nmap -p- 0-255.0-255.0-255.0-255'), /too many/i)
  assert.match(run(m, 'nmap 10.0.0.0/8'), /too many/i)
})

test('ip addr show | grep inet prints this machine’s address', () => {
  const m = createMachine()
  const out = run(m, 'ip addr show | grep inet')
  assert.match(out, /inet 127\.0\.0\.1\/8/)
  assert.match(out, /inet 172\.18\.0\.3\/16/)
  assert.equal(out.split('\n').length, 2)
})

test('nano edits and saves a file', () => {
  const m = createMachine()
  m.run(1, 'nano notes.txt')
  assert.equal(m.getSnapshot().terminals[0].foreground.type, 'editor')
  assert.equal(m.saveEditor(1, 'hello\n'), true)
  m.closeEditor(1)
  assert.equal(run(m, 'cat notes.txt'), 'hello')
  assert.match(run(m, 'nano /home'), /directory/)
})

test('tab completion finishes commands and paths', () => {
  const m = createMachine()
  m.run(1, 'touch nmap_scan_output.txt; mkdir logs')
  assert.equal(m.complete(1, 'nma'), 'nmap ')
  assert.equal(m.complete(1, 'cat nm'), 'cat nmap_scan_output.txt ')
  assert.equal(m.complete(1, 'cat ~/project/nm'), 'cat ~/project/nmap_scan_output.txt ')
  assert.equal(m.complete(1, 'cd lo'), 'cd logs/')
  assert.equal(m.complete(1, 'zzz'), 'zzz')
})

test('long output is capped', () => {
  const m = createMachine()
  for (let i = 0; i < 40; i++) m.run(1, 'nmap -h')
  assert.ok(m.getSnapshot().terminals[0].lines.length <= 1000)
})
