import SubnetDrill from '../components/SubnetDrill.jsx'
import { CIDR_TABLE } from '../data/cheatsheet.js'
import { ROUTES } from '../routes.js'

export default function SubnetPage() {
  return (
    <div className="wrap page drill-page is-blue">
      <title>Subnet drill | CyberCIT</title>
      <div className="drill-intro">
        <h1>Subnet drill</h1>
        <p className="lead">
          Practice subnet masks, usable host counts, network ranges, same-subnet checks, and VLSM sizing.
          Do ten in a row, and subnetting will not slow you down again. New to it?{' '}
          <a href={ROUTES.lesson('networking-5')}>Read the lesson first.</a>
        </p>
        <details className="drill-ref">
          <summary>Quick CIDR table (/22–/30)</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Prefix</th>
                <th scope="col">Mask</th>
                <th scope="col">Block</th>
                <th scope="col">Usable</th>
              </tr>
            </thead>
            <tbody>
              {CIDR_TABLE.map(([prefix, mask, total, usable]) => (
                <tr key={prefix}>
                  <td><code>{prefix}</code></td>
                  <td><code>{mask}</code></td>
                  <td>{total}</td>
                  <td>{usable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
      <SubnetDrill />
    </div>
  )
}
