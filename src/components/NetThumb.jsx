import { KINDS, deviceOf } from '../lib/net/sim.js'

// A small drawing of a network, for lists.
const SIZE = { pc: [116, 84], server: [92, 112], switch: [250, 62], router: [186, 62] }

export default function NetThumb({ net }) {
  const spots = net.devices.map((d) => ({ x: d.x, y: d.y, w: SIZE[d.kind][0] / 2, h: SIZE[d.kind][1] / 2 }))
  // Fit the network with some room, and never zoom in on a single device.
  const left = Math.min(...spots.map((s) => s.x - s.w))
  const right = Math.max(...spots.map((s) => s.x + s.w))
  const top = Math.min(...spots.map((s) => s.y - s.h))
  const bottom = Math.max(...spots.map((s) => s.y + s.h))
  const w = Math.max(right - left, 380) + 60
  const h = Math.max(bottom - top, 200) + 60
  return (
    <svg className="net-thumb" viewBox={`${(left + right - w) / 2} ${(top + bottom - h) / 2} ${w} ${h}`} aria-hidden="true">
      {net.cables.map((c) => {
        const [a, b] = [deviceOf(net, c.a.device), deviceOf(net, c.b.device)]
        const mid = (a.y + b.y) / 2
        return <path key={c.id} className={`is-${c.kind}`} d={`M${a.x} ${a.y}C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`} />
      })}
      {net.devices.map((d) => {
        const [dw, dh] = SIZE[d.kind]
        const ports = KINDS[d.kind].ports.length
        return (
          <g key={d.id} transform={`translate(${d.x - dw / 2} ${d.y - dh / 2})`}>
            <rect className="net-case" width={dw} height={dh} rx="7" />
            {ports === 1
              ? <rect className="net-dark" x="9" y="9" width={dw - 18} height={d.kind === 'pc' ? dh - 18 : 26} />
              : Array.from({ length: ports }, (_, i) => (
                <rect key={i} className="net-dark" x={(dw / (ports + 0.6)) * (i + 0.45)} y="24" width="15" height="16" />
              ))}
          </g>
        )
      })}
    </svg>
  )
}
