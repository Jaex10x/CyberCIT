import bgpImage from '../../../assets/networking/bgp.webp'
import eigrpImage from '../../../assets/networking/eigrp.webp'
import isIsImage from '../../../assets/networking/is-is.webp'
import ospfImage from '../../../assets/networking/ospf.webp'
import ripImage from '../../../assets/networking/rip.webp'
import { quiz } from '../blocks.js'

export default {
  summary:
    'How routers choose a path between networks, the protocols they use to share routes, and how backup gateways keep a network connected.',
  sections: [
    {
      id: 'what-is-routing',
      title: 'What is routing?',
      blocks: [
        {
          type: 'p',
          text: 'Routing is the process of selecting the best path for data packets to travel from a source network to a destination network. It is performed by routers and Layer 3 switches using routing tables and routing information.',
        },
        {
          type: 'p',
          text: 'Routing allows different networks to communicate with one another.',
        },
        {
          type: 'example',
          text: 'When you access a website, your router determines where to forward your data packets so they can reach the website’s server.',
        },
      ],
    },
    {
      id: 'types-of-routing',
      title: 'Types of routing',
      blocks: [
        {
          type: 'terms',
          items: [
            {
              term: 'Static routing',
              text: 'Static routing is a routing method where network administrators manually configure routes in a router’s routing table. These routes remain unchanged unless an administrator modifies them or the route becomes unavailable.',
              example: 'An administrator manually configures a route to connect two office networks.',
            },
            {
              term: 'Dynamic routing',
              text: 'Dynamic routing is a routing method where routers automatically learn, exchange, and update routing information using routing protocols. It allows routers to adjust their routing tables when network conditions or connections change.',
              example: 'Using OSPF to automatically discover routes between multiple routers.',
            },
            {
              term: 'Default routing',
              text: 'Default routing is a routing method where a router forwards packets to a predefined next hop when no more specific route to the destination exists in its routing table. The default IPv4 route is represented by 0.0.0.0/0.',
              example: 'A home router forwarding internet traffic to its Internet Service Provider (ISP).',
            },
          ],
        },
      ],
    },
    {
      id: 'routing-tables',
      title: 'Routing tables',
      blocks: [
        {
          type: 'p',
          text: 'A routing table is a database maintained by a router or Layer 3 device that contains information about available network destinations and the paths used to reach them.',
        },
        {
          type: 'p',
          text: 'It helps routers determine where to forward incoming data packets.',
        },
        {
          type: 'p',
          text: 'Common routing table information includes:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Destination network',
              text: 'The network where the packet needs to go.',
            },
            {
              term: 'Subnet mask/prefix length',
              text: 'Identifies the size of the destination network.',
            },
            {
              term: 'Next hop',
              text: 'The next router or device that should receive the packet.',
            },
            {
              term: 'Outgoing interface',
              text: 'The interface used to forward the packet.',
            },
            {
              term: 'Metric',
              text: 'The cost or measurement used to compare routes.',
            },
            {
              term: 'Route source',
              text: 'Indicates how the route was learned, such as static or dynamic routing.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A router may have a route to 192.168.20.0/24 through the next-hop address 192.168.1.2.',
        },
      ],
    },
    {
      id: 'routing-metrics',
      title: 'Routing metrics',
      blocks: [
        {
          type: 'p',
          text: 'Routing metrics are values used by routing protocols to determine the preferred path toward a destination network.',
        },
        {
          type: 'p',
          text: 'Different routing protocols use different metrics to calculate the best route.',
        },
        {
          type: 'p',
          text: 'Common routing metrics include:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Hop count',
              text: 'The number of routers a packet must pass through.',
            },
            {
              term: 'Bandwidth',
              text: 'The available or configured capacity of a network link.',
            },
            {
              term: 'Delay',
              text: 'The estimated time required for data to travel across a link.',
            },
            {
              term: 'Cost',
              text: 'A numerical value assigned to a route based on network characteristics.',
            },
            {
              term: 'Reliability',
              text: 'A measurement of how dependable a network connection is.',
            },
            {
              term: 'Load',
              text: 'The amount of traffic currently using a network connection.',
            },
          ],
        },
        {
          type: 'example',
          text: 'RIP selects routes based on hop count, while OSPF uses a cost metric primarily based on interface bandwidth.',
        },
      ],
    },
    {
      id: 'administrative-distance',
      title: 'Administrative distance',
      blocks: [
        {
          type: 'p',
          text: 'Administrative distance (AD) is a numerical value used by routers to determine how trustworthy a routing source is when multiple routing sources provide routes to the same destination.',
        },
        {
          type: 'p',
          text: 'A lower administrative distance is preferred over a higher one.',
        },
        {
          type: 'table',
          caption: 'Common Cisco administrative distance values',
          head: ['Route source', 'Administrative distance'],
          rows: [
            ['Directly connected', '0'],
            ['Static route', '1'],
            ['EIGRP (internal)', '90'],
            ['OSPF', '110'],
            ['IS-IS', '115'],
            ['RIP', '120'],
            ['EIGRP (external)', '170'],
          ],
        },
        {
          type: 'example',
          text: 'If a Cisco router learns the same destination through OSPF (110) and RIP (120), it normally prefers the OSPF route.',
        },
        {
          type: 'callout',
          title: 'Note',
          text: 'These are common Cisco default values, not universal values for every networking vendor.',
        },
      ],
    },
    {
      id: 'next-hop',
      title: 'Next-hop routing',
      blocks: [
        {
          type: 'p',
          text: 'Next-hop routing is a routing method where a router forwards a packet to the next router or networking device along the selected path toward its final destination.',
        },
        {
          type: 'p',
          text: 'The next-hop address identifies where the packet should be sent next.',
        },
        {
          type: 'example',
          text: 'Router A forwards a packet to Router B, which then forwards it to Router C.',
        },
      ],
    },
    {
      id: 'directly-connected',
      title: 'Directly connected routes',
      blocks: [
        {
          type: 'p',
          text: 'Directly connected routes are routes automatically added to a router’s routing table when an interface is configured with an IP address and subnet mask and becomes operational.',
        },
        {
          type: 'p',
          text: 'These routes represent networks directly reachable through the router’s own interfaces.',
        },
        {
          type: 'example',
          text: 'A router with interface IP address 192.168.1.1/24 automatically learns the directly connected network 192.168.1.0/24 when the interface is active.',
        },
      ],
    },
    {
      id: 'routing-protocols',
      title: 'Routing protocols',
      blocks: [
        {
          type: 'p',
          text: 'Routing protocols are sets of rules that allow routers to exchange routing information, discover available networks, and determine the best paths for forwarding data packets.',
        },
        {
          type: 'p',
          text: 'There are several types of routing protocols:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'RIP (Routing Information Protocol)',
              text: 'RIP is a distance-vector routing protocol that determines the best route based on the number of hops between routers.',
              points: [
                'Maximum usable hop count: 15.',
                'Uses hop count as its metric.',
                'Sends periodic routing updates.',
                'Commonly used in small or simple networks.',
              ],
              example: 'A router chooses a path with three hops instead of a path with five hops.',
              image: {
                src: ripImage,
                width: 1024,
                height: 768,
                alt: 'Routers A, B, C and D connect networks w, x, y and z. Router D’s routing table lists the next router and hop count for each: w through A, 2 hops; y through B, 2 hops; z through B, 7 hops; x directly, 1 hop.',
              },
            },
            {
              term: 'OSPF (Open Shortest Path First)',
              text: 'OSPF is a link-state routing protocol that uses network topology information and a cost metric to calculate the shortest path to a destination.',
              points: [
                'Uses the Dijkstra shortest-path algorithm.',
                'Uses cost as its routing metric.',
                'Supports hierarchical network design using areas.',
                'Commonly used in medium and large enterprise networks.',
              ],
              example: 'Routers exchange link-state information and calculate the best available path through the network.',
              image: {
                src: ospfImage,
                width: 635,
                height: 480,
                alt: 'An OSPF network divided into Areas 1 to 4. Routers on the borders, such as R11, R18 and R14, connect one area to the next.',
              },
            },
            {
              term: 'EIGRP (Enhanced Interior Gateway Routing Protocol)',
              text: 'EIGRP is an advanced distance-vector routing protocol, often described as a hybrid protocol, that uses the Diffusing Update Algorithm (DUAL) to calculate loop-free routes.',
              points: [
                'Uses bandwidth and delay by default in its composite metric.',
                'Supports fast convergence.',
                'Maintains successor and feasible successor routes.',
                'Commonly associated with Cisco networking environments, although it has published specifications.',
              ],
              example: 'EIGRP identifies an alternative route when the primary route becomes unavailable.',
              image: {
                src: eigrpImage,
                width: 605,
                height: 438,
                alt: 'Three EIGRP routers, R1, R2 and R3, connected in a triangle, each with its own local network. R2 also connects to an ISP router and the internet.',
              },
            },
            {
              term: 'BGP (Border Gateway Protocol)',
              text: 'BGP is a path-vector routing protocol used to exchange routing information between different Autonomous Systems (AS) across the internet.',
              points: [
                'Uses TCP port 179.',
                'Supports policy-based route selection.',
                'Exchanges information between internet service providers and large networks.',
                'Essential for global internet routing.',
              ],
              example: 'Different internet service providers exchange routing information using BGP.',
              image: {
                src: bgpImage,
                width: 1024,
                height: 768,
                alt: 'Three autonomous systems, AS 1, AS 2 and AS 3. Routers inside each one use IBGP, and EBGP links join them. The route to 135.120.0.0/16 is passed from AS 1 to AS 2 to AS 3, and the AS path grows from 1 to 2 1.',
              },
            },
            {
              term: 'IS-IS (Intermediate System to Intermediate System)',
              text: 'IS-IS is a link-state routing protocol that allows routers to exchange network topology information and calculate efficient routes.',
              points: [
                'Uses the Dijkstra shortest-path algorithm.',
                'Supports hierarchical routing through levels.',
                'Commonly used in large enterprise and service provider networks.',
                'Supports IPv4 and IPv6 routing.',
              ],
              example: 'A telecommunications provider uses IS-IS to manage routing across its large network.',
              image: {
                src: isIsImage,
                width: 540,
                height: 490,
                alt: 'Three IS-IS areas. L1 routers stay inside their area, and the L1/L2 router in each area connects to the others to form the backbone.',
              },
            },
          ],
        },
        {
          type: 'table',
          caption: 'Routing protocol comparison',
          head: ['Protocol', 'Type', 'Main metric / selection'],
          rows: [
            ['RIP', 'Distance vector', 'Hop count'],
            ['OSPF', 'Link state', 'Cost'],
            ['EIGRP', 'Advanced distance vector', 'Bandwidth and delay by default'],
            ['BGP', 'Path vector', 'Path attributes and routing policies'],
            ['IS-IS', 'Link state', 'Cost'],
          ],
        },
      ],
    },
    {
      id: 'inter-vlan-routing',
      title: 'Inter-VLAN routing',
      blocks: [
        {
          type: 'p',
          text: 'Inter-VLAN routing is the process of allowing devices in different VLANs to communicate through a Layer 3 device, such as a router or Layer 3 switch.',
        },
        {
          type: 'p',
          text: 'Because VLANs create separate broadcast domains, a routing mechanism is required for communication between them.',
        },
        {
          type: 'p',
          text: 'Common methods include:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Router-on-a-stick',
              text: 'Uses one physical router interface with multiple logical subinterfaces to route traffic between VLANs.',
            },
            {
              term: 'Layer 3 switch',
              text: 'Uses Switched Virtual Interfaces (SVIs) to route traffic between VLANs directly.',
            },
          ],
        },
        {
          type: 'example',
          text: 'Allowing computers in VLAN 20 (Students) to communicate with servers in VLAN 10 (Administration).',
        },
      ],
    },
    {
      id: 'route-summarization',
      title: 'Route summarization',
      blocks: [
        {
          type: 'p',
          text: 'Route summarization is the process of combining multiple smaller network routes into one larger summarized route.',
        },
        {
          type: 'p',
          text: 'It reduces the size of routing tables and helps simplify routing information exchanged between routers.',
        },
        {
          type: 'example',
          text: 'Combining the following networks into one summarized route:',
        },
        {
          type: 'list',
          items: [
            '192.168.0.0/24',
            '192.168.1.0/24',
            '192.168.2.0/24',
            '192.168.3.0/24',
          ],
        },
        {
          type: 'p',
          text: 'These networks can be summarized as 192.168.0.0/22.',
        },
      ],
    },
    {
      id: 'policy-based-routing',
      title: 'Policy-based routing (PBR)',
      blocks: [
        {
          type: 'p',
          text: 'Policy-based routing (PBR) is a routing technique that allows network administrators to determine how packets are forwarded based on specific policies or conditions rather than relying only on the destination IP address.',
        },
        {
          type: 'p',
          text: 'Policies may consider:',
        },
        {
          type: 'list',
          items: [
            'Source IP address',
            'Destination IP address',
            'Application or protocol',
            'Traffic type',
            'Other packet characteristics supported by the device',
          ],
        },
        {
          type: 'example',
          text: 'Configuring a network so that employees’ traffic uses ISP 1 while guest network traffic uses ISP 2.',
        },
      ],
    },
    {
      id: 'fhrp',
      title: 'First Hop Redundancy Protocols (FHRP)',
      blocks: [
        {
          type: 'p',
          text: 'First Hop Redundancy Protocols (FHRP) are networking protocols that provide backup default gateways for devices within a local network.',
        },
        {
          type: 'p',
          text: 'They allow multiple routers to work together to provide gateway redundancy. If the active gateway becomes unavailable, another router can take over to maintain network connectivity.',
        },
        {
          type: 'example',
          text: 'Two routers are configured as redundant gateways so that computers can continue reaching other networks if one router fails.',
        },
      ],
    },
    {
      id: 'hsrp-vrrp',
      title: 'HSRP and VRRP',
      blocks: [
        {
          type: 'p',
          text: 'HSRP and VRRP are two commonly used First Hop Redundancy Protocols.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'HSRP (Hot Standby Router Protocol)',
              text: 'HSRP is a Cisco-developed gateway redundancy protocol that allows multiple routers to share a virtual IP address and virtual MAC address. One router operates as the active router, while another serves as the standby router and takes over if the active router fails.',
              example: 'Router A acts as the active gateway, while Router B is the standby gateway.',
            },
            {
              term: 'VRRP (Virtual Router Redundancy Protocol)',
              text: 'VRRP is an open-standard gateway redundancy protocol that allows multiple routers to share a virtual IP address. One router operates as the master router, while the other routers act as backup routers that can take over when the master becomes unavailable.',
              example: 'Router A acts as the master gateway, while Router B serves as a backup gateway.',
            },
          ],
        },
        {
          type: 'table',
          caption: 'HSRP vs. VRRP',
          head: ['Feature', 'HSRP', 'VRRP'],
          rows: [
            ['Full name', 'Hot Standby Router Protocol', 'Virtual Router Redundancy Protocol'],
            ['Standard', 'Cisco-developed', 'Open standard (IETF)'],
            ['Active device', 'Active router', 'Master router'],
            ['Backup device', 'Standby router', 'Backup router'],
            ['Virtual IP', 'Yes', 'Yes'],
            ['Purpose', 'Gateway redundancy', 'Gateway redundancy'],
          ],
        },
      ],
    },
    quiz(
      ['A router has no specific route for a packet. What does it use, if it has one?',
        ['The route with the most hops', 'The default route, 0.0.0.0/0', 'The newest route'], 1,
        'It matches every destination. A router without a default route drops the packet.'],
      ['A Cisco router learns the same network through OSPF (110) and RIP (120). Which route does it use?',
        ['The one from OSPF', 'The one from RIP', 'Both in turn'], 0,
        'The numbers are administrative distances, and the lower one is trusted more.'],
      ['Which protocol connects the networks of internet providers?',
        ['RIP', 'OSPF', 'BGP'], 2,
        'BGP exchanges routes between autonomous systems. RIP and OSPF work inside one organization.'],
      ['How does RIP decide which path is best?',
        ['By bandwidth', 'By the number of routers on the way', 'By delay'], 1,
        'It counts hops, even when the path with fewer hops is slower.'],
      ['Two routers share one virtual gateway address with HSRP or VRRP. Why?',
        ['The internet gets twice as fast', 'The routers are hidden from attackers', 'Devices keep their gateway when one router fails'], 2,
        'The other router takes over the same address, so nothing has to change on the devices.'],
    ),
  ],
}
