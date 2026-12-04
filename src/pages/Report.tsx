import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import { ImagePlus, ShieldCheck } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Disclosure, FarmPicker, PageHeading } from '../components/ui'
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

  function previewFile(file?: File) {
    setImageError('')
    if (!file) return

    if (!file.type.startsWith('image/')) {
      if (fileInput.current) fileInput.current.value = ''
      setLocalImage(undefined)
      setImageError('Choose an image your browser can open.')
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
    setFormError('')
    if (!description.trim()) {
      setFormError('Describe briefly what you observed.')
      return
    }
    if (imageError) {
      setFormError('Choose another image or use the sample image.')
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
      <PageHeading title="Report an observation">
        Record what you noticed in one of the demo ponds.
      </PageHeading>

      {reselecting && (
        <p className="notice" role="status">
          Choose a replacement image and select a different scenario in Demo settings to retry screening.
        </p>
      )}

      <form className="surface report-form" onSubmit={submit}>
        <div className="report-layout">
          <section className="report-fields" aria-labelledby="report-details">
            <h2 id="report-details">Pond and observation</h2>
            <div className="form-row">
              <FarmPicker farmId={farmId} onChange={selectFarm} />
              <label className="field">
                <span>Pond</span>
                <select value={pondId} onChange={(event) => {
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
              <span>Observation date and time (Dhaka)</span>
              <input type="datetime-local" required value={observedAt} onChange={(event) => setObservedAt(event.target.value)} />
            </label>
            <label className="field">
              <span>What did you notice?</span>
              <textarea required rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
            </label>
          </section>

          <section className="report-photo" aria-labelledby="report-image">
            <h2 id="report-image">Observation photo</h2>
            <label className="upload-control" onDragOver={(event) => event.preventDefault()} onDrop={dropFile}>
              <span className="icon-tile"><ImagePlus size={22} aria-hidden="true" /></span>
              <span>
                <strong id="upload-label">{localImage ? 'Choose a different image' : 'Choose a local image'}</strong>
                <span>Or drop an image here</span>
              </span>
              <input className="sr-only" type="file" accept="image/*" ref={fileInput} onChange={selectFile} aria-labelledby="upload-label" aria-describedby="image-help" />
            </label>
            <figure className={localImage ? 'sample-image local-image' : 'sample-image'}>
              <img
                className={!localImage && rejection ? 'sample-blur' : undefined}
                src={localImage?.url ?? '/demo-shrimp.svg'}
                alt={localImage ? 'Locally selected observation preview' : 'Synthetic shrimp sample illustration'}
                onError={() => {
                  if (localImage) setImageError('This image could not be previewed.')
                }}
              />
              <figcaption>{localImage ? localImage.name : 'Sample image included'}</figcaption>
            </figure>
            {imageError && <p className="form-error" role="alert">{imageError}</p>}
            {(localImage || imageError) && <button className="button button-secondary" type="button" onClick={useBundledImage}>Use sample image</button>}
            <p className="photo-note" id="image-help"><ShieldCheck size={16} aria-hidden="true" /> Photos are for local preview only. The demo report saves just the filename.</p>
          </section>
        </div>

        <div className="report-settings">
          <Disclosure label="Demo settings" initiallyOpen={reselecting || params.has('sample')}>
            <label className="field">
              <span>Screening scenario</span>
              <select value={sampleId} onChange={(event) => {
                const sample = screeningIds.find((id) => id === event.target.value)
                if (sample) setSampleId(sample)
              }}>
                {screeningIds.map((id) => <option key={id} value={id}>{screenings[id].name}</option>)}
              </select>
            </label>
            <p className="muted small">This preset determines the simulated result.</p>
          </Disclosure>
        </div>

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
