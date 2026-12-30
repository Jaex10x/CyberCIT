import addressRangeDiagram from '../../../assets/networking/diagrams/address-range.svg'
import defaultGatewayDiagram from '../../../assets/networking/diagrams/default-gateway.svg'
import ipv6AddressDiagram from '../../../assets/networking/diagrams/ipv6-address.svg'
import patDiagram from '../../../assets/networking/diagrams/pat.svg'
import subnetSplitDiagram from '../../../assets/networking/diagrams/subnet-split.svg'
import supernetDiagram from '../../../assets/networking/diagrams/supernet.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'What an IP address is, how IPv4 and IPv6 addresses are built, what masks and prefixes mean, and how private networks reach the internet.',
  sections: [
    {
      id: 'what-is-ip',
      title: 'What is an IP address?',
      blocks: [
        {
          type: 'p',
          text: 'An IP (Internet Protocol) address is a number that identifies a device’s connection to a network. It lets other devices send data to it, and lets routers find the way there.',
        },
        {
          type: 'p',
          text: 'It has two jobs: it says which network the device is on, and which device it is on that network.',
        },
        {
          type: 'table',
          caption: 'IP address and MAC address',
          head: ['Feature', 'IP address', 'MAC address'],
          rows: [
            ['Layer', 'Layer 3 (network)', 'Layer 2 (data link)'],
            ['Given by', 'The network, by hand or with DHCP', 'The maker of the network card'],
            ['When you move to another network', 'Changes', 'Normally stays the same'],
            ['Used to', 'Reach devices on any network', 'Reach devices on the same local network'],
          ],
        },
        {
          type: 'example',
          text: 'A laptop has the address 192.168.1.25 at home and 10.20.4.8 at school. Its built-in MAC address is the same in both places.',
        },
      ],
    },
    {
      id: 'ipv4',
      title: 'IPv4',
      blocks: [
        {
          type: 'p',
          text: 'An IPv4 address is the Layer 3 (network layer) address of a device. It is a 32-bit number, written as four 8-bit groups called octets, separated by dots: dotted-decimal notation. Because each octet has 8 bits, its value runs from 0 (00000000) to 255 (11111111). There are 2³² addresses in total, about 4.3 billion.',
        },
        {
          type: 'example',
          text: '192.168.1.25 is a valid IPv4 address. 192.168.1.300 is not, because no octet can be higher than 255.',
        },
      ],
    },
    {
      id: 'ipv6',
      title: 'IPv6',
      blocks: [
        {
          type: 'p',
          text: 'IPv6 is the newer version of the Internet Protocol. It was created because IPv4 does not have enough addresses. An IPv6 address has 128 bits, which allows about 340 undecillion addresses (3.4 × 10³⁸).',
        },
        {
          type: 'p',
          text: 'It is written as eight groups of four hexadecimal digits, separated by colons. Two rules make it shorter:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Leave out the zeros at the start of a group: 0db8 becomes db8, and 0000 becomes 0.',
            'Replace one run of groups that are all zero with a double colon (::). You may do this only once in an address.',
          ],
        },
        {
          type: 'worked',
          title: 'Shortening an IPv6 address',
          given: '2001:0db8:0000:0000:0000:ff00:0042:8329',
          steps: [
            'Leave out the leading zeros: 2001:db8:0:0:0:ff00:42:8329.',
            'Replace the three zero groups in a row with ::.',
          ],
          answer: [
            ['Short form', '2001:db8::ff00:42:8329'],
          ],
        },
        {
          type: 'p',
          text: 'An IPv6 address also has a network part and a device part. This is a common way to divide it:',
        },
        {
          type: 'image',
          diagram: true,
          src: ipv6AddressDiagram,
          width: 540,
          height: 156,
          alt: 'The address 2001:db8:a1b:1::25 written in full. The first 48 bits are the network prefix, the next 16 bits are the subnet, and the last 64 bits are the interface ID.',
        },
        {
          type: 'table',
          caption: 'Types of IPv6 address',
          head: ['Type', 'Starts with', 'Used for'],
          rows: [
            ['Global unicast', '2 or 3', 'Public addresses on the internet'],
            ['Unique local', 'fc or fd', 'Private use inside an organization'],
            ['Link-local', 'fe80', 'Communication on one local link'],
            ['Multicast', 'ff', 'Sending to a group of devices'],
            ['Loopback', '::1', 'The device itself'],
          ],
        },
        {
          type: 'table',
          caption: 'Comparing IPv4 and IPv6',
          head: ['Feature', 'IPv4', 'IPv6'],
          rows: [
            ['Length', '32 bits', '128 bits'],
            ['Written in', 'Decimal, with dots', 'Hexadecimal, with colons'],
            ['Broadcast', 'Yes', 'No, it uses multicast instead'],
            ['Finds MAC addresses with', 'ARP', 'Neighbor Discovery (NDP)'],
            ['NAT', 'Very common', 'Normally not needed'],
          ],
        },
        {
          type: 'example',
          text: 'A phone often has both an IPv4 and an IPv6 address. This is called dual stack.',
        },
      ],
    },
    {
      id: 'public-private',
      title: 'Public vs. private IP',
      blocks: [
        {
          type: 'p',
          text: 'A public IP address is unique on the whole internet and can be reached from it. Internet providers assign them. A private IP address works only inside a local network, so many networks can use the same ones.',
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
          type: 'example',
          text: 'Two neighbors can both have a printer at 192.168.1.50, because each address exists only inside its own home. Their routers have different public addresses.',
        },
        {
          type: 'callout',
          title: 'Why this matters in security',
          text: 'Firewall ACLs, scan scopes and SIEM queries are all written as CIDR ranges, so a wrong prefix can expose or block a whole network. A packet arriving from the internet with a private, loopback or link-local source address is spoofed and should be dropped at the edge. And a workstation showing a 169.254.x.x address has failed to reach a DHCP server: check the cable, Wi-Fi or the DHCP service before anything else.',
        },
      ],
    },
    {
      id: 'static-dynamic',
      title: 'Static vs. dynamic IP',
      blocks: [
        {
          type: 'p',
          text: 'A static IP address is set by hand and stays the same. A dynamic IP address is given by a DHCP server for a limited time and can change.',
        },
        {
          type: 'table',
          caption: 'Comparing the two',
          head: ['Feature', 'Static', 'Dynamic'],
          rows: [
            ['Set by', 'An administrator', 'A DHCP server'],
            ['Changes', 'Only when someone changes it', 'It can change when the lease ends'],
            ['Best for', 'Servers, printers, routers', 'Laptops, phones, guest devices'],
            ['Main risk', 'Typing mistakes and duplicate addresses', 'No address if the DHCP server fails'],
          ],
        },
        {
          type: 'example',
          text: 'The school’s file server always uses 192.168.1.10, while students’ phones receive any free address.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'A DHCP reservation gives you both advantages: the server always gives the same device the same address, and you manage everything in one place.',
        },
      ],
    },
    {
      id: 'loopback',
      title: 'Loopback address',
      blocks: [
        {
          type: 'p',
          text: 'A loopback address lets a device send traffic to itself. The traffic never leaves the device, so it works without any network connection.',
        },
        {
          type: 'p',
          text: 'In IPv4, the whole range 127.0.0.0/8 is reserved for this, and 127.0.0.1 is the one normally used. In IPv6, it is ::1. The name localhost points to it.',
        },
        {
          type: 'example',
          text: 'A developer opens http://localhost:8000 to test a website that runs on their own computer.',
        },
        {
          type: 'callout',
          title: 'Use it to test',
          text: 'If ping 127.0.0.1 works, the TCP/IP software on your computer is working. It does not test the cable, the Wi-Fi or the network card.',
        },
      ],
    },
    {
      id: 'apipa',
      title: 'APIPA',
      blocks: [
        {
          type: 'p',
          text: 'APIPA (Automatic Private IP Addressing) lets a Windows computer give itself an address when it cannot reach a DHCP server. The address starts with 169.254 and has the mask 255.255.0.0.',
        },
        {
          type: 'p',
          text: 'The computer can then talk to other devices on the same local network that also have a 169.254 address. It has no default gateway, so it cannot reach the internet.',
        },
        {
          type: 'example',
          text: 'The DHCP server is turned off. A computer starts, waits for an answer, and then uses 169.254.18.77.',
        },
        {
          type: 'callout',
          title: 'What it tells you',
          text: 'An APIPA address is a sign of a problem, not a solution. Check the cable or Wi-Fi first, then the DHCP server. The computer keeps trying and changes to a normal address when the server answers.',
        },
      ],
    },
    {
      id: 'link-local',
      title: 'Link-local addressing',
      blocks: [
        {
          type: 'p',
          text: 'A link-local address works only on the local link, meaning the devices connected to the same network segment. Routers never forward traffic sent to or from one.',
        },
        {
          type: 'table',
          caption: 'Link-local addresses',
          head: ['Version', 'Range', 'When a device has one'],
          rows: [
            ['IPv4', '169.254.0.0/16', 'Only when it gets no other address (Windows calls this APIPA)'],
            ['IPv6', 'fe80::/10', 'Always, on every interface that uses IPv6'],
          ],
        },
        {
          type: 'example',
          text: 'In the output of ipconfig, a Windows computer shows “Link-local IPv6 Address: fe80::…” even when everything works normally.',
        },
        {
          type: 'callout',
          title: 'Don’t mix them up',
          text: 'An IPv4 link-local address usually means that DHCP failed. An IPv6 link-local address is normal. Devices use it to find their neighbors and their router.',
        },
      ],
    },
    {
      id: 'network-host',
      title: 'Network ID and host ID',
      blocks: [
        {
          type: 'p',
          text: 'Every address has two parts. The network portion (the leftmost bits) identifies which network the device is on, and is the same for every device on that network. The host portion (the remaining bits) identifies the device itself, and must be unique within the network. Routers only look at the network portion to decide where to forward a packet.',
        },
        {
          type: 'ipBits',
          address: '192.168.10.77',
          prefix: 26,
          caption: '192.168.10.77/26: the first 26 bits are the network, the last 6 are the host.',
        },
        {
          type: 'example',
          text: 'In 192.168.1.25 with the mask 255.255.255.0, the network ID is 192.168.1 and the host ID is 25. It is like a street name and a house number.',
        },
      ],
    },
    {
      id: 'subnet-mask',
      title: 'Subnet mask',
      blocks: [
        {
          type: 'p',
          text: 'A subnet mask tells a device where the network portion ends. It is also 32 bits: a run of 1s for the network bits, followed by 0s for the host bits. 255.255.255.0 is 24 ones then 8 zeros, so the first three octets are the network and the last octet is the host.',
        },
        {
          type: 'p',
          text: 'A device uses its mask to decide where to send data. If the destination is in its own network, it sends the data directly. If not, it sends the data to the default gateway.',
        },
        {
          type: 'example',
          text: 'A computer at 192.168.1.25 with the mask 255.255.255.0 reaches 192.168.1.40 directly, but uses the gateway for 192.168.2.40.',
        },
        {
          type: 'callout',
          title: 'Mask octet values to memorise',
          text: 'A mask octet can only be 0, 128, 192, 224, 240, 248, 252, 254 or 255: each one adds the next bit (128, then +64, +32, +16, +8, +4, +2, +1). If you see a mask like 255.255.255.200, it is invalid.',
        },
      ],
    },
    {
      id: 'default-gateway',
      title: 'Default gateway',
      blocks: [
        {
          type: 'p',
          text: 'The default gateway is the router that a device uses to reach other networks. Its address must be in the same network as the device.',
        },
        {
          type: 'image',
          diagram: true,
          src: defaultGatewayDiagram,
          width: 540,
          height: 246,
          alt: 'A PC at 192.168.1.25 sends data directly to a printer on the same network. For the internet, it sends data to the gateway at 192.168.1.1, which passes it on.',
        },
        {
          type: 'example',
          text: 'At home, the default gateway is usually the Wi-Fi router, often at 192.168.1.1 or 192.168.0.1.',
        },
        {
          type: 'callout',
          title: 'If it is wrong',
          text: 'Without a correct default gateway, a device can still reach its own network, but not the internet. Run ipconfig in Windows to see yours.',
        },
      ],
    },
    {
      id: 'cidr',
      title: 'CIDR notation',
      blocks: [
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
          type: 'example',
          text: 'Instead of writing “192.168.10.0 with the mask 255.255.255.192”, you write 192.168.10.0/26.',
        },
      ],
    },
    {
      id: 'subnetting',
      title: 'Subnetting',
      blocks: [
        {
          type: 'p',
          text: 'Subnetting divides one network into smaller networks, called subnets. It works by borrowing bits from the host part and using them for the network part.',
        },
        {
          type: 'image',
          diagram: true,
          src: subnetSplitDiagram,
          width: 540,
          height: 196,
          alt: 'The network 192.168.1.0/24 with 256 addresses is divided into four /26 subnets with 64 addresses each, starting at .0, .64, .128 and .192.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Less broadcast traffic',
              text: 'Broadcasts stay inside their own subnet.',
            },
            {
              term: 'Better security',
              text: 'A router or firewall can control the traffic between subnets.',
            },
            {
              term: 'Easier management',
              text: 'Each department, floor or type of device can have its own subnet.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A school divides 192.168.1.0/24 into four subnets: students, teachers, office and guests.',
        },
        {
          type: 'callout',
          title: 'Learn the calculation',
          text: 'Lesson 1.5 shows step by step how to calculate subnets by hand.',
        },
      ],
    },
    {
      id: 'supernetting',
      title: 'Supernetting',
      blocks: [
        {
          type: 'p',
          text: 'Supernetting is the opposite of subnetting: it joins several neighboring networks into one larger block with a shorter prefix. Routers then need one route instead of many.',
        },
        {
          type: 'image',
          diagram: true,
          src: supernetDiagram,
          width: 540,
          height: 196,
          alt: 'Four networks from 192.168.4.0/24 to 192.168.7.0/24 need four routes. Joined into the supernet 192.168.4.0/22, with 1,024 addresses, they need only one.',
        },
        {
          type: 'p',
          text: 'It works only if the networks are next to each other, their number is a power of two (2, 4, 8 and so on), and the first one starts at a multiple of the new block size.',
        },
        {
          type: 'example',
          text: '192.168.4.0/24 to 192.168.7.0/24 can become 192.168.4.0/22. But 192.168.5.0/24 to 192.168.8.0/24 cannot become one /22, because a /22 cannot start at 5.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'When a router uses this to shorten its list of routes, it is called route summarization, which lesson 1.8 explains.',
        },
      ],
    },
    {
      id: 'vlsm',
      title: 'VLSM (Variable Length Subnet Mask)',
      blocks: [
        {
          type: 'p',
          text: 'VLSM means using subnets of different sizes inside the same network. Each subnet gets a prefix that fits its number of devices, so fewer addresses are wasted.',
        },
        {
          type: 'example',
          text: 'From 192.168.10.0/24, a company uses a /25 for 100 computers, a /27 for 25 phones and a /30 for a link between two routers.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'VLSM needs a routing protocol that sends the mask with each route, such as RIPv2, EIGRP or OSPF. The old RIPv1 does not. Lesson 1.5 shows a full VLSM example.',
        },
      ],
    },
    {
      id: 'network-address',
      title: 'Network address',
      blocks: [
        {
          type: 'p',
          text: 'The network address is the first address of a network. All of its host bits are 0. It names the network itself, so you cannot give it to a device.',
        },
        {
          type: 'example',
          text: 'For 192.168.1.25/24, the network address is 192.168.1.0. This is the address you see in routing tables.',
        },
        {
          type: 'callout',
          title: 'It does not always end in 0',
          text: 'In 192.168.1.64/26, the network address is 192.168.1.64. Look at the prefix, not at the last number.',
        },
      ],
    },
    {
      id: 'broadcast-address',
      title: 'Broadcast address',
      blocks: [
        {
          type: 'p',
          text: 'The broadcast address is the last address of a network. All of its host bits are 1. Data sent to it goes to every device in that network, so you cannot give it to a device.',
        },
        {
          type: 'example',
          text: 'In 192.168.1.0/24, a message to 192.168.1.255 reaches every device from .1 to .254.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: '255.255.255.255 is the limited broadcast address. It means “everyone on this local network” and is used, for example, by a device that asks for a DHCP address. IPv6 has no broadcast.',
        },
      ],
    },
    {
      id: 'usable-range',
      title: 'Usable host range',
      blocks: [
        {
          type: 'p',
          text: 'The usable host range is all the addresses between the network address and the broadcast address. These are the ones you can give to devices.',
        },
        {
          type: 'image',
          diagram: true,
          src: addressRangeDiagram,
          width: 540,
          height: 144,
          alt: 'In 192.168.1.0/24, the address .0 is the network address, .1 to .254 is the usable host range with 254 addresses, and .255 is the broadcast address.',
        },
        {
          type: 'example',
          text: 'In 192.168.1.64/26, the network address is .64 and the broadcast address is .127, so devices can use .65 to .126. That is 62 devices.',
        },
        {
          type: 'callout',
          title: 'The gateway counts too',
          text: 'The router’s address also comes from the usable range. A /24 has 254 usable addresses, so 253 are left for other devices.',
        },
      ],
    },
    {
      id: 'classes',
      title: 'IP address classes (Class A, B, C, D, E)',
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
          type: 'example',
          text: '172.20.5.9 starts with 172, so it is a Class B address. 10.1.2.3 is Class A, and 200.10.10.1 is Class C.',
        },
        {
          type: 'callout',
          title: 'What about 0 and 127?',
          text: 'Addresses that start with 0 or 127 fall in the Class A range but are reserved. 127 is for loopback.',
        },
      ],
    },
    {
      id: 'nat',
      title: 'NAT (Network Address Translation)',
      blocks: [
        {
          type: 'p',
          text: 'NAT changes the IP address in packets as they pass through a router. It usually changes a private address into a public one on the way out, and changes it back when the reply arrives.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Static NAT',
              text: 'One private address is always linked to the same public address. It is used for servers that must be reached from the internet.',
            },
            {
              term: 'Dynamic NAT',
              text: 'Private addresses share a group of public ones. Each device uses one while it needs it.',
            },
            {
              term: 'PAT',
              text: 'Many private addresses share a single public address by using port numbers. This is the type used in homes.',
            },
          ],
        },
        {
          type: 'example',
          text: 'Your laptop sends a request from 192.168.1.10. The website sees your router’s public address, 203.0.113.5.',
        },
        {
          type: 'callout',
          title: 'NAT is not a firewall',
          text: 'NAT hides internal addresses, and devices outside cannot normally start a connection to them. But it does not check whether traffic is safe, so you still need a firewall.',
        },
      ],
    },
    {
      id: 'pat',
      title: 'PAT (Port Address Translation)',
      blocks: [
        {
          type: 'p',
          text: 'PAT, also called NAT overload, lets many devices share one public IP address at the same time. The router gives every connection its own port number and writes it in a table.',
        },
        {
          type: 'image',
          diagram: true,
          src: patDiagram,
          width: 540,
          height: 324,
          alt: 'A laptop and a phone both use port 51000. The router translates them to the same public address, 203.0.113.5, but with the different ports 40001 and 40002, and keeps both in its translation table.',
        },
        {
          type: 'p',
          text: 'When a reply arrives, the router looks up the port in the table and knows which device to send it to.',
        },
        {
          type: 'example',
          text: 'A family with 15 devices uses the internet at the same time through one public address.',
        },
        {
          type: 'callout',
          title: 'NAT or PAT?',
          text: 'NAT changes addresses. PAT changes addresses and ports. When people say “NAT” about a home router, they almost always mean PAT.',
        },
      ],
    },
    {
      id: 'check-ipv4',
      title: 'Practice questions',
      blocks: [
        {
          type: 'practice',
          items: [
            {
              q: 'How many usable hosts does a /23 network have?',
              a: '2^(32 − 23) − 2 = 2⁹ − 2 = 510.',
            },
            {
              q: 'Is 172.33.5.10 a private address?',
              a: 'No. The private block 172.16.0.0/12 only runs from 172.16.0.0 to 172.31.255.255, so 172.33.5.10 is public.',
            },
            {
              q: 'Shorten the IPv6 address 2001:0db8:0000:0000:00a1:0000:0000:0001.',
              a: '2001:db8::a1:0:0:1. Two runs of zeros have the same length, so the first one becomes :: and the other stays as 0:0. The double colon can be used only once.',
            },
            {
              q: 'A computer has the address 169.254.30.5. What happened?',
              a: 'It could not reach a DHCP server, so it gave itself an APIPA address.',
            },
            {
              q: 'Can 192.168.8.0/24, 192.168.9.0/24, 192.168.10.0/24 and 192.168.11.0/24 be joined into one supernet?',
              a: 'Yes: 192.168.8.0/22. There are four neighboring networks, and 8 is a multiple of 4.',
            },
            {
              q: 'How can 20 devices share one public IP address?',
              a: 'The router uses PAT. It gives every connection a different port number and keeps a table, so it knows which device each reply belongs to.',
            },
          ],
        },
      ],
    },
    quiz(
      ['Which of these is a private address?',
        ['172.32.0.5', '192.168.4.20', '8.8.8.8'], 1,
        'All of 192.168.0.0/16 is private. The private block that starts with 172 ends at 172.31.255.255.'],
      ['A PC at 192.168.1.25/24 wants to reach 192.168.2.40. Where does it send the data first?',
        ['Straight to 192.168.2.40', 'To the broadcast address', 'To its default gateway'], 2,
        'The address is in another network, so the router has to pass the data on.'],
      ['Which of these networks is the smallest?',
        ['A /24', 'A /28', 'A /26'], 1,
        'A longer prefix leaves fewer bits for hosts. A /28 has only 16 addresses.'],
      ['What is the broadcast address of 192.168.1.64/26?',
        ['192.168.1.127', '192.168.1.255', '192.168.1.64'], 0,
        'A /26 has 64 addresses, so this one runs from .64 to .127. The last one is the broadcast address.'],
      ['ping 127.0.0.1 works, but nothing else does. What do you know?',
        ['The cable is fine', 'The gateway answers', 'The TCP/IP software on this computer works'], 2,
        'Loopback traffic never leaves the computer, so it says nothing about the cable or the network.'],
    ),
  ],
}
