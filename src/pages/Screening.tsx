import { useState } from 'react'
import { Check, ClipboardCheck, ImageOff, ScanLine, Shrimp } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Disclosure, FarmPondPicker, PageHeading, StatusPill } from '../components/ui'
import { PhotoPreview, ScreeningAvailability, usePhotoPreview } from '../components/PhotoPreview'
import { Recommendations } from '../components/Recommendations'
import {
  defaultIncident, demoIncidents, getScreening, incidentResponse, screeningDisclaimer, screeningIds, screenings, screeningScenarioNote,
} from '../demoData'
import { useIncidentRoute } from '../incidentState'

export function HealthScreening() {
  const { incident, guided, path } = useIncidentRoute()
  const [params, setParams] = useSearchParams()
  const [pondId, setPondId] = useState(defaultIncident.pondId)
  const photo = usePhotoPreview()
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
        title="AI Shrimp Health Check"
        art="shrimp"
        actions={incident && <Link className="button button-secondary" to="/screening">Browse sample scenarios</Link>}
      >
        {incident ? 'Review the sample photo check for this observation and see what to do next.' : 'Preview a shrimp photo and explore how sample screening can guide a pond check or expert review.'}
      </PageHeading>

      {incident && params.get('submitted') === '1' && (
        <p className="notice" role="status">Report {incident.id} saved in this tab.</p>
      )}

      <ScreeningAvailability />
      {(!incident || guided) && (
        <Disclosure label="Preview a local shrimp photo" className="screening-photo" initiallyOpen={!screening}>
          {!guided && <FarmPondPicker pondId={pondId} onChange={setPondId} />}
          <PhotoPreview photo={photo} />
          {!guided && <Link className="text-link" to={path('/report', { pond: pondId })}>Start a demo report for this pond</Link>}
        </Disclosure>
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
              <p className="fine-print">{screeningScenarioNote} The result shown here is prerecorded.</p>
              {'rejectionReason' in screening ? (
                <>
                  <div className="result-callout rejected">
                    <span className="icon-tile"><ImageOff size={23} aria-hidden="true" /></span>
                    <div><h3>{screening.name}</h3><p>{screening.rejectionReason}</p></div>
                  </div>
                  <p className="fine-print">{screeningDisclaimer}</p>
                  <Recommendations>
                    <p>For an unclear observation photo, take another photo in good light and describe what you saw. To see a different result here, choose another demo scenario.</p>
                    <Link className="button button-primary" to={path('/report', { reselect: 'scenario', sample: sampleId })}>Choose another demo scenario</Link>
                  </Recommendations>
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
                  <Recommendations>
                    {screening.referralReason
                      ? <p><strong>Expert review suggested.</strong> {screening.referralReason}</p>
                      : <p>Check the pond water readings and farm records. If the concern continues, record what you observed and seek expert advice.</p>}
                  </Recommendations>
                  <p className="fine-print">{screeningDisclaimer}</p>
                  <div className="button-row">
                    {reviewLink && <Link className="button button-primary" to={reviewLink}>Open Expert Review</Link>}
                    <Link className={`button ${reviewLink ? 'button-secondary' : 'button-primary'}`} to={linkedIncident
                      ? path('/ponds', { incident: linkedIncident.id })
                      : path('/report', { sample: sampleId, pond: pondId })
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
