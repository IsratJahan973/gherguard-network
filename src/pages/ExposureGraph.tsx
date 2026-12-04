import { Bell, ClipboardCheck, Network, Shell, Waves } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { DemoLabel, PageHeading, RecordedAt, RelationshipMark } from '../components/ui'
import {
  assessRelationship, assessmentPresets, canReviewRelationship, defaultFarmId, defaultIncident,
  farmIds, farms, incidentPond, incidentResponse, otherFarm, priorityDisclaimer,
  relationships, relationshipDirection, relationshipTypeIds, relationshipTypes,
} from '../demoData'
import type { AssessmentAge, FarmId, Incident, Relationship, RelationshipType } from '../demoData'
import { useIncidentRoute, useIncidents } from '../incidentState'

const canvas = { width: 720, height: 360 }

// Percentages position buttons inside the schematic. Farm records carry no geographic coordinates.
const positions: Record<FarmId, { x: number; y: number }> = {
  'canal-bend': { x: 49, y: 47 },
  'north-gate': { x: 19, y: 25 },
  'tidal-reach': { x: 79, y: 23 },
  'south-bank': { x: 22, y: 76 },
  embankment: { x: 76, y: 74 },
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
    stroke: color, strokeWidth: selected ? 3.5 : 2, strokeDasharray: dash,
    strokeLinecap: 'round' as const, vectorEffect: 'non-scaling-stroke',
    opacity: selected ? 1 : 0.76,
  }

  if (direction.kind !== 'directed') {
    return <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} {...paint} />
  }

  // The marker stays outside the destination node at narrow viewport widths.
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

function EdgeEvidence({ link }: { link: Relationship }) {
  return (
    <div className="edge-evidence">
      <h3>{link.id} · {relationshipTypes[link.type].label}</h3>
      <EvidenceRecord id={link.evidenceId} />
      <dl className="priority-facts">
        <div><dt>Direction</dt><dd>{relationshipDirection(link)}</dd></div>
        <div><dt>Relationship event</dt><dd><RecordedAt value={link.eventAt} /></dd></div>
        <div>
          <dt>Illustrative evidence confidence</dt>
          <dd>{link.confidence} · {link.confidenceReason}</dd>
        </div>
        <div><dt>Recorded biosecurity barrier</dt><dd>{link.barrier}</dd></div>
        <div><dt>Illustrative link weight</dt><dd>{link.weight} · Unitless demo value</dd></div>
      </dl>
    </div>
  )
}

function ReviewPriority({ incident, link, age }: { incident: Incident; link: Relationship; age: AssessmentAge }) {
  const { path } = useIncidentRoute()
  const sourceFarmId = incidentPond(incident).farmId
  const response = incidentResponse(incident)
  const eligible = canReviewRelationship(incident, link)

  if (!eligible) {
    return (
      <aside className="review-priority">
        <h3>Why review this farm?</h3>
        <p>Select a documented relationship that connects the incident farm to a review target.</p>
      </aside>
    )
  }

  const targetFarmId = otherFarm(link, sourceFarmId)
  const assessment = assessRelationship(incident, link, age)
  const hasAlert = response?.relationship.id === link.id

  return (
    <aside className="review-priority" aria-labelledby="priority-heading">
      <div className="record-list-heading">
        <h3 id="priority-heading">Why review this farm?</h3>
        <span className={`status-pill ${assessment.priority === 'High review' ? 'urgent' : 'reviewed'}`}>{assessment.priority}</span>
      </div>
      <p className="priority-target">{farms[targetFarmId].name} · Illustrative review priority</p>
      <dl className="priority-facts">
        <div><dt>Source incident</dt><dd>{incident.id} · {farms[sourceFarmId].name} · <RecordedAt value={incident.observedAt} /></dd></div>
        <div><dt>Relationship age</dt><dd>{formatElapsed(assessment.elapsedHours)} · {assessment.relevance}</dd></div>
        <div><dt>Assessment time</dt><dd><RecordedAt value={assessment.assessmentAt} /></dd></div>
        <div><dt>Suggested monitoring action</dt><dd>{assessment.action}</dd></div>
      </dl>
      <EdgeEvidence link={link} />
      <p className="disclaimer">{priorityDisclaimer}</p>
      {hasAlert && <Link className="button button-primary" to={path('/alerts')}>View targeted alert</Link>}
    </aside>
  )
}

