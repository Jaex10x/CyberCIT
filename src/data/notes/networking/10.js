import activeDirectoryDiagram from '../../../assets/networking/diagrams/active-directory.svg'
import dhcpDiagram from '../../../assets/networking/diagrams/dhcp.svg'
import dnsDiagram from '../../../assets/networking/diagrams/dns.svg'
import domainControllerDiagram from '../../../assets/networking/diagrams/domain-controller.svg'
import ftpServerDiagram from '../../../assets/networking/diagrams/ftp-server.svg'
import mailServerDiagram from '../../../assets/networking/diagrams/mail-server.svg'
import ntpDiagram from '../../../assets/networking/diagrams/ntp.svg'
import printServerDiagram from '../../../assets/networking/diagrams/print-server.svg'
import proxyTypesDiagram from '../../../assets/networking/diagrams/proxy-types.svg'
import remoteAccessDiagram from '../../../assets/networking/diagrams/remote-access.svg'
import webServerDiagram from '../../../assets/networking/diagrams/web-server.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'What the servers and services on a network do, how they work, and which ports and protocols they use.',
  sections: [
    {
      id: 'dhcp-server',
      title: 'DHCP server',
      blocks: [
        {
          type: 'p',
          text: 'A DHCP (Dynamic Host Configuration Protocol) server automatically gives devices the settings they need to use an IP network: an IP address, a subnet mask, a default gateway and the addresses of DNS servers.',
        },
        {
          type: 'p',
          text: 'Each address is leased, not given away. The server picks it from a configured range (a pool, or scope) and the device must renew the lease before it runs out. If it doesn’t, the address goes back to the pool for another device.',
        },
        {
          type: 'p',
          text: 'A device gets its lease in four messages, often remembered as DORA:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Discover',
              text: 'The device broadcasts a message to find any DHCP server on its network.',
            },
            {
              term: 'Offer',
              text: 'A server replies with an available IP address and settings.',
            },
            {
              term: 'Request',
              text: 'The device broadcasts that it accepts that offer.',
            },
            {
              term: 'Acknowledge',
              text: 'The server confirms the lease, and the device starts using the address.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: dhcpDiagram,
          width: 480,
          height: 266,
          alt: 'A new device and a DHCP server exchange four messages: Discover, Offer, Request and Acknowledge. The device ends up with the address 192.168.1.25 for 8 hours.',
        },
        {
          type: 'example',
          text: 'A student’s laptop joins the school Wi-Fi and receives the address 192.168.1.25 without anyone typing it in.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'DHCP uses UDP port 67 on the server and port 68 on the device. Broadcasts don’t cross routers, so a network without its own DHCP server needs a DHCP relay agent to pass the messages on. If no server answers, a Windows computer gives itself a 169.254.x.x address (APIPA).',
        },
      ],
    },
    {
      id: 'dns-server',
      title: 'DNS server',
      blocks: [
        {
          type: 'p',
          text: 'A DNS (Domain Name System) server answers questions about domain names. Most often, it translates a name people can remember, such as www.example.com, into the IP address computers need to connect.',
        },
        {
          type: 'p',
          text: 'There are two main kinds:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Recursive resolver',
              text: 'Finds the answer for your device by asking other DNS servers, then keeps it in a cache for a limited time, called the TTL (time to live). Your ISP, your school or a public service such as 8.8.8.8 runs one.',
            },
            {
              term: 'Authoritative server',
              text: 'Holds the official records for a domain and gives the final answer about it.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: dnsDiagram,
          width: 540,
          height: 398,
          alt: 'A computer asks a DNS resolver for the IP address of www.example.com. The resolver asks a root server, then a .com server, then the server for example.com, which answers 192.0.2.10. The resolver returns the answer to the computer and keeps it in its cache.',
        },
        {
          type: 'table',
          caption: 'Common DNS records',
          head: ['Record', 'What it stores'],
          rows: [
            ['A', 'The IPv4 address for a name'],
            ['AAAA', 'The IPv6 address for a name'],
            ['CNAME', 'An alias that points to another name'],
            ['MX', 'The mail servers that receive email for a domain'],
            ['NS', 'The authoritative DNS servers for a domain'],
            ['PTR', 'The name for an IP address (a reverse lookup)'],
          ],
        },
        {
          type: 'example',
          text: 'You type www.example.com. Your computer asks its DNS resolver, gets 192.0.2.10 back, and the browser connects to that address.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'DNS uses port 53: UDP for most lookups, and TCP for large replies and for copying a whole zone between servers.',
        },
      ],
    },
    {
      id: 'web-server',
      title: 'Web server',
      blocks: [
        {
          type: 'p',
          text: 'A web server delivers web pages and other content to clients, usually browsers, over HTTP or HTTPS. The term means both the software that answers the requests and the computer it runs on.',
        },
        {
          type: 'p',
          text: 'Some content is static, meaning files sent exactly as they are stored, such as images. Other content is dynamic, meaning it is built for each request, such as a student’s own grades page.',
        },
        {
          type: 'image',
          diagram: true,
          src: webServerDiagram,
          width: 480,
          height: 182,
          alt: 'A web browser sends the request GET /index.html to a web server, and the server responds with 200 OK and the page.',
        },
        {
          type: 'example',
          text: 'Apache HTTP Server, Nginx and Microsoft IIS are widely used web server software.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'HTTP uses TCP port 80 and HTTPS uses TCP port 443. HTTPS encrypts the traffic with TLS. The newest version of HTTP, HTTP/3, runs over UDP port 443.',
        },
      ],
    },
    {
      id: 'file-server',
      title: 'File server',
      blocks: [
        {
          type: 'p',
          text: 'A file server stores files in one central place and shares them over the network, so authorized users can open, edit and save them almost as if they were on their own computer.',
        },
        {
          type: 'p',
          text: 'Permissions decide who can read, change or delete each folder. Keeping files in one place also makes them easier to back up.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'SMB (Server Message Block)',
              text: 'The usual file sharing protocol for Windows, also supported by macOS and Linux. It uses TCP port 445.',
            },
            {
              term: 'NFS (Network File System)',
              text: 'Common between Linux and Unix systems. It uses TCP port 2049.',
            },
          ],
        },
        {
          type: 'example',
          text: 'Teachers save lesson files to a shared folder. Students can open the files but not change them.',
        },
      ],
    },
    {
      id: 'print-server',
      title: 'Print server',
      blocks: [
        {
          type: 'p',
          text: 'A print server lets many users share one or more printers. It accepts print jobs from computers, holds them in a queue, and sends them to the printer when it is ready. Holding jobs this way is called spooling.',
        },
        {
          type: 'p',
          text: 'It can also control who may use each printer and provide the right printer driver. A print server can be a computer, a small dedicated device, or a feature built into the printer itself.',
        },
        {
          type: 'image',
          diagram: true,
          src: printServerDiagram,
          width: 540,
          height: 188,
          alt: 'Three computers send jobs to a print server. Its queue shows job 1 printing and jobs 2 and 3 waiting, and it passes them to the printer.',
        },
        {
          type: 'example',
          text: 'Every computer in a laboratory prints to the same printer, and the jobs come out one after another.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'The modern standard for network printing is IPP (Internet Printing Protocol), which uses TCP port 631. Many printers also accept jobs directly on TCP port 9100.',
        },
      ],
    },
    {
      id: 'proxy',
      title: 'Proxy server',
      blocks: [
        {
          type: 'p',
          text: 'A proxy server sits between clients and servers and passes requests and responses on behalf of one side. The other side normally sees the proxy’s IP address instead of the real one.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Forward proxy',
              text: 'Acts for the clients. Schools and companies use one to filter websites, record activity and cache content that many people request.',
            },
            {
              term: 'Reverse proxy',
              text: 'Acts for the servers. It receives requests from the internet and passes them to the web servers behind it. It can balance the load, handle HTTPS encryption, cache pages and hide the servers’ addresses.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: proxyTypesDiagram,
          width: 540,
          height: 312,
          alt: 'A forward proxy stands between clients and the internet. A reverse proxy stands between the internet and a group of web servers.',
        },
        {
          type: 'example',
          text: 'A school’s forward proxy blocks gaming websites on student computers.',
        },
        {
          type: 'callout',
          title: 'A proxy is not a VPN',
          text: 'A proxy passes traffic on, but it does not encrypt it by itself. It also usually handles only certain applications, such as the browser, while a VPN can protect all of a device’s traffic.',
        },
      ],
    },
    {
      id: 'mail-server',
      title: 'Mail server',
      blocks: [
        {
          type: 'p',
          text: 'A mail server sends, receives and stores email. Different protocols handle sending and reading:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'SMTP (Simple Mail Transfer Protocol)',
              text: 'Sends email. Mail apps hand new messages to their server on port 587 (or 465), and mail servers pass messages to each other on port 25.',
            },
            {
              term: 'IMAP (Internet Message Access Protocol)',
              text: 'Reads email while keeping it on the server, so every device shows the same mailbox. It uses port 143, or 993 with TLS encryption.',
            },
            {
              term: 'POP3 (Post Office Protocol version 3)',
              text: 'Downloads email to one device and, by default in many apps, removes it from the server. It uses port 110, or 995 with TLS encryption.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: mailServerDiagram,
          width: 540,
          height: 258,
          alt: 'Ana’s mail app sends a message to her mail server using SMTP on port 587. Her server passes it to Ben’s mail server using SMTP on port 25. Ben’s mail app reads it using IMAP or POP3.',
        },
        {
          type: 'example',
          text: 'Ana emails ben@mail.example. Her mail server looks up the MX record for mail.example in DNS to find the server that receives Ben’s email.',
        },
      ],
    },
    {
      id: 'ftp-server',
      title: 'FTP server',
      blocks: [
        {
          type: 'p',
          text: 'An FTP server stores files and lets clients upload, download and manage them using the File Transfer Protocol.',
        },
        {
          type: 'p',
          text: 'FTP uses two connections. The control connection, on TCP port 21, carries the login and commands. A separate data connection carries the files and folder listings.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Active mode',
              text: 'The server opens the data connection to the client, from TCP port 20. Firewalls on the client’s side often block it.',
            },
            {
              term: 'Passive mode',
              text: 'The client opens the data connection to a port the server chooses. This works better through firewalls and NAT, so most clients use it.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: ftpServerDiagram,
          width: 480,
          height: 218,
          alt: 'An FTP client and an FTP server share two connections: a control connection on TCP port 21 for login and commands, and a separate data connection for files and folder listings.',
        },
        {
          type: 'example',
          text: 'A web designer uploads new pages to a company’s server with an FTP client.',
        },
        {
          type: 'callout',
          title: 'Security warning',
          text: 'Plain FTP sends everything, including passwords, without encryption. Use SFTP, which runs over SSH on TCP port 22, or FTPS, which is FTP protected by TLS. Despite the similar names, they are different protocols.',
        },
      ],
    },
    {
      id: 'directory-services',
      title: 'Directory services',
      blocks: [
        {
          type: 'p',
          text: 'A directory service stores information about the users, groups, computers, printers and other resources on a network in one central, searchable place.',
        },
        {
          type: 'p',
          text: 'Other systems use it to check who someone is (authentication) and what they may access (authorization). Users can then have one account for many systems, and administrators manage that account in one place.',
        },
        {
          type: 'example',
          text: 'Active Directory Domain Services, OpenLDAP and FreeIPA are directory services.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Most directory services can be searched with LDAP (Lightweight Directory Access Protocol). It uses port 389, or 636 when protected by TLS (LDAPS). LDAP is the protocol; the directory is what it searches.',
        },
      ],
    },
    {
      id: 'active-directory',
      title: 'Active Directory',
      blocks: [
        {
          type: 'p',
          text: 'Active Directory (AD) is Microsoft’s directory service for Windows networks. Its main part, Active Directory Domain Services (AD DS), stores accounts and resources and controls access to them.',
        },
        {
          type: 'p',
          text: 'It organizes a network into these parts:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Object',
              text: 'A single item, such as a user, group, computer or printer.',
            },
            {
              term: 'Organizational unit (OU)',
              text: 'A container that groups objects in a domain, so administrators can apply settings to them or let someone else manage them.',
            },
            {
              term: 'Domain',
              text: 'A group of objects that share one directory database and are managed together. It has a DNS name, such as school.example.',
            },
            {
              term: 'Tree',
              text: 'One or more domains that share a connected DNS name, such as school.example and staff.school.example.',
            },
            {
              term: 'Forest',
              text: 'One or more trees that share the same overall directory structure. It is the top level, and the security boundary of Active Directory.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: activeDirectoryDiagram,
          width: 540,
          height: 320,
          alt: 'A forest contains the domain school.example. The domain contains two organizational units, Students and Staff, and each of those contains users and computers.',
        },
        {
          type: 'example',
          text: 'An administrator uses Group Policy to block the Control Panel for every account in the Students OU.',
        },
        {
          type: 'callout',
          title: 'Don’t confuse them',
          text: 'Microsoft Entra ID, formerly called Azure Active Directory, is Microsoft’s cloud identity service. It is a separate product, not Active Directory running in the cloud.',
        },
      ],
    },
    {
      id: 'domain-controller',
      title: 'Domain controller',
      blocks: [
        {
          type: 'p',
          text: 'A domain controller (DC) is a server that runs Active Directory Domain Services. It holds a copy of the domain’s directory database, checks users and computers when they sign in, and applies the domain’s security rules.',
        },
        {
          type: 'p',
          text: 'Sign-ins normally use Kerberos (port 88). After a user signs in, the domain controller issues tickets that prove who the user is, so the password is not sent to each server they use.',
        },
        {
          type: 'image',
          diagram: true,
          src: domainControllerDiagram,
          width: 560,
          height: 326,
          alt: 'A user signs in through a domain controller and receives a sign-in ticket. The computer uses it to ask for a ticket for the file server, then shows that service ticket to the file server to open a shared folder.',
        },
        {
          type: 'p',
          text: 'A domain should have at least two domain controllers. They copy changes to each other (replication), so users can still sign in if one fails.',
        },
        {
          type: 'example',
          text: 'A student signs in to any computer in the laboratory with the same school account.',
        },
        {
          type: 'callout',
          title: 'Active Directory or domain controller?',
          text: 'Active Directory is the service. A domain controller is a server that runs it.',
        },
      ],
    },
    {
      id: 'ntp',
      title: 'Network Time Protocol',
      blocks: [
        {
          type: 'p',
          text: 'Network Time Protocol (NTP) keeps the clocks of computers and network devices in sync. An NTP server provides the time, and clients adjust their own clocks to match, allowing for the network delay. It uses UDP port 123.',
        },
        {
          type: 'p',
          text: 'Time sources are arranged in levels called strata. Stratum 0 is a reference clock, such as an atomic clock or GPS receiver. Stratum 1 servers are connected directly to one, stratum 2 servers get the time from stratum 1, and so on. A lower number means closer to the reference clock.',
        },
        {
          type: 'image',
          diagram: true,
          src: ntpDiagram,
          width: 540,
          height: 320,
          alt: 'A stratum 0 atomic clock or GPS gives the time to stratum 1 servers, which pass it to stratum 2 servers, which pass it to stratum 3 computers.',
        },
        {
          type: 'example',
          text: 'A company’s routers, servers and computers all get the time from the same internal NTP server.',
        },
        {
          type: 'callout',
          title: 'Why this matters in security',
          text: 'Investigators compare logs from many devices, so the times must match. Wrong clocks also break sign-ins and secure websites: Kerberos in Active Directory rejects clocks that differ by more than 5 minutes by default, and TLS certificates are only valid between set dates.',
        },
      ],
    },
    {
      id: 'remote-access',
      title: 'Remote access services',
      blocks: [
        {
          type: 'p',
          text: 'Remote access services let authorized users connect to a network or computer from another location. The main types do different jobs:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'VPN (Virtual Private Network)',
              text: 'Creates an encrypted tunnel to a private network, so a remote device can use its resources as if it were on site.',
            },
            {
              term: 'Remote desktop',
              text: 'Shows the screen of another computer and lets you control it. Windows uses RDP (Remote Desktop Protocol) on port 3389.',
            },
            {
              term: 'SSH (Secure Shell)',
              text: 'Gives encrypted command-line access to servers and network devices. It uses TCP port 22 and replaces Telnet, which is not encrypted.',
            },
          ],
        },
        {
          type: 'image',
          diagram: true,
          src: remoteAccessDiagram,
          width: 540,
          height: 186,
          alt: 'A laptop at home connects through an encrypted VPN tunnel across the internet to a VPN server in the school network, and can then reach its files and apps.',
        },
        {
          type: 'example',
          text: 'A teacher at home connects to the school’s VPN, then opens files on the school’s file server.',
        },
        {
          type: 'callout',
          title: 'Security warning',
          text: 'Remote access is a common way for attackers to get in. Require multi-factor authentication, keep the software updated, and don’t open RDP directly to the internet. Put it behind a VPN instead.',
        },
      ],
    },
    quiz(
      ['In which order do the four DHCP messages come?',
        ['Request, Offer, Discover, Acknowledge', 'Discover, Offer, Request, Acknowledge', 'Offer, Discover, Acknowledge, Request'], 1,
        'Remember DORA. The device asks who is there before it can request an address.'],
      ['Which DNS record names the mail servers of a domain?',
        ['MX', 'A', 'CNAME'], 0,
        'An A record holds an IPv4 address, and a CNAME is another name for the same thing.'],
      ['A server takes requests from the internet and passes them to the web servers behind it. What is it?',
        ['A forward proxy', 'A DNS resolver', 'A reverse proxy'], 2,
        'It acts for the servers. A forward proxy acts for the clients, for example in a school.'],
      ['Why do the clocks in a Windows domain have to match?',
        ['Kerberos refuses a sign-in when they differ too much', 'Passwords are made from the time', 'DHCP gives out addresses by the hour'], 0,
        'The limit is 5 minutes by default. NTP keeps the clocks together.'],
      ['A teacher at home needs files from the school’s file server. What is the safest way?',
        ['Open port 445 of the file server to the internet', 'Connect to the school’s VPN first', 'Copy the files to an FTP server'], 1,
        'The VPN encrypts the traffic and keeps the file server away from the internet.'],
    ),
  ],
}
