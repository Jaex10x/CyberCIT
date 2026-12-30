import arpSpoofingDiagram from '../../../assets/networking/diagrams/arp-spoofing.svg'
import ddosDiagram from '../../../assets/networking/diagrams/ddos.svg'
import dnsTunnelingDiagram from '../../../assets/networking/diagrams/dns-tunneling.svg'
import doubleTaggingDiagram from '../../../assets/networking/diagrams/double-tagging.svg'
import evilTwinDiagram from '../../../assets/networking/diagrams/evil-twin.svg'
import mitmDiagram from '../../../assets/networking/diagrams/mitm.svg'
import rogueDhcpDiagram from '../../../assets/networking/diagrams/rogue-dhcp.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'How common network attacks work, what they look like, and how to defend against each one.',
  sections: [
    {
      id: 'dos-ddos',
      title: 'DoS and DDoS',
      blocks: [
        {
          type: 'p',
          text: 'A denial-of-service (DoS) attack makes a service unavailable by overloading or crashing it. A distributed denial-of-service (DDoS) attack does the same from many devices at once, often a botnet of infected computers and smart devices.',
        },
        {
          type: 'image',
          diagram: true,
          src: ddosDiagram,
          width: 540,
          height: 264,
          alt: 'An attacker controls three bots that all send traffic to one server. The server is overloaded and a real user can’t connect.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Volumetric attack',
              text: 'Fills the internet connection with traffic, for example a UDP flood.',
            },
            {
              term: 'Protocol attack',
              text: 'Uses up the resources of servers or firewalls, for example a SYN flood that leaves many connections half open.',
            },
            {
              term: 'Application-layer attack',
              text: 'Sends requests that look normal but take a lot of work to answer.',
            },
          ],
        },
        {
          type: 'example',
          text: 'Thousands of infected cameras send requests to an online shop until customers can no longer open it.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Use a DDoS protection service or content delivery network, rate limiting and SYN cookies. Make a response plan with your internet provider, because a large attack fills the connection before your own firewall can help.',
        },
      ],
    },
    {
      id: 'mitm',
      title: 'Man-in-the-Middle (MITM)',
      blocks: [
        {
          type: 'p',
          text: 'In a man-in-the-middle attack, also called an on-path attack, the attacker secretly sits between two parties. They can read the traffic, and sometimes change it, while both sides believe they are talking directly.',
        },
        {
          type: 'image',
          diagram: true,
          src: mitmDiagram,
          width: 540,
          height: 246,
          alt: 'In a normal connection, a user talks directly to a website. In a man-in-the-middle attack, all traffic passes through the attacker, who reads or changes it.',
        },
        {
          type: 'p',
          text: 'ARP spoofing, DNS spoofing and evil twin access points are common ways to get into the middle.',
        },
        {
          type: 'example',
          text: 'On an open Wi-Fi network, an attacker redirects a visitor’s traffic through their own laptop.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Use encrypted protocols such as HTTPS and SSH, and never ignore a browser’s certificate warning. It may mean that someone is in the middle.',
        },
      ],
    },
    {
      id: 'arp-spoofing',
      title: 'ARP spoofing',
      blocks: [
        {
          type: 'p',
          text: 'ARP spoofing, or ARP poisoning, sends false ARP messages on a local network. They link the attacker’s MAC address to another device’s IP address, usually the default gateway.',
        },
        {
          type: 'p',
          text: 'It works because ARP has no way to check whether a message is true. It only works inside the same local network (broadcast domain).',
        },
        {
          type: 'image',
          diagram: true,
          src: arpSpoofingDiagram,
          width: 540,
          height: 338,
          alt: 'The attacker tells the computer that the router’s IP address is at the attacker’s MAC address, and tells the router the same about the computer. Traffic for the internet then passes through the attacker.',
        },
        {
          type: 'example',
          text: 'In the output of arp -a, the gateway and another computer show the same MAC address.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Turn on Dynamic ARP Inspection (DAI) with DHCP snooping on managed switches, separate users with VLANs, and use encrypted protocols.',
        },
      ],
    },
    {
      id: 'dns-spoofing',
      title: 'DNS spoofing',
      blocks: [
        {
          type: 'p',
          text: 'DNS spoofing gives a device a false DNS answer, so a correct domain name leads to the wrong IP address. The victim may land on a fake website even though they typed the right address.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'DNS cache poisoning',
              text: 'A false answer is stored in a DNS resolver’s cache, so everyone who uses that resolver is affected.',
            },
            {
              term: 'Local changes',
              text: 'Malware changes the DNS settings or the hosts file of one device.',
            },
            {
              term: 'Attack on the path',
              text: 'Someone in the middle answers before the real DNS server does.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A user types their bank’s correct address but is sent to a copy of the website that steals passwords.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'DNSSEC lets resolvers check that an answer is genuine. DNS over HTTPS or TLS protects the question and answer on the way. With HTTPS, a fake site normally causes a certificate warning.',
        },
      ],
    },
    {
      id: 'ip-spoofing',
      title: 'IP spoofing',
      blocks: [
        {
          type: 'p',
          text: 'IP spoofing means sending packets with a false source IP address, to hide the real sender or pretend to be another device.',
        },
        {
          type: 'p',
          text: 'Replies go to the false address, not to the attacker. For this reason it is used mostly in DoS attacks, where the attacker does not need the replies.',
        },
        {
          type: 'example',
          text: 'In an amplification attack, the attacker sends small DNS questions using the victim’s address as the source. The servers then send much larger answers to the victim.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Filter at the edge of the network: block incoming packets that claim to come from your own addresses, and outgoing packets whose source is not yours. Never trust a device because of its IP address alone.',
        },
      ],
    },
    {
      id: 'mac-flooding',
      title: 'MAC flooding',
      blocks: [
        {
          type: 'p',
          text: 'MAC flooding sends a switch a huge number of frames with different false source MAC addresses until its MAC address table is full.',
        },
        {
          type: 'p',
          text: 'When the table is full, the switch cannot learn new addresses. It sends frames for unknown addresses out of every other port in the VLAN, so the attacker can receive traffic meant for others.',
        },
        {
          type: 'example',
          text: 'A switch’s MAC address table suddenly shows thousands of addresses on a single port.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Use port security to limit the number of MAC addresses on each access port.',
        },
      ],
    },
    {
      id: 'vlan-hopping',
      title: 'VLAN hopping',
      blocks: [
        {
          type: 'p',
          text: 'VLAN hopping is an attack that sends traffic into a VLAN the attacker should not be able to reach, without passing through a router or firewall.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Switch spoofing',
              text: 'The attacker’s device pretends to be a switch and negotiates a trunk link, which carries many VLANs.',
            },
            {
              term: 'Double tagging',
              text: 'The attacker adds two VLAN tags to a frame. The first switch removes the outer one, and the next switch reads the inner one.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: doubleTaggingDiagram,
          width: 540,
          height: 186,
          alt: 'A frame leaves the attacker with a VLAN 1 tag and a VLAN 20 tag. Switch 1 removes the outer tag, Switch 2 reads the VLAN 20 tag, and the frame reaches a victim in VLAN 20.',
        },
        {
          type: 'p',
          text: 'Double tagging works only when the attacker is in the native VLAN of the trunk, and only in one direction, because replies do not come back the same way.',
        },
        {
          type: 'example',
          text: 'An attacker on a port left with its default settings creates a trunk link and reaches VLANs that should be closed to them.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Set user ports to access mode, turn off automatic trunk negotiation (DTP), shut down unused ports, and use a native VLAN that no user belongs to.',
        },
      ],
    },
    {
      id: 'packet-sniffing',
      title: 'Packet sniffing',
      blocks: [
        {
          type: 'p',
          text: 'Packet sniffing is capturing and reading the packets that travel on a network. Administrators do it to solve problems. Attackers do it to steal information.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Passive sniffing',
              text: 'Only listens, for example on an open Wi-Fi network. It is very hard to detect.',
            },
            {
              term: 'Active sniffing',
              text: 'First redirects traffic on a switched network, for example with ARP spoofing or MAC flooding.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A technician uses Wireshark to find out why a program connects slowly. With the same tool, an attacker could read a password sent over plain HTTP.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Encrypt traffic with HTTPS, SSH, WPA2 or WPA3, or a VPN. Stop using Telnet, FTP and plain HTTP, which can be read by anyone who captures them.',
        },
      ],
    },
    {
      id: 'session-hijacking',
      title: 'Session hijacking',
      blocks: [
        {
          type: 'p',
          text: 'Session hijacking is taking over a session after a user has signed in. The attacker steals or guesses the session ID, often stored in a cookie, and the website treats them as that user.',
        },
        {
          type: 'p',
          text: 'The attacker does not need the password, and often avoids MFA too, because the sign-in is already finished.',
        },
        {
          type: 'example',
          text: 'Malware copies the session cookies from a browser. The attacker loads them into their own browser and opens the victim’s account.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Users should sign out on shared computers and keep software updated. Developers should use HTTPS everywhere, create a new session ID after sign-in, let sessions expire, and set the Secure, HttpOnly and SameSite options on cookies.',
        },
      ],
    },
    {
      id: 'dhcp-starvation',
      title: 'DHCP starvation',
      blocks: [
        {
          type: 'p',
          text: 'DHCP starvation sends a DHCP server many requests with false MAC addresses until every address in its pool is taken. New devices then cannot get an IP address.',
        },
        {
          type: 'p',
          text: 'It is a denial-of-service attack, and it often prepares the way for a rogue DHCP server.',
        },
        {
          type: 'example',
          text: 'New devices on the school network receive 169.254.x.x addresses, and the server’s lease list is full of unknown devices.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Use port security to limit MAC addresses per port, and DHCP snooping with a rate limit on user ports.',
        },
      ],
    },
    {
      id: 'rogue-dhcp',
      title: 'Rogue DHCP server',
      blocks: [
        {
          type: 'p',
          text: 'A rogue DHCP server is an unauthorized DHCP server on a network. It can give devices a false default gateway or DNS server, which sends their traffic through the attacker.',
        },
        {
          type: 'image',
          diagram: true,
          src: rogueDhcpDiagram,
          width: 540,
          height: 302,
          alt: 'A new device broadcasts for a DHCP server. The rogue server answers first and offers itself as the gateway, and the offer from the real server arrives too late.',
        },
        {
          type: 'p',
          text: 'It is not always an attack. Someone may simply have plugged in a home router by mistake.',
        },
        {
          type: 'example',
          text: 'A student connects a home router to a wall socket, and nearby computers receive wrong addresses and lose their connection.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Turn on DHCP snooping. It accepts DHCP server messages only from ports you mark as trusted and drops the rest.',
        },
      ],
    },
    {
      id: 'evil-twin',
      title: 'Evil Twin attacks',
      blocks: [
        {
          type: 'p',
          text: 'An evil twin is a fake Wi-Fi access point that uses the same name (SSID) as a real network. Devices that join it send their traffic through the attacker.',
        },
        {
          type: 'image',
          diagram: true,
          src: evilTwinDiagram,
          width: 540,
          height: 216,
          alt: 'Two networks are both called School-WiFi. The phone joins the attacker’s access point because its signal is stronger than the real one.',
        },
        {
          type: 'example',
          text: 'In a café, an attacker creates a network with the café’s name and shows a fake login page that asks for an email password.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Turn off automatic joining for public networks, forget the ones you no longer use, and use a VPN or your mobile data for anything private. Organizations should use WPA2 or WPA3-Enterprise, with devices set to check the server’s certificate.',
        },
      ],
    },
    {
      id: 'rogue-ap',
      title: 'Rogue access points',
      blocks: [
        {
          type: 'p',
          text: 'A rogue access point is an access point connected to an organization’s network without permission. It can let people in from outside, past the firewall.',
        },
        {
          type: 'table',
          caption: 'Rogue access point or evil twin?',
          head: ['Feature', 'Rogue access point', 'Evil twin'],
          rows: [
            ['Connected to', 'The organization’s own network', 'Usually the attacker’s equipment'],
            ['Network name', 'Any name', 'Copies a real network'],
            ['Often set up by', 'An employee, or an attacker inside', 'An attacker nearby'],
            ['Main danger', 'Opens a way into the network', 'Tricks users into connecting'],
          ],
        },
        {
          type: 'example',
          text: 'An employee plugs a cheap wireless router into the office network for better Wi-Fi and leaves it without a password.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Use 802.1X on wired ports, shut down unused ports, and scan for unknown access points with a wireless intrusion prevention system (WIPS).',
        },
      ],
    },
    {
      id: 'port-scanning',
      title: 'Port scanning',
      blocks: [
        {
          type: 'p',
          text: 'Port scanning checks which ports on a device answer, to learn which services it runs. Administrators use it to check their own systems. Attackers use it to look for a way in.',
        },
        {
          type: 'table',
          caption: 'What a TCP scan can find',
          head: ['Result', 'Reply', 'Meaning'],
          rows: [
            ['Open', 'SYN-ACK', 'A service is listening'],
            ['Closed', 'RST', 'The device answers, but no service uses the port'],
            ['Filtered', 'No reply, or an ICMP error', 'A firewall is probably blocking it'],
          ],
        },
        {
          type: 'example',
          text: 'A scan of a server shows that ports 22, 80 and 443 are open, so it probably offers SSH and a website.',
        },
        {
          type: 'callout',
          title: 'Ask for permission first',
          text: 'Scan only systems that you own or have written permission to test. Scanning others can break the law or your school’s rules. To defend your own network, close services you don’t need, use a firewall, and let an IDS watch for scans.',
        },
      ],
    },
    {
      id: 'dns-tunneling',
      title: 'DNS tunneling',
      blocks: [
        {
          type: 'p',
          text: 'DNS tunneling hides other data inside DNS questions and answers. Many networks let DNS through without checking it, so attackers use it to steal data or control malware.',
        },
        {
          type: 'image',
          diagram: true,
          src: dnsTunnelingDiagram,
          width: 560,
          height: 320,
          alt: 'An infected PC asks a DNS resolver for a strange name that contains hidden data. The resolver passes the question to the attacker’s DNS server, which answers with hidden commands.',
        },
        {
          type: 'p',
          text: 'In the picture, onswg4tfoq is not a random name. It is the word “secret” written in an encoding called Base32.',
        },
        {
          type: 'example',
          text: 'One computer sends thousands of questions for long, random-looking names that all end in the same domain.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Allow DNS only through your own resolvers, record DNS questions, and alert on very long names or unusual amounts of traffic. Use a DNS filter to block known bad domains.',
        },
      ],
    },
    {
      id: 'password-attacks',
      title: 'Password attacks',
      blocks: [
        {
          type: 'p',
          text: 'Password attacks try to find or steal a password to sign in as someone else.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Brute force',
              text: 'Tries every possible combination. Short passwords fall quickly.',
            },
            {
              term: 'Dictionary attack',
              text: 'Tries common words and known passwords.',
            },
            {
              term: 'Password spraying',
              text: 'Tries a few common passwords on many accounts, which avoids locking any one of them.',
            },
            {
              term: 'Credential stuffing',
              text: 'Tries usernames and passwords leaked from other websites. It works when people reuse passwords.',
            },
            {
              term: 'Offline cracking',
              text: 'Guesses passwords against a stolen list of password hashes. Account lockout does not help here.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A student uses one password everywhere. After a game website is hacked, attackers use it to open the student’s email.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Use a long, different password for every account with a password manager, and turn on MFA. Websites should limit login attempts and store passwords with a slow, salted hash such as Argon2 or bcrypt.',
        },
      ],
    },
    {
      id: 'wireless-attacks',
      title: 'Wireless attacks',
      blocks: [
        {
          type: 'p',
          text: 'Wi-Fi signals travel through walls, so an attacker can work from outside the building. Besides evil twins and rogue access points, common attacks include:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Deauthentication attack',
              text: 'Sends false messages that disconnect devices from Wi-Fi. Protected Management Frames (802.11w) help prevent this, and WPA3 requires them.',
            },
            {
              term: 'Wi-Fi password guessing',
              text: 'Captures the start of a WPA2-Personal connection and guesses the password offline. A long, random password makes this impractical, and WPA3 is designed to prevent it.',
            },
            {
              term: 'WPS PIN attack',
              text: 'Guesses the 8-digit Wi-Fi Protected Setup PIN, which is checked in two halves and is therefore much easier to guess.',
            },
            {
              term: 'WEP cracking',
              text: 'Recovers the key of an old WEP network within minutes. WEP should never be used.',
            },
            {
              term: 'Jamming',
              text: 'Blocks the radio signal with noise. Encryption cannot prevent it.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An attacker in the parking lot disconnects a laptop, captures its reconnection and guesses a weak Wi-Fi password.',
        },
        {
          type: 'callout',
          title: 'How to defend',
          text: 'Use WPA3, or WPA2 with AES and a long password. Turn off WPS, keep the access points updated, and put guests on a separate network.',
        },
      ],
    },
    quiz(
      ['arp -a shows the same MAC address for the gateway and for another computer. What is likely?',
        ['ARP spoofing', 'DNS tunneling', 'Password spraying'], 0,
        'Someone is claiming the gateway’s address, so that traffic passes through their computer.'],
      ['Attackers take passwords that leaked from a game website and try them on email accounts. What is that?',
        ['Brute force', 'Password spraying', 'Credential stuffing'], 2,
        'It works only when people use the same password twice. Spraying tries a few common passwords on many accounts.'],
      ['What stops a rogue DHCP server?',
        ['Spanning Tree Protocol', 'DHCP snooping', 'A longer Wi-Fi password'], 1,
        'The switch then accepts DHCP server messages only from ports that you trust.'],
      ['A Wi-Fi network in a café has the right name, but it belongs to an attacker. What is it?',
        ['A rogue access point', 'An evil twin', 'A botnet'], 1,
        'It copies a real network. A rogue access point is connected to the organization’s own network.'],
      ['A login page that you use often suddenly shows a certificate warning. What do you do?',
        ['Continue, you know the page', 'Continue, but type quickly', 'Stop, and do not enter your password'], 2,
        'Someone may be in the middle. Try again later from a network that you trust.'],
    ),
  ],
}
