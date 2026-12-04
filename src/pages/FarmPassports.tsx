import { FileBadge } from 'lucide-react'
import { Link } from 'react-router'
import { DemoLabel, FarmPicker, farmPath, PageHeading, RecordedAt, RelationshipMark, useFarmQuery } from '../components/ui'
import { farms, otherFarm, relationshipsFor, relationshipTypes } from '../demoData'

export function FarmPassports() {
  const { farmId, selectFarm } = useFarmQuery()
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
            <div><dt>Production</dt><dd>Shrimp aquaculture</dd></div>
            <div><dt>Demonstration region</dt><dd>Bangladesh</dd></div>
            <div><dt>Documented relationships</dt><dd>{records.length}</dd></div>
          </dl>
          <div className="button-row">
            <Link className="button button-primary" to={farmPath('/', farmId)}>View in exposure graph</Link>
            <Link className="button button-secondary" to={farmPath('/ponds', farmId)}>View pond readings</Link>
          </div>
        </section>

        <section className="surface record-panel" aria-labelledby="passport-links">
          <h2 id="passport-links">Documented relationships</h2>
          <ul className="record-list">
            {records.map((record) => {
              const relatedFarm = otherFarm(record, farmId)
              return (
                <li key={record.id}>
                  <div className="record-list-heading">
                    <Link to={farmPath('/passports', relatedFarm)}>{farms[relatedFarm].name}</Link>
                    <span className="evidence-type"><RelationshipMark type={record.type} />{relationshipTypes[record.type].label}</span>
                  </div>
                  <p>{record.evidence}</p>
                  <small>{record.id} · <RecordedAt value={record.recordedAt} /></small>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </>
  )
}
