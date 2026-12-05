import { useState } from 'react'
import { ArrowRight, Bell, ClipboardCheck, Droplets, FileBadge, FilePlus2, Flag, Layers3, List, Network, ScanLine, Warehouse, Waves } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { guidedDemoStart } from '../components/GuidedDemo'
import { Recommendations } from '../components/Recommendations'
import { Disclosure, PageHeading, RecordedAt, RelationshipMark, StatusPill } from '../components/ui'
import {
  assessRelationship, assessmentPresets, canReviewRelationship, defaultFarmId, defaultIncident,
  evidenceRecords, farmIds, farms, incidentPond, incidentResponse, otherFarm, priorityDisclaimer,
  relationships, relationshipDirection, relationshipTypeIds, relationshipTypes,
} from '../demoData'
import type { FarmId, Incident, Relationship, RelationshipType } from '../demoData'
import { useIncidentRoute } from '../incidentState'
import { connectionInvestigation } from '../recommendations'

const canvas = { width: 720, height: 360 }

const filterLabels = {
  waterway: 'Waterway',
  'post-larvae': 'Shrimp batch',
  equipment: 'Equipment',
  operational: 'Farm activity',
} as const satisfies Record<RelationshipType, string>

const capabilities = [
  { to: '/screening', label: 'AI Shrimp Health Check', detail: 'Preview photos and explore sample screening results.', icon: ScanLine },
  { to: '/ponds', label: 'Pond Water Check', detail: 'Compare recorded water measurements.', icon: Droplets },
  { to: '#network-heading', label: 'Farm Connections', detail: 'Trace possible exposure routes through farm records.', icon: Network },
  { to: '/passports', label: 'Farm Records', detail: 'Check stocking records, shared equipment, and farm activity.', icon: FileBadge },
  { to: '/alerts', label: 'Alerts', detail: 'See which cases need follow-up and why.', icon: Bell },
  { to: '/verification', label: 'Expert Review', detail: 'Check the evidence and record a demo decision.', icon: ClipboardCheck },
] as const

// These positions belong to the schematic. Farm records carry no geographic coordinates.
const positions: Record<FarmId, { x: number; y: number }> = {
  'canal-bend': { x: 49, y: 49 },
  'north-gate': { x: 19, y: 22 },
  'tidal-reach': { x: 80, y: 22 },
  'south-bank': { x: 23, y: 76 },
  embankment: { x: 77, y: 75 },
}

function coordinates(farmId: FarmId) {
  const { x, y } = positions[farmId]
  return { x: x * canvas.width / 100, y: y * canvas.height / 100 }
}

function GraphEdge({ link, selected }: { link: Relationship; selected: boolean }) {
  const { direction } = link
  const [source, target] = direction.kind === 'directed'
    ? [direction.sourceFarmId, direction.targetFarmId]
    : link.farms
  const from = coordinates(source)
  const to = coordinates(target)
  const { color, dash } = relationshipTypes[link.type]
  const paint = {
    stroke: color, strokeWidth: selected ? 4.5 : 2.25, strokeDasharray: dash,
    strokeLinecap: 'round' as const, vectorEffect: 'non-scaling-stroke',
    opacity: selected ? 1 : 0.94,
  }

  if (direction.kind !== 'directed') {
    return <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} {...paint} />
  }

  const arrow = { x: from.x + (to.x - from.x) * 0.7, y: from.y + (to.y - from.y) * 0.7 }
  return (
    <polyline
      points={`${from.x},${from.y} ${arrow.x},${arrow.y} ${to.x},${to.y}`}
      strokeLinejoin="round"
      markerMid="url(#documented-direction)"
      fill="none"
      {...paint}
    />
  )
}

function formatElapsed(hours: number) {
  const days = Math.floor(hours / 24)
  return days > 0 ? `${days}d ${hours % 24}h` : `${hours}h`
}

