import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import Icon from '../components/Icon.jsx'
import Logo from '../components/Logo.jsx'
import { CsrfField } from '../components/AuthParts.jsx'
import { NEW_STUDENT_PROGRESS, SAMPLE_COURSES, STUDENT } from '../data/courses.js'
import { getPageData } from '../lib/pageData.js'
import {
  ACTIVITY_BY_ID,
  STUDENT_ROUTES,
  UNIT_BY_ID,
  parseHash,
} from './progress.js'
import { CoursePage, MyCourses } from './MyCourses.jsx'
import JoinCourseDialog from './JoinCourseDialog.jsx'
import StudyPractice, { SkillTree } from './StudyPractice.jsx'
import Playground from './Playground.jsx'
import Certifications from './Certifications.jsx'
import LessonPage from './LessonPage.jsx'
import LabPage from './LabPage.jsx'
import '../App.css'
import './StudentHome.css'

const NAV_TABS = [
  { page: 'courses', label: 'My courses', icon: 'bookOpen', href: STUDENT_ROUTES.courses },
  { page: 'practice', label: 'Study & practice', icon: 'terminal', href: STUDENT_ROUTES.practice },
  { page: 'playground', label: 'Playground', icon: 'flask', href: STUDENT_ROUTES.playground },
  {
    page: 'certifications',
    label: 'Certifications',
    icon: 'award',
    href: STUDENT_ROUTES.certifications,
  },
]

const PAGE_TITLES = {
  courses: 'My courses',
  course: 'Course',
  practice: 'Study & practice',
  skilltree: 'Skill tree',
  playground: 'Playground',
  certifications: 'Certifications',
  lesson: 'Lesson',
  lab: 'Lab',
  placeholder: 'Coming soon',
}

const MOBILE_BREAKPOINT = 960 // keep in sync with StudentHome.css
const TOAST_MS = 4500

const subscribeHash = (cb) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const getHash = () => window.location.hash

// The signed-in user from Django. Under `npm run dev` there is none, so the
// sample student from data/courses.js stands in.
function currentStudent() {
  const user = getPageData().user
  if (!user) return { ...STUDENT, fullName: `${STUDENT.firstName} ${STUDENT.lastName}` }
  const parts = user.fullName.trim().split(/\s+/)
  return {
    firstName: parts[0] ?? '',
    lastName: parts.length > 1 ? parts[parts.length - 1] : '',
    fullName: user.fullName,
    email: user.email,
  }
}
const SIGNED_IN = currentStudent()

// Close a popover on Escape (focus goes back to its button) or on a click outside it.
function useDismiss(open, close, refs) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      close()
      refs.button.current?.focus()
    }
    const onPointer = (e) => {
      const inside = [refs.button, refs.panel].some((r) => r.current?.contains(e.target))
      if (!inside) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open, close, refs])
}

export default function StudentHome() {
  const hash = useSyncExternalStore(subscribeHash, getHash)
  const route = parseHash(hash)

  // Front-end preview: enrollments live in memory, so a refresh starts empty again.
  const [enrolledCodes, setEnrolledCodes] = useState([])
  const [progress, setProgress] = useState(() => ({
    completed: new Set(NEW_STUDENT_PROGRESS.completed),
    exams: NEW_STUDENT_PROGRESS.exams,
  }))
  const [joinOpen, setJoinOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const courses = enrolledCodes.map((code) => SAMPLE_COURSES.find((c) => c.code === code))

  // Move focus to the new page's heading on in-page navigation (not on first load).
  const lastHash = useRef(hash)
  useEffect(() => {
    document.title = `${PAGE_TITLES[route.page]} | CyberCIT`
    if (lastHash.current === hash) return
    lastHash.current = hash
    window.scrollTo(0, 0)
    document.getElementById('sh-page-title')?.focus({ preventScroll: true })
  }, [hash, route.page])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(t)
  }, [toast])

  const openJoin = useCallback(() => setJoinOpen(true), [])
  const closeJoin = useCallback(() => setJoinOpen(false), [])

  const handleJoin = (course) => {
    setEnrolledCodes((codes) => [...codes, course.code])
    setJoinOpen(false)
    setToast({ id: Date.now(), message: `Joined ${course.name}` })
    window.location.hash = STUDENT_ROUTES.course(course.code)
  }

  const handleLabPass = (lab) => {
    if (progress.completed.has(lab.id)) return // passed again after a reset
    setProgress((p) => ({ ...p, completed: new Set([...p.completed, lab.id]) }))
    setToast({ id: Date.now(), message: `${lab.code} passed: +${lab.points} points` })
  }

  const activeTab =
    route.page === 'course'
      ? 'courses'
      : ['skilltree', 'lesson', 'lab'].includes(route.page)
        ? 'practice'
        : route.page

  let page
  if (route.page === 'course') {
    page = (
      <CoursePage
        course={courses.find((c) => c.code === route.code)}
        code={route.code}
        progress={progress}
        onJoin={openJoin}
      />
    )
  } else if (route.page === 'practice') {
    page = <StudyPractice progress={progress} />
  } else if (route.page === 'skilltree') {
    page = <SkillTree unitId={route.id} progress={progress} />
  } else if (route.page === 'playground') {
    page = <Playground />
  } else if (route.page === 'certifications') {
    page = <Certifications progress={progress} />
  } else if (route.page === 'lesson') {
    page = <LessonPage id={route.id} />
  } else if (route.page === 'lab') {
    page = <LabPage key={route.id} id={route.id} onPass={handleLabPass} />
  } else if (route.page === 'placeholder') {
    page = <Placeholder kind={route.kind} id={route.id} />
  } else {
    page = (
      <MyCourses
        student={SIGNED_IN}
        courses={courses}
        completed={progress.completed}
        onJoin={openJoin}
      />
    )
  }

  return (
    <div className="sh-page">
      <a className="skip-link" href="#sh-main">
        Skip to content
      </a>
      <StudentHeader active={activeTab} />

      <main id="sh-main" className="sh-main">
        <div className="container sh-container">{page}</div>
      </main>

      <JoinCourseDialog
        open={joinOpen}
        onClose={closeJoin}
        onJoin={handleJoin}
        enrolledCodes={enrolledCodes}
        courses={SAMPLE_COURSES}
      />

      <div className="sh-toast-region" role="status" aria-live="polite">
        {toast && (
          <p key={toast.id} className="sh-toast">
            <Icon name="circleCheck" size={18} />
            {toast.message}
          </p>
        )}
      </div>
    </div>
  )
}

