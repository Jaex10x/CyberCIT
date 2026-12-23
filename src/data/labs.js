// Guided labs that run on the simulated machine (lib/vm/machine.js), by id.
// `track` is the topic in data/tracks.js that the lab belongs to.
//
// A step's `blocks` are { type: 'p' | 'command' | 'output' | 'list' | 'note' }.
// `check(machine)` → { pass, message } looks at what the student really did.
// Steps with a `testCase` count towards the lab's points.

import { ATTACKER, MINER, MINER_CRON, SUID_TOOL } from '../lib/vm/world.js'
import { sha256 } from '../lib/vm/hash.js'

const PORT = 7777
const OWN_IP = '172.18.0.3'
const SCAN_FILE = 'nmap_scan_output.txt'
const SERVICE_FILE = 'nmap_service_scan.txt'
const NETWORK_FILE = 'network_scan.txt'

const pass = (message) => ({ pass: true, message })
const fail = (message) => ({ pass: false, message })

// The latest scan whose output is in a file of the project folder, so a file
// typed by hand does not count. → { scan } or { problem }
function savedScan(machine, name) {
  const file = machine.entry(`${machine.home}/project/${name}`)
  if (!file) {
    return { problem: `There is no file ~/project/${name} yet. Add > ~/project/${name} to the end of your scan.` }
  }
  const scan = machine
    .scans()
    .findLast((s) => s.outputs.some((text) => (file.content ?? '').includes(text.trim())))
  return scan
    ? { scan }
    : { problem: `~/project/${name} does not contain the full output of an Nmap scan. Run the scan again and save it with >.` }
}

const portState = (scan, ips) =>
  scan.hosts
    .find((h) => ips.includes(h.ip))
    ?.rows?.find((r) => r.port === PORT)?.state

// Shared by the two scans of this machine's own port.
function checkOwnPort(scan, name) {
  const state = portState(scan, ['127.0.0.1', OWN_IP])
  if (!state) return `The scan in ${name} did not check port ${PORT} on localhost. Use -p ${PORT} localhost.`
  if (state !== 'open') {
    return `The scan in ${name} found port ${PORT} closed. Start the listener in your other terminal, then scan again.`
  }
  return null
}

