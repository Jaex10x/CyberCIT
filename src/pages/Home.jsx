import { useState } from 'react'
import BenchCanvas from '../components/BenchCanvas.jsx'
import PatchPanel from '../components/PatchPanel.jsx'
import { packetOf } from '../components/packet.js'
import { BENCH_TASKS, heroBench } from '../data/benchTasks.js'
import { cableAt, isLinkUp, ping } from '../lib/net/sim.js'
import { ROUTES } from '../routes.js'
import machinePicture from '../assets/home/machine.webp'
import './home.css'

export default function Home() {
  return (
    <>
      <title>CyberCIT: learn cybersecurity for free</title>
      <section className="hero">
        <div className="wrap hero-text">
          <h1>Learn how networks work, then how they get attacked.</h1>
          <div>
            <p>
              Free lessons, and labs on a practice Linux computer that runs in your browser. No account
              needed.
            </p>
            <p className="buttons">
              <a className="button" href={ROUTES.topic('networking')}>Start with networking</a>
              <a className="link" href={ROUTES.machine}>Open the Linux machine</a>
            </p>
          </div>
        </div>
        <PatchPanel />
      </section>
      <MissingCable />
      <Machine />
    </>
  )
}

const TARGET = '192.168.1.20'

// A working network with one cable missing.
function MissingCable() {
  const [narrow] = useState(() => window.innerWidth < 720)
  const [net, setNet] = useState(() => heroBench(narrow))
  const [packet, setPacket] = useState(null)
  const [message, setMessage] = useState(null)

  const cable = cableAt(net, 'PC2', 'Fa0')
  const plugged = cable && isLinkUp(net, cable)
  const status = message ?? (plugged
    ? 'The link lights are green. Now see if PC1 can reach PC2.'
    : 'Drag from the port of PC2 to a free port on the switch.')

  const send = () => {
    const result = ping(net, 'PC1', TARGET)
    setPacket(packetOf(net, result))
    setMessage(result.ok
      ? `Reply from ${TARGET}. You just built a working network.`
      : 'No reply. Nothing is plugged into PC2, so the ping never arrives.')
  }

  return (
    <section className="wrap home-bench" aria-labelledby="home-bench">
      <h2 id="home-bench">PC2 is offline. Plug it in.</h2>
      <div className="home-bench-surface">
        <BenchCanvas
          net={net}
          onChange={(next) => { setNet(next); setMessage(null) }}
          onProblem={setMessage}
          onPlug={setPacket}
          width={narrow ? 600 : 1120}
          height={narrow ? 310 : 240}
          movable={false}
          packet={packet}
          label="Two PCs and a switch. PC2 has no cable yet."
        />
      </div>
      <div className="home-bench-bar">
        <p role="status">{status}</p>
        <button type="button" className="button" onClick={send}>Ping PC2</button>
      </div>
      <div className="home-more">
        <p>
          On the network bench you choose the cables, set the addresses, and find out why a ping fails.
        </p>
        <ul className="link-list">
          {BENCH_TASKS.map((t) => (
            <li key={t.id}><a href={ROUTES.task(t.id)}>{t.title}</a></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const LABS_SHOWN = [
  ['soc-bruteforce', 'Investigate a password attack'],
  ['malware-process', 'Hunt down a crypto miner'],
  ['crypto-passwords', 'See how fast weak passwords fall'],
  ['pentest-suid', 'Find a way to become root'],
]

function Machine() {
  return (
    <section className="home-machine" aria-labelledby="home-machine">
      <a className="home-machine-picture" href={ROUTES.lab('soc-bruteforce')}>
        <img
          src={machinePicture}
          width="1440"
          height="900"
          loading="lazy"
          alt="The Linux machine with a terminal and the steps of the lab “Investigate a password attack”."
        />
      </a>
      <div>
        <h2 id="home-machine">A Linux computer that you can break</h2>
        <p>
          It has a desktop, files, logs and a small network to scan. It is a simulation, so nothing you
          type can do any harm.
        </p>
        <ul>
          {LABS_SHOWN.map(([id, title]) => (
            <li key={id}><a href={ROUTES.lab(id)}>{title}</a></li>
          ))}
        </ul>
        <a className="button" href={ROUTES.machine}>Open the Linux machine</a>
      </div>
    </section>
  )
}
