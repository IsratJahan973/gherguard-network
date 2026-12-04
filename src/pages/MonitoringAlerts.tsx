import { Bell } from 'lucide-react'
import { Link } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { DemoLabel, PageHeading, RecordedAt } from '../components/ui'
import {
  assessRelationship, evidenceRecords, farms, incidentPond, incidentResponse,
  priorityDisclaimer, relationshipDirection, relationshipTypes, reviewStatusLabels,
} from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

export function MonitoringAlerts() {
  const { incident, age, path } = useIncidentRoute()
  const { incidents, decisionFor } = useIncidents()
  const candidates = incident ? [incident] : incidents
  const alerts = candidates.flatMap((candidate) => {
    const response = incidentResponse(candidate)
    return response ? [response] : []
  })

  return (
    <>
      <PageHeading title="Monitoring alerts">
        Review the targeted follow-up suggested by each demonstration incident.
      </PageHeading>

      {alerts.length ? (
        <div className="alert-list">
          {alerts.map(({ incident: source, relationship, targetFarmId, alertId, reviewId }) => {
            const assessment = assessRelationship(source, relationship, age)
            const decision = decisionFor(reviewId)

            return (
              <article className="surface record-panel alert-panel" key={alertId} aria-labelledby={`heading-${alertId}`}>
                <div className="record-list-heading">
                  <div className="record-title">
                    <span className="metric-icon amber"><Bell size={21} aria-hidden="true" /></span>
                    <h2 id={`heading-${alertId}`}>{farms[targetFarmId].name} follow-up</h2>
                  </div>
                  <DemoLabel>Demonstration alert</DemoLabel>
                </div>
                <dl className="record-fields">
                  <div><dt>Alert and assessment time</dt><dd>{alertId} · <RecordedAt value={assessment.assessmentAt} /></dd></div>
                  <div><dt>Source incident</dt><dd><Link to={path('/screening', { incident: source.id })}>{source.id} · {farms[incidentPond(source).farmId].name}</Link></dd></div>
                  <div><dt>Reason for review</dt><dd>{assessment.priority} · {assessment.relevance}. {evidenceRecords[relationship.evidenceId].description}</dd></div>
                  <div><dt>Supporting relationship</dt><dd>{relationship.id} · {relationshipTypes[relationship.type].label} · {relationshipDirection(relationship)}</dd></div>
                  <div><dt>Evidence record</dt><dd><EvidenceRecord id={relationship.evidenceId} /></dd></div>
                  <div><dt>Suggested monitoring action</dt><dd>{assessment.action}</dd></div>
                  <div><dt>Follow-up status</dt><dd><span className={`status-pill ${decision.status}`}>{reviewStatusLabels[decision.status]}</span></dd></div>
                </dl>
                <p className="disclaimer">{priorityDisclaimer}</p>
                <div className="button-row">
                  <Link className="button button-secondary" to={path('/', {
                    incident: source.id, farm: targetFarmId, type: relationship.type, edge: relationship.id,
                  })}>
                    Open relationship {relationship.id}
                  </Link>
                  <Link className="button button-primary" to={path('/verification', { incident: source.id, case: reviewId })}>
                    Open expert review
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="surface record-panel">
          <h2>No targeted alert for this incident</h2>
          <p>Submit an observation with an accepted demonstration screening scenario to explore targeted review.</p>
          <Link className="button button-secondary image-reset" to={path('/report')}>Return to report</Link>
        </div>
      )}
    </>
  )
}
