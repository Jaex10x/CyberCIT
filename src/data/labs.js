// Hands-on labs that run on the simulated machine (lib/vm/machine.js), by
// activity id. Labs without an entry here show the "not built yet" page.
//
// A step's `blocks` are { type: 'p' | 'command' | 'output' | 'list' | 'note' }.
// `check(machine)` → { pass, message } looks at what the student really did.
// Steps with a `testCase` count towards the lab's points.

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
            text: 'The terminal next to these steps is a practice Linux computer. Click it, type this command, and press Enter:',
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

export const hasLabGuide = (id) => Object.hasOwn(LAB_GUIDES, id)
