// Front-end preview data. There is no backend or teacher side yet, so the
// signed-in student and the courses a teacher could share live here.

export const STUDENT = {
  firstName: 'Alex',
  lastName: 'Reyes',
  email: 'alex.reyes@school.edu',
}

// A brand-new student: nothing completed, no exams taken.
// completed: activity ids (see homepage/progress.js), exams: { [unitId]: { score, date } }
export const NEW_STUDENT_PROGRESS = {
  completed: [],
  exams: {},
}

// Class codes are 3 letters, a dash, then 4 letters or numbers (e.g. NSF-24A1).
export const SAMPLE_COURSES = [
  {
    code: 'NSF-24A1',
    subject: 'IT 213',
    name: 'Network & Security Fundamentals',
    teacher: 'Prof. Dela Cruz',
    section: 'BSIT 2-A',
    term: '2nd semester, AY 2026–2027',
    unitIds: ['networking', 'infosec', 'grc', 'soc', 'appsec', 'cloud'],
  },
  {
    code: 'SOC-7K2B',
    subject: 'IT 327',
    name: 'Blue Team Operations',
    teacher: 'Engr. Santos',
    section: 'BSIT 3-B',
    term: '2nd semester, AY 2026–2027',
    unitIds: ['soc', 'grc'],
  },
]
