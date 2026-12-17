import { useId } from 'react'

// Illustrated topic logos (original artwork, 120 × 120 grid), one per unit.
// Soft gradients and a ground shadow give them a raised, 3D-ish look.
// Hex values are lighter/darker steps of the palette in index.css
// (navy #142b4a, blue #2563eb, sky #38bdf8, green #16a34a, danger #dc2626).
const RAMPS = {
  navy: ['#2e5384', '#142b4a'],
  blue: ['#6b97f7', '#1d4ed8'],
  sky: ['#8edcfd', '#0b94d1'],
  green: ['#5ee08f', '#13833b'],
  red: ['#f88a8a', '#b91c1c'],
  paper: ['#ffffff', '#dfe7f1'],
  steel: ['#e7edf5', '#9fb0c6'],
  gold: ['#fde68a', '#d98a06'],
  screen: ['#0f223b', '#1c3a61'],
}

function Defs({ p }) {
  return (
    <defs>
      {Object.entries(RAMPS).map(([name, [from, to]]) => (
        <linearGradient key={name} id={`${p}-${name}`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      ))}
    </defs>
  )
}

const Shadow = ({ rx = 34 }) => (
  <ellipse cx="60" cy="110" rx={rx} ry="5.5" fill="#142b4a" opacity="0.16" />
)

// A small white glint, top-left of a shape.
const Glint = ({ x, y, r = 3.2 }) => <circle cx={x} cy={y} r={r} fill="#fff" opacity="0.7" />

const ART = {
  // Hub and spoke: a globe node linked to four devices.
  networking: (g) => (
    <>
      <Shadow />
      <g stroke="#142b4a" strokeOpacity="0.28" strokeWidth="5" strokeLinecap="round">
        <path d="M60 56 24 32M60 56 96 32M60 56 28 88M60 56 92 88" />
      </g>
      <circle cx="24" cy="32" r="12" fill={g('sky')} />
      <circle cx="96" cy="32" r="12" fill={g('green')} />
      <circle cx="28" cy="88" r="12" fill={g('navy')} />
      <circle cx="92" cy="88" r="12" fill={g('sky')} />
      <Glint x={20} y={28} />
      <Glint x={92} y={28} />
      <Glint x={24} y={84} />
      <Glint x={88} y={84} />
      <circle cx="60" cy="56" r="25" fill={g('blue')} />
      <g fill="none" stroke="#fff" strokeWidth="2.6" strokeOpacity="0.92">
        <circle cx="60" cy="56" r="15" />
        <ellipse cx="60" cy="56" rx="6.5" ry="15" />
        <path d="M45 56h30M47.5 48h25M47.5 64h25" />
      </g>
      <path d="M43 44a22 22 0 0 1 12-11" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.5" fill="none" />
    </>
  ),

  // Padlock with a gold key.
  infosec: (g) => (
    <>
      <Shadow />
      <path d="M40 54V40a20 20 0 0 1 40 0v14" fill="none" stroke={g('steel')} strokeWidth="10" strokeLinecap="round" />
      <rect x="26" y="50" width="68" height="54" rx="14" fill={g('blue')} />
      <rect x="32" y="55" width="56" height="9" rx="4.5" fill="#fff" opacity="0.22" />
      <circle cx="60" cy="76" r="8" fill="#142b4a" />
      <path d="M56.5 79h7l2 13h-11z" fill="#142b4a" />
      <g transform="rotate(-38 92 92)">
        <circle cx="92" cy="92" r="10" fill="none" stroke={g('gold')} strokeWidth="6" />
        <rect x="100" y="89" width="22" height="6" rx="3" fill={g('gold')} />
        <rect x="113" y="93" width="4" height="7" rx="1.5" fill="#d98a06" />
        <rect x="106" y="93" width="4" height="5" rx="1.5" fill="#d98a06" />
      </g>
    </>
  ),

  // Clipboard checklist with an approval seal.
  grc: (g) => (
    <>
      <Shadow rx={30} />
      <rect x="24" y="18" width="66" height="88" rx="11" fill={g('green')} />
      <rect x="31" y="27" width="52" height="72" rx="6" fill={g('paper')} />
      <rect x="44" y="12" width="26" height="14" rx="6" fill={g('navy')} />
      <circle cx="57" cy="18" r="2.6" fill="#8edcfd" />
      {[42, 60, 78].map((y, i) => (
        <g key={y}>
          <rect x="37" y={y - 6} width="12" height="12" rx="3.5" fill={i < 2 ? '#16a34a' : '#fff'} stroke="#16a34a" strokeWidth="2" />
          {i < 2 && (
            <path d={`M39.8 ${y}l2.6 2.6 4.6-5`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          )}
          <rect x="54" y={y - 2.5} width={i === 1 ? 18 : 23} height="5" rx="2.5" fill="#142b4a" opacity="0.22" />
        </g>
      ))}
      <path d="M86 92l-5 18 7-4 5 6 3-18z" fill="#b91c1c" />
      <circle cx="90" cy="86" r="14" fill={g('gold')} />
      <circle cx="90" cy="86" r="9" fill="none" stroke="#fff" strokeWidth="2" opacity="0.8" />
      <path d="M90 80.5l1.7 3.6 3.9.4-2.9 2.6.8 3.8-3.5-2-3.5 2 .8-3.8-2.9-2.6 3.9-.4z" fill="#fff" />
    </>
  ),

  // Analyst monitor with a live pulse and an alert.
  soc: (g) => (
    <>
      <Shadow rx={30} />
      <rect x="52" y="82" width="16" height="16" fill={g('steel')} />
      <rect x="36" y="96" width="48" height="9" rx="4.5" fill={g('steel')} />
      <rect x="12" y="20" width="96" height="66" rx="12" fill={g('navy')} />
      <rect x="19" y="27" width="82" height="52" rx="6" fill={g('screen')} />
      <path d="M24 56h14l5-12 7 24 6-30 6 26 5-8h29" fill="none" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="#16a34a">
        <rect x="26" y="70" width="5" height="4" rx="1" />
        <rect x="34" y="67" width="5" height="7" rx="1" />
        <rect x="42" y="69" width="5" height="5" rx="1" />
      </g>
      <rect x="19" y="27" width="82" height="9" rx="4" fill="#fff" opacity="0.06" />
      <circle cx="100" cy="22" r="13" fill="#dc2626" opacity="0.22" />
      <circle cx="100" cy="22" r="8.5" fill={g('red')} />
      <rect x="98.8" y="16.5" width="2.4" height="7" rx="1.2" fill="#fff" />
      <circle cx="100" cy="26.5" r="1.4" fill="#fff" />
    </>
  ),

  // A bug under a magnifying glass.
  appsec: (g) => (
    <>
      <Shadow />
      <g stroke="#142b4a" strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path d="M30 52l-12-6M28 66H14M30 80l-12 8M74 52l12-6M76 66h14M74 80l12 8" />
        <path d="M46 30l-7-10M58 30l7-10" />
      </g>
      <ellipse cx="52" cy="68" rx="24" ry="28" fill={g('red')} />
      <path d="M52 42v52" stroke="#7f1414" strokeWidth="2.5" opacity="0.5" />
      <circle cx="52" cy="36" r="13" fill={g('navy')} />
      <circle cx="47" cy="34" r="2.6" fill="#fff" />
      <circle cx="57" cy="34" r="2.6" fill="#fff" />
      <circle cx="41" cy="60" r="4" fill="#7f1414" opacity="0.55" />
      <circle cx="62" cy="76" r="4" fill="#7f1414" opacity="0.55" />
      <Glint x={38} y={50} r={4} />
      <path d="M96 98l12 12" stroke={g('navy')} strokeWidth="11" strokeLinecap="round" />
      <circle cx="84" cy="84" r="18" fill="#8edcfd" fillOpacity="0.45" stroke={g('steel')} strokeWidth="7" />
      <path d="M75 78a11 11 0 0 1 8-6" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
    </>
  ),

  // A cloud guarded by a shield.
  cloud: (g) => (
    <>
      <Shadow />
      <path
        d="M30 84C18 84 10 75 13 64c2-8 10-13 18-12 2-15 15-25 30-23 12 2 20 10 23 21 13-2 25 7 25 20 0 9-7 14-15 14z"
        fill={g('paper')}
      />
      <path
        d="M30 84C18 84 10 75 13 64c2-8 10-13 18-12 2-15 15-25 30-23 12 2 20 10 23 21 13-2 25 7 25 20 0 9-7 14-15 14z"
        fill="none"
        stroke="#38bdf8"
        strokeOpacity="0.5"
        strokeWidth="2.5"
      />
      <path d="M24 60c2-4 6-6 10-6" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M60 54l22 8v15c0 15-10 24-22 29-12-5-22-14-22-29V62z" fill={g('blue')} />
      <path d="M60 60l16 6v11c0 11-7 18-16 22z" fill="#fff" opacity="0.14" />
      <path d="M51 79l6.5 6.5L70 73" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  // "All topics": three stacked tiles.
  all: (g) => (
    <>
      <Shadow rx={30} />
      <path d="M60 70 18 50l42-20 42 20z" fill={g('navy')} transform="translate(0 26)" />
      <path d="M60 70 18 50l42-20 42 20z" fill={g('sky')} transform="translate(0 12)" />
      <path d="M60 70 18 50l42-20 42 20z" fill={g('blue')} />
      <path d="M34 50l26-12" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
    </>
  ),
}

export default function TopicArt({ topic, size = 120, className }) {
  const p = `ta${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const draw = ART[topic] ?? ART.all
  const g = (name) => `url(#${p}-${name})`
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <Defs p={p} />
      {draw(g)}
    </svg>
  )
}
