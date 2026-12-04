import { Droplets, Network } from 'lucide-react'
import { Link } from 'react-router'
import { DemoLabel, farmPath, PageHeading, RecordedAt } from '../components/ui'
import { alerts, farms, readings, relationships } from '../demoData'

export function MonitoringAlerts() {
  return (
    <>
      <PageHeading title="Monitoring alerts">
        Inspect the synthetic records behind each demonstration alert.
      </PageHeading>

      <div className="alert-list">
        {alerts.map((alert) => {
          const relationship = alert.kind === 'relationship'
            ? relationships.find(({ id }) => id === alert.evidence)
            : undefined
          const reading = alert.kind === 'pond'
            ? readings.find(({ farmId, recordedAt }) => farmId === alert.farmId && recordedAt === alert.evidence)
            : undefined
          const evidencePath = relationship
            ? `${farmPath('/', alert.farmId)}&type=${relationship.type}`
            : farmPath('/ponds', alert.farmId)
          const Icon = relationship ? Network : Droplets

          return (
            <article className="surface record-panel alert-panel" key={alert.id}>
              <div className="record-list-heading">
                <div className="record-title">
                  <span className="metric-icon amber"><Icon size={21} aria-hidden="true" /></span>
                  <h2>{alert.title}</h2>
                </div>
                <DemoLabel>Demonstration alert</DemoLabel>
              </div>
              <p>{alert.summary}</p>
              <dl className="record-fields">
                <div><dt>Demo farm</dt><dd><Link to={farmPath('/passports', alert.farmId)}>{farms[alert.farmId].name}</Link></dd></div>
                <div><dt>Supporting evidence</dt><dd>{relationship ? `${relationship.id} · ${relationship.evidence}` : <>{reading?.dissolvedOxygen.toFixed(1)} mg/L · <RecordedAt value={alert.evidence} /></>}</dd></div>
                <div><dt>Alert record</dt><dd>{alert.id} · <RecordedAt value={alert.recordedAt} /></dd></div>
              </dl>
              <Link className="button button-secondary" to={evidencePath}>
                {relationship ? 'Inspect relationship evidence' : 'Compare pond readings'}
              </Link>
            </article>
          )
        })}
      </div>
    </>
  )
}
