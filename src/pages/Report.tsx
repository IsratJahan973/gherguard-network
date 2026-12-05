import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import { ArrowRight, ClipboardPenLine, ImagePlus, ShieldCheck } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Disclosure, FarmPicker, PageHeading } from '../components/ui'
import {
  defaultIncident, dhakaInputValue, getScreening, incidentPond, parseDhakaInput,
  ponds, screeningIds, screenings, screeningScenarioNote,
} from '../demoData'
import type { FarmId } from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

type LocalImage = { name: string; url: string }

export function Report() {
  const { incident, path } = useIncidentRoute()
  const [params] = useSearchParams()
  const [localImage, setLocalImage] = useState<LocalImage>()
  const [imageError, setImageError] = useState('')
  const [formError, setFormError] = useState<'description' | 'time'>()
  const startingIncident = incident ?? defaultIncident
  const [farmId, setFarmId] = useState(() => incidentPond(startingIncident).farmId)
  const [pondId, setPondId] = useState(startingIncident.pondId)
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

  useEffect(() => {
    if (!localImage) return
    return () => URL.revokeObjectURL(localImage.url)
  }, [localImage])

  function selectFarm(nextFarm: FarmId) {
    const pond = ponds.find((candidate) => candidate.farmId === nextFarm)
    if (!pond) return
    setFarmId(nextFarm)
    setPondId(pond.id)
  }

  function previewFile(file?: File) {
    setImageError('')
    if (!file) return

    if (!file.type.startsWith('image/')) {
      if (fileInput.current) fileInput.current.value = ''
      setLocalImage(undefined)
      setImageError('Choose a photo file or use the sample image.')
      return
    }
    setLocalImage({ name: file.name, url: URL.createObjectURL(file) })
  }

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    previewFile(event.target.files?.[0])
  }

  function dropFile(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    if (fileInput.current) fileInput.current.value = ''
    previewFile(event.dataTransfer.files[0])
  }

  function useBundledImage() {
    if (fileInput.current) fileInput.current.value = ''
    setLocalImage(undefined)
    setImageError('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(undefined)
    if (!description.trim()) {
      setFormError('description')
      descriptionInput.current?.focus()
      return
    }
    if (imageError) {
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
      sampleId, photoName: localImage?.name,
    }, incident)
    navigate(path('/screening', { incident: id, submitted: '1' }))
  }

  return (
    <>
      <PageHeading title="Report a Pond Concern" art="pond">
        Record what you noticed in the pond or shrimp.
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
                <p className="muted small field-intro">Farm, pond, time, and description are required.</p>
              </div>
            </div>
            <div className="form-row">
              <FarmPicker farmId={farmId} onChange={selectFarm} required />
              <label className="field">
                <span>Pond</span>
                <select value={pondId} required onChange={(event) => {
                  const pond = ponds.find(({ id }) => id === event.target.value)
                  if (pond) setPondId(pond.id)
                }}>
                  {ponds.filter((pond) => pond.farmId === farmId).map((pond) => (
                    <option key={pond.id} value={pond.id}>{pond.name}</option>
                  ))}
                </select>
              </label>
            </div>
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
            <label className="upload-control" onDragOver={(event) => event.preventDefault()} onDrop={dropFile}>
              <span className="icon-tile"><ImagePlus size={22} aria-hidden="true" /></span>
              <span>
                <strong id="upload-label">{localImage ? 'Replace photo' : 'Choose a photo'}</strong>
                <span className="drop-hint">Or drop a photo here to preview it</span>
              </span>
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                ref={fileInput}
                onChange={selectFile}
                aria-labelledby="upload-label"
                aria-invalid={Boolean(imageError) || undefined}
                aria-describedby={imageError ? 'image-help image-error' : 'image-help'}
              />
            </label>
            <figure className={localImage ? 'sample-image local-image' : 'sample-image'}>
              <img
                className={!localImage && rejection ? 'sample-blur' : undefined}
                src={localImage?.url ?? '/demo-shrimp.svg'}
                alt={localImage ? 'Locally selected observation preview' : 'Synthetic shrimp sample illustration'}
                onError={() => {
                  if (localImage) setImageError('This photo could not be opened. Choose another photo or use the sample image.')
                }}
              />
              <figcaption>{localImage ? `Preview · ${localImage.name}` : 'Bundled sample image'}</figcaption>
            </figure>
            {imageError && <p className="form-error" id="image-error" role="alert">{imageError}</p>}
            {(localImage || imageError) && <button className="button button-secondary" type="button" onClick={useBundledImage}>Use sample image</button>}
            <p className="photo-note" id="image-help"><ShieldCheck size={16} aria-hidden="true" /> Photos are for local preview only. The demo report saves just the filename.</p>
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
