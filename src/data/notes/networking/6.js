import arpDiagram from '../../../assets/networking/diagrams/arp.svg'
import tcpHandshakeDiagram from '../../../assets/networking/diagrams/tcp-handshake.svg'
import tracerouteDiagram from '../../../assets/networking/diagrams/traceroute.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'What the most important network protocols do, when they are used, and which ports they need.',
  source: {
    covers: 'The port tables are',
    label: 'sprytnyk/the-osi-model',
    href: 'https://github.com/sprytnyk/the-osi-model#transport-layer',
    license: 'MIT',
  },
  sections: [
    {
      id: 'tcp',
      title: 'TCP (Transmission Control Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'TCP is a transport layer protocol that delivers data reliably and in the right order. It first sets up a connection between two devices, in three steps called the three-way handshake.',
        },
        {
          type: 'image',
          diagram: true,
          src: tcpHandshakeDiagram,
          width: 480,
          height: 266,
          alt: 'The client sends SYN, the server answers SYN-ACK, and the client sends ACK. After that, data and acknowledgments travel both ways.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Sequence numbers',
              text: 'Number the data so the receiver can put it back in order.',
            },
            {
              term: 'Acknowledgments',
              text: 'Confirm what has arrived. Anything that is not confirmed is sent again.',
            },
            {
              term: 'Flow and congestion control',
              text: 'Slow the sender down when the receiver or the network cannot keep up.',
            },
          ],
        },
        {
          type: 'example',
          text: 'Web pages, email and file downloads normally use TCP, because a missing piece would damage the result.',
        },
      ],
    },
    {
      id: 'udp',
      title: 'UDP (User Datagram Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'UDP is a transport layer protocol that sends data without setting up a connection first. It does not check that the data arrived or that it is in order. This makes it fast and simple.',
        },
        {
          type: 'table',
          caption: 'Comparing TCP and UDP',
          head: ['Feature', 'TCP', 'UDP'],
          rows: [
            ['Connection', 'Set up first', 'None'],
            ['Lost data', 'Sent again', 'Not sent again'],
            ['Order', 'Guaranteed', 'Not guaranteed'],
            ['Header', 'At least 20 bytes', '8 bytes'],
            ['Used for', 'Web pages, email, file transfer', 'Calls, live video, games, DNS, DHCP'],
          ],
        },
        {
          type: 'example',
          text: 'In a video call, a lost piece of sound is already too old to be useful. UDP skips it and continues.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'An application can add its own reliability on top of UDP. QUIC, the protocol under HTTP/3, does exactly that.',
        },
      ],
    },
    {
      id: 'ip',
      title: 'IP (Internet Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'IP is the network layer protocol that gives devices addresses and moves packets from one network to another. Every packet carries a source address and a destination address, and routers use the destination to choose the path.',
        },
        {
          type: 'p',
          text: 'IP does its best to deliver each packet but does not guarantee it. Packets can be lost, repeated or out of order. TCP corrects this when it matters.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'IPv4',
              text: 'Uses 32-bit addresses, such as 192.168.1.25.',
            },
            {
              term: 'IPv6',
              text: 'Uses 128-bit addresses, such as 2001:db8::25.',
            },
            {
              term: 'TTL (time to live)',
              text: 'A number in every packet that each router lowers by 1. At 0 the packet is dropped, so it cannot circle forever. IPv6 calls it the hop limit.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An email is divided into packets that may take different paths. IP brings them to the right device, and TCP puts them back in order.',
        },
      ],
    },
    {
      id: 'http',
      title: 'HTTP (Hypertext Transfer Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'HTTP is the application layer protocol of the web. A client, usually a browser, sends a request, and the web server sends back a response.',
        },
        {
          type: 'table',
          caption: 'Common request methods',
          head: ['Method', 'What it asks the server to do'],
          rows: [
            ['GET', 'Send a page or other data'],
            ['POST', 'Accept new data, such as a completed form'],
            ['PUT', 'Replace something that is stored'],
            ['DELETE', 'Remove something'],
          ],
        },
        {
          type: 'table',
          caption: 'Status codes in responses',
          head: ['Code', 'Meaning'],
          rows: [
            ['200', 'OK: the request worked'],
            ['301', 'The page has moved permanently'],
            ['403', 'Forbidden: you may not see this'],
            ['404', 'Not found'],
            ['500', 'The server had an error'],
          ],
        },
        {
          type: 'example',
          text: 'You open a page that was deleted, and the server answers with 404 Not Found.',
        },
        {
          type: 'callout',
          title: 'Security warning',
          text: 'HTTP uses TCP port 80 and does not encrypt anything. Anyone on the path can read or change it, so never type a password on a page without HTTPS.',
        },
      ],
    },
    {
      id: 'https',
      title: 'HTTPS (Hypertext Transfer Protocol Secure)',
      blocks: [
        {
          type: 'p',
          text: 'HTTPS is HTTP protected by TLS. It encrypts the traffic, detects changes, and checks with a certificate that you reached the real server for that address.',
        },
        {
          type: 'p',
          text: 'It uses TCP port 443. HTTP/3 uses UDP port 443.',
        },
        {
          type: 'example',
          text: 'When you sign in to your school account, HTTPS keeps others on the same Wi-Fi from reading your password.',
        },
        {
          type: 'callout',
          title: 'What the padlock means',
          text: 'HTTPS means that the connection is private. It does not mean that the website is honest. Always check the address as well.',
        },
      ],
    },
    {
      id: 'ftp',
      title: 'FTP (File Transfer Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'FTP copies files between a client and a server. It uses TCP port 21 for the login and commands, and a separate connection for the files, which uses TCP port 20 in active mode.',
        },
        {
          type: 'example',
          text: 'An administrator uploads new files to an old web server with an FTP client.',
        },
        {
          type: 'callout',
          title: 'Security warning',
          text: 'FTP sends usernames, passwords and files without encryption. Use SFTP or FTPS instead. Lesson 1.10 explains active and passive mode.',
        },
      ],
    },
    {
      id: 'sftp',
      title: 'SFTP (SSH File Transfer Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'SFTP transfers and manages files through an encrypted SSH connection. It uses one connection on TCP port 22 for everything, which also makes it easier to allow through a firewall.',
        },
        {
          type: 'table',
          caption: 'SFTP or FTPS?',
          head: ['Feature', 'SFTP', 'FTPS'],
          rows: [
            ['Based on', 'SSH', 'FTP with TLS'],
            ['Port', 'TCP 22', 'TCP 21 or 990, plus data ports'],
            ['Connections', 'One', 'Two or more'],
          ],
        },
        {
          type: 'example',
          text: 'A company sends its payroll file to the bank every month by SFTP.',
        },
      ],
    },
    {
      id: 'ssh',
      title: 'SSH (Secure Shell)',
      blocks: [
        {
          type: 'p',
          text: 'SSH gives encrypted command-line access to another computer or network device. It uses TCP port 22.',
        },
        {
          type: 'p',
          text: 'You can sign in with a password or, more safely, with a key pair. The private key stays on your computer, and the public key is stored on the server.',
        },
        {
          type: 'example',
          text: 'An administrator at home runs ssh admin@192.168.1.1 through the VPN to check a router.',
        },
        {
          type: 'callout',
          title: 'Good practice',
          text: 'Use keys instead of passwords, do not allow direct sign-in as root, and do not open SSH to the whole internet. The first time you connect, check the server’s fingerprint.',
        },
      ],
    },
    {
      id: 'telnet',
      title: 'Telnet',
      blocks: [
        {
          type: 'p',
          text: 'Telnet gives command-line access to another device over TCP port 23. It is much older than SSH and encrypts nothing, so passwords can be read on the network.',
        },
        {
          type: 'example',
          text: 'Someone who captures the traffic of a Telnet session can read the administrator’s password letter by letter.',
        },
        {
          type: 'callout',
          title: 'Use SSH instead',
          text: 'Turn Telnet off on routers and switches. Some technicians still use the Telnet client to check whether a TCP port is open, which is fine because no password is sent.',
        },
      ],
    },
    {
      id: 'dns',
      title: 'DNS (Domain Name System)',
      blocks: [
        {
          type: 'p',
          text: 'DNS translates names that people can remember into IP addresses that computers use. It uses port 53: UDP for most questions, and TCP for large answers and zone transfers.',
        },
        {
          type: 'example',
          text: 'You type www.example.com, and DNS gives your browser the IP address of the server.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Normal DNS is not encrypted. DNS over HTTPS (port 443) and DNS over TLS (port 853) are. Lesson 1.10 shows how a DNS question is answered step by step.',
        },
      ],
    },
    {
      id: 'dhcp',
      title: 'DHCP (Dynamic Host Configuration Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'DHCP gives devices their IP settings automatically: an IP address, a subnet mask, a default gateway and DNS servers. The server uses UDP port 67 and the client uses UDP port 68.',
        },
        {
          type: 'p',
          text: 'It works in four messages: Discover, Offer, Request and Acknowledge (DORA).',
        },
        {
          type: 'example',
          text: 'You join a café’s Wi-Fi, and your phone has an address a moment later.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'DHCP has no way to prove that a server is genuine, so a rogue server can give out false settings. Lesson 1.12 explains this attack and how DHCP snooping stops it.',
        },
      ],
    },
    {
      id: 'arp',
      title: 'ARP (Address Resolution Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'ARP finds the MAC address that belongs to an IPv4 address on the local network. A device needs it because Ethernet and Wi-Fi deliver frames by MAC address.',
        },
        {
          type: 'image',
          diagram: true,
          src: arpDiagram,
          width: 540,
          height: 260,
          alt: 'A computer asks every device on the network who has 192.168.1.20. The printer answers with its MAC address, and the other device ignores the question.',
        },
        {
          type: 'p',
          text: 'The question is a broadcast to everyone, and the answer goes only to the device that asked. The answer is kept for a short time in the ARP cache.',
        },
        {
          type: 'example',
          text: 'To reach a website, your computer uses ARP to find the MAC address of the default gateway, not of the website.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Run arp -a to see the ARP cache. ARP does not check whether an answer is true, which makes ARP spoofing possible. IPv6 uses Neighbor Discovery instead of ARP.',
        },
      ],
    },
    {
      id: 'icmp',
      title: 'ICMP (Internet Control Message Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'ICMP carries error and test messages between devices and routers. It does not carry users’ data, and it has no port numbers.',
        },
        {
          type: 'table',
          caption: 'Common ICMP messages',
          head: ['Message', 'Meaning'],
          rows: [
            ['Echo request and echo reply', '“Are you there?” and “Yes”: this is ping'],
            ['Destination unreachable', 'The packet cannot be delivered'],
            ['Time exceeded', 'The TTL of the packet reached 0'],
          ],
        },
        {
          type: 'p',
          text: 'tracert uses the “time exceeded” message to find every router on a path. It sends packets with a TTL of 1, then 2, then 3 and so on:',
        },
        {
          type: 'image',
          diagram: true,
          src: tracerouteDiagram,
          width: 540,
          height: 266,
          alt: 'A computer sends a packet with TTL 1, and router 1 answers time exceeded. Then it sends a packet with TTL 2, and router 2 answers time exceeded.',
        },
        {
          type: 'example',
          text: 'You run ping 192.168.1.1 to check whether the router answers.',
        },
        {
          type: 'callout',
          title: 'Don’t block all of it',
          text: 'Some networks block every ICMP message for security. This also stops useful error messages, such as the one that says a packet is too big, and can cause connections that hang.',
        },
      ],
    },
    {
      id: 'smtp',
      title: 'SMTP (Simple Mail Transfer Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'SMTP sends email. Your mail app uses it to hand a message to your mail server, and mail servers use it to pass messages to each other.',
        },
        {
          type: 'p',
          text: 'Mail apps use TCP port 587, or 465 with TLS. Servers talk to each other on TCP port 25.',
        },
        {
          type: 'example',
          text: 'You press Send, and your mail app delivers the message to your school’s mail server with SMTP.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'SMTP only sends. To read mail, an app uses IMAP or POP3. SMTP alone does not prove who the sender is, so domains use SPF, DKIM and DMARC to fight forged email.',
        },
      ],
    },
    {
      id: 'pop3',
      title: 'POP3 (Post Office Protocol version 3)',
      blocks: [
        {
          type: 'p',
          text: 'POP3 downloads email from a server to one device. Many apps then delete it from the server. It uses TCP port 110, or 995 with TLS.',
        },
        {
          type: 'example',
          text: 'An old office computer downloads all messages with POP3. They can then be read offline, but they do not appear on the user’s phone.',
        },
        {
          type: 'callout',
          title: 'Make a backup',
          text: 'If messages exist only on one computer and it breaks, the email is lost. Choose IMAP if you read mail on more than one device.',
        },
      ],
    },
    {
      id: 'imap',
      title: 'IMAP (Internet Message Access Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'IMAP reads email while keeping it on the server, so every device shows the same folders and messages. It uses TCP port 143, or 993 with TLS.',
        },
        {
          type: 'table',
          caption: 'POP3 or IMAP?',
          head: ['Feature', 'POP3', 'IMAP'],
          rows: [
            ['Where mail is kept', 'On one device', 'On the server'],
            ['Several devices', 'Not a good fit', 'All stay the same'],
            ['Without internet', 'All downloaded mail can be read', 'Only mail that was saved on the device'],
            ['Space on the server', 'Little', 'More'],
          ],
        },
        {
          type: 'example',
          text: 'You read a message on your phone, and it is also marked as read on your laptop.',
        },
      ],
    },
    {
      id: 'snmp',
      title: 'SNMP (Simple Network Management Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'SNMP collects information from routers, switches, servers and printers so administrators can monitor them from one place.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Manager',
              text: 'The monitoring server that asks for information, on UDP port 161 of each device.',
            },
            {
              term: 'Agent',
              text: 'The software on each device that answers.',
            },
            {
              term: 'MIB',
              text: 'The list of values that a device can report, such as traffic or temperature.',
            },
            {
              term: 'Trap',
              text: 'A message that a device sends by itself when something happens, to UDP port 162 of the manager.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A printer sends a trap when it runs out of toner.',
        },
        {
          type: 'callout',
          title: 'Use version 3',
          text: 'SNMPv1 and SNMPv2c send their password, the community string, as plain text. SNMPv3 adds authentication and encryption.',
        },
      ],
    },
    {
      id: 'ntp',
      title: 'NTP (Network Time Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'NTP keeps the clocks of devices in sync. A device asks a time server for the time and corrects its own clock, allowing for the delay on the network. It uses UDP port 123.',
        },
        {
          type: 'example',
          text: 'All the cameras in a school use the same NTP server, so the times on their recordings match.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Wrong clocks can break sign-ins, certificates and the order of events in logs. Lesson 1.10 explains how time servers are arranged in levels.',
        },
      ],
    },
    {
      id: 'ldap',
      title: 'LDAP (Lightweight Directory Access Protocol)',
      blocks: [
        {
          type: 'p',
          text: 'LDAP is used to search and change information in a directory, such as a list of users, groups and computers. Many systems use it to check logins against one central directory.',
        },
        {
          type: 'p',
          text: 'It uses port 389. With TLS from the start (LDAPS), it uses port 636.',
        },
        {
          type: 'example',
          text: 'A library system asks the school directory, with LDAP, whether a student’s username and password are correct.',
        },
        {
          type: 'callout',
          title: 'Protocol or directory?',
          text: 'LDAP is the protocol. Active Directory and OpenLDAP are directories that you can search with it. Plain LDAP can send passwords without encryption, so protect it with TLS.',
        },
      ],
    },
    {
      id: 'smb',
      title: 'SMB (Server Message Block)',
      blocks: [
        {
          type: 'p',
          text: 'SMB shares files, folders and printers on a local network. It is the standard for Windows, and macOS and Linux support it too. It uses TCP port 445.',
        },
        {
          type: 'example',
          text: 'You open \\\\server\\homework in Windows to see the files a teacher shared.',
        },
        {
          type: 'callout',
          title: 'Security warning',
          text: 'Turn off the old version SMBv1, which the WannaCry ransomware used to spread in 2017, and never open port 445 to the internet. SMB 3 can encrypt the traffic.',
        },
      ],
    },
    {
      id: 'tls',
      title: 'TLS (Transport Layer Security)',
      blocks: [
        {
          type: 'p',
          text: 'TLS protects the data of other protocols. It encrypts the data, detects changes, and proves the identity of the server with a certificate. It replaced SSL.',
        },
        {
          type: 'table',
          caption: 'Protocols protected by TLS',
          head: ['Protocol', 'With TLS', 'Port'],
          rows: [
            ['HTTP', 'HTTPS', '443'],
            ['SMTP', 'SMTPS', '465'],
            ['IMAP', 'IMAPS', '993'],
            ['POP3', 'POP3S', '995'],
            ['LDAP', 'LDAPS', '636'],
          ],
        },
        {
          type: 'example',
          text: 'Your mail app connects to port 993, so TLS protects your password and messages on the way.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Use TLS 1.2 or 1.3. All older versions are outdated. SSH and SFTP are also encrypted, but they use SSH’s own encryption, not TLS. Lesson 1.11 shows how a TLS connection starts.',
        },
      ],
    },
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
            ['161, 162', 'UDP', 'SNMP (162 is for traps)'],
            ['389', 'TCP, UDP', 'LDAP (directory lookups; LDAPS uses 636)'],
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
            ['SNMP v1/v2c · 161', 'SNMPv3 · 161 (same port, encrypted)'],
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
      title: 'Practice questions',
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
            {
              q: 'Why does a video call use UDP instead of TCP?',
              a: 'Speed matters more than completeness. Data that is sent again would arrive too late to be useful.',
            },
            {
              q: 'Your computer wants to send data to a website. Whose MAC address does it look up with ARP?',
              a: 'The default gateway’s, because the website is on another network.',
            },
            {
              q: 'You read email on a phone and a laptop. Should you use POP3 or IMAP, and why?',
              a: 'IMAP. The mail stays on the server, so both devices show the same messages.',
            },
          ],
        },
      ],
    },
    quiz(
      ['How does a TCP connection start?',
        ['Discover, Offer, Request, Acknowledge', 'SYN, SYN-ACK, ACK', 'GET, then 200 OK'], 1,
        'This is the three-way handshake. The first answer is how DHCP works, and the last one is HTTP.'],
      ['Which port does HTTPS normally use?',
        ['22', '80', '443'], 2,
        'Port 80 is HTTP without encryption, and port 22 is SSH.'],
      ['You want to manage a router from your desk. Which protocol do you choose?',
        ['SSH', 'Telnet', 'FTP'], 0,
        'SSH encrypts the session. Telnet sends the password as plain text, and FTP is for files.'],
      ['What does DHCP do for a device?',
        ['It turns names into IP addresses', 'It finds the MAC address for an IP address', 'It gives the device its IP settings'], 2,
        'Names are the job of DNS, and MAC addresses are the job of ARP.'],
      ['How does tracert find the routers on a path?',
        ['It asks a DNS server for a list', 'It sends packets with a TTL of 1, then 2, then 3', 'It scans all ports of the target'], 1,
        'Each time, the router where the TTL reaches 0 answers with “time exceeded” and so shows itself.'],
    ),
  ],
}
