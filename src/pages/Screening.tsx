import { ClipboardCheck, ScanLine } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { DemoLabel, farmPath, PageHeading, RecordedAt } from '../components/ui'
import { farms, screenings, verification } from '../demoData'

export function HealthScreening({ reviewed }: { reviewed: boolean }) {
  const [params, setParams] = useSearchParams()
  const requestedSample = params.get('sample')
  const screening = screenings.find(({ id }) => id === requestedSample)

  return (
    <>
      <PageHeading title="AI-assisted health screening">
        Choose a synthetic observation to view a preset AI screening result.
      </PageHeading>
      <div className="record-layout">
        <section className="surface record-panel" aria-labelledby="screening-examples">
          <h2 id="screening-examples">Demonstration observations</h2>
          <ul className="selection-list">
            {screenings.map((sample) => (
              <li key={sample.id}>
                <button
                  className="sample-button"
                  type="button"
                  aria-pressed={screening?.id === sample.id}
                  onClick={() => setParams({ sample: sample.id })}
                >
                  <ScanLine size={20} aria-hidden="true" />
                  <span><strong>{sample.name}</strong><span>{farms[sample.farmId].name} · {sample.id}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="surface record-panel" aria-labelledby="screening-output">
          <div className="record-list-heading">
            <h2 id="screening-output">Screening result</h2>
            <DemoLabel>Simulated AI output</DemoLabel>
          </div>
          <div aria-live="polite">
            {screening ? (
              <div className="screening-result">
                <h3>{screening.result}</h3>
                <p>{screening.summary}</p>
                <dl className="record-fields">
                  <div><dt>Demo farm</dt><dd><Link to={farmPath('/passports', screening.farmId)}>{farms[screening.farmId].name}</Link></dd></div>
                  <div><dt>Observation</dt><dd>{screening.observation}</dd></div>
                  <div><dt>Recorded time</dt><dd><RecordedAt value={screening.recordedAt} /></dd></div>
                </dl>
                {screening.id === verification.screeningId && (
                  <Link to="/verification" className="button button-primary">
                    {reviewed ? 'View reviewed example' : 'Open expert review example'}
                  </Link>
                )}
              </div>
            ) : (
              <p className="empty-state">Select a demonstration observation to view its preset result.</p>
            )}
          </div>
        </section>
      </div>
    </>
  )
}

export function ExpertVerification({ reviewed, onReview }: { reviewed: boolean; onReview: () => void }) {
  const screening = screenings.find(({ id }) => id === verification.screeningId)

  return (
    <>
      <PageHeading title="Expert verification">
        Inspect the demonstration review linked to a simulated screening observation.
      </PageHeading>
      <section className="surface record-panel review-panel" aria-labelledby="review-heading">
        <div className="record-list-heading">
          <div className="record-title">
            <span className="metric-icon purple"><ClipboardCheck size={22} aria-hidden="true" /></span>
            <h2 id="review-heading">Demonstration review {verification.id}</h2>
          </div>
          <DemoLabel>Simulated expert review</DemoLabel>
        </div>
        {screening && (
          <dl className="record-fields">
            <div><dt>Demo farm</dt><dd><Link to={farmPath('/passports', screening.farmId)}>{farms[screening.farmId].name}</Link></dd></div>
            <div><dt>Screening record</dt><dd><Link to={`/screening?sample=${screening.id}`}>{screening.id} · {screening.name}</Link></dd></div>
            <div><dt>Observation</dt><dd>{screening.observation}</dd></div>
            <div><dt>Review status</dt><dd><span role="status">{reviewed ? 'Reviewed in this demo' : 'Pending demo review'}</span></dd></div>
          </dl>
        )}
        <div className="button-row">
          <button className="button button-primary" type="button" disabled={reviewed} onClick={onReview}>
            {reviewed ? 'Demo review complete' : 'Mark reviewed in demo'}
          </button>
          {reviewed && <Link to="/" className="button button-secondary">View updated graph summary</Link>}
        </div>
        <p className="secondary-note">Review status resets when you reload the prototype.</p>
      </section>
    </>
  )
}
