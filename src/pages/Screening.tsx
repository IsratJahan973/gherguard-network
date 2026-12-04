import { ClipboardCheck, ImageOff, ScanLine } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { DemoLabel, Disclosure, PageHeading, StatusPill } from '../components/ui'
import {
  demoIncidents, getScreening, incidentResponse, screeningDisclaimer, screeningIds, screenings,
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
      <PageHeading
        title="Health screening"
        actions={incident && <Link className="button button-secondary" to="/screening">Browse sample scenarios</Link>}
      >
        {incident ? 'View the simulated screening for this observation.' : 'Choose a sample to see its preset screening result.'}
      </PageHeading>

      {incident && params.get('submitted') === '1' && (
        <p className="notice" role="status">Report {incident.id} saved in this tab.</p>
      )}

      <div className={!incident && screening ? 'screening-workspace' : 'screening-workspace single-column'}>
        {!incident && (
          <section className="surface record-panel" aria-labelledby="screening-examples">
            <h2 id="screening-examples">Sample scenarios</h2>
            <ul className="screening-options">
              {screeningIds.map((id) => {
                const sample = getScreening(id)
                const Icon = 'rejectionReason' in sample ? ImageOff : sample.referralReason ? ClipboardCheck : ScanLine

                return (
                  <li key={id}>
                    <button
                      className="select-row"
                      type="button"
                      aria-pressed={sampleId === id}
                      onClick={() => setParams({ sample: id })}
                    >
                      <Icon size={20} aria-hidden="true" />
                      <strong>{screenings[id].name}</strong>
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
            <div className="panel-heading">
              <h2 id="screening-output">Screening result</h2>
              <DemoLabel>Simulated result</DemoLabel>
            </div>
            <div className="screening-result" aria-live="polite">
              {'rejectionReason' in screening ? (
                <>
                  <div className="result-callout rejected">
                    <span className="icon-tile"><ImageOff size={23} aria-hidden="true" /></span>
                    <div><h3>Image cannot be assessed</h3><p>{screening.rejectionReason}</p></div>
                  </div>
                  <p className="fine-print">{screeningDisclaimer}</p>
                  <Link className="button button-primary" to={path('/report', { reselect: 'image', sample: sampleId })}>
                    Reselect image
                  </Link>
                </>
              ) : (
                <>
                  <div className="result-callout">
                    <span className="icon-tile"><ScanLine size={24} aria-hidden="true" /></span>
                    <div><p>Simulated visual class</p><h3>{screening.result}</h3></div>
                    <StatusPill tone={screening.confidence === 'Low' ? 'pending' : 'neutral'}>{screening.confidence} confidence</StatusPill>
                  </div>
                  {screening.referralReason
                    ? <p className="next-step"><strong>Expert review suggested</strong> {screening.referralReason}</p>
                    : <p className="next-step"><strong>Next step</strong> Check the pond readings and farm records.</p>}
                  <p className="fine-print">{screeningDisclaimer}</p>
                  <div className="button-row">
                    <Link className="button button-primary" to={linkedIncident
                      ? path('/ponds', { incident: linkedIncident.id })
                      : path('/report', { sample: sampleId })
                    }>
                      {linkedIncident ? 'Continue to pond health' : 'Use sample in a report'}
                    </Link>
                    {screening.referralReason && response && (
                      <Link className="button button-secondary" to={path('/verification', { incident: response.incident.id, case: response.reviewId })}>
                        Open expert review
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
            {incident && (
              <Disclosure label="Reported observation">
                <p>{incident.description}</p>
                <dl className="facts">
                  <div><dt>Scenario</dt><dd>{screening.name}</dd></div>
                  <div><dt>Report photo</dt><dd>{incident.photoName ?? 'Bundled sample image'}</dd></div>
                </dl>
              </Disclosure>
            )}
          </section>
        )}
      </div>
    </>
  )
}
