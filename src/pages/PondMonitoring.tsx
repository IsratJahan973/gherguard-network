import { Droplets, Thermometer, Waves } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EvidenceRecord } from '../components/EvidenceRecord'
import { DemoLabel, Disclosure, EmptyState, FarmPicker, PageHeading, RecordedAt, useFarmQuery } from '../components/ui'
import { evidenceRecords, farms, incidentPond, incidentResponse, ponds, readingsFor, relationshipsFor } from '../demoData'
import { useIncidentRoute } from '../incidentState'

const metrics = [
  { key: 'temperature', label: 'Temperature', unit: '°C', icon: Thermometer },
  { key: 'salinity', label: 'Salinity', unit: 'ppt', icon: Waves },
  { key: 'dissolvedOxygen', label: 'Dissolved oxygen', unit: 'mg/L', icon: Droplets },
] as const

export function PondMonitoring() {
  const { incident, path } = useIncidentRoute()
  const { farmId, selectFarm } = useFarmQuery()
  const [params, setParams] = useSearchParams()
  const farmPonds = ponds.filter((pond) => pond.farmId === farmId)
  const pond = incident
    ? incidentPond(incident)
    : farmPonds.find(({ id }) => id === params.get('pond')) ?? farmPonds[0]!
  const history = readingsFor(pond.id, incident?.observedAt)
  const [latest, previous] = history
  const records = relationshipsFor(pond.farmId).filter((link) =>
    !incident || Date.parse(evidenceRecords[link.evidenceId].recordedAt) <= Date.parse(incident.observedAt)
  )
  const response = incident && incidentResponse(incident)

  return (
    <>
      <PageHeading title="Pond health" actions={response && (
        <Link className="button button-primary" to={path('/', { farm: response.targetFarmId, edge: response.relationship.id })}>
          Explore connected farms
        </Link>
      )}>
        {incident ? 'Water readings available at the time of this observation.' : 'Check the latest water readings and compare earlier records.'}
      </PageHeading>

      <section className="surface record-panel" aria-labelledby="pond-selection">
        <div className="panel-heading">
          <div>
            <h2 id="pond-selection">{pond.name}</h2>
            <p className="muted small">{farms[pond.farmId].name}{latest && <> · <RecordedAt value={latest.recordedAt} /></>}</p>
          </div>
          <DemoLabel>Synthetic readings</DemoLabel>
        </div>
        {!incident && (
          <div className="form-row pond-selectors">
            <FarmPicker farmId={farmId} onChange={selectFarm} />
            <label className="field">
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
        {latest ? (
          <div className="reading-metrics" aria-label={`Latest demonstration readings for ${pond.name}`}>
            {metrics.map(({ key, label, unit, icon: Icon }) => (
              <div key={key} className="measurement">
                <span className="measurement-label"><Icon size={19} aria-hidden="true" />{label}</span>
                <p><strong>{latest[key].toFixed(1)}</strong> <span>{unit}</span></p>
              </div>
            ))}
          </div>
        ) : <EmptyState title="No readings at this time"><p>Choose a later observation to compare the available demo readings.</p></EmptyState>}
      </section>

      {history.length > 0 && (
        <section className="surface record-panel" aria-labelledby="reading-heading">
          <div className="panel-heading">
            <h2 id="reading-heading">Reading history</h2>
            <Link className="text-link" to={path('/passports', { farm: pond.farmId })}>Farm records</Link>
          </div>
          <table className="readings-table">
            <thead>
              <tr>
                <th scope="col">Recorded</th>
                {metrics.map(({ key, label, unit }) => <th scope="col" key={key}>{label}<span>{unit}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {history.map((reading) => (
                <tr key={reading.id}>
                  <th scope="row"><RecordedAt value={reading.recordedAt} /><small>{reading.id}</small></th>
                  {metrics.map(({ key }) => <td key={key}>{reading[key].toFixed(1)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {incident && (
        <section className="surface record-panel" aria-labelledby="pond-context">
          <h2 id="pond-context">Pond context</h2>
          <div className="disclosure-list">
            <Disclosure label="Dissolved oxygen comparison">
              {latest && previous ? (
                <>
                  <p>{latest.id} shows {latest.dissolvedOxygen.toFixed(1)} mg/L at <RecordedAt value={latest.recordedAt} />.</p>
                  <p>{previous.id} shows {previous.dissolvedOxygen.toFixed(1)} mg/L at <RecordedAt value={previous.recordedAt} />.</p>
                  <p className="fine-print">
                    {latest.dissolvedOxygen === previous.dissolvedOxygen
                      ? 'The two synthetic readings match.'
                      : `The latest synthetic reading is ${latest.dissolvedOxygen < previous.dissolvedOxygen ? 'lower' : 'higher'}.`}
                  </p>
                </>
              ) : <p>Two readings are needed for this demo comparison.</p>}
            </Disclosure>
            <Disclosure label="Operational and biosecurity records">
              {records.length ? (
                <ul className="context-records">
                  {records.map((link) => (
                    <li key={link.id}>
                      <EvidenceRecord id={link.evidenceId} />
                      <p className="small"><strong>Recorded barrier</strong> · {link.barrier}</p>
                    </li>
                  ))}
                </ul>
              ) : <p>No synthetic operational record was available at the observation time.</p>}
              <Link className="text-link" to={path('/passports', { farm: pond.farmId })}>Open farm records</Link>
            </Disclosure>
          </div>
        </section>
      )}
    </>
  )
}
