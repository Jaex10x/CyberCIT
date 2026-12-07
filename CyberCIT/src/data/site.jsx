// Central place for in-page anchors and future app routes.
// Swap these to real routes (e.g. '/classroom') once the classroom app exists.
export const ROUTES = {
  classroom: '#curriculum',
  builder: '#educators',
  studentWorkspace: '#curriculum',
  quizBuilder: '#educators',
  courseMap: '#curriculum',
  // Auth pages are not built yet. Vite's SPA fallback serves the landing page for now.
  logIn: '/login',
  signUp: '/signup',
  // No dedicated pages yet: point at the closest landing-page sections.
  tutorials: '#curriculum',
  about: '#how-it-works',
}

export const NAV_LINKS = [
  { label: 'Tutorials', href: ROUTES.tutorials },
  { label: 'About us', href: ROUTES.about },
]

// Footer keeps the full list of landing-page sections.
export const FOOTER_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Curriculum', href: '#curriculum' },
  { label: 'Interactive Labs', href: '#labs' },
  { label: 'For Educators', href: '#educators' },
]

export const HERO_FEATURES = [
  { icon: 'layers', tone: 'blue', label: '6 Core Domains' },
  { icon: 'circleCheck', tone: 'green', label: 'Auto-Graded Labs' },
  { icon: 'clipboardList', tone: 'navy', label: 'Custom Quiz Builder' },
]

export const STATS = [
  { icon: 'bookOpen', tone: 'blue', value: '6 Units', label: 'Structured NetSec Syllabus' },
  { icon: 'terminal', tone: 'green', value: '12 Labs', label: 'Interactive CLI, SOC & GRC' },
  { icon: 'squareCheck', tone: 'sky', value: '48 Tests', label: 'Instant Automated Grading' },
  { icon: 'award', tone: 'navy', value: '100% Web', label: 'Zero VMs or Installs Needed' },
]

export const STEPS = [
  {
    num: '01',
    tone: 'blue',
    title: 'Read Structured Lessons',
    body: (
      <>
        Clear, concise academic readings with explicit learning objectives,
        real-world networking &amp; security examples, and quick-reference cheat
        sheets built right into every lab.
      </>
    ),
    tags: ['Objectives', 'Examples', 'Cheat Sheets'],
  },
  {
    num: '02',
    tone: 'green',
    title: 'Solve Hands-On Security Labs',
    body: (
      <>
        Practice real tasks in a split-pane workspace: compute CIDR blocks,
        write firewall ACLs, triage SIEM/EDR logs, score 5×5 GRC risks, and
        harden cloud IAM policies.
      </>
    ),
    tags: ['CIDR', 'ACLs', 'SIEM', 'IAM'],
  },
  {
    num: '03',
    tone: 'sky',
    title: 'Pass Automated Tests & Exams',
    body: (
      <>
        Click <strong>Check Answer</strong> to run immediate unit-style test
        cases with progressive hints, then validate mastery with timed exams and
        domain score breakdowns.
      </>
    ),
    tags: ['Hints', 'Timed Exams', 'Score Reports'],
  },
]

export const AUDIENCES = [
  {
    id: 'students',
    tone: 'green',
    badgeIcon: 'graduationCap',
    badge: 'For Students',
    title: 'Learn by Doing, Track Every Milestone',
    points: [
      <>
        Earn XP stars and advance from <strong>Cadet Level</strong> to{' '}
        <strong>Cyber Architect</strong>.
      </>,
      <>Stuck on a lab? Use step-by-step progressive hints without losing progress.</>,
      <>Switch between Study Mode (instant explanations) and Timed Exam Mode.</>,
    ],
    cta: { label: 'Launch Student Workspace', href: ROUTES.studentWorkspace, variant: 'primary' },
  },
  {
    id: 'educators',
    tone: 'blue',
    badgeIcon: 'school',
    badge: 'For Instructors & Schools',
    title: 'Zero-Setup Labs & Custom Quiz Builder',
    points: [
      <>Runs 100% in any school browser—no virtual machines or complex lab setup.</>,
      <>Automated test cases validate student answers with transparent diagnostics.</>,
      <>Create custom multiple-choice quizzes for weekly class assessments in seconds.</>,
    ],
    cta: { label: 'Open Custom Quiz Builder', href: ROUTES.quizBuilder, variant: 'dark' },
  },
]