export function ExposureGraph() {
  const { incident, age, path } = useIncidentRoute()
  const { incidents, decisionFor } = useIncidents()
  const [params, setParams] = useSearchParams()
  const response = incident && incidentResponse(incident)
  const sourceFarmId = incident && incidentPond(incident).farmId
  const requestedFarm = params.get('farm')
  const requestedEdge = relationships.find((link) => link.id === params.get('edge'))
  const edgeFarmId = requestedEdge && (sourceFarmId && requestedEdge.farms.includes(sourceFarmId)
    ? otherFarm(requestedEdge, sourceFarmId)
    : requestedEdge.farms[1])
  const farmId = farmIds.find((id) => id === requestedFarm)
    ?? edgeFarmId ?? response?.targetFarmId ?? sourceFarmId ?? defaultFarmId
  const requestedType = params.get('type')
  const filter = relationshipTypeIds.find((type) => type === requestedType) ?? 'all'
  const visibleRelationships = relationships.filter((link) => filter === 'all' || link.type === filter)
  const evidence = visibleRelationships.filter((link) => link.farms.includes(farmId))
  const selectedEdge = evidence.find((link) => link.id === requestedEdge?.id)
    ?? evidence.find((link) => link.id === response?.relationship.id)
    ?? evidence[0]
  const connectedFarms = new Set(visibleRelationships.flatMap((link) => link.farms))
  const farm = farms[farmId]
  const responses = incidents.flatMap((item) => {
    const candidate = incidentResponse(item)
    return candidate ? [candidate] : []
  })

  const metrics = [
    { label: 'Demo farms', value: farmIds.length, icon: Shell, to: path('/passports', { farm: farmId }), tone: 'teal' },
    { label: 'Documented links', value: relationships.length, icon: Network, to: '#relationship-evidence', tone: 'blue' },
    { label: 'Demo alerts', value: responses.length, icon: Bell, to: path('/alerts'), tone: 'amber' },
    {
      label: 'Pending demo reviews', value: responses.filter(({ reviewId }) => decisionFor(reviewId).status === 'pending').length,
      icon: ClipboardCheck, to: path('/verification'), tone: 'purple',
    },
  ]

  function changeSelection(values: Record<string, string | undefined>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { preventScrollReset: true })
  }

  function selectType(type: RelationshipType | 'all') {
    changeSelection({ type: type === 'all' ? undefined : type, farm: farmId, edge: undefined })
  }

  return (
    <>
      <div className="heading-action">
        <PageHeading title="Waterway-Aware Exposure Graph">
          Explore documented links between synthetic shrimp farms and see the evidence behind each review.
        </PageHeading>
        {!incident && (
          <div className="button-row">
            <Link className="button button-primary" to="/report">Start demo report</Link>
            <Link className="button button-secondary" to={path('/', { incident: defaultIncident.id })}>Explore sample incident</Link>
          </div>
        )}
      </div>

      {!incident && (
        <section className="metric-grid" aria-label="Demonstration summary">
          {metrics.map(({ label, value, icon: Icon, to, tone }) => {
            const content = (
              <>
                <span className={`metric-icon ${tone}`}><Icon size={21} aria-hidden="true" /></span>
                <span className="metric-copy"><strong>{value}</strong><span>{label}</span></span>
              </>
            )
            return to.startsWith('#')
              ? <a className="metric" key={label} href={to}>{content}</a>
              : <Link className="metric" key={label} to={to}>{content}</Link>
          })}
        </section>
      )}

      <div className="graph-layout">
        <section className="surface graph-panel" aria-labelledby="network-heading">
          <div className="panel-heading">
            <div>
              <h2 id="network-heading">Farm relationship network</h2>
              <p>Select a farm to inspect its connections.</p>
            </div>
            <DemoLabel>Synthetic graph</DemoLabel>
          </div>

          {response && (
            <div className="assessment-controls" role="group" aria-label="Illustrative relationship age">
              {(['recent', 'older'] as const).map((preset) => (
                <button
                  className="button button-secondary"
                  type="button"
                  key={preset}
                  aria-pressed={age === preset}
                  onClick={() => changeSelection({ age: preset === 'recent' ? undefined : preset })}
                >
                  {assessmentPresets[preset].label}
                </button>
              ))}
            </div>
          )}

          <div className="graph-filters" role="group" aria-label="Filter relationships by type">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => selectType('all')}>All links</button>
            {relationshipTypeIds.map((type) => (
              <button type="button" key={type} aria-pressed={filter === type} onClick={() => selectType(type)}>
                <RelationshipMark type={type} />{relationshipTypes[type].label}
              </button>
            ))}
          </div>

          <div className="graph-canvas" role="group" aria-label="Select a farm to read its relationship records">
            <svg viewBox={`0 0 ${canvas.width} ${canvas.height}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <marker id="documented-direction" viewBox="0 0 10 10" markerWidth="8" markerHeight="8" refX="8" refY="5" orient="auto">
                  <path d="M1 1 L9 5 L1 9Z" fill={relationshipTypes.waterway.color} />
                </marker>
              </defs>
              <path className="canal-bank" d="M-20 235 C130 223 169 114 264 127 S394 229 507 165 552 67 744 89" />
              <path className="canal-center" d="M-20 235 C130 223 169 114 264 127 S394 229 507 165 552 67 744 89" />
              <path className="canal-branch" d="M477 180 C423 245 474 272 452 294 S396 327 414 365" />
              {visibleRelationships.map((link) => <GraphEdge key={link.id} link={link} selected={selectedEdge?.id === link.id} />)}
            </svg>
            {farmIds.map((id) => {
              const node = positions[id]
              const isSelected = farmId === id

              return (
                <button
                  className={`graph-node${connectedFarms.has(id) || isSelected ? '' : ' is-unconnected'}${id === sourceFarmId ? ' is-source' : ''}`}
                  type="button"
                  key={id}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  aria-pressed={isSelected}
                  aria-label={id === sourceFarmId ? `${farms[id].name}, incident farm` : undefined}
                  onClick={() => changeSelection({ farm: id, edge: undefined })}
                >
                  <span className="node-point"><Waves size={17} aria-hidden="true" /></span>
                  <span className="node-name">{farms[id].name}</span>
                </button>
              )
            })}
          </div>

          <div className="graph-footer">
            <span aria-live="polite">{visibleRelationships.length} of {relationships.length} links shown</span>
            <span>Arrows show recorded direction. {incident && 'The green ring marks the incident farm.'}</span>
          </div>
        </section>

        <section className="surface evidence-panel" id="relationship-evidence" aria-labelledby="evidence-heading">
          <div className="evidence-header">
            <div className="evidence-title">
              <span className="metric-icon teal"><Waves size={20} aria-hidden="true" /></span>
              <div>
                <h2 id="evidence-heading">{farm.name}</h2>
                <p>{farm.code} · Synthetic farm</p>
              </div>
            </div>
            <h3>Relationship evidence <span>{evidence.length}</span></h3>
          </div>

          {selectedEdge ? (
            <>
              <ul className="edge-options" aria-label="Relationship records">
                {evidence.map((link) => (
                  <li key={link.id}>
                    <button
                      className="edge-button"
                      type="button"
                      aria-pressed={selectedEdge.id === link.id}
                      aria-label={`${link.id} · ${farms[otherFarm(link, farmId)].name} · ${relationshipTypes[link.type].label}`}
                      onClick={() => changeSelection({ edge: link.id, farm: farmId })}
                    >
                      <RelationshipMark type={link.type} />
                      <strong>{link.id} · {farms[otherFarm(link, farmId)].name}</strong>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="edge-details" aria-live="polite">
                {incident && <ReviewPriority incident={incident} link={selectedEdge} age={age} />}
                {(!incident || !canReviewRelationship(incident, selectedEdge)) && <EdgeEvidence link={selectedEdge} />}
                <Link className="button button-secondary" to={path('/passports', {
                  farm: farmId, evidence: selectedEdge.evidenceId,
                })}>Open evidence in farm passport</Link>
              </div>
            </>
          ) : (
            <div className="edge-details">
              <p className="empty-state" role="status">No records of the selected type link this farm in the demonstration.</p>
              <Link className="button button-secondary" to={path('/passports', { farm: farmId })}>Open farm passport</Link>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
