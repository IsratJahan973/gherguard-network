import { Bell, ClipboardCheck, Network, Shell, Waves } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { DemoLabel, farmPath, PageHeading, RecordedAt, RelationshipMark, useFarmQuery } from '../components/ui'
import {
  alerts, farmIds, farms, otherFarm, relationships, relationshipsFor,
  relationshipTypeIds, relationshipTypes,
} from '../demoData'
import type { FarmId, RelationshipType } from '../demoData'

const canvas = { width: 720, height: 360 }

function coordinates(farmId: FarmId) {
  const { x, y } = farms[farmId]
  return { x: x * canvas.width / 100, y: y * canvas.height / 100 }
}

export function ExposureGraph({ reviewed }: { reviewed: boolean }) {
  const { farmId, selectFarm } = useFarmQuery()
  const [params, setParams] = useSearchParams()
  const requestedType = params.get('type')
  const filter = relationshipTypeIds.find((type) => type === requestedType) ?? 'all'
  const visibleRelationships = relationships.filter((link) => filter === 'all' || link.type === filter)
  const selectedRelationships = relationshipsFor(farmId)
  const evidence = selectedRelationships.filter((link) => filter === 'all' || link.type === filter)
  const connectedFarms = new Set(visibleRelationships.flatMap((link) => link.farms))
  const farm = farms[farmId]

  const metrics = [
    { label: 'Demo farms', value: farmIds.length, icon: Shell, to: farmPath('/passports', farmId), tone: 'teal' },
    { label: 'Documented links', value: relationships.length, icon: Network, to: '#relationship-evidence', tone: 'blue' },
    { label: 'Demo alerts', value: alerts.length, icon: Bell, to: '/alerts', tone: 'amber' },
    { label: 'Pending demo reviews', value: reviewed ? 0 : 1, icon: ClipboardCheck, to: '/verification', tone: 'purple' },
  ]

  function selectType(type: RelationshipType | 'all') {
    const next = new URLSearchParams(params)
    if (type === 'all') {
      next.delete('type')
    } else {
      next.set('type', type)
    }
    setParams(next, { preventScrollReset: true })
  }

  return (
    <>
      <PageHeading title="Waterway-Aware Exposure Graph">
        Explore documented connections between demo shrimp farms and inspect the records behind each link.
      </PageHeading>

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

      <div className="graph-layout">
        <section className="surface graph-panel" aria-labelledby="network-heading">
          <div className="panel-heading">
            <div>
              <h2 id="network-heading">Farm relationship network</h2>
              <p>Select a farm to inspect its connections.</p>
            </div>
            <DemoLabel>Synthetic graph</DemoLabel>
          </div>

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
              <path className="canal-bank" d="M-20 235 C130 223 169 114 264 127 S394 229 507 165 552 67 744 89" />
              <path className="canal-center" d="M-20 235 C130 223 169 114 264 127 S394 229 507 165 552 67 744 89" />
              <path className="canal-branch" d="M477 180 C423 245 474 272 452 294 S396 327 414 365" />
              {visibleRelationships.map((link) => {
                const from = coordinates(link.farms[0])
                const to = coordinates(link.farms[1])
                const { color, dash } = relationshipTypes[link.type]
                const adjacent = link.farms.includes(farmId)

                return (
                  <line
                    key={link.id}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={color}
                    strokeWidth={adjacent ? 2.5 : 1.8}
                    strokeDasharray={dash}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    opacity={adjacent ? 1 : 0.7}
                  />
                )
              })}
            </svg>
            {farmIds.map((id) => {
              const node = farms[id]
              const isSelected = farmId === id

              return (
                <button
                  className={`graph-node${connectedFarms.has(id) || isSelected ? '' : ' is-unconnected'}`}
                  type="button"
                  key={id}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  aria-pressed={isSelected}
                  onClick={() => selectFarm(id)}
                >
                  <span className="node-point"><Waves size={17} aria-hidden="true" /></span>
                  <span className="node-name">{node.name}</span>
                </button>
              )
            })}
          </div>

          <div className="graph-footer">
            <span aria-live="polite">{visibleRelationships.length} of {relationships.length} links shown</span>
            <span>Links represent documented relationships only.</span>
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

          {evidence.length ? (
            <ul className="evidence-list">
              {evidence.map((link) => {
                const relatedFarmId = otherFarm(link, farmId)
                return (
                  <li key={link.id}>
                    <div className="evidence-type"><RelationshipMark type={link.type} />{relationshipTypes[link.type].label}</div>
                    <button type="button" className="text-button" onClick={() => selectFarm(relatedFarmId)}>
                      {farms[relatedFarmId].name}
                    </button>
                    <p>{link.evidence}</p>
                    <small>{link.id} · <RecordedAt value={link.recordedAt} /></small>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="empty-state" role="status">No {filter === 'all' ? '' : `${relationshipTypes[filter].label.toLowerCase()} `}records link this farm in the demonstration.</p>
          )}

          <div className="evidence-footer">
            <Link to={farmPath('/passports', farmId)} className="button button-secondary">Open farm passport</Link>
          </div>
        </section>
      </div>
    </>
  )
}
