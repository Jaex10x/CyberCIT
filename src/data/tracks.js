import { BENCH_TASKS } from './benchTasks.js'
import { NETWORKING_LESSONS } from './networkingLessons.js'
import { RACK_TASKS } from './rackTasks.js'
import { ROUTES } from '../routes.js'

// Every topic on the site. The four areas follow the four wire pairs in an Ethernet
// cable, and `pair` picks the color. Lesson notes live in data/notes and load only
// when a lesson is opened; labs are in labs.js, benchTasks.js and rackTasks.js.

export const AREAS = [
  { pair: 'blue', name: 'Foundations', text: 'How computers, networks and secrets work.' },
  { pair: 'orange', name: 'Attack', text: 'How systems are broken into, legally and with permission.' },
  { pair: 'green', name: 'Defense', text: 'How attacks are noticed, stopped and explained.' },
  { pair: 'brown', name: 'Build and govern', text: 'How organizations stay secure over years.' },
]

const topicTitles = (topics) =>
  topics.flatMap((t) => (typeof t === 'string' ? [t] : [t.title, ...topicTitles(t.items ?? [])]))

const networkingLessons = NETWORKING_LESSONS.map(({ title, topics }) => [
  title.replace(/^Lesson [\d.]+: /, ''),
  `${topics.slice(0, 4).map((t) => (typeof t === 'string' ? t : t.title)).join(', ')} and more.`,
  topicTitles(topics).join(' '), // only for the search
])

const track = (pair, id, name, description, labs, lessons) => ({
  id,
  pair,
  name,
  description,
  labs,
  lessons: lessons.map(([title, summary, keywords = ''], i) => ({
    id: `${id}-${i + 1}`, number: i + 1, track: id, title, summary, keywords,
  })),
})

