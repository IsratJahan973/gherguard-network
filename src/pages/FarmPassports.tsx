import { FileBadge } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { DemoLabel, FarmPicker, PageHeading, RelationshipMark, useFarmQuery } from '../components/ui'
import { farms, incidentPond, otherFarm, relationshipDirection, relationshipsFor, relationshipTypes } from '../demoData'
import { useIncidentRoute } from '../incidentState'

export function FarmPassports() {
  const { incident, path } = useIncidentRoute()
  const { farmId, selectFarm } = useFarmQuery(incident && incidentPond(incident).farmId)
  const [params] = useSearchParams()
  const highlightedEvidence = params.get('evidence')
  const farm = farms[farmId]
  const records = relationshipsFor(farmId)

  return (
    <>
      <PageHeading title="Farm biosecurity passports">
        Review a demonstration farm’s identity and the records that connect it to other farms.
      </PageHeading>

      <div className="page-toolbar">
        <FarmPicker farmId={farmId} onChange={selectFarm} />
        <DemoLabel>Synthetic farm passport</DemoLabel>
      </div>

      <div className="record-layout">
        <section className="surface record-panel" aria-labelledby="passport-farm">
          <div className="record-title">
            <span className="metric-icon teal"><FileBadge size={22} aria-hidden="true" /></span>
            <h2 id="passport-farm">{farm.name}</h2>
          </div>
          <dl className="record-fields">
            <div><dt>Demo farm ID</dt><dd>{farm.code}</dd></div>
            <div><dt>Production</dt><dd>Bagda shrimp aquaculture</dd></div>
            <div><dt>Pilot focus</dt><dd>Khulna, Bagerhat, and Satkhira, Bangladesh</dd></div>
            <div><dt>Documented relationships</dt><dd>{records.length}</dd></div>
          </dl>
          <div className="button-row">
            <Link className="button button-primary" to={path('/', { farm: farmId })}>View in exposure graph</Link>
            <Link className="button button-secondary" to={path('/ponds', {
              farm: farmId,
              incident: incident && incidentPond(incident).farmId === farmId ? incident.id : undefined,
            })}>View pond readings</Link>
          </div>
        </section>

        <section className="surface record-panel" aria-labelledby="passport-links">
          <h2 id="passport-links">Documented operational records</h2>
          <ul className="record-list">
            {records.map((record) => {
              const relatedFarmId = otherFarm(record, farmId)
              return (
                <li key={record.id} className={record.evidenceId === highlightedEvidence ? 'highlighted-record' : undefined}>
                  <div className="record-list-heading">
                    <Link to={path('/passports', { farm: relatedFarmId, evidence: record.evidenceId })}>{farms[relatedFarmId].name}</Link>
                    <span className="evidence-type"><RelationshipMark type={record.type} />{relationshipTypes[record.type].label}</span>
                  </div>
                  <EvidenceRecord id={record.evidenceId} />
                  <p>{relationshipDirection(record)} · {record.barrier}</p>
                  <Link to={path('/', { farm: farmId, edge: record.id, type: record.type })}>Inspect {record.id} in the graph</Link>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </>
  )
}
