import { quiz } from '../blocks.js'

export default {
  summary:
    'The seven layers of the OSI model, what happens at each one, and how they map onto the four layers of TCP/IP.',
  source: {
    covers: 'The OSI model sections are',
    label: 'sprytnyk/the-osi-model',
    href: 'https://github.com/sprytnyk/the-osi-model#osi-model-layers',
    license: 'MIT',
  },
  sections: [
    {
      id: 'what-is-osi',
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
    quiz(
      ['On which layer do routers and IP addresses work?',
        ['Layer 2', 'Layer 3', 'Layer 4'], 1,
        'Layer 3 moves packets between networks. MAC addresses belong to Layer 2 and port numbers to Layer 4.'],
      ['What is the data called on Layer 2?',
        ['Packet', 'Segment', 'Frame'], 2,
        'A segment on Layer 4 becomes a packet on Layer 3, and then a frame on Layer 2.'],
      ['What happens to data on its way down the layers of the sender?',
        ['Headers are added', 'Headers are removed', 'It is split into seven parts'], 0,
        'This is encapsulation. The receiver removes the headers again on the way up.'],
      ['Which OSI layers does the TCP/IP model join into its Application layer?',
        ['1 and 2', '3 and 4', '5, 6 and 7'], 2,
        'Layers 1 and 2 become Network Access. Transport and Internet each match one OSI layer.'],
      ['A laptop has no network because its cable is broken. Which layer is that?',
        ['Layer 1', 'Layer 3', 'Layer 7'], 0,
        'Cables, connectors and signals are the physical layer. When nothing works, start there.'],
    ),
  ],
}