function ConnectionSummary({ link, farmId, incident }: { link: Relationship; farmId: FarmId; incident?: Incident }) {
  const { path, age } = useIncidentRoute()
  const record = evidenceRecords[link.evidenceId]
  const assessment = incident && canReviewRelationship(incident, link) && assessRelationship(incident, link, age)
  const response = incident && incidentResponse(incident)

  return (
    <div className="connection-summary">
      <section aria-live="polite" aria-labelledby="connection-heading">
        <div className="panel-heading">
          <h3 id="connection-heading">{assessment ? 'Why review this farm?' : 'Why this connection matters'}</h3>
          {assessment && (
            <StatusPill tone={assessment.priority === 'High review' ? 'urgent' : 'neutral'}>{assessment.priority}</StatusPill>
          )}
        </div>
        <p>{record.description}</p>
        <dl className="connection-facts">
          <div><dt>Farms in this record</dt><dd>{link.farms.map((id) => farms[id].name).join(' and ')}</dd></div>
          <div><dt>Recorded direction</dt><dd>{relationshipDirection(link)}</dd></div>
          <div><dt>Evidence strength</dt><dd>{link.confidence}</dd></div>
          <div><dt>Connection event</dt><dd><RecordedAt value={link.eventAt} dateOnly /></dd></div>
          <div><dt>Evidence recorded</dt><dd><RecordedAt value={record.recordedAt} dateOnly /></dd></div>
        </dl>
        <p className="recorded-safeguard"><strong>Recorded biosecurity safeguard</strong> {link.barrier}</p>
        {assessment && (
          <>
            <p className="next-step"><strong>Initial assessment recommendation</strong> {assessment.action}</p>
            <p className="muted small">{assessment.relevance} · {formatElapsed(assessment.elapsedHours)} since the connection event</p>
            <p className="fine-print">{priorityDisclaimer}</p>
          </>
        )}
      </section>

      <Recommendations>
        <p>{connectionInvestigation[link.type]}</p>
        {!assessment && <p className="fine-print">A documented link can suggest where to investigate. Infection status and likelihood are unknown.</p>}
        <Link className="text-link" to={path('/passports', { farm: farmId, evidence: link.evidenceId })}>Open evidence in farm records</Link>
      </Recommendations>

      {assessment && response?.relationship.id === link.id && (
        <Link className="button button-primary" to={path('/alerts')}>View follow-up alert</Link>
      )}
      <Disclosure label="Evidence and record details" key={link.id}>
        <EvidenceRecord id={link.evidenceId} showDescription={false} />
        <dl className="facts">
          <div><dt>Connection</dt><dd>{link.id} · {relationshipTypes[link.type].label}</dd></div>
          <div><dt>Connection event</dt><dd><RecordedAt value={link.eventAt} /></dd></div>
          <div><dt>Why the evidence is {link.confidence.toLowerCase()}</dt><dd>{link.confidenceReason}</dd></div>
          {assessment && <div><dt>Demo assessment time</dt><dd><RecordedAt value={assessment.assessmentAt} /></dd></div>}
        </dl>
      </Disclosure>
    </div>
  )
}

