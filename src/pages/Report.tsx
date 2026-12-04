import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { ImagePlus } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { DemoLabel, FarmPicker, PageHeading } from '../components/ui'
import {
  defaultIncident, dhakaInputValue, getScreening, incidentPond, parseDhakaInput,
  ponds, screeningIds, screenings,
} from '../demoData'
import type { FarmId } from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

type LocalImage = { name: string; url: string }

export function Report() {
  const { incident, path } = useIncidentRoute()
  const [params] = useSearchParams()
  const [localImage, setLocalImage] = useState<LocalImage>()
  const [imageError, setImageError] = useState('')
  const [formError, setFormError] = useState('')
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
  const rejection = 'rejectionReason' in getScreening(sampleId)
  const reselecting = params.get('reselect') === 'image'

  useEffect(() => {
    if (reselecting) fileInput.current?.focus()
  }, [reselecting])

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

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setImageError('')
    if (!file) {
      setLocalImage(undefined)
      return
    }

    if (!file.type.startsWith('image/')) {
      event.target.value = ''
      setLocalImage(undefined)
      setImageError('Choose a browser-readable image file.')
      return
    }
    setLocalImage({ name: file.name, url: URL.createObjectURL(file) })
  }

  function useBundledImage() {
    if (fileInput.current) fileInput.current.value = ''
    setLocalImage(undefined)
    setImageError('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    if (!description.trim()) {
      setFormError('Enter a brief incident description.')
      return
    }
    if (imageError) {
      setFormError('Reselect the local image or use the bundled illustration.')
      fileInput.current?.focus()
      return
    }

    const timestamp = parseDhakaInput(observedAt)
    if (!timestamp) {
      setFormError('Choose a valid observation date and time.')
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
      <PageHeading title="Report a shrimp health observation">
        Select a synthetic pond and screening scenario to start the Round 1 workflow.
      </PageHeading>

      {reselecting && <p className="notice" role="status">Choose a replacement image or use the bundled illustration. Select an accepted scenario to demonstrate reassessment.</p>}

      <form className="report-layout" onSubmit={submit}>
        <section className="surface record-panel" aria-labelledby="report-details">
          <div className="record-list-heading">
            <h2 id="report-details">Observation details</h2>
            <DemoLabel>Demo report</DemoLabel>
          </div>
          <div className="report-fields">
            <FarmPicker farmId={farmId} onChange={selectFarm} />
            <label className="field">
              <span>Pond</span>
              <select value={pondId} onChange={(event) => {
                const pond = ponds.find(({ id }) => id === event.target.value)
                if (pond) setPondId(pond.id)
              }}>
                {ponds.filter((pond) => pond.farmId === farmId).map((pond) => (
                  <option key={pond.id} value={pond.id}>{pond.name} · {pond.id}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Observation date and time (Dhaka)</span>
              <input type="datetime-local" required value={observedAt} onChange={(event) => setObservedAt(event.target.value)} />
            </label>
            <label className="field">
              <span>Incident description</span>
              <textarea required rows={4} value={description} onChange={(event) => setDescription(event.target.value)} />
            </label>
            <label className="field">
              <span>Demonstration scenario</span>
              <select value={sampleId} onChange={(event) => {
                const sample = screeningIds.find((id) => id === event.target.value)
                if (sample) setSampleId(sample)
              }}>
                {screeningIds.map((id) => <option key={id} value={id}>{screenings[id].name}</option>)}
              </select>
            </label>
          </div>
        </section>

        <section className="surface record-panel" aria-labelledby="report-image">
          <div className="record-title">
            <span className="metric-icon teal"><ImagePlus aria-hidden="true" size={22} /></span>
            <h2 id="report-image">Observation image</h2>
          </div>
          <figure className="sample-image">
            <img
              className={!localImage && rejection ? 'sample-blur' : undefined}
              src={localImage?.url ?? '/demo-shrimp.svg'}
              alt={localImage ? 'Locally selected observation preview' : 'Synthetic shrimp sample illustration'}
              onError={() => {
                if (localImage) setImageError('This image could not be previewed.')
              }}
            />
            <figcaption>{localImage ? localImage.name : 'Bundled synthetic illustration'}</figcaption>
          </figure>
          <label className="field">
            <span>Choose a local image</span>
            <input type="file" accept="image/*" ref={fileInput} onChange={selectFile} aria-describedby="image-help" />
          </label>
          {imageError && <p className="form-error" role="alert">{imageError}</p>}
          <p className="secondary-note" id="image-help">The photo stays in this browser. The selected demo scenario supplies the preset screening result.</p>
          {localImage && <button className="button button-secondary image-reset" type="button" onClick={useBundledImage}>Use bundled illustration</button>}
        </section>
        <div className="report-actions">
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="button-row">
            <button className="button button-primary" type="submit">{incident ? 'Update demo report' : 'Submit demo report'}</button>
            {incident && <Link className="button button-secondary" to="/report">Start a new report</Link>}
          </div>
        </div>
      </form>
    </>
  )
}
