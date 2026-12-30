import vlsmFlsmDiagram from '../../../assets/networking/diagrams/vlsm-flsm.svg'
import { quiz } from '../blocks.js'

export default {
  summary:
    'Convert between binary and decimal, calculate any subnet by hand, and divide a network into equal parts (FLSM) or parts of different sizes (VLSM).',
  sections: [
    {
      id: 'binary-to-decimal',
      title: 'Binary-to-decimal conversion',
      blocks: [
        {
          type: 'p',
          text: 'Computers read an IP address as bits, each of which is 0 or 1. Each of the 8 bits in an octet has a place value: 128, 64, 32, 16, 8, 4, 2, 1.',
        },
        {
          type: 'p',
          text: 'To convert binary to decimal, add up the place values that have a 1: 01001101 is 64 + 8 + 4 + 1 = 77.',
        },
        {
          type: 'worked',
          title: 'Worked example: one octet',
          given: '10101100',
          steps: [
            'Write the place values above the bits: 128, 64, 32, 16, 8, 4, 2, 1.',
            'The bits with a 1 are 128, 32, 8 and 4.',
            'Add them: 128 + 32 + 8 + 4 = 172.',
          ],
          answer: [
            ['Decimal', '172'],
          ],
        },
        {
          type: 'callout',
          title: 'Quick check',
          text: 'If the last bit is 1, the number is odd. If all 8 bits are 1, the number is 255.',
        },
      ],
    },
    {
      id: 'decimal-to-binary',
      title: 'Decimal-to-binary conversion',
      blocks: [
        {
          type: 'p',
          text: 'To convert an octet to binary, use the place values of its 8 bits: 128, 64, 32, 16, 8, 4, 2, 1. Start at 128 and, for each value, write 1 if it fits in what is left of the number (then subtract it), or 0 if it does not.',
        },
        {
          type: 'table',
          caption: 'Converting octets to binary with bit place values',
          head: ['Decimal', '128', '64', '32', '16', '8', '4', '2', '1', 'Sum'],
          mono: true,
          rows: [
            ['192', '1', '1', '0', '0', '0', '0', '0', '0', '128 + 64'],
            ['168', '1', '0', '1', '0', '1', '0', '0', '0', '128 + 32 + 8'],
            ['10', '0', '0', '0', '0', '1', '0', '1', '0', '8 + 2'],
            ['77', '0', '1', '0', '0', '1', '1', '0', '1', '64 + 8 + 4 + 1'],
          ],
        },
        {
          type: 'worked',
          title: 'Worked example: one octet',
          given: '200',
          steps: [
            '128 fits in 200, so write 1. 200 − 128 = 72.',
            '64 fits in 72, so write 1. 72 − 64 = 8.',
            '32 and 16 do not fit in 8, so write 0 and 0.',
            '8 fits in 8, so write 1. Nothing is left, so the last three bits are 0.',
          ],
          answer: [
            ['Binary', '11001000'],
          ],
        },
      ],
    },
    {
      id: 'subnet-masks',
      title: 'Calculating subnet masks',
      blocks: [
        {
          type: 'p',
          text: 'The prefix tells you how many bits of the mask are 1. Fill the octets from left to right: every full group of 8 bits gives 255, and the bits left over give the value of the next octet.',
        },
        {
          type: 'table',
          caption: 'Bits left over and their mask value',
          head: ['Bits left over', 'Binary', 'Mask value', 'Block size'],
          rows: [
            ['1', '10000000', '128', '128'],
            ['2', '11000000', '192', '64'],
            ['3', '11100000', '224', '32'],
            ['4', '11110000', '240', '16'],
            ['5', '11111000', '248', '8'],
            ['6', '11111100', '252', '4'],
            ['7', '11111110', '254', '2'],
          ],
        },
        {
          type: 'worked',
          title: 'From prefix to mask',
          given: '/21',
          steps: [
            '21 = 8 + 8 + 5, so there are two full octets and 5 bits left over.',
            'The two full octets are 255 and 255.',
            '5 bits are 11111000 = 248.',
            'The last octet has no network bits, so it is 0.',
          ],
          answer: [
            ['Subnet mask', '255.255.248.0'],
          ],
        },
        {
          type: 'worked',
          title: 'From number of hosts to mask',
          given: '60 hosts',
          steps: [
            'Find the smallest number of host bits h where 2^h − 2 is at least 60.',
            '2⁵ − 2 = 30 is too small. 2⁶ − 2 = 62 is enough, so h = 6.',
            'Prefix = 32 − 6 = 26.',
          ],
          answer: [
            ['Prefix', '/26'],
            ['Subnet mask', '255.255.255.192'],
          ],
        },
      ],
    },
    {
      id: 'network-addresses',
      title: 'Finding network addresses',
      blocks: [
        {
          type: 'p',
          text: 'The network address is the first address of a subnet. To find it, use the octet where the mask is neither 255 nor 0, and calculate the block size: 256 − the mask value.',
        },
        {
          type: 'p',
          text: 'Subnets start at multiples of the block size. The network address is the multiple that is equal to or just below the address.',
        },
        {
          type: 'worked',
          title: 'Finding the network address',
          given: '10.0.0.150/27',
          steps: [
            '/27 is 255.255.255.224, so look at the 4th octet.',
            'Block size = 256 − 224 = 32.',
            'Multiples of 32 are 0, 32, 64, 96, 128, 160 and so on.',
            '150 is between 128 and 160, so the subnet starts at 128.',
          ],
          answer: [
            ['Network address', '10.0.0.128'],
          ],
        },
      ],
    },
    {
      id: 'broadcast-addresses',
      title: 'Finding broadcast addresses',
      blocks: [
        {
          type: 'p',
          text: 'The broadcast address is the last address of a subnet. It is always one less than the network address of the next subnet.',
        },
        {
          type: 'p',
          text: 'Broadcast address = network address + block size − 1, in the octet you are working with. All octets after it become 255.',
        },
        {
          type: 'worked',
          title: 'Finding the broadcast address',
          given: '10.0.0.150/27',
          steps: [
            'The network address is 10.0.0.128 and the block size is 32.',
            'The next subnet starts at 128 + 32 = 160.',
            'One less than 160 is 159.',
          ],
          answer: [
            ['Broadcast address', '10.0.0.159'],
          ],
        },
        {
          type: 'callout',
          title: 'Quick check',
          text: 'The broadcast address is always an odd number, and the network address is always even, except in the special /31 and /32 subnets.',
        },
      ],
    },
    {
      id: 'usable-hosts',
      title: 'Calculating usable hosts',
      blocks: [
        {
          type: 'p',
          text: 'First count the host bits: 32 − the prefix. Then usable hosts = 2^(host bits) − 2. You subtract 2 because the network address and the broadcast address cannot be given to devices.',
        },
        {
          type: 'worked',
          title: 'Counting usable hosts',
          given: '10.0.0.150/27',
          steps: [
            'Host bits = 32 − 27 = 5.',
            '2⁵ = 32 addresses in total.',
            '32 − 2 = 30 usable hosts.',
            'They run from the network address + 1 to the broadcast address − 1.',
          ],
          answer: [
            ['Usable hosts', '30'],
            ['Usable range', '10.0.0.129 – 10.0.0.158'],
          ],
        },
        {
          type: 'callout',
          title: 'The exceptions',
          text: 'A /31 has 2 usable addresses and is used for links between two routers. A /32 is a single address.',
        },
      ],
    },
    {
      id: 'dividing',
      title: 'Dividing networks into subnets',
      blocks: [
        {
          type: 'p',
          text: 'To divide a network, borrow bits from the host part. Each borrowed bit doubles the number of subnets and halves their size: n borrowed bits give 2ⁿ subnets.',
        },
        {
          type: 'worked',
          title: 'Dividing a network into 4 subnets',
          given: '192.168.1.0/24 into 4',
          steps: [
            '2² = 4, so borrow 2 bits.',
            'New prefix = 24 + 2 = 26, which is 255.255.255.192.',
            'Block size = 256 − 192 = 64.',
            'The subnets start at .0, .64, .128 and .192.',
          ],
          answer: [
            ['New prefix', '/26'],
            ['Usable hosts in each', '62'],
          ],
        },
        {
          type: 'table',
          caption: 'The four subnets',
          head: ['Subnet', 'Usable range', 'Broadcast'],
          rows: [
            ['192.168.1.0/26', '192.168.1.1 – .62', '192.168.1.63'],
            ['192.168.1.64/26', '192.168.1.65 – .126', '192.168.1.127'],
            ['192.168.1.128/26', '192.168.1.129 – .190', '192.168.1.191'],
            ['192.168.1.192/26', '192.168.1.193 – .254', '192.168.1.255'],
          ],
        },
        {
          type: 'callout',
          title: 'If the number is not a power of two',
          text: 'Round up. For 5 subnets you need 3 borrowed bits, because 2² = 4 is too few and 2³ = 8 is enough. Three subnets stay free for later.',
        },
      ],
    },
    {
      id: 'calculating',
      title: 'CIDR calculations',
      blocks: [
        {
          type: 'p',
          text: 'Given any address and prefix, you can work out its network ID, broadcast address, usable range and host count. The quickest way by hand is the block size (or "magic number") method.',
        },
        {
          type: 'list',
          items: [
            'Find the interesting octet: the octet where the mask is neither 255 nor 0.',
            'Block size = 256 − the mask value in that octet. Subnets start at every multiple of the block size: 0, block, 2 × block, …',
            'Network ID: the multiple of the block size at or just below the address’s value in that octet. Octets after it become 0.',
            'Broadcast address: the next subnet’s start minus 1. Octets after it become 255.',
            'Usable range: network ID + 1 up to broadcast − 1.',
          ],
        },
        {
          type: 'worked',
          title: 'Worked example 1: the 4th octet',
          given: '192.168.10.77/26',
          steps: [
            '/26 = 255.255.255.192, so the interesting octet is the 4th (mask value 192).',
            'Block size = 256 − 192 = 64. Subnets start at .0, .64, .128 and .192.',
            '77 sits between 64 and 127, so the network ID is 192.168.10.64.',
            'The next subnet starts at .128, so the broadcast is 192.168.10.127.',
            'Hosts = 2^(32 − 26) − 2 = 2⁶ − 2 = 62.',
          ],
          answer: [
            ['Subnet mask', '255.255.255.192'],
            ['Network ID', '192.168.10.64'],
            ['Broadcast', '192.168.10.127'],
            ['Usable range', '192.168.10.65 – 192.168.10.126'],
            ['Usable hosts', '62'],
          ],
        },
        {
          type: 'p',
          text: 'You can check the network ID in binary with a bitwise AND: every bit of the address is kept where the mask has a 1, and set to 0 where it has a 0. 77 is 01001101 and 192 is 11000000, so 77 AND 192 = 01000000 = 64.',
        },
        {
          type: 'worked',
          title: 'Worked example 2: the 3rd octet',
          given: '172.16.45.200/20',
          steps: [
            '/20 = 255.255.240.0, so the interesting octet is the 3rd (mask value 240).',
            'Block size = 256 − 240 = 16. Subnets start at 172.16.0.0, 172.16.16.0, 172.16.32.0, 172.16.48.0, …',
            '45 sits between 32 and 47, so the network ID is 172.16.32.0. The 4th octet becomes 0.',
            'The next subnet starts at 172.16.48.0, so the broadcast is 172.16.47.255. The 4th octet becomes 255.',
            'Hosts = 2^(32 − 20) − 2 = 2¹² − 2 = 4,094.',
          ],
          answer: [
            ['Subnet mask', '255.255.240.0'],
            ['Network ID', '172.16.32.0'],
            ['Broadcast', '172.16.47.255'],
            ['Usable range', '172.16.32.1 – 172.16.47.254'],
            ['Usable hosts', '4,094'],
          ],
        },
      ],
    },
    {
      id: 'vlsm-allocation',
      title: 'VLSM subnet allocation',
      blocks: [
        {
          type: 'p',
          text: 'With VLSM, every subnet gets the size it needs. The important rule is to place the largest subnet first. This way, every subnet starts at a multiple of its own size and none of them overlap.',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'List the networks from the most hosts to the fewest.',
            'For each one, find the smallest subnet that is big enough.',
            'Place the first at the start of the block, and each next one right after the one before it.',
          ],
        },
        {
          type: 'worked',
          title: 'Planning an office with VLSM',
          given: '192.168.10.0/24 for 100, 50 and 25 hosts and a router link',
          steps: [
            '100 hosts need a /25 (126 usable). It starts at .0 and ends at .127.',
            '50 hosts need a /26 (62 usable). It starts at .128 and ends at .191.',
            '25 hosts need a /27 (30 usable). It starts at .192 and ends at .223.',
            'The router link needs 2 addresses, so a /30. It starts at .224 and ends at .227.',
          ],
          answer: [
            ['100 hosts', '192.168.10.0/25'],
            ['50 hosts', '192.168.10.128/26'],
            ['25 hosts', '192.168.10.192/27'],
            ['Router link', '192.168.10.224/30'],
            ['Still free', '192.168.10.228 – 192.168.10.255'],
          ],
        },
        {
          type: 'callout',
          title: 'Count the gateway',
          text: 'Remember that the router also needs an address in each subnet. If you have exactly 30 computers, a /27 with 30 usable addresses is already too small.',
        },
      ],
    },
    {
      id: 'flsm-allocation',
      title: 'FLSM subnet allocation',
      blocks: [
        {
          type: 'p',
          text: 'FLSM (Fixed Length Subnet Mask) gives every subnet the same size and the same mask. It is simple to plan, but it wastes addresses when networks have different sizes.',
        },
        {
          type: 'image',
          diagram: true,
          src: vlsmFlsmDiagram,
          width: 540,
          height: 294,
          alt: 'With VLSM, 192.168.10.0/24 is divided into a /25 for 100 hosts, a /26 for 50 hosts, a /27 for 25 hosts and a /30 for a router link, and some addresses stay free. With FLSM, the same network gives four /26 subnets with 62 hosts each, and none is big enough for 100 hosts.',
        },
        {
          type: 'table',
          caption: 'Comparing FLSM and VLSM',
          head: ['Feature', 'FLSM', 'VLSM'],
          rows: [
            ['Subnet size', 'All the same', 'Each as large as needed'],
            ['Planning', 'Easy', 'Needs more care'],
            ['Wasted addresses', 'Often many', 'Few'],
            ['Best for', 'Networks of similar size', 'Networks of different sizes'],
          ],
        },
        {
          type: 'example',
          text: 'A school has 8 laboratories with 25 computers each. FLSM fits well: 192.168.20.0/24 divided into eight /27 subnets gives each laboratory 30 usable addresses.',
        },
      ],
    },
    {
      id: 'check-subnetting',
      title: 'Practice questions',
      blocks: [
        {
          type: 'practice',
          items: [
            {
              q: 'Convert 11000000.10101000.00000001.00001010 to dotted decimal.',
              a: '192.168.1.10',
            },
            {
              q: 'Find the network ID, broadcast address and usable range of 10.4.19.200/28.',
              a: '/28 = 255.255.255.240, block size 16. 200 falls in 192–207. Network 10.4.19.192, broadcast 10.4.19.207, usable 10.4.19.193 – 10.4.19.206 (14 hosts).',
            },
            {
              q: 'Find the network ID, broadcast address and usable range of 172.19.91.128/27.',
              a: '/27 = 255.255.255.224, block size 32. 128 is itself a multiple of 32, so it is the network ID: 172.19.91.128. Broadcast 172.19.91.159, usable 172.19.91.129 – 172.19.91.158 (30 hosts).',
            },
            {
              q: 'A team needs one subnet with at least 50 hosts. Which prefix wastes the fewest addresses?',
              a: '/26, with 62 usable hosts. A /27 has only 30, and a /25 (126) wastes more.',
            },
            {
              q: 'What is the subnet mask for /19?',
              a: '255.255.224.0. 19 = 8 + 8 + 3, and 3 bits are 11100000 = 224.',
            },
            {
              q: 'You need 6 equal subnets from 192.168.50.0/24. Which prefix do you use, and how many hosts fit in each?',
              a: '/27. You borrow 3 bits, because 2³ = 8 is enough for 6. Each subnet has 30 usable hosts.',
            },
            {
              q: 'Use VLSM on 10.1.1.0/24 for networks of 60, 28 and 12 hosts, gateways included.',
              a: '60 hosts: 10.1.1.0/26. 28 hosts: 10.1.1.64/27. 12 hosts: 10.1.1.96/28. The addresses from 10.1.1.112 on stay free.',
            },
          ],
        },
      ],
    },
    quiz(
      ['What is 192 in binary?',
        ['10100000', '11000000', '11100000'], 1,
        '192 is 128 + 64, so only the first two bits are 1.'],
      ['Which subnet mask belongs to /27?',
        ['255.255.255.224', '255.255.255.192', '255.255.255.240'], 0,
        '27 is 24 + 3, and three bits are 128 + 64 + 32 = 224.'],
      ['Which subnet contains 10.0.0.77/28?',
        ['10.0.0.72/28', '10.0.0.76/28', '10.0.0.64/28'], 2,
        'The block size is 256 − 240 = 16, so subnets start at .64 and .80. 77 is between them.'],
      ['You divide a /24 into 8 equal subnets. What is the new prefix?',
        ['/26', '/27', '/32'], 1,
        '2³ = 8, so you borrow 3 bits: 24 + 3 = 27.'],
      ['You plan subnets of different sizes with VLSM. Which one do you place first?',
        ['The largest', 'The smallest', 'The link between the routers'], 0,
        'Then every subnet starts at a multiple of its own size, and none of them overlap.'],
    ),
  ],
}
