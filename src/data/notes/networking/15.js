import anycastDiagram from '../../../assets/networking/diagrams/anycast.svg'
import dockerBridgeDiagram from '../../../assets/networking/diagrams/docker-bridge.svg'
import iacDiagram from '../../../assets/networking/diagrams/iac.svg'
import kubernetesServiceDiagram from '../../../assets/networking/diagrams/kubernetes-service.svg'
import mplsDiagram from '../../../assets/networking/diagrams/mpls.svg'
import multicastDiagram from '../../../assets/networking/diagrams/multicast.svg'
import nfvDiagram from '../../../assets/networking/diagrams/nfv.svg'
import overlayUnderlayDiagram from '../../../assets/networking/diagrams/overlay-underlay.svg'
import sdWanDiagram from '../../../assets/networking/diagrams/sd-wan.svg'
import sdnDiagram from '../../../assets/networking/diagrams/sdn.svg'
import vpcDiagram from '../../../assets/networking/diagrams/vpc.svg'
import vxlanDiagram from '../../../assets/networking/diagrams/vxlan.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'How modern networks are controlled by software, extended into the cloud, and connected to containers.',
  sections: [
    {
      id: 'sdn',
      title: 'Software Defined Networking (SDN)',
      blocks: [
        {
          type: 'p',
          text: 'Software-defined networking (SDN) separates the part of a network that makes decisions from the part that moves the traffic. A central software controller then manages many devices together.',
        },
        {
          type: 'image',
          diagram: true,
          src: sdnDiagram,
          width: 540,
          height: 288,
          alt: 'Network applications talk to an SDN controller through the northbound API. The controller decides and instructs three switches through the southbound API, and the switches only forward.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Control plane',
              text: 'Decides where traffic should go. In SDN, this is moved to the controller.',
            },
            {
              term: 'Data plane',
              text: 'Forwards the packets. It stays in the switches and routers.',
            },
            {
              term: 'Northbound API',
              text: 'Connects the controller to applications, often as a REST API.',
            },
            {
              term: 'Southbound API',
              text: 'Connects the controller to the devices, for example with OpenFlow or NETCONF.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An administrator creates one security rule in the controller, and it is applied to 200 switches within minutes.',
        },
        {
          type: 'callout',
          title: 'Protect the controller',
          text: 'The controller can change the whole network. Run more than one for reliability, and strictly limit who can reach it.',
        },
      ],
    },
    {
      id: 'nfv',
      title: 'Network Function Virtualization (NFV)',
      blocks: [
        {
          type: 'p',
          text: 'Network function virtualization (NFV) runs network functions, such as firewalls, routers and load balancers, as software on standard servers instead of on special hardware.',
        },
        {
          type: 'image',
          diagram: true,
          src: nfvDiagram,
          width: 540,
          height: 276,
          alt: 'Traditionally, the firewall, router and load balancer are three separate devices. With NFV, all three run as software on one standard server.',
        },
        {
          type: 'p',
          text: 'Each function is called a virtual network function (VNF). It can be started, copied or moved like other software.',
        },
        {
          type: 'example',
          text: 'An internet provider gives a new customer a virtual firewall in minutes instead of delivering a device.',
        },
        {
          type: 'callout',
          title: 'SDN or NFV?',
          text: 'SDN changes how a network is controlled. NFV changes what its functions run on. They are different ideas and are often used together.',
        },
      ],
    },
    {
      id: 'cloud-networking',
      title: 'Cloud networking',
      blocks: [
        {
          type: 'p',
          text: 'Cloud networking uses networks, or network services, that run in a cloud provider’s data centers. You create them through a web page, command or code, and usually pay for what you use.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Public cloud',
              text: 'Shared infrastructure from a provider such as AWS, Microsoft Azure or Google Cloud.',
            },
            {
              term: 'Private cloud',
              text: 'Cloud infrastructure used by a single organization.',
            },
            {
              term: 'Hybrid cloud',
              text: 'A combination of a private environment and a public cloud, connected by a VPN or a private line.',
            },
            {
              term: 'Multicloud',
              text: 'Services from more than one cloud provider.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A school keeps student records on its own servers, runs its website in the cloud and connects the two with a site-to-site VPN.',
        },
        {
          type: 'callout',
          title: 'Shared responsibility',
          text: 'The provider protects its buildings, hardware and base network. You are still responsible for your own settings, accounts and data. Many cloud data leaks come from wrong settings on the customer’s side.',
        },
      ],
    },
    {
      id: 'vpc',
      title: 'Virtual Private Cloud (VPC)',
      blocks: [
        {
          type: 'p',
          text: 'A virtual private cloud (VPC) is a private, isolated network that you create inside a public cloud. You choose its IP range, subnets, routes and security rules. Azure calls it a virtual network (VNet).',
        },
        {
          type: 'image',
          diagram: true,
          src: vpcDiagram,
          width: 540,
          height: 276,
          alt: 'A VPC with the range 10.0.0.0/16 has an internet gateway, a public subnet with a web server and a NAT gateway, and a private subnet with a database. The web server can reach the database, and the database reaches the internet only through the NAT gateway.',
        },
        {
          type: 'p',
          text: 'These are the parts in AWS. Other providers have similar ones:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Public subnet',
              text: 'Has a route to the internet gateway.',
            },
            {
              term: 'Private subnet',
              text: 'Has no direct route to the internet.',
            },
            {
              term: 'NAT gateway',
              text: 'Lets private servers start connections to the internet, for example for updates, but not receive them.',
            },
            {
              term: 'Security group',
              text: 'Works like a stateful firewall around a server.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An online shop puts its web servers in a public subnet and its database in a private one that only the web servers can reach.',
        },
        {
          type: 'callout',
          title: 'Plan the IP range',
          text: 'Choose ranges that do not overlap with your office or with other VPCs. Networks with overlapping addresses are difficult to connect later.',
        },
      ],
    },
    {
      id: 'vlan-vxlan',
      title: 'VLAN and VXLAN',
      blocks: [
        {
          type: 'p',
          text: 'A VLAN divides one Layer 2 network into separate logical networks. VXLAN (Virtual Extensible LAN) does a similar job for large data centers: it carries Layer 2 frames across a Layer 3 network.',
        },
        {
          type: 'p',
          text: 'It wraps the original Ethernet frame in a UDP packet. The devices that add and remove this wrapping are called VTEPs (VXLAN tunnel endpoints).',
        },
        {
          type: 'image',
          diagram: true,
          src: vxlanDiagram,
          width: 540,
          height: 212,
          alt: 'The original Ethernet frame is wrapped in new Ethernet, IP and UDP headers and a VXLAN header with the VNI. The frame inside is not changed.',
        },
        {
          type: 'table',
          caption: 'Comparing VLAN and VXLAN',
          head: ['Feature', 'VLAN', 'VXLAN'],
          rows: [
            ['Identifier', '12-bit VLAN ID', '24-bit VNI'],
            ['Number of networks', '4,094', 'About 16 million'],
            ['Crosses routers', 'No', 'Yes'],
            ['Standard', 'IEEE 802.1Q', 'RFC 7348, UDP port 4789'],
            ['Extra size per frame', '4 bytes', 'About 50 bytes'],
          ],
        },
        {
          type: 'example',
          text: 'A virtual machine moves to another building of a data center and keeps its IP address, because VXLAN extends its network there.',
        },
        {
          type: 'callout',
          title: 'Two things to check',
          text: 'Because VXLAN makes packets larger, raise the MTU on the network that carries it. VXLAN does not encrypt anything by itself.',
        },
      ],
    },
    {
      id: 'mpls',
      title: 'MPLS',
      blocks: [
        {
          type: 'p',
          text: 'MPLS (Multiprotocol Label Switching) forwards packets by short labels instead of looking up the destination IP address at every router. Providers use it to build private networks for customers and to control the path of traffic.',
        },
        {
          type: 'image',
          diagram: true,
          src: mplsDiagram,
          width: 540,
          height: 190,
          alt: 'An edge router adds label 17 to a packet. Two core routers swap the label to 42 and then 30, and the last edge router removes it.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'The first edge router adds a label to the packet (push).',
            'Each core router reads the label and replaces it (swap).',
            'The label is removed at the end of the path (pop), often by the router just before the last one.',
          ],
        },
        {
          type: 'example',
          text: 'A bank connects 50 branches through one provider’s MPLS network, with priority for its voice calls.',
        },
        {
          type: 'callout',
          title: 'Private is not encrypted',
          text: 'An MPLS VPN keeps customers apart, but it does not encrypt their traffic. Add IPsec or TLS for sensitive data. MPLS is sometimes called Layer 2.5, because its label sits between the Layer 2 and Layer 3 headers.',
        },
      ],
    },
    {
      id: 'wan-optimization',
      title: 'WAN optimization',
      blocks: [
        {
          type: 'p',
          text: 'WAN optimization is a group of methods that make applications work better over slow or distant links between sites.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Caching',
              text: 'Keeps a local copy of files that people use often.',
            },
            {
              term: 'Compression',
              text: 'Makes data smaller before sending it.',
            },
            {
              term: 'Deduplication',
              text: 'Sends repeated data only once and uses a short reference afterwards.',
            },
            {
              term: 'Protocol optimization',
              text: 'Reduces the number of messages that must travel back and forth.',
            },
            {
              term: 'Traffic shaping',
              text: 'Gives important applications priority on the link.',
            },
          ],
        },
        {
          type: 'example',
          text: 'The first person in a branch downloads a 500 MB update from the main office. The other 40 computers receive it from the local cache.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Encrypted data can hardly be compressed or deduplicated. These methods also cannot remove the delay caused by distance. They only reduce how often you have to wait for it.',
        },
      ],
    },
    {
      id: 'sd-wan',
      title: 'SD-WAN',
      blocks: [
        {
          type: 'p',
          text: 'SD-WAN (software-defined wide area network) uses central software to manage the connections between sites. It can use several types of link together and choose the best one for each application.',
        },
        {
          type: 'image',
          diagram: true,
          src: sdWanDiagram,
          width: 540,
          height: 226,
          alt: 'A branch has an SD-WAN device managed by a controller. It uses MPLS, broadband and 4G or 5G links to reach the main office and cloud apps.',
        },
        {
          type: 'p',
          text: 'The device keeps measuring latency, jitter and loss on each link, and moves traffic when a link becomes slow or fails. The tunnels between sites are normally encrypted.',
        },
        {
          type: 'example',
          text: 'Video calls move from a slow broadband link to 5G in the middle of a meeting, without anyone changing a setting.',
        },
        {
          type: 'callout',
          title: 'SD-WAN and MPLS',
          text: 'SD-WAN does not have to replace MPLS. It can use MPLS as one of its links, or use cheaper internet links instead, which usually come without the performance guarantees of MPLS.',
        },
      ],
    },
    {
      id: 'ipv6-routing',
      title: 'IPv6 routing',
      blocks: [
        {
          type: 'p',
          text: 'IPv6 routing works like IPv4 routing: routers use the most specific matching route to a destination. The addresses are longer, and the routing protocols have versions that support IPv6.',
        },
        {
          type: 'table',
          caption: 'Routing protocols for IPv4 and IPv6',
          head: ['IPv4', 'IPv6'],
          rows: [
            ['RIPv2', 'RIPng'],
            ['OSPFv2', 'OSPFv3'],
            ['EIGRP', 'EIGRP for IPv6'],
            ['IS-IS', 'IS-IS with IPv6 support'],
            ['BGP-4', 'BGP-4 with multiprotocol extensions (MP-BGP)'],
          ],
        },
        {
          type: 'p',
          text: 'Some things are different from IPv4:',
        },
        {
          type: 'list',
          items: [
            'The default route is ::/0 instead of 0.0.0.0/0.',
            'Routing protocols usually use link-local addresses, which start with fe80, as the next hop.',
            'Routers announce the network to devices with Router Advertisements.',
            'Routers never split (fragment) IPv6 packets. Only the sender can.',
          ],
        },
        {
          type: 'example',
          text: 'The route 2001:db8:20::/48 via fe80::2 sends all traffic for that network to the neighbor router with the address fe80::2.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'On many Cisco routers, IPv6 forwarding must be turned on with the command ipv6 unicast-routing. IPv6 also needs its own firewall rules, because rules written for IPv4 do not protect it.',
        },
      ],
    },
    {
      id: 'multicast-routing',
      title: 'Multicast routing',
      blocks: [
        {
          type: 'p',
          text: 'Multicast routing delivers one stream of data to many receivers that asked for it. The sender sends one copy, and routers copy it only where the paths separate.',
        },
        {
          type: 'image',
          diagram: true,
          src: multicastDiagram,
          width: 540,
          height: 216,
          alt: 'A video source sends one copy to a router. The router sends it to the two devices that joined the group, but not to the one that didn’t.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Multicast addresses',
              text: '224.0.0.0 to 239.255.255.255 in IPv4, and addresses that start with ff in IPv6.',
            },
            {
              term: 'IGMP and MLD',
              text: 'Let devices tell their router that they want to join a group. IGMP is for IPv4 and MLD is for IPv6.',
            },
            {
              term: 'PIM (Protocol Independent Multicast)',
              text: 'Used between routers to build the path from the source to the receivers.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A school broadcasts a live event to 300 computers. With multicast, the server sends one stream instead of 300.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Multicast works inside networks that are set up for it. The public internet generally does not carry it, so services such as YouTube and Netflix use unicast.',
        },
      ],
    },
    {
      id: 'anycast-routing',
      title: 'Anycast routing',
      blocks: [
        {
          type: 'p',
          text: 'In anycast routing, several servers in different places share the same IP address. Routers send each user to the nearest one, as measured by the routing protocol.',
        },
        {
          type: 'image',
          diagram: true,
          src: anycastDiagram,
          width: 540,
          height: 232,
          alt: 'Users in Manila, Paris and New York all send traffic to 192.0.2.53. Each one reaches a different server, in Asia, Europe or the US, that uses that same address.',
        },
        {
          type: 'p',
          text: 'If one location fails, its route is withdrawn and users are sent to the next nearest. Anycast also spreads a DDoS attack over many locations.',
        },
        {
          type: 'example',
          text: 'Public DNS services such as 8.8.8.8 and 1.1.1.1 answer from many cities around the world with the same address.',
        },
        {
          type: 'callout',
          title: 'What “nearest” means',
          text: 'The nearest server is the one with the best route according to BGP. It is not always the one at the shortest distance on a map.',
        },
      ],
    },
    {
      id: 'bgp-management',
      title: 'BGP route management',
      blocks: [
        {
          type: 'p',
          text: 'BGP route management means controlling which routes a network accepts, prefers and announces to others. BGP connects the large networks of the internet, called autonomous systems, over TCP port 179.',
        },
        {
          type: 'p',
          text: 'When BGP knows several routes to the same network, it compares their attributes in a fixed order. These are the first steps on a Cisco router:',
        },
        {
          type: 'table',
          caption: 'How BGP chooses a route (simplified)',
          head: ['Order', 'Attribute', 'Preferred'],
          rows: [
            ['1', 'Weight (Cisco only)', 'Highest'],
            ['2', 'Local preference', 'Highest'],
            ['3', 'Created by this router', 'Yes'],
            ['4', 'AS path', 'Shortest'],
            ['5', 'Origin', 'IGP, then EGP, then incomplete'],
            ['6', 'MED', 'Lowest'],
          ],
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Local preference',
              text: 'Chooses how traffic leaves your network.',
            },
            {
              term: 'AS path prepending',
              text: 'Makes a path look longer, so others prefer a different way into your network.',
            },
            {
              term: 'Prefix filtering',
              text: 'Accepts and announces only the routes that you expect.',
            },
            {
              term: 'RPKI',
              text: 'Checks whether a network is allowed to announce an address range.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A company has two providers. It gives routes from the faster one a local preference of 200, above the default of 100, so outgoing traffic uses that provider.',
        },
        {
          type: 'callout',
          title: 'Why filtering matters',
          text: 'BGP was built on trust. A wrong announcement, by accident (a route leak) or on purpose (a hijack), can send internet traffic to the wrong place.',
        },
      ],
    },
    {
      id: 'network-automation',
      title: 'Network automation',
      blocks: [
        {
          type: 'p',
          text: 'Network automation uses software to configure, test and manage network devices instead of typing the same commands on each one. It saves time and reduces mistakes.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Ansible',
              text: 'Applies settings to many devices from simple text files (playbooks).',
            },
            {
              term: 'Python',
              text: 'A programming language that is popular for network scripts, with libraries such as Netmiko and NAPALM.',
            },
            {
              term: 'NETCONF and RESTCONF',
              text: 'Standard ways for programs to read and change settings. NETCONF usually runs over SSH, and RESTCONF over HTTPS.',
            },
            {
              term: 'YANG',
              text: 'A language that describes how the settings are organized.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A script adds a new VLAN to 80 switches in a few minutes and reports any switch that did not answer.',
        },
        {
          type: 'callout',
          title: 'Test first',
          text: 'Automation also spreads mistakes quickly. Try a change in a laboratory or on one device first, and never write passwords inside scripts.',
        },
      ],
    },
    {
      id: 'iac',
      title: 'Infrastructure as Code',
      blocks: [
        {
          type: 'p',
          text: 'Infrastructure as Code (IaC) means describing networks, servers and other infrastructure in text files, and letting a tool build them from those files.',
        },
        {
          type: 'image',
          diagram: true,
          src: iacDiagram,
          width: 540,
          height: 166,
          alt: 'Infrastructure code is written, reviewed in version control, previewed as a plan and then applied. A later change starts again with editing the code.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Declarative',
              text: 'You describe the result you want, and the tool works out the steps. Terraform, OpenTofu and AWS CloudFormation work this way.',
            },
            {
              term: 'Imperative',
              text: 'You write the exact steps, as in a script.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A team builds a test copy of its whole cloud network from the same files, uses it for a day and then deletes it.',
        },
        {
          type: 'callout',
          title: 'Good practice',
          text: 'Keep the files in version control such as Git, so every change is reviewed and can be undone. Never store passwords or keys in them.',
        },
      ],
    },
    {
      id: 'container-networking',
      title: 'Container networking',
      blocks: [
        {
          type: 'p',
          text: 'A container is a package with an application and everything it needs, which shares the operating system kernel of its host. Container networking is how containers communicate with each other, their host and the outside.',
        },
        {
          type: 'p',
          text: 'On Linux, it is built from these parts:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Network namespace',
              text: 'Gives each container its own separate network interfaces, IP address and routing table.',
            },
            {
              term: 'Virtual Ethernet pair',
              text: 'Works like a virtual cable between the container and its host.',
            },
            {
              term: 'Bridge',
              text: 'Works like a virtual switch that connects the containers on one host.',
            },
            {
              term: 'Overlay network',
              text: 'Connects containers on different hosts.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A website and its database run in two containers on one server. They talk over a private virtual network, and only the website can be reached from outside.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Containers are created and removed often, and their IP addresses change. Use names instead of IP addresses to connect them.',
        },
      ],
    },
    {
      id: 'kubernetes-networking',
      title: 'Kubernetes networking',
      blocks: [
        {
          type: 'p',
          text: 'Kubernetes runs containers across a group of computers called nodes. It puts containers into pods, and every pod receives its own IP address. By default, every pod can reach every other pod, on any node, without NAT.',
        },
        {
          type: 'p',
          text: 'Pods come and go, so clients connect to a Service, which keeps one stable address and shares the traffic between the pods behind it:',
        },
        {
          type: 'image',
          diagram: true,
          src: kubernetesServiceDiagram,
          width: 540,
          height: 268,
          alt: 'A client in the cluster connects to a Service at 10.96.0.20. The Service sends the traffic to three pods, two on node 1 and one on node 2.',
        },
        {
          type: 'table',
          caption: 'Ways to reach an application',
          head: ['Object', 'What it does'],
          rows: [
            ['ClusterIP Service', 'Gives an address that works only inside the cluster (the default)'],
            ['NodePort Service', 'Opens a port, normally 30000 to 32767, on every node'],
            ['LoadBalancer Service', 'Asks the cloud provider for an external load balancer'],
            ['Ingress or Gateway API', 'Sends web traffic to the right Service by host name or path'],
          ],
        },
        {
          type: 'example',
          text: 'One of three web pods crashes. Kubernetes starts a new one with a new IP address, and users notice nothing because the Service address stays the same.',
        },
        {
          type: 'callout',
          title: 'Security note',
          text: 'Because all pods can talk to each other by default, use network policies to allow only the traffic you need. They work only if the network plugin supports them, as Calico and Cilium do.',
        },
      ],
    },
    {
      id: 'docker-networking',
      title: 'Docker networking',
      blocks: [
        {
          type: 'p',
          text: 'Docker is a popular tool for running containers. It connects them with network drivers, and you choose one for each network.',
        },
        {
          type: 'table',
          caption: 'Docker network drivers',
          head: ['Driver', 'What it does'],
          rows: [
            ['bridge', 'A private network on one host (the default)'],
            ['host', 'The container uses the host’s network directly'],
            ['none', 'No connection to any network'],
            ['overlay', 'Connects containers on several Docker hosts'],
            ['macvlan', 'Gives a container its own MAC address on the physical network'],
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: dockerBridgeDiagram,
          width: 540,
          height: 248,
          alt: 'A browser connects to port 8080 of a Docker host. The traffic passes through the bridge to the web container on port 80. The database container is on the same bridge but is not published.',
        },
        {
          type: 'p',
          text: 'Containers on a bridge network can reach the outside, but other devices normally reach a container only if you publish a port. With -p 8080:80, port 8080 on the host leads to port 80 in the container.',
        },
        {
          type: 'example',
          text: 'After docker network create school, two containers started on that network can reach each other by name, such as web and db. This does not work on the default bridge.',
        },
        {
          type: 'callout',
          title: 'Security note',
          text: 'A published port is open on all of the host’s addresses by default, and on Linux it can bypass firewall tools such as ufw. For local use only, publish 127.0.0.1:8080:80 instead of 8080:80.',
        },
      ],
    },
    {
      id: 'network-virtualization',
      title: 'Network virtualization',
      blocks: [
        {
          type: 'p',
          text: 'Network virtualization separates logical networks from the physical equipment. Several isolated networks can share the same hardware, or several physical networks can look like one.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'VLAN',
              text: 'Divides a switch into separate Layer 2 networks.',
            },
            {
              term: 'VRF (Virtual Routing and Forwarding)',
              text: 'Gives one router several separate routing tables.',
            },
            {
              term: 'Virtual switch',
              text: 'Connects the virtual machines inside a server.',
            },
            {
              term: 'VXLAN',
              text: 'Extends Layer 2 networks across a Layer 3 network.',
            },
          ],
        },
        {
          type: 'example',
          text: 'With VRF, a provider carries two customers on one router, and both can use 192.168.1.0/24 without a conflict.',
        },
        {
          type: 'callout',
          title: 'Network virtualization or NFV?',
          text: 'Network virtualization creates virtual networks. NFV creates virtual devices, such as a firewall, that work inside networks.',
        },
      ],
    },
    {
      id: 'overlay-underlay',
      title: 'Overlay and underlay networks',
      blocks: [
        {
          type: 'p',
          text: 'An underlay is the real network of cables, switches and routers that carries the packets. An overlay is a virtual network built on top of it with tunnels.',
        },
        {
          type: 'image',
          diagram: true,
          src: overlayUnderlayDiagram,
          width: 540,
          height: 230,
          alt: 'In the overlay, VM A and VM B appear to share one virtual network. In the underlay, their traffic really travels from host 1 through two routers to host 2.',
        },
        {
          type: 'table',
          caption: 'Comparing the two',
          head: ['Feature', 'Underlay', 'Overlay'],
          rows: [
            ['Made of', 'Physical devices and links', 'Tunnels, in software or hardware'],
            ['Its job', 'Move packets between hosts reliably', 'Give each group its own network'],
            ['Examples', 'Ethernet, OSPF, BGP', 'VXLAN, VPNs, SD-WAN'],
          ],
        },
        {
          type: 'example',
          text: 'Two virtual machines in different buildings believe they are on the same switch. VXLAN carries their traffic across the routers in between.',
        },
        {
          type: 'callout',
          title: 'When you troubleshoot',
          text: 'Check the underlay first. If the real network has a problem, every overlay on it does too. A common fault is an MTU that is too small, so ping works but large transfers fail.',
        },
      ],
    },
    quiz(
      ['What does SDN move from the switches to a central controller?',
        ['The data plane', 'The control plane', 'The cables'], 1,
        'The controller decides where traffic goes. The switches keep the data plane and forward it.'],
      ['Where does the database of an online shop belong in a VPC?',
        ['In a private subnet', 'In a public subnet', 'On the internet gateway'], 0,
        'Only the web servers need to reach it, so it gets no direct route to the internet.'],
      ['Why do large data centers use VXLAN and not only VLANs?',
        ['It encrypts the traffic', 'It makes the frames smaller', 'It allows far more networks, and they can cross routers'], 2,
        'There are about 16 million VXLANs, but only 4,094 VLANs. Frames get larger, and nothing is encrypted by itself.'],
      ['In Kubernetes, why do clients connect to a Service and not directly to a pod?',
        ['Pods have no IP address', 'The Service keeps its address when pods are replaced', 'Pods can only be reached with Docker'], 1,
        'Each new pod gets a new address. The Service also shares the traffic between the pods.'],
      ['What does -p 8080:80 do in Docker?',
        ['It opens ports 80 to 8080', 'It blocks both ports', 'It leads port 8080 of the host to port 80 of the container'], 2,
        'The host comes first. Without a published port, other devices normally cannot reach the container.'],
    ),
  ],
}
