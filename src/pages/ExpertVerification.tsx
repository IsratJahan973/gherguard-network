import { useState } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { DemoLabel, PageHeading } from '../components/ui'
import {
  farms, getScreening, incidentPond, incidentResponse, reviewStatusLabels, screeningDisclaimer,
} from '../demoData'
import type { ReviewStatus } from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

type Review = NonNullable<ReturnType<typeof incidentResponse>>

const outcomes = {
  pending: 'Awaiting a simulated expert review.',
  reviewed: 'Simulated review complete. Continue scheduled monitoring.',
  'follow-up': 'Simulated review requests a fresh observation and a check of the supporting records.',
} as const satisfies Record<ReviewStatus, string>

function ReviewCard({ response }: { response: Review }) {
  const { path } = useIncidentRoute()
  const { decisionFor, saveDecision } = useIncidents()
  const { incident, reviewId, relationship, targetFarmId } = response
  const decision = decisionFor(reviewId)
  const [note, setNote] = useState(decision.note)
  const screening = getScreening(incident.sampleId)
  if ('rejectionReason' in screening) return null
  const farmId = incidentPond(incident).farmId

  function recordDecision(status: ReviewStatus) {
    saveDecision(reviewId, { status, note: note.trim() })
  }

  return (
    <article className="surface record-panel review-panel" id={reviewId} aria-labelledby={`heading-${reviewId}`}>
      <div className="record-list-heading">
        <div className="record-title">
          <span className="metric-icon purple"><ClipboardCheck size={22} aria-hidden="true" /></span>
          <h2 id={`heading-${reviewId}`}>Expert review {reviewId}</h2>
        </div>
        <DemoLabel>Simulated expert review</DemoLabel>
      </div>

      <dl className="record-fields">
        <div><dt>Source incident</dt><dd><Link to={path('/screening', { incident: incident.id })}>{incident.id} · {farms[farmId].name}</Link></dd></div>
        <div><dt>Target farm</dt><dd>{farms[targetFarmId].name} · Synthetic farm</dd></div>
        <div><dt>Simulated screening class</dt><dd>{screening.result} · {screening.confidence} illustrative confidence</dd></div>
        <div><dt>Referral reason</dt><dd>{screening.referralReason ?? 'Targeted monitoring review based on the documented relationship.'}</dd></div>
        <div>
          <dt>Supporting evidence</dt>
          <dd><EvidenceRecord id={relationship.evidenceId} /></dd>
        </div>
        <div>
          <dt>Review status and simulated outcome</dt>
          <dd><span role="status"><strong className={`status-pill ${decision.status}`}>{reviewStatusLabels[decision.status]}</strong> {outcomes[decision.status]}</span></dd>
        </div>
        {decision.note && <div><dt>Recorded simulated note</dt><dd>{decision.note}</dd></div>}
      </dl>
      <p className="disclaimer">{screeningDisclaimer}</p>

      <label className="field review-note">
        <span>Simulated reviewer note</span>
        <textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <div className="button-row">
        <button className="button button-primary" type="button" onClick={() => recordDecision('reviewed')}>Mark reviewed in demo</button>
        <button className="button button-secondary" type="button" onClick={() => recordDecision('follow-up')}>Record follow-up required</button>
        <Link className="button button-secondary" to={path('/alerts', { incident: incident.id })}>View related alert</Link>
      </div>
    </article>
  )
}

export function ExpertVerification() {
  const { incident } = useIncidentRoute()
  const { incidents } = useIncidents()
  const [params] = useSearchParams()
  const caseId = params.get('case')
  const candidates = incident ? [incident] : incidents
  const reviews = candidates.map(incidentResponse).filter((item) => item && (!caseId || item.reviewId === caseId))

  return (
    <>
      <PageHeading title="Expert verification">
        Inspect the screening observation, supporting evidence, and local review decision.
      </PageHeading>
      {reviews.length ? (
        <div className="review-list">
          {reviews.map((response) => response && <ReviewCard key={response.reviewId} response={response} />)}
        </div>
      ) : (
        <div className="surface record-panel">
          <h2>No review case for this selection</h2>
          <p>Choose an accepted demonstration observation to open an expert review case.</p>
        </div>
      )}
    </>
  )
}
