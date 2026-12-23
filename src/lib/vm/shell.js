// Splits a command line the way bash does: words with quotes, pipes,
// redirects, and statements joined by ; && ||. Expansion ($HOME, ~, *) happens
// later, in expandWord, because it depends on what earlier statements did.

const OPERATORS = ['2>&1', '&>', '2>>', '2>', '&&', '||', '>>', '>', '<', '|', ';', '&', '\n']
const REDIRECTS = new Set(['>', '>>', '<', '2>', '2>>', '&>'])

const syntaxError = (token) => ({
  error: `bash: syntax error near unexpected token \`${token === '\n' ? 'newline' : token}'`,
})

// A word is a list of { text, quote } pieces, quote being '', "'" or '"'.
function tokenize(line) {
  const tokens = []
  let word = null
  const add = (text, quote) => {
    word ??= []
    const last = word.at(-1)
    if (last && last.quote === quote) last.text += text
    else word.push({ text, quote })
  }
  const endWord = () => {
    if (word) tokens.push({ word })
    word = null
  }

  let i = 0
  while (i < line.length) {
    const ch = line[i]
    if (ch === "'" || ch === '"') {
      add('', ch)
      i++
      while (i < line.length && line[i] !== ch) {
        if (ch === '"' && line[i] === '\\' && '"\\$`'.includes(line[i + 1])) {
          add(line[i + 1], "'")
          i += 2
        } else add(line[i++], ch)
      }
      if (i >= line.length) {
        return { error: `bash: unexpected EOF while looking for matching \`${ch}'` }
      }
      i++
    } else if (ch === '\\' && i + 1 < line.length) {
      add(line[i + 1], "'")
      i += 2
    } else if (ch === ' ' || ch === '\t') {
      endWord()
      i++
    } else if (ch === '#' && !word) {
      while (i < line.length && line[i] !== '\n') i++
    } else {
      // "2>" is a redirect only when the 2 starts a word: "a2>b" writes a2 to b.
      const op = OPERATORS.find((o) => line.startsWith(o, i) && !(o[0] === '2' && word))
      if (op) {
        endWord()
        tokens.push({ op })
        i += op.length
      } else {
        add(ch, '')
        i++
      }
    }
  }
  endWord()
  return { tokens }
}

// → { error } or { statements: [{ joiner, background, pipeline: [{ words, redirects }] }] }
export function parseLine(line) {
  const { tokens, error } = tokenize(line)
  if (error) return { error }

  const statements = []
  let joiner = ';'
  let pipeline = []
  let command = { words: [], redirects: [] }
  const isEmpty = () => command.words.length === 0 && command.redirects.length === 0

  for (let i = 0; i < tokens.length; i++) {
    const { word, op } = tokens[i]
    if (word) {
      command.words.push(word)
    } else if (op === '2>&1') {
      command.redirects.push({ op })
    } else if (REDIRECTS.has(op)) {
      const target = tokens[++i]
      if (!target?.word) return syntaxError(target?.op ?? '\n')
      command.redirects.push({ op, word: target.word })
    } else if (op === '|') {
      if (isEmpty()) return syntaxError(op)
      pipeline.push(command)
      command = { words: [], redirects: [] }
    } else {
      if (isEmpty()) {
        // Blank lines are fine; "; ;", "&& ;" or "| ;" are not.
        if (op === '\n' && pipeline.length === 0 && joiner === ';') continue
        return syntaxError(op)
      }
      statements.push({ joiner, background: op === '&', pipeline: [...pipeline, command] })
      pipeline = []
      command = { words: [], redirects: [] }
      joiner = op === '&&' || op === '||' ? op : ';'
    }
  }

  if (!isEmpty()) statements.push({ joiner, background: false, pipeline: [...pipeline, command] })
  else if (pipeline.length > 0 || joiner !== ';') return syntaxError('\n')
  return { statements }
}

// A word → the arguments it becomes (several when a * matches several files).
export function expandWord(word, { vars, home, glob }) {
  let text = ''
  let hasGlob = false
  word.forEach((piece, i) => {
    let value = piece.text
    if (piece.quote !== "'") {
      value = value.replace(/\$(\?|\w+|\{\w+\})/g, (_, name) => {
        const key = name.replace(/[{}]/g, '')
        return Object.hasOwn(vars, key) ? vars[key] : ''
      })
    }
    if (piece.quote === '') {
      if (i === 0 && /^~(?=\/|$)/.test(value)) value = home + value.slice(1)
      if (value.includes('*')) hasGlob = true
    }
    text += value
  })
  const matches = hasGlob ? glob(text) : []
  if (matches.length > 0) return matches
  // An unquoted variable with no value disappears; "" stays an empty argument.
  return text === '' && word.every((p) => p.quote === '') ? [] : [text]
}

const LOOP_RE =
  /^\s*while\s+(?:true|:|\[\s+1\s+\]|\[\[\s+1\s+\]\])\s*[;\n]\s*do\s+([\s\S]*?)[;\s]*\bdone\s*;?\s*$/

export const isLoop = (line) => /^\s*while\b/.test(line)
export const isLoopOpen = (line) => isLoop(line) && !/(^|[;\s])done\s*;?\s*$/.test(line)
// The commands inside "while true; do …; done", or null if the loop is malformed.
export const loopBody = (line) => LOOP_RE.exec(line)?.[1] ?? null

// "for f in *.txt; do …; done" on one line → { name, words, body }, or null.
const FOR_RE = /^\s*for\s+(\w+)\s+in\s+([^;\n]*?)\s*[;\n]\s*do\s+([\s\S]*?)[;\s]*\bdone\s*;?\s*$/
export function forLoop(line) {
  const m = FOR_RE.exec(line)
  return m && { name: m[1], words: m[2], body: m[3] }
}
