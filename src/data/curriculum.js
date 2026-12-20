import { NETWORKING_LESSONS } from './networkingLessons.js'

// Six-unit NetSec syllabus. Unit 1 has 15 reading lessons, the others 2 each.
// Every unit has 2 auto-graded labs.
export const UNITS = [
  {
    id: 'networking',
    tab: 'Networking',
    tag: 'Unit 1: Networking',
    title: 'Unit 1: Networking Foundations & Subnetting',
    description:
      'Start with how networks work, then build up through the OSI model, subnetting, protocols, switching, routing, wireless, security, and troubleshooting.',
    topics: [
      'OSI & TCP/IP',
      'IP addressing',
      'Subnetting',
      'Protocols',
      'Switching',
      'Routing',
      'Wireless',
      'Security',
      'Troubleshooting',
    ],
    skills: [
      'Map protocols and hardware devices to the 7 layers of the OSI model',
      'Calculate Network ID, Broadcast address, and usable hosts from CIDR notation',
      'Write stateful firewall Access Control List (ACL) rules for common services',
    ],
    modules: [
      ...NETWORKING_LESSONS,
      { type: 'lab', title: 'Learn Nmap Basic Command Syntax', points: 100 },
      { type: 'lab', title: 'Firewall ACL Rule Builder', points: 120 },
    ],
  },
  {
    id: 'infosec',
    tab: 'InfoSec & Crypto',
    tag: 'Unit 2: InfoSec & Crypto',
    title: 'Unit 2: Information Security & Applied Cryptography',
    description:
      'Ground every control in the CIA triad, then work hands-on with hashing, symmetric and asymmetric encryption, and PKI certificate chains.',
    topics: ['CIA triad', 'AAA', 'Hashing', 'Encryption', 'PKI', 'TLS'],
    skills: [
      'Apply the CIA triad and AAA model to real-world security scenarios',
      'Choose between hashing, symmetric, and asymmetric encryption for a use case',
      'Inspect X.509 certificate chains and explain each step of a TLS handshake',
    ],
    modules: [
      { type: 'lesson', title: 'Lesson 2.1: CIA Triad, AAA & Security Controls', minutes: 8 },
      { type: 'lesson', title: 'Lesson 2.2: Hashing, Encryption & PKI', minutes: 9 },
      { type: 'lab', title: 'Hash Integrity Verifier Lab', points: 100 },
      { type: 'lab', title: 'TLS Certificate Chain Inspector', points: 120 },
    ],
  },
  {
    id: 'grc',
    tab: 'GRC & Compliance',
    tag: 'Unit 3: GRC',
    title: 'Unit 3: Governance, Risk & Compliance',
    description:
      'Translate threats into business risk with 5×5 risk matrices, map controls to industry frameworks, and select the right risk treatment.',
    topics: ['Risk matrix', 'NIST CSF', 'ISO 27001', 'CIS Controls', 'Risk treatment'],
    skills: [
      'Score likelihood × impact on a 5×5 qualitative risk matrix',
      'Map security controls to NIST CSF 2.0 functions and ISO 27001 clauses',
      'Recommend a treatment: accept, mitigate, transfer, or avoid',
    ],
    modules: [
      { type: 'lesson', title: 'Lesson 3.1: Risk Management & the 5×5 Matrix', minutes: 7 },
      { type: 'lesson', title: 'Lesson 3.2: NIST CSF, ISO 27001 & CIS Controls', minutes: 9 },
      { type: 'lab', title: 'GRC Risk Matrix Scorer', points: 110 },
      { type: 'lab', title: 'Control-to-Framework Mapper', points: 120 },
    ],
  },
  {
    id: 'soc',
    tab: 'SOC Analyst',
    tag: 'Unit 4: SOC Analyst',
    title: 'Unit 4: SOC Operations & Log Triage',
    description:
      'Work the alert queue like a Tier 1 analyst: triage SIEM and EDR events, read authentication logs, and map activity to MITRE ATT&CK.',
    topics: ['SIEM', 'EDR', 'Log analysis', 'MITRE ATT&CK', 'Incident response'],
    skills: [
      'Spot brute-force and lateral movement patterns in Windows Event logs',
      'Map observed attacker behavior to MITRE ATT&CK tactics and techniques',
      'Write an incident ticket with severity, scope, and indicators of compromise',
    ],
    modules: [
      { type: 'lesson', title: 'Lesson 4.1: SIEM, EDR & the Alert Lifecycle', minutes: 8 },
      { type: 'lesson', title: 'Lesson 4.2: MITRE ATT&CK & Incident Response', minutes: 9 },
      { type: 'lab', title: 'SOC Log Triage Console', points: 130 },
      { type: 'lab', title: 'Phishing Email Header Analysis', points: 110 },
    ],
  },
  {
    id: 'appsec',
    tab: 'Offensive & AppSec',
    tag: 'Unit 5: Offensive & AppSec',
    title: 'Unit 5: Ethical Hacking & Application Security',
    description:
      'Think like an attacker inside a safe, simulated sandbox: learn penetration-testing methodology, the OWASP Top 10, and secure code review.',
    topics: ['Pen testing', 'OWASP Top 10', 'Injection', 'XSS', 'Code review'],
    skills: [
      'Explain the phases of a penetration test and its rules of engagement',
      'Identify injection, XSS, and broken access control flaws in source code',
      'Recommend fixes such as parameterized queries and output encoding',
    ],
    modules: [
      { type: 'lesson', title: 'Lesson 5.1: Pen-Testing Methodology & Ethics', minutes: 7 },
      { type: 'lesson', title: 'Lesson 5.2: OWASP Top 10 Web Risks', minutes: 10 },
      { type: 'lab', title: 'Vulnerable Code Review Lab', points: 130 },
      { type: 'lab', title: 'Port Scan Output Interpreter', points: 110 },
    ],
  },
  {
    id: 'cloud',
    tab: 'Cloud & Zero Trust',
    tag: 'Unit 6: Cloud & Zero Trust',
    title: 'Unit 6: Cloud Security & Zero Trust',
    description:
      'Secure modern infrastructure with the shared responsibility model, least-privilege IAM policies, and zero trust architecture principles.',
    topics: ['Shared responsibility', 'IAM', 'Least privilege', 'Zero trust', 'Microsegmentation'],
    skills: [
      'Apply the shared responsibility model across IaaS, PaaS, and SaaS',
      'Write and audit least-privilege cloud IAM policies',
      'Design zero trust access using identity, device posture, and microsegmentation',
    ],
    modules: [
      { type: 'lesson', title: 'Lesson 6.1: Shared Responsibility & Cloud IAM', minutes: 8 },
      { type: 'lesson', title: 'Lesson 6.2: Zero Trust Architecture (NIST 800-207)', minutes: 8 },
      { type: 'lab', title: 'Cloud IAM Policy Hardener', points: 130 },
      { type: 'lab', title: 'Zero Trust Access Decision Simulator', points: 120 },
    ],
  },
]

// A lesson's topic count until its notes are written, then null: reading times
// (`minutes`) are not shown to students.
export const lessonLength = (lesson) =>
  lesson.minutes ? null : `${lesson.topics.length} topics`
