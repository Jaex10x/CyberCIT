// Reading notes for lessons, keyed by activity id (`${unitId}-lesson-${n}`,
// see homepage/progress.js). A lesson without notes here still shows the
// "coming soon" placeholder.
//
// A section with `part` starts a new part of the lesson, shown as a divider.
// A lesson has a one-line `summary`, a `source` credit (`covers` says which
// part of the lesson it is for) and its `sections`.
// Each section is a list of blocks. Block types, rendered by LessonPage.jsx:
//   p              { text }
//   list           { items: [text] }
//   layerStack     { layers: [{ n, name, summary }] }        top layer first
//   encapsulation  { rows: [{ layer, pdu, parts: [text] }] } parts: header names, or 'Data'
//   layerCards     { layers: [{ n, name, pdu, does, devices, protocols }] }
//   table          { caption, head: [text], rows: [[text]], mono? }  mono: true, or column indexes
//   callout        { title, text }
//   ipBits         { address, prefix, caption }               bits coloured network / host
//   worked         { title, given, steps: [text], answer: [[label, value]] }
//   practice       { items: [{ q, a }] }                       answers hidden until opened

export const LESSON_NOTES = {
  'networking-lesson-1': {
    summary:
      'The seven layers of the OSI model and how they map onto TCP/IP, then IPv4 addresses: binary, subnet masks, CIDR, and how to calculate any subnet by hand.',
    source: {
      covers: 'The OSI model sections are',
      label: 'sprytnyk/the-osi-model',
      href: 'https://github.com/sprytnyk/the-osi-model#osi-model-layers',
      license: 'MIT',
    },
    sections: [
      {
        id: 'what-is-osi',
        part: 'The OSI and TCP/IP models',
        title: 'What is the OSI model?',
        blocks: [
          {
            type: 'p',
            text: 'The Open Systems Interconnection (OSI) model is a conceptual model published by the International Organization for Standardization (ISO). It splits network communication into seven layers stacked on top of each other, so that systems built by different vendors can talk to each other through standard protocols.',
          },
          {
            type: 'p',
            text: 'Think of it as a shared language for networking. Real networks run on the simpler TCP/IP model, but engineers still describe problems and devices by OSI layer: a "Layer 2 switch", a "Layer 7 firewall".',
          },
          {
            type: 'callout',
            title: 'Why it matters for troubleshooting',
            text: 'When something breaks, you work out which layer the fault is on. If one laptop cannot reach the internet, start low: is the cable or Wi-Fi up (L1–L2), does it have an IP address (L3)? If a website is down for thousands of users, the problem is more likely on the server side, at the upper layers.',
          },
        ],
      },
      {
        id: 'layers',
        title: 'Brief look at the layers',
        blocks: [
          {
            type: 'layerStack',
            layers: [
              {
                n: 7,
                name: 'Application',
                summary:
                  'Human-computer interaction layer, where applications access network services.',
              },
              {
                n: 6,
                name: 'Presentation',
                summary:
                  'Puts data in a usable format. This is where encryption and compression happen.',
              },
              {
                n: 5,
                name: 'Session',
                summary: 'Opens, maintains and closes the connection (session) between two devices.',
              },
              {
                n: 4,
                name: 'Transport',
                summary: 'Delivers data end to end using transport protocols such as TCP and UDP.',
              },
              {
                n: 3,
                name: 'Network',
                summary: 'Decides which physical path the data takes across networks.',
              },
              { n: 2, name: 'Data link', summary: 'Defines the format of data on the local network.' },
              { n: 1, name: 'Physical', summary: 'Sends the raw bit stream over the physical medium.' },
            ],
          },
          {
            type: 'p',
            text: 'Layers 7–5 are the upper, or host, layers: they deal mostly with applications and software. Layers 4–1 are the lower, or media, layers: they deal mostly with moving data across hardware.',
          },
        ],
      },
      {
        id: 'encapsulation',
        title: 'Encapsulation and decapsulation',
        blocks: [
          {
            type: 'p',
            text: 'When you send data, it travels down the stack from Layer 7 to Layer 1. Each layer wraps the data from the layer above with its own header. This is encapsulation. The receiver does the reverse: it strips one header at each layer on the way back up, from Layer 1 to Layer 7. This is decapsulation.',
          },
          {
            type: 'encapsulation',
            rows: [
              { layer: 'L7–L5', pdu: 'Data', parts: ['Data'] },
              { layer: 'L4', pdu: 'Segment', parts: ['TCP/UDP', 'Data'] },
              { layer: 'L3', pdu: 'Packet', parts: ['IP', 'TCP/UDP', 'Data'] },
              { layer: 'L2', pdu: 'Frame', parts: ['Frame', 'IP', 'TCP/UDP', 'Data', 'FCS'] },
              { layer: 'L1', pdu: 'Bits', parts: ['0110 1001 0111 0010 1100 …'] },
            ],
          },
          {
            type: 'p',
            text: 'The name of the data changes at each step. This is its protocol data unit (PDU): data at the upper layers, a segment at L4, a packet at L3, a frame at L2 and bits at L1.',
          },
          {
            type: 'callout',
            title: 'Example: sending an email',
            text: 'Your mail client hands the message to SMTP (L7). It is encoded and may be encrypted (L6), a session to the mail server is opened (L5), the message is split into TCP segments (L4), each segment gets source and destination IP addresses (L3), each packet is framed with MAC addresses for the next hop (L2), and finally it leaves the network card as electrical, light or radio signals (L1).',
          },
        ],
      },
      {
        id: 'each-layer',
        title: 'Each layer in detail',
        blocks: [
          {
            type: 'layerCards',
            layers: [
              {
                n: 7,
                name: 'Application',
                pdu: 'Data',
                does: [
                  'The only layer that works directly with user data.',
                  'Provides the protocols that software such as web browsers and email clients relies on. The browser itself is not part of the layer.',
                ],
                devices: ['Layer 7 (application) firewall'],
                protocols: ['HTTP', 'HTTPS', 'DNS', 'DHCP', 'FTP', 'SSH', 'SMTP', 'POP3', 'IMAP', 'SNMP', 'NTP'],
              },
              {
                n: 6,
                name: 'Presentation',
                pdu: 'Data',
                does: [
                  'Translation: converts between encodings, for example ASCII, UTF-8 and EBCDIC.',
                  'Encryption: encrypts data on the sender and decrypts it on the receiver, usually with TLS.',
                  'Compression: shrinks data before it is sent. Lossless compression keeps every bit; lossy compression drops some detail to save space.',
                ],
                devices: ['Layer 7 (application) firewall'],
                protocols: ['TLS/SSL', 'ASCII', 'UTF-8', 'JPEG', 'MPEG'],
              },
              {
                n: 5,
                name: 'Session',
                pdu: 'Data',
                does: [
                  'Opens a session between two devices, keeps it open long enough to transfer all the data, then closes it to free resources.',
                  'Adds checkpoints. If a 100 MB transfer with a checkpoint every 5 MB fails at 52 MB, it resumes from 50 MB instead of starting over.',
                  'Handles authentication and authorisation for the session.',
                ],
                devices: ['Layer 7 (application) firewall'],
                protocols: ['NetBIOS', 'RPC', 'SOCKS'],
              },
              {
                n: 4,
                name: 'Transport',
                pdu: 'Segment (TCP) or datagram (UDP)',
                does: [
                  'End-to-end delivery between two devices, using port numbers to reach the right application.',
                  'Segmentation: breaks data into segments on the sender and reassembles them on the receiver.',
                  'Flow control: stops a fast sender from overwhelming a slow receiver.',
                  'Error control: checks that data arrived whole using checksums, and asks for it again (ARQ) if it did not.',
                  'TCP is connection-oriented: slower, but it confirms delivery (web pages, file transfer). UDP is connectionless: faster, with no delivery check (games, voice, video streaming).',
                ],
                devices: ['Layer 4 firewall'],
                protocols: ['TCP', 'UDP'],
              },
              {
                n: 3,
                name: 'Network',
                pdu: 'Packet',
                does: [
                  'Moves data between different networks. Two devices on the same network do not need it.',
                  'Logical addressing: gives every device an IP address (IPv4 or IPv6) and subnet mask.',
                  'Routing and path determination: finds the best path for each packet, using routing protocols such as OSPF, EIGRP and BGP.',
                ],
                devices: ['Router', 'Multilayer (Layer 3) switch'],
                protocols: ['IPv4', 'IPv6', 'ICMP', 'IPsec', 'OSPF', 'EIGRP', 'BGP'],
              },
              {
                n: 2,
                name: 'Data link',
                pdu: 'Frame',
                does: [
                  'Moves data between two devices on the same network, by wrapping packets into frames.',
                  'Physical addressing: uses the MAC address burned into each network card.',
                  'Media access control: decides how and when data is placed on, and read from, the medium.',
                  'Error detection: a frame check sequence (FCS) at the end of each frame catches corrupted frames.',
                ],
                devices: ['Switch', 'Bridge', 'Network interface card (NIC)', 'Wireless access point'],
                protocols: ['Ethernet (802.3)', 'Wi-Fi (802.11)', 'ARP', 'PPP', 'HDLC', 'CDP', 'LLDP'],
              },
              {
                n: 1,
                name: 'Physical',
                pdu: 'Bits',
                does: [
                  'The physical equipment that carries data: cables, connectors, radio and signals.',
                  'Converts data into a stream of 1s and 0s. Both ends must agree on a signalling convention so they can tell a 1 from a 0.',
                ],
                devices: ['Cables', 'Hub', 'Repeater', 'Transceiver'],
                protocols: ['Electrical signal (copper)', 'Light (fibre optic)', 'Radio (wireless)'],
              },
            ],
          },
        ],
      },
      {
        id: 'osi-vs-tcpip',
        title: 'OSI vs TCP/IP',
        blocks: [
          {
            type: 'p',
            text: 'The TCP/IP model is the one the internet actually runs on. It has four layers: it folds the top three OSI layers into a single Application layer, and the bottom two into Network Access.',
          },
          {
            type: 'table',
            caption: 'How the seven OSI layers map onto the four TCP/IP layers',
            head: ['OSI layer', 'TCP/IP layer', 'PDU'],
            rows: [
              ['7 · Application', '4 · Application', 'Data'],
              ['6 · Presentation', '4 · Application', 'Data'],
              ['5 · Session', '4 · Application', 'Data'],
              ['4 · Transport', '3 · Transport', 'Segment'],
              ['3 · Network', '2 · Internet', 'Packet'],
              ['2 · Data link', '1 · Network access', 'Frame'],
              ['1 · Physical', '1 · Network access', 'Bits'],
            ],
          },
        ],
      },
      {
        id: 'remember',
        title: 'Remember the order',
        blocks: [
          {
            type: 'callout',
            title: 'Mnemonics',
            text: 'Top down, L7 to L1: “All People Seem To Need Data Processing.” Bottom up, L1 to L7: “Please Do Not Throw Sausage Pizza Away.”',
          },
        ],
      },
      {
        id: 'ipv4-structure',
        part: 'IPv4 addressing',
        title: 'IPv4 address structure',
        blocks: [
          {
            type: 'p',
            text: 'An IPv4 address is the Layer 3 (network layer) address of a device. It is a 32-bit number, written as four 8-bit groups called octets, separated by dots: dotted-decimal notation. Because each octet has 8 bits, its value runs from 0 (00000000) to 255 (11111111). There are 2³² addresses in total, about 4.3 billion.',
          },
          {
            type: 'ipBits',
            address: '192.168.10.77',
            prefix: 26,
            caption: '192.168.10.77/26: the first 26 bits are the network, the last 6 are the host.',
          },
          {
            type: 'p',
            text: 'To convert an octet to binary, use the place values of its 8 bits: 128, 64, 32, 16, 8, 4, 2, 1. Start at 128 and, for each value, write 1 if it fits in what is left of the number (then subtract it), or 0 if it does not.',
          },
          {
            type: 'table',
            caption: 'Converting octets to binary with bit place values',
            head: ['Decimal', '128', '64', '32', '16', '8', '4', '2', '1', 'Sum'],
            mono: true,
            rows: [
              ['192', '1', '1', '0', '0', '0', '0', '0', '0', '128 + 64'],
              ['168', '1', '0', '1', '0', '1', '0', '0', '0', '128 + 32 + 8'],
              ['10', '0', '0', '0', '0', '1', '0', '1', '0', '8 + 2'],
              ['77', '0', '1', '0', '0', '1', '1', '0', '1', '64 + 8 + 4 + 1'],
            ],
          },
          {
            type: 'p',
            text: 'Every address has two parts. The network portion (the leftmost bits) identifies which network the device is on, and is the same for every device on that network. The host portion (the remaining bits) identifies the device itself, and must be unique within the network. Routers only look at the network portion to decide where to forward a packet.',
          },
        ],
      },
      {
        id: 'masks-cidr',
        title: 'Subnet masks and CIDR notation',
        blocks: [
          {
            type: 'p',
            text: 'A subnet mask tells a device where the network portion ends. It is also 32 bits: a run of 1s for the network bits, followed by 0s for the host bits. 255.255.255.0 is 24 ones then 8 zeros, so the first three octets are the network and the last octet is the host.',
          },
          {
            type: 'p',
            text: 'CIDR (Classless Inter-Domain Routing) notation writes the same thing as a slash and the number of network bits: 192.168.1.0/24 means a mask of 255.255.255.0. The number after the slash is the prefix length. A bigger prefix means more network bits, fewer host bits, and a smaller network.',
          },
          {
            type: 'list',
            items: [
              'Total addresses in a subnet = 2^(32 − prefix).',
              'Usable host addresses = 2^(32 − prefix) − 2. The first address is the network ID and the last is the broadcast address, so neither can be given to a host.',
              'Borrowing n host bits to split a network creates 2ⁿ subnets. A /24 split into /26 networks borrows 2 bits: 2² = 4 subnets of 62 hosts each.',
            ],
          },
          {
            type: 'table',
            caption: 'Common prefix lengths',
            head: ['Prefix', 'Subnet mask', 'Total addresses', 'Usable hosts'],
            mono: true,
            rows: [
              ['/8', '255.0.0.0', '16,777,216', '16,777,214'],
              ['/16', '255.255.0.0', '65,536', '65,534'],
              ['/20', '255.255.240.0', '4,096', '4,094'],
              ['/23', '255.255.254.0', '512', '510'],
              ['/24', '255.255.255.0', '256', '254'],
              ['/25', '255.255.255.128', '128', '126'],
              ['/26', '255.255.255.192', '64', '62'],
              ['/27', '255.255.255.224', '32', '30'],
              ['/28', '255.255.255.240', '16', '14'],
              ['/29', '255.255.255.248', '8', '6'],
              ['/30', '255.255.255.252', '4', '2'],
              ['/31', '255.255.255.254', '2', '2 (point-to-point links only)'],
              ['/32', '255.255.255.255', '1', '1 (a single host)'],
            ],
          },
          {
            type: 'callout',
            title: 'Mask octet values to memorise',
            text: 'A mask octet can only be 0, 128, 192, 224, 240, 248, 252, 254 or 255: each one adds the next bit (128, then +64, +32, +16, +8, +4, +2, +1). If you see a mask like 255.255.255.200, it is invalid.',
          },
        ],
      },
      {
        id: 'calculating',
        title: 'Calculating a subnet',
        blocks: [
          {
            type: 'p',
            text: 'Given any address and prefix, you can work out its network ID, broadcast address, usable range and host count. The quickest way by hand is the block size (or "magic number") method.',
          },
          {
            type: 'list',
            items: [
              'Find the interesting octet: the octet where the mask is neither 255 nor 0.',
              'Block size = 256 − the mask value in that octet. Subnets start at every multiple of the block size: 0, block, 2 × block, …',
              'Network ID: the multiple of the block size at or just below the address’s value in that octet. Octets after it become 0.',
              'Broadcast address: the next subnet’s start minus 1. Octets after it become 255.',
              'Usable range: network ID + 1 up to broadcast − 1.',
            ],
          },
          {
            type: 'worked',
            title: 'Worked example 1: the 4th octet',
            given: '192.168.10.77/26',
            steps: [
              '/26 = 255.255.255.192, so the interesting octet is the 4th (mask value 192).',
              'Block size = 256 − 192 = 64. Subnets start at .0, .64, .128 and .192.',
              '77 sits between 64 and 127, so the network ID is 192.168.10.64.',
              'The next subnet starts at .128, so the broadcast is 192.168.10.127.',
              'Hosts = 2^(32 − 26) − 2 = 2⁶ − 2 = 62.',
            ],
            answer: [
              ['Subnet mask', '255.255.255.192'],
              ['Network ID', '192.168.10.64'],
              ['Broadcast', '192.168.10.127'],
              ['Usable range', '192.168.10.65 – 192.168.10.126'],
              ['Usable hosts', '62'],
            ],
          },
          {
            type: 'p',
            text: 'You can check the network ID in binary with a bitwise AND: every bit of the address is kept where the mask has a 1, and set to 0 where it has a 0. 77 is 01001101 and 192 is 11000000, so 77 AND 192 = 01000000 = 64.',
          },
          {
            type: 'worked',
            title: 'Worked example 2: the 3rd octet',
            given: '172.16.45.200/20',
            steps: [
              '/20 = 255.255.240.0, so the interesting octet is the 3rd (mask value 240).',
              'Block size = 256 − 240 = 16. Subnets start at 172.16.0.0, 172.16.16.0, 172.16.32.0, 172.16.48.0, …',
              '45 sits between 32 and 47, so the network ID is 172.16.32.0. The 4th octet becomes 0.',
              'The next subnet starts at 172.16.48.0, so the broadcast is 172.16.47.255. The 4th octet becomes 255.',
              'Hosts = 2^(32 − 20) − 2 = 2¹² − 2 = 4,094.',
            ],
            answer: [
              ['Subnet mask', '255.255.240.0'],
              ['Network ID', '172.16.32.0'],
              ['Broadcast', '172.16.47.255'],
              ['Usable range', '172.16.32.1 – 172.16.47.254'],
              ['Usable hosts', '4,094'],
            ],
          },
        ],
      },
      {
        id: 'address-types',
        title: 'Classes, private and special addresses',
        blocks: [
          {
            type: 'p',
            text: 'Before CIDR arrived in 1993, the first octet fixed the size of a network. This classful system is obsolete, since CIDR lets a network use any prefix length, but the class names still show up in exams and older documentation.',
          },
          {
            type: 'table',
            caption: 'Classful addressing (historic)',
            head: ['Class', 'First octet', 'Default mask', 'Used for'],
            rows: [
              ['A', '1 – 126', '255.0.0.0 (/8)', 'Very large networks'],
              ['B', '128 – 191', '255.255.0.0 (/16)', 'Medium networks'],
              ['C', '192 – 223', '255.255.255.0 (/24)', 'Small networks'],
              ['D', '224 – 239', 'None', 'Multicast'],
              ['E', '240 – 255', 'None', 'Experimental, reserved'],
            ],
          },
          {
            type: 'p',
            text: 'Private addresses (RFC 1918) are free for anyone to use inside their own network, and are never routed on the public internet. A router doing NAT (network address translation) swaps them for a public address on the way out, which is how a whole home or office shares one public IP.',
          },
          {
            type: 'table',
            caption: 'Private and special-purpose IPv4 ranges',
            head: ['Block', 'Range', 'Purpose'],
            mono: [0, 1],
            rows: [
              ['10.0.0.0/8', '10.0.0.0 – 10.255.255.255', 'Private (RFC 1918)'],
              ['172.16.0.0/12', '172.16.0.0 – 172.31.255.255', 'Private (RFC 1918)'],
              ['192.168.0.0/16', '192.168.0.0 – 192.168.255.255', 'Private (RFC 1918)'],
              ['127.0.0.0/8', '127.0.0.0 – 127.255.255.255', 'Loopback: 127.0.0.1 is “this machine” (localhost)'],
              ['169.254.0.0/16', '169.254.0.0 – 169.254.255.255', 'Link-local (APIPA): self-assigned when DHCP fails'],
              ['100.64.0.0/10', '100.64.0.0 – 100.127.255.255', 'Carrier-grade NAT, used inside ISPs'],
              ['224.0.0.0/4', '224.0.0.0 – 239.255.255.255', 'Multicast'],
              ['0.0.0.0/8', '0.0.0.0 – 0.255.255.255', '“This network”; 0.0.0.0/0 is the default route'],
              ['255.255.255.255/32', '255.255.255.255', 'Limited broadcast to the local network'],
            ],
          },
          {
            type: 'callout',
            title: 'Why this matters in security',
            text: 'Firewall ACLs, scan scopes and SIEM queries are all written as CIDR ranges, so a wrong prefix can expose or block a whole network. A packet arriving from the internet with a private, loopback or link-local source address is spoofed and should be dropped at the edge. And a workstation showing a 169.254.x.x address has failed to reach a DHCP server: check the cable, Wi-Fi or the DHCP service before anything else.',
          },
        ],
      },
      {
        id: 'check-ipv4',
        title: 'Check yourself',
        blocks: [
          {
            type: 'practice',
            items: [
              {
                q: 'Convert 11000000.10101000.00000001.00001010 to dotted decimal.',
                a: '192.168.1.10',
              },
              {
                q: 'How many usable hosts does a /23 network have?',
                a: '2^(32 − 23) − 2 = 2⁹ − 2 = 510.',
              },
              {
                q: 'Find the network ID, broadcast address and usable range of 10.4.19.200/28.',
                a: '/28 = 255.255.255.240, block size 16. 200 falls in 192–207. Network 10.4.19.192, broadcast 10.4.19.207, usable 10.4.19.193 – 10.4.19.206 (14 hosts).',
              },
              {
                q: 'Find the network ID, broadcast address and usable range of 172.19.91.128/27.',
                a: '/27 = 255.255.255.224, block size 32. 128 is itself a multiple of 32, so it is the network ID: 172.19.91.128. Broadcast 172.19.91.159, usable 172.19.91.129 – 172.19.91.158 (30 hosts).',
              },
              {
                q: 'A team needs one subnet with at least 50 hosts. Which prefix wastes the fewest addresses?',
                a: '/26, with 62 usable hosts. A /27 has only 30, and a /25 (126) wastes more.',
              },
              {
                q: 'Is 172.33.5.10 a private address?',
                a: 'No. The private block 172.16.0.0/12 only runs from 172.16.0.0 to 172.31.255.255, so 172.33.5.10 is public.',
              },
            ],
          },
        ],
      },
    ],
  },
  'networking-lesson-2': {
    summary:
      'What a port number is, how the port ranges are split up, and the well-known ports every network and security analyst should know on sight.',
    source: {
      covers: 'The port tables are',
      label: 'sprytnyk/the-osi-model',
      href: 'https://github.com/sprytnyk/the-osi-model#transport-layer',
      license: 'MIT',
    },
    sections: [
      {
        id: 'what-is-a-port',
        title: 'What is a port?',
        blocks: [
          {
            type: 'p',
            text: 'An IP address gets a packet to the right device (Layer 3). A port number gets it to the right application on that device (Layer 4). Ports are 16-bit numbers, so they run from 0 to 65535, and TCP and UDP each have their own set: TCP port 53 and UDP port 53 are different ports.',
          },
          {
            type: 'p',
            text: 'An IP address plus a port is called a socket, written 192.168.1.20:51734. Every connection has two of them: the client picks a random, temporary source port, and connects to the well-known destination port of the service it wants.',
          },
          {
            type: 'callout',
            title: 'Example: opening a website',
            text: 'Your browser at 192.168.1.20 opens a TCP connection from source port 51734 (picked at random) to 93.184.215.14 on destination port 443 (HTTPS). The server replies from port 443 back to port 51734, which is how your computer knows the reply belongs to that browser tab.',
          },
        ],
      },
      {
        id: 'port-ranges',
        title: 'Port ranges',
        blocks: [
          {
            type: 'table',
            caption: 'The three port ranges, as assigned by IANA',
            head: ['Category', 'Range', 'Used for'],
            mono: [1],
            rows: [
              ['Well-known ports', '0 – 1023', 'System services, e.g. FTP (21), SSH (22), DNS (53). Opening one usually needs admin rights.'],
              ['Registered ports', '1024 – 49151', 'Specific applications, e.g. PostgreSQL (5432), Redis (6379)'],
              ['Dynamic / private ports', '49152 – 65535', 'Temporary (ephemeral) client source ports, and private use'],
            ],
          },
        ],
      },
      {
        id: 'important-ports',
        title: 'Important ports',
        blocks: [
          {
            type: 'table',
            caption: 'Ports to know on sight',
            head: ['Port', 'Transport', 'Service'],
            mono: [0, 1],
            rows: [
              ['20', 'TCP', 'FTP data transfer'],
              ['21', 'TCP', 'FTP control (commands and login)'],
              ['22', 'TCP', 'SSH, plus SFTP and SCP file transfer over it'],
              ['23', 'TCP', 'Telnet (remote login, unencrypted)'],
              ['25', 'TCP', 'SMTP (mail between servers)'],
              ['53', 'UDP, TCP', 'DNS (UDP for lookups, TCP for zone transfers and large replies)'],
              ['67, 68', 'UDP', 'DHCP (67 server, 68 client)'],
              ['69', 'UDP', 'TFTP (trivial file transfer, no login)'],
              ['80', 'TCP', 'HTTP'],
              ['110', 'TCP', 'POP3 (download mail)'],
              ['123', 'UDP', 'NTP (time sync)'],
              ['143', 'TCP', 'IMAP (read mail on the server)'],
              ['161', 'UDP', 'SNMP (device monitoring)'],
              ['443', 'TCP', 'HTTPS (HTTP over TLS)'],
              ['445', 'TCP', 'SMB (Windows file sharing)'],
              ['3389', 'TCP', 'RDP (Windows Remote Desktop)'],
              ['16384 – 32767', 'UDP', 'RTP voice (VoIP) and video'],
            ],
          },
          {
            type: 'p',
            text: 'Several of these services send everything, passwords included, as plain text. Each has a secure replacement that wraps it in encryption, usually on a different port.',
          },
          {
            type: 'table',
            caption: 'Cleartext services and their secure replacements',
            head: ['Cleartext', 'Secure replacement'],
            mono: true,
            rows: [
              ['Telnet · 23', 'SSH · 22'],
              ['FTP · 20, 21', 'SFTP · 22, or FTPS · 990'],
              ['HTTP · 80', 'HTTPS · 443'],
              ['POP3 · 110', 'POP3S · 995'],
              ['IMAP · 143', 'IMAPS · 993'],
              ['SMTP · 25', 'SMTP submission with STARTTLS · 587, or SMTPS · 465'],
              ['SNMP v1/v2c · 161', 'SNMPv3 · 161 (same port, adds authentication and encryption)'],
            ],
          },
          {
            type: 'callout',
            title: 'Why this matters in security',
            text: 'A port scan shows which ports a host has open, and each open port is a service someone can attack. Seeing 23 (Telnet) or 21 (FTP) open is a finding on its own, because credentials cross the network in plain text. 445 (SMB) and 3389 (RDP) should never be reachable from the internet: both are common ways into a network for ransomware.',
          },
        ],
      },
      {
        id: 'check-ports',
        title: 'Check yourself',
        blocks: [
          {
            type: 'practice',
            items: [
              { q: 'Which port and transport protocol does SSH use?', a: 'TCP port 22.' },
              {
                q: 'DNS uses UDP for normal lookups. When does it switch to TCP?',
                a: 'For zone transfers between DNS servers, and for replies too large for a single UDP packet.',
              },
              {
                q: 'A client connects from 10.0.0.5:50122 to 10.0.0.80:443. Which is the ephemeral port, and what service is it reaching?',
                a: '50122 is the ephemeral (temporary) source port, in the dynamic range 49152 – 65535. 443 is HTTPS.',
              },
              {
                q: 'A scan finds ports 22, 23 and 443 open on a router. Which one is the biggest concern, and why?',
                a: '23 (Telnet): it sends the admin login in plain text. Disable it and use SSH on 22 instead.',
              },
            ],
          },
        ],
      },
    ],
  },
}
