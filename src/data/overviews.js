// What people can do after a lesson, and which lessons help to read first. The goals
// continue the sentence "After this lesson you can…". `before` is advice: no lesson is
// locked. An empty list means that the lesson needs nothing.

export const OVERVIEWS = {
  // ---- Networking ----
  'networking-1': {
    goals: [
      'tell a LAN, a WAN and the other kinds of networks apart',
      'compare star, mesh and other topologies, and say what happens when a part fails',
      'explain bandwidth, throughput and latency with real numbers',
    ],
    before: [],
  },
  'networking-2': {
    goals: [
      'say what a router, a switch, a firewall and an access point each do',
      'choose the right device for a job',
      'choose between copper and fiber, and name the connectors',
    ],
    before: ['networking-1'],
  },
  'networking-3': {
    goals: [
      'name the seven OSI layers in order, with what each one does',
      'explain how headers are added and removed on the way',
      'use the layers to narrow down where a problem is',
    ],
    before: ['networking-2'],
  },
  'networking-4': {
    goals: [
      'read an IPv4 address, its subnet mask and its prefix',
      'tell private, public, loopback and APIPA addresses apart',
      'explain how a whole home shares one public address',
    ],
    before: ['networking-3'],
  },
  'networking-5': {
    goals: [
      'find the network address, the broadcast address and the usable range by hand',
      'divide a network into equal subnets',
      'plan subnets of different sizes with VLSM',
    ],
    before: ['networking-4'],
  },
  'networking-6': {
    goals: [
      'explain when TCP is the better choice, and when UDP is',
      'say what DNS, DHCP, ARP and ICMP do for a device',
      'recognize the most important ports, and which services are not encrypted',
    ],
    before: ['networking-4'],
  },
  'networking-7': {
    goals: [
      'explain how a switch learns where devices are',
      'separate a network with VLANs, access ports and trunks',
      'say why loops are dangerous, and what stops them',
    ],
    before: ['networking-3'],
  },
  'networking-8': {
    goals: [
      'read a routing table and find the route that a packet takes',
      'compare static routes with RIP, OSPF, EIGRP and BGP',
      'explain how a network keeps its gateway when a router fails',
    ],
    before: ['networking-5', 'networking-7'],
  },
  'networking-9': {
    goals: [
      'choose a Wi-Fi band and a channel for a place',
      'choose safe Wi-Fi security, and say why WEP and WPA are not',
      'explain how devices move between access points',
    ],
    before: ['networking-2'],
  },
  'networking-10': {
    goals: [
      'follow a DHCP lease and a DNS question step by step',
      'explain what web, mail, file and proxy servers do',
      'describe how one account opens every computer in a Windows domain',
    ],
    before: ['networking-6'],
  },
  'networking-11': {
    goals: [
      'explain what firewalls, IDS, IPS and VPNs protect, and what they do not',
      'read a list of access rules and say which one applies',
      'separate a network so that one break-in does not open everything',
    ],
    before: ['networking-6', 'networking-7'],
  },
  'networking-12': {
    goals: [
      'recognize common network attacks by the signs they leave',
      'explain how ARP spoofing, DNS spoofing and evil twins put someone in the middle',
      'choose a defense for each attack',
    ],
    before: ['networking-9', 'networking-11'],
  },
  'networking-13': {
    goals: [
      'work through a network problem in order instead of guessing',
      'use ping, ipconfig, nslookup and tracert to find where it is',
      'tell DNS, DHCP, gateway and firewall problems apart',
    ],
    before: ['networking-8', 'networking-10'],
  },
  'networking-14': {
    goals: [
      'read and draw physical and logical network diagrams',
      'plan backups with RPO, RTO and the 3-2-1 rule',
      'find the single points of failure in a network',
    ],
    before: ['networking-8', 'networking-11'],
  },
  'networking-15': {
    goals: [
      'explain what SDN, NFV and SD-WAN change in a network',
      'plan public and private subnets in the cloud',
      'describe how containers reach each other in Docker and Kubernetes',
    ],
    before: ['networking-8', 'networking-11'],
  },

  // ---- Linux ----
  'linux-1': {
    goals: [
      'move around the file system without a mouse',
      'read, copy, move and delete files with commands',
      'say what is kept in /etc, /home, /var/log and /tmp',
    ],
    before: [],
  },
  'linux-2': {
    goals: [
      'read a line such as -rwxr-x--- and say who may do what',
      'set permissions with numbers',
      'explain what sudo and SUID do, and why attackers look for SUID',
    ],
    before: ['linux-1'],
  },
  'linux-3': {
    goals: [
      'join commands with pipes to search and count lines in a log',
      'save output without erasing a file by accident',
      'write a small script and run it',
    ],
    before: ['linux-2'],
  },
  'linux-4': {
    goals: [
      'list the running programs and spot a suspicious one',
      'find what starts by itself, in services and in cron',
      'choose the right log for a question',
    ],
    before: ['linux-2'],
  },

  // ---- Security basics and cryptography ----
  'crypto-1': {
    goals: [
      'say whether a problem is about confidentiality, integrity or availability',
      'tell a threat, a vulnerability and a risk apart',
      'explain least privilege and defense in depth',
    ],
    before: [],
  },
  'crypto-2': {
    goals: [
      'explain the difference between authentication and authorization',
      'choose passwords and a second factor that hold',
      'say why access rights need a regular check',
    ],
    before: ['crypto-1'],
  },
  'crypto-3': {
    goals: [
      'choose between a hash, encryption and a signature',
      'explain how a website should store passwords',
      'say which key locks a message and which one opens it',
    ],
    before: ['crypto-1'],
  },
  'crypto-4': {
    goals: [
      'explain why encryption alone is not enough',
      'follow a TLS handshake step by step',
      'say what the padlock promises, and what it does not',
    ],
    before: ['crypto-3'],
  },

  // ---- Ethical hacking ----
  'pentest-1': {
    goals: [
      'say what you need in writing before a test starts',
      'name the phases of a test in order',
      'explain how a scan, a penetration test and a red team differ',
    ],
    before: ['crypto-1'],
  },
  'pentest-2': {
    goals: [
      'collect public information without touching the target',
      'read the result of a port scan',
      'decide which known vulnerability matters most',
    ],
    before: ['pentest-1', 'networking-6'],
  },
  'pentest-3': {
    goals: [
      'name the most common ways into a system',
      'tell brute force, password spraying and credential stuffing apart',
      'describe what attackers do after the first foothold',
    ],
    before: ['pentest-2', 'crypto-2'],
  },
  'pentest-4': {
    goals: [
      'explain what a domain controller does, and why it matters so much',
      'follow a Kerberos login step by step',
      'match common attacks on Active Directory with a defense',
    ],
    before: ['pentest-3', 'crypto-3'],
  },

  // ---- Web and application security ----
  'web-1': {
    goals: [
      'read a web request and its response',
      'explain how a site knows that you are logged in',
      'say why every check has to happen on the server',
    ],
    before: [],
  },
  'web-2': {
    goals: [
      'explain how SQL injection works, and fix it with parameters',
      'tell stored, reflected and DOM-based XSS apart',
      'recognize the one mistake behind both',
    ],
    before: ['web-1'],
  },
  'web-3': {
    goals: [
      'recognize broken access control in a web address',
      'match common flaws with their fixes',
      'say what to test in an API',
    ],
    before: ['web-1'],
  },
  'web-4': {
    goals: [
      'ask the four questions of threat modeling before you build',
      'choose security checks for each step of the work',
      'say what to do first when a secret ends up in Git',
    ],
    before: ['web-2', 'web-3'],
  },

  // ---- Social engineering ----
  'social-1': {
    goals: [
      'name the levers that tricks use, such as urgency and authority',
      'describe how an attack is built, step by step',
      'use rules that work even when the lie is perfect',
    ],
    before: [],
  },
  'social-2': {
    goals: [
      'check a suspicious message in a fixed order',
      'find the real owner of a link',
      'name the kinds of phishing beyond email',
    ],
    before: ['social-1'],
  },
  'social-3': {
    goals: [
      'recognize the scams that you are most likely to meet',
      'protect your accounts in one afternoon',
      'act in the right order after a mistake',
    ],
    before: ['social-1'],
  },

  // ---- Security operations ----
  'soc-1': {
    goals: [
      'say who does what in a SOC',
      'explain what a SIEM, an EDR and an IDS each add',
      'follow an alert from the first look to the decision',
    ],
    before: ['crypto-1'],
  },
  'soc-2': {
    goals: [
      'take a log line apart: who, what, when, from where, and did it work',
      'recognize important Windows events by their number',
      'spot patterns such as failures followed by a success',
    ],
    before: ['soc-1', 'linux-4'],
  },
  'soc-3': {
    goals: [
      'tell a tactic from a technique in MITRE ATT&CK',
      'explain why behavior is a better clue than an address',
      'read a simple detection rule',
    ],
    before: ['soc-2'],
  },
  'soc-4': {
    goals: [
      'reduce what can be attacked on a server',
      'decide which update comes first',
      'plan backups that ransomware cannot delete',
    ],
    before: ['linux-4', 'networking-6'],
  },

  // ---- Incident response and forensics ----
  'forensics-1': {
    goals: [
      'name the phases of handling an incident',
      'do the right things in the first hour',
      'explain how to respond to ransomware',
    ],
    before: ['crypto-1'],
  },
  'forensics-2': {
    goals: [
      'collect evidence in the order in which it disappears',
      'copy a disk and prove that the copy is exact',
      'keep a chain of custody without gaps',
    ],
    before: ['forensics-1', 'crypto-3'],
  },
  'forensics-3': {
    goals: [
      'build a timeline from different sources',
      'recognize a file by its first bytes, not by its name',
      'say what metadata and network captures can show',
    ],
    before: ['forensics-2'],
  },

  // ---- Malware and threat intelligence ----
  'malware-1': {
    goals: [
      'tell ransomware, trojans, worms and other kinds apart',
      'name the usual ways in which malware arrives',
      'say what to do after an infostealer, besides removing it',
    ],
    before: [],
  },
  'malware-2': {
    goals: [
      'set up a safe place to look at malware',
      'learn about a file without running it',
      'list what to record while a sample runs',
    ],
    before: ['malware-1', 'crypto-3'],
  },
  'malware-3': {
    goals: [
      'tell threat intelligence from plain data',
      'compare what different attackers want',
      'share what you learn within the Traffic Light Protocol',
    ],
    before: ['malware-2'],
  },

  // ---- Cloud security ----
  'cloud-1': {
    goals: [
      'tell IaaS, PaaS and SaaS apart',
      'say what the provider protects, and what stays your job',
      'explain why identity matters more than walls in the cloud',
    ],
    before: ['networking-1'],
  },
  'cloud-2': {
    goals: [
      'read a simple cloud policy, and write one with few rights',
      'explain why roles are safer than keys',
      'find the most common cloud mistakes before an attacker does',
    ],
    before: ['cloud-1', 'crypto-2'],
  },
  'cloud-3': {
    goals: [
      'build and run a container more safely',
      'explain zero trust in your own words',
      'plan the first steps towards it',
    ],
    before: ['cloud-2', 'linux-2'],
  },

  // ---- Governance, risk and law ----
  'grc-1': {
    goals: [
      'score a risk by likelihood and impact',
      'choose between the four ways to respond',
      'calculate whether a measure is worth its price',
    ],
    before: ['crypto-1'],
  },
  'grc-2': {
    goals: [
      'choose between NIST CSF, ISO 27001 and the CIS Controls',
      'name the six functions of NIST CSF',
      'tell a policy, a standard and a procedure apart',
    ],
    before: ['grc-1'],
  },
  'grc-3': {
    goals: [
      'say what counts as illegal access in the Philippines',
      'check a form against the principles of the Data Privacy Act',
      'report a security hole the right way',
    ],
    before: [],
  },
  'grc-4': {
    goals: [
      'match what you like doing with a job in security',
      'choose a first certification',
      'build experience before your first job',
    ],
    before: [],
  },

  // ---- Mobile, IoT and industry ----
  'devices-1': {
    goals: [
      'judge which permissions an app should not have',
      'set up a phone so that a thief gets little',
      'act in the right order when a phone is lost',
    ],
    before: ['crypto-2'],
  },
  'devices-2': {
    goals: [
      'name the typical weaknesses of smart devices',
      'protect a home network from its own gadgets',
      'describe how a device is tested',
    ],
    before: ['networking-6'],
  },
  'devices-3': {
    goals: [
      'explain why a plant has other priorities than an office',
      'say why a simple scan can be dangerous there',
      'name the main ways to protect a plant',
    ],
    before: ['networking-11'],
  },
}