export const TRACKS = [
  track('blue', 'networking', 'Networking',
    'How data gets from one computer to another: models, addresses, protocols, switching, routing and wireless. Almost everything in security happens on a network, so start here.',
    ['networking-lab-1'], networkingLessons),

  track('blue', 'linux', 'Linux',
    'Most servers and security tools run on Linux. Learn to work in a terminal until it feels normal.',
    ['linux-files', 'linux-permissions', 'linux-firewall'],
    [
      ['The terminal and the file system', 'What a shell is, where things are, and how to move around.'],
      ['Users, permissions and sudo', 'Who may read, change and run what.'],
      ['Pipes, text and scripts', 'Join small tools together to answer big questions.'],
      ['Processes, services and logs', 'What is running, who started it, and what it wrote down.'],
    ]),

  track('blue', 'crypto', 'Security basics and cryptography',
    'The ideas every other topic builds on: what we protect, from what, and the mathematics that makes it possible.',
    ['crypto-checksums', 'crypto-passwords'],
    [
      ['What security protects', 'Confidentiality, integrity, availability, and the words for risk.'],
      ['Identity and access', 'Passwords, second factors, passkeys, and who may do what.'],
      ['Hashing and encryption', 'Fingerprints, shared keys and key pairs, and when to use each.'],
      ['Certificates and TLS', 'What the padlock in your browser really promises.'],
    ]),

  track('orange', 'pentest', 'Ethical hacking',
    'Break into systems with permission, so that the owner can fix them first. The method matters more than the tools.',
    ['pentest-suid'],
    [
      ['Rules and method', 'Permission, scope, and the phases of a test.'],
      ['Reconnaissance and scanning', 'Learn about a target before touching it.'],
      ['Gaining access and moving on', 'Exploits, passwords, and what happens after the first foothold.'],
      ['Windows and Active Directory', 'How company networks are organized, and where they break.'],
    ]),

  track('orange', 'web', 'Web and application security',
    'Most programs people use every day are websites. Learn how they are attacked and how to write them safely.',
    ['web-recon'],
    [
      ['How the web works', 'Requests, responses, cookies and sessions.'],
      ['Injection and cross-site scripting', 'What happens when data is treated as code.'],
      ['Broken access control and other common flaws', 'The rest of the OWASP Top 10, in plain words.'],
      ['Building software securely', 'Threat modeling, code review, dependencies and AI features.'],
    ]),

  track('orange', 'social', 'Social engineering',
    'The easiest way into a system is often a person. See how the tricks work, so they stop working on you.',
    ['dns-email'],
    [
      ['Why people get tricked', 'Authority, urgency, and the other levers.'],
      ['Phishing, message by message', 'Read a suspicious email the way an analyst does.'],
      ['Protecting yourself and your family', 'Scams by text, call and social media, and what to do after a mistake.'],
    ]),

  track('green', 'soc', 'Security operations',
    'The people who watch the alarms. Learn to read logs, sort alerts, and tell an attack from a bad Monday.',
    ['soc-bruteforce'],
    [
      ['Inside a SOC', 'Roles, tools, and the life of an alert.'],
      ['Reading logs', 'What to look for in Linux, Windows and web server logs.'],
      ['MITRE ATT&CK and detection', 'A shared language for what attackers do.'],
      ['Hardening systems', 'Fewer doors, stronger locks, regular updates.'],
    ]),

  track('green', 'forensics', 'Incident response and forensics',
    'What to do on the worst day of the year, and how to find out what really happened.',
    ['forensics-evidence'],
    [
      ['Responding to an incident', 'Prepare, contain, remove, recover, learn.'],
      ['Collecting evidence', 'What disappears first, and how to keep evidence valid.'],
      ['Rebuilding what happened', 'Timelines, deleted files, metadata and network captures.'],
    ]),

  track('green', 'malware', 'Malware and threat intelligence',
    'Understand harmful programs and the groups behind them, without getting infected yourself.',
    ['malware-process'],
    [
      ['Kinds of malware', 'Ransomware, trojans, worms, spyware and how they arrive.'],
      ['Looking at malware safely', 'Static and dynamic analysis in an isolated lab.'],
      ['Threat intelligence', 'Turn reports about attackers into better defenses.'],
    ]),

  track('brown', 'cloud', 'Cloud security',
    'Someone else owns the servers. You still own the mistakes.',
    ['cloud-policy'],
    [
      ['Who is responsible for what', 'IaaS, PaaS, SaaS, and the shared responsibility model.'],
      ['Cloud identity and common mistakes', 'Least privilege, leaked keys and open storage.'],
      ['Containers and zero trust', 'Security when there is no inside any more.'],
    ]),

  track('brown', 'grc', 'Governance, risk and law',
    'Decide what to protect first, prove that you did it, and stay on the right side of the law.',
    [],
    [
      ['Measuring risk', 'Likelihood, impact, and four ways to respond.'],
      ['Frameworks and audits', 'NIST CSF, ISO 27001 and CIS Controls without the jargon.'],
      ['Privacy and cybercrime law', 'The Philippine laws that matter, and the GDPR.'],
      ['Working in security', 'Jobs, certifications, and how to build experience from zero.'],
    ]),

  track('brown', 'devices', 'Mobile, IoT and industry',
    'Phones, cameras and power plants are computers too, and they are harder to update.',
    [],
    [
      ['Mobile security', 'App permissions, safe settings, and lost phones.'],
      ['Internet of Things', 'Cameras, routers and smart plugs, and the botnets made of them.'],
      ['Industrial systems', 'When a cyberattack can stop a factory or a water supply.'],
    ]),
]

export const TRACK_BY_ID = Object.fromEntries(TRACKS.map((t) => [t.id, t]))
export const ALL_LESSONS = TRACKS.flatMap((t) => t.lessons)
export const LESSON_BY_ID = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]))
export const areaOf = (t) => AREAS.find((a) => a.pair === t.pair)

// The tasks on the network bench and the server rack all belong to networking.
const HANDS_ON = [
  ...BENCH_TASKS.map((t) => ({ id: t.id, title: t.title, text: t.brief, where: 'Network bench', href: ROUTES.task(t.id) })),
  ...RACK_TASKS.map((t) => ({ id: t.id, title: t.title, text: t.brief, where: 'Server rack', href: ROUTES.rackTask(t.id) })),
]
export const handsOnOf = (trackId) => (trackId === 'networking' ? HANDS_ON : [])

// What counts as progress: only labs, because they check the work. Reading a lesson is a
// bookmark. The order is the one of the topic page.
export const labIdsOf = (t) => [...handsOnOf(t.id).map((b) => b.id), ...t.labs]
export function labCount(done, tracks = TRACKS) {
  const ids = tracks.flatMap(labIdsOf)
  return { all: ids.length, finished: ids.filter((id) => done.has(id)).length }
}
export const nextLabId = (t, done) => labIdsOf(t).find((id) => !done.has(id)) ?? null