export const LAB_GUIDES = {
  'networking-lab-1': {
    title: 'Scan a network with Nmap',
    track: 'networking',
    summary:
      'Use Nmap to find out which ports are open on a computer. You will start a test service, scan it, save the results, and then scan a small network.',
    steps: [
      {
        title: 'Check that Nmap is installed',
        blocks: [
          {
            type: 'p',
            text: 'Nmap (“Network Mapper”) is a tool that finds computers on a network and shows which of their ports are open. Administrators use it to check what their own network exposes.',
          },
          {
            type: 'p',
            text: 'The terminal on this desktop belongs to a practice Linux computer. Click it, type this command, and press Enter:',
          },
          { type: 'command', text: 'nmap --version' },
          {
            type: 'p',
            text: 'The first line shows the version. If Nmap were missing, you would see “command not found” instead.',
          },
          {
            type: 'note',
            title: 'Scan only with permission',
            text: 'Scan only your own computers, or a network where you have permission. This practice machine is not connected to a real network, so you can scan freely here.',
          },
        ],
        hint: 'Linux commands are case-sensitive: type nmap in small letters, followed by a space and two dashes.',
        check(machine) {
          const done = machine
            .ran()
            .some((words) => words.includes('nmap') && words.some((w) => w === '--version' || w === '-V'))
          return done
            ? pass('Nmap is installed and ready.')
            : fail('You have not checked the version yet. Run nmap --version in the terminal.')
        },
      },
      {
        title: 'Start a test service',
        testCase: `Listener running on port ${PORT}`,
        blocks: [
          {
            type: 'p',
            text: `A scan is more interesting when there is something to find. You will use netcat (nc) to open port ${PORT} on this computer. First look at its options:`,
          },
          { type: 'command', text: 'nc -h' },
          {
            type: 'p',
            text: 'The listener keeps its terminal busy, so it needs its own. Click New terminal above the terminal, then run this in Terminal 2:',
          },
          { type: 'command', text: `while true; do nc -n -lvp ${PORT}; done`, terminal: 2 },
          {
            type: 'list',
            items: [
              ['-n', 'use IP addresses only, without looking up names'],
              ['-l', 'listen for a connection'],
              ['-v', 'show details'],
              [`-p ${PORT}`, 'the port to listen on'],
            ],
          },
          {
            type: 'p',
            text: 'Netcat stops after one connection. The while loop starts it again each time, so the port stays open. Leave this terminal running.',
          },
        ],
        hint: `Terminal 2 should show “Listening on 0.0.0.0 ${PORT}”. If you typed something wrong, press Ctrl+C and try again.`,
        check(machine) {
          const running = machine.listeners()
          const found = running.find((l) => l.port === PORT)
          if (found && (found.loop || found.keepOpen)) return pass(`Port ${PORT} is open and waiting for connections.`)
          if (found) {
            return fail('Your listener will stop after one connection. Press Ctrl+C, then start it inside the while loop.')
          }
          return running.length > 0
            ? fail(`Your listener is on port ${running[0].port}. It needs to be on port ${PORT}.`)
            : fail(`Nothing is listening on port ${PORT}. Start the while loop in a second terminal and leave it running.`)
        },
      },
      {
        title: 'Scan one port and save the result',
        testCase: 'Port scan saved to a file',
        blocks: [
          { type: 'p', text: 'Go back to Terminal 1 and scan the port you just opened:' },
          { type: 'command', text: `nmap -v -p ${PORT} localhost` },
          {
            type: 'list',
            items: [
              ['-v', 'show more details while scanning'],
              [`-p ${PORT}`, 'scan only this port'],
              ['localhost', 'the target: this computer'],
            ],
          },
          { type: 'p', text: 'Near the end of the output, look for these lines:' },
          { type: 'output', text: `PORT     STATE SERVICE\n${PORT}/tcp open  cbt` },
          {
            type: 'p',
            text: 'To keep a result, send it to a file with >. Nothing appears on the screen, because the output goes into the file:',
          },
          { type: 'command', text: `nmap -v -p ${PORT} localhost > ~/project/${SCAN_FILE}` },
          { type: 'p', text: 'Now read the file:' },
          { type: 'command', text: `cat ~/project/${SCAN_FILE}` },
          {
            type: 'p',
            text: 'Look at Terminal 2 as well. Each scan connected to your listener, and the loop started it again.',
          },
        ],
        hint: 'If the port shows as closed, the listener is not running. Check Terminal 2, then run the scan and save it again.',
        check(machine) {
          const { scan, problem } = savedScan(machine, SCAN_FILE)
          if (problem) return fail(problem)
          const wrong = checkOwnPort(scan, SCAN_FILE)
          return wrong ? fail(wrong) : pass(`${SCAN_FILE} shows port ${PORT} open on localhost.`)
        },
      },
      {
        title: 'Read the output and detect the service',
        testCase: 'Service version scan saved',
        blocks: [
          { type: 'p', text: 'Open your saved result in the nano text editor:' },
          { type: 'command', text: `nano ~/project/${SCAN_FILE}` },
          { type: 'p', text: 'Find these three parts, then press Ctrl+X to leave nano:' },
          {
            type: 'list',
            items: [
              ['Scan report', 'the computer that was scanned'],
              ['Host status', 'whether it is up, and how quickly it answered'],
              ['Port table', 'each port, its state, and the usual service for that port'],
            ],
          },
          {
            type: 'p',
            text: 'The service name “cbt” is only a guess from the port number. Add -sV to make Nmap talk to the port and find out what is really running:',
          },
          { type: 'command', text: `nmap -v -p ${PORT} -sV localhost > ~/project/${SERVICE_FILE}` },
          { type: 'command', text: `cat ~/project/${SERVICE_FILE}` },
          { type: 'output', text: `PORT     STATE SERVICE VERSION\n${PORT}/tcp open  cbt?` },
          {
            type: 'p',
            text: 'The question mark means Nmap could not recognize the service. That makes sense: netcat only listens and never says what it is.',
          },
        ],
        hint: '-sV has a small s and a capital V. The file name for this scan is different from the last one.',
        check(machine) {
          const { scan, problem } = savedScan(machine, SERVICE_FILE)
          if (problem) return fail(problem)
          if (!scan.serviceDetection) {
            return fail(`The scan in ${SERVICE_FILE} did not check service versions. Add -sV and save it again.`)
          }
          const wrong = checkOwnPort(scan, SERVICE_FILE)
          return wrong ? fail(wrong) : pass(`${SERVICE_FILE} includes the service version check.`)
        },
      },
      {
        title: 'Scan a range of computers',
        testCase: 'Network range scan saved',
        blocks: [
          { type: 'p', text: 'Nmap can scan many computers at once. First find the address of your own:' },
          { type: 'command', text: 'ip addr show | grep inet' },
          {
            type: 'p',
            text: `Ignore 127.0.0.1, which always means “this computer”. The other address, ${OWN_IP}, is your address on the network.`,
          },
          {
            type: 'p',
            text: 'Now scan ten addresses around it. The range 1-10 replaces the last number, and sudo runs Nmap as the administrator so it can use faster scan methods:',
          },
          { type: 'command', text: `sudo nmap -v -p ${PORT} 172.18.0.1-10 > ~/project/${NETWORK_FILE}` },
          { type: 'command', text: `cat ~/project/${NETWORK_FILE}` },
          {
            type: 'p',
            text: `Addresses with no computer are marked “host down”. For the others, compare the state of port ${PORT}. Besides your own computer, one more has it open. Can you find it?`,
          },
        ],
        hint: `The range must include your own address, ${OWN_IP}, and the result must be saved in ${NETWORK_FILE}.`,
        check(machine) {
          const { scan, problem } = savedScan(machine, NETWORK_FILE)
          if (problem) return fail(problem)
          const state = portState(scan, [OWN_IP])
          if (!state) {
            return fail(`The scan in ${NETWORK_FILE} did not check port ${PORT} on your own address, ${OWN_IP}. Use a range that includes it, such as 172.18.0.1-10.`)
          }
          if (scan.hosts.length < 2) {
            return fail(`The scan in ${NETWORK_FILE} reached only one computer. Scan a range, such as 172.18.0.1-10.`)
          }
          return pass(`${NETWORK_FILE} lists port ${PORT} for ${scan.hosts.length} computers.`)
        },
      },
    ],
    recap: [
      'nmap -p scans the ports you choose, and -v shows more details.',
      'A port is open only while a program is listening on it.',
      'The service name is a guess from the port number. -sV checks what is really running.',
      'A target can be one computer or a range, such as 172.18.0.1-10.',
      'Saving results with > lets you read and compare them later.',
    ],
  },
}

