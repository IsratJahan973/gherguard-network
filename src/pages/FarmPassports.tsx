import { FileBadge, MapPin } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { Disclosure, FarmPicker, PageHeading, RecordedAt, RelationshipMark, useFarmQuery } from '../components/ui'
import { evidenceRecords, farms, incidentPond, otherFarm, relationshipDirection, relationshipsFor, relationshipTypes } from '../demoData'
import { useIncidentRoute } from '../incidentState'

export function FarmPassports() {
  const { incident, path } = useIncidentRoute()
  const { farmId, selectFarm } = useFarmQuery(incident && incidentPond(incident).farmId)
  const [params] = useSearchParams()
  const highlightedEvidence = params.get('evidence')
  const farm = farms[farmId]
  const records = relationshipsFor(farmId)
  const waterway = records.find((record) => record.type === 'waterway')

  return (
    <>
      <PageHeading
        title="Farm records"
        actions={<FarmPicker farmId={farmId} onChange={selectFarm} />}
      >
        Check a farm’s biosecurity passport and the records behind its connections.
      </PageHeading>

      <section className="surface farm-profile" aria-labelledby="passport-farm">
        <div className="panel-heading">
          <div className="identity">
            <span className="icon-tile"><FileBadge size={23} aria-hidden="true" /></span>
            <div>
              <h2 id="passport-farm">{farm.name}</h2>
              <p className="muted small">{farm.code} · Demo farm</p>
            </div>
          </div>
          <div className="button-row">
            <Link className="button button-secondary" to={path('/', { farm: farmId })}>View in network</Link>
            <Link className="button button-secondary" to={path('/ponds', {
              farm: farmId,
              incident: incident && incidentPond(incident).farmId === farmId ? incident.id : undefined,
            })}>View pond readings</Link>
          </div>
        </div>

        <dl className="profile-facts">
          <div><dt>Production</dt><dd>Bagda shrimp aquaculture</dd></div>
          <div>
            <dt>Pilot area</dt>
            <dd><MapPin size={15} aria-hidden="true" />Khulna, Bagerhat, and Satkhira</dd>
          </div>
          <div><dt>Documented connections</dt><dd>{records.length}</dd></div>
        </dl>
        {waterway && (
          <p className="profile-barrier"><strong>Waterway barrier record</strong> {waterway.barrier}</p>
        )}
      </section>

      <section className="surface record-panel" aria-labelledby="passport-links">
        <div className="panel-heading">
          <h2 id="passport-links">Operational records</h2>
          <span className="muted small">{records.length} documented {records.length === 1 ? 'record' : 'records'}</span>
        </div>
        <div className="disclosure-list">
          {records.map((record) => {
            const evidence = evidenceRecords[record.evidenceId]
            const relatedFarmId = otherFarm(record, farmId)
            const highlighted = record.evidenceId === highlightedEvidence

            return (
              <Disclosure
                key={`${record.id}-${highlighted}`}
                initiallyOpen={highlighted}
                className={highlighted ? 'highlighted-record' : undefined}
                label={
                  <span className="record-summary">
                    <RelationshipMark type={record.type} />
                    <span><strong>{evidence.title}</strong><span>{farms[relatedFarmId].name} · {relationshipTypes[record.type].label}</span></span>
                    <span className="record-date"><RecordedAt value={evidence.recordedAt} dateOnly /></span>
                  </span>
                }
              >
                <EvidenceRecord id={record.evidenceId} />
                <dl className="facts">
                  <div><dt>Direction</dt><dd>{relationshipDirection(record)}</dd></div>
                  <div><dt>Biosecurity barrier</dt><dd>{record.barrier}</dd></div>
                </dl>
                <div className="button-row">
                  <Link className="text-link" to={path('/', { farm: farmId, edge: record.id, type: record.type })}>Inspect {record.id} in the network</Link>
                  <Link className="text-link" to={path('/passports', { farm: relatedFarmId, evidence: record.evidenceId })}>Open {farms[relatedFarmId].name} records</Link>
                </div>
              </Disclosure>
            )
          })}
        </div>
      </section>
    </>
  )
}
