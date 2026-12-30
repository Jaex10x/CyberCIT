import pingOrderDiagram from '../../../assets/networking/diagrams/ping-order.svg'
import wifiChannelsDiagram from '../../../assets/networking/diagrams/wifi-channels.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'How to find and fix network problems step by step, and the commands that help you do it.',
  sections: [
    {
      id: 'osi-troubleshooting',
      title: 'OSI-based troubleshooting',
      blocks: [
        {
          type: 'p',
          text: 'OSI-based troubleshooting uses the layers of the OSI model to check a problem in an organized order instead of guessing.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Bottom-up',
              text: 'Starts with the cables at Layer 1 and moves up. Good when nothing works.',
            },
            {
              term: 'Top-down',
              text: 'Starts with the application at Layer 7 and moves down. Good when only one program fails.',
            },
            {
              term: 'Divide and conquer',
              text: 'Starts in the middle, often with a ping at Layer 3. If it works, the lower layers are fine, so look higher.',
            },
          ],
        },
        {
          type: 'table',
          caption: 'What to check at each layer',
          head: ['Layer', 'Check'],
          rows: [
            ['5 to 7. Session, presentation, application', 'Is the service running? Does DNS work? Is the certificate valid?'],
            ['4. Transport', 'Is the port open? Is a firewall blocking it?'],
            ['3. Network', 'Are the IP address, subnet mask, gateway and routes right?'],
            ['2. Data link', 'Is the VLAN right? Is the switch port up? Is the MAC address learned?'],
            ['1. Physical', 'Is it plugged in and powered on? Are the link lights on?'],
          ],
        },
        {
          type: 'p',
          text: 'Whichever direction you choose, follow the same steps:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Identify the problem. Ask what changed and who is affected.',
            'Form a theory about the likely cause, starting with the obvious.',
            'Test the theory.',
            'Plan the fix and carry it out, one change at a time.',
            'Check that everything works, and prevent the problem from returning.',
            'Write down the cause and the fix.',
          ],
        },
        {
          type: 'example',
          text: 'A computer can ping 8.8.8.8 but cannot open any website. Layers 1 to 3 work, so you check DNS next.',
        },
      ],
    },
    {
      id: 'physical-problems',
      title: 'Physical connectivity problems',
      blocks: [
        {
          type: 'p',
          text: 'Physical problems are faults in cables, connectors, ports, power or wireless hardware. They belong to Layer 1 and are the quickest to check.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Signs',
              text: 'No link light, a “network cable unplugged” message, a connection that comes and goes, or a speed lower than expected.',
            },
            {
              term: 'Common causes',
              text: 'Loose or damaged cables, faulty ports, no power, a disabled adapter, or a copper cable longer than 100 meters.',
            },
            {
              term: 'Fixes',
              text: 'Reseat the cable, try a cable and port that you know work, check the power, and use a cable tester.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A computer has no network. Its link light is off, and replacing the patch cable brings it back.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'If a link works but is slow and shows many errors, check the speed and duplex settings. When one side uses full duplex and the other uses half duplex, collisions and errors appear.',
        },
      ],
    },
    {
      id: 'ip-problems',
      title: 'IP configuration problems',
      blocks: [
        {
          type: 'p',
          text: 'An IP configuration problem means that a device has a wrong or missing IP address, subnet mask, default gateway or DNS server.',
        },
        {
          type: 'table',
          caption: 'What the signs tell you',
          head: ['What you see', 'Likely cause'],
          rows: [
            ['A 169.254.x.x address', 'Windows could not reach a DHCP server'],
            ['Local devices work, but not the internet', 'The default gateway is wrong or missing'],
            ['Some local devices cannot be reached', 'The subnet mask is wrong'],
            ['IP addresses work, but names do not', 'The DNS server is wrong or not working'],
          ],
        },
        {
          type: 'example',
          text: 'Someone typed the address 192.168.10.25 on a computer in the 192.168.1.0/24 network. It cannot reach its gateway until it is set back to automatic.',
        },
        {
          type: 'callout',
          title: 'Try this',
          text: 'Run ipconfig /all to see the settings. If the address comes from DHCP, run ipconfig /release and then ipconfig /renew to ask for a new one.',
        },
      ],
    },
    {
      id: 'dns-problems',
      title: 'DNS resolution problems',
      blocks: [
        {
          type: 'p',
          text: 'A DNS resolution problem means that a device cannot turn a name into an IP address, or gets the wrong one. It often looks as if the whole internet is down.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Ping an IP address such as 8.8.8.8. If it answers, the internet connection works.',
            'Run nslookup www.example.com. If it fails, the problem is DNS.',
            'Ask another server with nslookup www.example.com 8.8.8.8. If that works, your usual DNS server is the problem.',
            'Run ipconfig /flushdns to clear old answers from the cache.',
          ],
        },
        {
          type: 'example',
          text: 'After a website moved to a new server, one computer still opens the old one. Clearing its DNS cache fixes it.',
        },
      ],
    },
    {
      id: 'dhcp-problems',
      title: 'DHCP problems',
      blocks: [
        {
          type: 'p',
          text: 'A DHCP problem means that devices cannot get IP settings automatically, or receive wrong ones.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'The pool is empty',
              text: 'Every address is in use. Make the range larger or the lease time shorter.',
            },
            {
              term: 'The server cannot be reached',
              text: 'It is stopped, or it is in another VLAN without a DHCP relay agent.',
            },
            {
              term: 'The settings are wrong',
              text: 'The scope contains a wrong gateway or DNS server, so every device receives it.',
            },
            {
              term: 'There is a rogue server',
              text: 'Devices receive addresses from an unexpected range. Check the “DHCP Server” line in ipconfig /all.',
            },
          ],
        },
        {
          type: 'example',
          text: 'When 300 phones join a Wi-Fi network that has only 254 usable addresses, the last ones cannot connect.',
        },
      ],
    },
    {
      id: 'routing-problems',
      title: 'Routing problems',
      blocks: [
        {
          type: 'p',
          text: 'A routing problem means that a router does not know a route to a network, or uses a wrong one. Devices can usually reach their own network but not the remote one.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Missing route',
              text: 'The router drops the packet and may answer “Destination net unreachable”.',
            },
            {
              term: 'Missing return route',
              text: 'The packets arrive, but the replies cannot come back.',
            },
            {
              term: 'Routing loop',
              text: 'Routers send the packet to each other until its TTL reaches zero.',
            },
            {
              term: 'Routing protocol fault',
              text: 'Neighbor routers stop exchanging routes, often because their settings do not match.',
            },
          ],
        },
        {
          type: 'example',
          text: 'tracert shows the same two router addresses again and again, which means there is a routing loop.',
        },
        {
          type: 'callout',
          title: 'Remember both directions',
          text: 'Check the route there and the route back. Use tracert on the computer, and look at the routing table on each router, with show ip route on Cisco devices.',
        },
      ],
    },
    {
      id: 'switching-problems',
      title: 'Switching problems',
      blocks: [
        {
          type: 'p',
          text: 'Switching problems happen at Layer 2, inside the local network, and are often caused by VLAN or cabling mistakes.',
        },
        {
          type: 'table',
          caption: 'Common switching problems',
          head: ['Problem', 'What you notice'],
          rows: [
            ['Port in the wrong VLAN', 'The device gets an address from the wrong network'],
            ['VLAN not allowed on a trunk', 'The VLAN works on one switch but not on the next'],
            ['Native VLAN mismatch', 'The switches show warnings, and traffic lands in the wrong VLAN'],
            ['Port shut down by port security', 'The port stays off (err-disabled on Cisco switches)'],
            ['Switching loop', 'The whole network becomes very slow and the switch lights flash constantly'],
          ],
        },
        {
          type: 'example',
          text: 'Someone connects both ends of a cable to the same switch. Without Spanning Tree Protocol, broadcasts circle endlessly and the network stops working.',
        },
      ],
    },
    {
      id: 'wireless-interference',
      title: 'Wireless interference',
      blocks: [
        {
          type: 'p',
          text: 'Wireless interference happens when other signals disturb a Wi-Fi channel. Devices must send data again, so the connection becomes slow or unstable.',
        },
        {
          type: 'p',
          text: 'It comes from other Wi-Fi networks, and on 2.4 GHz also from microwave ovens, Bluetooth devices and some cordless phones. Walls and metal cause a different problem: they weaken the signal.',
        },
        {
          type: 'image',
          diagram: true,
          src: wifiChannelsDiagram,
          width: 540,
          height: 232,
          alt: 'On 2.4 GHz, channels 1, 6 and 11 do not overlap. Channel 3 overlaps both channel 1 and channel 6.',
        },
        {
          type: 'example',
          text: 'A network on channel 3 is slow because it overlaps its neighbors on channels 1 and 6. Moving it to channel 11 helps.',
        },
        {
          type: 'callout',
          title: 'How to fix it',
          text: 'Scan with a Wi-Fi analyzer, choose the least busy of channels 1, 6 and 11, or move devices to 5 GHz or 6 GHz. Place the access point in the open, away from metal and microwave ovens.',
        },
      ],
    },
    {
      id: 'packet-loss',
      title: 'Packet loss',
      blocks: [
        {
          type: 'p',
          text: 'Packet loss happens when packets do not reach their destination. It is shown as a percentage of the packets sent.',
        },
        {
          type: 'p',
          text: 'TCP sends lost packets again, so downloads become slow. Voice and video calls usually use UDP, so loss is heard or seen as gaps and frozen pictures.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Common causes',
              text: 'Congestion, bad cables, weak Wi-Fi, faulty devices and overloaded routers.',
            },
            {
              term: 'How to measure it',
              text: 'ping -n 50 followed by an address shows the total loss. pathping shows where on the path it begins.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A ping test reports “Sent = 50, Received = 45, Lost = 5 (10% loss)”, which explains why a video call keeps breaking up.',
        },
        {
          type: 'callout',
          title: 'Read the results carefully',
          text: 'If one router in the middle shows loss but every hop after it shows none, there is no real problem. That router just gives ping replies a low priority.',
        },
      ],
    },
    {
      id: 'high-latency',
      title: 'High latency',
      blocks: [
        {
          type: 'p',
          text: 'Latency is the time data takes to travel from one point to another. Ping measures the round-trip time: there and back, in milliseconds (ms).',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Distance',
              text: 'Signals need time to travel. A server on another continent always has a higher latency.',
            },
            {
              term: 'Waiting in queues',
              text: 'On a busy link, packets wait in line inside routers.',
            },
            {
              term: 'Type of connection',
              text: 'Wi-Fi adds a little, mobile networks add more, and distant geostationary satellites add about 600 ms.',
            },
          ],
        },
        {
          type: 'example',
          text: 'A ping to your own gateway normally takes only a few milliseconds. If it takes 200 ms, the problem is inside your own network, not at your internet provider.',
        },
        {
          type: 'callout',
          title: 'Latency or bandwidth?',
          text: 'Bandwidth is how much data a link can carry per second, and latency is how long the data takes to arrive. Buying more bandwidth does not shorten the distance. Calls also suffer from jitter, which is variation in latency.',
        },
      ],
    },
    {
      id: 'congestion',
      title: 'Network congestion',
      blocks: [
        {
          type: 'p',
          text: 'Network congestion happens when a link or device receives more traffic than it can handle. Packets wait in queues, and when the queues are full, they are dropped.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Signs',
              text: 'Slow speeds at busy times, rising latency, jitter and packet loss.',
            },
            {
              term: 'Find the cause',
              text: 'Use monitoring tools to see which link is full and which device or program fills it.',
            },
            {
              term: 'Fixes',
              text: 'Use QoS to put important traffic first, move large backups to the night, add capacity, or divide the network.',
            },
          ],
        },
        {
          type: 'example',
          text: 'The school internet is fast at 7 AM but slow at 10 AM, when every class streams video.',
        },
      ],
    },
    {
      id: 'duplicate-ip',
      title: 'Duplicate IP addresses',
      blocks: [
        {
          type: 'p',
          text: 'A duplicate IP address, or IP conflict, happens when two devices on the same network use the same address. One or both of them lose their connection, often on and off.',
        },
        {
          type: 'p',
          text: 'The usual cause is an address typed in by hand that the DHCP server also gives to another device. To find the other device:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Look for the warning. Windows shows a message when it detects an IP address conflict.',
            'From another computer, ping the address and run arp -a to see its MAC address.',
            'Disconnect the device you know about and ping again. If something still answers, that is the other device.',
            'Give one of them a new address.',
          ],
        },
        {
          type: 'example',
          text: 'A printer was set to 192.168.1.50 by hand, and DHCP later gave 192.168.1.50 to a laptop.',
        },
        {
          type: 'callout',
          title: 'Prevent it',
          text: 'Keep fixed addresses outside the DHCP range, or use DHCP reservations, which always give the same device the same address.',
        },
      ],
    },
    {
      id: 'gateway-connectivity',
      title: 'Gateway connectivity',
      blocks: [
        {
          type: 'p',
          text: 'The default gateway is the router that connects a local network to other networks. If a device cannot reach it, the device can only talk to its own network.',
        },
        {
          type: 'p',
          text: 'Ping step by step, from near to far. The first step that fails shows where the problem is:',
        },
        {
          type: 'image',
          diagram: true,
          src: pingOrderDiagram,
          width: 540,
          height: 224,
          alt: 'From a computer, first ping the gateway 192.168.1.1, then 8.8.8.8 to test the path to the internet, then www.example.com to also test DNS.',
        },
        {
          type: 'table',
          caption: 'Where the problem is',
          head: ['First ping that fails', 'Look at'],
          rows: [
            ['Gateway', 'Cable, Wi-Fi, IP settings, VLAN, or the router itself'],
            ['8.8.8.8', 'The router’s internet connection, or the provider'],
            ['www.example.com', 'DNS'],
          ],
        },
        {
          type: 'example',
          text: 'The gateway answers but 8.8.8.8 does not, so the computer is fine and the technician checks the router’s internet connection.',
        },
        {
          type: 'callout',
          title: 'Good to know',
          text: 'Some devices and firewalls ignore ping on purpose. If a ping fails but websites open, nothing is wrong.',
        },
      ],
    },
    {
      id: 'firewall-blocking',
      title: 'Firewall blocking',
      blocks: [
        {
          type: 'p',
          text: 'A firewall can block traffic that should be allowed, so one program or port fails while everything else works. The error message is a clue:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Connection timed out',
              text: 'Nothing answered. A firewall is often silently dropping the packets.',
            },
            {
              term: 'Connection refused',
              text: 'The device answered, but no service is listening on that port, or a firewall actively rejected it.',
            },
          ],
        },
        {
          type: 'p',
          text: 'To find the cause:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Check that the service is running and works on the server itself.',
            'Test the port from another computer, for example with Test-NetConnection 192.168.1.10 -Port 443 in PowerShell.',
            'Read the firewall log and look for the blocked connection.',
            'Add a narrow rule for only the port and addresses you need.',
          ],
        },
        {
          type: 'example',
          text: 'A new web server works on its own screen but not from other computers, because Windows Firewall has no rule that allows port 80.',
        },
        {
          type: 'callout',
          title: 'Don’t turn the firewall off',
          text: 'Turning it off exposes the device, and it is easy to forget to turn it on again. Read the log and add the right rule instead.',
        },
      ],
    },
    {
      id: 'command-line-tools',
      title: 'Essential command-line tools',
      blocks: [
        {
          type: 'p',
          text: 'These commands run in the Windows Command Prompt or PowerShell. They show settings, test connections and help you find where a problem is.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'ipconfig',
              text: 'Shows the IP address, subnet mask and default gateway.',
            },
            {
              term: 'ipconfig /all',
              text: 'Adds the MAC address, DHCP server, DNS servers and lease times.',
            },
            {
              term: 'ping',
              text: 'Tests whether a device answers, and how quickly.',
              example: 'ping 192.168.1.1',
            },
            {
              term: 'tracert',
              text: 'Lists the routers on the path to a destination.',
              example: 'tracert www.example.com',
            },
            {
              term: 'nslookup',
              text: 'Asks a DNS server about a name.',
              example: 'nslookup www.example.com',
            },
            {
              term: 'netstat',
              text: 'Lists connections and listening ports.',
              example: 'netstat -ano',
            },
            {
              term: 'arp -a',
              text: 'Shows which MAC address belongs to each local IP address.',
            },
            {
              term: 'route print',
              text: 'Shows the computer’s routing table.',
            },
            {
              term: 'pathping',
              text: 'Measures packet loss at each hop. It can take several minutes.',
              example: 'pathping 8.8.8.8',
            },
            {
              term: 'getmac',
              text: 'Shows the MAC address of each network adapter.',
              example: 'getmac /v',
            },
            {
              term: 'hostname',
              text: 'Shows the computer’s name.',
            },
            {
              term: 'ssh',
              text: 'Opens an encrypted command line on another device.',
              example: 'ssh admin@192.168.1.1',
            },
            {
              term: 'curl',
              text: 'Sends a web request and shows the answer.',
              example: 'curl -I https://www.example.com',
            },
            {
              term: 'nmap',
              text: 'Finds devices and open ports. It must be installed first.',
              example: 'nmap 192.168.1.10',
            },
          ],
        },
        {
          type: 'table',
          caption: 'The same jobs on Linux',
          head: ['Windows', 'Linux'],
          rows: [
            ['ipconfig', 'ip address'],
            ['tracert', 'traceroute'],
            ['nslookup', 'nslookup or dig'],
            ['netstat', 'ss'],
            ['arp -a', 'ip neigh'],
            ['route print', 'ip route'],
            ['pathping', 'mtr'],
          ],
          mono: true,
        },
        {
          type: 'example',
          text: 'A website does not open. You run ipconfig to check the settings, ping the gateway, ping 8.8.8.8, and then run nslookup, which shows that DNS is the problem.',
        },
        {
          type: 'callout',
          title: 'Use nmap only with permission',
          text: 'Scan only your own devices, or a laboratory network where your teacher allows it.',
        },
      ],
    },
    quiz(
      ['ping 8.8.8.8 works, but no website opens by its name. What do you check next?',
        ['The cable', 'DNS', 'The default gateway'], 1,
        'The connection to the internet works, so the cable and the gateway are fine. Only the names fail.'],
      ['Only one program fails, and everything else works. Where do you start?',
        ['At the application, and work down', 'At the cable, and work up', 'At the internet provider'], 0,
        'The lower layers carry the other programs without a problem, so start at the top.'],
      ['A program says “connection refused”. What does that tell you?',
        ['The cable is unplugged', 'The name could not be found', 'The device was reached, but it does not accept the connection'], 2,
        'No service is listening on that port, or a firewall rejected it. “Timed out” would mean that nothing answered.'],
      ['tracert shows the same two routers again and again. What is wrong?',
        ['Two devices have the same IP address', 'There is a routing loop', 'The Wi-Fi signal is weak'], 1,
        'The two routers send the packet to each other until its TTL reaches zero.'],
      ['A ping to your own gateway takes 200 ms. Where is the problem?',
        ['Inside your own network', 'At your internet provider', 'At the website'], 0,
        'The packet never leaves your network. A few milliseconds would be normal.'],
    ),
  ],
}
