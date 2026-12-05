import { ArrowRight, Bell } from 'lucide-react'
import { Link } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { Recommendations } from '../components/Recommendations'
import { Disclosure, EmptyState, PageHeading, RecordedAt, RelationshipMark, StatusPill } from '../components/ui'
import {
  assessRelationship, evidenceRecords, farms, incidentPond, incidentResponse,
  priorityDisclaimer, relationshipDirection, relationshipTypes, reviewNextSteps, reviewStatusLabels,
} from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

export function MonitoringAlerts() {
  const { incident, age, path, reviewKey } = useIncidentRoute()
  const { incidents, decisionFor } = useIncidents()
  const candidates = incident ? [incident] : incidents
  const alerts = candidates.flatMap((candidate) => {
    const response = incidentResponse(candidate)
    return response ? [response] : []
  })

  return (
    <>
      <PageHeading title="Alerts">
        Review reported concerns, see what led to each follow-up, and check the expert’s current decision.
      </PageHeading>

      {alerts.length ? (
        <section className="surface alert-workspace" aria-labelledby="alerts-heading">
          <div className="panel-heading">
            <h2 id="alerts-heading">Monitoring alerts</h2>
            <span className="muted small">{alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'}</span>
          </div>
          {alerts.map(({ incident: source, relationship, targetFarmId, alertId, reviewId }) => {
            const assessment = assessRelationship(source, relationship, age)
            const decision = decisionFor(reviewKey(reviewId))
            const evidence = evidenceRecords[relationship.evidenceId]
            const sourceFarm = farms[incidentPond(source).farmId]

            return (
              <article className="alert-row" key={alertId} aria-labelledby={`heading-${alertId}`} data-status={decision.status} data-priority={assessment.priority}>
                <div className="alert-row-summary">
                  <div className="identity">
                    <span className="icon-tile"><Bell size={20} aria-hidden="true" /></span>
                    <div>
                      <h3 id={`heading-${alertId}`}>{farms[targetFarmId].name} follow-up</h3>
                      <p className="muted small">Incident {source.id} · {evidence.title}</p>
                    </div>
                  </div>
                  <div className="alert-connection">
                    <RelationshipMark type={relationship.type} />
                    <span>{relationshipTypes[relationship.type].label}<small>{relationship.id}</small></span>
                  </div>
                  <div className="alert-statuses" role="group" aria-label="Expert review status">
                    <StatusPill tone={decision.status}><span className="sr-only">Status </span>{reviewStatusLabels[decision.status]}</StatusPill>
                    {decision.status === 'pending' && (
                      <StatusPill tone={assessment.priority === 'High review' ? 'urgent' : 'neutral'}><span className="sr-only">Initial priority </span>{assessment.priority}</StatusPill>
                    )}
                  </div>
                  <Link className="button button-secondary" to={path('/verification', { incident: source.id, case: reviewId })}>
                    Open Expert Review <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <p className="alert-observation"><strong>Reported at {sourceFarm.name}.</strong> {source.description}</p>
                <Recommendations>
                  <p className="alert-action"><span><strong>Current next step</strong> {reviewNextSteps[decision.status]}</span></p>
                </Recommendations>
                <Disclosure label="Why this farm was flagged" className="alert-evidence">
                  <p>There is a documented link between the farm with the reported concern and {farms[targetFarmId].name}. Use the record to decide what to check.</p>
                  <EvidenceRecord id={relationship.evidenceId} />
                  <dl className="facts evidence-facts">
                    <div><dt>Recorded direction</dt><dd>{relationshipDirection(relationship)}</dd></div>
                    <div><dt>Evidence strength</dt><dd>{relationship.confidence}</dd></div>
                    <div><dt>Initial assessment priority</dt><dd>{assessment.priority}</dd></div>
                    <div><dt>Initial assessment recommendation</dt><dd>{assessment.action}</dd></div>
                    <div><dt>Demo assessment</dt><dd>{alertId} · <RecordedAt value={assessment.assessmentAt} /></dd></div>
                  </dl>
                  <div className="button-row">
                    <Link className="text-link" to={path('/', {
                      incident: source.id, farm: targetFarmId, type: relationship.type, edge: relationship.id,
                    })}>Open connection {relationship.id}</Link>
                    <Link className="text-link" to={path('/passports', {
                      incident: source.id, farm: targetFarmId, evidence: relationship.evidenceId,
                    })}>Open the related farm record</Link>
                    <Link className="text-link" to={path('/screening', { incident: source.id })}>
                      View {source.id} · {sourceFarm.name}
                    </Link>
                  </div>
                </Disclosure>
              </article>
            )
          })}
        </section>
      ) : (
        <EmptyState title="No alert for this incident">
          <p>Choose a demo scenario with a photo-check result to see a follow-up alert.</p>
          <Link className="button button-secondary" to={path('/report')}>Return to report</Link>
        </EmptyState>
      )}
      {alerts.length > 0 && <p className="fine-print page-note">{priorityDisclaimer}</p>}
    </>
  )
}