// ---- Helpers for the shorter labs ----------------------------------------------

const p = (text) => ({ type: 'p', text })
const cmd = (text) => ({ type: 'command', text })
const out = (text) => ({ type: 'output', text })
const note = (title, text) => ({ type: 'note', title, text })
const options = (...items) => ({ type: 'list', items })

const LABS = '/home/student/labs'
const contentOf = (machine, path) => machine.entry(path)?.content ?? null
const ranWith = (machine, name, ...parts) =>
  machine.ran().some((words) => words.includes(name) && parts.every((t) => words.some((w) => w.includes(t))))

// A step that is done once a command has been run.
const didRun = (good, bad, name, ...parts) => (machine) =>
  ranWith(machine, name, ...parts) ? pass(good) : fail(bad)

// A step whose answer the student writes into a file.
const answer = (file, expected, good, wrong) => (machine) => {
  const text = contentOf(machine, file)?.trim()
  const short = file.replace('/home/student', '~')
  if (!text) return fail(`There is no answer in ${short} yet. Write it with echo ANSWER > ${short}.`)
  return text.toLowerCase() === expected.toLowerCase() ? pass(good) : fail(wrong)
}

Object.assign(LAB_GUIDES, {
  'linux-files': {
    title: 'Find your way around Linux',
    track: 'linux',
    summary: 'Move through folders, read files, find a hidden one, and tidy up. These commands are part of every lab after this.',
    steps: [
      {
        title: 'Look around',
        testCase: 'Listed the lab folder',
        blocks: [
          p('pwd tells you which folder you are in. cd goes to another one, and ls lists what is there.'),
          cmd('pwd'), cmd('cd ~/labs/files'), cmd('ls -la'),
          options(['-l', 'one item per line, with permissions, owner and size'], ['-a', 'also hidden files']),
          p('The names . and .. stand for this folder and the one above it. One file also starts with a dot, and a plain ls would not have shown it.'),
        ],
        hint: 'The ~ sign stands for your home folder, /home/student.',
        check: didRun('You listed the folder with its hidden files.', 'Go to ~/labs/files and run ls -la there.', 'ls', 'a'),
      },
      {
        title: 'Read files and search in them',
        testCase: 'Found the failed backup',
        blocks: [
          p('cat prints a file. grep prints only the lines with a word you are looking for, from one file or many.'),
          cmd('cat .secret-note'), cmd('grep -i backups reports/*.txt'),
          p('In one month the backup failed. Write the name of that month into answer.txt:'),
          cmd('echo february > ~/labs/files/answer.txt'),
        ],
        hint: 'Look for the line that does not end in “ok”. The file name in front of it is the month.',
        check: answer(`${LABS}/files/answer.txt`, 'february', 'February is right: the backup failed on the 11th.', 'That is not the month with the failed backup. Read the grep output again.'),
      },
      {
        title: 'Copy, move and make folders',
        testCase: 'Reports archived',
        blocks: [
          p('Make a folder called archive inside ~/labs/files, and copy all three reports into it.'),
          cmd('mkdir ~/labs/files/archive'), cmd('cp ~/labs/files/reports/*.txt ~/labs/files/archive'), cmd('tree ~/labs/files'),
          note('There is no recycle bin', 'rm deletes at once. Before you use rm with a *, run ls with the same pattern to see what it matches.'),
        ],
        hint: 'The * stands for any text, so *.txt means every file that ends in .txt.',
        check: (m) => {
          const left = ['january', 'february', 'march'].filter((n) => !m.entry(`${LABS}/files/archive/${n}.txt`))
          return left.length === 0 ? pass('All three reports are in the archive.') : fail(`Missing in ~/labs/files/archive: ${left.join(', ')}.`)
        },
      },
    ],
    recap: ['pwd, cd and ls tell you where you are and what is there.', 'Names that start with a dot are hidden until you use ls -a.', 'grep finds a word in many files at once.'],
  },

  'linux-permissions': {
    title: 'Fix file permissions',
    track: 'linux',
    summary: 'A private key that everyone can read, and a script that will not start. Both are permission problems.',
    steps: [
      {
        title: 'Read the permissions',
        blocks: [
          cmd('cd ~/labs/permissions'), cmd('ls -l'),
          out('-rw-r--r-- 1 student student ... private.key'),
          p('After the first character come three groups of three: the owner, the group, and everyone else. r is read, w is write, x is execute, and a dash means no.'),
        ],
        hint: 'r--r-- at the end means that the group and everyone else can read the file.',
        check: didRun('You have seen the permissions of both files.', 'Run ls -l in ~/labs/permissions.', 'ls', 'l'),
      },
      {
        title: 'Protect the key',
        testCase: 'Only the owner can read the key',
        blocks: [
          p('Each permission has a number: read 4, write 2, execute 1. Add them up for each group. Owner read and write is 6, nothing is 0, so 600 means “only me”.'),
          cmd('chmod 600 private.key'), cmd('ls -l private.key'),
          note('Why it matters', 'ssh refuses to use a private key that other users can read.'),
        ],
        hint: 'The result should start with -rw------- .',
        check: (m) => {
          const mode = m.entry(`${LABS}/permissions/private.key`)?.mode
          if (mode === undefined) return fail('private.key is gone. Reset the machine to get it back.')
          return (mode & 0o077) === 0 && mode & 0o400 ? pass('Nobody but you can read the key now.') : fail('Other users still have access to private.key, or you cannot read it yourself. Use chmod 600.')
        },
      },
      {
        title: 'Make the script run',
        testCase: 'Script is executable and has run',
        blocks: [
          p('Try to start the script. Linux refuses, because no one has the execute permission yet.'),
          cmd('./check.sh'), p('Give it to the owner, and try again:'), cmd('chmod u+x check.sh'), cmd('./check.sh'),
        ],
        hint: 'u is the owner, + adds, x is execute.',
        check: (m) => (m.ran().some((w) => w[0]?.endsWith('/check.sh')) ? pass('check.sh ran.') : fail('check.sh has not run yet. Add the execute permission, then start it with ./check.sh.')),
      },
      {
        title: 'Use sudo for what is not yours',
        testCase: 'Read a protected file with sudo',
        blocks: [
          p('/etc/shadow holds the password hashes of this machine, so only root may read it.'),
          cmd('cat /etc/shadow'), p('sudo runs one command as root. Use it for a single command, not all day.'), cmd('sudo cat /etc/shadow'),
        ],
        hint: 'Put sudo in front of the command that was refused.',
        check: didRun('You read the file as root.', 'Read /etc/shadow with sudo in front.', 'sudo', '/etc/shadow'),
      },
    ],
    recap: ['ls -l shows owner, group and everyone else.', '600 is for secrets, 755 for programs.', 'sudo gives root rights to one command.'],
  },

  'linux-firewall': {
    title: 'Set up a firewall',
    track: 'linux',
    summary: 'Close everything, open only what is needed, and do it in an order that does not lock you out.',
    steps: [
      {
        title: 'Block by default',
        testCase: 'Incoming traffic is denied by default',
        blocks: [
          p('A firewall is easier to get right when everything is closed and you open a few ports. ufw is the simple firewall that comes with Ubuntu.'),
          cmd('sudo ufw status'), cmd('sudo ufw default deny incoming'),
        ],
        hint: 'Changing the firewall needs sudo.',
        check: (m) => (ranWith(m, 'ufw', 'default') && m.firewall.incoming !== 'allow' ? pass('Incoming traffic is denied unless a rule allows it.') : fail('Set the default first: sudo ufw default deny incoming.')),
      },
      {
        title: 'Allow what you need, then turn it on',
        testCase: 'SSH and web allowed, firewall active',
        blocks: [
          p('This server needs SSH (port 22) so you can manage it, and HTTPS (port 443) for its website. Add both rules before you turn the firewall on.'),
          cmd('sudo ufw allow 22/tcp'), cmd('sudo ufw allow 443/tcp'), cmd('sudo ufw enable'), cmd('sudo ufw status verbose'),
          note('The classic mistake', 'Turning on a firewall over SSH without a rule for port 22 disconnects you from the server, and you cannot get back in.'),
        ],
        hint: 'Only 22/tcp and 443/tcp should be in the list. Remove others with sudo ufw delete allow PORT.',
        check: ({ firewall: f }) => {
          const open = f.rules.filter((r) => r.action === 'allow').map((r) => r.to.replace('/tcp', ''))
          if (!open.includes('22') || !open.includes('443')) return fail('Ports 22 and 443 are not both allowed yet.')
          if (open.some((x) => !['22', '443'].includes(x))) return fail('More ports are open than this server needs. Delete the extra rules.')
          return f.enabled ? pass('Only SSH and HTTPS can come in.') : fail('The rules are right, but the firewall is still off. Run sudo ufw enable.')
        },
      },
    ],
    recap: ['Deny by default, allow by exception.', 'Allow SSH before you enable the firewall.'],
  },

  'crypto-checksums': {
    title: 'Catch a tampered download',
    track: 'crypto',
    summary: 'Three files were downloaded. One was changed on the way. A checksum shows which one.',
    steps: [
      {
        title: 'Hash a file',
        blocks: [
          cmd('cd ~/labs/downloads'), cmd('sha256sum manual.txt'),
          p('A hash is a fingerprint of the content. Change one letter and the whole fingerprint changes. The publisher put the right ones in SHA256SUMS:'),
          cmd('cat SHA256SUMS'),
        ],
        hint: 'sha256sum followed by a file name prints its hash.',
        check: didRun('You made a SHA-256 hash.', 'Run sha256sum on one of the files.', 'sha256sum'),
      },
      {
        title: 'Check all of them',
        testCase: 'Found the tampered file',
        blocks: [
          p('With -c the tool compares every file with the list for you.'),
          cmd('sha256sum -c SHA256SUMS'),
          p('Look inside the file that failed. Which line does not belong there? Then write the file’s name into answer.txt:'),
          cmd('cat plugin.sh'), cmd('echo plugin.sh > answer.txt'),
          note('Where the list comes from matters', 'If an attacker can change the download, they may change a list on the same page too. That is why publishers also sign their lists.'),
        ],
        hint: 'Two files say OK and one says FAILED.',
        check: answer(`${LABS}/downloads/answer.txt`, 'plugin.sh', 'Right. The extra line in plugin.sh downloads and runs a program from the internet.', 'That file matches its checksum. Look for the word FAILED.'),
      },
      {
        title: 'Remove it',
        testCase: 'Tampered file deleted',
        blocks: [p('Do not run it, do not repair it. Delete it and download it again from the publisher.'), cmd('rm plugin.sh')],
        hint: 'rm removes a file.',
        check: (m) => {
          const file = contentOf(m, `${LABS}/downloads/plugin.sh`)
          const listed = contentOf(m, `${LABS}/downloads/SHA256SUMS`) ?? ''
          return file === null || listed.includes(sha256(file)) ? pass('The tampered file is gone.') : fail('plugin.sh is still there.')
        },
      },
    ],
    recap: ['The same content always gives the same hash.', 'sha256sum -c checks a whole list.', 'A failed checksum means: delete it and find out why.'],
  },

  'crypto-passwords': {
    title: 'See how fast weak passwords fall',
    track: 'crypto',
    summary: 'You have four password hashes from a practice system. See which ones a list of common passwords can break.',
    steps: [
      {
        title: 'Look at the hashes',
        blocks: [
          cmd('cd ~/labs/passwords'), cmd('cat hashes.txt'),
          p('Each line is a name and an MD5 hash. A hash cannot be turned back into the password. But you can hash a guess and see if it comes out the same.'),
          cmd('echo -n letmein | md5sum'),
          p('Compare that hash with the list. You have just cracked a password by hand.'),
          note('Only with permission', 'Testing the passwords of a system you are not responsible for is a crime in most countries. These four accounts are made up.'),
        ],
        hint: 'echo -n leaves out the line break, which would change the hash.',
        check: didRun('You compared a guess with the list.', 'Run echo -n letmein | md5sum and look for the result in hashes.txt.', 'md5sum'),
      },
      {
        title: 'Try a whole list',
        testCase: 'Weak passwords cracked',
        blocks: [
          p('John the Ripper does the same with every word of a list. Real lists have millions of words; this one has twenty.'),
          cmd('john --wordlist=/usr/share/wordlists/common.txt hashes.txt'), cmd('john --show hashes.txt'),
        ],
        hint: 'Run john in ~/labs/passwords, or give the full path of hashes.txt.',
        check: (m) => {
          const n = (contentOf(m, `${m.home}/.john/john.pot`) ?? '').split('\n').filter(Boolean).length
          return n >= 3 ? pass(`${n} of 4 passwords fell to a list of twenty words.`) : fail('Not cracked yet. Run john with the word list on hashes.txt.')
        },
      },
      {
        title: 'Who survived?',
        testCase: 'Found the strong password',
        blocks: [p('One person’s password was not found. Write that name into answer.txt:'), cmd('echo carla > ~/labs/passwords/answer.txt'), p('Her password is long and is not in any list. Length beats clever spelling.')],
        hint: 'john --show lists the cracked ones. hashes.txt has four names.',
        check: answer(`${LABS}/passwords/answer.txt`, 'carla', 'Carla used a long password that is on no list.', 'That password was cracked. Look for the name that john --show leaves out.'),
      },
    ],
    recap: ['Hashes are attacked by guessing, not by reversing.', 'Common words fall in seconds, with or without a year behind them.', 'Systems should store passwords with slow, salted hashes such as Argon2 or bcrypt, never MD5.'],
  },

  'pentest-suid': {
    title: 'Find a way to become root',
    track: 'pentest',
    summary: 'You have a normal account. Search this machine for a program that would give you more, then close the hole.',
    steps: [
      {
        title: 'Know who you are',
        blocks: [cmd('id'), cmd('cat /etc/passwd'), p('The third field in /etc/passwd is the user number. Number 0 is root. Accounts with /bin/bash at the end can log in.')],
        hint: 'id shows your own user number and groups.',
        check: didRun('You know your own account.', 'Run id first.', 'id'),
      },
      {
        title: 'Search for SUID programs',
        testCase: 'Found the odd program',
        blocks: [
          p('A program with the SUID bit runs as its owner, whoever starts it. passwd needs that. Anything unusual with SUID and owner root is a possible way in.'),
          cmd('find / -perm -4000 2> /dev/null'),
          p('Two of the results are normal on every Linux. Look at the third, and write its full path into ~/project/answer.txt:'),
          cmd(`strings ${SUID_TOOL}`), cmd(`echo ${SUID_TOOL} > ~/project/answer.txt`),
        ],
        hint: 'Normal programs live in /usr/bin. One result does not.',
        check: answer('/home/student/project/answer.txt', SUID_TOOL, 'That program runs any command you give it, as root.', 'That one belongs there. Look for a program outside /usr/bin, and write its full path.'),
      },
      {
        title: 'Close the hole',
        testCase: 'SUID bit removed',
        blocks: [p('A finding is only useful with a fix. Take the SUID bit away, and check:'), cmd(`sudo chmod u-s ${SUID_TOOL}`), cmd(`ls -l ${SUID_TOOL}`)],
        hint: 'In ls -l, the s in the owner’s part becomes an x.',
        check: (m) => (m.entry(SUID_TOOL)?.mode & 0o4000 ? fail('The program still has the SUID bit.') : pass('It now runs with the rights of whoever starts it.')),
      },
    ],
    recap: ['find / -perm -4000 lists SUID programs.', 'Compare the list with what is normal.', 'Report the fix together with the finding.'],
  },

  'web-recon': {
    title: 'See what a website gives away',
    track: 'web',
    summary: 'Look at a practice web server the way a tester does first: read what it tells everyone.',
    steps: [
      {
        title: 'Read the headers',
        testCase: 'Response headers read',
        blocks: [
          cmd('curl -I http://files.lab/'),
          p('The answer names the server software and its version. That tells an attacker which known weaknesses to try. The cookie also lacks the HttpOnly and Secure settings.'),
        ],
        hint: 'The option is a capital i.',
        check: didRun('You read the response headers.', 'Run curl -I http://files.lab/.', 'curl', '-I'),
      },
      {
        title: 'Follow the hints',
        testCase: 'Found the exposed password',
        blocks: [
          p('robots.txt asks search engines to stay away from some folders. It hides nothing: it is a public list of places the owner would rather not show.'),
          cmd('curl http://files.lab/robots.txt'), cmd('curl http://files.lab/old-backup/'), cmd('curl http://files.lab/old-backup/config.bak'),
          p('Write the database password into ~/project/answer.txt:'), cmd('echo Mango-Tricycle-19 > ~/project/answer.txt'),
          note('What to report', 'Remove the backup from the web server, change the password, and find out who else has downloaded the file.'),
        ],
        hint: 'The password is the text after db_password= .',
        check: answer('/home/student/project/answer.txt', 'Mango-Tricycle-19', 'Anyone on the internet could have read that password.', 'That is not the password in config.bak.'),
      },
    ],
    recap: ['Headers and comments give away versions and habits.', 'robots.txt is public.', 'Backups do not belong in a web folder.'],
  },

  'dns-email': {
    title: 'Tell a real mail domain from a fake one',
    track: 'social',
    summary: 'A message claims to come from the school. DNS records show which servers may send its mail, and what a lookalike domain is missing.',
    steps: [
      {
        title: 'Ask who may send mail',
        testCase: 'SPF record read',
        blocks: [
          cmd('dig school.example MX'), cmd('dig school.example TXT'),
          p('The TXT record starting with v=spf1 is SPF: the list of servers that may send mail for this domain. -all at the end means “reject everyone else”.'),
          cmd('dig _dmarc.school.example TXT'),
          p('DMARC tells other mail servers what to do with mail that fails the checks. p=reject is the strict setting.'),
        ],
        hint: 'dig needs a name and a record type.',
        check: didRun('You read the domain’s mail policy.', 'Run dig school.example TXT.', 'dig', 'school.example', 'TXT'),
      },
      {
        title: 'Check the lookalike',
        testCase: 'Fake domain found',
        blocks: [
          p('The suspicious message came from principal@schoo1.example. Read that name again, letter by letter. Then look it up:'),
          cmd('dig schoo1.example TXT'),
          p('+all allows any server in the world to send. Write the fake domain into ~/project/answer.txt:'), cmd('echo schoo1.example > ~/project/answer.txt'),
        ],
        hint: 'One letter was replaced by a digit.',
        check: answer('/home/student/project/answer.txt', 'schoo1.example', 'Right: the l was replaced by the digit 1.', 'That is not the fake domain. Copy the part after the @ of the suspicious address.'),
      },
    ],
    recap: ['SPF lists the servers that may send for a domain.', 'DMARC says what happens to mail that fails.', 'A lookalike domain can pass its own checks, so read the name.'],
  },

  'soc-bruteforce': {
    title: 'Investigate a password attack',
    track: 'soc',
    summary: 'Someone guessed passwords on this machine all afternoon. Find out where they came from, and whether they got in.',
    steps: [
      {
        title: 'Open the log',
        testCase: 'Login log read',
        blocks: [
          p('Linux writes every login attempt to /var/log/auth.log. Only administrators may read it.'),
          cmd('sudo tail /var/log/auth.log'), cmd('sudo grep -c "Failed password" /var/log/auth.log'),
          p('Fifty failed logins on one day is a lot for a small machine.'),
        ],
        hint: 'grep -c counts lines instead of printing them.',
        check: (m) => (m.ran().some((w) => w[0] === 'sudo' && w.includes('/var/log/auth.log')) ? pass('You can read the log.') : fail('Read /var/log/auth.log with sudo.')),
      },
      {
        title: 'Find the source',
        testCase: 'Attacker’s address found',
        blocks: [
          p('Count the failures per address. sed keeps what comes after the word “from”, awk prints the first part of that (the address), and sort and uniq do the counting:'),
          cmd('sudo grep "Failed password" /var/log/auth.log | sed "s/.*from //" | awk \'{print $1}\' | sort | uniq -c'),
          p('One address stands out. The other one is Maria mistyping her password twice. Write the attacker’s address into the case file:'),
          cmd(`echo ${ATTACKER} > ~/labs/soc/attacker.txt`),
        ],
        hint: 'Take the address with the highest number in front.',
        check: answer(`${LABS}/soc/attacker.txt`, ATTACKER, `${ATTACKER} made 48 of the 50 failed attempts.`, 'That is not the address with the most failures.'),
      },
      {
        title: 'Did they get in?',
        testCase: 'Compromised account found',
        blocks: [
          p('Failed attempts are noise. A success from the same address is an incident.'),
          cmd(`sudo grep Accepted /var/log/auth.log | grep ${ATTACKER}`),
          p('Write the name of the account they used into the case file:'), cmd('echo backup > ~/labs/soc/account.txt'),
        ],
        hint: 'The line says “Accepted password for NAME”.',
        check: answer(`${LABS}/soc/account.txt`, 'backup', 'The backup account was taken over at 14:14.', 'That account did not log in from the attacker’s address.'),
      },
      {
        title: 'Block them',
        testCase: 'Attacker blocked',
        blocks: [
          p('Stop the bleeding first, then clean up: block the address, change the password of the backup account, and check what it did.'),
          cmd(`sudo ufw deny from ${ATTACKER}`), cmd('sudo ufw enable'),
          note('Next time', 'Keys instead of passwords would have made this attack useless. PasswordAuthentication no in /etc/ssh/sshd_config turns password logins off.'),
        ],
        hint: 'The rule needs the word from, and the firewall must be on.',
        check: ({ firewall: f }) => {
          const blocked = f.rules.some((r) => r.from === ATTACKER && r.action !== 'allow')
          if (!blocked) return fail(`There is no rule that blocks ${ATTACKER} yet.`)
          return f.enabled ? pass('The address is blocked.') : fail('The rule exists, but the firewall is off. Run sudo ufw enable.')
        },
      },
    ],
    recap: ['Count failures per address to see an attack.', 'Always look for a success after the failures.', 'Contain first, then investigate and repair.'],
  },

  'forensics-evidence': {
    title: 'Examine two suspicious files',
    track: 'forensics',
    summary: 'A photo and an invoice were copied from a laptop. Neither is what its name says.',
    steps: [
      {
        title: 'Fingerprint the evidence',
        testCase: 'Hashes recorded',
        blocks: [
          p('Before you open anything, record a hash of each file. Later you can prove that the evidence was not changed.'),
          cmd('cd ~/labs/evidence'), cmd('sha256sum holiday.jpg invoice.pdf > hashes.txt'), cmd('cat hashes.txt'),
        ],
        hint: 'Send the output of sha256sum to hashes.txt with >.',
        check: (m) => {
          const saved = contentOf(m, `${LABS}/evidence/hashes.txt`) ?? ''
          const all = ['holiday.jpg', 'invoice.pdf'].every((f) => saved.includes(sha256(contentOf(m, `${LABS}/evidence/${f}`) ?? '')))
          return all ? pass('Both hashes are on record.') : fail('~/labs/evidence/hashes.txt does not hold the hashes of both files.')
        },
      },
      {
        title: 'Check what the files are',
        testCase: 'Disguised program found',
        blocks: [
          p('A file name is only a label. The file command looks at the first bytes instead.'),
          cmd('file *'), cmd('strings invoice.pdf'),
          p('One of them is a Linux program, not a document. Write its name into program.txt:'), cmd('echo invoice.pdf > program.txt'),
        ],
        hint: 'ELF is the format of Linux programs.',
        check: answer(`${LABS}/evidence/program.txt`, 'invoice.pdf', 'The “invoice” is a program that records keystrokes.', 'That file is what it claims to be. Look for ELF in the output of file.'),
      },
      {
        title: 'Read the hidden message',
        testCase: 'Message decoded',
        blocks: [
          p('The photo is a real JPEG, but it carries extra text. strings prints the readable parts:'),
          cmd('strings holiday.jpg'),
          p('Letters and digits ending in = are often base64, a way to write data as text. It is not encryption, so anyone can undo it:'),
          cmd('grep note= holiday.jpg | sed "s/note=//" | base64 -d > message.txt'), cmd('cat message.txt'),
        ],
        hint: 'Copy the text after note= and run: echo TEXT | base64 -d > message.txt',
        check: (m) => ((contentOf(m, `${LABS}/evidence/message.txt`) ?? '').includes('4471') ? pass('The message gives a place and a door code.') : fail('message.txt does not hold the decoded message yet.')),
      },
    ],
    recap: ['Hash evidence before you touch it.', 'Trust the content of a file, not its name.', 'Base64 is a way of writing, not a way of hiding.'],
  },

  'malware-process': {
    title: 'Hunt down a crypto miner',
    track: 'malware',
    summary: 'This machine is slow. Find the program that causes it, stop it, and make sure it does not come back.',
    steps: [
      {
        title: 'Find what is busy',
        testCase: 'Suspicious process found',
        blocks: [
          cmd('ps aux'),
          p('One program uses almost all of the processor. It also runs from a hidden folder in /tmp, has a name that imitates a part of Linux, and connects to an outside address. Write its PID (the second column) into ~/project/answer.txt:'),
          cmd('echo 2391 > ~/project/answer.txt'),
        ],
        hint: 'Look at the %CPU column.',
        check: answer('/home/student/project/answer.txt', '2391', 'Process 2391 is mining cryptocurrency for someone else.', 'That is a normal process. Look for the highest %CPU.'),
      },
      {
        title: 'See how it starts',
        testCase: 'Persistence removed',
        blocks: [
          p('If you only stop it, it will be back in five minutes. Malware arranges to be started again. On Linux, look at the scheduled jobs first:'),
          cmd('ls /etc/cron.d'), cmd(`cat ${MINER_CRON}`), p('Remove the job:'), cmd(`sudo rm ${MINER_CRON}`),
        ],
        hint: 'The file belongs to root, so rm needs sudo.',
        check: (m) => (m.entry(MINER_CRON) ? fail(`${MINER_CRON} still starts the miner every five minutes.`) : pass('Nothing starts the miner any more.')),
      },
      {
        title: 'Stop it and delete it',
        testCase: 'Miner stopped and deleted',
        blocks: [
          p('In a real case you would keep a copy and its hash for the investigation first. Then:'),
          cmd(`sha256sum ${MINER} > ~/project/miner.sha256`), cmd('kill 2391'), cmd(`rm ${MINER}`), cmd('uptime'),
        ],
        hint: 'kill needs the PID, rm needs the full path from ps.',
        check: (m) => {
          if (m.processes.some((x) => x.cmd.startsWith(MINER))) return fail('The process is still running.')
          return m.entry(MINER) ? fail(`The program file ${MINER} is still there.`) : pass('The miner is stopped and gone.')
        },
      },
    ],
    recap: ['High use, a hidden path and an imitated name are warning signs.', 'Remove what restarts malware before you stop it.', 'Keep a hash of the sample.'],
  },

  'cloud-policy': {
    title: 'Tighten a cloud policy',
    track: 'cloud',
    summary: 'A backup program was given the right to do everything in a cloud account. Give it only what it needs.',
    steps: [
      {
        title: 'Read the policy',
        blocks: [
          cmd('cd ~/labs/cloud'), cmd('cat policy.json'),
          p('Action is what may be done, and Resource is what it may be done to. A star means everything: every service, every server, every file, including deleting them.'),
        ],
        hint: 'cat prints the file.',
        check: didRun('You have read the policy.', 'Print policy.json first.', 'cat', 'policy.json'),
      },
      {
        title: 'Apply least privilege',
        testCase: 'Policy allows only the backup',
        blocks: [
          p('The program only needs to put files into one storage bucket called school-backups. Open the file in nano:'),
          cmd('nano policy.json'),
          options(['Action', '"s3:PutObject"'], ['Resource', '"arn:aws:s3:::school-backups/*"']),
          p('Change both values, save with Ctrl+O and leave with Ctrl+X.'),
          note('The star at the end is fine', 'school-backups/* means every file inside that one bucket. It is the star on its own that is dangerous.'),
        ],
        hint: 'Keep the quotation marks and the comma after Action.',
        check: (m) => {
          let policy
          try {
            policy = JSON.parse(contentOf(m, `${LABS}/cloud/policy.json`) ?? '')
          } catch {
            return fail('policy.json is not valid JSON any more. Check the quotation marks and commas.')
          }
          const [s] = [policy.Statement].flat()
          const [actions, resources] = [s?.Action, s?.Resource].map((v) => [v].flat())
          if (actions.some((a) => a !== 's3:PutObject')) return fail('Action should be only s3:PutObject.')
          if (resources.some((r) => r !== 'arn:aws:s3:::school-backups/*')) return fail('Resource should be only arn:aws:s3:::school-backups/*.')
          return pass('If this program is ever hacked, the attacker can add backups and nothing else.')
        },
      },
    ],
    recap: ['Start with nothing and add what is needed.', 'Limit both the action and the resource.', 'A lone * is almost always wrong.'],
  },
})

export const hasLabGuide = (id) => Object.hasOwn(LAB_GUIDES, id)
