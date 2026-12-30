import busImage from '../../../assets/networking/bus.webp'
import canImage from '../../../assets/networking/can.webp'
import hybridImage from '../../../assets/networking/hybrid.webp'
import lanImage from '../../../assets/networking/lan.webp'
import manImage from '../../../assets/networking/man.webp'
import meshImage from '../../../assets/networking/mesh.webp'
import panImage from '../../../assets/networking/pan.webp'
import ringImage from '../../../assets/networking/ring.webp'
import starImage from '../../../assets/networking/star.webp'
import treeImage from '../../../assets/networking/tree.webp'
import wanImage from '../../../assets/networking/wan.webp'
import wlanImage from '../../../assets/networking/wlan.webp'
import { quiz } from '../blocks.js'

export default {
  summary:
    'What a computer network is, what it is built from, how networks are sized, shaped and organized, and how data moves between devices.',
  sections: [
    {
      id: 'what-is-networking',
      title: 'What is computer networking?',
      blocks: [
        {
          type: 'p',
          text: 'Computer networking is the process of connecting two or more computers and other devices so they can communicate, exchange data, and share resources through wired or wireless connections.',
        },
        {
          type: 'p',
          text: 'Examples include connecting computers in a school laboratory, sharing files between devices, and accessing the internet through Wi-Fi.',
        },
      ],
    },
    {
      id: 'purpose',
      title: 'Purpose and importance of networking',
      blocks: [
        {
          type: 'p',
          text: 'Computer networking allows devices and users to communicate and share resources efficiently. Its main purposes and importance include:',
        },
        {
          type: 'terms',
          items: [
            { term: 'Resource sharing', text: 'Allows multiple users to share printers, files, applications, and internet connections.' },
            { term: 'Communication', text: 'Enables people to communicate through emails, messaging applications, and video conferences.' },
            { term: 'Data sharing', text: 'Makes it easier to transfer and access information between connected devices.' },
            { term: 'Centralized management', text: 'Allows administrators to manage users, devices, and data from a central location.' },
            { term: 'Cost efficiency', text: 'Reduces expenses by allowing multiple users to share hardware and software resources.' },
            { term: 'Security', text: 'Helps protect network resources through access controls, authentication, and security policies.' },
            { term: 'Scalability', text: 'Allows organizations to expand their networks by adding more devices and users.' },
          ],
        },
      ],
    },
    {
      id: 'network-types',
      title: 'Types of networks',
      blocks: [
        {
          type: 'p',
          text: 'Networks are classified according to their geographical coverage, size, and purpose.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'PAN (Personal Area Network)',
              text: 'A network that connects personal devices within a very short distance, usually around an individual. It commonly uses Bluetooth or USB connections.',
              example: 'Connecting a smartphone to wireless earbuds or a smartwatch.',
              image: {
                src: panImage,
                width: 1120,
                height: 1106,
                alt: 'A laptop in the center linked by Bluetooth to a mobile phone, another laptop, headphones, a printer and a keyboard.',
              },
            },
            {
              term: 'LAN (Local Area Network)',
              text: 'A network that connects computers and devices within a limited geographical area, such as a home, office, or computer laboratory.',
              example: 'Computers connected within a school computer laboratory.',
              image: {
                src: lanImage,
                width: 860,
                height: 646,
                alt: 'A switch in the center with LAN cables running to a router, a printer, a laptop and two computers.',
              },
            },
            {
              term: 'WLAN (Wireless Local Area Network)',
              text: 'A type of LAN that connects devices wirelessly using radio signals, commonly through Wi-Fi, instead of physical network cables.',
              example: 'Smartphones and laptops connected to a home Wi-Fi network.',
              image: {
                src: wlanImage,
                width: 1081,
                height: 1093,
                alt: 'A Wi-Fi router connected to the internet and wirelessly to a laptop, a computer, a mobile phone and a tablet.',
              },
            },
            {
              term: 'MAN (Metropolitan Area Network)',
              text: 'A network that connects multiple LANs across a city or large metropolitan area. It covers a larger geographical area than a LAN but is generally smaller than a WAN.',
              example: 'Connecting several government offices across a city.',
              image: {
                src: manImage,
                width: 768,
                height: 619,
                alt: 'A factory, a hospital, office towers and a row of houses, each with its own LAN, all joined through one MAN.',
              },
            },
            {
              term: 'WAN (Wide Area Network)',
              text: 'A network that connects computers and smaller networks across large geographical distances, such as different cities, countries, or continents.',
              example: 'The Internet is the largest example of a WAN.',
              image: {
                src: wanImage,
                width: 795,
                height: 641,
                alt: 'Laptops on every continent of a world map, linked together through a globe in the center.',
              },
            },
            {
              term: 'CAN (Campus Area Network)',
              text: 'A network that connects multiple LANs within a limited campus environment, such as a university, school, or corporate facility.',
              example: 'Connecting the library, administration building, and computer laboratories of a university.',
              image: {
                src: canImage,
                width: 640,
                height: 520,
                alt: 'Four university buildings joined through one campus network.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'components',
      title: 'Network components',
      blocks: [
        {
          type: 'p',
          text: 'Network components are the essential elements required to establish, operate, and maintain a computer network.',
        },
        {
          type: 'terms',
          items: [
            { term: 'Hardware', text: 'Physical devices used to build and operate a network, such as computers, routers, switches, and cables.' },
            { term: 'Software', text: 'Programs and applications that manage network communication and resources.' },
            { term: 'Network protocols', text: 'Rules that determine how devices communicate and exchange information.' },
            { term: 'Transmission media', text: 'The physical or wireless channels used to transmit data.' },
            { term: 'Network Interface Card (NIC)', text: 'A hardware component that allows a device to connect to a network.' },
            { term: 'IP address', text: 'A logical address assigned to a device to identify it within an IP network.' },
          ],
        },
      ],
    },
    {
      id: 'devices',
      title: 'Network devices',
      blocks: [
        {
          type: 'p',
          text: 'Network devices are hardware equipment used to connect devices, manage network traffic, and enable communication between different networks.',
        },
        {
          type: 'table',
          caption: 'Common network devices and what they do',
          head: ['Device', 'Definition'],
          rows: [
            ['Router', 'Connects different networks and forwards data packets between them.'],
            ['Switch', 'Connects multiple devices within a LAN and forwards data to the correct destination device.'],
            ['Hub', 'Connects multiple devices and broadcasts incoming data to all connected ports.'],
            ['Modem', 'Converts signals to enable communication over an internet service provider’s transmission system.'],
            ['Access Point (AP)', 'Allows wireless devices to connect to a wired network through Wi-Fi.'],
            ['Repeater', 'Regenerates or retransmits signals to extend network coverage.'],
            ['Bridge', 'Connects two network segments and filters traffic between them.'],
            ['Firewall', 'Monitors and filters network traffic based on security rules.'],
            ['Gateway', 'Connects networks that may use different protocols or architectures.'],
          ],
        },
      ],
    },
    {
      id: 'topologies',
      title: 'Network topologies',
      blocks: [
        {
          type: 'p',
          text: 'Network topology refers to the physical or logical arrangement of devices and connections within a computer network.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Bus topology',
              text: 'A network arrangement where all devices are connected to a single main cable called the backbone. Data travels along this cable to reach its destination.',
              image: {
                src: busImage,
                width: 787,
                height: 465,
                alt: 'Five computers, each connected by a short cable to one shared backbone cable.',
              },
            },
            {
              term: 'Star topology',
              text: 'A network arrangement where all devices connect to a central device, such as a switch or hub. All communication passes through the central device.',
              image: {
                src: starImage,
                width: 600,
                height: 487,
                alt: 'Six computers, H1 to H6, each connected by its own cable to a central switch, SW1.',
              },
            },
            {
              term: 'Ring topology',
              text: 'A network arrangement where each device connects to two neighboring devices, forming a circular path for data transmission.',
              image: {
                src: ringImage,
                width: 638,
                height: 479,
                alt: 'Four computers connected in a circle, with an arrow showing the message flowing around the ring in one direction.',
              },
            },
            {
              term: 'Mesh topology',
              text: 'A network arrangement where devices are connected through multiple paths. In a full mesh, every device connects directly to every other device, providing alternative communication paths.',
              image: {
                src: meshImage,
                width: 1120,
                height: 700,
                alt: 'Seven laptops in a full mesh, with lines linking every laptop to the others.',
              },
            },
            {
              term: 'Tree topology',
              text: 'A hierarchical network arrangement that combines multiple star networks connected through a central backbone or main device.',
              image: {
                src: treeImage,
                width: 1120,
                height: 917,
                alt: 'A switch or router at the top connects to two switches, and each of those connects to three stations.',
              },
            },
            {
              term: 'Hybrid topology',
              text: 'A network arrangement that combines two or more different network topologies, such as star and bus, to meet specific networking requirements.',
              image: {
                src: hybridImage,
                width: 682,
                height: 498,
                alt: 'A star network, a ring network and a bus network joined together: the hub of the star links to a computer in the ring and a computer on the bus.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'p2p-client-server',
      title: 'Peer-to-peer vs. client-server',
      blocks: [
        {
          type: 'p',
          text: 'These are two common models of network communication and resource sharing.',
        },
        {
          type: 'terms',
          items: [
            { term: 'Peer-to-peer (P2P)', text: 'A network model where computers communicate and share resources directly with one another without requiring a dedicated central server.' },
            { term: 'Client-server', text: 'A network model where client devices request services or resources from a centralized server that manages and provides them.' },
          ],
        },
        {
          type: 'table',
          caption: 'Peer-to-peer and client-server compared',
          head: ['Feature', 'Peer-to-peer', 'Client-server'],
          rows: [
            ['Structure', 'Decentralized', 'Centralized'],
            ['Management', 'Each device manages its resources', 'Central server manages resources'],
            ['Cost', 'Usually cheaper', 'Usually more expensive'],
            ['Security', 'Harder to manage consistently', 'Easier to manage centrally'],
            ['Example', 'Direct file sharing', 'Website or online banking system'],
          ],
        },
      ],
    },
    {
      id: 'architectures',
      title: 'Network architectures',
      blocks: [
        {
          type: 'p',
          text: 'Network architecture refers to the overall design and structure of a computer network, including how devices communicate, how resources are managed, and what protocols and technologies are used.',
        },
        { type: 'p', text: 'Common network architectures include:' },
        {
          type: 'terms',
          items: [
            { term: 'Client-server architecture', text: 'A centralized architecture where servers provide services and resources to connected client devices.' },
            { term: 'Peer-to-peer architecture', text: 'A decentralized architecture where devices share resources and communicate directly.' },
            { term: 'Hybrid architecture', text: 'Combines client-server and peer-to-peer models to provide flexibility and efficiency.' },
          ],
        },
      ],
    },
    {
      id: 'performance',
      title: 'Bandwidth, throughput, and latency',
      blocks: [
        { type: 'p', text: 'These three terms describe different aspects of network performance.' },
        {
          type: 'table',
          caption: 'Three measures of network performance',
          head: ['Term', 'Definition'],
          rows: [
            ['Bandwidth', 'The maximum amount of data that a network connection can theoretically transmit within a given period. Usually measured in bits per second (bps).'],
            ['Throughput', 'The actual amount of data successfully transmitted across a network within a given period.'],
            ['Latency', 'The time it takes for data to travel from its source to its destination. Usually measured in milliseconds (ms).'],
          ],
        },
        {
          type: 'callout',
          title: 'Example: reading a connection’s numbers',
          text: 'Imagine your internet connection has a bandwidth of 100 Mbps, a throughput of 85 Mbps, and a latency of 20 ms. This means the connection has a theoretical capacity of 100 Mbps, currently transfers data at 85 Mbps, and has a 20-millisecond network delay.',
        },
      ],
    },
    {
      id: 'duplex',
      title: 'Full-duplex vs. half-duplex',
      blocks: [
        { type: 'p', text: 'These terms describe how data travels between two connected devices.' },
        {
          type: 'terms',
          items: [
            {
              term: 'Full-duplex',
              text: 'Allows two devices to send and receive data simultaneously in both directions.',
              example: 'A telephone conversation where both people can speak and listen at the same time.',
            },
            {
              term: 'Half-duplex',
              text: 'Allows two devices to send and receive data in both directions, but not simultaneously. Devices must take turns transmitting.',
              example: 'Walkie-talkies where only one person can speak at a time.',
            },
          ],
        },
      ],
    },
    {
      id: 'delivery-methods',
      title: 'Unicast, multicast, broadcast, and anycast',
      blocks: [
        {
          type: 'p',
          text: 'These are different methods of delivering data from a sender to one or more receivers in a network.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Unicast',
              text: 'A communication method where data is sent from one sender to one specific receiver.',
              example: 'Sending an email to one recipient.',
            },
            {
              term: 'Multicast',
              text: 'A communication method where data is sent from one sender to a selected group of receivers that have joined a multicast group.',
              example: 'Streaming a live video to subscribed viewers through multicast.',
            },
            {
              term: 'Broadcast',
              text: 'A communication method where data is sent from one sender to all devices within a particular broadcast domain.',
              example: 'An ARP request sent to devices within a local IPv4 network.',
            },
            {
              term: 'Anycast',
              text: 'A communication method where data is sent to the nearest or most appropriate receiver among multiple devices sharing the same IP address, based on routing decisions.',
            },
          ],
        },
      ],
    },
    quiz(
      ['A university joins the networks of its library, offices and laboratories on one campus. What kind of network is that?',
        ['PAN', 'CAN', 'WAN'], 1,
        'A campus area network joins several LANs in one place. A WAN covers cities or countries.'],
      ['A connection can carry 100 Mbps, but a download runs at 85 Mbps. What is the 85 called?',
        ['Throughput', 'Bandwidth', 'Latency'], 0,
        'Bandwidth is what the connection could carry. Throughput is what really arrives.'],
      ['The central switch of a star network fails. What happens?',
        ['Only the computer next to it is cut off', 'The data takes another path', 'The computers can no longer reach each other'], 2,
        'Everything passes through the center. In a mesh there would be other paths.'],
      ['With walkie-talkies, only one person can talk at a time. What is that called?',
        ['Half-duplex', 'Full-duplex', 'Unicast'], 0,
        'Both directions work, but not at the same time. A telephone is full-duplex.'],
      ['A computer sends one message to every device on its local network. What is that?',
        ['Multicast', 'Anycast', 'Broadcast'], 2,
        'Multicast reaches only the devices that joined a group. Anycast reaches the nearest one.'],
    ),
  ],
}
