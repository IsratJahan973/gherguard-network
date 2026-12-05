import { useEffect, useId, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { ImagePlus, ShieldCheck } from 'lucide-react'
import { photoAccept, photoRequirements, photoValidationError } from '../photoValidation'

type Preview =
  | { status: 'empty' | 'checking' }
  | { status: 'error'; message: string }
  | { status: 'ready'; name: string; url: string }

export function usePhotoPreview() {
  const [preview, setPreview] = useState<Preview>({ status: 'empty' })
  const activeUrl = useRef<string | null>(null)

  function releasePhoto() {
    if (activeUrl.current) URL.revokeObjectURL(activeUrl.current)
    activeUrl.current = null
  }

  useEffect(() => releasePhoto, [])

  function clearPhoto() {
    releasePhoto()
    setPreview({ status: 'empty' })
  }

  async function choosePhoto(file?: File) {
    if (!file) return
    releasePhoto()
    const message = photoValidationError(file)
    if (message) {
      setPreview({ status: 'error', message })
      return
    }

    const url = URL.createObjectURL(file)
    activeUrl.current = url
    setPreview({ status: 'checking' })

    try {
      const image = new Image()
      image.src = url
      await image.decode()
      if (activeUrl.current === url) setPreview({ status: 'ready', name: file.name, url })
    } catch {
      if (activeUrl.current !== url) return
      releasePhoto()
      setPreview({ status: 'error', message: 'This photo could not be opened. Choose another photo.' })
    }
  }

  return { preview, choosePhoto, clearPhoto }
}

export function PhotoPreview({ photo, inputRef, sample }: {
  photo: ReturnType<typeof usePhotoPreview>
  inputRef?: RefObject<HTMLInputElement | null>
  sample?: { blurred: boolean }
}) {
  const id = useId()
  const { preview, choosePhoto, clearPhoto } = photo
  const hasPhoto = preview.status === 'ready'

  return (
    <>
      <label className="upload-control" onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
        event.preventDefault()
        void choosePhoto(event.dataTransfer.files[0])
      }}>
        <span className="icon-tile"><ImagePlus size={22} aria-hidden="true" /></span>
        <span>
          <strong id={`${id}-label`}>{hasPhoto ? 'Replace photo' : 'Choose a photo'}</strong>
          <span className="drop-hint">Or drop a photo here to preview it</span>
        </span>
        <input
          className="sr-only"
          type="file"
          accept={photoAccept}
          ref={inputRef}
          aria-labelledby={`${id}-label`}
          aria-invalid={preview.status === 'error' || undefined}
          aria-describedby={preview.status === 'error' ? `${id}-help ${id}-error` : `${id}-help`}
          onChange={(event) => {
            void choosePhoto(event.currentTarget.files?.[0])
            event.currentTarget.value = ''
          }}
        />
      </label>
      {preview.status === 'checking' && <p className="muted small" role="status">Checking that the photo opens…</p>}
      {preview.status === 'error' && <p className="form-error" id={`${id}-error`} role="alert">{preview.message}</p>}
      {hasPhoto && (
        <figure className="sample-image local-image">
          <img src={preview.url} alt="Locally selected observation preview" />
          <figcaption>Preview · {preview.name}</figcaption>
        </figure>
      )}
      {!hasPhoto && sample && (
        <figure className="sample-image">
          <img className={sample.blurred ? 'sample-blur' : undefined} src="/demo-shrimp.svg" alt="Synthetic shrimp sample illustration" />
          <figcaption>Bundled sample image</figcaption>
        </figure>
      )}
      {preview.status !== 'empty' && (
        <button className="button button-secondary preview-reset" type="button" onClick={clearPhoto}>
          {sample ? 'Use sample image' : 'Remove photo'}
        </button>
      )}
      <p className="photo-note" id={`${id}-help`}>
        <ShieldCheck size={16} aria-hidden="true" />
        <span>{photoRequirements} Photos are for local preview only.{sample && ' The demo report saves just the filename.'}</span>
      </p>
    </>
  )
}

export function ScreeningAvailability() {
  return (
    <p className="screening-availability">
      <strong>Live AI screening is unavailable.</strong> This prototype has no connected model. You can preview a photo and explore the separate demo scenarios.
    </p>
  )
}
