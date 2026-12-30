import physicalLogicalDiagram from '../../../assets/networking/diagrams/physical-logical.svg'
import qosDiagram from '../../../assets/networking/diagrams/qos.svg'
import rackDiagram from '../../../assets/networking/diagrams/rack.svg'
import redundancyDiagram from '../../../assets/networking/diagrams/redundancy.svg'
import rpoRtoDiagram from '../../../assets/networking/diagrams/rpo-rto.svg'
import structuredCablingDiagram from '../../../assets/networking/diagrams/structured-cabling.svg'
import threeTierDiagram from '../../../assets/networking/diagrams/three-tier.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'How networks are designed, documented, built and looked after so they stay reliable and can grow.',
  sections: [
    {
      id: 'network-design',
      title: 'Network design',
      blocks: [
        {
          type: 'p',
          text: 'Network design is planning how a network will be built so it meets the needs of its users, now and later. It covers the layout, devices, addresses, security and cost.',
        },
        {
          type: 'p',
          text: 'Many larger networks use a three-layer design:',
        },
        {
          type: 'image',
          diagram: true,
          src: threeTierDiagram,
          width: 540,
          height: 350,
          alt: 'Two core switches connect to two distribution switches, which connect to three access switches. Computers, phones and Wi-Fi connect to the access switches.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Access layer',
              text: 'Where users’ devices connect. It handles VLANs, port security and power for phones and access points.',
            },
            {
              term: 'Distribution layer',
              text: 'Joins the access switches. It routes between VLANs and applies rules such as ACLs.',
            },
            {
              term: 'Core layer',
              text: 'Moves traffic quickly between the parts of the network. It should be fast and simple.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A small school does not need three layers. It joins the core and distribution layers in one pair of switches, which is called a collapsed core.',
        },
      ],
    },
    {
      id: 'documentation',
      title: 'Network documentation',
      blocks: [
        {
          type: 'p',
          text: 'Network documentation is the written record of how a network is built and configured. It helps people solve problems faster, plan changes and take over from others. It usually includes:',
        },
        {
          type: 'list',
          items: [
            'Diagrams of the network',
            'An inventory of devices, with models, serial numbers and locations',
            'IP addresses, subnets and VLANs',
            'Device configurations and software versions',
            'Cable and port labels',
            'Contacts for providers and support contracts',
            'A log of changes: what, when, who and why',
          ],
        },
        {
          type: 'example',
          text: 'A switch fails at night. The records show its model, configuration and cable connections, so a technician can replace it quickly.',
        },
        {
          type: 'callout',
          title: 'Keep it safe and current',
          text: 'Wrong documentation can be worse than none, so update it as part of every change. Limit who can read it, and keep passwords in a password manager, not in the documents.',
        },
      ],
    },
    {
      id: 'diagrams',
      title: 'Network diagrams',
      blocks: [
        {
          type: 'p',
          text: 'A network diagram is a drawing that shows the parts of a network and how they are connected. Most networks need two kinds:',
        },
        {
          type: 'image',
          diagram: true,
          src: physicalLogicalDiagram,
          width: 540,
          height: 320,
          alt: 'The physical diagram shows router R1 connected to switch SW1, with PCs on ports 5 and 12. The logical diagram shows R1 connecting VLAN 10 for students and VLAN 20 for staff, with their subnets.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Physical diagram',
              text: 'Shows real devices, cables, ports, racks and rooms.',
            },
            {
              term: 'Logical diagram',
              text: 'Shows how traffic flows: subnets, VLANs, IP addresses and routing.',
            },
          ],
        },
        {
          type: 'example',
          text: 'To find a broken cable, you use the physical diagram. To find out why two VLANs cannot communicate, you use the logical one.',
        },
      ],
    },
    {
      id: 'structured-cabling',
      title: 'Structured cabling',
      blocks: [
        {
          type: 'p',
          text: 'Structured cabling is a standard, organized way of installing the cables in a building, so any outlet can be used for a computer, phone or access point.',
        },
        {
          type: 'image',
          diagram: true,
          src: structuredCablingDiagram,
          width: 540,
          height: 256,
          alt: 'A main room on the ground floor connects through fiber backbone cabling to a telecom room on each floor. From its patch panel, horizontal cabling of up to 90 meters runs to a wall outlet, and a patch cord connects the PC.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Backbone cabling',
              text: 'Connects the main equipment room to the telecom room on each floor, usually with fiber.',
            },
            {
              term: 'Horizontal cabling',
              text: 'Runs from a telecom room to the wall outlets on the same floor.',
            },
            {
              term: 'Work area',
              text: 'The outlet, the patch cord and the user’s device.',
            },
          ],
        },
        {
          type: 'example',
          text: 'When an employee changes desks, the technician moves one patch cord at the patch panel instead of pulling a new cable.',
        },
        {
          type: 'callout',
          title: 'The 100-meter rule',
          text: 'A twisted-pair Ethernet link may be up to 100 meters long: 90 meters of fixed cable plus up to 10 meters of patch cords. A widely used standard is ANSI/TIA-568.',
        },
      ],
    },
    {
      id: 'rack-management',
      title: 'Rack management',
      blocks: [
        {
          type: 'p',
          text: 'Rack management is organizing servers and network devices in a rack so they stay cool, safe, easy to reach and easy to identify.',
        },
        {
          type: 'p',
          text: 'Standard equipment is 19 inches wide. Height is measured in rack units: 1U is 1.75 inches (44.45 mm), and a full-size rack often has 42U.',
        },
        {
          type: 'image',
          diagram: true,
          src: rackDiagram,
          width: 540,
          height: 358,
          alt: 'A 42U rack with a patch panel and cable manager at the top, then a switch, router and firewall, then two servers, and a heavy UPS at the bottom.',
        },
        {
          type: 'list',
          items: [
            'Put the heaviest equipment, such as a UPS and large servers, at the bottom so the rack does not tip over.',
            'Point all devices the same way, so cool air enters at the front and hot air leaves at the back.',
            'Cover empty spaces with blanking panels to keep hot air from coming back.',
            'Label both ends of every cable.',
            'Connect devices with two power supplies to two separate power sources.',
          ],
        },
        {
          type: 'example',
          text: 'A 2U server takes up 3.5 inches of height in a rack.',
        },
      ],
    },
    {
      id: 'server-administration',
      title: 'Server administration',
      blocks: [
        {
          type: 'p',
          text: 'Server administration is the daily work of installing, configuring, securing and maintaining servers so their services stay available.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Accounts and permissions',
              text: 'Create, change and remove access, using least privilege.',
            },
            {
              term: 'Updates',
              text: 'Test and install security patches on a regular schedule.',
            },
            {
              term: 'Monitoring',
              text: 'Watch the processor, memory, disk space and services.',
            },
            {
              term: 'Backups',
              text: 'Run them, and regularly test that files can be restored.',
            },
            {
              term: 'Security',
              text: 'Remove services that are not needed, use MFA for administrators and read the logs.',
            },
          ],
        },
        {
          type: 'example',
          text: 'Each month, an administrator installs updates on a test server first, then on the real servers during a planned maintenance window.',
        },
        {
          type: 'callout',
          title: 'Good practice',
          text: 'Use a normal account for daily work and a separate administrator account only when you need it.',
        },
      ],
    },
    {
      id: 'network-configuration',
      title: 'Network configuration',
      blocks: [
        {
          type: 'p',
          text: 'Network configuration is setting up devices with the values they need to work, such as names, IP addresses, VLANs, routes, passwords and security rules.',
        },
        {
          type: 'p',
          text: 'Many Cisco devices keep two copies of the settings:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Running configuration',
              text: 'The settings in use now. They are kept in memory (RAM) and lost when the device restarts.',
            },
            {
              term: 'Startup configuration',
              text: 'The saved settings that load when the device starts.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An administrator changes a router but forgets to run copy running-config startup-config. After a power cut, the changes are gone.',
        },
        {
          type: 'callout',
          title: 'First steps on a new device',
          text: 'Change the default password, give the device a clear name, update its software, turn off services you don’t need, and manage it with SSH instead of Telnet.',
        },
      ],
    },
    {
      id: 'infrastructure-monitoring',
      title: 'Network monitoring',
      blocks: [
        {
          type: 'p',
          text: 'For administration, network monitoring means watching the health and performance of devices and links all the time, so problems are found before users report them.',
        },
        {
          type: 'p',
          text: 'Lesson 1.11 covers monitoring for attacks. Here the goal is to keep the network working well.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'SNMP (Simple Network Management Protocol)',
              text: 'Collects values such as traffic, temperature and errors. The monitoring server asks devices on UDP port 161, and devices send alerts (traps) to UDP port 162.',
            },
            {
              term: 'Flow data',
              text: 'NetFlow or IPFIX shows which devices and programs use the bandwidth.',
            },
            {
              term: 'Syslog',
              text: 'Collects messages from all devices in one place.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A monitoring system sends a message when an internet link stays above 80% for 10 minutes.',
        },
        {
          type: 'callout',
          title: 'Use SNMPv3',
          text: 'SNMP versions 1 and 2c send their password, the community string, without encryption. Version 3 adds authentication and encryption.',
        },
      ],
    },
    {
      id: 'fault-management',
      title: 'Fault management',
      blocks: [
        {
          type: 'p',
          text: 'Fault management is finding, isolating, fixing and recording problems in a network. The goal is to bring the service back quickly and stop the problem from returning.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Detect: monitoring raises an alert, or a user reports a problem.',
            'Isolate: find which device, link or setting is the cause.',
            'Correct: repair it, replace it or switch to a backup.',
            'Record: write down the cause and the fix, then look for a permanent solution.',
          ],
        },
        {
          type: 'example',
          text: 'An alert shows that a switch is offline. The technician finds a failed power supply, replaces it, and records it.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Fault management is the F in FCAPS, a model that divides network management into fault, configuration, accounting, performance and security.',
        },
      ],
    },
    {
      id: 'configuration-management',
      title: 'Configuration management',
      blocks: [
        {
          type: 'p',
          text: 'Configuration management keeps the settings of devices correct, consistent and recorded over time. You always know how a device should be set up, what changed, and who changed it.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Baseline',
              text: 'An approved configuration that devices are compared with.',
            },
            {
              term: 'Version history',
              text: 'Saved copies of each configuration, so you can compare them or go back.',
            },
            {
              term: 'Change control',
              text: 'Every change is requested, reviewed, approved, scheduled and recorded.',
            },
            {
              term: 'Configuration drift',
              text: 'Small unrecorded changes that slowly make devices differ from the baseline.',
            },
          ],
        },
        {
          type: 'example',
          text: 'After a change, a branch office loses its connection. The administrator compares today’s configuration with yesterday’s and restores the old one.',
        },
        {
          type: 'callout',
          title: 'Good practice',
          text: 'Before any change, save the current configuration and write down how to undo the change (a rollback plan).',
        },
      ],
    },
    {
      id: 'backup-recovery',
      title: 'Backup and disaster recovery',
      blocks: [
        {
          type: 'p',
          text: 'A backup is a separate copy of data that can be restored if the original is lost. Disaster recovery is the plan for bringing whole systems back after a serious event such as a fire, flood or ransomware attack.',
        },
        {
          type: 'table',
          caption: 'Types of backup',
          head: ['Type', 'What it copies', 'To restore, you need'],
          rows: [
            ['Full', 'Everything', 'The last full backup'],
            ['Differential', 'Everything changed since the last full backup', 'The last full and the last differential'],
            ['Incremental', 'Everything changed since the last backup of any type', 'The last full and every incremental after it'],
          ],
        },
        {
          type: 'p',
          text: 'Two targets decide how often to back up and how fast to recover:',
        },
        {
          type: 'image',
          diagram: true,
          src: rpoRtoDiagram,
          width: 540,
          height: 188,
          alt: 'The last backup was at 2 AM, the failure happened at 10 AM and the system worked again at 1 PM. Eight hours of data were lost, which the RPO limits, and there were three hours of downtime, which the RTO limits.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'RPO (recovery point objective)',
              text: 'The most data, measured in time, that you can accept losing.',
            },
            {
              term: 'RTO (recovery time objective)',
              text: 'The longest time that a system may be down.',
            },
          ],
        },
        {
          type: 'example',
          text: 'If a school can accept losing at most one hour of grades, its RPO is one hour, so it must back them up at least every hour.',
        },
        {
          type: 'callout',
          title: 'The 3-2-1 rule',
          text: 'Keep 3 copies of your data, on 2 different types of storage, with 1 copy off site. Keep one copy offline or unchangeable so ransomware cannot reach it. Test your restores, because an untested backup may not work when you need it.',
        },
      ],
    },
    {
      id: 'high-availability',
      title: 'High availability',
      blocks: [
        {
          type: 'p',
          text: 'High availability (HA) means designing a system so it keeps working for a very high percentage of the time, even when a part fails.',
        },
        {
          type: 'p',
          text: 'When a part fails, another takes over automatically. This is called failover.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Active-passive',
              text: 'One device works while the other waits to take over.',
            },
            {
              term: 'Active-active',
              text: 'All devices work at the same time and share the load. The rest must be able to carry everything if one fails.',
            },
          ],
        },
        {
          type: 'example',
          text: 'Two firewalls work as a pair. When the first one fails, the second takes over within seconds and most users notice nothing.',
        },
        {
          type: 'callout',
          title: 'HA does not replace backups',
          text: 'If someone deletes a file on a pair of synchronized servers, both lose it at once. You still need backups.',
        },
      ],
    },
    {
      id: 'redundancy',
      title: 'Redundancy',
      blocks: [
        {
          type: 'p',
          text: 'Redundancy means having extra parts, such as a second link, device or power supply, that can do the job if the first one fails.',
        },
        {
          type: 'p',
          text: 'It removes single points of failure: parts whose failure would stop the whole service.',
        },
        {
          type: 'image',
          diagram: true,
          src: redundancyDiagram,
          width: 540,
          height: 276,
          alt: 'With a single router between the office and the internet, one failure stops everything. With two routers, either one can fail and the connection still works.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Links',
              text: 'Two cables or two internet providers, used together with EtherChannel or a routing protocol.',
            },
            {
              term: 'Gateways',
              text: 'Two routers that share one virtual address with HSRP or VRRP.',
            },
            {
              term: 'Storage',
              text: 'RAID levels such as RAID 1 and RAID 5 keep data available when a disk fails.',
            },
            {
              term: 'Power',
              text: 'Two power supplies, a UPS and a generator.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A company has two internet providers, but both cables run through the same pipe. One digging accident cuts both, so the links are not truly redundant.',
        },
        {
          type: 'callout',
          title: 'Redundancy or high availability?',
          text: 'Redundancy is the extra parts. High availability is the result, and it also needs failover that works and is tested.',
        },
      ],
    },
    {
      id: 'scalability',
      title: 'Network scalability',
      blocks: [
        {
          type: 'p',
          text: 'Scalability is the ability of a network to grow, with more users, devices, sites or traffic, without a complete redesign or a loss of performance.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Scaling up (vertical)',
              text: 'Replace or upgrade a device with a stronger one. It is simple but has a limit.',
            },
            {
              term: 'Scaling out (horizontal)',
              text: 'Add more devices and share the work between them, for example behind a load balancer.',
            },
          ],
        },
        {
          type: 'p',
          text: 'To make a network easy to grow:',
        },
        {
          type: 'list',
          items: [
            'Leave room in your IP addressing plan.',
            'Choose switches with free ports, or ones that can be stacked.',
            'Use dynamic routing when a network has many routers.',
            'Repeat the same simple design for each floor or building.',
          ],
        },
        {
          type: 'example',
          text: 'A school gives each floor its own /24 network. A new floor simply receives the next one, and nothing else changes.',
        },
      ],
    },
    {
      id: 'qos',
      title: 'QoS (Quality of Service)',
      blocks: [
        {
          type: 'p',
          text: 'Quality of Service (QoS) is a set of tools that treats some traffic better than other traffic, so important applications keep working when the network is busy.',
        },
        {
          type: 'image',
          diagram: true,
          src: qosDiagram,
          width: 540,
          height: 196,
          alt: 'Mixed traffic is sorted into three queues: voice calls, business apps and downloads. The voice queue is sent on the link first.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Classification and marking',
              text: 'Recognizes the type of traffic and labels it, often with a DSCP value in the IP header. Voice is normally marked EF (46).',
            },
            {
              term: 'Queuing',
              text: 'Sends the more important queues first.',
            },
            {
              term: 'Shaping',
              text: 'Slows traffic down by holding the extra packets for a short time.',
            },
            {
              term: 'Policing',
              text: 'Drops or re-marks traffic above a limit.',
            },
          ],
        },
        {
          type: 'example',
          text: 'During a large download, a voice call stays clear because its packets go first.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'QoS does not create more bandwidth. It only decides who goes first when a link is full. A common target for voice is at most 150 ms of one-way delay, 30 ms of jitter and 1% loss.',
        },
      ],
    },
    {
      id: 'sla',
      title: 'SLA (Service Level Agreement)',
      blocks: [
        {
          type: 'p',
          text: 'A service level agreement (SLA) is a contract, or part of one, between a provider and a customer. It states the level of service promised, how it is measured, and what happens if the promise is broken.',
        },
        {
          type: 'p',
          text: 'It often covers availability (uptime), response time, repair time and support hours. Small differences in the uptime percentage matter:',
        },
        {
          type: 'table',
          caption: 'Downtime allowed by an uptime promise',
          head: ['Uptime', 'Per year', 'Per 30-day month'],
          rows: [
            ['99%', '3.65 days', '7.2 hours'],
            ['99.9%', '8.8 hours', '43 minutes'],
            ['99.99%', '53 minutes', '4.3 minutes'],
            ['99.999%', '5.3 minutes', '26 seconds'],
          ],
        },
        {
          type: 'example',
          text: 'An internet provider promises 99.9% uptime each month. If it is down for five hours in one month, the customer may receive a credit on the bill.',
        },
        {
          type: 'callout',
          title: 'Read the details',
          text: 'Planned maintenance is often not counted as downtime, and a credit rarely covers what an outage really costs.',
        },
      ],
    },
    {
      id: 'capacity-planning',
      title: 'Capacity planning',
      blocks: [
        {
          type: 'p',
          text: 'Capacity planning is estimating how much bandwidth, equipment and address space a network will need, so it can be upgraded before it becomes too slow.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Measure current use, at normal and at busy times.',
            'Estimate growth, such as new users, devices and applications.',
            'Choose a limit that starts an upgrade, for example 80% of a link.',
            'Work out when you will reach it, and order early enough.',
          ],
        },
        {
          type: 'example',
          text: 'A 1 Gbps link carries 600 Mbps at busy times, and traffic grows 20% each year. After one year it carries 720 Mbps and after two years 864 Mbps, so it passes the 80% limit during the second year.',
        },
      ],
    },
    quiz(
      ['Where does the heaviest equipment go in a rack?',
        ['At the top', 'In the middle', 'At the bottom'], 2,
        'Otherwise the rack can tip over. A large UPS is a typical example.'],
      ['A school can accept losing at most one hour of grades. What is that value called?',
        ['RPO', 'RTO', 'SLA'], 0,
        'The RPO is about lost data. The RTO is about how long the system may be down.'],
      ['Two servers copy every change to each other. Do you still need backups?',
        ['No, there are already two copies', 'Yes, because a deleted file disappears from both', 'Only if the servers are old'], 1,
        'High availability helps when a part fails. A backup helps when the data is wrong or gone.'],
      ['An administrator changes a Cisco router. After a power cut, the changes are gone. What was forgotten?',
        ['Restarting the router', 'Saving the running configuration', 'Updating the diagram'], 1,
        'The running configuration is only in memory. It has to be copied to the startup configuration.'],
      ['What does QoS do when a link is full?',
        ['It adds bandwidth', 'It compresses the traffic', 'It sends important traffic first'], 2,
        'A call stays clear, and a download waits. The link itself does not get faster.'],
    ),
  ],
}
