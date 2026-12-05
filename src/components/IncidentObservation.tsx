import { farms, incidentPond } from '../demoData'
import type { Incident } from '../demoData'
import { RecordedAt } from './ui'

export function IncidentObservation({ incident }: { incident: Incident }) {
  const pond = incidentPond(incident)

  return (
    <div className="incident-observation">
      <dl className="facts evidence-facts">
        <div><dt>Farm and pond</dt><dd>{farms[pond.farmId].name} · {pond.name}</dd></div>
        <div><dt>When it was observed</dt><dd><RecordedAt value={incident.observedAt} /></dd></div>
        <div><dt>Farmer’s observation</dt><dd>{incident.description}</dd></div>
      </dl>
      {incident.photoName ? (
        <p className="fine-print">Local preview filename · {incident.photoName}. The image is not retained with the report.</p>
      ) : (
        <figure className="sample-image">
          <img src="/demo-shrimp.svg" alt="Bundled shrimp illustration" />
          <figcaption>Sample illustration</figcaption>
        </figure>
      )}
    </div>
  )
}
