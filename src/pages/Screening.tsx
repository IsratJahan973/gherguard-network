import { ClipboardCheck, ScanLine } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { DemoLabel, PageHeading } from '../components/ui'
import {
  demoIncidents, farms, getScreening, incidentPond, incidentResponse,
  screeningDisclaimer, screeningIds, screenings,
} from '../demoData'
import { useIncidentRoute } from '../incidentState'

export function HealthScreening() {
  const { incident, path } = useIncidentRoute()
  const [params, setParams] = useSearchParams()
  const sampleId = incident?.sampleId ?? screeningIds.find((id) => id === params.get('sample'))
  const screening = sampleId && getScreening(sampleId)
  const linkedIncident = incident ?? demoIncidents.find((candidate) => candidate.sampleId === sampleId)
  const response = linkedIncident && incidentResponse(linkedIncident)

  return (
    <>
      <PageHeading title="AI-assisted health screening">
        {incident
          ? 'Review the preset visual result for this observation.'
          : 'Choose a preset sample to explore the four visual classes and the two review paths.'}
      </PageHeading>

      {incident && params.get('submitted') === '1' && (
        <p className="notice" role="status">Demo report {incident.id} was saved in this tab.</p>
      )}

      <div className="record-layout">
        <section className="surface record-panel" aria-labelledby="screening-examples">
          <h2 id="screening-examples">{incident ? 'Reported observation' : 'Demonstration observations'}</h2>
          {incident ? (
            <>
              <p>{incident.description}</p>
              <dl className="record-fields">
                <div><dt>Farm and pond</dt><dd>{farms[incidentPond(incident).farmId].name} · {incidentPond(incident).name}</dd></div>
                <div><dt>Selected scenario</dt><dd>{screenings[incident.sampleId].name}</dd></div>
                <div><dt>Report image</dt><dd>{incident.photoName ? `Local selection: ${incident.photoName}` : 'Bundled synthetic illustration'}</dd></div>
              </dl>
              <Link to="/screening">Browse all screening examples</Link>
            </>
          ) : (
            <ul className="selection-list">
              {screeningIds.map((id) => (
                <li key={id}>
                  <button
                    className="sample-button"
                    type="button"
                    aria-pressed={sampleId === id}
                    onClick={() => setParams({ sample: id })}
                  >
                    <ScanLine size={20} aria-hidden="true" />
                    <span><strong>{screenings[id].name}</strong><span>{id} · Preset sample</span></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface record-panel" aria-labelledby="screening-output">
          <div className="record-list-heading">
            <h2 id="screening-output">Screening result</h2>
            <DemoLabel>Simulated AI output</DemoLabel>
          </div>
          <div aria-live="polite">
            {screening && (
              <div className="screening-result">
                {'rejectionReason' in screening ? (
                  <>
                    <h3>Image cannot be assessed</h3>
                    <p>{screening.rejectionReason}</p>
                    <p className="notice notice-warning">Select a clearer image to continue the demonstration.</p>
                    <p className="disclaimer">{screeningDisclaimer}</p>
                    <Link className="button button-primary" to={path('/report', { reselect: 'image', sample: sampleId })}>
                      Reselect image
                    </Link>
                  </>
                ) : (
                  <>
                    <div className="classification">
                      <span>Simulated visual class</span>
                      <h3>{screening.result}</h3>
                    </div>
                    <dl className="record-fields">
                      <div><dt>Illustrative screening confidence</dt><dd>{screening.confidence}</dd></div>
                      <div>
                        <dt>Next decision</dt>
                        <dd>{screening.referralReason ? 'Refer for expert review' : 'Continue to pond context'}</dd>
                      </div>
                    </dl>
                    {screening.referralReason && <p className="notice notice-warning">{screening.referralReason}</p>}
                    <p className="disclaimer">{screeningDisclaimer}</p>

                    <div className="button-row">
                      <Link className="button button-primary" to={linkedIncident
                        ? path('/ponds', { incident: linkedIncident.id })
                        : path('/report', { sample: sampleId })
                      }>
                        {linkedIncident ? 'Continue to pond context' : 'Use sample in a report'}
                      </Link>
                      {screening.referralReason && response && (
                        <Link className="button button-secondary" to={path('/verification', { incident: response.incident.id, case: response.reviewId })}>
                          <ClipboardCheck size={16} aria-hidden="true" /> Open expert review case
                        </Link>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
            {!screening && <p className="empty-state">Select a demonstration observation to view its preset result.</p>}
          </div>
        </section>
      </div>
    </>
  )
}