function StudentHeader({ active }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButton = useRef(null)
  const menuPanel = useRef(null)
  const [refs] = useState(() => ({ button: menuButton, panel: menuPanel }))
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  useDismiss(menuOpen, closeMenu, refs)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onResize = () => window.innerWidth > MOBILE_BREAKPOINT && setMenuOpen(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [menuOpen])

  return (
    <header className={`sh-header${scrolled || menuOpen ? ' is-scrolled' : ''}`}>
      <div className="container sh-container sh-header-inner">
        <Logo href={STUDENT_ROUTES.home} />

        <nav className="sh-tabs" aria-label="Student">
          {NAV_TABS.map((tab) => (
            <a
              key={tab.page}
              href={tab.href}
              className="sh-tab"
              aria-current={tab.page === active ? 'page' : undefined}
            >
              <Icon name={tab.icon} size={17} />
              {tab.label}
            </a>
          ))}
        </nav>

        <div className="sh-header-actions">
          <AccountMenu />
          <button
            ref={menuButton}
            type="button"
            className="sh-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="sh-mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      <div id="sh-mobile-nav" ref={menuPanel} className="sh-mobile-nav" hidden={!menuOpen}>
        <nav className="container sh-container sh-mobile-nav-inner" aria-label="Student, mobile">
          {NAV_TABS.map((tab) => (
            <a
              key={tab.page}
              href={tab.href}
              className="sh-mobile-link"
              aria-current={tab.page === active ? 'page' : undefined}
              onClick={closeMenu}
            >
              <Icon name={tab.icon} size={18} />
              {tab.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

function AccountMenu() {
  const [open, setOpen] = useState(false)
  const button = useRef(null)
  const panel = useRef(null)
  const [refs] = useState(() => ({ button, panel }))
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, close, refs)
  const menuId = useId()

  const { fullName, email, firstName, lastName } = SIGNED_IN
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()

  return (
    <div className="sh-account">
      <button
        ref={button}
        type="button"
        className="sh-avatar-btn"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account: ${fullName}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="sh-avatar" aria-hidden="true">
          {initials}
        </span>
        <Icon name="chevronDown" size={16} className="sh-avatar-caret" />
      </button>

      <div id={menuId} ref={panel} className="sh-account-menu" hidden={!open}>
        <div className="sh-account-who">
          <span className="sh-avatar sh-avatar--lg" aria-hidden="true">
            {initials}
          </span>
          <div>
            <p className="sh-account-name">{fullName}</p>
            <p className="sh-account-email">{email}</p>
          </div>
        </div>
        <ul className="sh-account-links">
          <li>
            <a href={STUDENT_ROUTES.profile} onClick={close}>
              <Icon name="user" size={17} />
              Profile
            </a>
          </li>
          <li>
            {/* Logging out is a POST with a CSRF token, so a link can't do it. */}
            <form method="post" action={STUDENT_ROUTES.logOut}>
              <CsrfField />
              <button type="submit">
                <Icon name="logOut" size={17} />
                Log out
              </button>
            </form>
          </li>
        </ul>
      </div>
    </div>
  )
}

// Exam and profile pages are not built yet, nor labs without a guide, nor lessons
// without notes or topics.
function Placeholder({ kind, id }) {
  const activity = ACTIVITY_BY_ID[id]
  const unit = UNIT_BY_ID[id]
  let title = null
  if (kind === 'profile') title = 'Your profile'
  else if (kind === 'lesson' && activity?.type === 'lesson')
    title = `Lesson ${activity.code}: ${activity.title}`
  else if (kind === 'lab' && activity?.type === 'lab') title = `${activity.code}: ${activity.title}`
  else if (kind === 'exam' && unit) title = `Unit ${unit.number} mastery exam`

  const back = kind === 'profile' ? STUDENT_ROUTES.courses : STUDENT_ROUTES.practice

  return (
    <section className="sh-section" aria-labelledby="sh-page-title">
      <a className="sh-back" href={back}>
        <Icon name="arrowLeft" size={16} />
        {kind === 'profile' ? 'My courses' : 'Study & practice'}
      </a>
      <div className="sh-placeholder">
        <span className="sh-placeholder-icon">
          <Icon name="terminal" size={26} />
        </span>
        <h1 id="sh-page-title" tabIndex={-1} className="sh-title sh-title--sm">
          {title ?? 'Page not found'}
        </h1>
        <p className="sh-lead">
          {title
            ? `This ${kind} page isn’t built yet. When it is, it will open right here.`
            : 'There’s nothing at this address. Check the link, or go back.'}
        </p>
      </div>
    </section>
  )
}
