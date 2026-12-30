import { quiz } from '../blocks.js'

export default {
  summary:
    'How switches learn where devices are and forward frames, how VLANs split a network, and how switches avoid loops and combine links.',
  sections: [
    {
      id: 'what-is-switching',
      title: 'What is switching?',
      blocks: [
        {
          type: 'p',
          text: 'Switching is the process of receiving, processing, and forwarding data between devices within a network. It allows connected devices to communicate efficiently by directing data to the appropriate destination.',
        },
        {
          type: 'p',
          text: 'A network switch primarily uses MAC addresses to determine where Ethernet frames should be forwarded.',
        },
        {
          type: 'example',
          text: 'When one computer sends a file to another computer connected to the same switch, the switch forwards the data to the correct destination port.',
        },
      ],
    },
    {
      id: 'layer-2',
      title: 'Layer 2 switching',
      blocks: [
        {
          type: 'p',
          text: 'Layer 2 switching is a switching process that operates at Layer 2 (Data Link Layer) of the OSI Model. It uses MAC addresses to identify devices and forward Ethernet frames within the same local network.',
        },
        {
          type: 'example',
          text: 'A switch forwarding data from one computer to another using their MAC addresses.',
        },
      ],
    },
    {
      id: 'layer-3',
      title: 'Layer 3 switching',
      blocks: [
        {
          type: 'p',
          text: 'Layer 3 switching is a switching process that operates at Layer 3 (Network Layer) of the OSI Model. It combines traditional switching with routing capabilities and uses IP addresses to forward packets between different networks or VLANs.',
        },
        {
          type: 'example',
          text: 'A Layer 3 switch allowing devices in VLAN 10 to communicate with devices in VLAN 20.',
        },
      ],
    },
    {
      id: 'mac-table',
      title: 'MAC address table',
      blocks: [
        {
          type: 'p',
          text: 'A MAC address table is a database maintained by a network switch that stores the MAC addresses of connected devices and their corresponding switch ports.',
        },
        {
          type: 'p',
          text: 'It helps the switch determine where to forward Ethernet frames.',
        },
        {
          type: 'table',
          caption: 'Example: a switch’s MAC address table',
          head: ['MAC address', 'Switch port'],
          mono: [0],
          rows: [
            ['AA:BB:CC:11:22:33', 'Port 1'],
            ['AA:BB:CC:44:55:66', 'Port 2'],
            ['AA:BB:CC:77:88:99', 'Port 3'],
          ],
        },
      ],
    },
    {
      id: 'mac-learning',
      title: 'MAC address learning',
      blocks: [
        {
          type: 'p',
          text: 'MAC address learning is the process where a switch automatically identifies and records the source MAC addresses of incoming Ethernet frames in its MAC address table, along with the ports where those frames were received.',
        },
        {
          type: 'example',
          text: 'When a computer sends data through Port 1, the switch learns its MAC address and associates it with Port 1.',
        },
      ],
    },
    {
      id: 'frame-forwarding',
      title: 'Frame forwarding',
      blocks: [
        {
          type: 'p',
          text: 'Frame forwarding is the process of sending an Ethernet frame through the appropriate switch port based on the destination MAC address.',
        },
        {
          type: 'p',
          text: 'A switch generally performs the following actions:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Receives an Ethernet frame.',
            'Examines the source and destination MAC addresses.',
            'Learns the source MAC address if necessary.',
            'Checks its MAC address table.',
            'Forwards the frame through the appropriate port if the destination is known.',
          ],
        },
        {
          type: 'p',
          text: 'If the destination MAC address is unknown, the switch generally floods the frame to other eligible ports within the same VLAN.',
        },
      ],
    },
    {
      id: 'vlan',
      title: 'VLAN (Virtual Local Area Network)',
      blocks: [
        {
          type: 'p',
          text: 'A VLAN is a logical network that divides a physical network into separate broadcast domains. It allows network administrators to group devices logically, even when they are connected to different physical switch ports.',
        },
        {
          type: 'p',
          text: 'VLANs improve network organization, security, and traffic management.',
        },
        {
          type: 'table',
          caption: 'Example: one VLAN per department',
          head: ['VLAN', 'Department', 'Network devices'],
          rows: [
            ['VLAN 10', 'Administration', 'Admin computers'],
            ['VLAN 20', 'Students', 'Student computers'],
            ['VLAN 30', 'Faculty', 'Faculty computers'],
            ['VLAN 40', 'IT Department', 'IT staff computers'],
          ],
        },
        {
          type: 'p',
          text: 'Even if all devices use the same physical switch, different VLANs separate their Layer 2 broadcast traffic.',
        },
      ],
    },
    {
      id: 'access-ports',
      title: 'Access ports',
      blocks: [
        {
          type: 'p',
          text: 'An access port is a switch port assigned to a single VLAN. It is commonly used to connect end devices such as computers, printers, and IP phones.',
        },
        {
          type: 'p',
          text: 'Access ports normally send and receive untagged Ethernet frames for the assigned VLAN.',
        },
        {
          type: 'example',
          text: 'A computer connected to Switch Port 1 assigned to VLAN 10.',
        },
      ],
    },
    {
      id: 'trunk-ports',
      title: 'Trunk ports',
      blocks: [
        {
          type: 'p',
          text: 'A trunk port is a switch port that carries traffic from multiple VLANs over a single physical connection. It is commonly used to connect switches or connect a switch to a router or Layer 3 device.',
        },
        {
          type: 'p',
          text: 'Trunk ports typically use VLAN tagging to identify which VLAN each frame belongs to.',
        },
        {
          type: 'example',
          text: 'Connecting two switches while allowing VLANs 10, 20, and 30 to communicate across the connection.',
        },
      ],
    },
    {
      id: 'dot1q',
      title: 'IEEE 802.1Q',
      blocks: [
        {
          type: 'p',
          text: 'IEEE 802.1Q is a networking standard that defines VLAN tagging for Ethernet networks. It adds a VLAN tag to Ethernet frames so network devices can identify which VLAN the traffic belongs to.',
        },
        {
          type: 'p',
          text: 'It is commonly used on trunk links to carry traffic from multiple VLANs.',
        },
        {
          type: 'example',
          text: 'A trunk connection between two switches using 802.1Q tags to distinguish VLAN 10 from VLAN 20.',
        },
      ],
    },
    {
      id: 'inter-vlan',
      title: 'Inter-VLAN routing',
      blocks: [
        {
          type: 'p',
          text: 'Inter-VLAN routing is the process of allowing devices in different VLANs to communicate with one another through a Layer 3 device, such as a router or Layer 3 switch.',
        },
        {
          type: 'p',
          text: 'Since VLANs create separate broadcast domains, routing is required for communication between them.',
        },
        {
          type: 'example',
          text: 'Allowing a computer in the Student VLAN to access a server in the Administration VLAN through an authorized routing configuration.',
        },
      ],
    },
    {
      id: 'native-vlan',
      title: 'Native VLAN',
      blocks: [
        {
          type: 'p',
          text: 'A native VLAN is a VLAN configured on an IEEE 802.1Q trunk port that carries untagged Ethernet frames.',
        },
        {
          type: 'p',
          text: 'By default, many Cisco switches use VLAN 1 as the native VLAN, although administrators can configure a different VLAN.',
        },
        {
          type: 'example',
          text: 'If VLAN 99 is configured as the native VLAN, untagged traffic received on that trunk is associated with VLAN 99.',
        },
      ],
    },
    {
      id: 'stp',
      title: 'Spanning Tree Protocol (STP)',
      blocks: [
        {
          type: 'p',
          text: 'Spanning Tree Protocol (STP) is a network protocol that prevents Layer 2 switching loops by identifying and blocking redundant network paths.',
        },
        {
          type: 'p',
          text: 'It ensures that there is a loop-free logical path through the network while keeping alternative paths available in case of link failure.',
        },
        {
          type: 'example',
          text: 'If two switches have multiple physical connections, STP can block one redundant path to prevent switching loops.',
        },
      ],
    },
    {
      id: 'rstp',
      title: 'Rapid Spanning Tree Protocol (RSTP)',
      blocks: [
        {
          type: 'p',
          text: 'Rapid Spanning Tree Protocol (RSTP) is an improved version of STP that provides faster network convergence when network connections fail or change.',
        },
        {
          type: 'p',
          text: 'It reduces the time required for switches to establish a stable, loop-free network topology.',
        },
        {
          type: 'example',
          text: 'When an active network link fails, RSTP can quickly activate an available backup path.',
        },
      ],
    },
    {
      id: 'etherchannel',
      title: 'EtherChannel',
      blocks: [
        {
          type: 'p',
          text: 'EtherChannel is a technology, commonly associated with Cisco networking equipment, that combines multiple physical Ethernet links into one logical connection.',
        },
        {
          type: 'p',
          text: 'It increases available bandwidth and provides link redundancy between networking devices.',
        },
        {
          type: 'example',
          text: 'Combining four 1-Gbps Ethernet links between two switches into one logical EtherChannel connection with up to 4 Gbps aggregate capacity, subject to traffic distribution and hardware capabilities.',
        },
      ],
    },
    {
      id: 'link-aggregation',
      title: 'Link aggregation',
      blocks: [
        {
          type: 'p',
          text: 'Link aggregation is the process of combining multiple physical network connections into one logical link to increase bandwidth and improve connection reliability.',
        },
        {
          type: 'p',
          text: 'It can be implemented using standards such as IEEE 802.1AX, formerly known as IEEE 802.3ad, which defines the Link Aggregation Control Protocol (LACP).',
        },
        {
          type: 'example',
          text: 'Connecting two switches using multiple Ethernet cables grouped together to provide increased capacity and redundancy.',
        },
      ],
    },
    {
      id: 'port-security',
      title: 'Port security',
      blocks: [
        {
          type: 'p',
          text: 'Port security is a switch security feature that controls which devices can connect through a particular switch port by limiting or restricting the MAC addresses allowed on that port.',
        },
        {
          type: 'p',
          text: 'It helps prevent unauthorized devices from accessing the network.',
        },
        {
          type: 'example',
          text: 'Configuring a switch port to allow only one authorized computer’s MAC address.',
        },
      ],
    },
    {
      id: 'broadcast-domains',
      title: 'Broadcast domains',
      blocks: [
        {
          type: 'p',
          text: 'A broadcast domain is a logical network area where broadcast frames sent by one device can reach all other devices within that domain.',
        },
        {
          type: 'p',
          text: 'Routers and VLAN boundaries separate broadcast domains.',
        },
        {
          type: 'example',
          text: 'Devices connected to VLAN 10 belong to one broadcast domain, while devices connected to VLAN 20 belong to another.',
        },
      ],
    },
    {
      id: 'collision-domains',
      title: 'Collision domains',
      blocks: [
        {
          type: 'p',
          text: 'A collision domain is a network segment where data transmissions can potentially interfere with each other because multiple devices share the same communication medium.',
        },
        {
          type: 'p',
          text: 'In traditional Ethernet networks using hubs, connected devices share a collision domain. In modern switched full-duplex Ethernet, each switch port represents a separate collision domain, and collisions do not normally occur.',
        },
        {
          type: 'example',
          text: 'Computers connected to different ports of a modern Ethernet switch have separate collision domains.',
        },
      ],
    },
    quiz(
      ['How does a switch learn where a device is?',
        ['From the source MAC address of its frames', 'From the IP address of its packets', 'An administrator has to type it in'], 0,
        'The switch notes the address together with the port on which the frame arrived.'],
      ['A frame is for a MAC address that is not in the table yet. What does the switch do?',
        ['It drops the frame', 'It sends the frame back', 'It sends the frame out of the other ports in the same VLAN'], 2,
        'This is called flooding. When the device answers, the switch learns its port.'],
      ['One cable between two switches has to carry VLANs 10, 20 and 30. What kind of port do you set up?',
        ['An access port', 'A trunk port', 'One port for each VLAN'], 1,
        'A trunk marks each frame with its VLAN, using 802.1Q tags. An access port belongs to one VLAN.'],
      ['A PC in VLAN 10 has to reach a server in VLAN 20. What is needed?',
        ['A second network card', 'Spanning Tree Protocol', 'A router or a Layer 3 switch'], 2,
        'Each VLAN is a separate broadcast domain, so traffic between them has to be routed.'],
      ['What does Spanning Tree Protocol prevent?',
        ['Loops between switches', 'Duplicate IP addresses', 'Unknown devices on a port'], 0,
        'It blocks extra paths until they are needed. Unknown devices are the job of port security.'],
    ),
  ],
}
