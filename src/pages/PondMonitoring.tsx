import { Droplets, Thermometer, Waves } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { DemoLabel, FarmPicker, PageHeading, RecordedAt, useFarmQuery } from '../components/ui'
import { evidenceRecords, farms, incidentPond, incidentResponse, ponds, readingsFor, relationshipsFor } from '../demoData'
import { useIncidentRoute } from '../incidentState'

const metrics = [
  { key: 'temperature', label: 'Temperature', unit: '°C', icon: Thermometer, tone: 'amber' },
  { key: 'salinity', label: 'Salinity', unit: 'ppt', icon: Waves, tone: 'blue' },
  { key: 'dissolvedOxygen', label: 'Dissolved oxygen', unit: 'mg/L', icon: Droplets, tone: 'teal' },
] as const

export function PondMonitoring() {
  const { incident, path } = useIncidentRoute()
  const { farmId, selectFarm } = useFarmQuery()
  const [params, setParams] = useSearchParams()
  const farmPonds = ponds.filter((pond) => pond.farmId === farmId)
  const pond = incident
    ? incidentPond(incident)
    : farmPonds.find(({ id }) => id === params.get('pond')) ?? farmPonds[0]!
  const farm = farms[pond.farmId]
  const history = readingsFor(pond.id, incident?.observedAt)
  const [latest, previous] = history
  const records = relationshipsFor(pond.farmId).filter((link) =>
    !incident || Date.parse(evidenceRecords[link.evidenceId].recordedAt) <= Date.parse(incident.observedAt)
  )
  const response = incident && incidentResponse(incident)

  return (
    <>
      <PageHeading title={incident ? 'Pond and biosecurity context' : 'Pond monitoring'}>
        {incident
          ? 'Review the readings and farm records available at the observation time.'
          : 'Compare synthetic water readings for the farms in the exposure graph.'}
      </PageHeading>

      <div className="page-toolbar">
        {incident ? (
          <strong>{farm.name} · {pond.name}</strong>
        ) : (
          <div className="button-row">
            <FarmPicker farmId={farmId} onChange={selectFarm} />
            <label className="farm-picker">
              <span>Pond</span>
              <select value={pond.id} onChange={(event) => {
                const next = new URLSearchParams(params)
                next.set('pond', event.target.value)
                setParams(next)
              }}>
                {farmPonds.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          </div>
        )}
        <DemoLabel>Synthetic pond readings</DemoLabel>
      </div>

      {latest && (
        <section className="metric-grid reading-metrics" aria-label={`Latest demonstration readings for ${pond.name}`}>
          {metrics.map(({ key, label, unit, icon: Icon, tone }) => (
            <div className="metric" key={key}>
              <span className={`metric-icon ${tone}`}><Icon size={21} aria-hidden="true" /></span>
              <span className="metric-copy">
                <strong>{latest[key].toFixed(1)} <span className="metric-unit">{unit}</span></strong>
                <span>{label}</span>
              </span>
            </div>
          ))}
        </section>
      )}

      {incident && (
        <div className="context-layout">
          <section className="surface record-panel" aria-labelledby="pond-rule">
            <div className="record-list-heading">
              <h2 id="pond-rule">Pond rule explanation</h2>
              <DemoLabel>Illustrative comparison</DemoLabel>
            </div>
            {latest && previous ? (
              <>
                <p>Compare the two most recent dissolved oxygen readings available at the observation time.</p>
                <p>
                  {latest.id} shows {latest.dissolvedOxygen.toFixed(1)} mg/L at <RecordedAt value={latest.recordedAt} />.
                  {' '}{previous.id} shows {previous.dissolvedOxygen.toFixed(1)} mg/L at <RecordedAt value={previous.recordedAt} />.
                </p>
                <p className="disclaimer">
                  {latest.dissolvedOxygen === previous.dissolvedOxygen
                    ? 'The two synthetic readings match.'
                    : `The latest synthetic reading is ${latest.dissolvedOxygen < previous.dissolvedOxygen ? 'lower' : 'higher'}.`}
                  {' '}This demonstration illustrates a comparison for monitoring review.
                </p>
              </>
            ) : <p>At least two readings before the observation are needed for this demo comparison.</p>}
          </section>

          <section className="surface record-panel" aria-labelledby="pond-records">
            <div className="record-list-heading">
              <h2 id="pond-records">Operational and biosecurity records</h2>
              <Link to={path('/passports', { farm: pond.farmId })}>Farm passport</Link>
            </div>
            {records.length ? (
              <ul className="record-list">
                {records.map((link) => (
                  <li key={link.id}>
                    <EvidenceRecord id={link.evidenceId} />
                    <p><strong>Recorded barrier</strong> · {link.barrier}</p>
                  </li>
                ))}
              </ul>
            ) : <p>No synthetic operational record is available at this observation time.</p>}
          </section>
        </div>
      )}

      <section className="surface record-panel" aria-labelledby="reading-heading">
        <div className="record-list-heading">
          <h2 id="reading-heading">{pond.name} reading history</h2>
          {!incident && <Link to={path('/passports', { farm: pond.farmId })}>Farm passport</Link>}
        </div>
        {history.length ? (
          <div className="table-scroll" tabIndex={0} role="region" aria-labelledby="reading-heading">
            <table>
              <thead>
                <tr>
                  <th scope="col">Record and time</th>
                  {metrics.map(({ key, label, unit }) => <th scope="col" key={key}>{label} ({unit})</th>)}
                </tr>
              </thead>
              <tbody>
                {history.map((reading) => (
                  <tr key={reading.id}>
                    <th scope="row">{reading.id} · <RecordedAt value={reading.recordedAt} /></th>
                    {metrics.map(({ key }) => <td key={key}>{reading[key].toFixed(1)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>No synthetic readings are available for the selected observation time.</p>}

        {response && (
          <Link className="button button-primary image-reset" to={path('/', {
            farm: response.targetFarmId, edge: response.relationship.id,
          })}>
            Explore connected farms
          </Link>
        )}
      </section>
    </>
  )
}