export function ExposureGraph() {
  const { incident, age, path } = useIncidentRoute()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<'diagram' | 'list'>(() =>
    window.matchMedia('(max-width: 32rem)').matches ? 'list' : 'diagram',
  )
  const response = incident && incidentResponse(incident)
  const sourceFarmId = incident && incidentPond(incident).farmId
  const requestedEdge = relationships.find((link) => link.id === params.get('edge'))
  const edgeFarmId = requestedEdge && (sourceFarmId && requestedEdge.farms.includes(sourceFarmId)
    ? otherFarm(requestedEdge, sourceFarmId)
    : requestedEdge.farms[1])
  const farmId = farmIds.find((id) => id === params.get('farm'))
    ?? edgeFarmId ?? response?.targetFarmId ?? sourceFarmId ?? defaultFarmId
  const filter = relationshipTypeIds.find((type) => type === params.get('type')) ?? 'all'
  const visibleRelationships = relationships.filter((link) => filter === 'all' || link.type === filter)
  const connections = visibleRelationships.filter((link) => link.farms.includes(farmId))
  const selectedEdge = connections.find((link) => link.id === requestedEdge?.id)
    ?? connections.find((link) => link.id === response?.relationship.id)
    ?? connections[0]
  const farm = farms[farmId]

  function changeSelection(values: Record<string, string | undefined>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { preventScrollReset: true })
  }

  function selectFarm(id: FarmId) {
    changeSelection({ farm: id, edge: undefined })
  }

  return (
    <>
      <div className={incident ? 'network-intro scoped' : 'network-intro'}>
        <div className="network-intro-copy">
          <PageHeading title={incident ? 'Farm Connections' : 'GherGuard Network'} eyebrow={incident ? 'Waterway-Aware Exposure Graph (WAEG)' : 'AI-Assisted Shrimp Farm Monitoring & Biosecurity Support'}>
            {incident
              ? 'Explore how shrimp farms are connected through shared waterways, shrimp batches, equipment, and farm activities. Identify possible exposure pathways and investigate supporting records.'
              : 'GherGuard brings pond readings, sample photo screening, and farm records together so farmers and experts can investigate concerns and agree on follow-up.'}
          </PageHeading>
          {!incident && (
            <div className="button-row">
              <Link className="button button-primary" to={guidedDemoStart}>Start Guided Demo <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link className="button button-secondary" to="/report"><FilePlus2 size={18} aria-hidden="true" /> Report a Pond Concern</Link>
            </div>
          )}
        </div>
        {!incident && (
          <figure className="pilot-image">
            <img src="/pilot-ponds.webp" alt="Illustration of coastal shrimp ponds and a tidal waterway" width="900" height="300" />
            <figcaption>Bangladesh pilot · Illustrative scene</figcaption>
          </figure>
        )}
      </div>

      <div className="surface network-workspace">
        <section className="network-view" aria-labelledby="network-heading">
          <div className="panel-heading">
            <div>
              <h2 id="network-heading" tabIndex={-1}>Farm Connections</h2>
              <p className="muted small">{farmIds.length} farms · <span aria-live="polite">{visibleRelationships.length} of {relationships.length} links shown</span></p>
              {!incident && <Link className="text-link small" to={path('/', { incident: defaultIncident.id })}>Explore sample incident</Link>}
            </div>
            <div className="segmented" role="group" aria-label="Network view">
              <button type="button" aria-pressed={view === 'diagram'} onClick={() => setView('diagram')}><Network size={16} aria-hidden="true" />Diagram</button>
              <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={16} aria-hidden="true" />List</button>
            </div>
          </div>
          <div className="graph-filters" role="group" aria-label="Filter connections by type">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => changeSelection({ type: undefined, farm: farmId, edge: undefined })}>All links</button>
            {relationshipTypeIds.map((type) => (
              <button type="button" key={type} aria-label={relationshipTypes[type].label} aria-pressed={filter === type} onClick={() => changeSelection({ type, farm: farmId, edge: undefined })}>
                <RelationshipMark type={type} />{filterLabels[type]}
              </button>
            ))}
          </div>

          {view === 'diagram' ? (
            <div className="graph-canvas" role="group" aria-label="Select a farm in the diagram">
              <svg viewBox={`0 0 ${canvas.width} ${canvas.height}`} preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="pond-fill" x1="0" y1="0" x2="0.8" y2="1">
                    <stop stopColor="#d8e9d9" />
                    <stop offset="1" stopColor="#ebf0de" />
                  </linearGradient>
                  <marker id="documented-direction" viewBox="0 0 10 10" markerWidth="8" markerHeight="8" refX="8" refY="5" orient="auto">
                    <path d="M1 1 L9 5 L1 9Z" fill={relationshipTypes.waterway.color} />
                  </marker>
                </defs>
                <g className="pond-shapes">
                  <path d="M24 24h174v44H24zM25 79h91v83H25zM211 24h124v83H211zM347 27h113v70H347zM473 29h207v37H473zM86 249h101v87H86zM204 254h137v79H204zM477 241h91v92H477zM580 216h114v116H580z" />
                  <path d="M35 173h66v49H35zM244 199h93v42h-93zM356 247h49v72h-49zM625 118h60v76h-60z" />
                </g>
                <path className="canal-bank" d="M-20 235 C130 223 169 114 264 127 S394 229 507 165 552 67 744 89" />
                <path className="canal-center" d="M-20 235 C130 223 169 114 264 127 S394 229 507 165 552 67 744 89" />
                <path className="canal-branch" d="M477 180 C423 245 474 272 452 294 S396 327 414 365" />
                <path className="canal-ripple" d="M-20 241 C130 229 169 120 264 133 S394 235 507 171 552 73 744 95" />
                {visibleRelationships.filter((link) => link.id !== selectedEdge?.id).map((link) => (
                  <GraphEdge key={link.id} link={link} selected={false} />
                ))}
                {selectedEdge && <GraphEdge link={selectedEdge} selected />}
              </svg>
              {farmIds.map((id) => (
                <button
                  className={`graph-node${id === sourceFarmId ? ' is-source' : ''}`}
                  type="button"
                  key={id}
                  style={{ left: `${positions[id].x}%`, top: `${positions[id].y}%` }}
                  aria-pressed={farmId === id}
                  aria-label={id === sourceFarmId ? `${farms[id].name}, incident farm` : undefined}
                  onClick={() => selectFarm(id)}
                >
                  <span className="node-point">
                    {id === sourceFarmId ? <Flag size={18} aria-hidden="true" /> : <Waves size={19} aria-hidden="true" />}
                  </span>
                  <span className="node-name" data-position={positions[id].y < 30 ? 'above' : id === 'canal-bend' ? 'offset' : 'below'}>{farms[id].name}</span>
                </button>
              ))}
            </div>
          ) : (
            <ul className="network-farm-list" aria-label="Farms and visible connections">
              {farmIds.map((id) => {
                const count = visibleRelationships.filter((link) => link.farms.includes(id)).length
                return (
                  <li key={id}>
                    <button className="select-row" type="button" aria-pressed={farmId === id} onClick={() => selectFarm(id)}>
                      <Waves size={19} aria-hidden="true" />
                      <span><strong>{farms[id].name}</strong><span>{farms[id].code}{id === sourceFarmId && ' · Incident farm'}</span></span>
                      <span className="row-count">{count} {count === 1 ? 'connection' : 'connections'}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <div className="graph-footer">
            <span>{view === 'diagram' ? 'Schematic demo · Arrows follow recorded direction' : 'Select a farm to see its connections'}</span>
            <a href="#relationship-evidence">Inspect {farm.name}</a>
          </div>
          {view === 'diagram' && (
            <ul className="diagram-key" aria-label="Diagram symbols">
              <li><span className="key-selected-farm" aria-hidden="true" />Selected farm</li>
              {sourceFarmId && <li><Flag size={15} aria-hidden="true" />Incident farm</li>}
              {selectedEdge && <li><span className="key-selected-link" aria-hidden="true" />Selected connection</li>}
            </ul>
          )}
          <Disclosure label={<span className="disclosure-label"><Layers3 size={18} aria-hidden="true" />Connection legend</span>} className="network-legend">
            <dl className="relationship-legend">
              {relationshipTypeIds.map((type) => (
                <div key={type}>
                  <dt><RelationshipMark type={type} />{relationshipTypes[type].label}</dt>
                  <dd>{relationshipTypes[type].description}</dd>
                </div>
              ))}
            </dl>
            <p className="muted small">An arrow points in the direction written in the record. A line without an arrow shows a shared connection or a direction missing from the record.</p>
            <p className="muted small">Evidence strength describes how clearly the records support a connection. Photo-check confidence belongs to the demo screening result.</p>
          </Disclosure>
        </section>

        <section className="network-inspector" id="relationship-evidence" aria-labelledby="evidence-heading" tabIndex={-1}>
          <div className="inspector-farm">
            <span className="icon-tile"><Warehouse size={21} aria-hidden="true" /></span>
            <div><h2 id="evidence-heading">{farm.name}</h2><p className="muted small">{farm.code} · {connections.length} {connections.length === 1 ? 'connection shown' : 'connections shown'}</p></div>
            {farmId === sourceFarmId && <span className="inspector-source"><Flag size={14} aria-hidden="true" />Incident farm</span>}
          </div>
          {connections.length > 0 && (
            <ul className="connection-list" aria-label="Connections for selected farm">
              {connections.map((link) => {
                const name = farms[otherFarm(link, farmId)].name
                return (
                  <li key={link.id}>
                    <button
                      className="select-row"
                      type="button"
                      aria-pressed={selectedEdge?.id === link.id}
                      onClick={() => changeSelection({ edge: link.id, farm: farmId })}
                    >
                      <RelationshipMark type={link.type} />
                      <span><strong>{name}</strong><span>{relationshipTypes[link.type].label}</span></span>
                      <span className="sr-only">{link.id}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {response && (
            <div className="segmented assessment-controls" role="group" aria-label="Demo connection timing">
              {(['recent', 'older'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={age === preset}
                  onClick={() => changeSelection({ age: preset === 'recent' ? undefined : preset })}
                >
                  {assessmentPresets[preset].label}
                </button>
              ))}
            </div>
          )}
          {selectedEdge ? <ConnectionSummary link={selectedEdge} farmId={farmId} incident={incident} /> : (
            <div className="connection-summary" role="status">
              <p>No connections match this filter.</p>
              <div className="button-row">
                <button className="button button-secondary" type="button" onClick={() => changeSelection({ type: undefined })}>Show all links</button>
                <Link className="text-link" to={path('/passports', { farm: farmId })}>Open farm records</Link>
              </div>
            </div>
          )}
        </section>
      </div>

      {!incident && (
        <section className="surface record-panel home-capabilities" aria-labelledby="home-tools">
          <h2 id="home-tools">Farm and expert workspaces</h2>
          <p className="muted small">Farmers record concerns and check pond conditions. Experts use those records to assess follow-up.</p>
          <ul>
            {capabilities.map(({ to, label, detail, icon: Icon }) => (
              <li key={to}>
                <span className="icon-tile"><Icon size={20} aria-hidden="true" /></span>
                <div>
                  {to.startsWith('#') ? <a className="text-link" href={to}>{label}</a> : <Link className="text-link" to={to}>{label}</Link>}
                  <p className="muted small">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
