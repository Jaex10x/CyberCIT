import ciaTriadDiagram from '../../../assets/networking/diagrams/cia-triad.svg'
import dmzDiagram from '../../../assets/networking/diagrams/dmz.svg'
import idsIpsDiagram from '../../../assets/networking/diagrams/ids-ips.svg'
import ipsecModesDiagram from '../../../assets/networking/diagrams/ipsec-modes.svg'
import radiusDiagram from '../../../assets/networking/diagrams/radius.svg'
import statefulFirewallDiagram from '../../../assets/networking/diagrams/stateful-firewall.svg'
import tlsHandshakeDiagram from '../../../assets/networking/diagrams/tls-handshake.svg'
import vpnTypesDiagram from '../../../assets/networking/diagrams/vpn-types.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'How networks are protected: the goals of security, the tools that control and encrypt traffic, and the systems that decide who gets in.',
  sections: [
    {
      id: 'security-fundamentals',
      title: 'Network security fundamentals',
      blocks: [
        {
          type: 'p',
          text: 'Network security is the set of technologies, processes and rules that protect a network, its devices and its data from unauthorized access, misuse, damage and interruption.',
        },
        {
          type: 'p',
          text: 'These words are often mixed up, but they mean different things:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Asset',
              text: 'Anything worth protecting, such as student records, a server or an internet connection.',
            },
            {
              term: 'Vulnerability',
              text: 'A weakness, such as a router that still uses its default password.',
            },
            {
              term: 'Threat',
              text: 'Anything that could cause harm, such as an attacker, malware or a flood.',
            },
            {
              term: 'Risk',
              text: 'The chance that a threat uses a vulnerability, combined with how much damage it would do.',
            },
            {
              term: 'Control',
              text: 'A measure that lowers risk, such as a firewall, a policy or staff training.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An unpatched web server is a vulnerability, and an attacker looking for such servers is a threat. Installing the update is a control that lowers the risk.',
        },
        {
          type: 'callout',
          title: 'Two ideas to remember',
          text: 'Defense in depth means using several layers of protection, so one failure does not expose everything. Least privilege means giving people and systems only the access they need.',
        },
      ],
    },
    {
      id: 'cia-triad',
      title: 'CIA triad',
      blocks: [
        {
          type: 'p',
          text: 'The CIA triad is a model that describes the three main goals of information security: confidentiality, integrity and availability.',
        },
        {
          type: 'image',
          diagram: true,
          src: ciaTriadDiagram,
          width: 540,
          height: 248,
          alt: 'Information sits in the middle of a triangle formed by confidentiality, integrity and availability.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Confidentiality',
              text: 'Only authorized people and systems can see the information. Encryption and access control protect it.',
            },
            {
              term: 'Integrity',
              text: 'Information stays accurate and is not changed without permission. Hashes and digital signatures help detect changes.',
            },
            {
              term: 'Availability',
              text: 'Systems and information work when authorized users need them. Backups, redundancy and protection from DDoS attacks support it.',
            },
          ],
        },
        {
          type: 'example',
          text: 'In a grading system, only the right people can see grades (confidentiality), students cannot change them (integrity), and the site works on results day (availability).',
        },
      ],
    },
    {
      id: 'authentication',
      title: 'Authentication',
      blocks: [
        {
          type: 'p',
          text: 'Authentication is the process of checking that a user, device or system really is who or what it claims to be. It answers the question “Who are you?”',
        },
        {
          type: 'p',
          text: 'The proof you give is called a factor. There are three main types:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Something you know',
              text: 'A password, PIN or passphrase.',
            },
            {
              term: 'Something you have',
              text: 'A phone with an authenticator app, a smart card or a security key.',
            },
            {
              term: 'Something you are',
              text: 'A fingerprint, face or other biometric.',
            },
          ],
        },
        {
          type: 'example',
          text: 'You sign in with a password, then enter a code from an app on your phone.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Multi-factor authentication (MFA) needs two or more different types of factor. A password plus a PIN is not MFA, because both are something you know. Security keys and passkeys resist phishing better than codes sent by text message.',
        },
      ],
    },
    {
      id: 'authorization',
      title: 'Authorization',
      blocks: [
        {
          type: 'p',
          text: 'Authorization decides what an authenticated user, device or system is allowed to do. It answers the question “What may you access?” and happens after authentication.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Role-based access control (RBAC)',
              text: 'Permissions are given to roles, such as Teacher or Student, and users receive the permissions of their role.',
            },
            {
              term: 'Attribute-based access control (ABAC)',
              text: 'Access depends on details such as the department, the device, the location or the time.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A student and a teacher both sign in to the same system. The student can view grades, while the teacher can also change them.',
        },
      ],
    },
    {
      id: 'accounting',
      title: 'Accounting (AAA)',
      blocks: [
        {
          type: 'p',
          text: 'Accounting records what users and devices do on a network, such as when they signed in, how long they stayed and which commands they ran.',
        },
        {
          type: 'p',
          text: 'It is the third part of AAA: authentication, authorization and accounting. AAA services often run on a central server that uses RADIUS or TACACS+.',
        },
        {
          type: 'table',
          caption: 'The three parts of AAA',
          head: ['Part', 'Question it answers'],
          rows: [
            ['Authentication', 'Who are you?'],
            ['Authorization', 'What are you allowed to do?'],
            ['Accounting', 'What did you do, and when?'],
          ],
        },
        {
          type: 'example',
          text: 'After a router stops working, the accounting log shows which administrator changed its settings and at what time.',
        },
      ],
    },
    {
      id: 'firewalls',
      title: 'Firewalls',
      blocks: [
        {
          type: 'p',
          text: 'A firewall is a hardware device, program or cloud service that controls network traffic. It allows or blocks traffic by comparing it with a set of rules.',
        },
        {
          type: 'p',
          text: 'Most firewalls check their rules from top to bottom and use the first one that matches. A good rule set ends by denying everything that was not allowed, which is called default deny.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Packet-filtering firewall',
              text: 'Checks addresses, protocols and port numbers.',
            },
            {
              term: 'Stateful firewall',
              text: 'Also keeps track of active connections.',
            },
            {
              term: 'Next-generation firewall (NGFW)',
              text: 'Adds application awareness, intrusion prevention and often inspection of encrypted traffic.',
            },
            {
              term: 'Web application firewall (WAF)',
              text: 'Protects a website by checking HTTP requests for attacks such as SQL injection.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A school firewall lets students reach websites on TCP port 443 but blocks connections that start from the internet.',
        },
      ],
    },
    {
      id: 'stateful-stateless',
      title: 'Stateful vs. stateless firewalls',
      blocks: [
        {
          type: 'p',
          text: 'A stateless firewall checks every packet on its own. A stateful firewall remembers active connections in a state table, so it knows whether a packet belongs to a connection it already allowed.',
        },
        {
          type: 'image',
          diagram: true,
          src: statefulFirewallDiagram,
          width: 540,
          height: 362,
          alt: 'A computer opens a website through a stateful firewall. The firewall allows it and remembers the connection, so the reply is let in. Traffic that nobody asked for is blocked.',
        },
        {
          type: 'table',
          caption: 'Comparing the two',
          head: ['Feature', 'Stateless', 'Stateful'],
          rows: [
            ['Checks', 'Each packet on its own', 'Packets as part of a connection'],
            ['Return traffic', 'Needs its own rule', 'Allowed automatically'],
            ['Memory and processing', 'Uses less', 'Uses more'],
            ['Common use', 'Simple filters on routers', 'Protecting offices, schools and homes'],
          ],
        },
        {
          type: 'example',
          text: 'With a stateful firewall, one rule that allows web traffic out is enough. With a stateless one, you also need a rule that lets the replies back in.',
        },
      ],
    },
    {
      id: 'ids',
      title: 'IDS (Intrusion Detection System)',
      blocks: [
        {
          type: 'p',
          text: 'An intrusion detection system (IDS) monitors traffic or a computer for signs of an attack and sends an alert. It detects attacks but does not stop them by itself.',
        },
        {
          type: 'p',
          text: 'A network IDS usually receives a copy of the traffic, so it does not slow the network down.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Network-based (NIDS)',
              text: 'Watches the traffic of a network or network segment.',
            },
            {
              term: 'Host-based (HIDS)',
              text: 'Runs on one computer and watches its files, logs and processes.',
            },
            {
              term: 'Signature-based detection',
              text: 'Looks for patterns of known attacks. It is accurate for those, but misses new ones.',
            },
            {
              term: 'Anomaly-based detection',
              text: 'Looks for activity that differs from normal. It can find new attacks, but raises more false alarms.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An IDS alerts the administrator when one computer suddenly tries to connect to hundreds of others.',
        },
      ],
    },
    {
      id: 'ips',
      title: 'IPS (Intrusion Prevention System)',
      blocks: [
        {
          type: 'p',
          text: 'An intrusion prevention system (IPS) sits directly in the path of the traffic. It looks for attacks like an IDS does, but it can also block them immediately.',
        },
        {
          type: 'image',
          diagram: true,
          src: idsIpsDiagram,
          width: 540,
          height: 338,
          alt: 'An IDS receives a copy of the traffic from a switch and sends an alert. An IPS sits between the internet and the network and drops the attack.',
        },
        {
          type: 'example',
          text: 'An IPS recognizes a known attack against a web server and drops the packets before they arrive.',
        },
        {
          type: 'callout',
          title: 'The trade-off',
          text: 'Because an IPS blocks traffic, a false alarm can stop a legitimate user. Administrators often run it in detection mode first and tune its rules before turning blocking on.',
        },
      ],
    },
    {
      id: 'vpn',
      title: 'VPN (Virtual Private Network)',
      blocks: [
        {
          type: 'p',
          text: 'A virtual private network (VPN) creates a protected tunnel across another network, usually the internet. Traffic in the tunnel is normally encrypted, so others on the path cannot read it.',
        },
        {
          type: 'image',
          diagram: true,
          src: vpnTypesDiagram,
          width: 540,
          height: 240,
          alt: 'A remote-access VPN connects one laptop at home to a VPN gateway at the main office. A site-to-site VPN connects the gateway of a branch office to the gateway of the main office.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Remote-access VPN',
              text: 'Connects one user’s device to a private network.',
            },
            {
              term: 'Site-to-site VPN',
              text: 'Connects two whole networks through their gateways. Users do not need to start anything.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A company joins its branch office to its main office with a site-to-site VPN instead of renting a private line.',
        },
        {
          type: 'callout',
          title: 'What a VPN does not do',
          text: 'A VPN protects traffic only between its two ends. It does not stop malware or phishing, and it does not make you anonymous, because the VPN provider can see where your traffic goes.',
        },
      ],
    },
    {
      id: 'ipsec',
      title: 'IPsec',
      blocks: [
        {
          type: 'p',
          text: 'IPsec (Internet Protocol Security) is a group of protocols that protect IP packets at the network layer. It can confirm where packets came from, detect changes and encrypt the contents. Many VPNs use it.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'ESP (Encapsulating Security Payload)',
              text: 'Encrypts the data and can also check its integrity and origin. This is the part most VPNs use.',
            },
            {
              term: 'AH (Authentication Header)',
              text: 'Checks integrity and origin but does not encrypt. It is rarely used today and does not work through NAT.',
            },
            {
              term: 'IKE (Internet Key Exchange)',
              text: 'Lets both sides prove who they are and agree on keys. It uses UDP port 500, or 4500 when NAT is in the way.',
            },
          ],
        },
        {
          type: 'p',
          text: 'IPsec works in two modes:',
        },
        {
          type: 'image',
          diagram: true,
          src: ipsecModesDiagram,
          width: 540,
          height: 292,
          alt: 'In transport mode, the original IP header stays visible and the data is encrypted. In tunnel mode, the whole original packet is encrypted and a new IP header is added in front.',
        },
        {
          type: 'example',
          text: 'Two office routers use IPsec in tunnel mode, so people on the internet see only the addresses of the two routers.',
        },
      ],
    },
    {
      id: 'ssl-tls',
      title: 'SSL/TLS',
      blocks: [
        {
          type: 'p',
          text: 'TLS (Transport Layer Security) protects data sent between two applications, such as a browser and a website. It encrypts the data, detects changes and proves the server’s identity with a certificate.',
        },
        {
          type: 'p',
          text: 'SSL (Secure Sockets Layer) is the older protocol that TLS replaced. People still say “SSL”, but modern systems actually use TLS.',
        },
        {
          type: 'p',
          text: 'This is how a TLS 1.3 connection starts, in simplified form:',
        },
        {
          type: 'image',
          diagram: true,
          src: tlsHandshakeDiagram,
          width: 500,
          height: 302,
          alt: 'The browser and web server exchange hello messages with key shares, the server sends its certificate, the browser checks it, and then encrypted web traffic flows both ways.',
        },
        {
          type: 'example',
          text: 'When you open a website with https:// in its address, TLS protects the connection.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Every version of SSL, and TLS 1.0 and 1.1, are outdated and should be turned off. Use TLS 1.2 or 1.3. HTTPS protects the connection and shows which site you reached, but a scam website can use it too.',
        },
      ],
    },
    {
      id: 'dmz',
      title: 'DMZ (Demilitarized Zone)',
      blocks: [
        {
          type: 'p',
          text: 'A DMZ, also called a screened subnet, is a separate part of a network for services that people on the internet must reach. It keeps those services apart from the internal network.',
        },
        {
          type: 'image',
          diagram: true,
          src: dmzDiagram,
          width: 540,
          height: 254,
          alt: 'A firewall allows traffic from the internet to the web and mail servers in the DMZ, and blocks it from reaching the internal network.',
        },
        {
          type: 'p',
          text: 'If an attacker takes over a server in the DMZ, the firewall still stands between that server and the internal network.',
        },
        {
          type: 'example',
          text: 'A school puts its public website in the DMZ and keeps its student records on the internal network.',
        },
      ],
    },
    {
      id: 'segmentation',
      title: 'Network segmentation',
      blocks: [
        {
          type: 'p',
          text: 'Network segmentation divides a network into smaller parts and controls the traffic between them. It limits how far an attacker or malware can spread, and it also reduces broadcast traffic.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Physical segmentation',
              text: 'Uses separate switches, cables or routers.',
            },
            {
              term: 'Logical segmentation',
              text: 'Uses VLANs and subnets on shared equipment.',
            },
            {
              term: 'Microsegmentation',
              text: 'Applies rules to individual servers or applications.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A school has separate VLANs for students, staff, guests and security cameras. Guests can reach the internet but not the staff computers.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Creating VLANs is not enough. If a router or Layer 3 switch passes traffic between them freely, an attacker can still move around, so add ACLs or firewall rules between the segments.',
        },
      ],
    },
    {
      id: 'acl',
      title: 'Access Control Lists (ACL)',
      blocks: [
        {
          type: 'p',
          text: 'An access control list (ACL) is an ordered list of rules that permit or deny traffic. Routers, switches and firewalls compare each packet with the list from top to bottom and stop at the first match.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Standard ACL',
              text: 'On Cisco devices, checks only the source IP address. It is usually placed close to the destination.',
            },
            {
              term: 'Extended ACL',
              text: 'On Cisco devices, checks the source, destination, protocol and port. It is usually placed close to the source.',
            },
          ],
        },
        {
          type: 'table',
          caption: 'An example ACL',
          head: ['Order', 'Action', 'Source', 'Destination', 'Service'],
          rows: [
            ['1', 'Permit', 'Staff VLAN', 'File server', 'TCP 445'],
            ['2', 'Deny', 'Student VLAN', 'File server', 'Any'],
            ['3', 'Permit', 'Any', 'Any', 'Any'],
          ],
        },
        {
          type: 'example',
          text: 'Staff can open shared folders because rule 1 matches first. Students are stopped by rule 2.',
        },
        {
          type: 'callout',
          title: 'Order matters',
          text: 'If rule 3 were moved to the top, the other rules would never be used. Cisco ACLs also end with a hidden rule that denies everything, so a list with only deny rules blocks all traffic.',
        },
      ],
    },
    {
      id: 'port-security',
      title: 'Port security',
      blocks: [
        {
          type: 'p',
          text: 'Port security is a switch feature that limits which MAC addresses, and how many, can use a switch port. It helps stop unknown devices and MAC flooding.',
        },
        {
          type: 'p',
          text: 'On Cisco switches, you choose what happens when a device breaks the rule:',
        },
        {
          type: 'table',
          caption: 'Violation modes on Cisco switches',
          head: ['Mode', 'Blocks the device', 'Records it', 'Shuts the port'],
          rows: [
            ['Protect', 'Yes', 'No', 'No'],
            ['Restrict', 'Yes', 'Yes', 'No'],
            ['Shutdown (default)', 'Yes', 'Yes', 'Yes'],
          ],
        },
        {
          type: 'example',
          text: 'A laboratory port accepts only one MAC address. When someone unplugs the computer and connects a laptop, the port shuts down.',
        },
        {
          type: 'callout',
          title: 'Security note',
          text: 'MAC addresses can be copied, so port security alone is not strong authentication. Use 802.1X when you need to prove who is connecting.',
        },
      ],
    },
    {
      id: 'zero-trust',
      title: 'Zero Trust Architecture',
      blocks: [
        {
          type: 'p',
          text: 'Zero trust is a security approach that does not trust any user or device just because it is inside the network. Every request must be checked before access is given.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Verify explicitly',
              text: 'Check the user, the device and the situation for each request, not only the network location.',
            },
            {
              term: 'Use least privilege',
              text: 'Give only the access needed, for only as long as it is needed.',
            },
            {
              term: 'Assume breach',
              text: 'Design the network as if an attacker is already inside: segment it, encrypt traffic and monitor it.',
            },
          ],
        },
        {
          type: 'example',
          text: 'An employee in the office still needs MFA and an up-to-date laptop to open the payroll system, just as they would at home.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Zero trust is a strategy, not a single product you can buy. A widely used reference is NIST Special Publication 800-207.',
        },
      ],
    },
    {
      id: 'nac',
      title: 'Network Access Control (NAC)',
      blocks: [
        {
          type: 'p',
          text: 'Network access control (NAC) checks users and devices before they join a network, and sometimes afterwards too. It decides whether to let them in, limit them or keep them out.',
        },
        {
          type: 'p',
          text: 'NAC can check the device’s condition, such as its updates and antivirus. This is called a posture assessment. NAC often uses IEEE 802.1X, which has three roles:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Supplicant',
              text: 'The device that wants to join.',
            },
            {
              term: 'Authenticator',
              text: 'The switch or access point that blocks access until the device is approved.',
            },
            {
              term: 'Authentication server',
              text: 'The server that checks the login, usually with RADIUS.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A laptop with old antivirus software is placed in a quarantine VLAN, where it can download updates but reach nothing else.',
        },
      ],
    },
    {
      id: 'radius',
      title: 'RADIUS',
      blocks: [
        {
          type: 'p',
          text: 'RADIUS (Remote Authentication Dial-In User Service) is a protocol that gives a network one central place for authentication, authorization and accounting. It is widely used for Wi-Fi, VPN and 802.1X logins.',
        },
        {
          type: 'image',
          diagram: true,
          src: radiusDiagram,
          width: 540,
          height: 284,
          alt: 'A laptop asks to join through a switch or access point, which sends an Access-Request to the RADIUS server. The server replies with Access-Accept and the access is opened.',
        },
        {
          type: 'example',
          text: 'Students join the school Wi-Fi with their own school account instead of one shared password.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'RADIUS uses UDP port 1812 for authentication and 1813 for accounting. On its own it hides only the password in a request, not the rest of the message, so protect it with TLS or IPsec when it crosses a network you do not trust.',
        },
      ],
    },
    {
      id: 'tacacs',
      title: 'TACACS+',
      blocks: [
        {
          type: 'p',
          text: 'TACACS+ (Terminal Access Controller Access-Control System Plus) is an AAA protocol developed by Cisco. It is used mostly to control administrators who manage routers, switches and firewalls.',
        },
        {
          type: 'p',
          text: 'It handles authentication, authorization and accounting separately, so it can approve or refuse individual commands.',
        },
        {
          type: 'table',
          caption: 'RADIUS and TACACS+',
          head: ['Feature', 'RADIUS', 'TACACS+'],
          rows: [
            ['Transport', 'UDP 1812 and 1813', 'TCP 49'],
            ['What it hides', 'Only the password', 'The whole message body'],
            ['AAA', 'Authentication and authorization together', 'All three separate'],
            ['Best for', 'Users joining a network', 'Administrators managing devices'],
          ],
        },
        {
          type: 'example',
          text: 'A junior administrator may run show commands on a router, but TACACS+ refuses the commands that change its configuration.',
        },
      ],
    },
    {
      id: 'security-monitoring',
      title: 'Network monitoring',
      blocks: [
        {
          type: 'p',
          text: 'For security, network monitoring means collecting and checking information from devices and traffic to find suspicious activity early.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Syslog',
              text: 'Sends log messages from devices to a central server, traditionally on UDP port 514.',
            },
            {
              term: 'NetFlow or IPFIX',
              text: 'Summarizes who communicated with whom, when and how much.',
            },
            {
              term: 'Packet capture',
              text: 'Records the packets themselves for detailed study, with a tool such as Wireshark.',
            },
            {
              term: 'SIEM (Security Information and Event Management)',
              text: 'Collects logs from many systems, connects related events and raises alerts.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A SIEM notices 200 failed sign-ins followed by a successful one on the same account and alerts the security team.',
        },
        {
          type: 'callout',
          title: 'Start with a baseline',
          text: 'You can only recognize unusual activity if you know what normal looks like. Record normal traffic first, and keep every clock in sync with NTP so the logs line up.',
        },
      ],
    },
    {
      id: 'security-policies',
      title: 'Security policies',
      blocks: [
        {
          type: 'p',
          text: 'A security policy is a written, approved document that states how an organization protects its systems and information, and what it expects from people.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Acceptable use policy (AUP)',
              text: 'Explains what users may and may not do with the organization’s network and devices.',
            },
            {
              term: 'Password or authentication policy',
              text: 'Sets rules for passwords, MFA and account lockout.',
            },
            {
              term: 'Remote access policy',
              text: 'Explains who may connect from outside and how.',
            },
            {
              term: 'Incident response policy',
              text: 'States who acts, and who must be told, when something goes wrong.',
            },
          ],
        },
        {
          type: 'table',
          caption: 'Policies and related documents',
          head: ['Document', 'What it contains'],
          rows: [
            ['Policy', 'What must be done, and why'],
            ['Standard', 'Specific required rules, such as a minimum password length'],
            ['Procedure', 'Step-by-step instructions'],
            ['Guideline', 'Advice that is recommended but not required'],
          ],
        },
        {
          type: 'example',
          text: 'Before receiving a school account, students read and accept the acceptable use policy.',
        },
      ],
    },
    quiz(
      ['You log in with a password and a PIN. Is that multi-factor authentication?',
        ['Yes, there are two of them', 'No, you know both of them', 'Only if the PIN has six digits'], 1,
        'The factors must be of different types, such as something you know and something you have.'],
      ['What can an IPS do that an IDS cannot?',
        ['Block an attack', 'Raise an alert', 'Look for known patterns'], 0,
        'An IPS sits in the path of the traffic. An IDS usually watches a copy.'],
      ['Rule 1 permits everyone. Rule 2 denies students. What happens to a student?',
        ['Rule 2 blocks them, because it is more exact', 'Both rules apply, so the firewall asks', 'They get through'], 2,
        'The first rule that matches counts, and rule 2 is never reached. Put exact rules first.'],
      ['Why does a public web server belong in a DMZ?',
        ['Websites load faster there', 'If it is hacked, the firewall still protects the internal network', 'It needs no updates there'], 1,
        'The DMZ keeps services that everyone can reach away from the internal network.'],
      ['A company uses zero trust. An employee in the office opens the payroll system. What happens?',
        ['They get in, because the office is safe', 'They are blocked, because the office is not safe', 'User and device are checked, as they would be at home'], 2,
        'The place in the network is not a reason to trust anyone.'],
    ),
  ],
}
