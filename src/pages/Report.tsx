import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, ClipboardPenLine } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Disclosure, FarmPondPicker, PageHeading } from '../components/ui'
import { IncidentObservation } from '../components/IncidentObservation'
import { PhotoPreview, ScreeningAvailability, usePhotoPreview } from '../components/PhotoPreview'
import {
  defaultIncident, dhakaInputValue, getScreening, parseDhakaInput,
  ponds, screeningIds, screenings, screeningScenarioNote,
} from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

export function Report() {
  const { incident, guided, path } = useIncidentRoute()
  const [params] = useSearchParams()
  const photo = usePhotoPreview()
  const [formError, setFormError] = useState<'description' | 'time'>()
  const startingIncident = incident ?? defaultIncident
  const [pondId, setPondId] = useState(() => incident?.pondId ?? ponds.find(({ id }) => id === params.get('pond'))?.id ?? startingIncident.pondId)
  const [observedAt, setObservedAt] = useState(() => dhakaInputValue(startingIncident.observedAt))
  const [description, setDescription] = useState(startingIncident.description)
  const [sampleId, setSampleId] = useState(() =>
    incident?.sampleId ?? screeningIds.find((id) => id === params.get('sample')) ?? startingIncident.sampleId
  )
  const { saveReport } = useIncidents()
  const navigate = useNavigate()
  const fileInput = useRef<HTMLInputElement>(null)
  const scenarioInput = useRef<HTMLSelectElement>(null)
  const timeInput = useRef<HTMLInputElement>(null)
  const descriptionInput = useRef<HTMLTextAreaElement>(null)
  const rejection = 'rejectionReason' in getScreening(sampleId)
  const reselect = params.get('reselect')
  const reselecting = reselect === 'scenario' || reselect === 'image'

  useEffect(() => {
    if (!reselecting) return
    const target = reselect === 'scenario' ? scenarioInput : fileInput
    const frame = requestAnimationFrame(() => target.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [reselect, reselecting])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(undefined)
    if (!description.trim()) {
      setFormError('description')
      descriptionInput.current?.focus()
      return
    }
    if (photo.preview.status === 'error' || photo.preview.status === 'checking') {
      fileInput.current?.focus()
      return
    }

    const timestamp = parseDhakaInput(observedAt)
    if (!timestamp) {
      setFormError('time')
      timeInput.current?.focus()
      return
    }

    const id = saveReport({
      pondId, observedAt: timestamp, description: description.trim(),
      sampleId, photoName: photo.preview.status === 'ready' ? photo.preview.name : incident?.photoName,
    }, incident)
    navigate(path('/screening', { incident: id, submitted: '1' }))
  }

  if (guided && incident) {
    return (
      <>
        <PageHeading title="Report a Pond Concern" art="pond">A bundled farm report starts this guided demonstration.</PageHeading>
        <section className="surface record-panel" aria-labelledby="guided-report-heading">
          <h2 id="guided-report-heading">Sample report {incident.id}</h2>
          <IncidentObservation incident={incident} />
          <Link className="text-link" to="/report">Practice with a separate demo report</Link>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeading title="Report a Pond Concern" art="pond">
        Report unusual shrimp appearance, behaviour, deaths, or pond conditions. Add a local photo preview and choose a sample scenario to try the reporting workflow.
      </PageHeading>

      {reselecting && (
        <p className="notice" role="status">
          Choose a different demo scenario in Demo settings, then submit the report to see the new simulated result.
        </p>
      )}

      <form className="surface report-form" onSubmit={submit}>
        <div className="report-layout">
          <section className="report-fields" aria-labelledby="report-details">
            <div className="identity">
              <span className="icon-tile"><ClipboardPenLine size={22} aria-hidden="true" /></span>
              <div>
                <h2 id="report-details">Where and when</h2>
                <p className="muted small field-intro">Farm, pond, time, and description are required. Use demo information for reports saved in this tab.</p>
              </div>
            </div>
            <FarmPondPicker pondId={pondId} onChange={setPondId} required />
            <label className="field">
              <span>When did you notice it? (Dhaka time)</span>
              <input
                type="datetime-local"
                required
                ref={timeInput}
                value={observedAt}
                aria-invalid={formError === 'time' || undefined}
                aria-describedby={formError === 'time' ? 'report-time-error' : undefined}
                onChange={(event) => {
                  setObservedAt(event.target.value)
                  if (formError === 'time') setFormError(undefined)
                }}
              />
            </label>
            {formError === 'time' && <p className="form-error" id="report-time-error" role="alert">Enter a valid date and time in Dhaka time.</p>}
            <label className="field">
              <span>What did you notice?</span>
              <textarea
                required
                rows={3}
                ref={descriptionInput}
                value={description}
                aria-invalid={formError === 'description' || undefined}
                aria-describedby={formError === 'description' ? 'report-description-error' : undefined}
                onChange={(event) => {
                  setDescription(event.target.value)
                  if (formError === 'description') setFormError(undefined)
                }}
              />
            </label>
            {formError === 'description' && <p className="form-error" id="report-description-error" role="alert">Enter a short description of what changed in the pond or shrimp.</p>}
          </section>

          <section className="report-photo" aria-labelledby="report-image">
            <div className="panel-heading">
              <h2 id="report-image">Observation photo</h2>
              <span className="quiet-tag">Optional</span>
            </div>
            <PhotoPreview photo={photo} inputRef={fileInput} sample={{ blurred: rejection }} />
            {incident?.photoName && photo.preview.status !== 'ready' && <p className="fine-print">Earlier preview filename · {incident.photoName}</p>}
            <ScreeningAvailability />
          </section>
        </div>

        <div className="report-settings">
          <Disclosure label="Demo settings" initiallyOpen={reselecting || params.has('sample')}>
            <label className="field">
              <span>Demo photo-check scenario</span>
              <select ref={scenarioInput} aria-describedby="screening-scenario-help" value={sampleId} onChange={(event) => {
                const sample = screeningIds.find((id) => id === event.target.value)
                if (sample) setSampleId(sample)
              }}>
                {screeningIds.map((id) => <option key={id} value={id}>{screenings[id].name}</option>)}
              </select>
            </label>
            <p className="muted small" id="screening-scenario-help">{screeningScenarioNote}</p>
          </Disclosure>
        </div>

        <div className="report-actions">
          <div className="button-row">
            <button className="button button-primary" type="submit">{incident ? 'Update demo report' : 'Submit demo report'} <ArrowRight size={18} aria-hidden="true" /></button>
            {incident && <Link className="button button-secondary" to="/report">Start a new report</Link>}
          </div>
        </div>
      </form>
    </>
  )
}
