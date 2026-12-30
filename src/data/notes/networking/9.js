import wifi80211aImage from '../../../assets/networking/wifi-802-11a.webp'
import wifi80211bImage from '../../../assets/networking/wifi-802-11b.webp'
import wifi80211gImage from '../../../assets/networking/wifi-802-11g.webp'
import wifi80211nImage from '../../../assets/networking/wifi-802-11n.webp'
import wifi80211acImage from '../../../assets/networking/wifi-802-11ac.webp'
import wifi80211axImage from '../../../assets/networking/wifi-802-11ax.webp'
import wifi80211beImage from '../../../assets/networking/wifi-802-11be.webp'
import { quiz } from '../blocks.js'

export default {
  summary:
    'How devices communicate over the air, what sets Wi-Fi standards and frequency bands apart, and how wireless networks are extended and secured.',
  sections: [
    {
      id: 'wireless-fundamentals',
      title: 'Wireless communication fundamentals',
      blocks: [
        {
          type: 'p',
          text: 'Wireless communication is the process of transmitting data between two or more devices without using physical cables. It uses electromagnetic waves, such as radio frequency signals, to send and receive information.',
        },
        {
          type: 'p',
          text: 'Wireless communication allows devices to connect and exchange data over the air through technologies such as Wi-Fi, Bluetooth, and cellular networks.',
        },
        {
          type: 'example',
          text: 'Connecting a smartphone or laptop to the internet through a Wi-Fi router.',
        },
        {
          type: 'p',
          text: 'Basic elements of wireless communication:',
        },
        {
          type: 'terms',
          items: [
            { term: 'Transmitter', text: 'The device that sends wireless signals.' },
            { term: 'Receiver', text: 'The device that receives wireless signals.' },
            {
              term: 'Antenna',
              text: 'A component that transmits or receives radio frequency signals.',
            },
            {
              term: 'Radio frequency (RF)',
              text: 'Electromagnetic signals used to carry wireless data.',
            },
            {
              term: 'Access point',
              text: 'A device that provides wireless connectivity to a network.',
            },
            {
              term: 'Wireless channel',
              text: 'A portion of the radio frequency spectrum used for communication.',
            },
          ],
        },
      ],
    },
    {
      id: 'wifi-standards',
      title: 'Wi-Fi standards',
      blocks: [
        {
          type: 'p',
          text: 'Wi-Fi standards are technical specifications developed by the IEEE 802.11 working group that define how wireless devices communicate, including their supported frequencies, speeds, and communication methods.',
        },
        {
          type: 'p',
          text: 'Different Wi-Fi generations provide improvements in speed, capacity, efficiency, and wireless performance.',
        },
        {
          type: 'terms',
          items: [
            {
              term: '802.11a',
              text: 'An older Wi-Fi standard introduced in 1999 that operates in the 5 GHz frequency band and supports theoretical speeds of up to 54 Mbps.',
              example: 'Early wireless networks operating at 5 GHz.',
              image: {
                src: wifi80211aImage,
                width: 560,
                height: 560,
                alt: 'A dark grey SMC EZ Connect 802.11a wireless access point with two upright antennas and three status lights.',
              },
            },
            {
              term: '802.11b',
              text: 'An older Wi-Fi standard that operates in the 2.4 GHz frequency band and supports theoretical speeds of up to 11 Mbps.',
              example: 'Early home wireless networks.',
              image: {
                src: wifi80211bImage,
                width: 640,
                height: 489,
                alt: 'A Linksys Wireless-B PCI adapter card labelled 2.4 GHz 802.11b, with one black antenna.',
              },
            },
            {
              term: '802.11g',
              text: 'A Wi-Fi standard that operates in the 2.4 GHz frequency band and supports theoretical speeds of up to 54 Mbps. It is backward-compatible with 802.11b.',
              example: 'Older wireless routers supporting 2.4 GHz connections.',
              image: {
                src: wifi80211gImage,
                width: 1000,
                height: 998,
                alt: 'A silver Belkin Wireless G router labelled 2.4 GHz 802.11g, with one black antenna.',
              },
            },
            {
              term: '802.11n (Wi-Fi 4)',
              text: 'A Wi-Fi standard that operates on both 2.4 GHz and 5 GHz frequency bands and supports theoretical speeds of up to 600 Mbps. It introduced technologies such as Multiple-Input Multiple-Output (MIMO), which uses multiple antennas to improve wireless performance.',
              image: {
                src: wifi80211nImage,
                width: 800,
                height: 800,
                alt: 'A white TP-Link router with two black antennas.',
              },
            },
            {
              term: '802.11ac (Wi-Fi 5)',
              text: 'A Wi-Fi standard that operates in the 5 GHz frequency band and supports theoretical speeds of several gigabits per second, depending on its configuration. It introduced improvements such as wider channels and Multi-User MIMO (MU-MIMO).',
              image: {
                src: wifi80211acImage,
                width: 1000,
                height: 1000,
                alt: 'A black ASUS 802.11ac dual-band router with four antennas.',
              },
            },
            {
              term: '802.11ax (Wi-Fi 6 / Wi-Fi 6E)',
              text: 'A Wi-Fi standard designed to improve network efficiency, capacity, and performance, especially in environments with many connected devices.',
              points: [
                'Wi-Fi 6 supports 2.4 GHz and 5 GHz.',
                'Wi-Fi 6E extends Wi-Fi 6 into the 6 GHz band where permitted.',
                'Uses technologies such as OFDMA and improved MU-MIMO.',
              ],
              image: {
                src: wifi80211axImage,
                width: 1000,
                height: 1000,
                alt: 'A black TP-Link Wi-Fi 6E router with six antennas.',
              },
            },
            {
              term: '802.11be (Wi-Fi 7)',
              text: 'A newer Wi-Fi standard designed to deliver higher speeds, lower latency, and improved network efficiency. It supports 2.4 GHz, 5 GHz, and 6 GHz bands and introduces Multi-Link Operation (MLO), allowing supported devices to use multiple links for improved connectivity.',
              image: {
                src: wifi80211beImage,
                width: 1000,
                height: 1000,
                alt: 'A black and silver TP-Link tower router with no visible antennas, beside a Wi-Fi 7 Certified logo.',
              },
            },
          ],
        },
        {
          type: 'table',
          caption: 'Wi-Fi standards comparison',
          head: ['Standard', 'Wi-Fi generation', 'Frequency', 'Maximum theoretical speed'],
          rows: [
            ['802.11a', '—', '5 GHz', '54 Mbps'],
            ['802.11b', '—', '2.4 GHz', '11 Mbps'],
            ['802.11g', '—', '2.4 GHz', '54 Mbps'],
            ['802.11n', 'Wi-Fi 4', '2.4 / 5 GHz', '600 Mbps'],
            ['802.11ac', 'Wi-Fi 5', '5 GHz', '~6.9 Gbps'],
            ['802.11ax', 'Wi-Fi 6 / 6E', '2.4 / 5 / 6 GHz*', '~9.6 Gbps'],
            ['802.11be', 'Wi-Fi 7', '2.4 / 5 / 6 GHz*', '~46 Gbps'],
          ],
        },
        {
          type: 'callout',
          title: 'Note',
          text: '*Frequency availability depends on the Wi-Fi generation, device, regulatory region, and certification. Maximum speeds are theoretical PHY rates, not actual internet download speeds.',
        },
      ],
    },
    {
      id: 'frequency-bands',
      title: '2.4 GHz vs. 5 GHz vs. 6 GHz',
      blocks: [
        {
          type: 'p',
          text: 'These are three radio frequency bands used by modern Wi-Fi networks. Each has different characteristics in terms of speed, range, interference, and device compatibility.',
        },
        {
          type: 'terms',
          items: [
            {
              term: '2.4 GHz',
              text: '2.4 GHz is a wireless frequency band that provides wider coverage and better signal penetration through walls and obstacles, but it generally offers lower speeds and experiences more interference.',
              points: [
                'Longer coverage range.',
                'Better penetration through walls.',
                'More interference from other devices.',
                'Commonly supports older wireless devices.',
              ],
              example: 'Connecting smart home devices and phones located farther from a router.',
            },
            {
              term: '5 GHz',
              text: '5 GHz is a wireless frequency band that generally provides faster wireless speeds and more available channels than 2.4 GHz, but has a shorter effective range and weaker penetration through obstacles.',
              points: [
                'Higher potential speeds.',
                'More channel options.',
                'Generally less congestion than 2.4 GHz.',
                'Shorter range compared with 2.4 GHz.',
              ],
              example: 'Online gaming, video streaming, and downloading large files.',
            },
            {
              term: '6 GHz',
              text: '6 GHz is a newer Wi-Fi frequency band introduced for Wi-Fi 6E and also supported by Wi-Fi 7. It provides additional spectrum and wider channel options, helping reduce congestion and improve wireless performance.',
              points: [
                'More available spectrum.',
                'Supports wide channels, including 160 MHz and 320 MHz where applicable.',
                'Less interference from older Wi-Fi devices.',
                'Requires compatible Wi-Fi 6E or Wi-Fi 7 devices.',
                'Generally has limited coverage through obstacles compared with lower bands.',
              ],
              example: 'High-performance wireless gaming and large file transfers.',
            },
          ],
        },
        {
          type: 'table',
          caption: 'Frequency band comparison',
          head: ['Feature', '2.4 GHz', '5 GHz', '6 GHz'],
          rows: [
            ['Range', 'Longer', 'Medium', 'Shorter'],
            ['Speed', 'Generally lower', 'Higher', 'Very high potential'],
            ['Interference', 'Higher', 'Moderate', 'Generally lower'],
            ['Wall penetration', 'Better', 'Moderate', 'Weaker'],
            ['Compatibility', 'Widest', 'Common', 'Newer devices'],
            ['Common use', 'Basic connectivity', 'Streaming and gaming', 'High-performance Wi-Fi'],
          ],
        },
      ],
    },
    {
      id: 'ssid',
      title: 'SSID (Service Set Identifier)',
      blocks: [
        {
          type: 'p',
          text: 'An SSID is the name assigned to a wireless network so users can identify and connect to it.',
        },
        {
          type: 'p',
          text: 'It is the network name displayed when searching for available Wi-Fi connections.',
        },
        {
          type: 'example',
          text: 'A Wi-Fi network named Home_WiFi_5G or CIT-U_Student_WiFi.',
        },
      ],
    },
    {
      id: 'bssid',
      title: 'BSSID (Basic Service Set Identifier)',
      blocks: [
        {
          type: 'p',
          text: 'A BSSID is the unique identifier of a particular wireless access point or Basic Service Set. In infrastructure Wi-Fi networks, it is typically the MAC address of the access point’s radio interface.',
        },
        {
          type: 'p',
          text: 'It helps wireless devices distinguish between different access points, even when they use the same SSID.',
        },
        {
          type: 'example',
          text: 'Two access points may both broadcast School_WiFi, but each has a different BSSID.',
        },
        {
          type: 'p',
          text: 'The difference between the two:',
        },
        {
          type: 'terms',
          items: [
            { term: 'SSID', text: 'Wireless network name.' },
            { term: 'BSSID', text: 'Identifier of a specific wireless access point or radio.' },
          ],
        },
      ],
    },
    {
      id: 'wireless-channels',
      title: 'Wireless channels',
      blocks: [
        {
          type: 'p',
          text: 'Wireless channels are smaller frequency divisions within a Wi-Fi frequency band that allow wireless devices to communicate.',
        },
        {
          type: 'p',
          text: 'Routers and access points use channels to transmit and receive wireless signals.',
        },
        {
          type: 'p',
          text: 'For example, the 2.4 GHz Wi-Fi band commonly uses channels 1 through 13 in many regulatory regions, although the available channels depend on local regulations.',
        },
        {
          type: 'example',
          text: 'Setting a router to channel 1, 6, or 11 can help reduce overlapping interference in a typical 20 MHz 2.4 GHz deployment.',
        },
      ],
    },
    {
      id: 'channel-interference',
      title: 'Channel interference',
      blocks: [
        {
          type: 'p',
          text: 'Channel interference occurs when wireless signals overlap or compete with one another, reducing network performance and causing slower connections, retransmissions, and unstable connectivity.',
        },
        {
          type: 'p',
          text: 'Common causes include:',
        },
        {
          type: 'list',
          items: [
            'Nearby Wi-Fi networks using overlapping channels.',
            'Bluetooth devices.',
            'Microwave ovens.',
            'Wireless cameras and other radio devices.',
            'Too many devices communicating on the same wireless channel.',
          ],
        },
        {
          type: 'example',
          text: 'Several neighboring Wi-Fi routers using the same channel can create congestion and reduce wireless performance.',
        },
      ],
    },
    {
      id: 'wpa',
      title: 'WPA, WPA2, and WPA3',
      blocks: [
        {
          type: 'p',
          text: 'These are Wi-Fi security standards designed to protect wireless networks from unauthorized access and data interception.',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'WPA (Wi-Fi Protected Access)',
              text: 'WPA is an older wireless security protocol introduced as an improvement over WEP. It uses TKIP encryption to protect wireless communications. It is now considered outdated and should not be used in modern networks.',
            },
            {
              term: 'WPA2 (Wi-Fi Protected Access 2)',
              text: 'WPA2 is a wireless security standard that uses AES-based CCMP encryption to provide stronger protection for wireless communications. It has been widely used in home, school, and business Wi-Fi networks.',
            },
            {
              term: 'WPA3 (Wi-Fi Protected Access 3)',
              text: 'WPA3 is a newer wireless security standard that provides stronger security protections than WPA2. Its improvements include:',
              points: [
                'SAE (Simultaneous Authentication of Equals) for personal networks.',
                'Better protection against password-guessing attacks.',
                'Improved security for public Wi-Fi through Enhanced Open where supported.',
                'Stronger cryptographic options in enterprise deployments.',
              ],
            },
          ],
        },
        {
          type: 'table',
          caption: 'Security comparison',
          head: ['Standard', 'Security', 'Encryption / authentication'],
          rows: [
            ['WPA', 'Outdated', 'TKIP'],
            ['WPA2', 'Strong', 'AES-CCMP'],
            ['WPA3', 'Stronger modern protection', 'SAE and modern encryption suites'],
          ],
        },
      ],
    },
    {
      id: 'wep',
      title: 'WEP (Wired Equivalent Privacy)',
      blocks: [
        {
          type: 'p',
          text: 'WEP is an outdated wireless security protocol originally designed to provide basic protection for Wi-Fi networks.',
        },
        {
          type: 'p',
          text: 'It uses RC4 encryption and has serious security weaknesses that make it vulnerable to attacks.',
        },
        {
          type: 'example',
          text: 'Older wireless routers may still offer WEP as a security option, but it should not be used because it can be compromised easily.',
        },
      ],
    },
    {
      id: 'mac-filtering',
      title: 'MAC filtering',
      blocks: [
        {
          type: 'p',
          text: 'MAC filtering is a wireless network security feature that allows or blocks devices based on their MAC addresses.',
        },
        {
          type: 'p',
          text: 'Network administrators can create a list of approved devices that are allowed to connect to the network.',
        },
        {
          type: 'example',
          text: 'A router can be configured to allow only specific laptop and smartphone MAC addresses.',
        },
        {
          type: 'callout',
          title: 'Security note',
          text: 'MAC filtering is not strong security by itself because MAC addresses can be spoofed. Use WPA2 or WPA3 authentication instead.',
        },
      ],
    },
    {
      id: 'band-steering',
      title: 'Band steering',
      blocks: [
        {
          type: 'p',
          text: 'Band steering is a wireless network feature that encourages compatible devices to connect to a preferred Wi-Fi frequency band, such as 5 GHz instead of 2.4 GHz.',
        },
        {
          type: 'p',
          text: 'It helps distribute wireless devices across available bands to improve network performance and reduce congestion.',
        },
        {
          type: 'example',
          text: 'A router encourages a nearby smartphone to connect to 5 GHz instead of 2.4 GHz when conditions are suitable.',
        },
      ],
    },
    {
      id: 'mesh-wifi',
      title: 'Mesh Wi-Fi',
      blocks: [
        {
          type: 'p',
          text: 'Mesh Wi-Fi is a wireless networking system that uses multiple interconnected access points or nodes to provide wider and more consistent Wi-Fi coverage throughout an area.',
        },
        {
          type: 'p',
          text: 'The nodes work together to provide a unified wireless network.',
        },
        {
          type: 'example',
          text: 'Installing multiple mesh nodes in different rooms of a large house to eliminate Wi-Fi dead zones.',
        },
      ],
    },
    {
      id: 'wireless-roaming',
      title: 'Wireless roaming',
      blocks: [
        {
          type: 'p',
          text: 'Wireless roaming is the process where a wireless device moves from one access point to another while maintaining its connection to the same wireless network.',
        },
        {
          type: 'p',
          text: 'It allows users to move around a building without manually reconnecting to another Wi-Fi access point.',
        },
        {
          type: 'example',
          text: 'Walking from one floor of a school building to another while remaining connected to the same Wi-Fi network.',
        },
      ],
    },
    {
      id: 'hidden-ssid',
      title: 'Hidden SSID',
      blocks: [
        {
          type: 'p',
          text: 'A hidden SSID is a wireless network configuration where the access point does not include its network name in ordinary beacon advertisements.',
        },
        {
          type: 'p',
          text: 'Users may need to manually enter the network name to connect.',
        },
        {
          type: 'example',
          text: 'A company configures its Wi-Fi network not to display its SSID in normal wireless network scans.',
        },
        {
          type: 'callout',
          title: 'Security note',
          text: 'Hiding an SSID does not make a network secure. The network name can still be discovered through wireless traffic analysis.',
        },
      ],
    },
    {
      id: 'wireless-security',
      title: 'Wireless security',
      blocks: [
        {
          type: 'p',
          text: 'Wireless security refers to the technologies, protocols, and practices used to protect wireless networks from unauthorized access, data theft, attacks, and other security threats.',
        },
        {
          type: 'p',
          text: 'It ensures that only authorized users and devices can access network resources.',
        },
        {
          type: 'p',
          text: 'Common wireless security measures include:',
        },
        {
          type: 'terms',
          items: [
            {
              term: 'Strong passwords',
              text: 'Use long and unique Wi-Fi passwords to prevent unauthorized access.',
            },
            {
              term: 'WPA2/WPA3 encryption',
              text: 'Protects wireless communication from interception.',
            },
            {
              term: 'MAC filtering',
              text: 'Restricts network access based on device MAC addresses, although it is not a reliable security boundary.',
            },
            {
              term: 'Firmware updates',
              text: 'Keeps routers and access points protected against known vulnerabilities.',
            },
            {
              term: 'Disable WPS',
              text: 'Prevents risks associated with vulnerable Wi-Fi Protected Setup implementations.',
            },
            {
              term: 'Guest networks',
              text: 'Provides separate Wi-Fi access for visitors without giving them direct access to the main internal network.',
            },
            {
              term: 'Network monitoring',
              text: 'Helps administrators identify suspicious devices and unusual network activity.',
            },
            {
              term: 'Strong authentication',
              text: 'Uses secure credentials and, in enterprise networks, authentication methods such as 802.1X.',
            },
          ],
        },
      ],
    },
    quiz(
      ['Which Wi-Fi band reaches furthest through walls?',
        ['2.4 GHz', '5 GHz', '6 GHz'], 0,
        'It is usually slower and has more interference, but it reaches further than the other two.'],
      ['Which security do you choose for a new Wi-Fi network?',
        ['WEP', 'WPA', 'WPA3'], 2,
        'WEP and the first WPA are outdated. WPA2 with AES is fine for devices that do not support WPA3.'],
      ['Two access points both show School_WiFi. What is different?',
        ['Their SSID', 'Their BSSID', 'Nothing'], 1,
        'The SSID is the name of the network. The BSSID identifies one access point.'],
      ['You hide the name of your Wi-Fi network. Is it secure now?',
        ['Yes, nobody can find it', 'No, the name can still be read from the wireless traffic', 'Yes, if MAC filtering is on too'], 1,
        'MAC addresses can be copied as well. Encryption and a strong password are what protect the network.'],
      ['Three access points use 2.4 GHz next to each other. Which channels do not overlap?',
        ['1, 2 and 3', '1, 4 and 8', '1, 6 and 11'], 2,
        'Channels that are close together share frequencies and disturb each other.'],
    ),
  ],
}
