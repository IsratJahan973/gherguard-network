import { useState } from 'react'
import { ArrowRight, Check, ClipboardCheck, ClipboardList, Clock3 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { Disclosure, EmptyState, PageHeading, StatusPill } from '../components/ui'
import {
  assessRelationship, evidenceRecords, farms, getScreening, incidentPond, incidentResponse,
  reviewNextSteps, reviewStatusLabels, screeningDisclaimer,
} from '../demoData'
import type { ReviewStatus } from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

type Review = NonNullable<ReturnType<typeof incidentResponse>>

function ReviewDetail({ response }: { response: Review }) {
  const { age, path } = useIncidentRoute()
  const { decisionFor, saveDecision } = useIncidents()
  const { incident, reviewId, relationship, targetFarmId } = response
  const decision = decisionFor(reviewId)
  const [note, setNote] = useState(decision.note)
  const [saved, setSaved] = useState(false)
  const screening = getScreening(incident.sampleId)
  if ('rejectionReason' in screening) return null
  const farmId = incidentPond(incident).farmId
  const assessment = assessRelationship(incident, relationship, age)

  function recordDecision(status: ReviewStatus) {
    saveDecision(reviewId, { status, note: note.trim() })
    setSaved(true)
  }

  return (
    <article className="surface record-panel review-detail" id={reviewId} aria-labelledby="review-case-heading">
      <div className="panel-heading review-case-header">
        <div className="identity">
          <span className="icon-tile"><ClipboardCheck size={23} aria-hidden="true" /></span>
          <div><h2 id="review-case-heading" tabIndex={-1}>{farms[targetFarmId].name}</h2><p className="muted small">{reviewId} · Demo review</p></div>
        </div>
        <Link className="text-link" to={path('/alerts', { incident: incident.id })}>View related alert <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>

      <dl className="review-facts">
        <div><dt>Report that started this case</dt><dd><Link to={path('/screening', { incident: incident.id })}>{incident.id} · {farms[farmId].name}</Link></dd></div>
        <div><dt>Demo screening result</dt><dd>{screening.result} · {screening.confidence} photo-check confidence</dd></div>
      </dl>
      {screening.referralReason && <p className="next-step review-suggestion"><strong>Why this scenario suggests expert review</strong> {screening.referralReason}</p>}
      <p className="fine-print">{screeningDisclaimer}</p>

      <Disclosure label={`Farm connection · ${evidenceRecords[relationship.evidenceId].title}`}>
        <EvidenceRecord id={relationship.evidenceId} />
        <p><strong>Evidence strength</strong> · {relationship.confidence}</p>
        <dl className="facts">
          <div><dt>Initial assessment recommendation</dt><dd>{assessment.action}</dd></div>
        </dl>
        <Link className="text-link" to={path('/', {
          incident: incident.id, farm: targetFarmId, type: relationship.type, edge: relationship.id,
        })}>Open connection {relationship.id}</Link>
      </Disclosure>

      <div className="review-action">
        <h3>Review decision</h3>
        <div className="review-status" role="status">
          <StatusPill tone={decision.status}>{reviewStatusLabels[decision.status]}</StatusPill>
          <p><strong>Current next step</strong> {reviewNextSteps[decision.status]}{saved && ' Decision saved in this tab.'}</p>
        </div>
        <label className="field">
          <span>Reviewer note</span>
          <textarea rows={3} value={note} aria-describedby="review-note-help" placeholder="What did you check? What should happen next?" onChange={(event) => {
            setSaved(false)
            setNote(event.target.value)
          }} />
        </label>
        <p className="muted small" id="review-note-help">Demo notes and decisions stay in this browser tab.</p>
        <div className="button-row">
          <button className="button button-primary" type="button" onClick={() => recordDecision('reviewed')}><Check size={17} aria-hidden="true" /> Mark reviewed</button>
          <button className="button button-secondary" type="button" onClick={() => recordDecision('follow-up')}><Clock3 size={17} aria-hidden="true" /> Request follow-up</button>
        </div>
      </div>
    </article>
  )
}

export function ExpertVerification() {
  const { incident, path } = useIncidentRoute()
  const { incidents, decisionFor } = useIncidents()
  const [params] = useSearchParams()
  const caseId = params.get('case')
  const candidates = incident ? [incident] : incidents
  const reviews = candidates.flatMap((item) => {
    const response = incidentResponse(item)
    return response ? [response] : []
  })
  const selected = caseId ? reviews.find(({ reviewId }) => reviewId === caseId) : reviews[0]
  const pending = reviews.filter(({ reviewId }) => decisionFor(reviewId).status === 'pending').length

  return (
    <>
      <PageHeading title="Expert Review" actions={incident && (
        <Link className="button button-secondary" to="/verification">View all cases</Link>
      )}>
        Open a case to see why a farm was flagged, then record a demo decision.
      </PageHeading>

      {reviews.length ? (
        <div className="review-workspace">
          <nav className="surface review-queue" aria-label="Review queue">
            <div className="panel-heading">
              <h2 className="disclosure-label"><ClipboardList size={20} aria-hidden="true" />Review queue</h2>
              <span className="quiet-tag">{pending} pending</span>
            </div>
            <ul>
              {reviews.map((item) => {
                const status = decisionFor(item.reviewId).status

                return (
                  <li key={item.reviewId}>
                    <Link
                      className="select-row"
                      to={path('/verification', { case: item.reviewId })}
                      aria-current={selected?.reviewId === item.reviewId ? 'true' : undefined}
                    >
                      <span>
                        <strong>{farms[item.targetFarmId].name}</strong>
                        <span>{item.reviewId} · {item.incident.id}</span>
                      </span>
                      <StatusPill tone={status}>{reviewStatusLabels[status]}</StatusPill>
                    </Link>
                  </li>
                )
              })}
            </ul>
            {selected && <a className="text-link queue-jump" href="#review-case-heading">Go to selected case</a>}
          </nav>
          {selected
            ? <ReviewDetail response={selected} key={selected.reviewId} />
            : <EmptyState title="Review case unavailable"><p>Choose one of the cases in the queue.</p></EmptyState>}
        </div>
      ) : (
        <EmptyState title="No review case for this selection">
          <p>Choose an accepted demo observation to open a review case.</p>
          <Link className="button button-secondary" to={path('/screening')}>Open Shrimp Photo Check</Link>
        </EmptyState>
      )}
    </>
  )
}
