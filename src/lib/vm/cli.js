// Small helpers shared by the programs on the simulated machine.

export const ok = (out = '') => ({ out, code: 0 })
export const fail = (err, code = 1) => ({ err: `${err}\n`, code })
export const lines = (list) => (list.length > 0 ? `${list.join('\n')}\n` : '')
export const splitLines = (text) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'))

// ['-la', 'x'] → { flags: Set(l, a), rest: ['x'] }
export function flagsOf(args) {
  const flags = new Set()
  const rest = []
  for (const a of args) {
    if (/^-[a-zA-Z0-9]+$/.test(a)) for (const f of a.slice(1)) flags.add(f)
    else if (a !== '--') rest.push(a)
  }
  return { flags, rest }
}

// Text of the named files, or of the pipe when none are named.
export function readInput(name, { machine, term, stdin, root }, files) {
  if (files.length === 0) {
    return stdin === null
      ? { texts: [], err: `${name}: give a file name, for example: ${name} notes.txt\n` }
      : { texts: [{ text: stdin }], err: '' }
  }
  let err = ''
  const texts = []
  for (const file of files) {
    const { text, error } = machine.readFile(machine.resolvePath(term, file), { root })
    if (error) err += `${name}: ${file}: ${error}\n`
    else texts.push({ file, text })
  }
  return { texts, err }
}
