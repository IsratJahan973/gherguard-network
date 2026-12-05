import { ArrowRight, RotateCcw } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { defaultIncident, incidentResponse } from '../demoData'
import { incidentPath, useIncidentRoute } from '../incidentState'

const steps = [
  { route: '/report', title: 'Read the farmer’s report', detail: 'Start with what the farmer noticed, where it happened, and when. The bundled observation is already recorded for this demo.' },
  { route: '/screening', title: 'Review the sample photo check', detail: 'This prerecorded scenario shows how an unclear result leads to expert review. A local preview does not change the sample result.' },
  { route: '/ponds', title: 'Check the pond conditions', detail: 'Compare the readings available when the concern was reported. Use the actual values to describe changes.' },
  { route: '/', title: 'Explore connected farms', detail: 'Follow the recorded waterway link to see why a second farm might need follow-up.' },
  { route: '/passports', title: 'Inspect the supporting record', detail: 'Look at the shared intake log and the recorded safeguard before drawing conclusions.' },
  { route: '/alerts', title: 'Review the monitoring alert', detail: 'See which farm was flagged, the record behind the alert, and what should happen next.' },
  { route: '/verification', title: 'Record a demo decision', detail: 'Review the report and supporting evidence, then mark the case reviewed or request follow-up. The alert displays the same decision.' },
] as const

export const guidedDemoStart = incidentPath('/report', { incident: defaultIncident.id, guided: '1' })

function guidedLink(route: (typeof steps)[number]['route']) {
  const response = incidentResponse(defaultIncident)!
  const common = { incident: defaultIncident.id, guided: '1' }
  if (route === '/') return incidentPath(route, { ...common, farm: response.targetFarmId, edge: response.relationship.id })
  if (route === '/passports') return incidentPath(route, { ...common, farm: response.targetFarmId, evidence: response.relationship.evidenceId })
  if (route === '/verification') return incidentPath(route, { ...common, case: response.reviewId })
  return incidentPath(route, common)
}

export function GuidedDemo() {
  const { pathname } = useLocation()
  const { guided } = useIncidentRoute()
  if (!guided) return null

  const index = steps.findIndex(({ route }) => route === pathname)
  const step = steps[index]
  if (!step) return null
  const next = steps[index + 1]

  return (
    <section className="guided-demo" aria-labelledby="guided-step">
      <div>
        <p className="eyebrow">Guided demo · Step {index + 1} of {steps.length} · {defaultIncident.id}</p>
        <h2 id="guided-step">{step.title}</h2>
        <p>{step.detail}</p>
      </div>
      <div className="button-row">
        {next ? (
          <Link className="button button-primary" to={guidedLink(next.route)}>Next · {next.title} <ArrowRight size={16} aria-hidden="true" /></Link>
        ) : (
          <Link className="button button-primary" to="/">Finish guided demo</Link>
        )}
        {index > 0 && <Link className="text-link" to={guidedDemoStart}><RotateCcw size={15} aria-hidden="true" /> Restart guided demo</Link>}
      </div>
    </section>
  )
}
