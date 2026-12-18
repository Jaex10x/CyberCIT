// Activities, points and progress for the student home, all derived from the
// curriculum and the student's progress record. Nothing here is hard-coded.
import { UNITS } from '../data/curriculum.js'
import { LESSON_NOTES } from '../data/lessons.js'

// Lab and exam pages are not built yet, nor lessons without notes in
// data/lessons.js: these hash routes show a placeholder until they are.
export const STUDENT_ROUTES = {
  home: '/home',
  logIn: '/login',
  logOut: '/logout/',
  courses: '#/courses',
  course: (code) => `#/courses/${code}`,
  practice: '#/practice',
  skillTree: (unitId) => `#/practice/${unitId}`,
  playground: '#/playground',
  certifications: '#/certifications',
  profile: '#/profile',
  lesson: (id) => `#/lesson/${id}`,
  lab: (id) => `#/lab/${id}`,
  exam: (unitId) => `#/exam/${unitId}`,
}

export const UNIT_ICONS = {
  networking: 'network',
  infosec: 'key',
  grc: 'clipboardList',
  soc: 'activity',
  appsec: 'bug',
  cloud: 'cloud',
}

export const PASSING_SCORE = 80
export const TEST_CASES_PER_LAB = 4
export const CLASS_CODE_RE = /^[A-Z]{3}-[A-Z0-9]{4}$/

// Lab difficulty follows its points: harder labs are worth more.
export function difficultyFor(points) {
  if (points <= 100) return 'Beginner'
  if (points <= 120) return 'Intermediate'
  return 'Advanced'
}

// "Lesson 1.1: OSI Model…" → { code: '1.1', title: 'OSI Model…' }
function splitLessonTitle(title) {
  const match = /^Lesson (\d+\.\d+):\s*(.*)$/.exec(title)
  return match ? { code: match[1], title: match[2] } : { code: '', title }
}

// Unit title without its "Unit n: " prefix.
export const unitName = (unit) => unit.title.replace(/^Unit \d+:\s*/, '')

export const UNIT_BY_ID = Object.fromEntries(
  UNITS.map((unit, i) => {
    let lessonN = 0
    let labN = 0
    const activities = unit.modules.map((m) => {
      const n = m.type === 'lesson' ? ++lessonN : ++labN
      const id = `${unit.id}-${m.type}-${n}`
      if (m.type === 'lesson') {
        const { code, title } = splitLessonTitle(m.title)
        return { ...m, id, code, title, href: STUDENT_ROUTES.lesson(id) }
      }
      return {
        ...m,
        id,
        code: `Lab ${i + 1}.${n}`,
        difficulty: difficultyFor(m.points),
        href: STUDENT_ROUTES.lab(id),
      }
    })
    return [unit.id, { ...unit, number: i + 1, name: unitName(unit), activities }]
  }),
)

export const ALL_UNITS = UNITS.map((u) => UNIT_BY_ID[u.id])
export const ALL_ACTIVITIES = ALL_UNITS.flatMap((u) => u.activities)
export const ACTIVITY_BY_ID = Object.fromEntries(ALL_ACTIVITIES.map((a) => [a.id, a]))

// ---- Progress ------------------------------------------------------------

export function unitProgress(unitId, completed) {
  const { activities } = UNIT_BY_ID[unitId]
  const done = activities.filter((a) => completed.has(a.id)).length
  return { done, total: activities.length, left: activities.length - done }
}

export function nextActivity(unitIds, completed) {
  for (const id of unitIds) {
    const next = UNIT_BY_ID[id].activities.find((a) => !completed.has(a.id))
    if (next) return { unit: UNIT_BY_ID[id], activity: next }
  }
  return null
}

export function nextLesson(completed) {
  return ALL_ACTIVITIES.find((a) => a.type === 'lesson' && !completed.has(a.id)) ?? null
}

// 'not-started' | 'in-progress' | 'completed'
export function stateFor(done, total) {
  if (done === 0) return 'not-started'
  return done >= total ? 'completed' : 'in-progress'
}

export function courseProgress(course, completed) {
  let done = 0
  let total = 0
  for (const id of course.unitIds) {
    const p = unitProgress(id, completed)
    done += p.done
    total += p.total
  }
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0, state: stateFor(done, total) }
}

// Points come from passed labs only. Playground practice gives none.
export function totalPoints(completed) {
  return ALL_ACTIVITIES.reduce(
    (sum, a) => (a.type === 'lab' && completed.has(a.id) ? sum + a.points : sum),
    0,
  )
}

// 'locked' | 'unlocked' | 'passed'
export function examState(unitId, progress) {
  const result = progress.exams[unitId]
  if (result && result.score >= PASSING_SCORE) return 'passed'
  return unitProgress(unitId, progress.completed).left === 0 ? 'unlocked' : 'locked'
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

// ---- Hash routes -----------------------------------------------------------

export const PAGES = ['courses', 'practice', 'playground', 'certifications']

export function parseHash(hash) {
  const [page = '', param = ''] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  if (page === 'courses' && param) return { page: 'course', code: param.toUpperCase() }
  if (page === 'practice' && param) return { page: 'skilltree', id: param }
  if (PAGES.includes(page)) return { page }
  if (page === 'lesson' && LESSON_NOTES[param]) return { page: 'lesson', id: param }
  if (page === 'lesson' || page === 'lab' || page === 'exam' || page === 'profile') {
    return { page: 'placeholder', kind: page, id: param }
  }
  return { page: 'courses' }
}
