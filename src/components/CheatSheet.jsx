import { useState } from 'react'
import { CIDR_TABLE, COMMON_PORTS, LINUX_COMMANDS, OSI_LAYERS } from '../data/cheatsheet.js'

const TABS = [
  { id: 'linux', label: 'Linux' },
  { id: 'ports', label: 'Ports' },
  { id: 'cidr', label: 'CIDR' },
  { id: 'osi', label: 'OSI' },
]

// Compact reference window inside the simulated Linux desktop.
export default function CheatSheet() {
  const [tab, setTab] = useState('linux')
  return (
    <div className="cs">
      <div className="cs-tabs" role="tablist" aria-label="Reference sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`cs-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`cs-panel-${t.id}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="cs-body" role="tabpanel" id={`cs-panel-${tab}`} aria-labelledby={`cs-tab-${tab}`}>
        {tab === 'linux' && (
          <table className="cs-table">
            <thead>
              <tr>
                <th scope="col">Command</th>
                <th scope="col">What it does</th>
              </tr>
            </thead>
            <tbody>
              {LINUX_COMMANDS.map(([command, meaning]) => (
                <tr key={command}>
                  <td className="is-mono">{command}</td>
                  <td>{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'ports' && (
          <table className="cs-table">
            <thead>
              <tr>
                <th scope="col">Port</th>
                <th scope="col">Proto</th>
                <th scope="col">Service</th>
                <th scope="col">Use</th>
              </tr>
            </thead>
            <tbody>
              {COMMON_PORTS.map(([port, proto, service, use]) => (
                <tr key={port}>
                  <td className="is-mono">{port}</td>
                  <td>{proto}</td>
                  <td>{service}</td>
                  <td>{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'cidr' && (
          <>
            <table className="cs-table">
              <thead>
                <tr>
                  <th scope="col">Prefix</th>
                  <th scope="col">Mask</th>
                  <th scope="col">Total</th>
                  <th scope="col">Usable</th>
                </tr>
              </thead>
              <tbody>
                {CIDR_TABLE.map(([prefix, mask, total, usable]) => (
                  <tr key={prefix}>
                    <td className="is-mono">{prefix}</td>
                    <td className="is-mono">{mask}</td>
                    <td>{total}</td>
                    <td>{usable}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="cs-tip">
              Usable hosts = 2<sup>32 − prefix</sup> − 2 (network ID and broadcast are reserved).
            </p>
          </>
        )}

        {tab === 'osi' && (
          <table className="cs-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Layer</th>
                <th scope="col">Unit</th>
                <th scope="col">Examples</th>
              </tr>
            </thead>
            <tbody>
              {OSI_LAYERS.map(([num, name, pdu, examples]) => (
                <tr key={num}>
                  <td className="is-mono">{num}</td>
                  <td>{name}</td>
                  <td>{pdu}</td>
                  <td>{examples}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
