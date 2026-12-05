import { Check, ClipboardCheck, ImageOff, ScanLine, Shrimp } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Disclosure, PageHeading, StatusPill } from '../components/ui'
import {
  demoIncidents, getScreening, incidentResponse, screeningDisclaimer, screeningIds, screenings, screeningScenarioNote,
} from '../demoData'
import { useIncidentRoute } from '../incidentState'

export function HealthScreening() {
  const { incident, path } = useIncidentRoute()
  const [params, setParams] = useSearchParams()
  const sampleId = incident?.sampleId ?? screeningIds.find((id) => id === params.get('sample'))
  const screening = sampleId && getScreening(sampleId)
  const linkedIncident = incident ?? demoIncidents.find((candidate) => candidate.sampleId === sampleId)
  const response = linkedIncident && incidentResponse(linkedIncident)
  const reviewLink = screening && 'result' in screening && screening.referralReason && response
    ? path('/verification', { incident: response.incident.id, case: response.reviewId })
    : undefined

  return (
    <>
      <PageHeading
        title="Shrimp Photo Check"
        art="shrimp"
        actions={incident && <Link className="button button-secondary" to="/screening">Browse sample scenarios</Link>}
      >
        {incident ? 'See the demo result and what to do next.' : 'Choose a sample to see how the demo photo check works.'}
      </PageHeading>

      {incident && params.get('submitted') === '1' && (
        <p className="notice" role="status">Report {incident.id} saved in this tab.</p>
      )}

      <div className={!incident && screening ? 'screening-workspace' : 'screening-workspace single-column'}>
        {!incident && (
          <section className="surface record-panel sample-library" aria-labelledby="screening-examples">
            <h2 id="screening-examples">Sample scenarios</h2>
            <ul className="screening-options">
              {screeningIds.map((id) => {
                const sample = getScreening(id)
                const rejected = 'rejectionReason' in sample
                const outcome = rejected ? 'rejected' : sample.referralReason ? 'referred' : sample.result === 'Healthy' ? 'healthy' : 'observation'
                const Icon = rejected ? ImageOff : sample.referralReason ? ClipboardCheck : Shrimp

                return (
                  <li key={id}>
                    <button
                      className="select-row scenario-option"
                      data-outcome={outcome}
                      type="button"
                      aria-pressed={sampleId === id}
                      onClick={() => setParams({ sample: id })}
                    >
                      <span className="scenario-icon"><Icon size={25} aria-hidden="true" /></span>
                      <strong>{screenings[id].name}</strong>
                      {sampleId === id && <Check className="scenario-selected" size={17} aria-hidden="true" />}
                    </button>
                  </li>
                )
              })}
            </ul>
            {!screening && <p className="fine-print">{screeningDisclaimer}</p>}
          </section>
        )}

        {screening && (
          <section className="surface record-panel screening-output" aria-labelledby="screening-output">
            <h2 id="screening-output">Demo screening result</h2>
            <div className="screening-result" aria-live="polite">
              <p className="fine-print">{screeningScenarioNote}</p>
              {'rejectionReason' in screening ? (
                <>
                  <div className="result-callout rejected">
                    <span className="icon-tile"><ImageOff size={23} aria-hidden="true" /></span>
                    <div><h3>{screening.name}</h3><p>{screening.rejectionReason}</p></div>
                  </div>
                  <p className="fine-print">{screeningDisclaimer}</p>
                  <Link className="button button-primary" to={path('/report', { reselect: 'scenario', sample: sampleId })}>
                    Choose another demo scenario
                  </Link>
                </>
              ) : (
                <>
                  <div className="result-callout" data-outcome={screening.referralReason ? 'referred' : screening.result === 'Healthy' ? 'healthy' : 'observation'}>
                    <span className="icon-tile">
                      {screening.referralReason ? <ClipboardCheck size={24} aria-hidden="true" /> : <ScanLine size={24} aria-hidden="true" />}
                    </span>
                    <div>
                      <h3>{screening.result}</h3>
                      {screening.result === 'WSSV' && <p>White spot syndrome virus</p>}
                      {screening.result === 'BG+WSSV' && <p>Black Gill and white spot syndrome virus</p>}
                    </div>
                    <StatusPill tone={screening.confidence === 'Low' ? 'pending' : 'neutral'}>{screening.confidence} photo-check confidence</StatusPill>
                  </div>
                  {screening.referralReason
                    ? <p className="next-step review-suggestion"><strong>Expert review suggested</strong> {screening.referralReason}</p>
                    : <p className="next-step"><strong>Next step</strong> Check the pond water readings and farm records.</p>}
                  <p className="fine-print">{screeningDisclaimer}</p>
                  <div className="button-row">
                    {reviewLink && <Link className="button button-primary" to={reviewLink}>Open Expert Review</Link>}
                    <Link className={`button ${reviewLink ? 'button-secondary' : 'button-primary'}`} to={linkedIncident
                      ? path('/ponds', { incident: linkedIncident.id })
                      : path('/report', { sample: sampleId })
                    }>
                      {linkedIncident ? 'Continue to Pond Water Check' : 'Use sample in a report'}
                    </Link>
                  </div>
                </>
              )}
            </div>
            {incident && (
              <Disclosure label="Reported observation">
                <p>{incident.description}</p>
                <dl className="facts">
                  <div><dt>Scenario</dt><dd>{screening.name}</dd></div>
                  <div><dt>Preview filename</dt><dd>{incident.photoName ?? 'Bundled sample image'}</dd></div>
                </dl>
              </Disclosure>
            )}
          </section>
        )}
      </div>
    </>
  )
}
