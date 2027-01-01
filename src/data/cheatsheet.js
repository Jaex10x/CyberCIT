// Quick reference data for the Linux machine cheatsheet window and the subnet page.

export const LINUX_COMMANDS = [
  ['pwd', 'Print the folder you are in'],
  ['ls -la', 'List all files, with permissions and hidden ones'],
  ['cd PATH', 'Move into another folder (cd ~ goes home)'],
  ['cat FILE', 'Print the contents of a file'],
  ['grep -i WORD FILE', 'Show lines that contain WORD (ignore case)'],
  ['cp SRC DST', 'Copy files or folders'],
  ['mv SRC DST', 'Move or rename a file'],
  ['mkdir DIR', 'Create a new folder'],
  ['rm FILE', 'Delete a file permanently'],
  ['chmod 600 FILE', 'Only owner can read and write (6=rw, 4=r, 2=w, 1=x)'],
  ['chmod u+x FILE', 'Let the owner run a script'],
  ['sudo CMD', 'Run one command as administrator (root)'],
  ['find / -perm -4000', 'Find SUID programs'],
  ['sha256sum -c FILE', 'Check file hashes against a list'],
  ['file NAME', 'Check a file’s real type, not just its name'],
  ['strings FILE', 'Print readable text inside a file'],
  ['ps aux', 'Show running processes and their PID'],
  ['kill PID', 'Stop a process by its PID'],
  ['ip addr show', 'Show network addresses'],
  ['nmap -p PORT HOST', 'Scan a port (-sV checks service, -v adds detail)'],
  ['ufw status / enable', 'Check or turn on the firewall'],
  ['curl -I URL', 'Fetch only HTTP response headers'],
  ['dig DOMAIN TYPE', 'Look up DNS records (MX, TXT, A)'],
  ['base64 -d', 'Decode base64 text'],
]

export const COMMON_PORTS = [
  ['21', 'TCP', 'FTP', 'File transfer (unencrypted)'],
  ['22', 'TCP', 'SSH', 'Secure remote terminal'],
  ['23', 'TCP', 'Telnet', 'Old remote terminal (unencrypted)'],
  ['25', 'TCP', 'SMTP', 'Sending email'],
  ['53', 'TCP/UDP', 'DNS', 'Domain name lookup'],
  ['67/68', 'UDP', 'DHCP', 'Automatic IP address assignment'],
  ['80', 'TCP', 'HTTP', 'Web traffic (unencrypted)'],
  ['110', 'TCP', 'POP3', 'Receiving email'],
  ['143', 'TCP', 'IMAP', 'Reading email on a server'],
  ['443', 'TCP', 'HTTPS', 'Encrypted web traffic (TLS)'],
  ['445', 'TCP', 'SMB', 'Windows file sharing'],
  ['3306', 'TCP', 'MySQL', 'Database server'],
  ['3389', 'TCP', 'RDP', 'Windows remote desktop'],
]

export const CIDR_TABLE = [
  ['/22', '255.255.252.0', '1,024', '1,022'],
  ['/23', '255.255.254.0', '512', '510'],
  ['/24', '255.255.255.0', '256', '254'],
  ['/25', '255.255.255.128', '128', '126'],
  ['/26', '255.255.255.192', '64', '62'],
  ['/27', '255.255.255.224', '32', '30'],
  ['/28', '255.255.255.240', '16', '14'],
  ['/29', '255.255.255.248', '8', '6'],
  ['/30', '255.255.255.252', '4', '2'],
]

export const OSI_LAYERS = [
  ['7', 'Application', 'Data', 'HTTP, HTTPS, DNS, SSH, SMTP'],
  ['6', 'Presentation', 'Data', 'TLS, encoding, compression'],
  ['5', 'Session', 'Data', 'Sessions and dialogs'],
  ['4', 'Transport', 'Segment / Datagram', 'TCP, UDP, ports'],
  ['3', 'Network', 'Packet', 'IP, ICMP, routers'],
  ['2', 'Data Link', 'Frame', 'Ethernet, MAC, switches'],
  ['1', 'Physical', 'Bits', 'Cables, fiber, radio waves'],
]
