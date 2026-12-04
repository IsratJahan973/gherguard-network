import { Link, useLocation } from 'react-router'
import { farms, getScreening, incidentPond } from '../demoData'
import { useIncidentRoute } from '../incidentState'
import { DemoLabel, RecordedAt } from './ui'

const stages = [
  { name: 'Report', to: '/report', paths: ['/report'] },
  { name: 'Screen', to: '/screening', paths: ['/screening'] },
  { name: 'Context', to: '/ponds', paths: ['/ponds', '/passports'] },
  { name: 'Connect', to: '/', paths: ['/'] },
  { name: 'Respond', to: '/alerts', paths: ['/alerts', '/verification'] },
]

export function IncidentWorkflow() {
  const { pathname } = useLocation()
  const { incident, path, missingIncident } = useIncidentRoute()

  if (missingIncident) {
    return (
      <p className="notice" role="status">
        This report is unavailable in this tab. <Link to="/report">Start a demo report</Link>
      </p>
    )
  }

  if (!incident) return null
  const pond = incidentPond(incident)
  const rejected = 'rejectionReason' in getScreening(incident.sampleId)

  return (
    <section className="incident-header" aria-label="Current demonstration incident">
      <div className="incident-heading">
        <div>
          <div className="incident-title">
            <strong>Incident {incident.id}</strong>
            <DemoLabel>Synthetic incident</DemoLabel>
          </div>
          <p>{farms[pond.farmId].name} · {pond.name} · <RecordedAt value={incident.observedAt} /></p>
        </div>
        <Link to="/" className="incident-overview">Graph overview</Link>
      </div>
      <nav className="incident-steps" aria-label="Incident workflow">
        <ol>
          {stages.map(({ name, to, paths }, index) => {
            const current = paths.includes(pathname) ? 'step' : undefined
            const content = <><span aria-hidden="true">{index + 1}</span>{name}</>
            return (
              <li key={name}>
                {rejected && index > 1
                  ? <span className="workflow-disabled" aria-disabled="true" aria-current={current}>{content}</span>
                  : <Link to={path(to)} aria-current={current}>{content}</Link>}
              </li>
            )
          })}
        </ol>
      </nav>
    </section>
  )
}
