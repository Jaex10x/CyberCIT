import SubnetDrill from '../components/SubnetDrill.jsx'
import { ROUTES } from '../routes.js'

export default function SubnetPage() {
  return (
    <div className="wrap page drill-page is-blue">
      <title>Subnet drill | CyberCIT</title>
      <div>
        <h1>Subnet drill</h1>
        <p className="lead">
          Work out the mask and the number of usable addresses. Do ten in a row, and subnetting will not
          slow you down again. New to it? <a href={ROUTES.lesson('networking-5')}>Read the lesson first.</a>
        </p>
      </div>
      <SubnetDrill />
    </div>
  )
}
