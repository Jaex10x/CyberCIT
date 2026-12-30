import bridgeImage from '../../../assets/networking/bridge.webp'
import ethernetCablesImage from '../../../assets/networking/ethernet-cables.webp'
import fiberOpticCablesImage from '../../../assets/networking/fiber-optic-cables.webp'
import firewallImage from '../../../assets/networking/firewall.webp'
import gatewayImage from '../../../assets/networking/gateway.webp'
import hubImage from '../../../assets/networking/hub.webp'
import loadBalancerImage from '../../../assets/networking/load-balancer.webp'
import modemImage from '../../../assets/networking/modem.webp'
import nicImage from '../../../assets/networking/nic.webp'
import patchPanelImage from '../../../assets/networking/patch-panel.webp'
import proxyServerImage from '../../../assets/networking/proxy-server.webp'
import repeaterImage from '../../../assets/networking/repeater.webp'
import rj45ConnectorsImage from '../../../assets/networking/rj45-connectors.webp'
import routerImage from '../../../assets/networking/router.webp'
import sfpModulesImage from '../../../assets/networking/sfp-modules.webp'
import switchImage from '../../../assets/networking/switch.webp'
import wapImage from '../../../assets/networking/wap.webp'
import { quiz } from '../blocks.js'

export default {
  summary:
    'The devices that connect networks and move their traffic, and the cables, connectors and modules that link them together.',
  sections: [
    {
      id: 'router',
      part: 'Network devices',
      partIntro:
        'Network devices are hardware components used to connect computers and other devices, manage network traffic, transmit data, and establish communication between different networks.',
      title: 'Router',
      blocks: [
        {
          type: 'p',
          text: 'A router is a networking device that connects two or more different networks and forwards data packets between them using IP addresses. It determines the appropriate path for data to reach its destination.',
        },
        { type: 'example', text: 'A home Wi-Fi router connecting devices to the internet.' },
        {
          type: 'image',
          src: routerImage,
          width: 598,
          height: 171,
          alt: 'A black MikroTik router with one SFP+ port and ten Ethernet ports.',
        },
      ],
    },
    {
      id: 'switch',
      title: 'Switch',
      blocks: [
        {
          type: 'p',
          text: 'A switch is a networking device that connects multiple devices within a Local Area Network (LAN). It uses MAC addresses to forward data to the correct destination device.',
        },
        { type: 'example', text: 'Connecting multiple computers in a school computer laboratory.' },
        {
          type: 'image',
          src: switchImage,
          width: 530,
          height: 174,
          alt: 'A 24-port TP-Link switch with two rows of numbered Ethernet ports.',
        },
      ],
    },
    {
      id: 'hub',
      title: 'Hub',
      blocks: [
        {
          type: 'p',
          text: 'A hub is a basic networking device that connects multiple computers in a network. It receives incoming data and sends it to all connected ports without identifying the intended recipient.',
        },
        { type: 'example', text: 'Connecting several computers in an older Ethernet network.' },
        {
          type: 'image',
          src: hubImage,
          width: 596,
          height: 327,
          alt: 'A blue NETGEAR Ethernet hub with eight numbered ports.',
        },
      ],
    },
    {
      id: 'bridge',
      title: 'Bridge',
      blocks: [
        {
          type: 'p',
          text: 'A bridge is a networking device that connects two or more LAN segments and filters network traffic using MAC addresses to reduce unnecessary data transmission.',
        },
        { type: 'example', text: 'Connecting two sections of an office network.' },
        {
          type: 'image',
          src: bridgeImage,
          width: 690,
          height: 485,
          alt: 'A bridge connecting two LAN segments, Segment A and Segment B, with two computers on each.',
        },
      ],
    },
    {
      id: 'repeater',
      title: 'Repeater',
      blocks: [
        {
          type: 'p',
          text: 'A repeater is a networking device that regenerates or retransmits signals to extend the distance that data can travel through a network.',
        },
        { type: 'example', text: 'Extending a network connection to a distant area.' },
        {
          type: 'image',
          src: repeaterImage,
          width: 787,
          height: 746,
          alt: 'A small black Gigabit Ethernet repeater with a power socket and one Ethernet port.',
        },
      ],
    },
    {
      id: 'modem',
      title: 'Modem',
      blocks: [
        {
          type: 'p',
          text: 'A modem is a device that modulates and demodulates signals to enable data communication over a service provider’s transmission medium. Some modern internet devices combine modem and router functions.',
        },
        { type: 'example', text: 'A modem used to establish an internet connection through an ISP.' },
        {
          type: 'image',
          src: modemImage,
          width: 519,
          height: 470,
          alt: 'A white Zyxel modem with a green fiber (PON) port, a yellow LAN port, a power socket and an on/off button.',
        },
      ],
    },
    {
      id: 'wap',
      title: 'Wireless Access Point (WAP)',
      blocks: [
        {
          type: 'p',
          text: 'A Wireless Access Point (WAP) is a networking device that allows wireless devices to connect to a wired network using Wi-Fi technology.',
        },
        { type: 'example', text: 'A ceiling-mounted access point providing Wi-Fi coverage throughout a school building.' },
        {
          type: 'image',
          src: wapImage,
          width: 981,
          height: 800,
          alt: 'A round white wireless access point with a blue light ring, mounted on a ceiling.',
        },
      ],
    },
    {
      id: 'nic',
      title: 'Network Interface Card (NIC)',
      blocks: [
        {
          type: 'p',
          text: 'A Network Interface Card (NIC) is a hardware component that enables a computer or device to connect to a network through wired Ethernet or wireless technology.',
        },
        { type: 'example', text: 'An Ethernet port or Wi-Fi adapter in a laptop.' },
        {
          type: 'image',
          src: nicImage,
          width: 781,
          height: 492,
          alt: 'A green network interface card with an Ethernet port on its metal bracket and a connector that plugs into a computer’s motherboard.',
        },
      ],
    },
    {
      id: 'firewall',
      title: 'Firewall',
      blocks: [
        {
          type: 'p',
          text: 'A firewall is a network security system that monitors and filters incoming and outgoing network traffic based on predefined security rules. It helps prevent unauthorized access and network threats.',
        },
        { type: 'example', text: 'Blocking suspicious connections from accessing an organization’s network.' },
        {
          type: 'image',
          src: firewallImage,
          width: 1006,
          height: 408,
          alt: 'A Cisco ASA 5505 firewall with status lights for its eight ports.',
        },
      ],
    },
    {
      id: 'gateway',
      title: 'Gateway',
      blocks: [
        {
          type: 'p',
          text: 'A gateway is a networking device or system that connects different networks and can translate between different communication protocols or architectures. It serves as an entry and exit point for network traffic.',
        },
        { type: 'example', text: 'A gateway connecting an internal company network to an external network.' },
        {
          type: 'image',
          src: gatewayImage,
          width: 851,
          height: 700,
          alt: 'A gateway in the center, with arrows coming in from an internal network and a private network, and going out to the internet and an external network.',
        },
      ],
    },
    {
      id: 'load-balancer',
      title: 'Load balancer',
      blocks: [
        {
          type: 'p',
          text: 'A load balancer is a device or software application that distributes incoming network traffic across multiple servers to improve performance, availability, and reliability.',
        },
        { type: 'example', text: 'Distributing website visitors across several web servers.' },
        {
          type: 'image',
          src: loadBalancerImage,
          width: 651,
          height: 578,
          alt: 'Requests from four client devices reach a load balancer, which spreads them across four servers.',
        },
      ],
    },
    {
      id: 'proxy-server',
      title: 'Proxy server',
      blocks: [
        {
          type: 'p',
          text: 'A proxy server acts as an intermediary between a client and another server. It forwards requests and responses and can provide caching, filtering, privacy, and access control.',
        },
        { type: 'example', text: 'A school proxy server restricting access to certain websites.' },
        {
          type: 'image',
          src: proxyServerImage,
          width: 876,
          height: 341,
          alt: 'A client reaches the internet through a proxy server. The direct path from the client to the internet is blocked.',
        },
      ],
    },
    {
      id: 'patch-panel',
      part: 'Networking infrastructure and accessories',
      partIntro:
        'These are physical components and materials used to build, organize, and maintain network connections.',
      title: 'Patch panel',
      blocks: [
        {
          type: 'p',
          text: 'A patch panel is a hardware component used to organize and manage network cables in a centralized location. It provides connection points between permanent network cabling and networking equipment.',
        },
        { type: 'example', text: 'Organizing Ethernet connections in a school’s server room.' },
        {
          type: 'image',
          src: patchPanelImage,
          width: 500,
          height: 256,
          alt: 'A black 24-port Cat 6 patch panel with numbered ports.',
        },
      ],
    },
    {
      id: 'ethernet-cables',
      title: 'Ethernet cables',
      blocks: [
        {
          type: 'p',
          text: 'Ethernet cables are physical network cables used to connect devices within a wired LAN. They transmit data using electrical signals through twisted pairs of copper wires.',
        },
        { type: 'example', text: 'Connecting a desktop computer to a network switch using a Cat6 cable.' },
        {
          type: 'image',
          src: ethernetCablesImage,
          width: 700,
          height: 585,
          alt: 'Two ends of a blue Cat 6 Ethernet cable with clear RJ45 plugs.',
        },
      ],
    },
    {
      id: 'fiber-optic-cables',
      title: 'Fiber optic cables',
      blocks: [
        {
          type: 'p',
          text: 'Fiber optic cables are network cables that transmit data using pulses of light through thin strands of glass or plastic fibers. They support high-speed communication over long distances with low signal loss.',
        },
        { type: 'example', text: 'Fiber optic cables used for high-speed internet connections.' },
        {
          type: 'image',
          src: fiberOpticCablesImage,
          width: 796,
          height: 517,
          alt: 'A cutaway fiber optic cable showing the outer jacket, the colored inner tubes and the thin glass fibers.',
        },
      ],
    },
    {
      id: 'rj45-connectors',
      title: 'RJ45 connectors',
      blocks: [
        {
          type: 'p',
          text: 'RJ45 connectors, commonly called RJ45 plugs, are modular connectors commonly used to terminate twisted-pair Ethernet cables. They provide a physical connection between network cables and Ethernet ports.',
        },
        { type: 'example', text: 'The transparent plastic connector attached to the end of an Ethernet cable.' },
        {
          type: 'image',
          src: rj45ConnectorsImage,
          width: 767,
          height: 800,
          alt: 'A clear plastic RJ45 connector with eight gold-colored contacts.',
        },
      ],
    },
    {
      id: 'sfp-modules',
      title: 'SFP modules',
      blocks: [
        {
          type: 'p',
          text: 'SFP (Small Form-factor Pluggable) modules are compact, removable transceivers inserted into compatible switches, routers, and other networking devices. They provide network connections through fiber optic cables or, with appropriate modules, copper cables.',
        },
        { type: 'example', text: 'Using an SFP fiber optic module to connect two network switches over a long distance.' },
        {
          type: 'image',
          src: sfpModulesImage,
          width: 1032,
          height: 800,
          alt: 'A metal StarTech.com SFP module with two fiber ports at the front.',
        },
      ],
    },
    quiz(
      ['Which device uses MAC addresses to send data only where it has to go?',
        ['Hub', 'Switch', 'Repeater'], 1,
        'A hub copies everything to all ports, and a repeater only makes the signal reach further.'],
      ['A school wants laptops to join its wired network over Wi-Fi. What does it need?',
        ['An access point', 'A patch panel', 'A load balancer'], 0,
        'An access point connects wireless devices to a wired network.'],
      ['A website runs on four servers. What spreads the visitors over them?',
        ['A modem', 'A bridge', 'A load balancer'], 2,
        'If one server gets slow or fails, the others take over its visitors.'],
      ['Two switches are 2 kilometers apart. How do you connect them?',
        ['With a Cat6 cable and RJ45 plugs', 'With fiber optic cable and SFP modules', 'With a USB cable'], 1,
        'Light travels far through fiber and loses little. A copper Ethernet cable reaches only 100 meters.'],
      ['What is a patch panel for?',
        ['It blocks dangerous traffic', 'It gives devices their IP addresses', 'It keeps cable connections organized in one place'], 2,
        'It joins the fixed cables of a building to the network equipment. It makes no decisions about traffic.'],
    ),
  ],
}
